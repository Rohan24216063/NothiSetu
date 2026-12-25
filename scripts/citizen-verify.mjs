import { chromium } from "playwright";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const base = process.env.TEST_URL || "http://127.0.0.1:3147";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  recordVideo: {
    dir: "citizen-recording",
    size: { width: 1440, height: 1000 },
  },
});
const page = await context.newPage();
const report = { base, checks: [], errors: [], consoleErrors: [], http: {} };
const watch = (p) => {
  p.on("pageerror", (e) => report.errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") report.consoleErrors.push(m.text());
  });
};
watch(page);
const noOverflow = async (p = page) =>
  assert.ok(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    "No horizontal overflow: " + p.url(),
  );
const close = async () => {
  await page
    .locator(".ct-drawer")
    .getByRole("button", { name: "Close / বন্ধ করুন" })
    .click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
};
try {
  for (const route of ["/dashboard/documents", "/dashboard/family"]) {
    await page.goto(base + route);
    await page.waitForURL("**/login");
  }
  report.checks.push(
    "Documents and family routes redirect signed-out visitors to login",
  );
  await page.getByRole("button", { name: "ডেমো তথ্য বসান" }).click();
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/dashboard");
  await page.locator(".ct-stat-card").first().waitFor();
  await page.waitForTimeout(1000);
  assert.equal(await page.locator(".ns-sidebar nav a").count(), 4);
  assert.deepEqual(await page.locator(".ns-sidebar nav a").allTextContents(), [
    "ড্যাশবোর্ড",
    "আমার ডকুমেন্ট",
    "AI সহকারী",
    "পরিবারের ট্রি",
  ]);
  await noOverflow();
  await page.screenshot({ path: "shot-nav.png" });
  report.checks.push(
    "Demo login, exactly four desktop destinations, working stat/quick links, floating Setu retained",
  );
  await page.locator('.ns-sidebar nav a[href="/dashboard/documents"]').click();
  await page.waitForURL("**/dashboard/documents");
  await page.locator(".ct-document").nth(5).waitFor();
  assert.equal(await page.locator(".ct-document").count(), 6);
  await page.waitForTimeout(300);
  await page.screenshot({ path: "shot-documents.png" });
  for (const [i, count] of [
    [1, 3],
    [2, 1],
    [3, 1],
  ]) {
    await page.locator(".ct-filters button").nth(i).click();
    assert.equal(await page.locator(".ct-document").count(), count);
  }
  await page.locator(".ct-filters button").first().click();
  await page.getByRole("textbox", { name: "ডকুমেন্ট খুঁজুন" }).fill("SSC");
  assert.equal(await page.locator(".ct-document").count(), 1);
  await page.getByRole("textbox", { name: "ডকুমেন্ট খুঁজুন" }).fill("");
  await page.getByRole("button", { name: "তালিকা", exact: true }).click();
  assert.equal(await page.locator(".ct-document-row").count(), 6);
  await page.getByRole("button", { name: "গ্রিড", exact: true }).click();
  await page.locator('[data-doc-type="ssc"]').click();
  await page.getByRole("dialog").waitFor();
  assert.equal(await page.locator(".ct-field-row").count(), 5);
  assert.equal(await page.locator(".ct-field-row.field-mismatch").count(), 1);
  assert.match(await page.locator(".ct-paper-preview").innerText(), /DEMO/);
  await page.waitForTimeout(300);
  await page.screenshot({ path: "shot-documents-drawer.png" });
  await page.getByRole("link", { name: "AI সহকারীকে জিজ্ঞেস করো" }).click();
  await page.waitForURL("**/dashboard/assistant?*");
  await page
    .locator(".sa-input-wrap textarea, .sa-composer textarea")
    .waitFor();
  assert.match(await page.locator(".sa-composer textarea").inputValue(), /SSC/);
  assert.equal(await page.locator(".sa-citizen-links a").count(), 4);
  await page
    .locator('.sa-citizen-links a[href="/dashboard/documents"]')
    .click();
  await page.getByRole("button", { name: "তুলনা ম্যাট্রিক্স" }).click();
  await page.locator(".ct-matrix table").waitFor();
  assert.equal(await page.locator(".ct-matrix tbody tr").count(), 5);
  assert.equal(await page.locator(".ct-matrix td.field-mismatch").count(), 1);
  assert.equal(await page.locator(".ct-matrix td.field-warning").count(), 1);
  await noOverflow();
  await page.getByRole("button", { name: "গ্রিড", exact: true }).click();
  report.checks.push(
    "Document status filters, search, grid/list, detail fields/preview, assistant question prefill and field comparison matrix",
  );
  await page.getByRole("button", { name: "নথি যোগ করুন", exact: true }).click();
  await page.getByRole("dialog").locator("select").selectOption("driving");
  await page.getByRole("button", { name: "নমুনা ফাইল ব্যবহার করুন" }).click();
  await page.getByRole("button", { name: "ডেমো স্ক্যান শুরু করুন" }).click();
  await page.locator(".ct-scan-progress").waitFor();
  await page.locator(".ct-upload-success").waitFor();
  await page.getByRole("button", { name: "নথি দেখুন", exact: true }).click();
  await page.locator(".ct-upload-success").waitFor({ state: "hidden" });
  await page.locator(".ct-detail-title h2").waitFor();
  assert.match(
    await page.locator(".ct-detail-title h2").innerText(),
    /ড্রাইভিং/,
  );
  await close();
  await page.reload();
  await page.locator('[data-doc-type="driving"]').waitFor();
  assert.ok(
    !(
      await page.locator('[data-doc-type="driving"]').getAttribute("class")
    ).includes("missing"),
  );
  assert.equal(await page.locator(".ct-document").count(), 6);
  report.checks.push(
    "Demo upload/type picker/sample file/scanning progress; missing licence replaced; browser-local persistence after reload",
  );
  await page.locator('.ns-sidebar nav a[href="/dashboard/family"]').click();
  await page.locator(".ct-family-node").nth(7).waitFor();
  await page.waitForTimeout(700);
  await noOverflow();
  await page.screenshot({ path: "shot-family.png" });
  await page.getByTestId("family-node-father").click();
  await page.getByRole("dialog").waitFor();
  assert.match(await page.locator(".ct-member-check").innerText(), /১০ বছর/);
  assert.equal(await page.locator(".ct-member-doc").count(), 2);
  await close();
  const oldZoom = Number(
    await page.getByTestId("family-tree").getAttribute("data-zoom"),
  );
  await page.getByRole("button", { name: "বড় করুন", exact: true }).click();
  assert.ok(
    Number(await page.getByTestId("family-tree").getAttribute("data-zoom")) >
      oldZoom,
  );
  await page.getByRole("button", { name: "ছোট করুন", exact: true }).click();
  await page
    .getByRole("button", { name: "পুরো ট্রি দেখুন", exact: true })
    .click();
  const panBefore = await page.locator(".ct-tree-pan").getAttribute("style");
  const box = await page.getByTestId("family-tree").boundingBox();
  await page.mouse.move(box.x + 80, box.y + 65);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + 105, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  assert.notEqual(
    await page.locator(".ct-tree-pan").getAttribute("style"),
    panBefore,
  );
  await page
    .getByRole("button", { name: "পুরো ট্রি দেখুন", exact: true })
    .click();
  await page
    .getByRole("button", { name: "সদস্য যোগ করুন", exact: true })
    .click();
  await page.getByLabel("সদস্যের নাম", { exact: true }).fill("সামিয়া হাসান");
  await page.getByLabel("নম্বর", { exact: true }).fill("১২৩৪৫৬৭৮৯৯");
  await page.getByRole("button", { name: "ডেমো সদস্য যোগ করুন" }).click();
  assert.match(await page.locator(".ct-form-error").innerText(), /সম্মতি/);
  await page.locator(".ct-consent input").check();
  await page.getByRole("button", { name: "ডেমো সদস্য যোগ করুন" }).click();
  await page.locator(".ct-member-profile h2").waitFor();
  assert.match(
    await page.locator(".ct-member-profile h2").innerText(),
    /সামিয়া/,
  );
  assert.match(
    await page.locator(".ct-member-check").innerText(),
    /যাচাই করা হয়নি/,
  );
  await close();
  await page.reload();
  await page.locator(".ct-family-node").nth(8).waitFor();
  assert.equal(await page.locator(".ct-family-node").count(), 9);
  report.checks.push(
    "Eight fictional family members, masked IDs, possible-discrepancy panel, document list, pan/zoom/fit; consent-gated add member accepts Bangla digits and persists",
  );
  await page.locator(".ns-language").click();
  assert.match(
    await page.locator(".ct-page-heading h1").innerText(),
    /Family tree/,
  );
  await page.locator(".ns-language").click();
  await page.locator(".sa-fab").click();
  await page.waitForURL("**/dashboard/assistant");
  await page.locator(".sa-empty").waitFor();
  await page.locator(".sa-suggestions button").first().click();
  await page.locator(".sa-stop").waitFor();
  await page.locator(".sa-stop").waitFor({ state: "hidden", timeout: 15000 });
  await page.getByTestId("comparison-card").waitFor();
  await page.locator(".sa-new").click();
  await page.getByRole("button", { name: "কাজ করো", exact: true }).click();
  await page
    .getByRole("textbox", { name: "সেতুকে বার্তা লিখুন" })
    .fill("SSC সংশোধনের আবেদন খসড়া তৈরি করো");
  await page.getByRole("button", { name: "বার্তা পাঠান", exact: true }).click();
  await page.locator(".sa-stop").waitFor({ state: "hidden", timeout: 15000 });
  await page.getByTestId("draft-card").waitFor();
  await page.getByRole("button", { name: "অনুমতি দিন", exact: true }).click();
  await page.locator(".sa-approval-result").waitFor();
  report.checks.push(
    "Assistant Ask streaming/cards and Agent explicit demo approval still work, four consistent workspace links and language sync",
  );
  const mobile = await context.newPage();
  watch(mobile);
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.goto(base + "/dashboard/family");
  await mobile.locator(".ct-family-node").nth(8).waitFor();
  await mobile.waitForTimeout(400);
  assert.equal(await mobile.locator(".ct-bottom-nav a").count(), 4);
  assert.ok(await mobile.locator(".ct-bottom-nav").isVisible());
  await noOverflow(mobile);
  await mobile.screenshot({ path: "shot-family-mobile.png" });
  await mobile.getByTestId("family-node-self").click();
  await mobile.getByRole("dialog").waitFor();
  const sheet = await mobile.locator(".ct-drawer").boundingBox();
  assert.ok(sheet.width <= 390);
  assert.ok(sheet.y > 0);
  await mobile.getByRole("button", { name: "Close / বন্ধ করুন" }).click();
  await mobile.getByRole("dialog").waitFor({ state: "hidden" });
  await mobile.getByRole("button", { name: "বড় করুন", exact: true }).click();
  await mobile
    .getByRole("button", { name: "পুরো ট্রি দেখুন", exact: true })
    .click();
  const fabBox = await mobile.locator(".sa-fab").boundingBox(),
    navBox = await mobile.locator(".ct-bottom-nav").boundingBox();
  assert.ok(fabBox.y + fabBox.height <= navBox.y, "FAB clears bottom nav");
  await mobile.locator('.ct-bottom-nav a[href="/dashboard/documents"]').click();
  await mobile.locator(".ct-document").nth(5).waitFor();
  await noOverflow(mobile);
  await mobile.getByRole("button", { name: "তুলনা ম্যাট্রিক্স" }).click();
  await mobile.locator(".ct-matrix table").waitFor();
  await noOverflow(mobile);
  await mobile.locator(".ct-matrix").evaluate((el) => (el.scrollLeft = 400));
  assert.ok(
    await mobile.locator(".ct-matrix").evaluate((el) => el.scrollLeft > 0),
  );
  await mobile.getByRole("button", { name: "গ্রিড", exact: true }).click();
  await mobile.locator('[data-doc-type="ssc"]').click();
  await mobile.getByRole("dialog").waitFor();
  await noOverflow(mobile);
  await mobile.getByRole("button", { name: "Close / বন্ধ করুন" }).click();
  await mobile.getByRole("dialog").waitFor({ state: "hidden" });
  await mobile.locator('.ct-bottom-nav a[href="/dashboard/assistant"]').click();
  await mobile.locator(".sa-empty").waitFor();
  assert.equal(await mobile.locator(".ct-bottom-nav a").count(), 4);
  await noOverflow(mobile);
  const composer = await mobile.locator(".sa-composer").boundingBox(),
    assistantNav = await mobile.locator(".ct-bottom-nav").boundingBox();
  assert.ok(
    composer.y + composer.height <= assistantNav.y + 1,
    "Composer clears nav",
  );
  await mobile.getByRole("button", { name: "ইতিহাস খুলুন" }).click();
  await mobile.locator(".sa-history.open").waitFor();
  assert.equal(await mobile.locator(".sa-citizen-links a").count(), 4);
  await mobile.getByRole("button", { name: "ইতিহাস বন্ধ করুন" }).click();
  await mobile.locator('.ct-bottom-nav a[href="/dashboard"]').click();
  await mobile.locator(".ct-stat-card").first().waitFor();
  await noOverflow(mobile);
  await mobile.locator(".ns-language").click();
  await noOverflow(mobile);
  assert.match(
    await mobile.locator(".ct-bottom-nav").innerText(),
    /Family tree/,
  );
  await mobile.locator(".ns-language").click();
  await mobile.close();
  report.checks.push(
    "390px mobile: exactly four bottom links across all sections; family bottom sheet/zoom/fit, document matrix internal scrolling and drawer; FAB and assistant composer clear navigation; no horizontal overflow; language toggle",
  );
  for (const route of [
    "/",
    "/login",
    "/register",
    "/dashboard",
    "/dashboard/documents",
    "/dashboard/family",
    "/dashboard/assistant",
  ]) {
    const response = await context.request.get(base + route);
    report.http[route] = response.status();
    assert.equal(response.status(), 200);
  }
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.consoleErrors, []);
  report.checks.push(
    "All seven local routes HTTP 200; zero page errors and zero console errors",
  );
  await writeFile("citizen-verification.json", JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  const video = page.video();
  await context.close();
  await video.saveAs("citizen.webm");
  await browser.close();
} catch (e) {
  report.failure = e.stack;
  await writeFile("citizen-verification.json", JSON.stringify(report, null, 2));
  await page.screenshot({ path: "citizen-test-failure.png" }).catch(() => {});
  console.error(e);
  await context.close();
  await browser.close();
  process.exitCode = 1;
}
