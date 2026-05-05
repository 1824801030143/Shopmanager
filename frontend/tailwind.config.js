/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#C8385A',
          light:   '#F7D6DE',
          dark:    '#A02845',
        },
        surface: '#FFF5F7',
      },
      fontFamily: {
        sans:    ['"Be Vietnam Pro"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      borderColor: {
        DEFAULT: '#e5e7eb',
      },
    },
  },
  plugins: [],
};
