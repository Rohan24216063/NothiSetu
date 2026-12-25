import { chromium } from "playwright";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const base = process.env.TEST_URL || "http://127.0.0.1:3142";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const report = { base, checks: [], errors: [] };
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1050 },
  recordVideo: { dir: "auth-recording", size: { width: 1440, height: 1050 } },
});
const p = await ctx.newPage();
p.on("pageerror", (e) => report.errors.push(e.message));
await p.goto(base + "/dashboard");
await p.waitForURL("**/login");
report.checks.push("Dashboard redirects unauthenticated users");
await p.waitForTimeout(500);
await p.screenshot({ path: "shot-login.png" });
await p.goto(base + "/register");
await p.locator("#identity").fill("১২৩");
await p.locator("button[type=submit]").click();
await p.locator(".ns-error").waitFor();
await p.locator("#identity").fill("২০০০১২৩৪৫৬৭৮৯০১২৩");
await p.locator("button[type=submit]").click();
await p.locator("#mobile").waitFor();
await p.locator("#mobile").fill("123");
await p.locator("button[type=submit]").click();
await p.locator(".ns-error").waitFor();
await p.locator("#mobile").fill("০১৭১২৩৪৫৬৭৮");
await p.locator("button[type=submit]").click();
await p.getByTestId("demo-otp").waitFor();
await p.waitForTimeout(400);
await p.screenshot({ path: "shot-register.png" });
const otp = await p.getByTestId("demo-otp").innerText();
assert.match(otp, /^\d{6}$/);
await p.locator(".ns-otp-inputs input").first().fill("000000");
await p.locator("button[type=submit]").click();
await p.locator(".ns-error").waitFor();
await p.locator(".ns-otp-inputs input").first().fill(otp);
await p.locator("button[type=submit]").click();
await p.locator("#register-password").waitFor();
await p.locator("#register-password").fill("Test@12345");
await p.locator("#confirm-password").fill("different");
await p.locator("button[type=submit]").click();
await p.locator(".ns-error").waitFor();
await p.locator("#confirm-password").fill("Test@12345");
await p.locator("button[type=submit]").click();
await p.waitForURL("**/login?**");
await p.waitForFunction(
  () => document.querySelector("#login-id")?.value === "20001234567890123",
);
assert.equal(await p.locator("#login-id").inputValue(), "20001234567890123");
const stored = await p.evaluate(() =>
  JSON.parse(localStorage.getItem("nothisetu:demo:accounts:v1")),
);
assert.equal(stored.length, 1);
assert.match(stored[0].hash, /^[0-9a-f]{64}$/);
assert.equal(JSON.stringify(stored).includes("Test@12345"), false);
report.checks.push(
  "Birth registration, Bangla digits normalization, mobile validation, wrong OTP, password mismatch, SHA-256 salted storage, prefilled login",
);
await p.locator("#login-password").fill("wrong");
await p.locator("button[type=submit]").click();
await p.locator(".ns-error").waitFor();
await p.locator("#login-password").fill("Test@12345");
await p.locator("button[type=submit]").click();
await p.waitForURL("**/dashboard");
await p.locator(".ct-overview-hero").waitFor();
await p.waitForTimeout(1200);
assert.match(await p.locator(".ns-user").innerText(), /•+0123/);
await p.screenshot({ path: "shot-dashboard-registered.png", fullPage: true });
await p.reload();
await p.locator(".ct-overview-hero").waitFor();
await p.getByRole("button", { name: "লগআউট করুন" }).click();
await p.waitForURL("**/login");
report.checks.push(
  "Registered user login, masked ID, session survives reload, logout",
);
await p.getByRole("button", { name: "ডেমো তথ্য বসান" }).click();
await p.locator("button[type=submit]").click();
await p.waitForURL("**/dashboard");
await p.locator(".ct-overview-hero").waitFor();
await p.waitForTimeout(1200);
await p.screenshot({ path: "shot-dashboard.png", fullPage: true });
await p.getByRole("button", { name: "নোটিফিকেশন", exact: true }).click();
await p.locator(".ns-notification-popover").waitFor();
await p.getByRole("button", { name: "নোটিফিকেশন", exact: true }).click();
assert.equal(await p.locator(".ns-sidebar nav a").count(), 4);
for (const href of [
  "/dashboard/documents",
  "/dashboard/family",
  "/dashboard/assistant",
]) {
  await p.locator(`.ns-sidebar nav a[href="${href}"]`).click();
  await p.waitForURL(base + href);
  await p.goto(base + "/dashboard");
  await p.locator(".ct-overview-hero").waitFor();
}
await p.locator('.ns-sidebar nav a[href="/dashboard/documents"]').click();
await p.locator('[data-doc-type="ssc"]').click();
await p.getByRole("dialog").waitFor();
await p.keyboard.press("Escape");
await p.getByRole("dialog").waitFor({ state: "hidden" });
await p.locator('.ns-sidebar nav a[href="/dashboard"]').click();
await p.locator(".ct-overview-hero").waitFor();
assert.equal(
  await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  true,
);
await p.getByRole("button", { name: "Switch to English" }).click();
assert.equal(await p.locator("html").getAttribute("lang"), "en");
assert.match(await p.locator(".ct-overview-hero").innerText(), /Rakib/);
await p.getByRole("button", { name: "বাংলায় দেখুন" }).click();
report.checks.push(
  "Demo account, four current navigation destinations, notifications, document drawer and bilingual dashboard (chat tested by assistant/citizen suites)",
);
await p.setViewportSize({ width: 390, height: 844 });
await p.reload();
await p.locator(".ct-overview-hero").waitFor();
await p.waitForTimeout(1000);
await p.screenshot({ path: "shot-dashboard-mobile.png", fullPage: true });
assert.equal(
  await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  true,
);
await p.getByRole("button", { name: "মেনু খুলুন" }).click();
await p
  .locator(".ns-sidebar nav")
  .getByRole("link", { name: "পরিবারের ট্রি", exact: true })
  .click();
await p.locator(".ct-family-node").first().waitFor();
await p.waitForTimeout(350);
assert.equal(
  await p.locator(".ns-sidebar").evaluate((e) => getComputedStyle(e).transform),
  "matrix(1, 0, 0, 1, -255, 0)",
);
report.checks.push(
  "390px responsive dashboard, no horizontal overflow, collapsible mobile navigation",
);
await p.getByRole("button", { name: "মেনু খুলুন" }).click();
await p.getByRole("button", { name: "লগআউট করুন", exact: true }).click();
await p.waitForURL("**/login");
await p.goto(base + "/register");
await p.locator("#identity").waitFor();
await p.screenshot({ path: "shot-register-mobile.png", fullPage: true });
assert.equal(
  await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  true,
);
await p.getByRole("button", { name: "এনআইডি (NID)", exact: true }).click();
await p.locator("#identity").fill("1234567891");
await p.locator("button[type=submit]").click();
await p.locator("#mobile").waitFor();
await p.locator("#mobile").fill("01999999999");
await p.locator("button[type=submit]").click();
await p.getByTestId("demo-otp").waitFor();
await p.screenshot({ path: "shot-register-mobile-otp.png", fullPage: true });
assert.equal(
  await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  true,
);
await p
  .locator(".ns-otp-inputs input")
  .first()
  .fill(await p.getByTestId("demo-otp").innerText());
await p.locator("button[type=submit]").click();
await p.locator("#register-password").waitFor();
await p.locator("#register-password").fill("Nid@12345");
await p.locator("#confirm-password").fill("Nid@12345");
await p.locator("button[type=submit]").click();
await p.waitForURL("**/login?**");
await p.locator("#login-password").fill("Nid@12345");
await p.locator("button[type=submit]").click();
await p.waitForURL("**/dashboard");
await p.locator(".ct-overview-hero").waitFor();
report.checks.push("Full NID 10-digit registration and login on mobile");
await p.goto(base + "/?intro=1");
await p.locator(".setu-intro.playing").waitFor();
await p.locator(".intro-skip").click();
await p.locator(".site-content[data-intro=done]").waitFor();
await p.locator(".ahero-bottom-actions button").click();
await p.waitForURL("**/register");
report.checks.push("Homepage intro intact and start CTA wired");
await p.setViewportSize({ width: 1440, height: 1050 });
await p.goto(base);
await p.locator(".site-content[data-intro=done]").waitFor();
await p.locator(".nav-login").click();
await p.waitForURL("**/login");
report.checks.push("Navbar login wired");
const video = p.video();
await p.close();
await video.saveAs("flow.webm");
await ctx.close();
await browser.close();
await writeFile("auth-verification.json", JSON.stringify(report, null, 2));
assert.equal(report.errors.length, 0, report.errors.join("\n"));
console.log(JSON.stringify(report, null, 2));
