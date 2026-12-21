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
        gold: {
          DEFAULT: '#E7A93C',
          soft: '#FBF1DC',
        },
        moss: {
          DEFAULT: '#4A5D43',
          soft: '#E8EDE3',
        },
        plum: {
          DEFAULT: '#4B2E4F',
          soft: '#F1E8F1',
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
        float: '0 30px 60px -30px rgba(17,17,16,0.45), 0 8px 20px -12px rgba(17,17,16,0.2)',
        glow: '0 0 0 1px rgba(212,80,46,0.14), 0 18px 50px -18px rgba(212,80,46,0.45)',
      },
      backgroundImage: {
        'ember-glow': 'radial-gradient(60% 60% at 50% 40%, rgba(212,80,46,0.28), transparent 70%)',
        'aurora-warm':
          'radial-gradient(50% 50% at 15% 20%, rgba(212,80,46,0.22), transparent 65%), radial-gradient(45% 45% at 85% 10%, rgba(231,169,60,0.28), transparent 60%), radial-gradient(55% 55% at 60% 85%, rgba(75,46,79,0.18), transparent 70%)',
        'grid-lines':
          'linear-gradient(to right, rgba(17,17,16,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,16,0.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '48px 48px',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -14px, 18px)' },
        },
        drift: {
          '0%': { transform: 'translate3d(-2%, -1%, 0) scale(1)' },
          '50%': { transform: 'translate3d(2%, 2%, 0) scale(1.06)' },
          '100%': { transform: 'translate3d(-1%, 3%, 0) scale(1.02)' },
        },
        orbit: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'scale(.85)' },
          '60%': { opacity: '1', transform: 'scale(1.04)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseRing: {
          '0%': { opacity: '0.55', transform: 'scale(.9)' },
          '70%': { opacity: '0', transform: 'scale(1.6)' },
          '100%': { opacity: '0', transform: 'scale(1.6)' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        growBar: {
          '0%': { transform: 'scaleY(0)' },
          '100%': { transform: 'scaleY(1)' },
        },
        sweep: {
          '0%': { transform: 'translateX(-120%) skewX(-12deg)' },
          '100%': { transform: 'translateX(220%) skewX(-12deg)' },
        },
      },
      animation: {
        rise: 'rise 240ms ease-out both',
        float: 'float 7s ease-in-out infinite',
        drift: 'drift 18s ease-in-out infinite alternate',
        orbit: 'orbit 26s linear infinite',
        spinSlower: 'spinSlow 38s linear infinite',
        travel: 'travel 4.8s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        marquee: 'marquee 32s linear infinite',
        pop: 'pop 420ms cubic-bezier(.2,.8,.2,1) both',
        pulseRing: 'pulseRing 2.6s cubic-bezier(.2,.6,.2,1) infinite',
        gradientShift: 'gradientShift 9s ease infinite',
        growBar: 'growBar 900ms cubic-bezier(.2,.8,.2,1) both',
        sweep: 'sweep 900ms ease',
      },
    },
  },
  plugins: [],
};

export default config;
