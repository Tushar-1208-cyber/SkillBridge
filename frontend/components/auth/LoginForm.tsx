'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { useStore } from '../../store/useStore';
import { initSocket } from '../../lib/socket';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginInput = z.infer<typeof loginSchema>;

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const setAuth = useStore((state) => state.setAuth);
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: false },
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: data.email,
        password: data.password,
      });

      const { user, accessToken } = response.data.data;
      
      // Update global auth store
      setAuth(user, accessToken);
      
      // Establish Socket connections
      initSocket(accessToken);

      toast.success('Welcome back to SkillBridge!');
      router.push('/dashboard');
    } catch (err: any) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full">
      {/* Email Input */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-text-secondary">Email Address</label>
        <input
          type="email"
          placeholder="you@example.com"
          className="input-field"
          {...register('email')}
        />
        {errors.email && (
          <span className="text-xs text-danger font-medium mt-0.5">{errors.email.message}</span>
        )}
      </div>

      {/* Password Input */}
      <div className="flex flex-col gap-1 relative">
        <div className="flex justify-between items-center">
          <label className="text-xs font-semibold text-text-secondary">Password</label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-primary hover:text-primary-dark transition-colors"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            className="input-field w-full pr-10"
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && (
          <span className="text-xs text-danger font-medium mt-0.5">{errors.password.message}</span>
        )}
      </div>

      {/* Remember Me Checkbox */}
      <div className="flex items-center gap-2 mt-1">
        <input
          type="checkbox"
          id="rememberMe"
          className="w-4 h-4 border border-slate-200 rounded text-primary focus:ring-primary/20 accent-primary"
          {...register('rememberMe')}
        />
        <label htmlFor="rememberMe" className="text-xs text-text-secondary font-medium select-none cursor-pointer">
          Remember me for 7 days
        </label>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3 mt-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Signing you in...</span>
          </>
        ) : (
          <span>Log In</span>
        )}
      </button>
    </form>
  );
};

export default LoginForm;
