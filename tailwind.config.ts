import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#111110',
          soft: '#3B3A36',
          mute: '#6B6961',
        },
        paper: {
          DEFAULT: '#FBFAF7',
          sunk: '#F3F1EC',
          line: '#E3DFD6',
        },
        ember: {
          DEFAULT: '#D4502E',
          dark: '#A93A1F',
          soft: '#FBEAE4',
        },
        moss: {
          DEFAULT: '#4A5D43',
          soft: '#E8EDE3',
        },
      },
      fontFamily: {
        display: ['Iowan Old Style', 'Palatino Linotype', 'Palatino', 'Georgia', 'serif'],
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(17,17,16,0.04), 0 8px 24px -12px rgba(17,17,16,0.18)',
        lift: '0 2px 0 0 rgba(17,17,16,0.06), 0 18px 40px -20px rgba(17,17,16,0.28)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        rise: 'rise 240ms ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
