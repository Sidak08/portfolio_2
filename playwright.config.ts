import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 3,
  use: { baseURL: "http://localhost:3201", reducedMotion: "reduce" },
  projects: (["chromium", "firefox", "webkit"] as const).map((browserName) => ({
    name: browserName,
    use: {
      browserName,
      launchOptions:
        browserName === "chromium" ? { args: ["--disable-webgl"] } : undefined,
    },
  })),
  webServer: {
    command: "npm start -- -p 3201",
    url: "http://localhost:3201",
    reuseExistingServer: true,
  },
});
