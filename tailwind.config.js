/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Iowan Old Style'", "Georgia", "serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        parchment: {
          bg: "#F6F3EC",
          surface: "#FFFFFF",
          alt: "#EFEAE0",
          border: "#E1DACB",
          ink: "#1B1A17",
          soft: "#5B5750",
        },
        chalkboard: {
          bg: "#0E1210",
          surface: "#161C19",
          alt: "#1E2622",
          border: "#2B342F",
          ink: "#EDEAE1",
          soft: "#9AA39C",
        },
        atp: { DEFAULT: "#B4552E", dark: "#E08A5B" },
        nadh: { DEFAULT: "#5B4B8A", dark: "#B7A6F0" },
        nadph: { DEFAULT: "#9C3D6E", dark: "#E296BC" },
        fadh2: { DEFAULT: "#B45309", dark: "#F0B84B" },
        substrate: { DEFAULT: "#0D6E63", dark: "#3FCFB6" },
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
