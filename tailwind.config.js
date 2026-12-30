/** @type {import('tailwindcss').Config} */
export default {
  content: ['./www/**/*.{html,js}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#080b14',
        violet: { 450: '#8174ff' },
      },
      boxShadow: {
        glow: '0 0 70px rgba(111, 92, 255, .18)',
      },
    },
  },
  plugins: [],
};
