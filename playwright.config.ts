import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

const port = process.env.PLAYWRIGHT_PORT ?? "3105";
const baseURL = `http://127.0.0.1:${port}`;
const systemChrome = "/usr/bin/google-chrome";

export default defineConfig({
  testDir: "tests",
  use: {
    baseURL,
    ...(existsSync(systemChrome)
      ? { launchOptions: { executablePath: systemChrome } }
      : {}),
  },
  webServer: {
    command: `npm run start -- --hostname 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
