/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#f5f3ff', 100: '#ede9fe', 500: '#7c5cfc', 600: '#6844ef', 700: '#5635d9' },
        ink: '#182230'
      },
      boxShadow: { card: '0 8px 30px rgba(27, 38, 59, .06)' }
    }
  },
  plugins: []
};
