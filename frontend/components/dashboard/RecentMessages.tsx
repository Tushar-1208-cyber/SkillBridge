import React from 'react';
import Link from 'next/link';
import { MessageSquare, ArrowRight } from 'lucide-react';
import { UserAvatar } from '../shared/UserAvatar';
import { formatTimeAgo } from '../../lib/utils';

interface RecentMessagesProps {
  conversations: any[];
}

export const RecentMessages: React.FC<RecentMessagesProps> = ({ conversations }) => {
  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex justify-between items-center select-none">
        <div className="flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
            Recent Conversations
          </h3>
        </div>
        <Link
          href="/messages"
          className="text-xs font-bold text-primary hover:text-primary-dark transition-colors flex items-center gap-0.5"
        >
          <span>All Messages</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        {conversations.slice(0, 3).map((conv: any) => {
          const timeAgo = formatTimeAgo(conv.lastMessage.createdAt);

          return (
            <Link
              key={conv.partner.id}
              href="/messages"
              className="bg-white border border-slate-100 p-4 rounded-2xl shadow-premium flex items-center justify-between gap-4 hover:scale-[1.005] transition-transform cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar fullName={conv.partner.fullName} avatarUrl={conv.partner.avatarUrl} size="sm" />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-extrabold text-slate-800 truncate">{conv.partner.fullName}</span>
                  <span className="text-[11px] text-text-secondary truncate mt-0.5">
                    {conv.lastMessage.content}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0 select-none">
                <span className="text-[9px] font-bold text-text-muted">{timeAgo}</span>
                {conv.unreadCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-primary text-white flex items-center justify-center text-[9px] font-bold leading-none px-0.5">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
            </Link>
          );
        })}

        {conversations.length === 0 && (
          <div className="w-full text-center text-xs text-text-muted italic glass-card border border-dashed p-8 flex flex-col gap-2">
            <span>You have no active conversations.</span>
            <Link href="/matches" className="text-primary font-bold hover:underline">
              Discover matches and say hello!
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentMessages;
