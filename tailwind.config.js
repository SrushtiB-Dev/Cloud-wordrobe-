/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#FAF7F2',
          warm: '#F4EFE6',
          deep: '#EAE2D3',
        },
        forest: {
          DEFAULT: '#1B3B2B',
          dark: '#12281D',
          light: '#2A543E',
        },
        champagne: {
          DEFAULT: '#C5A059',
          light: '#DFC388',
          dark: '#A3803E',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 10px 40px -10px rgba(27, 59, 43, 0.08)',
        card: '0 4px 24px -4px rgba(27, 59, 43, 0.06)',
      },
    },
  },
  plugins: [],
};
