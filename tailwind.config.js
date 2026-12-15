/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // ---- Type ---------------------------------------------------------
      // Display for headings, Plex Sans for reading, Plex Mono for labels,
      // data and anything machine-like (URLs, verdicts, step numbers).
      fontFamily: {
        display: ['"Bricolage Grotesque"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"IBM Plex Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        // ---- Site palette -----------------------------------------------
        // A warm near-black, off-white type and ONE accent. Colour is used
        // for meaning (verdicts) and for the single primary action, nothing else.

        // Page and surfaces (warm, not blue-black).
        ink: { 950: "#0e0e0c", 900: "#161614", 800: "#1f1f1c", 700: "#2b2b27" },
        // "White" is a warm off-white so text never glares.
        white: "#f2efe8",
        // The one accent: burnt orange.
        brand: {
          50: "#fdf3ec",
          100: "#fbe3d3",
          200: "#f6c5a5",
          300: "#f0a373",
          400: "#e88549",
          500: "#bd5520",
          600: "#a94a1b",
          700: "#8a3d18",
          800: "#6d3216",
          900: "#552713",
          950: "#2e1409",
        },
        // Meaning-carrying colours for verdicts only.
        sage: { 200: "#c5e3cc", 300: "#9ccfa9", 400: "#74b987", 500: "#4f9c66", 600: "#3d7c50" },
        gold: { 200: "#f1ddb0", 300: "#e6c784", 400: "#d9ae5b", 500: "#c0933d", 600: "#9c762d" },
      },
    },
  },
  plugins: [],
}
