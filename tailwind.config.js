/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0F766E',
        accent: '#7C3AED',
      }
    },
  },
  plugins: [],
}
