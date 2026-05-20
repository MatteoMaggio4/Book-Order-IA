/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        void: '#050302',
        carbon: '#0b0806',
        asphalt: '#15100c',
        ember: '#ff3d00',
        magma: '#ff7a00',
        blood: '#c60f1e',
        acid: '#d7ff37',
        bone: '#f8ead7',
        smoke: '#a79583',
      },
      fontFamily: {
        display: ['Impact', 'Arial Black', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        inferno: '0 28px 90px rgba(255, 61, 0, 0.35)',
        card: '0 24px 80px rgba(0, 0, 0, 0.55)',
        acid: '0 0 34px rgba(215, 255, 55, 0.42)',
      },
    },
  },
  plugins: [],
};
