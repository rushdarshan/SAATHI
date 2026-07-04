/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        navy: { DEFAULT: "#0f1f3d", dark: "#070d1a", mid: "#1a2d4d", light: "#2c4166" },
        gold: { DEFAULT: "#d4a13a", light: "#e8b84b", bright: "#f6c84c" },
        cream: "#f8f4ef",
        ink: "#1a1a2e",
      },
    },
  },
  plugins: [],
};
