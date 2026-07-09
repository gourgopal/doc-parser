import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, Loader2 } from 'lucide-react';
import { Card } from './ui/Card';
import { cn } from '../utils/cn';

export function DropZone({ onFileDrop, isParsing }) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (isParsing) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const validTypes = ['.csv', '.xlsx', '.pdf'];
      if (validTypes.some(type => file.name.toLowerCase().endsWith(type))) {
        onFileDrop(file);
      } else {
        alert("Please upload a PDF, CSV, or XLSX file.");
      }
    }
  }, [onFileDrop, isParsing]);

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isParsing) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] w-full max-w-4xl mx-auto px-4">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-orangeSunshine to-yoyoPink drop-shadow-sm">
          Universal Statement Analyzer
        </h1>
        <p className="text-gray-400 mt-4 text-lg">Intelligent parsing & extraction for any financial format.</p>
      </div>
      
      <Card 
        className={cn(
          "w-full max-w-2xl transition-all duration-300 relative group overflow-hidden cursor-pointer",
          isDragOver ? "shadow-neo-sm-in border-orangeSunshine border-2" : "shadow-neo-out border-transparent hover:border-gray-800"
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !isParsing && document.getElementById('file-upload').click()}
      >
        <input 
          id="file-upload" 
          type="file" 
          className="hidden" 
          accept=".csv,.xlsx,.pdf"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0 && !isParsing) {
               onFileDrop(e.target.files[0]);
            }
          }}
        />
        
        <div className="absolute inset-0 bg-gradient-to-tr from-orangeSunshine/5 to-yoyoPink/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        
        <div className="p-16 flex flex-col items-center justify-center text-center space-y-6 relative z-10">
          {isParsing ? (
             <div className="flex flex-col items-center text-orangeSunshine">
                <Loader2 className="w-16 h-16 animate-spin mb-4" />
                <h3 className="text-xl font-bold">Analyzing your document...</h3>
                <p className="text-sm text-gray-400 mt-2">Extracting transactions via AI</p>
             </div>
          ) : (
            <>
              <div className="bg-canvas p-4 rounded-full shadow-neo-sm-out group-hover:shadow-neo-sm-in transition-all">
                <UploadCloud className="w-12 h-12 text-gray-300 group-hover:text-orangeSunshine transition-colors" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-100">Drop your statement here</h3>
                <p className="text-gray-400 mt-2">Supports PDF, CSV, and XLSX</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-yoyoPink bg-yoyoPink/10 px-4 py-2 rounded-full font-medium">
                <FileText className="w-4 h-4" />
                100% Private: All processing happens locally & securely.
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
