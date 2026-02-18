/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9f4', 100: '#dcf0e4', 200: '#bbe0cc', 300: '#8ec9ac',
          400: '#5dac87', 500: '#38906a', 600: '#2a7356', 700: '#235c45',
          800: '#1e4938', 900: '#1a3c2f',
        },
      },
    },
  },
  plugins: [],
};
