/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'hyundai-blue': '#003478',
        'hyundai-orange': '#FF6B35',
        'hyundai-light': '#F5F5F5',
      },
      fontFamily: {
        'sans': ['Noto Sans KR', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
