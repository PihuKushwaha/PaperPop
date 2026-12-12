/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#111113',
        paper: '#F5F1E8',
        pop: {
          lime: '#D2F65A',
          pink: '#FF9ACD',
          blue: '#9DB4FF',
          orange: '#FFAE6B',
          lilac: '#CDBDFF',
          yellow: '#FFE66B',
        },
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        pop: '4px 4px 0 0 #111113',
        'pop-sm': '2px 2px 0 0 #111113',
        'pop-lg': '8px 8px 0 0 #111113',
      },
      keyframes: {
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        spinslow: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        marquee: 'marquee 35s linear infinite',
        floaty: 'floaty 6s ease-in-out infinite',
        spinslow: 'spinslow 18s linear infinite',
      },
    },
  },
  plugins: [],
}
