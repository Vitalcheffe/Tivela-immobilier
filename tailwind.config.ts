import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0A0A0B',
        charcoal: '#141416',
        'charcoal-2': '#1A1A1E',
        alabaster: '#F6F4EF',
        limestone: '#E8E3D9',
        brass: {
          DEFAULT: '#B89B5E',
          soft: '#CDB684',
          deep: '#96794A'
        },
        ink: '#111111',
        slate: '#6E6A63'
      },
      fontFamily: {
        serif: ['var(--font-serif)'],
        sans: ['var(--font-sans)']
      },
      letterSpacing: {
        luxe: '0.28em'
      },
      maxWidth: {
        editorial: '78rem'
      },
      boxShadow: {
        card: '0 24px 60px -30px rgba(10, 10, 11, 0.55)',
        lift: '0 40px 90px -40px rgba(10, 10, 11, 0.7)'
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        shimmer: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.85' }
        }
      },
      animation: {
        'fade-in': 'fade-in 1.4s ease both',
        shimmer: 'shimmer 7s ease-in-out infinite'
      }
    }
  },
  plugins: []
};

export default config;
