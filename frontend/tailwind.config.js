/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#04415F',
        'brand-dark': '#02293B',
        navy: '#011E2C',
        'navy-elevated': '#0B3248',
        'navy-line': '#1D4960',
        accent: '#0494D7',
        'accent-soft': '#4FB6EA',
        'brand-container': '#E3F1F8',
        'on-brand-container': '#022B40',
        ink: '#011E2C',
        muted: '#4B5563',
        'muted-dark': '#D1D5DB',
        surface: '#FFFFFF',
        'surface-low': '#F8F8FA',
        'surface-mid': '#F3F4F6',
        line: '#E5E7EB',
      },
      fontFamily: {
        display: ['"Wix Madefor Display"', 'sans-serif'],
        body: ['"Radio Canada Big"', 'sans-serif'],
        mono: ['"Red Hat Mono"', 'monospace'],
      },
      borderRadius: { DEFAULT: '8px', md: '12px', lg: '16px', xl: '24px' },
    },
  },
  plugins: [],
}
