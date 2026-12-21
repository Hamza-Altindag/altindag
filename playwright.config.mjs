// Tarayıcı testleri. Çalıştırma: npm test
// Tarayıcı indirilmez; bilgisayarda kurulu Chrome kullanılır (GitHub Actions'ta da hazır gelir).
import { defineConfig } from "@playwright/test";

const PORT = 8090;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}/`,
    channel: "chrome",
    locale: "tr-TR",
    timezoneId: "Europe/Istanbul",
    colorScheme: "light",
    reducedMotion: "reduce"
  },
  webServer: {
    command: `node araclar/sunucu.mjs ${PORT}`,
    url: `http://localhost:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI
  }
});
