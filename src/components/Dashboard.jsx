import React, { useState, useMemo } from 'react';
import { Download, FileSpreadsheet, FileText, ChevronLeft, ChevronRight, Sparkles, TrendingUp, TrendingDown, Tag, Lock } from 'lucide-react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { exportToExcel, exportToPDF } from '../utils/exportUtils';
import { cn } from '../utils/cn';

const PAGE_SIZE = 10;

export function Dashboard({ data, onReset }) {
  const { transactions, summary } = data;
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState('');
  const [protectPDF, setProtectPDF] = useState(false);
  const [pdfPassword, setPdfPassword] = useState('');
  const [exporting, setExporting] = useState(false);

  // Computed Values
  const filtered = useMemo(() => {
    if (!filter) return transactions;
    const lower = filter.toLowerCase();
    return transactions.filter(t => 
      t.description.toLowerCase().includes(lower) || 
      t.category.toLowerCase().includes(lower)
    );
  }, [transactions, filter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = useMemo(() => filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE), [filtered, page]);

  const { inflows, outflows, topCategory } = useMemo(() => {
    let inFlow = 0;
    let outFlow = 0;
    const cats = {};
    
    transactions.forEach(t => {
      const amt = parseFloat(t.amount) || 0;
      if (t.type === 'credit') inFlow += amt;
      else outFlow += amt;
      
      if (t.category && t.category !== 'Uncategorized') {
        cats[t.category] = (cats[t.category] || 0) + 1;
      }
    });

    let topCat = 'N/A';
    let max = 0;
    for (const [c, count] of Object.entries(cats)) {
      if (count > max) { max = count; topCat = c; }
    }

    return { inflows: inFlow, outflows: outFlow, topCategory: topCat };
  }, [transactions]);

  const handleExportXLSX = async () => {
    setExporting(true);
    await exportToExcel(transactions);
    setExporting(false);
  };

  const handleExportPDF = async () => {
    setExporting(true);
    const pass = protectPDF ? pdfPassword : '';
    await exportToPDF(summary, transactions, pass);
    setExporting(false);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-8 duration-500">
      
      <div className="flex justify-between items-center mb-8">
        <div>
           <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orangeSunshine to-yoyoPink">
             Statement Analysis
           </h1>
           <p className="text-gray-400 text-sm mt-1">{transactions.length} transactions processed</p>
        </div>
        <Button variant="default" onClick={onReset}>Analyze Another</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
        
        {/* MAIN PANEL */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-100">Transaction Record</h2>
              <input 
                type="text" 
                placeholder="Search description or category..." 
                className="bg-canvas border border-gray-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-orangeSunshine text-white w-64 shadow-neo-in"
                value={filter}
                onChange={(e) => { setFilter(e.target.value); setPage(0); }}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="text-xs uppercase bg-canvas/50 text-gray-400 border-b border-gray-800">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Date</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3 text-right rounded-tr-lg">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-8 text-gray-500">No transactions found.</td></tr>
                  ) : (
                    paginated.map((tx, idx) => (
                      <tr key={idx} className="border-b border-gray-800/50 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">{tx.date}</td>
                        <td className="px-4 py-3 max-w-[200px] truncate" title={tx.description}>{tx.description}</td>
                        <td className="px-4 py-3">
                          <span className="bg-canvas px-2 py-1 rounded text-xs border border-gray-700">{tx.category}</span>
                        </td>
                        <td className="px-4 py-3">
                           <span className={cn(
                             "px-2 py-1 rounded text-xs font-medium",
                             tx.type === 'credit' ? 'text-green-400 bg-green-400/10' : 'text-orangeSunshine bg-orangeSunshine/10'
                           )}>
                             {tx.type.toUpperCase()}
                           </span>
                        </td>
                        <td className={cn(
                          "px-4 py-3 text-right font-mono font-medium",
                          tx.type === 'credit' ? 'text-green-400' : 'text-white'
                        )}>
                          ${parseFloat(tx.amount).toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-6">
                <span className="text-sm text-gray-500">
                  Page {page + 1} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <Button variant="default" className="!px-3 !py-2" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button variant="default" className="!px-3 !py-2" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <Card className="p-4 flex flex-col justify-center items-center text-center">
                <TrendingUp className="w-6 h-6 text-green-400 mb-2" />
                <span className="text-gray-400 text-xs uppercase tracking-wider mb-1">Total Inflows</span>
                <span className="text-xl font-bold text-white">${inflows.toFixed(2)}</span>
             </Card>
             <Card className="p-4 flex flex-col justify-center items-center text-center">
                <TrendingDown className="w-6 h-6 text-orangeSunshine mb-2" />
                <span className="text-gray-400 text-xs uppercase tracking-wider mb-1">Total Outflows</span>
                <span className="text-xl font-bold text-white">${outflows.toFixed(2)}</span>
             </Card>
          </div>
          
          <Card className="p-4 flex items-center gap-4">
             <div className="p-3 bg-yoyoPink/10 rounded-full">
               <Tag className="w-6 h-6 text-yoyoPink" />
             </div>
             <div>
               <span className="text-gray-400 text-xs uppercase tracking-wider block mb-1">Top Spending Category</span>
               <span className="text-lg font-bold text-white">{topCategory}</span>
             </div>
          </Card>

          <Card className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Sparkles className="w-24 h-24 text-yoyoPink" />
            </div>
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <Sparkles className="w-5 h-5 text-yoyoPink" />
              <h3 className="text-lg font-bold text-white">AI Insights</h3>
            </div>
            
            <ul className="space-y-4 relative z-10 text-sm text-gray-300">
              {summary && summary.length > 0 ? (
                summary.map((point, idx) => (
                  <li key={idx} className="flex gap-3 items-start">
                    <span className="text-orangeSunshine mt-1 text-lg leading-none">•</span>
                    <span>{point}</span>
                  </li>
                ))
              ) : (
                <li className="text-gray-500 italic">No AI insights generated for this file.</li>
              )}
            </ul>
          </Card>
        </div>
      </div>

      {/* FLOATING TOOLBAR */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 animate-in slide-in-from-bottom-16 duration-700">
        <Card className="p-2 flex items-center gap-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-gray-700 bg-canvas/90 backdrop-blur-md">
          <Button variant="default" className="text-sm !py-2" onClick={handleExportXLSX} disabled={exporting}>
            <FileSpreadsheet className="w-4 h-4 text-green-400" />
            XLSX
          </Button>
          <div className="w-px h-8 bg-gray-800 mx-2" />
          
          <div className="flex items-center gap-2 px-2">
             <input 
               type="checkbox" 
               id="protect" 
               className="w-4 h-4 accent-orangeSunshine rounded bg-canvas border-gray-700" 
               checked={protectPDF}
               onChange={(e) => setProtectPDF(e.target.checked)}
             />
             <label htmlFor="protect" className="text-sm text-gray-400 flex items-center gap-1 cursor-pointer select-none">
                <Lock className="w-3 h-3" /> Protect
             </label>
             
             {protectPDF && (
                <input 
                  type="password"
                  placeholder="Password"
                  className="bg-canvas border border-gray-700 rounded px-2 py-1 text-xs text-white w-24 focus:border-orangeSunshine focus:outline-none"
                  value={pdfPassword}
                  onChange={(e) => setPdfPassword(e.target.value)}
                />
             )}
          </div>
          
          <Button variant="primary" className="text-sm !py-2 ml-2" onClick={handleExportPDF} disabled={exporting || (protectPDF && !pdfPassword)}>
            <Download className="w-4 h-4" />
            Export PDF
          </Button>
        </Card>
      </div>

    </div>
  );
}
