'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Loader2, MessageSquare, Send, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../../../store/useStore';
import api from '../../../lib/api';
import { getSocket } from '../../../lib/socket';
import { ConversationList } from '../../../components/messages/ConversationList';
import { MessageBubble } from '../../../components/messages/MessageBubble';
import { TypingIndicator } from '../../../components/messages/TypingIndicator';
import { UserAvatar } from '../../../components/shared/UserAvatar';
import { EmptyState } from '../../../components/shared/EmptyState';

export default function MessagesPage() {
  const { user } = useStore();
  const socket = getSocket();

  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
  
  // Message history states
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [typingPartner, setTypingPartner] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Fetch conversations
  const fetchConversations = async (selectFirst = false) => {
    try {
      const response = await api.get('/messages/conversations');
      const list = response.data.data || [];
      setConversations(list);

      if (selectFirst && list.length > 0 && !activePartnerId) {
        setActivePartnerId(list[0].partner.id);
      }
    } catch (e) {
      console.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations(true);
  }, []);

  // 2. Fetch message history for active conversation
  useEffect(() => {
    if (!activePartnerId) return;

    const fetchHistory = async () => {
      try {
        const response = await api.get(`/messages/${activePartnerId}?limit=100`);
        setMessages(response.data.data || []);
        
        // Mark read in DB and emit socket notice
        await api.put(`/messages/${activePartnerId}/read`);
        if (socket) {
          socket.emit('mark_read', { senderId: activePartnerId });
        }

        // Refresh unread counts locally
        fetchConversations();
      } catch (e) {
        toast.error('Failed to load chat history.');
      }
    };

    fetchHistory();
    setTypingPartner(null);
  }, [activePartnerId, socket]);

  // 3. Scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingPartner]);

  // 4. Socket real-time synchronization
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg: any) => {
      // Append to active conversation history if it belongs to current activePartner
      const partnerId = msg.senderId === user?.id ? msg.receiverId : msg.senderId;
      
      if (activePartnerId === partnerId) {
        setMessages((prev) => {
          // Avoid duplicate appends
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });

        // Mark read if we are looking at the chat
        if (msg.senderId === activePartnerId) {
          api.put(`/messages/${activePartnerId}/read`);
          socket.emit('mark_read', { senderId: activePartnerId });
        }
      }

      // Re-fetch conversation list to update previews and unread badges
      fetchConversations();
    };

    const handleTypingStart = (payload: { fromUserId: string; fromUsername: string }) => {
      if (activePartnerId === payload.fromUserId) {
        setTypingPartner(payload.fromUsername);
      }
    };

    const handleTypingStop = (payload: { fromUserId: string }) => {
      if (activePartnerId === payload.fromUserId) {
        setTypingPartner(null);
      }
    };

    const handleReadConfirmation = (payload: { byUserId: string }) => {
      if (activePartnerId === payload.byUserId) {
        setMessages((prev) =>
          prev.map((m) => (m.senderId === user?.id ? { ...m, isRead: true } : m))
        );
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTypingStart);
    socket.on('user_stop_typing', handleTypingStop);
    socket.on('messages_read', handleReadConfirmation);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTypingStart);
      socket.off('user_stop_typing', handleTypingStop);
      socket.off('messages_read', handleReadConfirmation);
    };
  }, [socket, activePartnerId, user]);

  // 5. Send message action
  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim() || !activePartnerId) return;

    try {
      const payload = { receiverId: activePartnerId, content: text.trim() };
      
      // Emit via socket for instant sub-second delivery
      if (socket) {
        socket.emit('send_message', payload);
        socket.emit('typing_stop', { receiverId: activePartnerId });
      }

      setText('');
      setTypingPartner(null);
    } catch (err) {
      toast.error('Failed to deliver message.');
    }
  };

  // 6. Handle Typing Keypress events
  const handleKeyPress = () => {
    if (!socket || !activePartnerId) return;

    socket.emit('typing_start', { receiverId: activePartnerId });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing_stop', { receiverId: activePartnerId });
    }, 2000);
  };

  // Key down hooks supporting Shift+Enter new line
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const activeConv = conversations.find((c) => c.partner.id === activePartnerId);

  return (
    <div className="flex bg-white border border-slate-100 shadow-premium rounded-3xl h-[calc(100vh-140px)] overflow-hidden w-full max-w-6xl mx-auto">
      {loading ? (
        <div className="flex flex-col items-center justify-center flex-1 gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <span className="text-sm font-semibold text-text-secondary animate-pulse">Connecting conversations...</span>
        </div>
      ) : (
        <>
          {/* Left conversations panel */}
          <ConversationList
            conversations={conversations}
            activePartnerId={activePartnerId}
            onSelectConversation={setActivePartnerId}
          />

          {/* Right message log window */}
          <div className="flex-1 flex flex-col justify-between h-full bg-slate-50/50 min-w-0">
            {activePartnerId && activeConv ? (
              <>
                {/* Chat window Header */}
                <div className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-sm select-none">
                  <div className="flex items-center gap-3">
                    <UserAvatar fullName={activeConv.partner.fullName} avatarUrl={activeConv.partner.avatarUrl} size="sm" />
                    <div className="flex flex-col">
                      <span className="text-xs font-extrabold text-slate-800 leading-none">{activeConv.partner.fullName}</span>
                      <span className="text-[10px] text-text-muted font-bold mt-1">Active swap partner</span>
                    </div>
                  </div>

                  <Link
                    href={`/profile/${activeConv.partner.username}`}
                    className="btn-outline px-4 py-2 text-xs font-semibold flex items-center gap-1 h-8 text-primary select-none"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>View Bio</span>
                  </Link>
                </div>

                {/* Messages scroll history list */}
                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                  {messages.map((m) => (
                    <MessageBubble key={m.id} message={m} currentUserId={user?.id || ''} />
                  ))}

                  {/* Typing Indicator */}
                  {typingPartner && (
                    <TypingIndicator partnerName={typingPartner} />
                  )}

                  <div ref={scrollRef} />
                </div>

                {/* Input text controls */}
                <form onSubmit={handleSend} className="bg-white border-t border-slate-100 p-4 flex items-center gap-3 shadow-premium">
                  <textarea
                    rows={1}
                    placeholder="Type a message... (Press Enter to send, Shift+Enter for new line)"
                    className="input-field flex-grow py-2.5 resize-none max-h-24 min-h-[40px] leading-relaxed"
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      handleKeyPress();
                    }}
                    onKeyDown={handleKeyDown}
                  />
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="btn-primary w-10 h-10 rounded-xl shrink-0 p-0 flex items-center justify-center bg-primary text-white disabled:opacity-50 disabled:pointer-events-none"
                  >
                    <Send className="w-4.5 h-4.5" />
                  </button>
                </form>
              </>
            ) : (
              <EmptyState
                title="Select a Conversation"
                description="Pick an active contact list on the left or search compatible matches to initiate swap conversations."
                iconName="MessageSquare"
                actionText="Discover Mentors"
                onActionClick={() => (window.location.href = '/matches')}
                className="my-auto"
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
