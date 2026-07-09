/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#0f0f11',
        orangeSunshine: '#FF5B00',
        yoyoPink: '#FF007F',
        neoSurface: '#161618', // slightly lighter for cards
      },
      boxShadow: {
        'neo-out': '8px 8px 16px #060607, -8px -8px 16px #18181b',
        'neo-in': 'inset 8px 8px 16px #060607, inset -8px -8px 16px #18181b',
        'neo-sm-out': '4px 4px 8px #060607, -4px -4px 8px #18181b',
        'neo-sm-in': 'inset 4px 4px 8px #060607, inset -4px -4px 8px #18181b',
      }
    },
  },
  plugins: [],
}
