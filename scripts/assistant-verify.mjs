import { chromium } from "playwright";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const base = process.env.TEST_URL || "http://127.0.0.1:3145";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  recordVideo: {
    dir: "assistant-recording",
    size: { width: 1440, height: 1000 },
  },
});
const page = await context.newPage();
const report = { base, checks: [], errors: [], consoleErrors: [] };
page.on("pageerror", (e) => {
  report.errors.push(e.message);
  console.log("PAGE ERROR", e.message);
});
page.on("console", (m) => {
  if (m.type() === "error") report.consoleErrors.push(m.text());
});
const submit = () =>
  page.getByRole("button", { name: "বার্তা পাঠান", exact: true }).click();
const finish = async () => {
  await page.locator(".sa-stop").waitFor({ state: "hidden", timeout: 15000 });
  await page.waitForTimeout(100);
};
await page.goto(base + "/dashboard/assistant");
await page.waitForURL("**/login");
assert.equal(await page.locator(".sa-fab").count(), 0);
report.checks.push(
  "Guard redirects unauthenticated assistant visit; no logged-out floating button",
);
await page.getByRole("button", { name: "ডেমো তথ্য বসান" }).click();
await page.locator("button[type=submit]").click();
await page.waitForURL("**/dashboard");
await page.locator(".sa-fab").waitFor();
await page.locator(".sa-fab-hint").waitFor();
await page.waitForTimeout(800);
await page.screenshot({ path: "shot-fab.png" });
await page.locator(".ns-language").click();
await page.getByRole("button", { name: "Open Setu AI assistant" }).waitFor();
await page.locator(".ns-language").click();
await page.locator(".sa-fab").click();
await page.waitForURL("**/dashboard/assistant");
await page.locator(".sa-empty").waitFor();
assert.equal(await page.locator(".sa-fab").count(), 0);
await page.waitForTimeout(600);
await page.screenshot({ path: "shot-assistant-empty.png" });
report.checks.push(
  "Floating mascot + first-use bubble, language sync, animated navigation; no FAB on assistant route",
);
await page.locator(".sa-suggestions button").first().click();
await page.locator(".sa-thinking").waitFor();
await page.locator(".sa-stop").waitFor();
await finish();
await page.getByTestId("comparison-card").waitFor();
await page.getByTestId("correction-path").waitFor();
assert.ok((await page.locator(".sa-markdown strong").count()) > 0);
assert.equal(await page.evaluate(() => window.scrollY), 0);
await page.getByRole("button", { name: "উৎস ও প্রমাণ", exact: true }).click();
await page.locator(".sa-evidence").waitFor();
await page.locator(".sa-chat-scroll").evaluate((el) => (el.scrollTop = 85));
await page.waitForTimeout(300);
await page.screenshot({ path: "shot-assistant-chat.png" });
assert.match(await page.locator(".sa-evidence").innerText(), /96%/);
report.checks.push(
  "Suggested question → thinking → typewriter reply, safe markdown, comparison table + correction cards, evidence panel and sample confidence",
);
await page.getByRole("button", { name: "উত্তর ভালো লেগেছে" }).click();
assert.equal(
  await page
    .getByRole("button", { name: "উত্তর ভালো লেগেছে" })
    .getAttribute("aria-pressed"),
  "true",
);
await page.getByRole("button", { name: "আবার উত্তর দিন" }).click();
await page.locator(".sa-stop").waitFor();
await finish();
await page.getByTestId("comparison-card").waitFor();
report.checks.push("Answer feedback and regenerate");
await page.getByRole("button", { name: "প্রমাণ বন্ধ করুন" }).click();
await page.locator(".sa-new").click();
await page.getByRole("button", { name: "কাজ করো", exact: true }).click();
await page
  .getByRole("textbox", { name: "সেতুকে বার্তা লিখুন" })
  .fill("SSC সনদে মায়ের নাম সংশোধনের খসড়া তৈরি করো");
await page.getByRole("button", { name: "ডেমো ফাইল সংযুক্ত করুন" }).click();
assert.equal(await page.locator(".sa-files>span").count(), 1);
await submit();
await finish();
await page.getByTestId("draft-card").waitFor();
assert.equal(await page.locator(".sa-approval-result").count(), 0);
await page.getByRole("button", { name: "অনুমতি দিন", exact: true }).click();
await page.locator(".sa-approval-result").waitFor();
assert.match(
  await page.locator(".sa-approval-result").innerText(),
  /কোনো আবেদন জমা হয়নি/,
);
assert.equal(
  await page.getByRole("button", { name: "অনুমতি দিন", exact: true }).count(),
  0,
);
report.checks.push(
  "Demo file chip; Agent mode requires explicit approval; local-only completion, no submission",
);
await page.locator(".sa-new").click();
await page
  .getByRole("textbox", { name: "সেতুকে বার্তা লিখুন" })
  .fill("খসড়া তৈরি করো");
await submit();
await finish();
await page.getByRole("button", { name: "বাতিল", exact: true }).click();
assert.match(
  await page.locator(".sa-approval-result").innerText(),
  /কোনো পদক্ষেপ/,
);
report.checks.push("Agent cancellation does not proceed");
await page.locator(".sa-history-item.active .sa-history-more").click();
await page.getByRole("button", { name: "নাম বদলান", exact: true }).click();
await page
  .getByRole("textbox", { name: "নতুন নাম" })
  .fill("আমার সংরক্ষিত ডেমো");
await page.getByRole("button", { name: "সংরক্ষণ করুন", exact: true }).click();
await page.reload();
await page.locator(".sa-empty").waitFor();
await page
  .getByRole("button", { name: "আমার সংরক্ষিত ডেমো", exact: true })
  .click();
await page.locator(".sa-approval-result").waitFor();
await page
  .getByRole("textbox", { name: "কথোপকথন খুঁজুন" })
  .fill("আমার সংরক্ষিত");
assert.equal(await page.locator(".sa-history-item").count(), 1);
await page.getByRole("textbox", { name: "কথোপকথন খুঁজুন" }).fill("");
report.checks.push(
  "New chat, seeded history date groups, rename, search and local persistence (including approval result)",
);
await page.locator(".sa-history-item.active .sa-history-more").click();
await page.getByRole("button", { name: "মুছুন", exact: true }).click();
await page
  .getByRole("dialog")
  .getByRole("button", { name: "মুছুন", exact: true })
  .click();
assert.equal(
  await page
    .getByRole("button", { name: "আমার সংরক্ষিত ডেমো", exact: true })
    .count(),
  0,
);
report.checks.push("Delete with explicit confirmation");
await page.getByRole("button", { name: "জিজ্ঞেস", exact: true }).click();
await page.locator(".sa-suggestions button").nth(2).click();
await finish();
await page.getByTestId("cost-card").waitFor();
await page.locator(".sa-new").click();
await page.locator(".sa-suggestions button").nth(3).click();
await finish();
await page.getByTestId("checklist-card").waitFor();
await page.getByTestId("checklist-card").getByRole("checkbox").first().check();
report.checks.push(
  "Illustrative cost/time card and interactive checklist card",
);
await page.locator(".sa-new").click();
await page.locator(".sa-suggestions button").first().click();
await page.locator(".sa-thinking").waitFor();
await page.getByRole("button", { name: "উত্তর থামান", exact: true }).click();
await page.waitForTimeout(900);
assert.equal(await page.getByTestId("comparison-card").count(), 0);
assert.match(await page.locator(".sa-stopped").innerText(), /থামানো/);
report.checks.push("Stop generating cancels pending work");
await page.locator(".sa-new").click();
await page.getByRole("button", { name: "Switch to English" }).click();
await page
  .getByRole("heading", { name: "How can I help you today?" })
  .waitFor();
await page.locator(".sa-suggestions button").nth(1).click();
await finish();
assert.match(
  await page.locator(".sa-markdown").innerText(),
  /One step at a time/,
);
await page.getByRole("button", { name: "বাংলায় দেখুন" }).click();
assert.match(await page.locator(".sa-markdown").innerText(), /ধাপে ধাপে/);
report.checks.push("Bilingual interface, streamed replies and rich cards");
await page.setViewportSize({ width: 390, height: 844 });
await page.reload();
await page.locator(".sa-empty").waitFor();
assert.equal(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  true,
);
await page.getByRole("button", { name: "ইতিহাস খুলুন", exact: true }).click();
await page.locator(".sa-history.open").waitFor();
await page.locator(".sa-new").click();
assert.equal(await page.locator(".sa-history.open").count(), 0);
await page.locator(".sa-suggestions button").first().click();
await finish();
await page.getByTestId("comparison-card").waitFor();
await page.getByRole("button", { name: "উৎস ও প্রমাণ", exact: true }).click();
await page.locator(".sa-evidence").waitFor();
assert.equal(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  true,
);
await page
  .getByRole("button", { name: "প্রমাণ বন্ধ করুন", exact: true })
  .click();
await page.locator(".sa-chat-scroll").evaluate((el) => (el.scrollTop = 120));
await page.waitForTimeout(300);
await page.screenshot({ path: "shot-assistant-mobile.png" });
const composer = await page.locator(".sa-composer").boundingBox();
assert.ok(composer.y + composer.height <= 844);
assert.equal(await page.locator(".sa-disclaimer").isVisible(), true);
assert.equal(await page.evaluate(() => window.scrollY), 0);
report.checks.push(
  "390px sidebar and evidence drawers, pinned composer + disclaimer, only chat scrolls, no horizontal overflow",
);
await page.getByRole("textbox", { name: "সেতুকে বার্তা লিখুন" }).fill("এক");
await page
  .getByRole("textbox", { name: "সেতুকে বার্তা লিখুন" })
  .press("Shift+Enter");
await page
  .getByRole("textbox", { name: "সেতুকে বার্তা লিখুন" })
  .pressSequentially("দুই");
assert.equal(
  await page.getByRole("textbox", { name: "সেতুকে বার্তা লিখুন" }).inputValue(),
  "এক\nদুই",
);
await page.getByRole("textbox", { name: "সেতুকে বার্তা লিখুন" }).press("Enter");
await finish();
assert.match(
  await page.locator(".sa-markdown").last().innerText(),
  /স্ক্রিপ্টেড/,
);
report.checks.push("Shift+Enter newline, Enter send and sensible fallback");
await page.goto(base + "/dashboard");
await page.locator(".sa-fab").waitFor();
assert.equal(await page.locator(".sa-fab-hint").count(), 0);
await page.getByRole("button", { name: "মেনু খুলুন" }).click();
await page
  .locator(".ns-sidebar nav")
  .getByRole("link", { name: "AI সহকারী", exact: true })
  .click();
await page.waitForURL("**/dashboard/assistant");
report.checks.push(
  "Hint dismissal remembered; dashboard sidebar routes to standalone assistant",
);
const video = page.video();
await page.close();
await video.saveAs("assistant.webm");
await context.close();
await browser.close();
await writeFile("assistant-verification.json", JSON.stringify(report, null, 2));
assert.equal(report.errors.length, 0, report.errors.join("\n"));
assert.equal(report.consoleErrors.length, 0, report.consoleErrors.join("\n"));
console.log(JSON.stringify(report, null, 2));
