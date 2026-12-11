import { type ClassValue, clsx } from 'clsx';
import { PureComponent } from 'react';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow } from 'date-fns';

// Merges class names safely avoiding tailwind property collisions
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | number, formatStr = 'PPP') {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, formatStr);
}

export function formatTimeAgo(date: string | Date | number) {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}
