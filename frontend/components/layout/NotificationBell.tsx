'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Check, Trash2, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useStore } from '../../store/useStore';
import api from '../../lib/api';

export const NotificationBell: React.FC = () => {
  const { notifications, unreadNotificationsCount, setNotifications, markNotificationReadInStore, markAllNotificationsReadInStore } = useStore();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications');
        setNotifications(response.data.data || []);
      } catch (err) {
        console.error('Failed to load in-app notifications');
      }
    };
    fetchNotifications();
  }, [setNotifications]);

  const handleMarkRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`);
      markNotificationReadInStore(id);
    } catch (e) {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    setLoading(true);
    try {
      await api.put('/notifications/read-all');
      markAllNotificationsReadInStore();
      toast.success('All notifications marked as read!');
    } catch (e) {
      toast.error('Failed to update notifications');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors flex items-center justify-center text-text-secondary relative group"
      >
        <Bell className="w-5 h-5 group-hover:scale-105 transition-transform" />
        {unreadNotificationsCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4.5 h-4.5 bg-danger text-white rounded-full flex items-center justify-center text-[9px] font-bold border-2 border-white animate-pulse px-0.5">
            {unreadNotificationsCount}
          </span>
        )}
      </button>

      {/* Dynamic Alert dropdown menu */}
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-100 shadow-premium rounded-2xl p-4 flex flex-col gap-3 z-50 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-extrabold text-slate-800">Notifications</span>
              {unreadNotificationsCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  disabled={loading}
                  className="text-[10px] font-bold text-primary hover:text-primary-dark transition-colors flex items-center gap-1 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            {/* Notifications history list */}
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
              {notifications.slice(0, 10).map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-xl border flex flex-col gap-1.5 relative transition-all ${
                    n.isRead
                      ? 'bg-slate-50/50 border-slate-100 text-slate-500'
                      : 'bg-indigo-50/30 border-indigo-100 text-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start pr-5">
                    <span className="text-xs font-bold leading-tight">{n.title}</span>
                    {!n.isRead && (
                      <button
                        onClick={(e) => handleMarkRead(n.id, e)}
                        className="absolute right-2 top-2 p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed pr-2">{n.body}</p>
                  
                  {n.link && (
                    <Link
                      href={n.link}
                      onClick={() => setOpen(false)}
                      className="text-[10px] font-bold text-primary hover:text-primary-dark transition-colors flex items-center gap-0.5 mt-0.5"
                    >
                      <span>Action Details</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              ))}

              {notifications.length === 0 && (
                <div className="text-center py-6 text-xs text-text-muted italic flex flex-col gap-1.5">
                  <span>No notifications in your inbox.</span>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
