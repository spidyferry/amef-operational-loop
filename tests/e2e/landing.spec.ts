import { test, expect } from "@playwright/test";

test("landing page displays ParkEase AMEF title", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("h1")).toContainText("ParkEase AMEF");

  await expect(
    page.getByText("Adaptive Multi-Evidence Framework"),
  ).toBeVisible();
});

test("landing page shows health endpoint links", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("link", { name: /liveness/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /readiness/i })).toBeVisible();
});

test("landing page does not show fake parking status", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByText(/S1|S2|S3|S4|Occupancy Ratio|Candidate State/i),
  ).toHaveCount(0);
});

test("liveness endpoint returns alive status", async ({ request }) => {
  const res = await request.get("/api/health/live");
  expect(res.status()).toBe(200);
  const body = (await res.json()) as { status: string };
  expect(body.status).toBe("alive");
});
