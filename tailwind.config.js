/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // mobile < 768 (390 design), tablet 768–1279 (834 design), desktop ≥ 1280 (1440 design)
    screens: { md: '768px', xl: '1280px' },
    extend: { fontFamily: { sans: ['InterVariable', 'Inter', 'sans-serif'] } },
  },
  plugins: [],
}
