import { defineConfig, devices } from "@playwright/test";

const QA_BASE_URL = process.env.QA_BASE_URL ?? "http://localhost:3000";
export const QA_SESSION_STATE = "qa/e2e/session.json";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  timeout: 90_000,
  expect: {
    timeout: 15_000,
  },
  reporter: [["line"]],
  outputDir: "qa/e2e/test-results",
  use: {
    baseURL: QA_BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "session",
      testMatch: "e2e/login.setup.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "chrome",
      dependencies: ["session"],
      use: { ...devices["Desktop Chrome"], storageState: QA_SESSION_STATE },
    },
    {
      name: "firefox",
      dependencies: ["session"],
      use: { ...devices["Desktop Firefox"], storageState: QA_SESSION_STATE },
    },
    {
      name: "webkit",
      dependencies: ["session"],
      use: { ...devices["Desktop Safari"], storageState: QA_SESSION_STATE },
    },
  ],
});
