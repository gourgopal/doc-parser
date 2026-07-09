import React from 'react';
import { cn } from '../../utils/cn';

export function Input({ className, type = 'text', ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "bg-canvas w-full rounded-lg px-4 py-3 text-gray-200 placeholder-gray-500",
        "shadow-neo-in focus:outline-none focus:ring-1 focus:ring-orangeSunshine/50 transition-all",
        className
      )}
      {...props}
    />
  );
}
