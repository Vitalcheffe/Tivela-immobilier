import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#EEF1F5',
        surface: '#FFFFFF',
        stone: '#E4E8EE',
        ink: '#111114',
        muted: '#5F6672',
        faint: '#8A8F98',
        line: 'rgba(17, 17, 20, 0.08)',
        cobalt: {
          DEFAULT: '#2F55FF',
          deep: '#1E3FE0',
          soft: '#E7ECFF'
        },
        brand: {
          DEFAULT: '#111114',
          deep: '#000000',
          soft: '#EEF1F5'
        },
        yield: {
          DEFAULT: '#1F9A5B',
          soft: '#D9F8E8'
        },
        mint: '#D9F8E8',
        lilac: '#EDE7FF',
        peach: '#FFE8D6',
        pink: {
          DEFAULT: '#FF5FA8'
        },
        leaf: '#3CCB7F',
        orange: {
          DEFAULT: '#F59A4A',
          800: '#9A3412'
        },
        lavender: '#A78BFA',
        gold: '#8A6A2F'
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-sans)'],
        serif: ['var(--font-serif)']
      },
      maxWidth: {
        site: '80rem',
        editorial: '78rem'
      },
      boxShadow: {
        card: '0 18px 50px -28px rgba(18, 22, 40, 0.18)',
        lift: '0 30px 80px -36px rgba(18, 22, 40, 0.28)',
        search: '0 18px 50px -24px rgba(18, 22, 40, 0.22)',
        glass: '0 20px 60px -24px rgba(18, 22, 40, 0.28)'
      },
      borderRadius: {
        card: '28px',
        panel: '32px'
      },
      transitionTimingFunction: {
        estate: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }
    }
  },
  plugins: []
};

export default config;
