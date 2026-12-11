'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, CalendarRange, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { SessionCard } from '../../../components/sessions/SessionCard';
import { RatingModal } from '../../../components/sessions/RatingModal';
import { LoadingSkeleton } from '../../../components/shared/LoadingSkeleton';
import { EmptyState } from '../../../components/shared/EmptyState';

export default function SessionsPage() {
  const [activeTab, setActiveTab] = useState<'UPCOMING' | 'PENDING' | 'PAST'>('UPCOMING');
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);

  // Rating Modal States
  const [ratingSession, setRatingSession] = useState<any | null>(null);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);

  // Cancellation prompt States
  const [cancelSessionId, setCancelSessionId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelPromptOpen, setCancelPromptOpen] = useState(false);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/sessions?status=${activeTab.toLowerCase()}`);
      setSessions(response.data.data || []);
    } catch (err) {
      toast.error('Failed to load session details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [activeTab]);

  // Teacher Accepts Booking
  const handleAcceptSession = async (id: string) => {
    try {
      await api.put(`/sessions/${id}/confirm`);
      toast.success('Session booking accepted and escrow credits secured!');
      fetchSessions();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to accept session booking.');
    }
  };

  // Teacher Declines Booking (similar to cancel, but changes PENDING directly)
  const handleDeclineSession = async (id: string) => {
    try {
      await api.put(`/sessions/${id}/cancel`, { reason: 'Booking declined by teacher' });
      toast.success('Session booking declined successfully');
      fetchSessions();
    } catch (err: any) {
      toast.error('Failed to decline booking.');
    }
  };

  // Prompt Cancel booking
  const triggerCancelPrompt = (id: string) => {
    setCancelSessionId(id);
    setCancelReason('');
    setCancelPromptOpen(true);
  };

  const handleCancelSession = async () => {
    if (!cancelSessionId) return;
    if (!cancelReason) {
      toast.error('Please enter a cancellation reason.');
      return;
    }

    try {
      await api.put(`/sessions/${cancelSessionId}/cancel`, { reason: cancelReason });
      toast.success('Session cancelled and balance refunds processed!');
      setCancelPromptOpen(false);
      setCancelSessionId(null);
      fetchSessions();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel session booking.');
    }
  };

  const handleOpenReview = (session: any) => {
    setRatingSession(session);
    setRatingModalOpen(true);
  };

  const handleReviewSuccess = () => {
    setRatingModalOpen(false);
    setRatingSession(null);
    fetchSessions(); // reload list
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header */}
      <div className="flex flex-col gap-0.5 border-b border-slate-100 pb-4 select-none">
        <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2">
          <CalendarRange className="w-6 h-6 text-primary" />
          <span>My Exchange Sessions</span>
        </h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Track and manage your upcoming, pending, and past skill barter bookings.
        </p>
      </div>

      {/* Modern Tabs control */}
      <div className="flex border-b border-slate-200 select-none">
        {[
          { label: 'Upcoming', value: 'UPCOMING' },
          { label: 'Awaiting Confirmation', value: 'PENDING' },
          { label: 'Past & Completed', value: 'PAST' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value as any)}
            className={`py-3 px-6 text-xs font-bold border-b-2 transition-all leading-none ${
              activeTab === tab.value
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Lists workspace */}
      <div className="flex-1 w-full mt-2">
        {loading ? (
          <div className="grid gap-4 w-full">
            <LoadingSkeleton variant="list" count={3} />
          </div>
        ) : (
          <>
            <div className="grid gap-4 w-full">
              {sessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  onAccept={handleAcceptSession}
                  onDecline={handleDeclineSession}
                  onCancel={triggerCancelPrompt}
                  onLeaveReview={handleOpenReview}
                />
              ))}
            </div>

            {sessions.length === 0 && (
              <EmptyState
                title={`No ${activeTab.toLowerCase()} sessions`}
                description={
                  activeTab === 'UPCOMING'
                    ? 'Discover compatible partners inside AI matches and send a booking swap request!'
                    : activeTab === 'PENDING'
                    ? 'No pending session bookings awaiting actions.'
                    : 'Your completed swap history log is empty.'
                }
                iconName="CalendarRange"
                actionText="Find Matches"
                onActionClick={() => (window.location.href = '/matches')}
              />
            )}
          </>
        )}
      </div>

      {/* Leave review rating modal */}
      {ratingModalOpen && ratingSession && (
        <RatingModal
          sessionId={ratingSession.id}
          partnerName={ratingSession.teacherId === ratingSession.learnerId ? ratingSession.learner.fullName : ratingSession.teacher.fullName}
          onClose={() => setRatingModalOpen(false)}
          onSuccess={handleReviewSuccess}
        />
      )}

      {/* Cancellation Reason prompt Modal */}
      {cancelPromptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={() => setCancelPromptOpen(false)} />
          <div className="bg-white border border-slate-100 shadow-premium rounded-3xl w-full max-w-md p-6 flex flex-col gap-5 z-10 animate-fadeIn select-none">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                Cancel Session Booking
              </h3>
              <button
                onClick={() => setCancelPromptOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <XCircleIcon className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-xs text-text-secondary leading-relaxed">
              Are you sure you want to cancel this booking? If confirmed, any escrow credits will be fully refunded to the learner (unless cancelled within 1 hour, triggering late fee ratios).
            </p>

            <div className="flex flex-col gap-1 w-full text-left">
              <label className="text-xs font-semibold text-text-secondary">Reason for cancellation</label>
              <textarea
                placeholder="Sudden scheduling conflict. Let's reschedule next week..."
                rows={3}
                className="input-field py-2 text-xs font-medium"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                required
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setCancelPromptOpen(false)}
                className="btn-outline px-4 py-2 text-xs font-bold h-9 flex items-center justify-center"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelSession}
                className="btn-primary bg-danger hover:bg-danger/90 px-5 py-2 text-xs font-bold h-9 flex items-center justify-center"
              >
                Cancel Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Icon helper
function XCircleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
