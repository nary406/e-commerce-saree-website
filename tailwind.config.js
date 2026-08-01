/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fdf6f0',
          100: '#fae8db',
          200: '#f4cdb4',
          300: '#ecab87',
          400: '#e0885e',
          500: '#d06a3f',
          600: '#b8522e',
          700: '#973f25',
          800: '#7a3420',
          900: '#622b1d',
          950: '#34140c',
        },
        ink: {
          50: '#f7f5f3',
          100: '#eee9e3',
          200: '#dad1c6',
          300: '#bfb1a0',
          400: '#9d8a73',
          500: '#7d6a54',
          600: '#5f4f3e',
          700: '#43392e',
          800: '#2a231d',
          900: '#1a1612',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
