/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef7ff',
          100: '#d9edff',
          200: '#b7dcff',
          300: '#89c3ff',
          400: '#5aa6ff',
          500: '#3f8dff',
          600: '#2f70e6',
          700: '#2759b8',
          800: '#234c97',
          900: '#1f3f79'
        }
      },
      boxShadow: {
        soft: '0 10px 25px -15px rgba(0,0,0,0.15)'
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.65), rgba(255,255,255,0.4))'
      },
      borderRadius: {
        card: '16px'
      }
    },
  },
  plugins: [],
} 