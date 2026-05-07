/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Oxanium', 'monospace'],
        body:    ['DM Sans', 'sans-serif'],
      },
      colors: {
        accent: 'var(--accent)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'spin-slow':  'spin 8s linear infinite',
        'float':      'float 5s ease-in-out infinite',
      },
    }
  },
  plugins: [],
}
