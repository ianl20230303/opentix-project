/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        theater: {
          bg: '#12100E',
          card: '#1B1815',
          elevated: '#231F1B',
          gold: '#C9A86A',
          'gold-light': '#E0C58E',
          'gold-dim': '#8E7344',
          burgundy: '#9E2A2B',
          emerald: '#34A876',
          ivory: '#F4EFE6',
          muted: '#A69F93',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif TC"', 'Georgia', 'serif'],
        sans: ['"Noto Sans TC"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        theater: '0 12px 32px -12px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(201, 168, 106, 0.12)',
        'gold-glow': '0 0 20px rgba(201, 168, 106, 0.14)',
      },
    },
  },
  plugins: [],
}
