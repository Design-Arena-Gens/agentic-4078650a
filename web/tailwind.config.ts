import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d9ecff',
          200: '#b9ddff',
          300: '#8cc8ff',
          400: '#59abff',
          500: '#2d86ff',
          600: '#1968f2',
          700: '#154fd6',
          800: '#163fa8',
          900: '#163a84',
        },
      },
    },
  },
  plugins: [],
}
export default config
