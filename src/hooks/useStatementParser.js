import { useState, useCallback } from 'react';
import Papa from 'papaparse';
import ExcelJS from 'exceljs';
import * as pdfjsLib from 'pdfjs-dist';

// Set up PDF.js worker using Cloudflare CDN for reliability across versions
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export function useStatementParser() {
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState(null);
  const [passwordRequired, setPasswordRequired] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);

  // Helper to map generic row to standard schema
  const mapRowToSchema = (row) => {
    // Basic heuristic mapping
    const values = Object.values(row);
    const strValues = values.map(v => String(v).toLowerCase());
    
    let date = row.Date || row.date || values[0] || '';
    let description = row.Description || row.description || row.Narration || values[1] || '';
    
    // Attempt to find amount
    let amount = 0;
    let type = 'debit';
    
    const debitKeys = ['Debit', 'debit', 'Withdrawal', 'withdrawal'];
    const creditKeys = ['Credit', 'credit', 'Deposit', 'deposit'];
    
    let debitFound = false;
    let creditFound = false;
    
    for (const key of debitKeys) {
      if (row[key]) {
        amount = parseFloat(String(row[key]).replace(/[^0-9.-]+/g, ''));
        type = 'debit';
        debitFound = true;
        break;
      }
    }
    
    if (!debitFound) {
      for (const key of creditKeys) {
        if (row[key]) {
          amount = parseFloat(String(row[key]).replace(/[^0-9.-]+/g, ''));
          type = 'credit';
          creditFound = true;
          break;
        }
      }
    }
    
    if (!debitFound && !creditFound) {
      let amountVal = row.Amount || row.amount || values.find(v => !isNaN(parseFloat(v))) || '0';
      amount = parseFloat(String(amountVal).replace(/[^0-9.-]+/g, ''));
      type = amount < 0 ? 'debit' : 'credit';
      amount = Math.abs(amount);
    }
    
    return {
      date: String(date).substring(0, 20),
      description: String(description).substring(0, 100),
      amount: isNaN(amount) ? 0 : amount,
      type,
      category: 'Uncategorized' // Will be enriched by AI if needed
    };
  };

  const parseCSV = (file) => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const mapped = results.data.map(mapRowToSchema);
          resolve(mapped);
        },
        error: (err) => reject(err)
      });
    });
  };

  const parseXLSX = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);
    const worksheet = workbook.worksheets[0];
    
    const rows = [];
    let headers = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        headers = row.values;
      } else {
        const rowData = {};
        row.values.forEach((val, idx) => {
          if (headers[idx]) {
            rowData[headers[idx]] = val;
          }
        });
        rows.push(rowData);
      }
    });
    
    return rows.map(mapRowToSchema);
  };

  const extractPDFText = async (file, password = '') => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        password: password,
      });
      
      const pdf = await loadingTask.promise;
      let fullText = '';
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
      }
      
      return fullText;
    } catch (error) {
      if (error.name === 'PasswordException') {
        throw error; // Let caller handle it
      }
      throw new Error("Failed to parse PDF: " + error.message);
    }
  };

  const callGemini = async (text) => {
    // Call the Cloudflare worker
    const response = await fetch('/functions/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`API Error: ${response.status} ${errText}`);
    }
    
    return await response.json();
  };

  const processFile = async (file, password = '') => {
    setIsParsing(true);
    setError(null);
    setPasswordRequired(false);
    
    try {
      let transactions = [];
      let summary = [];
      
      if (file.name.endsWith('.csv')) {
        transactions = await parseCSV(file);
      } else if (file.name.endsWith('.xlsx')) {
        transactions = await parseXLSX(file);
      } else if (file.name.endsWith('.pdf')) {
        try {
          const text = await extractPDFText(file, password);
          // Send text to Gemini to get transactions and summary
          const result = await callGemini(text);
          transactions = result.transactions || [];
          summary = result.summary || [];
        } catch (e) {
          if (e.name === 'PasswordException') {
            setPasswordRequired(true);
            setPendingFile(file);
            setIsParsing(false);
            return null; // Signals waiting for password
          }
          throw e;
        }
      } else {
        throw new Error("Unsupported file type");
      }
      
      // If we parsed locally (CSV/XLSX), let's still get AI summary by sending stringified data
      if (!file.name.endsWith('.pdf') && transactions.length > 0) {
          try {
             const textRep = JSON.stringify(transactions.slice(0, 100)); // limit to avoid massive payloads
             const result = await callGemini(textRep);
             // Enrich categories
             if (result.transactions && result.transactions.length > 0) {
                 // Try to map back categories, or just use the summary
                 summary = result.summary || [];
                 // Update categories if possible
                 result.transactions.forEach((rt, idx) => {
                     if (transactions[idx]) {
                         transactions[idx].category = rt.category || transactions[idx].category;
                     }
                 });
             }
          } catch (e) {
             console.warn("AI enrichment failed, using local parse only", e);
             summary = ["AI analysis unavailable for this file."];
          }
      }
      
      setIsParsing(false);
      setPendingFile(null);
      return { transactions, summary };
      
    } catch (err) {
      setError(err.message);
      setIsParsing(false);
      return null;
    }
  };

  const providePassword = async (password) => {
    if (pendingFile) {
      return await processFile(pendingFile, password);
    }
  };

  return {
    processFile,
    providePassword,
    isParsing,
    error,
    passwordRequired,
    pendingFile,
    cancelPassword: () => { setPasswordRequired(false); setPendingFile(null); }
  };
}
