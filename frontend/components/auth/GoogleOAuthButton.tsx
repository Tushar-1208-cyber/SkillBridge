import React from 'react';
import logger from '../../lib/utils';

export const GoogleOAuthButton: React.FC = () => {
  const handleGoogleLogin = () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    // Redirect browser to Google Oauth trigger route
    window.location.href = `${API_URL}/auth/google`;
  };

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold active:scale-[0.98] transition-all duration-200 text-sm shadow-sm"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path
          fill="#EA4335"
          d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.6 15.01 1 12 1 7.24 1 3.21 3.76 1.25 7.78l3.85 2.99C6.07 7.08 8.8 5.04 12 5.04z"
        />
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.43c-.28 1.44-1.09 2.67-2.33 3.51l3.61 2.8c2.12-1.95 3.34-4.83 3.34-8.46z"
        />
        <path
          fill="#FBBC05"
          d="M5.1 14.77c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27L1.25 7.24C.45 8.9.01 10.75.01 12.5s.44 3.6 1.24 5.26l3.85-2.99z"
        />
        <path
          fill="#34A853"
          d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.61-2.8c-1.01.68-2.3 1.09-3.97 1.09-3.2 0-5.93-2.04-6.9-5.73l-3.85 2.99C3.21 20.24 7.24 23 12 23z"
        />
      </svg>
      <span>Continue with Google</span>
    </button>
  );
};

export default GoogleOAuthButton;
