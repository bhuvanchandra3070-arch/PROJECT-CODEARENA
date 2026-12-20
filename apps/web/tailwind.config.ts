import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        arena: {
          bg: '#03040a',
          surface: '#080b18',
          elevated: '#0d1226',
          panel: '#0a0f21',
          border: 'rgba(148, 163, 184, 0.14)',
        },
        accent: {
          purple: '#9333ea',
          violet: '#a855f7',
          blue: '#3b82f6',
          cyan: '#06f7ff',
          sky: '#38bdf8',
          magenta: '#f43f97',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-space-grotesk)', 'var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass:
          '0 12px 40px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.07)',
        'glow-purple': '0 0 32px -6px rgba(168, 85, 247, 0.55)',
        'glow-cyan': '0 0 32px -6px rgba(6, 247, 255, 0.5)',
        'glow-magenta': '0 0 32px -6px rgba(244, 63, 151, 0.45)',
        'glow-blue': '0 0 32px -6px rgba(59, 130, 246, 0.5)',
      },
      backgroundImage: {
        'arena-radial':
          'radial-gradient(60% 50% at 15% 0%, rgba(168, 85, 247, 0.2), transparent 65%), radial-gradient(50% 45% at 88% 5%, rgba(6, 247, 255, 0.15), transparent 60%), radial-gradient(45% 40% at 50% 100%, rgba(244, 63, 151, 0.08), transparent 65%)',
        'arena-grid':
          'linear-gradient(to right, rgba(6, 247, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(168, 85, 247, 0.05) 1px, transparent 1px)',
        'gradient-brand':
          'linear-gradient(135deg, #9333ea 0%, #3b82f6 52%, #06f7ff 100%)',
        'gradient-cyber':
          'linear-gradient(135deg, #a855f7 0%, #f43f97 45%, #06f7ff 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-neon': {
          '0%, 100%': { opacity: '0.65' },
          '50%': { opacity: '1' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        float: 'float 6s ease-in-out infinite',
        'pulse-neon': 'pulse-neon 2.6s ease-in-out infinite',
        scanline: 'scanline 12s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
