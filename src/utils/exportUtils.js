import ExcelJS from 'exceljs';
import { PDFDocument, rgb } from 'pdf-lib';

export async function exportToExcel(transactions) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Transactions');

  // Define columns
  sheet.columns = [
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Description', key: 'description', width: 40 },
    { header: 'Amount', key: 'amount', width: 15 },
    { header: 'Type', key: 'type', width: 15 },
    { header: 'Category', key: 'category', width: 25 },
  ];

  // Add rows
  transactions.forEach(tx => sheet.addRow(tx));

  // Style header row
  const headerRow = sheet.getRow(1);
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4B0082' } // Indigo color
  };
  headerRow.font = { color: { argb: 'FFFFFFFF' }, bold: true };
  
  // Style rows (zebra striping)
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) {
      if (rowNumber % 2 === 0) {
         row.fill = {
           type: 'pattern',
           pattern: 'solid',
           fgColor: { argb: 'FFF9FAFB' } // Light grey
         };
      }
      
      // format amount
      const amountCell = row.getCell('amount');
      amountCell.numFmt = '"$"#,##0.00;[Red]\-"$"#,##0.00';
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Statement_Export.xlsx';
  a.click();
  window.URL.revokeObjectURL(url);
}

export async function exportToPDF(summary, transactions, password) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage();
  const { width, height } = page.getSize();
  const fontSize = 12;

  page.drawText('Financial Summary', {
    x: 50,
    y: height - 50,
    size: 24,
    color: rgb(0.1, 0.1, 0.1),
  });

  let y = height - 90;
  
  if (summary && summary.length > 0) {
    page.drawText('Key Trends:', { x: 50, y, size: 16, color: rgb(0.2, 0.2, 0.2) });
    y -= 30;
    summary.forEach(point => {
      // Very basic text wrapping for long bullets
      let text = `• ${point}`;
      if (text.length > 80) {
        text = text.substring(0, 77) + "...";
      }
      page.drawText(text, {
        x: 60,
        y,
        size: fontSize,
        color: rgb(0.1, 0.1, 0.1),
      });
      y -= 20;
    });
  }

  y -= 20;
  page.drawText(`Total Transactions Analyzed: ${transactions.length}`, { x: 50, y, size: fontSize, color: rgb(0.3, 0.3, 0.3) });

  let pdfBytes;
  if (password && password.trim() !== '') {
    // Note: Standard pdf-lib does not support encrypting PDFs out of the box in the browser.
    // In a real production scenario, we'd route this to a backend API (like our Cloudflare worker) 
    // that uses a library like hummus or qpdf. For this client-side demo, we output a warning.
    console.warn("Client-side PDF encryption requires external libraries.");
    page.drawText('Note: PDF Encryption is not natively supported by pdf-lib in browser.', { x: 50, y: y - 30, size: 12, color: rgb(1, 0, 0) });
  }

  pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Financial_Summary.pdf';
  a.click();
  window.URL.revokeObjectURL(url);
}
