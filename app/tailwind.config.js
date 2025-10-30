/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // DJI-inspired color palette integration
      colors: {
        // Primary colors
        'primary-black': '#000000',
        'primary-white': '#ffffff',

        // Secondary colors
        'secondary-black': '#1a1a1a',
        'secondary-dark-gray': '#2d2d2d',
        'secondary-light-gray': '#f8f9fa',

        // DJI signature blues
        'blue-primary': '#0066cc',
        'blue-secondary': '#004499',
        'blue-bright': '#00aaff',
        'blue-light': '#0099ff',

        // Accent colors
        'accent-orange': '#ff6600',

        // Status colors
        'status-success': '#00cc66',
        'status-error': '#ff3366',
        'status-warning': '#ffaa00',
        'status-info': '#0099ff',

        // Legacy colors (keeping for backward compatibility)
        'neon-green': '#39ff14',
        'neon-purple': '#bf00ff',
        'dark-bg': '#0a0a0a',
        'dark-card': '#1a1a1a',
        'dark-border': '#333333',
      },

      // Stake-inspired typography
      fontFamily: {
        'primary': ['var(--font-inter)', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        'mono': ['var(--font-jetbrains-mono)', '"Fira Code"', 'Consolas', 'monospace'],
      },

      // Enhanced spacing scale
      spacing: {
        '18': '4.5rem',   // 72px
        '88': '22rem',    // 352px
        '128': '32rem',   // 512px
      },

      // Enhanced border radius
      borderRadius: {
        '4xl': '2rem',    // 32px
      },

      // Enhanced shadows with glow effects
      boxShadow: {
        'glow': '0 0 20px rgba(0, 170, 255, 0.3)',
        'glow-hover': '0 0 30px rgba(0, 170, 255, 0.5)',
        'glow-blue': '0 0 20px rgba(0, 102, 204, 0.4)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },

      // Enhanced animations
      animation: {
        'pulse-neon': 'pulse-neon 2s ease-in-out infinite alternate',
        'spin-slow': 'spin 3s linear infinite',
        'fade-in': 'fadeIn 0.25s ease-in-out',
        'slide-up': 'slideUp 0.25s ease-in-out',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },

      keyframes: {
        'pulse-neon': {
          '0%': { boxShadow: '0 0 5px #39ff14, 0 0 10px #39ff14, 0 0 15px #39ff14' },
          '100%': { boxShadow: '0 0 10px #39ff14, 0 0 20px #39ff14, 0 0 30px #39ff14' },
        },
        'fadeIn': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slideUp': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'glowPulse': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 170, 255, 0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(0, 170, 255, 0.6)' },
        },
      },

      // Responsive breakpoints matching our design system
      screens: {
        'mobile': '320px',
        'tablet': '768px',
        'desktop': '1024px',
        'wide': '1440px',
        'ultrawide': '1920px',
      },
    },
  },
  plugins: [],
}