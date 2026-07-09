import React from 'react';
import { cn } from '../../utils/cn';

export function Button({ 
  children, 
  className, 
  variant = 'default', 
  ...props 
}) {
  const baseStyles = "px-6 py-3 rounded-lg font-bold transition-all duration-200 focus:outline-none flex items-center justify-center gap-2 select-none active:shadow-neo-sm-in active:translate-y-[2px]";
  
  const variants = {
    default: "bg-canvas text-gray-200 shadow-neo-sm-out border border-transparent hover:border-gray-800",
    primary: "bg-canvas text-orangeSunshine shadow-neo-sm-out border border-transparent hover:border-orangeSunshine/50",
    secondary: "bg-canvas text-yoyoPink shadow-neo-sm-out border border-transparent hover:border-yoyoPink/50",
  };

  return (
    <button 
      className={cn(baseStyles, variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}
