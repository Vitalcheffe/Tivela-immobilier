import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FFFFFF',
        surface: '#F8FAFC',
        stone: '#F5F5F4',
        ink: '#0F172A',
        muted: '#64748B',
        line: '#E2E8F0',
        brand: {
          DEFAULT: '#0B5FFF',
          deep: '#0847C7',
          soft: '#E8F0FF'
        },
        yield: {
          DEFAULT: '#047857',
          soft: '#ECFDF5'
        },
        gold: '#B45309'
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-sans)']
      },
      maxWidth: {
        site: '80rem'
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.06), 0 8px 24px -12px rgba(15, 23, 42, 0.12)',
        lift: '0 12px 40px -16px rgba(15, 23, 42, 0.22)',
        search: '0 18px 50px -20px rgba(15, 23, 42, 0.35)'
      },
      borderRadius: {
        card: '12px'
      }
    }
  },
  plugins: []
};

export default config;
