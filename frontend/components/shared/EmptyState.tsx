import React from 'react';
import * as Icons from 'lucide-react';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
  title: string;
  description: string;
  iconName?: string;
  actionText?: string;
  onActionClick?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  iconName = 'Inbox',
  actionText,
  onActionClick,
  className,
}) => {
  const IconComponent = (Icons as any)[iconName] || Icons.Inbox;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-12 glass-card py-16 gap-4 select-none max-w-lg mx-auto',
        className
      )}
    >
      <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shadow-sm animate-bounce">
        <IconComponent className="w-8 h-8" />
      </div>
      <div className="flex flex-col gap-2 mt-2">
        <h3 className="text-xl font-bold text-text-primary">{title}</h3>
        <p className="text-sm text-text-secondary leading-relaxed max-w-sm">
          {description}
        </p>
      </div>
      {actionText && onActionClick && (
        <button
          onClick={onActionClick}
          className="btn-primary mt-4 font-semibold shadow-md px-6 text-sm"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
