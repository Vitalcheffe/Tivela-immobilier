import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FFFFFF',
        surface: '#F7F7F7',
        stone: '#F7F7F7',
        ink: '#111111',
        muted: '#6B6B6B',
        line: '#E8E8E8',
        brand: {
          DEFAULT: '#111111',
          deep: '#000000',
          soft: '#F7F7F7'
        },
        yield: {
          DEFAULT: '#1F7A4D',
          soft: '#EAF6EF'
        },
        gold: '#8A6A2F'
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-sans)']
      },
      maxWidth: {
        site: '80rem'
      },
      boxShadow: {
        card: '0 1px 0 rgba(17, 17, 17, 0.04)',
        lift: '0 24px 60px -28px rgba(17, 17, 17, 0.28)',
        search: '0 18px 50px -24px rgba(17, 17, 17, 0.28)'
      },
      borderRadius: {
        card: '16px'
      }
    }
  },
  plugins: []
};

export default config;
