import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { UserAvatar } from '../shared/UserAvatar';
import { formatTimeAgo } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface ConversationListProps {
  conversations: any[];
  activePartnerId: string | null;
  onSelectConversation: (partnerId: string) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  activePartnerId,
  onSelectConversation,
}) => {
  const [search, setSearch] = useState('');

  const filtered = conversations.filter((c) =>
    c.partner.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full md:w-80 border-r border-slate-100 flex flex-col shrink-0 h-full bg-white select-none">
      {/* Search Bar */}
      <div className="p-4 border-b border-slate-50 relative">
        <input
          type="text"
          placeholder="Search chats..."
          className="input-field w-full pl-9 py-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Search className="absolute left-7.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      </div>

      {/* Conversations scroll list */}
      <div className="flex-1 overflow-y-auto flex flex-col p-2 gap-1">
        {filtered.map((conv) => {
          const isActive = activePartnerId === conv.partner.id;
          const timeAgo = formatTimeAgo(conv.lastMessage.createdAt);

          return (
            <div
              key={conv.partner.id}
              onClick={() => onSelectConversation(conv.partner.id)}
              className={cn(
                'flex items-center justify-between p-3 rounded-2xl cursor-pointer hover:bg-slate-50 transition-all gap-3',
                isActive ? 'bg-primary/5 border border-primary/10 hover:bg-primary/5' : 'border border-transparent'
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <UserAvatar fullName={conv.partner.fullName} avatarUrl={conv.partner.avatarUrl} size="sm" />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-extrabold text-slate-800 leading-none truncate">
                    {conv.partner.fullName}
                  </span>
                  <span className="text-[10px] text-text-secondary truncate mt-1.5 leading-none">
                    {conv.lastMessage.content}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0 text-right leading-none">
                <span className="text-[8px] font-bold text-text-muted">{timeAgo}</span>
                {conv.unreadCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-primary text-white flex items-center justify-center text-[9px] font-bold mt-1 px-0.5 animate-pulse">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-10 text-xs text-text-muted italic">
            No active conversations.
          </div>
        )}
      </div>
    </div>
  );
};

export default ConversationList;
