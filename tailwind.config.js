/** @type {import('tailwindcss').Config} */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sand: '#F7F1E3',
        turq: { DEFAULT: '#0E7C86', dark: '#0A5E66' },
        lapis: '#1E3A8A',
        gold: '#E0A526',
        ink: '#10213F',
        danger: '#D94F3D',
        paper: { DEFAULT: '#F4F1EA', card: '#FCFBF7', dim: '#E7E2D6' },
        lab: { DEFAULT: '#141413', muted: '#57554E', soft: '#D0CBBF' },
        acid: '#C8F526',
        vermilion: { DEFAULT: '#B91C1C', soft: '#FCE8E4' },
        cobalt: { DEFAULT: '#1D4ED8', soft: '#E8EEFC' },
      },
      fontFamily: { display: ['Fraunces', 'Georgia', 'serif'], lab: ['"Space Grotesk"', 'sans-serif'], mono: ['"IBM Plex Mono"', 'monospace'] },
      boxShadow: { hard: '6px 6px 0 #141413', 'hard-sm': '3px 3px 0 #141413' },
    },
  },
  plugins: [],
};
