import { expect, test as setup } from "@playwright/test";
import { QA_SESSION_STATE } from "../playwright.config";

const ADMIN_EMAIL = process.env.QA_ADMIN_EMAIL ?? "admin@axon.internal";
const ADMIN_PASSWORD = process.env.QA_ADMIN_PASSWORD ?? "AdminPass123!";

setup("authenticate as administrator", async ({ page }) => {
  await page.goto("/login");

  await page.getByLabel("Corporate Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Executive Overview" })).toBeVisible();

  await page.context().storageState({ path: QA_SESSION_STATE });
});
