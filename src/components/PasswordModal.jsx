import React, { useState } from 'react';
import { Lock, X, Loader2 } from 'lucide-react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

export function PasswordModal({ isOpen, onSubmit, onCancel, isParsing }) {
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password) {
      onSubmit(password);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <Card className="w-full max-w-md relative animate-in fade-in zoom-in duration-200">
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
          disabled={isParsing}
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-orangeSunshine/10 text-orangeSunshine rounded-full shadow-neo-sm-in">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white">Protected PDF</h2>
          </div>
          
          <p className="text-gray-400 mb-6">
            This statement requires a password to decrypt. Your password is never sent to our servers.
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input 
              type="password"
              placeholder="Enter document password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isParsing}
              autoFocus
            />
            
            <div className="flex justify-end gap-3">
              <Button type="button" variant="default" onClick={onCancel} disabled={isParsing}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={!password || isParsing}>
                {isParsing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Decrypting...
                  </>
                ) : (
                  'Decrypt & Parse'
                )}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}
