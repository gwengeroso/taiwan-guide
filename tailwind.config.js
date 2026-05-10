/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#FFFAF3',
          card: '#FFFFFF',
          dark: '#1A2E2E',
        },
        ink: {
          DEFAULT: '#1A2E2E',
          muted: '#5A6868',
          light: '#8A9292',
        },
        red: {
          brand: '#E63946',
          bg: '#FCE9EB',
        },
        amber: {
          brand: '#F77F00',
          bg: '#FEEDD6',
          deep: '#B85A00',
        },
        jade: {
          brand: '#2A9D8F',
          bg: '#DBF1ED',
          deep: '#1A6F65',
        },
        gold: {
          brand: '#C8954C',
          bg: '#F5E8D0',
        },
        link: '#1B4965',
      },
      fontFamily: {
        display: ["'Fraunces'", 'Georgia', 'serif'],
        body: ["'Plus Jakarta Sans'", '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        sm: '0 1px 3px rgba(26, 46, 46, 0.08)',
        md: '0 4px 12px rgba(26, 46, 46, 0.12)',
        lg: '0 12px 40px rgba(26, 46, 46, 0.18)',
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '18px',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.25s ease-out',
      },
    },
  },
  plugins: [],
}
