'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Video, Clock, MessageSquare, BookOpen, Send, CheckCircle, Loader2, ArrowLeft, Award } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../../../store/useStore';
import api from '../../../lib/api';
import { initSocket, getSocket } from '../../../lib/socket';
import { UserAvatar } from '../../../components/shared/UserAvatar';
import { RatingModal } from '../../../components/sessions/RatingModal';

export default function SessionRoomPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useStore();
  const socket = getSocket();

  const sessionId = params.sessionId as string;

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any | null>(null);
  
  // Call states
  const [roomUrl, setRoomUrl] = useState<string | null>(null);
  const [sessionTimer, setSessionTimer] = useState(0); // seconds elapsed

  // Shared widgets states
  const [notes, setNotes] = useState('');
  const [chatText, setChatText] = useState('');
  const [roomMessages, setRoomMessages] = useState<any[]>([]);

  // Rating States
  const [ratingOpen, setRatingOpen] = useState(false);
  const [endingSession, setEndingSession] = useState(false);
  const [coinNotification, setCoinNotification] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const notesTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Fetch Session details & verify guards on load
  const fetchSessionDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/sessions/${sessionId}`);
      const sessionObj = response.data.data;
      
      // Guard: User must be teacher or learner
      if (sessionObj.teacherId !== user?.id && sessionObj.learnerId !== user?.id) {
        toast.error('Unauthorized room access.');
        router.push('/sessions');
        return;
      }

      // Guard: Redirections if already completed or cancelled
      if (sessionObj.status === 'COMPLETED' || sessionObj.status === 'CANCELLED') {
        toast.error(`Session already ${sessionObj.status}. Redirecting...`);
        router.push('/sessions');
        return;
      }

      setSession(sessionObj);
      setNotes(sessionObj.teacherNote || '');

      // Check if room URL exists. If not, generate it
      if (sessionObj.roomUrl) {
        setRoomUrl(sessionObj.roomUrl);
      } else {
        const roomRes = await api.post(`/sessions/${sessionId}/room`);
        setRoomUrl(roomRes.data.data.roomUrl);
      }

      // Mark session status as IN_PROGRESS on entering call room
      if (sessionObj.status === 'CONFIRMED') {
        await api.put(`/sessions/${sessionId}/start`);
      }
    } catch (err: any) {
      toast.error('Failed to join live session room.');
      router.push('/sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sessionId && user) {
      fetchSessionDetails();
    }
  }, [sessionId, user]);

  // 2. Sockets event wires & Notes Syncing
  useEffect(() => {
    if (!socket || !session) return;

    // Join session socket room
    socket.emit('join_session_room', { sessionId });

    const handleRoomMessage = (msg: any) => {
      if (msg.senderId !== user?.id) {
        setRoomMessages((prev) => [...prev, msg]);
      }
    };

    const handleNoteUpdated = (payload: { content: string }) => {
      setNotes(payload.content);
    };

    const handleSessionCompleted = (payload: { sessionId: string }) => {
      if (payload.sessionId === sessionId) {
        toast.success('The session has been completed by your mentor!');
        setCoinNotification(true);
        setTimeout(() => {
          setCoinNotification(false);
          setRatingOpen(true);
        }, 3000);
      }
    };

    socket.on('new_message', handleRoomMessage);
    socket.on('note_updated', handleNoteUpdated);
    socket.on('session_status', handleSessionCompleted);

    return () => {
      socket.emit('leave_session_room', { sessionId });
      socket.off('new_message', handleRoomMessage);
      socket.off('note_updated', handleNoteUpdated);
      socket.off('session_status', handleSessionCompleted);
    };
  }, [socket, session]);

  // 3. Count Up Call timer clock
  useEffect(() => {
    if (loading || !session) return;
    
    // Start counting elapsed seconds
    timerRef.current = setInterval(() => {
      setSessionTimer((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, session]);

  // Sync Shared notes over sockets as user typing (Debounced to 500ms)
  const handleNoteChange = (content: string) => {
    setNotes(content);

    if (notesTimeoutRef.current) {
      clearTimeout(notesTimeoutRef.current);
    }

    notesTimeoutRef.current = setTimeout(() => {
      if (socket) {
        socket.emit('session_note_update', { sessionId, content });
      }
    }, 500);
  };

  // Chat send action
  const handleChatSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !socket) return;

    const chatMsg = {
      id: Math.random().toString(36).substring(7),
      senderId: user?.id || '',
      content: chatText.trim(),
      createdAt: new Date().toISOString(),
      senderName: user?.fullName.split(' ')[0],
    };

    // Emit via socket message room channel
    socket.emit('send_message', { receiverId: isTeacher ? session.learnerId : session.teacherId, content: chatText.trim() });
    
    // Append locally
    setRoomMessages((prev) => [...prev, chatMsg]);
    setChatText('');
  };

  // Complete & End session action (Teacher only)
  const handleEndSession = async () => {
    setEndingSession(true);
    try {
      await api.put(`/sessions/${sessionId}/complete`);
      
      // Notify peer over sockets
      if (socket) {
        socket.emit('session_status', { sessionId, newStatus: 'COMPLETED' });
      }

      toast.success('Session completed and credits transaction ledger updated!');
      setCoinNotification(true);
      
      setTimeout(() => {
        setCoinNotification(false);
        setRatingOpen(true);
      }, 3000);
    } catch (e) {
      toast.error('Failed to complete session.');
    } finally {
      setEndingSession(false);
    }
  };

  const handleReviewSuccess = () => {
    setRatingOpen(false);
    router.push('/sessions');
  };

  // Format Elapsed Timer Clock (MM:SS)
  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const padMin = mins.toString().padStart(2, '0');
    const padSec = secs.toString().padStart(2, '0');
    return `${padMin}:${padSec}`;
  };

  if (loading || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-sm font-semibold animate-pulse text-slate-400">Securing meeting call room...</span>
      </div>
    );
  }

  const isTeacher = session.teacherId === user?.id;
  const partner = isTeacher ? session.learner : session.teacher;

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-slate-950 text-white overflow-hidden">
      {/* LEFT COLUMN (70% WIDTH) - Daily.co Call workspace */}
      <div className="flex-1 flex flex-col justify-between h-full min-h-0 relative">
        {/* Info bar at top */}
        <div className="bg-slate-900/90 border-b border-slate-800 p-4 flex items-center justify-between shadow z-10 select-none">
          <div className="flex items-center gap-3">
            <UserAvatar fullName={partner.fullName} avatarUrl={partner.avatarUrl} size="sm" />
            <div className="flex flex-col">
              <span className="text-xs font-extrabold truncate max-w-[150px] sm:max-w-xs">{session.skill.name}</span>
              <span className="text-[10px] text-slate-400 mt-1">
                {isTeacher ? 'Student:' : 'Teacher:'} {partner.fullName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success/15 border border-success/20 text-success text-[8px] font-bold uppercase tracking-wider select-none animate-pulse">
              Live now
            </span>
            <button
              onClick={() => router.push('/sessions')}
              className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Video call room iFrame */}
        <div className="flex-1 w-full bg-slate-950 relative min-h-0">
          {roomUrl ? (
            <iframe
              src={roomUrl}
              allow="camera; microphone; display-capture; autoplay"
              className="w-full h-full border-none rounded-b-2xl shadow-premium"
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400 select-none">
              <Video className="w-12 h-12 text-slate-600 animate-pulse" />
              <span className="text-xs font-semibold">Generating Daily.co swap call links...</span>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN (30% WIDTH) - Sockets messaging and shared notes */}
      <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col shrink-0 h-[45vh] lg:h-full bg-slate-900 min-h-0">
        
        {/* TOP: Call clock timer & Complete session button */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-4 select-none shrink-0 bg-slate-950/20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-primary shadow-sm border border-slate-700">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <span className="font-mono text-base font-extrabold text-slate-300 leading-none">
              {formatTimer(sessionTimer)}
            </span>
          </div>

          {/* End session control */}
          {isTeacher && (
            <button
              onClick={handleEndSession}
              disabled={endingSession}
              className="btn-primary bg-success hover:bg-success/90 px-4 py-2 text-xs font-bold leading-none h-8 flex items-center justify-center gap-1 shrink-0"
            >
              {endingSession ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle className="w-3.5 h-3.5" />
              )}
              <span>Complete Swap</span>
            </button>
          )}
        </div>

        {/* MIDDLE: Sockets message live chat */}
        <div className="flex-1 flex flex-col justify-between border-b border-slate-800 min-h-0">
          <div className="p-3 bg-slate-950/30 border-b border-slate-800 flex items-center gap-1.5 select-none shrink-0 text-slate-400">
            <MessageSquare className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Live Sockets Chat</span>
          </div>

          {/* Live messages container */}
          <div className="flex-grow overflow-y-auto p-4 flex flex-col gap-3 min-h-0">
            {roomMessages.map((m, idx) => {
              const mine = m.senderId === user?.id;
              return (
                <div
                  key={idx}
                  className={`flex flex-col gap-0.5 max-w-[80%] ${
                    mine ? 'self-end items-end' : 'self-start items-start'
                  }`}
                >
                  <span className="text-[8px] font-bold text-slate-500">{m.senderName}</span>
                  <div className={`px-3 py-2 rounded-2xl text-xs font-medium leading-relaxed shadow-sm ${
                    mine
                      ? 'bg-primary text-white rounded-br-none'
                      : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                  }`}>
                    {m.content}
                  </div>
                </div>
              );
            })}

            {roomMessages.length === 0 && (
              <span className="text-[10px] text-slate-500 italic text-center py-6 select-none">
                Start swapping logs or messages inside the call!
              </span>
            )}
          </div>

          {/* Input messaging console */}
          <form onSubmit={handleChatSend} className="p-3 bg-slate-950/20 border-t border-slate-800 flex items-center gap-2 shrink-0">
            <input
              type="text"
              placeholder="Send live chat message..."
              className="flex-grow bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-1 focus:ring-primary placeholder-slate-500 text-white"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
            />
            <button
              type="submit"
              disabled={!chatText.trim()}
              className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 disabled:opacity-50 disabled:pointer-events-none hover:bg-primary-dark transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* BOTTOM: Shared Notes synchronizations */}
        <div className="h-44 bg-slate-950/20 p-4 flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-slate-400 select-none shrink-0">
            <BookOpen className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Shared notes synced</span>
          </div>
          <textarea
            placeholder="Type shared notes, links, task checklists or code blocks here... Synced instantly with your partner!"
            className="w-full flex-grow bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs outline-none focus:ring-1 focus:ring-primary placeholder-slate-500 text-white font-medium resize-none leading-relaxed"
            value={notes}
            onChange={(e) => handleNoteChange(e.target.value)}
          />
        </div>
      </div>

      {/* COIN NOTIFICATION ANIMATED OVERLAY */}
      {coinNotification && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center gap-4 text-center select-none animate-fadeIn">
          {/* Glowing spinning coin */}
          <div className="w-24 h-24 rounded-full bg-warning/10 flex items-center justify-center border-2 border-warning shadow-lg animate-spin-slow">
            <svg className="w-14 h-14 text-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8M9 12h6" />
            </svg>
          </div>
          <div className="flex flex-col gap-1 mt-2 max-w-sm">
            <h2 className="text-2xl font-extrabold text-warning">Transfer completed! 🪙</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Credits successfully transferred! Mentors wallet holds +50 credits. Loading reviews portal...
            </p>
          </div>
        </div>
      )}

      {/* RATING MODAL POPUP */}
      {ratingOpen && (
        <RatingModal
          sessionId={sessionId}
          partnerName={partner.fullName}
          onClose={() => {
            setRatingOpen(false);
            router.push('/sessions');
          }}
          onSuccess={handleReviewSuccess}
        />
      )}
    </div>
  );
}
