/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0e0a07',
        surface: '#1a1410',
        surfaceRaised: '#221a14',
        ivory: '#f4ede0',
        ebony: '#1a1a1a',
        gold: '#c9a96e',
        goldMuted: '#8a7758',
        muted: '#8a7e6f',
        hairline: 'rgba(201, 169, 110, 0.15)',
      },
      fontFamily: {
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        body: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        key: '0 2px 0 rgba(0,0,0,0.45), 0 6px 12px rgba(0,0,0,0.45)',
        blackKey:
          '0 1px 0 rgba(255,255,255,0.06) inset, 0 4px 8px rgba(0,0,0,0.7), 0 2px 0 #000',
        glow: '0 0 18px rgba(201, 169, 110, 0.55)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(4px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        chime: {
          '0%': { transform: 'scale(1)', opacity: 1 },
          '100%': { transform: 'scale(1.6)', opacity: 0 },
        },
        pressDown: {
          '0%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(2px)' },
          '100%': { transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 220ms ease-out',
        chime: 'chime 700ms ease-out forwards',
        press: 'pressDown 140ms ease-out',
      },
    },
  },
  plugins: [],
}
