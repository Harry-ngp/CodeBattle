import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          50: '#f8f8f8',
          100: '#e8e8e8',
          200: '#d1d1d1',
          300: '#b9b9b9',
          400: '#a0a0a0',
          500: '#898989',
          600: '#717171',
          700: '#5a5a5a',
          800: '#424242',
          900: '#2a2a2a',
          950: '#1a1a1a',
        },
        primary: {
          50: '#f0f7ff',
          100: '#d6e8ff',
          200: '#add1ff',
          300: '#70b0ff',
          400: '#3d8ffa',
          500: '#0066cc',
          600: '#0052a3',
          700: '#003d7a',
          800: '#002e5c',
          900: '#001f3f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}

export default config
