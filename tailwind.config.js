/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50: '#fbf8f2',
          100: '#f6f0e2',
          200: '#eddcc2',
          300: '#e1c29b',
          400: '#d3a371',
          500: '#c8874f',
          600: '#bb7142',
          700: '#9c5938',
          800: '#7e4832',
          900: '#673d2c',
        },
        obsidian: {
          800: '#141824',
          900: '#0b0f19',
          950: '#060910',
        }
      },
      boxShadow: {
        'luxury': '0 10px 40px -10px rgba(0, 0, 0, 0.08), 0 2px 10px -2px rgba(0, 0, 0, 0.04)',
        'luxury-dark': '0 20px 50px -15px rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
        'gold-glow': '0 0 25px -5px rgba(245, 158, 11, 0.25)',
      }
    },
  },
  plugins: [],
}
