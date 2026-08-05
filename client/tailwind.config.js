/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          100: '#F9F1D8',
          200: '#F0DEAA',
          300: '#E6CB7D',
          400: '#DCB855',
          500: '#D4AF37', // Dorado Base
          600: '#AA8C2C',
          900: '#554616',
        },
        neutral: {
          800: '#1f1f1f',
          900: '#121212', // Negro profundo
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Lato', 'sans-serif'],
      },
      // === AQUÍ ESTÁN LAS NUEVAS ANIMACIONES ===
      animation: {
        'shine': 'shine 1.5s ease-in-out infinite', // Efecto destello en botón
        'subtle-zoom': 'subtle-zoom 20s infinite alternate linear', // Efecto respiración fondo
      },
      keyframes: {
        shine: {
          '100%': { left: '125%' },
        },
        'subtle-zoom': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.1)' },
        }
      }
    },
  },
  plugins: [],
}