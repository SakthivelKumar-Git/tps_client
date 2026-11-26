/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#0757C8',
          navy: '#082B55',
          bright: '#1685E8',
          orange: '#FF8A24',
          'orange-hover': '#F07A15',
          light: '#F4F8FC',
          dark: '#172B45',
          slate: '#64748B',
          border: '#E2E8F0',
          accent: '#00D2FF'
        }
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'navy-gradient': 'linear-gradient(135deg, #082B55 0%, #0757C8 100%)',
        'hero-radial': 'radial-gradient(circle at 68% 48%, rgba(22, 133, 232, 0.14) 0%, rgba(244, 248, 252, 0.7) 48%, #FFFFFF 82%)',
      },
      boxShadow: {
        'brand': '0 10px 30px -10px rgba(7, 87, 200, 0.2)',
        'brand-orange': '0 10px 26px -6px rgba(255, 138, 36, 0.38)',
        'minimal': '0 1px 3px rgba(8, 43, 85, 0.04), 0 8px 24px -8px rgba(8, 43, 85, 0.06)',
        'card': '0 2px 14px -2px rgba(8, 43, 85, 0.05)',
        'card-hover': '0 16px 36px -8px rgba(8, 43, 85, 0.11)',
        'glass': '0 8px 32px 0 rgba(7, 87, 200, 0.08)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
};
