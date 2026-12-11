'use client';

import React from 'react';
import { Star, Video, XCircle, CheckCircle, Trash2, Calendar } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '../../lib/utils';
import { UserAvatar } from '../shared/UserAvatar';
import { SessionStatusBadge } from './SessionStatusBadge';
import { useStore } from '../../store/useStore';

interface SessionCardProps {
  session: any;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  onCancel: (id: string) => void;
  onLeaveReview: (session: any) => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({
  session,
  onAccept,
  onDecline,
  onCancel,
  onLeaveReview,
}) => {
  const { user } = useStore();

  const isTeacher = session.teacherId === user?.id;
  const partner = isTeacher ? session.learner : session.teacher;
  const formattedDate = formatDate(session.scheduledAt, 'PPP p');

  // Verify if session room joins can be triggered (starts 15 minutes before booking time)
  const canJoin = () => {
    const sessionTime = new Date(session.scheduledAt).getTime();
    const now = Date.now();
    const fifteenMins = 15 * 60 * 1000;
    
    // Allow if confirmed and within fifteen mins or live
    return (
      (session.status === 'CONFIRMED' && now >= sessionTime - fifteenMins) ||
      session.status === 'IN_PROGRESS'
    );
  };

  const isPending = session.status === 'PENDING';
  const isConfirmed = session.status === 'CONFIRMED';
  const isCompleted = session.status === 'COMPLETED';
  const isCancelled = session.status === 'CANCELLED';
  const isLive = session.status === 'IN_PROGRESS';

  return (
    <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-premium flex flex-col justify-between gap-5 hover:scale-[1.005] transition-transform">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        {/* Tutor / Learner Info */}
        <div className="flex items-center gap-3">
          <UserAvatar fullName={partner.fullName} avatarUrl={partner.avatarUrl} size="md" />
          <div className="flex flex-col min-w-0">
            <span className="text-base font-extrabold text-slate-800 leading-snug truncate">
              {session.skill.name}
            </span>
            <span className="text-xs text-text-secondary mt-1 flex items-center gap-1 font-medium">
              <span>{isTeacher ? 'Teaching to:' : 'Learning from:'}</span>
              <strong className="text-slate-700 font-extrabold">{partner.fullName}</strong>
            </span>
          </div>
        </div>

        {/* Status Badge + Credit cost indicator */}
        <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 shrink-0 select-none">
          <SessionStatusBadge status={session.status} />
          
          <span
            className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
              isTeacher
                ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                : 'bg-rose-50 border-rose-100 text-rose-700'
            }`}
          >
            {isTeacher ? `+${session.creditCost} cr` : `-${session.creditCost} cr`}
          </span>
        </div>
      </div>

      {/* Date & Time display */}
      <div className="flex items-center gap-2.5 text-xs text-text-secondary font-semibold bg-slate-50 border border-slate-100 rounded-xl p-3 select-none">
        <Calendar className="w-4 h-4 text-primary shrink-0" />
        <span>{formattedDate}</span>
      </div>

      {/* Booking Teacher note */}
      {session.teacherNote && (
        <div className="text-xs text-text-secondary bg-slate-50/50 border border-dashed border-slate-200 rounded-xl p-3 italic">
          <strong>Proposal Note:</strong> "{session.teacherNote}"
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4 mt-1">
        {/* Case 1: Session is PENDING and current user is TEACHER */}
        {isPending && isTeacher && (
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => onDecline(session.id)}
              className="btn-outline flex-1 sm:flex-none border-danger text-danger hover:bg-danger/5 px-4 py-2 text-xs font-bold leading-none h-9 flex items-center justify-center"
            >
              <XCircle className="w-4 h-4" />
              <span>Decline</span>
            </button>
            <button
              onClick={() => onAccept(session.id)}
              className="btn-primary flex-grow-[2] sm:flex-none px-5 py-2 text-xs font-bold leading-none h-9 flex items-center justify-center bg-success shadow-success/10"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Accept booking</span>
            </button>
          </div>
        )}

        {/* Case 2: Session is PENDING and current user is LEARNER */}
        {isPending && !isTeacher && (
          <button
            onClick={() => onCancel(session.id)}
            className="btn-outline px-4 py-2 text-xs font-bold border-danger text-danger hover:bg-danger/5 flex items-center justify-center gap-1.5 h-9 w-full sm:w-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Cancel Request</span>
          </button>
        )}

        {/* Case 3: Session is CONFIRMED or LIVE */}
        {(isConfirmed || isLive) && (
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => onCancel(session.id)}
              className="btn-outline px-4 py-2 text-xs font-bold border-danger text-danger hover:bg-danger/5 flex items-center justify-center gap-1.5 h-9 flex-1 sm:flex-none"
            >
              <Trash2 className="w-4 h-4" />
              <span>Cancel</span>
            </button>

            <Link
              href={`/session-room/${session.id}`}
              className={`btn-primary px-5 py-2 text-xs font-bold flex items-center justify-center gap-1.5 h-9 flex-grow-[2] sm:flex-none bg-primary shadow-primary/10`}
            >
              <Video className="w-4 h-4" />
              <span>Go to Workspace</span>
            </Link>
          </div>
        )}

        {/* Case 4: Session is COMPLETED and review not posted yet */}
        {isCompleted && !session.review && !isTeacher && (
          <button
            onClick={() => onLeaveReview(session)}
            className="btn-primary px-4 py-2 text-xs font-bold flex items-center justify-center gap-1.5 h-9 bg-warning hover:bg-warning shadow-warning/10 text-white w-full sm:w-auto"
          >
            <Star className="w-4 h-4 fill-current" />
            <span>Leave Review</span>
          </button>
        )}

        {/* Case 5: Session is COMPLETED and review is already left */}
        {isCompleted && session.review && (
          <div className="text-xs text-text-muted italic select-none">
            Reviewed: {session.review.rating} ★ left
          </div>
        )}

        {/* Case 6: Session is CANCELLED */}
        {isCancelled && (
          <div className="text-xs text-danger font-medium select-none truncate max-w-[200px]">
            Reason: {session.cancelReason || 'Cancelled by peer'}
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionCard;
