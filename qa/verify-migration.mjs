import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch({ channel: "chrome", headless: true });
const base = process.env.PORTFOLIO_URL || `http://localhost:${process.env.PORT || 8443}`;
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.stack));
page.on("response", (response) => {
  if (response.url().startsWith(base) && response.status() >= 400) errors.push(response.url());
});
await page.addInitScript(() => {
  Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
  Object.defineProperty(navigator, "deviceMemory", { value: 8 });
});

try {
  await page.goto(base);
  await expect(page).toHaveTitle(/Product & Graphic Designer/);
  await page.mouse.move(400, 360);
  await page.mouse.move(465, 410, { steps: 5 });
  await expect(page.locator(".ripple-cursor-mark")).toHaveCSS("opacity", "1");
  await expect(page.locator(".ripple-cursor-refraction")).toHaveCSS("display", "block");
  const sections = await page.locator(".ocean-portfolio main > section[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  assert.deepEqual(sections.filter((id) => ["featured", "passion", "case-studies", "graphic-design"].includes(id)),
    ["featured", "passion", "case-studies", "graphic-design"]);

  const studyLinks = page.locator(".study-index-link");
  await expect(studyLinks).toHaveCount(5);
  const studyUrls = await studyLinks.evaluateAll((links) => links.map((link) => link.href));
  await studyLinks.first().click();
  await expect(page.locator(".reader-text h2").first()).toBeVisible();
  await page.locator(".reader-nav button").click();
  await expect(page.locator("#case-studies")).toBeVisible();
  for (const url of studyUrls) {
    await page.goto(url);
    await expect(page.locator(".reader-text h2").first()).toBeVisible();
    const pdf = await page.locator(".reader-download").getAttribute("href");
    const [download] = await Promise.all([page.waitForEvent("download"), page.locator(".reader-download").click()]);
    assert.ok(download.suggestedFilename().endsWith(".pdf"));
    const response = await page.request.get(new URL(pdf, base).href);
    assert.equal(response.headers()["content-type"], "application/pdf");
    assert.equal((await response.body()).subarray(0, 4).toString(), "%PDF");
  }

  await page.goto(base + "/#graphic-design");
  await expect(page.locator(".artwork-preview img")).toHaveCount(4);
  await page.locator(".collection-link").click();
  await expect(page).toHaveURL(/\/graphic-design$/);
  await expect(page.locator(".graphic-card")).toHaveCount(78);
  await page.getByRole("button", { name: /^Branding/ }).click();
  assert.equal(await page.locator(".graphic-collection").count(), 1);
  const artwork = page.locator(".graphic-card button").first();
  await artwork.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const initialArtwork = await page.locator(".art-viewer__image img").getAttribute("src");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".art-viewer__image img")).not.toHaveAttribute("src", initialArtwork);
  await page.keyboard.press("Escape");
  await expect(artwork).toBeFocused();
  await page.getByRole("button", { name: "Return to main portfolio" }).click();
  await expect(page).toHaveURL(/\/#graphic-design$/);
  await expect(page.locator(".artwork-preview img").first()).toBeInViewport();

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  mobile.on("pageerror", (error) => errors.push(error.stack));
  for (const path of ["/#case-studies", "/#graphic-design", "/graphic-design", "/case-studies/teamio"]) {
    await mobile.goto(base + path);
    await expect(mobile.locator("main")).toBeVisible();
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, path);
  }
  await mobile.goto(base);
  await expect(mobile.locator(".ripple-cursor-layer")).toBeHidden();
  await expect(mobile.locator(".journey-accessible article")).toHaveCount(6);
  const projectLink = mobile.locator("#featured .project-link").first();
  await projectLink.click();
  await expect(mobile.locator(".editorial-page")).toBeVisible();
  await mobile.locator(".back-link").first().click();
  await expect(projectLink).toBeFocused();
  assert.deepEqual(errors, []);
  console.log("Portfolio migration checks passed.");
} finally {
  await browser.close();
}

