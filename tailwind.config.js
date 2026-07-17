/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        midnight: { 950: "#04101f", 900: "#071426", 850: "#0a1a30", 800: "#0e2340", 700: "#13314f" },
        gold: { DEFAULT: "#D4AF37", 300: "#e6cd6f", 500: "#c69f2e" },
        silver: { DEFAULT: "#C7D2E3", 200: "#dbe3ef", 300: "#c7d2e3", 400: "#9fb0c9", 600: "#6b7c99" },
        azure: { DEFAULT: "#4DA3FF", 300: "#7ab8ff" },
      },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"] },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        twinkle: { "0%,100%": { opacity: "0.35" }, "50%": { opacity: "1" } },
        "star-in": { from: { opacity: "0", transform: "scale(0.4)" }, to: { opacity: "1", transform: "scale(1)" } },
        "pulse-star": { "0%,100%": { opacity: "0.4", r: "1.6" }, "50%": { opacity: "1", r: "2.6" } },
        "intro-out": { from: { opacity: "1" }, to: { opacity: "0", visibility: "hidden" } },
      },
      animation: {
        "fade-up": "fade-up 0.45s ease-out both",
        twinkle: "twinkle 4s ease-in-out infinite",
        "star-in": "star-in 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};
