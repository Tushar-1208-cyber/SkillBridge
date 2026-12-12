import React from 'react';
import Link from 'next/link';
import { Calendar, Video, ArrowRight } from 'lucide-react';
import { formatDate } from '../../lib/utils';
import { UserAvatar } from '../shared/UserAvatar';

interface UpcomingSessionsProps {
  sessions: any[];
}

export const UpcomingSessions: React.FC<UpcomingSessionsProps> = ({ sessions }) => {
  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex justify-between items-center select-none">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
            Upcoming Booked Sessions
          </h3>
        </div>
        <Link
          href="/sessions"
          className="text-xs font-bold text-primary hover:text-primary-dark transition-colors flex items-center gap-0.5"
        >
          <span>All Sessions</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        {sessions.slice(0, 2).map((session: any) => {
          const formattedDate = formatDate(session.scheduledAt, 'PPPP p');
          const isLive = session.status === 'IN_PROGRESS';

          return (
            <div
              key={session.id}
              className="bg-white border border-slate-100 p-5 rounded-2xl shadow-premium flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:scale-[1.005] transition-transform"
            >
              <div className="flex items-center gap-3">
                <UserAvatar fullName={session.teacher.fullName} avatarUrl={session.teacher.avatarUrl} size="md" />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-extrabold text-slate-800 truncate">{session.skill.name}</span>
                  <span className="text-[11px] text-text-secondary mt-0.5 leading-none">
                    With {session.teacher.fullName} • {session.durationMin}m
                  </span>
                  <span className="text-[10px] text-text-muted mt-1 leading-none font-medium">
                    {formattedDate}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                {isLive ? (
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
                  </span>
                ) : null}
                <Link
                  href={`/session-room/${session.id}`}
                  className={`btn-primary px-4 py-2 text-xs font-bold flex items-center gap-1.5 h-9 bg-primary`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Join Workspace</span>
                </Link>
              </div>
            </div>
          );
        })}

        {sessions.length === 0 && (
          <div className="w-full text-center text-xs text-text-muted italic glass-card border border-dashed p-8 flex flex-col gap-2">
            <span>You have no upcoming booked sessions scheduled.</span>
            <Link href="/matches" className="text-primary font-bold hover:underline">
              Find partners and book a session now!
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpcomingSessions;
