/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Deep-night navy scale — Thuraya base surfaces
        night: {
          700: "#1c2a47",
          800: "#131d33",
          850: "#0d1526",
          900: "#0a1120",
          950: "#050810",
        },
        // Thuraya star gold
        star: {
          200: "#ffe7ab",
          300: "#ffd97a",
          400: "#f6c453",
          500: "#e3a92e",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        marquee: "marquee 45s linear infinite",
        "fade-up": "fade-up 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
