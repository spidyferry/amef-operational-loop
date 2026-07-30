import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@parkease.local";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "AdminPass123!";
const CONTRIBUTOR_EMAIL =
  process.env.SEED_CONTRIBUTOR_EMAIL ?? "contributor@parkease.local";
const CONTRIBUTOR_PASSWORD =
  process.env.SEED_CONTRIBUTOR_PASSWORD ?? "ContribPass123!";

test.describe("Public pages", () => {
  test("home page shows facilities from database", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("ParkEase AMEF");
    await expect(page.locator("text=Parking Facilities")).toBeVisible({
      timeout: 10000,
    });
  });

  test("facilities list page loads", async ({ page }) => {
    await page.goto("/facilities");
    await expect(
      page.locator("text=Browse available parking facilities"),
    ).toBeVisible({ timeout: 10000 });
  });

  test("facility detail shows zones", async ({ page }) => {
    await page.goto("/facilities");
    // Click on first facility
    const firstFacility = page.locator("a[href^='/facilities/']").first();
    await firstFacility.click();
    await page.waitForURL(/\/facilities\/[^/]+$/);
    await expect(page.locator("text=Zones")).toBeVisible({ timeout: 10000 });
  });

  test("zone detail shows NO_OPERATIONAL_RECORD", async ({ page }) => {
    await page.goto("/facilities");
    const firstFacility = page.locator("a[href^='/facilities/']").first();
    await firstFacility.click();
    await page.waitForURL(/\/facilities\/[^/]+$/);

    const firstZone = page.locator("a[href*='/zones/']").first();
    if ((await firstZone.count()) > 0) {
      await firstZone.click();
      await page.waitForURL(/\/zones\/[^/]+$/);
      await expect(page.locator("text=NO_OPERATIONAL_RECORD")).toBeVisible({
        timeout: 10000,
      });
      await expect(
        page.locator("text=Belum ada hasil operasional AMEF"),
      ).toBeVisible({ timeout: 5000 });
    }
  });
});

test.describe("Admin dashboard", () => {
  test("admin can see dashboard stats", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 10000 });

    await expect(page.locator("text=Admin Dashboard")).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator("text=Facilities")).toBeVisible();
  });

  test("admin sidebar shows all nav items", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 10000 });

    // Check sidebar items
    await expect(page.locator('a[href="/admin/users"]')).toBeVisible();
    await expect(page.locator('a[href="/admin/facilities"]')).toBeVisible();
    await expect(page.locator('a[href="/admin/system"]')).toBeVisible();
  });
});

test.describe("Contributor access", () => {
  test("contributor can access contribute dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', CONTRIBUTOR_EMAIL);
    await page.fill('input[type="password"]', CONTRIBUTOR_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 10000 });

    // Navigate to contributor dashboard
    await page.goto("/contribute");
    await expect(page.locator("text=Contributor Dashboard")).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator("text=No contributions yet")).toBeVisible();
  });

  test("contributor denied from admin user management", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', CONTRIBUTOR_EMAIL);
    await page.fill('input[type="password"]', CONTRIBUTOR_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 10000 });

    // Contributor should see access denied on admin dashboard
    await expect(
      page.locator("text=do not have administrator access"),
    ).toBeVisible({ timeout: 10000 });
  });
});

test.describe("Officer dashboard", () => {
  test("officer dashboard shows empty states", async ({ page }) => {
    // Login as officer
    await page.goto("/login");
    await page.fill(
      'input[type="email"]',
      process.env.SEED_OFFICER_EMAIL ?? "officer@parkease.local",
    );
    await page.fill(
      'input[type="password"]',
      process.env.SEED_OFFICER_PASSWORD ?? "OfficerPass123!",
    );
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 10000 });

    await page.goto("/officer");
    await expect(page.locator("text=Officer Console")).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator("text=No tasks assigned")).toBeVisible();
    await expect(page.locator("text=No quarantine cases")).toBeVisible();
  });
});

test.describe("Responsive", () => {
  test("mobile viewport shows hamburger menu for admin", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/login");
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 10000 });

    // Hamburger button should be visible on mobile
    const menuButton = page.locator(
      'button[aria-label="Toggle navigation menu"]',
    );
    await expect(menuButton).toBeVisible();
  });
});
