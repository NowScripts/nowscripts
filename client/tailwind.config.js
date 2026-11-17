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
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'system-ui', 'sans-serif'],
      },
      colors: {
        mono: {
          black: '#090909',
          dark: '#171717',
          surface: '#262626',
          border: '#303030',
          hover: '#404040',
          medium: '#737373',
          muted: '#A3A3A3',
          light: '#D4D4D4',
          white: '#F5F5F5',
        },
        warm: {
          charcoal: '#171513',
          darkbrown: '#211C19',
          amber: '#D99A62',
          rose: '#C98276',
          white: '#E8DCCF',
          border: '#2e2621',
        },
        now: {
          primary: '#FF5A5F', // Logo dot color (Amber/Pink-Red)
          background: '#F8F9FB', // Light gray background
          surface: '#FFFFFF',
          card: '#FFFFFF',
          border: '#E5E7EB',
          accent: '#E82C45', // slightly darker for hover/accents
          text: '#1F2937', // Slate 800
          muted: '#6B7280' // Gray 500
        }
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.04)',
        'hover': '0 8px 24px rgba(0, 0, 0, 0.08)',
        'modal': '0 20px 40px rgba(0, 0, 0, 0.12)',
      },
      animation: {
        aurora: "aurora 60s linear infinite",
        'marquee': 'marquee 30s linear infinite',
      },
      keyframes: {
        aurora: {
          from: {
            backgroundPosition: "50% 50%, 50% 50%",
          },
          to: {
            backgroundPosition: "350% 50%, 350% 50%",
          },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-100%)' },
        }
      },
    },
  },
  plugins: [],
}
