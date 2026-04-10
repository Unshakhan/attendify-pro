/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: { 50:"#f5f3ff", 100:"#ede9fe", 500:"#8b5cf6", 600:"#7c3aed", 700:"#6d28d9", 900:"#4c1d95" },
      },
      animation: {
        fadeIn: "fadeIn 0.35s ease-out both",
        slideUp: "slideUp 0.4s ease-out both",
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0, transform: "translateY(8px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        slideUp: { from: { opacity: 0, transform: "translateY(24px) scale(0.98)" }, to: { opacity: 1, transform: "translateY(0) scale(1)" } },
      },
      transitionTimingFunction: { smooth: "cubic-bezier(0.4, 0, 0.2, 1)" },
    },
  },
  plugins: [],
};