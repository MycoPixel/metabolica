import { defineConfig } from "@playwright/test";

// End-to-end smoke tests (npm run test:e2e). They run against the production build served by `vite preview`,
// so build first (`npm run build`). In CI the browser comes from `npx playwright install chromium`; set
// CHROMIUM_PATH to use a browser that is already installed.
const PORT = 4173;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "en-US",
    viewport: { width: 1100, height: 900 },
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
