/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        stage: {
          walnut: '#1F1713',
          deep: '#140E0B',
          panel: '#241A15',
          elevated: '#2C201A',
          gold: '#D2B47C',
          'gold-line': '#C9A86A',
          'gold-dim': '#8E7344',
          velvet: '#5C1620',
          'velvet-deep': '#340910',
          burgundy: '#8C2332',
          emerald: '#4AA87C',
          ivory: '#F3ECE1',
          muted: '#B9AA9A',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif TC"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Noto Serif TC"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', '"Noto Serif TC"', 'Georgia', 'serif'],
        script: ['"Pinyon Script"', '"Cormorant Garamond"', 'cursive'],
      },
      boxShadow: {
        stage: '0 16px 40px -20px rgba(8, 4, 2, 0.85), inset 0 1px 0 rgba(210, 180, 124, 0.08)',
        curtain: '0 14px 36px rgba(10, 2, 4, 0.72)',
      },
    },
  },
  plugins: [],
}
