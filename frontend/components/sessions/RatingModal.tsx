'use client';

import React, { useState } from 'react';
import { X, Star, Loader2, PenTool } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';

interface RatingModalProps {
  sessionId: string;
  partnerName: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const RatingModal: React.FC<RatingModalProps> = ({
  sessionId,
  partnerName,
  onClose,
  onSuccess,
}) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    try {
      await api.post(`/reviews/session/${sessionId}`, {
        rating,
        comment,
      });

      toast.success('Your rating and review has been submitted!');
      onSuccess();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to submit review feedback.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Box */}
      <div className="bg-white border border-slate-100 shadow-premium rounded-3xl w-full max-w-md p-6 flex flex-col gap-6 z-10 animate-fadeIn select-none">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
            Leave Swap Review
          </h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center flex flex-col items-center gap-1.5 mt-1">
          <span className="text-sm text-text-secondary leading-relaxed">
            How was your exchange experience with **{partnerName}**?
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 items-center">
          {/* 5-Star Interactive rating selectors */}
          <div className="flex items-center gap-2 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
                className="p-1 hover:scale-110 transition-transform cursor-pointer"
              >
                <Star
                  className={`w-10 h-10 transition-colors ${
                    star <= (hoverRating || rating)
                      ? 'text-amber-500 fill-amber-500'
                      : 'text-slate-200 fill-transparent'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Feedback comment input */}
          <div className="flex flex-col gap-1 w-full text-left">
            <label className="text-xs font-semibold text-text-secondary flex items-center gap-1">
              <PenTool className="w-3.5 h-3.5 text-slate-400" />
              <span>Tell us about your session...</span>
            </label>
            <textarea
              placeholder="Priya was a patient mentor! She walked me through figma variants and layouts in a structured way. Highly recommended!"
              rows={3}
              className="input-field w-full py-2"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 w-full border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn-outline px-5 py-2 h-9 text-xs flex items-center justify-center font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-6 py-2 h-9 text-xs flex items-center justify-center font-bold bg-primary"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Review</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RatingModal;
