import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../../lib/utils';

interface MessageBubbleProps {
  message: {
    id: string;
    senderId: string;
    content: string;
    isRead: boolean;
    createdAt: string;
  };
  currentUserId: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, currentUserId }) => {
  const isMine = message.senderId === currentUserId;
  const timeStr = format(new Date(message.createdAt), 'p');

  return (
    <div
      className={cn(
        'flex flex-col gap-1 max-w-[70%] group relative',
        isMine ? 'self-end items-end' : 'self-start items-start'
      )}
    >
      <div
        className={cn(
          'px-4 py-2.5 rounded-2xl text-sm shadow-sm select-text font-medium leading-relaxed transition-all duration-200',
          isMine
            ? 'bg-primary text-white rounded-br-none'
            : 'bg-slate-100 text-slate-800 rounded-bl-none'
        )}
      >
        <span>{message.content}</span>
      </div>

      <div className="flex items-center gap-1 mt-0.5 text-[9px] font-bold text-text-muted select-none opacity-0 group-hover:opacity-100 transition-opacity">
        <span>{timeStr}</span>
        {isMine && (
          <span className="ml-0.5">
            {message.isRead ? (
              <CheckCheck className="w-3.5 h-3.5 text-primary" />
            ) : (
              <Check className="w-3.5 h-3.5 text-text-muted" />
            )}
          </span>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
