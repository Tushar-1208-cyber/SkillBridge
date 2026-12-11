import React from 'react';
import { cn } from '../../lib/utils';

interface LoadingSkeletonProps {
  variant?: 'card' | 'list' | 'chat' | 'profile';
  count?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'card',
  count = 3,
  className,
}) => {
  const CardSkeleton = () => (
    <div className="glass-card p-6 flex flex-col gap-4 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-slate-200" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="h-4 bg-slate-200 rounded w-2/3" />
          <div className="h-3 bg-slate-100 rounded w-1/3" />
        </div>
      </div>
      <div className="flex flex-col gap-2 mt-2">
        <div className="h-3 bg-slate-100 rounded w-full" />
        <div className="h-3 bg-slate-100 rounded w-5/6" />
      </div>
      <div className="flex gap-2 mt-3">
        <div className="h-8 bg-slate-200 rounded-full w-16" />
        <div className="h-8 bg-slate-200 rounded-full w-24" />
      </div>
    </div>
  );

  const ListSkeleton = () => (
    <div className="flex items-center gap-4 p-4 border-b border-slate-100 animate-pulse w-full">
      <div className="w-10 h-10 rounded-full bg-slate-200" />
      <div className="flex-1 flex flex-col gap-2">
        <div className="h-3 bg-slate-200 rounded w-1/4" />
        <div className="h-2.5 bg-slate-100 rounded w-1/2" />
      </div>
      <div className="w-8 h-8 rounded bg-slate-200" />
    </div>
  );

  return (
    <div className={cn('grid gap-4 w-full', className)}>
      {Array.from({ length: count }).map((_, idx) => (
        <React.Fragment key={idx}>
          {variant === 'card' && <CardSkeleton />}
          {variant === 'list' && <ListSkeleton />}
        </React.Fragment>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
