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
  await expect(page.locator(".folio canvas")).toBeVisible();
  await expect(page.locator(".folio canvas")).toHaveCount(0,{timeout:12000});
  await page.goto(base + "/#top");
  await page.reload();
  await expect(page.locator(".folio canvas")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".folio canvas")).toHaveCount(0);
  async function checkHero(view) {
    const frame = view.locator(".vista");
    const {width, height} = view.viewportSize();
    assert.deepEqual(await frame.boundingBox(), {x:4, y:4, width:width-8, height:height-4});
    await expect(frame.locator(".skyline img")).toHaveCSS("object-fit","cover");
    await expect(frame.locator(".toggle")).toHaveAttribute("aria-expanded","false");
    const nav = await frame.locator(".mast nav").boundingBox();
    const heading = await frame.locator("h1").boundingBox();
    assert.ok(nav.y + nav.height <= heading.y);
  }
  await checkHero(page);
  await page.locator(".toggle").click();
  await expect(page.locator(".mast a[download]")).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(page.locator(".toggle")).toHaveAttribute("aria-expanded","false");
  await expect(page.locator(".vista-copy")).toBeInViewport();
  await expect(page.locator("#case-studies")).toHaveCount(0);
  await page.locator(".vista-copy a").click();
  await expect(page.locator(".work-title h2")).toBeInViewport();
  const cards=page.locator(".project");
  await expect(cards).toHaveCount(6);
  for(const [index,card] of (await cards.all()).entries()){
    await page.locator(".project-stop").nth(index).evaluate(el=>el.scrollIntoView());
    await expect(card.locator("h3")).toBeInViewport();
    const button=card.locator(".proofs button").nth(1);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed","true");
    await expect.poll(()=>card.locator(".showcase>a img").evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  }
  await cards.last().locator(".outcome a").click();
  await expect(page.locator(".feature h1")).toBeVisible();
  await page.locator(".feature nav a").first().click();
  await expect(cards.last().locator("h3")).toBeInViewport();
  await page.goto(base + "/#workflow");
  await expect(page.locator("#run")).toBeInViewport();
  await page.locator("#track button").nth(1).click();
  await expect(page.locator("#track .on")).toHaveText("Frame");
  await page.locator("#run").click();
  await expect(page.locator("#run")).toHaveText("Pause");
  await page.locator("#run").click();
  const studies=JSON.parse(await (await import("node:fs/promises")).readFile(new URL("../src/data/caseStudies.json",import.meta.url),"utf8"));
  const studyUrls=studies.map(study=>base+"/case-studies/"+study.id);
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
  await expect(page.locator(".arc img:nth-child(11)")).toBeVisible();
  await page.locator(".exhibit a[href='/graphic-design']").click();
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
  await expect(page.locator(".exhibit h2")).toBeInViewport();

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  mobile.on("pageerror", (error) => errors.push(error.stack));
  for (const path of ["/#about", "/#graphic-design", "/graphic-design", "/case-studies/teamio"]) {
    await mobile.goto(base + path);
    await expect(mobile.locator("main")).toBeVisible();
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, path);
  }
  await mobile.goto(base);
  await checkHero(mobile);
  await expect(mobile.locator(".folio canvas")).toHaveCount(0);
  await mobile.locator(".toggle").click();
  await mobile.getByRole("link",{name:"Process"}).click();
  await mobile.locator("#track button").last().click();
  await expect(mobile.locator("#track .on")).toHaveText("Release");
  await mobile.goto(base + "/#featured-talio");
  await mobile.locator(".outcome a").first().click();
  await expect(mobile.locator(".feature")).toBeVisible();
  const touchPage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await touchPage.goto(base+"/projects");
  await expect(touchPage.locator(".work-title h2")).toBeInViewport();
  const cdp=await touchPage.context().newCDPSession(touchPage);
  const startY=await touchPage.evaluate(()=>scrollY);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:190,y:650}]});
  for(let y=625;y>=220;y-=25){
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:190,y}]});
    await touchPage.waitForTimeout(20);
  }
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await expect.poll(()=>touchPage.evaluate(()=>scrollY)).toBeGreaterThan(startY+100);
  assert.deepEqual(errors, []);
  console.log("Portfolio migration checks passed.");
} catch (error) {
  console.error(await page.evaluate(()=>({url:location.href,scroll:scrollY,workflow:document.querySelector("#workflow")?.getBoundingClientRect().top, hit:document.elementFromPoint(innerWidth/2,innerHeight/2)?.outerHTML.slice(0,150)})));
  throw error;
} finally {
  await browser.close();
}
