/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Inter Variable'", "system-ui", "sans-serif"],
        display: ["'Inter Variable'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        parchment: {
          bg: "#F4F6FB",
          surface: "#FFFFFF",
          alt: "#E9ECF5",
          border: "#D9DEEA",
          ink: "#111827",
          soft: "#4B5563",
        },
        chalkboard: {
          bg: "#0B1020",
          surface: "#151C33",
          alt: "#1E2745",
          border: "#2B3658",
          ink: "#F1F5FF",
          soft: "#A5B0CC",
        },
        atp: { DEFAULT: "#B4552E", dark: "#E08A5B" },
        nadh: { DEFAULT: "#5B4B8A", dark: "#B7A6F0" },
        nadph: { DEFAULT: "#9C3D6E", dark: "#E296BC" },
        fadh2: { DEFAULT: "#B45309", dark: "#F0B84B" },
        substrate: { DEFAULT: "#4F46E5", dark: "#22D3EE" },
      },
      keyframes: {
        fadein: {
          "0%": { opacity: 0, transform: "translateY(4px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        fadein: "fadein 0.35s ease",
      },
    },
  },
  plugins: [],
};
