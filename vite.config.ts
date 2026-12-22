import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Build facts shown on the Sources screen, so a screenshot or bug report says which build it came from.
const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };
function commit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "unknown";
  }
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_COMMIT__: JSON.stringify(commit()),
    __APP_BUILT__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false,
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "icon.svg"],
      // Without this, the plugin only activates for `vite build` — dev mode
      // never registers a service worker, and the `virtual:pwa-register`
      // module `usePwaUpdate.ts` imports simply doesn't exist, which is
      // what caused the "could not be resolved" error under `npm run dev`.
      // This makes a (separate, dev-only) service worker run locally too,
      // so the PWA toast and offline behavior are actually testable in dev.
      devOptions: {
        enabled: true,
        type: "module",
        suppressWarnings: true,
      },
      manifest: {
        id: "/",
        name: "Metabolica · Metabolic Pathway Explorer",
        short_name: "Metabolica",
        description:
          "An interactive, mobile-first tool for learning metabolic pathways — glycolysis, the TCA cycle, the urea cycle, and more.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait-primary",
        background_color: "#F4F6FB",
        theme_color: "#4F46E5",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "maskable-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Precache the built app shell (JS/CSS/HTML/icons) so the app opens
        // instantly and works offline once it's been visited once.
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}", "**/inter-{latin,latin-ext,greek}-*.woff2"],
        runtimeCaching: [
          {
            // Google Fonts stylesheet: network-first so font updates are
            // picked up, but still usable offline from the last fetch.
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "google-fonts-stylesheets" },
          },
          {
            // Actual font files: cache-first, since a given font file's
            // content never changes once published.
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: { maxEntries: 12, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
