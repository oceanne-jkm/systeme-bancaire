/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // ← IMPORTANT: active le mode sombre par classe
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0766ff',
          hover: '#0552d4',
          light: '#e8f0fe'
        },
        background: '#f3f7f8',
        'background-dark': '#0f172a',
        surface: '#ffffff',
        'surface-dark': '#1e293b',
        'text-primary': '#1a1a2e',
        'text-primary-dark': '#f1f5f9',
        'text-secondary': '#64748b',
        'text-secondary-dark': '#94a3b8',
        success: '#10b981',
        danger: '#ef4444',
        warning: '#f59e0b'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}