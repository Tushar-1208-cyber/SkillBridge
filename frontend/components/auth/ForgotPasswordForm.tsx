'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Key, Mail, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '../../lib/api';

export const ForgotPasswordForm: React.FC = () => {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // STEP 1 Fields
  const [email, setEmail] = useState('');

  // STEP 2 Fields (OTP digits)
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(60);
  const otpRefs = useRef<HTMLInputElement[]>([]);

  // STEP 3 Fields
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');

  // 60-second countdown for Resend OTP
  useEffect(() => {
    if (step !== 2 || resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  // Handle Step 1: Submit Email to get OTP
  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('Reset OTP code dispatched to email!');
      setStep(2);
      setResendTimer(60);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to trigger reset email.');
    } finally {
      setLoading(false);
    }
  };

  // Handle digit box focus jumps
  const handleOtpChange = (value: string, idx: number) => {
    if (isNaN(Number(value))) return;
    
    const updated = [...otp];
    updated[idx] = value.substring(value.length - 1);
    setOtp(updated);

    // Auto-focus next digit box on input
    if (value && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  // Handle Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const joinedOtp = otp.join('');
    if (joinedOtp.length < 6) {
      toast.error('Please enter the complete 6-digit OTP code');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/verify-otp', { email, otp: joinedOtp });
      setResetToken(response.data.data.resetToken);
      toast.success('OTP verified successfully!');
      setStep(3);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid or expired OTP code.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Step 2 Resend OTP
  const handleResendOtp = async () => {
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setResendTimer(60);
      toast.success('A new OTP has been sent to your email.');
    } catch (err: any) {
      toast.error('Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Step 3: Update Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      toast.error('Please fill in password fields');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token: resetToken, password });
      toast.success('Password reset successful! Redirecting to login...');
      setTimeout(() => {
        router.push('/login?resetSuccess=true');
      }, 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* STEP 1: ENTER EMAIL */}
      {step === 1 && (
        <form onSubmit={handleSubmitEmail} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5 text-center mb-2">
            <h3 className="text-lg font-bold text-text-primary">Recover Password</h3>
            <p className="text-xs text-text-secondary">
              Enter your email address and we'll dispatch a 6-digit OTP code to verify your identity.
            </p>
          </div>

          <div className="flex flex-col gap-1 relative">
            <label className="text-xs font-semibold text-text-secondary">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="you@example.com"
                className="input-field w-full pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Dispatching OTP...</span>
              </>
            ) : (
              <span>Send OTP Code</span>
            )}
          </button>
        </form>
      )}

      {/* STEP 2: ENTER OTP */}
      {step === 2 && (
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5 text-center mb-2">
            <h3 className="text-lg font-bold text-text-primary">Verify OTP Code</h3>
            <p className="text-xs text-text-secondary">
              Enter the 6-digit code sent to **{email}**. Code expires in 10 minutes.
            </p>
          </div>

          {/* OTP Digit Boxes */}
          <div className="flex items-center justify-between gap-2 mt-2">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                type="text"
                maxLength={1}
                ref={(el) => {
                  otpRefs.current[idx] = el as HTMLInputElement;
                }}
                value={digit}
                onChange={(e) => handleOtpChange(e.target.value, idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className="w-12 h-14 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-center font-mono font-bold text-2xl outline-none bg-white transition-all shadow-sm"
              />
            ))}
          </div>

          {/* Resend actions */}
          <div className="flex justify-center items-center gap-1 mt-2 text-xs font-semibold">
            {resendTimer > 0 ? (
              <span className="text-text-muted">Resend OTP in {resendTimer}s</span>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading}
                className="text-primary hover:text-primary-dark transition-colors"
              >
                Resend OTP Code
              </button>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying OTP...</span>
              </>
            ) : (
              <span>Verify Code</span>
            )}
          </button>
        </form>
      )}

      {/* STEP 3: RESET PASSWORD */}
      {step === 3 && (
        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5 text-center mb-2">
            <h3 className="text-lg font-bold text-text-primary">Create New Password</h3>
            <p className="text-xs text-text-secondary">
              Establish a strong password of at least 8 characters.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-secondary">New Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-secondary">Confirm Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="input-field"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Password...</span>
              </>
            ) : (
              <span>Reset Password</span>
            )}
          </button>
        </form>
      )}

      <div className="text-center mt-6 text-xs font-semibold">
        <Link href="/login" className="text-text-muted hover:text-text-primary transition-colors">
          Back to Login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordForm;
