
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // LPU theme: orange + black
        lpu: { DEFAULT: "#F37021", dark: "#D4580F", light: "#FFF1E6", black: "#111111" }
      }
    }
  },
  plugins: []
};

