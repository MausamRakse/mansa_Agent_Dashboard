/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        teal: {
          DEFAULT: "#4ECDC4",
          hover: "#3BB8B0",
        },
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
      },
      boxShadow: {
        selected: "0 0 0 3px rgba(78,205,196,0.15)",
      },
    },
  },
  plugins: [],
};
