import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary dark theme
        'dark-bg': '#1a1a1a',
        'dark-secondary': '#2d2d2d',
        'dark-tertiary': '#3a3a3a',
        
        // Accents
        'accent-gold': '#d4af37',
        'accent-ivory': '#f5f5f0',
        
        // Text colors
        'text-light': '#e8e8e8',
        'text-medium': '#b0b0b0',
        'text-muted': '#808080',
        
        // Semantic colors
        'error': '#ff6b6b',
        'error-light': '#ff6b6b20',
        'success': '#51cf66',
        'warning': '#ffd43b',
      },
      
      // Typography system
      fontSize: {
        'heading-1': ['32px', { lineHeight: '1.2', fontWeight: '700' }],
        'heading-2': ['24px', { lineHeight: '1.3', fontWeight: '700' }],
        'heading-3': ['20px', { lineHeight: '1.4', fontWeight: '600' }],
        'body': ['16px', { lineHeight: '1.5', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        'caption': ['12px', { lineHeight: '1.4', fontWeight: '400' }],
      },
      
      // Spacing system
      spacing: {
        'touch': '44px',
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        'xxl': '48px',
      },
      
      // Touch target sizes
      minHeight: {
        'touch': '44px',
      },
      minWidth: {
        'touch': '44px',
      },
      
      // Border radius
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        'full': '9999px',
      },
      
      // Transitions
      transitionDuration: {
        'fast': '150ms',
        'base': '200ms',
        'slow': '300ms',
      },
      
      // Shadows for depth
      boxShadow: {
        'sm': '0 1px 2px rgba(0, 0, 0, 0.5)',
        'md': '0 4px 6px rgba(0, 0, 0, 0.5)',
        'lg': '0 10px 15px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  
  darkMode: 'class',
  
  plugins: [],
}
export default config
