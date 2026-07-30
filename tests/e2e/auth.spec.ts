import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@parkease.local";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "AdminPass123!";
const CONTRIBUTOR_EMAIL =
  process.env.SEED_CONTRIBUTOR_EMAIL ?? "contributor@parkease.local";
const CONTRIBUTOR_PASSWORD =
  process.env.SEED_CONTRIBUTOR_PASSWORD ?? "ContribPass123!";

test.describe("Authentication", () => {
  test("admin can login and access admin page", async ({ page }) => {
    await page.goto("/login");

    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');

    await page.waitForURL("**/admin", { timeout: 10000 });

    await expect(page.locator("h1")).toContainText("ParkEase Admin");
    await expect(page.locator("text=User Management")).toBeVisible();
  });

  test("admin can logout", async ({ page }) => {
    // Login first
    await page.goto("/login");
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 10000 });

    // Logout
    await page.click("text=Logout");

    await page.waitForURL("**/login", { timeout: 10000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test("contributor can login but is denied admin page content", async ({
    page,
  }) => {
    await page.goto("/login");

    await page.fill('input[type="email"]', CONTRIBUTOR_EMAIL);
    await page.fill('input[type="password"]', CONTRIBUTOR_PASSWORD);
    await page.click('button[type="submit"]');

    await page.waitForURL("**/admin", { timeout: 10000 });

    // Contributor should see the "do not have administrator access" message
    await expect(
      page.locator("text=do not have administrator access"),
    ).toBeVisible({ timeout: 5000 });
  });

  test("invalid credentials show generic error", async ({ page }) => {
    await page.goto("/login");

    await page.fill('input[type="email"]', "nobody@parkease.local");
    await page.fill('input[type="password"]', "WrongPassword123!");
    await page.click('button[type="submit"]');

    await expect(page.locator("text=Invalid credentials")).toBeVisible({
      timeout: 5000,
    });
    await expect(page).toHaveURL(/\/login/);
  });

  test("unauthenticated user redirected from admin to login", async ({
    page,
  }) => {
    await page.goto("/admin");
    await page.waitForURL("**/login", { timeout: 10000 });
    await expect(page).toHaveURL(/\/login/);
  });
});
