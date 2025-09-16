/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'Space Grotesk', 'sans-serif'],
        mono: ['Space Grotesk', 'monospace'],
      },
      typography: {
        DEFAULT: {
          css: {
            color: '#FED7AA',
            h1: {
              color: '#FDBA74',
            },
            h2: {
              color: '#FDBA74',
            },
            h3: {
              color: '#FDBA74',
            },
            strong: {
              color: '#FDBA74',
            },
            a: {
              color: '#FB923C',
              '&:hover': {
                color: '#F97316',
              },
            },
          },
        },
      },
    },
  },
  plugins: [
    require('tailwind-scrollbar')({ nocompatible: true }),
    require('@tailwindcss/typography'),
  ],
};