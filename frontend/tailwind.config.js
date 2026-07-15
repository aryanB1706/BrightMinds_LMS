/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#1B3A6B",       // Primary Navy
          gold: "#C8962E",       // Accent Gold
          teal: "#1A7A6E",       // Secondary Teal
          white: "#FFFFFF",      // Main Background White
          grey: "#F5F5F5",       // Card Background Light Grey
        }
      },
      fontFamily: {
        heading: ["Poppins", "sans-serif"],
        body: ["Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}
