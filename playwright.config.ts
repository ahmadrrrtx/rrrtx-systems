import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  retries: 1,
  reporter: "list",
  use: {
    baseURL: process.env.PW_BASE_URL ?? "http://127.0.0.1:3200",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile-chromium", use: { ...devices["Pixel 5"] } },
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    // ALLOWED_ORIGINS is required for browser form submissions in tests: a
    // browser sends an Origin header on same-origin POSTs, and production
    // rejects anything that is not a known site origin.
    command:
      "rm -f e2e.db e2e.db-shm e2e.db-wal && TURSO_DATABASE_URL=file:e2e.db npx drizzle-kit push --force && " +
      "TURSO_DATABASE_URL=file:e2e.db ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=e2e-password-12345 " +
      "ADMIN_SESSION_SECRET=e2e-session-secret-123456789012345 " +
      "ALLOWED_ORIGINS=http://127.0.0.1:3200,http://localhost:3200,http://127.0.0.1:3250,http://localhost:3250 " +
      `npm start -- -p ${process.env.PW_PORT ?? 3200}`,
    url: process.env.PW_BASE_URL ?? "http://127.0.0.1:3200",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
