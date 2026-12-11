import React from 'react';
import { cn } from '../../lib/utils';

interface UserAvatarProps {
  fullName: string;
  avatarUrl?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isOnline?: boolean;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  fullName,
  avatarUrl,
  size = 'md',
  isOnline,
  className,
}) => {
  const getInitials = (name: string) => {
    if (!name) return 'SB';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0].substring(0, 1)}${parts[1].substring(0, 1)}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm font-semibold',
    lg: 'w-16 h-16 text-lg font-bold',
    xl: 'w-24 h-24 text-2xl font-extrabold',
  };

  const indicatorSizes = {
    xs: 'w-1.5 h-1.5 border-[1px]',
    sm: 'w-2 h-2 border-[1.5px]',
    md: 'w-2.5 h-2.5 border-[2px]',
    lg: 'w-3.5 h-3.5 border-[2.5px]',
    xl: 'w-5 h-5 border-[3px]',
  };

  const hostUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
  const cleanUrl = avatarUrl
    ? avatarUrl.startsWith('/')
      ? `${hostUrl}${avatarUrl}` // Serve relative avatar URL from backend uploads
      : avatarUrl
    : null;

  return (
    <div className="relative inline-block shrink-0">
      {cleanUrl ? (
        <img
          src={cleanUrl}
          alt={fullName}
          className={cn(
            'rounded-full object-cover border border-slate-100 shadow-sm',
            sizeClasses[size],
            className
          )}
          onError={(e) => {
            // Remove image URL on error and render initials fallback instead
            (e.target as any).src = '';
            (e.target as any).style.display = 'none';
          }}
        />
      ) : null}

      {/* Initial gradient fallback if cleanUrl is null or fails */}
      {!cleanUrl ? (
        <div
          className={cn(
            'rounded-full flex items-center justify-center bg-gradient-to-br from-primary to-secondary text-white font-medium select-none shadow-sm',
            sizeClasses[size],
            className
          )}
        >
          {getInitials(fullName)}
        </div>
      ) : null}

      {/* Online indicator dot */}
      {isOnline && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full bg-success border-white animate-pulse',
            indicatorSizes[size]
          )}
        />
      )}
    </div>
  );
};

export default UserAvatar;
