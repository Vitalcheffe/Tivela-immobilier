import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F5F7',
        surface: '#F7F7FA',
        stone: '#F5F5F7',
        ink: '#121216',
        muted: '#6B6B76',
        line: '#E8E8EE',
        cobalt: {
          DEFAULT: '#3B5BFF',
          deep: '#2A46E0',
          soft: '#E8EDFF'
        },
        brand: {
          DEFAULT: '#121216',
          deep: '#000000',
          soft: '#F5F5F7'
        },
        yield: {
          DEFAULT: '#1F7A4D',
          soft: '#DCFCE7'
        },
        mint: '#DCFCE7',
        lilac: '#F3E8FF',
        peach: '#FFEDD5',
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
        card: '0 18px 50px -28px rgba(18, 18, 22, 0.18)',
        lift: '0 30px 80px -36px rgba(18, 18, 22, 0.28)',
        search: '0 18px 50px -24px rgba(18, 18, 22, 0.22)',
        glass: '0 20px 60px -24px rgba(18, 18, 22, 0.28)'
      },
      borderRadius: {
        card: '28px',
        panel: '32px'
      }
    }
  },
  plugins: []
};

export default config;
