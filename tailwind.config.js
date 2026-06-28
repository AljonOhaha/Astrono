/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#09090B',
        surface: '#18181B',
        surfaceLight: '#27272A',
        border: 'rgba(255,255,255,0.08)',
        primary: '#818CF8',
        primaryLight: '#A5B4FC',
        text: {
          primary: '#FAFAFA',
          secondary: '#D4D4D8',
          tertiary: '#A1A1AA',
          muted: '#71717A',
        },
        success: '#4ADE80',
        error: '#F87171',
      },
      borderRadius: {
        card: '16px',
      },
    },
  },
  plugins: [],
};
