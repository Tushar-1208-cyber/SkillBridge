'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '../../store/useStore';
import axios from 'axios';
import api from '../../lib/api';
import { initSocket } from '../../lib/socket';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const router = useRouter();
  const { isAuthenticated, accessToken, setAuth, clearAuth } = useStore();
  const [loading, setLoading] = useState(!isAuthenticated);

  useEffect(() => {
    const checkVerification = async () => {
      if (isAuthenticated) {
        setLoading(false);
        // Ensure Socket connection is active
        if (accessToken) {
          initSocket(accessToken);
        }
        return;
      }

      try {
        // Attempt an initial silent token refresh (handles page refresh auth persistence)
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        const response = await axios.post(`${API_URL}/auth/refresh-token`, {}, { withCredentials: true });
        const { accessToken: newAccessToken } = response.data.data;

        const userResponse = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${newAccessToken}` },
        });

        setAuth(userResponse.data.data, newAccessToken);
        initSocket(newAccessToken);
        setLoading(false);
      } catch (err) {
        clearAuth();
        setLoading(false);
        router.push('/login?session=required');
      }
    };

    checkVerification();
  }, [isAuthenticated, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-primary animate-spin" />
        <span className="text-sm font-semibold text-text-secondary animate-pulse">
          Authenticating secure session...
        </span>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : null;
};

export default ProtectedRoute;
