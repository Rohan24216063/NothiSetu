import { expect, test } from "@playwright/test";

const LIVE_API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8085/api/v1";

test.describe("Phase 2 Live Integration — Browser -> Next.js -> Spring Boot -> PostgreSQL", () => {
  test("Admin login & live PostgreSQL dashboard counts (5000 citizens, 11985 docs)", async ({ page }) => {
    await page.goto("/admin/login");
    await page.fill("#adm-id", "ADM-001");
    await page.fill("#adm-pwd", "Admin@123");

    const loginReq = page.waitForResponse((r) => r.url().includes("/staff/auth/login") && r.status() === 200);
    const dashReq = page.waitForResponse((r) => r.url().includes("/admin/dashboard") && r.status() === 200);
    await page.click('button[type="submit"]');

    await loginReq;
    await dashReq;
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText("5000")).toBeVisible();
    await expect(page.getByText("11985")).toBeVisible();
  });

  test("Officer login authenticates against live Spring Boot staff endpoint", async ({ page }) => {
    await page.goto("/officer/login");
    await page.fill("#off-id", "OFF-101");
    await page.fill("#off-pwd", "Officer@123");

    const loginReq = page.waitForResponse((r) => r.url().includes("/staff/auth/login") && r.status() === 200);
    await page.click('button[type="submit"]');
    await loginReq;
    await expect(page).toHaveURL(/\/officer$/);
  });

  test("Canonical citizen cz-0001 live login -> masked phone -> OTP -> dashboard -> logout", async ({ page }) => {
    await page.goto("/login");
    await page.fill("#login-id", "1000000000");
    await page.fill("#login-pwd", "Password@123");

    const startReq = page.waitForResponse((r) => r.url().includes("/auth/login/start") && r.status() === 200);
    await page.click('button[type="submit"]');
    await startReq;
    await expect(page).toHaveURL(/\/login\/verify-phone/);

    // Enter middle 7 digits of 01710000000 -> 7100000
    await page.fill('input[inputmode="numeric"]', "7100000");
    const phoneReq = page.waitForResponse((r) => r.url().includes("/auth/login/phone") && r.status() === 200);
    await page.click('button[type="submit"]');
    await phoneReq;
    await expect(page).toHaveURL(/\/login\/otp/);

    // Verify demo OTP 123456
    await page.fill('input[inputmode="numeric"]', "123456");
    const otpReq = page.waitForResponse((r) => r.url().includes("/auth/login/verify") && r.status() === 200);
    await page.click('button[type="submit"]');
    await otpReq;
    await expect(page).toHaveURL(/\/dashboard/);

    // Live health API check directly
    const health = await page.request.get(`${LIVE_API}/public/health`);
    expect(health.status()).toBe(200);
    const json = await health.json();
    expect(json.actualCitizenCount).toBe(5000);
    expect(json.datasetReady).toBe(true);
  });
});
