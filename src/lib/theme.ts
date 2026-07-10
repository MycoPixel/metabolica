export const THEME = {
  light: {
    bg: "parchment-bg",
    surface: "parchment-surface",
    alt: "parchment-alt",
    border: "parchment-border",
    ink: "parchment-ink",
    soft: "parchment-soft",
  },
  dark: {
    bg: "chalkboard-bg",
    surface: "chalkboard-surface",
    alt: "chalkboard-alt",
    border: "chalkboard-border",
    ink: "chalkboard-ink",
    soft: "chalkboard-soft",
  },
} as const;

export type ThemeMode = "light" | "dark";
