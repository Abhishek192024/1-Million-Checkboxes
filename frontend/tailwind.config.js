export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#111827',
        panel: '#f8fafc',
        mint: '#10b981',
        coral: '#f97316'
      },
      boxShadow: {
        soft: '0 12px 32px rgba(15, 23, 42, 0.12)'
      }
    }
  },
  plugins: []
};
