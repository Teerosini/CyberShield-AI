/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#030712',
          bg: '#060814',
          card: 'rgba(9, 13, 31, 0.65)',
          cardLight: 'rgba(17, 24, 57, 0.8)',
          border: 'rgba(6, 182, 212, 0.15)',
          borderHover: 'rgba(6, 182, 212, 0.45)',
          blue: '#00d2ff',
          cyan: '#06b6d4',
          purple: '#d946ef',
          red: '#f43f5e',
          orange: '#f97316',
          green: '#10b981',
          text: '#94a3b8'
        }
      },
      fontFamily: {
        mono: ['Space Mono', 'Courier New', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(6, 182, 212, 0.35)',
        'glow-red': '0 0 15px rgba(244, 63, 94, 0.35)',
        'glow-purple': '0 0 15px rgba(217, 70, 239, 0.35)',
        'glow-green': '0 0 15px rgba(16, 185, 129, 0.35)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      },
      backgroundImage: {
        'cyber-grid': 'linear-gradient(to right, rgba(6, 182, 212, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(6, 182, 212, 0.05) 1px, transparent 1px)'
      },
      animation: {
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
