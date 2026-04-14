/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1B2A4A',
          light: '#3D5A80',
        },
        success: '#2D6A4F',
        warning: '#E09F3E',
        error: '#9B2226',
        neutral: '#6B7280',
        background: '#F8F9FA',
        card: '#FFFFFF',
        text: '#1F2937',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
