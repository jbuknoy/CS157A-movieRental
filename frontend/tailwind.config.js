/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['"Young Serif"', "Georgia", "serif"] },
      fontWeight: { medium: "400", semibold: "400", bold: "400" },
      colors: {
        slate: {
          50: "#f7f5ef", 100: "#efeee6", 200: "#dedfd4", 300: "#c5cbbd",
          400: "#7d897c", 500: "#606f60", 600: "#4e5e50",
          700: "#394d3e", 800: "#2c4033", 900: "#20372b",
        },
      },
    },
  },
  plugins: [],
};
