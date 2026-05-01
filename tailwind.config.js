/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#7c6aff',
        'primary-light': '#a78bfa',
        friend: '#10b981',
        'friend-light': '#34d399',
        success: '#22c55e',
        warning: '#f59e0b',
        danger: '#ef4444',
        bgApp: '#0f0e1a',
        bg2: '#16132a',
        bg3: '#1e1a35',
      },
      borderRadius: { card: '16px', btn: '10px' },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      backdropBlur: { xs: '4px' },
    },
  },
  plugins: [],
}
