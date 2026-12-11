import React from 'react';

interface TypingIndicatorProps {
  partnerName: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ partnerName }) => {
  return (
    <div className="flex items-center gap-2.5 px-4 py-2 bg-slate-50 border border-slate-100 rounded-2xl self-start max-w-xs animate-fadeIn select-none shadow-sm">
      <span className="text-[10px] font-semibold text-text-secondary leading-none">
        {partnerName} is typing
      </span>
      <div className="flex items-center gap-1">
        <div className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-bounce" />
        <div className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-bounce animation-delay-2000" />
        <div className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-bounce animation-delay-4000" />
      </div>
    </div>
  );
};

export default TypingIndicator;
