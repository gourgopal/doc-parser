import React from 'react';
import { cn } from '../../utils/cn';

export function Card({ children, className, ...props }) {
  return (
    <div 
      className={cn(
        "bg-neoSurface rounded-2xl shadow-neo-out border border-[#2a2a2f]/50 overflow-hidden", 
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
