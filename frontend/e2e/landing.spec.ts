import { expect, test, type Page } from "@playwright/test";

const DOCUMENT_IDS = [
  "birth-registration",
  "nid",
  "ssc",
  "hsc",
  "passport",
  "marriage",
];

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const de = document.documentElement;
    return de.scrollWidth - de.clientWidth;
  });
}

test.describe("পেজ 01 — Landing Page", () => {
  test("hero, demo notice and both CTAs render", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("ডেমো প্রোটোটাইপ").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "নিবন্ধন করুন" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "লগইন করুন" }).first()).toBeVisible();
  });

  test("register CTA routes to /register", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "নিবন্ধন করুন" }).first().click();
    await expect(page).toHaveURL(/\/register$/);
  });

  test("login CTA routes to /login", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "লগইন করুন" }).first().click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("six document cards link to their service detail route", async ({ page }) => {
    await page.goto("/");

    const cards = page.locator('a[href^="/services/"]');
    await expect(cards).toHaveCount(DOCUMENT_IDS.length);

    for (const id of DOCUMENT_IDS) {
      await expect(page.locator(`a[href="/services/${id}"]`)).toHaveCount(1);
    }

    await page.locator('a[href="/services/ssc"]').click();
    await expect(page).toHaveURL(/\/services\/ssc$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("SSC");
  });

  test("driving licence stays out of scope and an unknown service is 404", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/ড্রাইভিং লাইসেন্স এই প্রজেক্টের scope-এর বাইরে/)).toBeVisible();

    const response = await page.goto("/services/driving-licence");
    expect(response?.status()).toBe(404);
  });

  test("every in-page anchor target exists", async ({ page }) => {
    await page.goto("/");

    for (const id of ["about", "services", "how-it-works", "setu", "privacy", "faq", "help"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });

  test("FAQ accordion is operable from the keyboard", async ({ page }) => {
    await page.goto("/");

    const second = page.getByRole("button", { name: "AI কি নিজেই আমার নথি সংশোধন করে দেবে?" });
    await expect(second).toHaveAttribute("aria-expanded", "false");

    await second.focus();
    await page.keyboard.press("Enter");
    await expect(second).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Enter");
    await expect(second).toHaveAttribute("aria-expanded", "false");
  });

  test("language switches to English and survives a reload", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");

    await page.getByRole("button", { name: "ভাষা পরিবর্তন করুন" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("identity");
    await expect(page).toHaveTitle(/NothiSetu/);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("no horizontal overflow at 360, 768 and 1280 px", async ({ page }) => {
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      expect(await horizontalOverflow(page), `overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test("the public page issues no private API call and exposes a skip link", async ({ page }) => {
    const privateCalls: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/api/")) {
        privateCalls.push(request.url());
      }
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(privateCalls).toEqual([]);

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "মূল অংশে যান" })).toBeFocused();
  });
});
