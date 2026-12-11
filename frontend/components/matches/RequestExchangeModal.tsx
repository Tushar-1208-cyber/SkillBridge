'use client';

import React, { useState } from 'react';
import { X, Calendar, MessageSquare, Award, Clock, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { UserAvatar } from '../shared/UserAvatar';
import { useStore } from '../../store/useStore';
import api from '../../lib/api';

interface RequestExchangeModalProps {
  teacher: any;
  skillsList: string[];
  onClose: () => void;
  onSuccess: () => void;
}

export const RequestExchangeModal: React.FC<RequestExchangeModalProps> = ({
  teacher,
  skillsList,
  onClose,
  onSuccess,
}) => {
  const { user, updateUser } = useStore();
  const [loading, setLoading] = useState(false);

  // Form states
  const [selectedSkill, setSelectedSkill] = useState(skillsList[0] || '');
  const [dateVal, setDateVal] = useState('');
  const [timeSlot, setTimeSlot] = useState('AFTERNOON'); // MORNING, AFTERNOON, EVENING
  const [teacherNote, setTeacherNote] = useState('');

  // 14 days booking range
  const getMinMaxDates = () => {
    const today = new Date();
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 14);

    const minStr = today.toISOString().split('T')[0];
    const maxStr = maxDate.toISOString().split('T')[0];
    return { minStr, maxStr };
  };

  const { minStr, maxStr } = getMinMaxDates();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedSkill) {
      toast.error('Please select the skill you wish to learn.');
      return;
    }
    if (!dateVal) {
      toast.error('Please pick a date for the session exchange.');
      return;
    }

    setLoading(true);
    try {
      // Find matching Skill ID based on skill name
      const skillsResponse = await api.get('/skills');
      const skillCatalog = skillsResponse.data.data.raw || [];
      const skillObj = skillCatalog.find((s: any) => s.name === selectedSkill);

      if (!skillObj) {
        toast.error('Selected skill does not exist.');
        setLoading(false);
        return;
      }

      // Map timeSlot to representative hours
      let hourOffset = 14; // Default afternoon (2 PM)
      if (timeSlot === 'MORNING') hourOffset = 10;
      if (timeSlot === 'EVENING') hourOffset = 18;

      const scheduledDate = new Date(dateVal);
      scheduledDate.setHours(hourOffset, 0, 0, 0);

      // Book session request
      await api.post('/sessions', {
        teacherId: teacher.id,
        skillId: skillObj.id,
        scheduledAt: scheduledDate.toISOString(),
        durationMin: 60,
        teacherNote,
      });

      // Update credit balance locally (doesn't deduct immediately, but checks escrow confirmation)
      toast.success('Exchange request submitted successfully! Teacher notified.');
      
      onSuccess();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to submit exchange booking request.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Modal backdrop */}
      <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Card */}
      <div className="bg-white border border-slate-100 shadow-premium rounded-3xl w-full max-w-lg p-6 md:p-8 flex flex-col gap-6 z-10 animate-fadeIn max-h-[90vh] overflow-y-auto select-none">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wide">
            Request Skill Swap
          </h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Teacher profile brief */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-4 rounded-2xl">
          <UserAvatar fullName={teacher.fullName} avatarUrl={teacher.avatarUrl} size="md" />
          <div className="flex flex-col">
            <span className="text-sm font-extrabold text-slate-800 leading-none">{teacher.fullName}</span>
            <span className="text-[10px] text-text-muted font-bold mt-1">Mentor • @{teacher.username}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Skill Select Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Which skill do you want to learn?</label>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="input-field py-2.5 text-xs font-semibold cursor-pointer"
            >
              {skillsList.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker (input date) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Choose Date (Next 14 days)</label>
            <div className="relative">
              <input
                type="date"
                min={minStr}
                max={maxStr}
                value={dateVal}
                onChange={(e) => setDateVal(e.target.value)}
                className="input-field w-full pl-10"
                required
              />
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            </div>
          </div>

          {/* Time Slot Buttons */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-text-secondary flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Preferred Time Slot</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Morning (9-12)', value: 'MORNING' },
                { label: 'Afternoon (12-5)', value: 'AFTERNOON' },
                { label: 'Evening (5-9)', value: 'EVENING' },
              ].map((slot) => (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() => setTimeSlot(slot.value)}
                  className={`py-2 px-1 text-[10px] font-bold rounded-xl border transition-all ${
                    timeSlot === slot.value
                      ? 'bg-primary border-primary text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          </div>

          {/* Proposal Message */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>Personal booking note</span>
            </label>
            <textarea
              placeholder="Hi! I'd love to learn Graphic Design from you on Thursday afternoon. In exchange, I can teach you React coding..."
              rows={3}
              className="input-field py-2"
              value={teacherNote}
              onChange={(e) => setTeacherNote(e.target.value)}
            />
          </div>

          {/* Ledger calculations summary */}
          <div className="flex justify-between items-center p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs mt-2">
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-text-secondary">Booking Cost:</span>
              <span className="font-extrabold text-danger font-mono">-50 credits</span>
            </div>
            <div className="w-[1px] h-8 bg-slate-200" />
            <div className="flex flex-col gap-0.5 text-right">
              <span className="font-semibold text-text-secondary">Your Balance:</span>
              <span className="font-extrabold text-indigo-600 font-mono">{user?.creditBalance} cr</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn-outline px-5 py-2.5 text-xs font-bold leading-none h-10 flex items-center justify-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-6 py-2.5 text-xs font-bold leading-none h-10 flex items-center justify-center bg-primary"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Confirm Request</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestExchangeModal;
