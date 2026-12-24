import { chromium } from "playwright";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const report = {
  story:
    "Home page → sample-only demo modal, dashboard selection, bilingual content, chat tabs, FAQ and mobile menu. No backend or real identity data.",
  checks: [],
  errors: [],
};
for (const width of [1440, 390]) {
  const context = await browser.newContext({
    viewport: { width, height: width === 1440 ? 1000 : 844 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => report.errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") report.errors.push(m.text());
  });
  const response = await page.goto("http://127.0.0.1:3000", {
    waitUntil: "networkidle",
  });
  assert.equal(response.status(), 200);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal(await page.locator(".doc-card").count(), 5);
  assert.equal(await page.locator(".faq-item").count(), 6);
  await page.locator(".doc-card").nth(2).click();
  assert.equal(
    await page.locator(".doc-card").nth(2).getAttribute("aria-pressed"),
    "true",
  );
  for (let i = 0; i < 4; i++) {
    await page.getByRole("tab").nth(i).click();
    await page.waitForTimeout(300);
    assert.equal(
      await page.getByRole("tab").nth(i).getAttribute("aria-selected"),
      "true",
    );
  }
  await page.getByRole("tab").first().click();
  await page.locator(".faq-item button").nth(2).click();
  assert.equal(
    await page.locator(".faq-item button").nth(2).getAttribute("aria-expanded"),
    "true",
  );
  await page.locator(".faq-item button").first().click();
  await page.locator(".hero-actions button").click();
  await page.getByRole("dialog").waitFor();
  await page.locator(".demo-modal > .button").click();
  assert.match(await page.locator("#modal-title").innerText(), /ডেমো প্রস্তুত/);
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  if (width === 390) {
    await page.locator(".menu-toggle").click();
    assert.equal(await page.locator(".mobile-nav").isVisible(), true);
    await page.locator(".mobile-nav > a").first().click();
    assert.equal(await page.locator(".mobile-nav").count(), 0);
  }
  await page.locator(".language-button").click();
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  assert.match(await page.locator("h1").innerText(), /All your documents/);
  let dims = await page.evaluate(() => ({
    viewport: innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  assert.ok(
    dims.content <= dims.viewport,
    `English horizontal overflow at ${width}: ${JSON.stringify(dims)}`,
  );
  await page.locator(".language-button").click();
  assert.equal(await page.locator("html").getAttribute("lang"), "bn");
  for (
    let y = 0;
    y < (await page.evaluate(() => document.body.scrollHeight));
    y += 600
  ) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(65);
  }
  await page.waitForTimeout(700);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(200);
  dims = await page.evaluate(() => ({
    viewport: innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  assert.ok(
    dims.content <= dims.viewport,
    `Bangla horizontal overflow at ${width}: ${JSON.stringify(dims)}`,
  );
  await page.screenshot({
    path: `screenshot-${width === 1440 ? "desktop" : "mobile"}.png`,
    fullPage: true,
    animations: "disabled",
  });
  await page.screenshot({
    path: `screenshot-${width === 1440 ? "desktop" : "mobile"}-hero.png`,
    fullPage: false,
    animations: "disabled",
  });
  report.checks.push({
    width,
    status: "passed",
    checks: [
      "HTTP 200",
      "5 document cards",
      "6 FAQ items",
      "dashboard selection",
      "all chat tabs",
      "FAQ accordion",
      "demo modal 2-step flow",
      "Escape dismissal",
      "Bangla / EN toggle",
      "no horizontal overflow",
      ...(width === 390 ? ["mobile navigation"] : []),
    ],
    dimensions: dims,
  });
  await context.close();
}
assert.equal(
  report.errors.length,
  0,
  `Browser errors: ${report.errors.join("\n")}`,
);
await browser.close();
await writeFile("verification-report.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
