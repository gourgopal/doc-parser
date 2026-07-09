import React, { useState } from 'react';
import { DropZone } from './components/DropZone';
import { Dashboard } from './components/Dashboard';
import { PasswordModal } from './components/PasswordModal';
import { useStatementParser } from './hooks/useStatementParser';

function App() {
  const { 
    processFile, 
    providePassword, 
    isParsing, 
    error, 
    passwordRequired, 
    cancelPassword 
  } = useStatementParser();
  
  const [data, setData] = useState(null);

  const handleFileDrop = async (file) => {
    const result = await processFile(file);
    if (result) {
      setData(result);
    }
  };

  const handlePasswordSubmit = async (password) => {
    const result = await providePassword(password);
    if (result) {
      setData(result);
    }
  };

  const handleReset = () => {
    setData(null);
  };

  return (
    <div className="relative min-h-screen">
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-red-500/10 border border-red-500/50 text-red-400 px-6 py-3 rounded-lg z-50 shadow-neo-out font-medium">
          {error}
        </div>
      )}
      
      {!data ? (
        <DropZone onFileDrop={handleFileDrop} isParsing={isParsing} />
      ) : (
        <Dashboard data={data} onReset={handleReset} />
      )}
      
      <PasswordModal 
        isOpen={passwordRequired}
        isParsing={isParsing}
        onSubmit={handlePasswordSubmit}
        onCancel={cancelPassword}
      />
    </div>
  );
}

export default App;
