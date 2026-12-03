/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary palette from design system
        'midnight-purple': '#2E1B47',
        'halloween-orange': '#FF6B35',
        'soft-cream': '#FFF9F0',
        'electric-violet': '#8A2BE2',
        'subtle-cyan': '#00D4FF',
        
        // Secondary palette
        'dark-slate': '#1A1A2E',
        'warm-gray': '#E5E5E5',
        'success-green': '#10B981',
        'warning-amber': '#F59E0B',
        'error-red': '#EF4444',
      },
      backgroundImage: {
        'primary-gradient': 'linear-gradient(135deg, #2E1B47 0%, #8A2BE2 100%)',
        'accent-gradient': 'linear-gradient(135deg, #FF6B35 0%, #FF9E6D 100%)',
        'glass-effect': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.1)',
        'card-hover': '0 12px 32px rgba(0, 0, 0, 0.15)',
      },
      animation: {
        'pulse-slow': 'pulse 3s infinite',
        'shimmer': 'shimmer 1.5s infinite',
        'spin-slow': 'spin 2s linear infinite',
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
