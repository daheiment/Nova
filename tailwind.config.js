/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/src/**/*.{ts,tsx,html}', './src/renderer/index.html'],
  theme: {
    extend: {
      colors: {
        // Nova design tokens
        base: {
          900: '#08080d',
          800: '#0e0e18',
          700: '#141422',
          600: '#1c1c2e',
          500: '#252540',
        },
        accent: {
          DEFAULT: '#7c6cff',
          dim: '#5a4de8',
          glow: '#9b8eff',
          muted: '#7c6cff33',
        },
        emerald: {
          nova: '#00e5a0',
          dim: '#00b37e',
          muted: '#00e5a022',
        },
        crimson: {
          nova: '#ff4d6a',
          dim: '#cc2d4a',
          muted: '#ff4d6a22',
        },
        text: {
          primary: '#f0f0ff',
          secondary: '#9090b8',
          muted: '#5a5a80',
        },
        border: {
          DEFAULT: '#ffffff0f',
          bright: '#ffffff1a',
          accent: '#7c6cff40',
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        'glow-accent': '0 0 20px #7c6cff33',
        'glow-green': '0 0 20px #00e5a033',
        'glow-red': '0 0 20px #ff4d6a33',
        'card': '0 4px 24px #00000060',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-in': 'slideIn 0.2s ease-out',
      },
      keyframes: {
        glow: {
          from: { boxShadow: '0 0 10px #7c6cff44' },
          to: { boxShadow: '0 0 30px #7c6cff88, 0 0 60px #7c6cff22' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-8px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        }
      }
    }
  },
  plugins: []
}
