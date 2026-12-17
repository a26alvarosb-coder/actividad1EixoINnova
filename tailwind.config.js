/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'eixo-blue': {
          DEFAULT: '#0b548d',
          dark: '#094475',
        },
        'eixo-green': {
          DEFAULT: '#89bd24',
          dark: '#6f9a1d',
        },
        'eixo-gray-light': '#f4f6f9',
        'eixo-gray-text': '#4a5568',
        'eixo-dark': '#1a202c',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'eixo-grid': 'linear-gradient(to right, rgba(11,84,141,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,84,141,0.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        'eixo-grid': '44px 44px',
      },
    },
  },
  plugins: [],
}
