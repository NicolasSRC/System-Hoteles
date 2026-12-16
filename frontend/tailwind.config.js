/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0f172a',
          950: '#070c16',
          900: '#0f172a',
          800: '#172136',
          700: '#26334b',
          600: '#3b4a63',
          500: '#5b6a82',
          400: '#8b97aa',
          300: '#b6bfcd',
        },
        gold: {
          DEFAULT: '#c19a5b',
          50: '#fbf7ef',
          100: '#f4ead7',
          200: '#e9d6b4',
          300: '#d9bd8b',
          400: '#cda76b',
          500: '#c19a5b',
          600: '#a67f43',
          700: '#846535',
        },
        cream: {
          DEFAULT: '#f7f3ec',
          50: '#fcfaf6',
          100: '#f7f3ec',
          200: '#efe8db',
          300: '#e3d8c5',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -14px rgba(15, 23, 42, 0.16)',
        card: '0 28px 60px -34px rgba(15, 23, 42, 0.35)',
        gold: '0 14px 30px -14px rgba(193, 154, 91, 0.65)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};
