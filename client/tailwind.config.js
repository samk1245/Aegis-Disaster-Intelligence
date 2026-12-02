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
        aegis: {
          bg: '#070B0A',
          forest: '#10251D',
          surface: '#0D1412',
          surface2: '#121C18',
          accent: '#5ED29C',
          accentHover: '#9AF0C5',
          mint: '#9AF0C5',
          cyan: '#53D9D0',
          text: '#F5F8F6',
          muted: '#A5B3AC',
        },
        command: {
          950: '#070B0A',
          900: '#0D1412',
          850: '#10251D',
          800: '#16231E',
          750: '#1C2C26',
          700: '#253830',
          600: '#374E44',
          500: '#647970',
          400: '#A5B3AC',
          300: '#C4D1CB',
          200: '#E1EAE6',
          100: '#F5F8F6',
          50: '#FAFDFB',
        },
        hazard: {
          critical: '#e14d58',
          high: '#f59e0b',
          moderate: '#eab308',
          low: '#5ED29C',
          info: '#53D9D0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', '"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        manrope: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        jakarta: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        card: '1rem',
        well: '0.75rem',
      },
      transitionTimingFunction: {
        aegis: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      animation: {
        'pulse-fast': 'pulse 1.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'radar-sweep': 'radar 4s linear infinite',
      },
      keyframes: {
        radar: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
};
