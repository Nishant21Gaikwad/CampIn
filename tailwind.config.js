/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0077B5',
        secondary: '#00A0DC',
        dark: '#283E4A',
        light: '#F3F6F8',
      },
    },
  },
  plugins: [],
};
