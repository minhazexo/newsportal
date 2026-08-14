/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Newspaper palette (mapped to CSS vars so dark mode just works)
        ink: 'var(--col-text)',
        'ink-muted': 'var(--col-text-muted)',
        'ink-faint': 'var(--col-text-light)',
        paper: 'var(--col-bg)',
        'paper-alt': 'var(--col-bg-alt)',
        'paper-section': 'var(--col-bg-section)',
        'paper-promo': 'var(--col-bg-promo)',
        rule: 'var(--col-rule)',
        'rule-dark': 'var(--col-rule-dark)',
        'rule-black': 'var(--col-rule-black)',
        accent: 'var(--col-red)',
        link: 'var(--col-blue)',
        'link-dark': 'var(--col-blue-dark)',

        // Component aliases used by existing components
        primary: 'var(--primary)',
        secondary: 'var(--secondary)',
        muted: '#f3f4f6',
      },
      fontFamily: {
        serif: ['Georgia', '"Times New Roman"', 'Times', 'serif'],
        sans: ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
