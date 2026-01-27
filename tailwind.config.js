/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#05070f',
          900: '#0b1020',
          850: '#0e1428',
          800: '#121833',
          700: '#1a2444',
          600: '#222e54',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        action: {
          500: '#fbbf24',
          600: '#f59e0b',
        },
        safe: {
          500: '#34d399',
          600: '#10b981',
        },
        danger: {
          500: '#fb7185',
          600: '#f43f5e',
        },
        primary: {
          50: '#f0fdff',
          100: '#ccfbff',
          200: '#99f6ff',
          300: '#66f0ff',
          400: '#33e9ff',
          500: '#00f5ff',
          600: '#00c4cc',
          700: '#009399',
          800: '#006266',
          900: '#003133',
        },
        dark: {
          50: '#e6e7eb',
          100: '#c0c3cd',
          200: '#969bac',
          300: '#6c738b',
          400: '#4d5573',
          500: '#2e375b',
          600: '#293153',
          700: '#232949',
          800: '#1d223f',
          900: '#0a0e27',
        },
        safety: {
          high: '#22c55e',
          medium: '#f59e0b',
          low: '#ef4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 12px 40px rgba(5, 7, 15, 0.35)',
        glow: '0 0 28px rgba(99, 102, 241, 0.35)',
        safe: '0 0 22px rgba(16, 185, 129, 0.35)',
        danger: '0 0 22px rgba(244, 63, 94, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2.6s ease-in-out infinite alternate',
        'float-up': 'floatUp 0.35s ease-out',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 8px rgba(99, 102, 241, 0.35)' },
          '100%': { boxShadow: '0 0 28px rgba(99, 102, 241, 0.6)' },
        },
        floatUp: {
          '0%': { transform: 'translateY(12px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
