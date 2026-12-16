import React from 'react';
import { ChevronDown } from 'lucide-react';

interface ChainSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
}

/**
 * Cross-browser normalized select box without native Chromium height/vertical-alignment quirks.
 */
export default function ChainSelect({
  wrapperClassName = '',
  className = '',
  children,
  ...props
}: ChainSelectProps) {
  return (
    <div className={`relative block ${wrapperClassName}`}>
      <select
        {...props}
        className={`w-full appearance-none rounded-xs border border-slate-300 bg-white pl-3 pr-9 py-2.5 text-xs leading-5 text-slate-900 focus:border-[#00478D] focus:outline-none truncate cursor-pointer ${className}`}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="w-4 h-4 text-slate-600 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
      />
    </div>
  );
}
