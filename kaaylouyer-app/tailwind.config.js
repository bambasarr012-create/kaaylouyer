/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sable: "#EFE6D3",
        sableDeep: "#E2D5B8",
        indigo: "#17414C",
        indigo2: "#0F2E36",
        terre: "#B3562E",
        terreDeep: "#963F1E",
        vert: "#2F6B4F",
        encre: "#201A14",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Work Sans", "sans-serif"],
        mono: ["Space Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
