import type { Config } from 'tailwindcss'
import { fontFamily } from 'tailwindcss/defaultTheme'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        gold: {
          50:  '#fdfae8',
          100: '#faf2c0',
          200: '#f5e37a',
          300: '#eecf3d',
          400: '#e4bb1e',
          500: '#D4AF37',
          600: '#b8911a',
          700: '#946d17',
          800: '#7a571a',
          900: '#67481b',
          950: '#3c270a',
          DEFAULT: '#D4AF37',
          foreground: '#111827',
        },
        brand: {
          black: '#111827',
          white: '#FFFFFF',
          gray:  '#F9FAFB',
        },
        border:     'hsl(var(--border))',
        input:      'hsl(var(--input))',
        ring:       'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT:    'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT:    'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT:    'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT:    'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT:    'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT:    'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT:    'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg:   'var(--radius)',
        md:   'calc(var(--radius) - 2px)',
        sm:   'calc(var(--radius) - 4px)',
        xl:   '16px',
        '2xl':'20px',
        '3xl':'24px',
      },
      fontFamily: {
        sans:    ['var(--font-inter)', ...fontFamily.sans],
        display: ['var(--font-playfair)', ...fontFamily.serif],
      },
      backgroundImage: {
        'gold-gradient':    'linear-gradient(135deg, #D4AF37 0%, #F5E37A 50%, #D4AF37 100%)',
        'dark-gradient':    'linear-gradient(135deg, #111827 0%, #1F2937 100%)',
        'hero-gradient':    'linear-gradient(135deg, #111827 0%, #1F2937 60%, #292524 100%)',
        'card-shine':       'linear-gradient(135deg, rgba(212,175,55,0.1) 0%, rgba(255,255,255,0) 60%)',
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease-in-out',
        'slide-up':   'slideUp 0.4s ease-out',
        'slide-down': 'slideDown 0.4s ease-out',
        'scale-in':   'scaleIn 0.3s ease-out',
        'shimmer':    'shimmer 2s linear infinite',
        'float':      'float 3s ease-in-out infinite',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'spin-slow':  'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        slideDown: {
          '0%':   { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',     opacity: '1' },
        },
        scaleIn: {
          '0%':   { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)',    opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(212,175,55,0.4)' },
          '50%':      { boxShadow: '0 0 0 12px rgba(212,175,55,0)' },
        },
      },
      boxShadow: {
        'gold':     '0 4px 24px rgba(212,175,55,0.25)',
        'gold-lg':  '0 8px 40px rgba(212,175,55,0.35)',
        'card':     '0 2px 16px rgba(0,0,0,0.08)',
        'card-hover':'0 8px 32px rgba(0,0,0,0.12)',
        'glass':    '0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.1)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
