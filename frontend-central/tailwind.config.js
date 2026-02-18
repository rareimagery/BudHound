/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // BudHound brand colors
        brand: {
          50: '#f0f9f4',
          100: '#dcf0e4',
          200: '#bbe0cc',
          300: '#8ec9ac',
          400: '#5dac87',
          500: '#38906a',
          600: '#2a7356',
          700: '#235c45',
          800: '#1e4938',
          900: '#1a3c2f',
          950: '#0d2019',
        },
        // BudHound accent (warm gold)
        accent: {
          50: '#fff9eb',
          100: '#ffeec7',
          200: '#ffd989',
          300: '#ffbf4b',
          400: '#ffa620',
          500: '#f98507',
          600: '#dd6002',
          700: '#b74206',
          800: '#94330c',
          900: '#7a2c0d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
