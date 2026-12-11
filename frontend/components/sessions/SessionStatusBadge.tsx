import React from 'react';
import { cn } from '../../lib/utils';

interface SessionStatusBadgeProps {
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | string;
  className?: string;
}

export const SessionStatusBadge: React.FC<SessionStatusBadgeProps> = ({ status, className }) => {
  const norm = status.toUpperCase();

  const styles = {
    PENDING: 'bg-warning/10 text-warning border-warning/20',
    CONFIRMED: 'bg-primary/10 text-primary border-primary/20',
    IN_PROGRESS: 'bg-success/15 text-success border-success/20 animate-pulse font-bold',
    COMPLETED: 'bg-slate-100 text-text-secondary border-slate-200',
    CANCELLED: 'bg-danger/10 text-danger border-danger/20',
  };

  const labels = {
    PENDING: 'Awaiting Confirmation',
    CONFIRMED: 'Confirmed Booking',
    IN_PROGRESS: 'Live Session Now',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  };

  const badgeStyle = styles[norm as keyof typeof styles] || styles.COMPLETED;
  const label = labels[norm as keyof typeof labels] || norm;

  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border',
        badgeStyle,
        className
      )}
    >
      {label}
    </span>
  );
};

export default SessionStatusBadge;
