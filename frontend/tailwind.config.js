/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: { DEFAULT: '#0d0e10', light: '#1a1c1f' },
        gold: { DEFAULT: '#c8a24a', light: '#e0c274', dark: '#9c7d33' },
        petrol: { DEFAULT: '#0f3d3e', light: '#1a5a5c' },
      },
      fontFamily: {
        sans: ['var(--font-body)'],
        display: ['var(--font-display)'],
      },
    },
  },
  plugins: [],
};
