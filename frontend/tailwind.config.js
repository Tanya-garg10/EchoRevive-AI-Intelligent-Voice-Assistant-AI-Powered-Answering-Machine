/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'midnight-plum': '#160D25',
        'deep-violet': '#28143D',
        'electric-orange': '#FF8A32',
        'warm-ivory': '#FFF7EC',
        'neon-violet': '#A855F7',
        'soft-cyan': '#67E8F9',
        'mint-green': '#6EE7B7',
        'coral-pink': '#FB7185',
        'cool-gray': '#9B95A1',
        'dark-slate': '#1A1A2E',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #160D25 0%, #28143D 100%)',
        'gradient-accent': 'linear-gradient(135deg, #FF8A32 0%, #FFB380 100%)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s infinite',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
