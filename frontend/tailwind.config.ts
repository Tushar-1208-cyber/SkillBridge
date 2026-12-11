import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366F1', // Indigo 500
          dark: '#4F46E5',    // Indigo 600
          light: '#818CF8',   // Indigo 400
        },
        secondary: {
          DEFAULT: '#8B5CF6', // Violet 500
          dark: '#7C3AED',    // Violet 600
          light: '#A78BFA',   // Violet 400
        },
        accent: {
          DEFAULT: '#06B6D4', // Cyan 500
          dark: '#0891B2',    // Cyan 600
        },
        background: '#F8FAFC', // Slate 50
        surface: '#FFFFFF',
        text: {
          primary: '#0F172A',   // Slate 900
          secondary: '#475569', // Slate 600
          muted: '#94A3B8',     // Slate 400
        },
        success: '#10B981', // Emerald 500
        warning: '#F59E0B', // Amber 500
        danger: '#EF4444',  // Red 500
        credit: '#F59E0B',  // Amber for all credit-related UI
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        premium: '0 4px 20px -2px rgba(99, 102, 241, 0.05), 0 2px 12px -1px rgba(99, 102, 241, 0.03)',
        glass: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-medium': 'float 4s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
