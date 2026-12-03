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
  await expect(page.getByRole("status", {name:"Opening Sahil Sahu’s portfolio"})).toBeVisible();
  await expect(page.locator(".orb-arrival")).toHaveCount(0);
  await page.mouse.move(400, 360);
  await page.mouse.move(465, 410, { steps: 5 });
  await expect(page.locator("#rb-live-brush feImage")).toHaveAttribute("href", /^data:image/);
  await expect(page.locator(".distortion-pointer")).toBeVisible();
  const chapters = page.locator(".orb-sequence > .orb-slot");
  assert.deepEqual(await chapters.evaluateAll(nodes => nodes.map(n => n.id)),
    ["top", "about", "workflow", "domains", "featured", "passion", "case-studies", "graphic-design", "planes", "contact"]);
  const glyph = page.locator('#orb-title svg[data-from="window"]');
  const restingO = await glyph.boundingBox();
  const heroBoundary = await page.locator("#about").evaluate(el => el.offsetTop);
  const remainingWord = page.locator(".orb-letter");
  const restingWord = await remainingWord.boundingBox();
  await page.evaluate(y => scrollTo({top:y,behavior:"instant"}), heroBoundary * .22);
  await expect(page.locator("#about .orb-slide")).toHaveCSS("clip-path", /orb-o-opening/);
  const growingO = await glyph.boundingBox();
  assert.ok(growingO.height > restingO.height * 1.3);
  assert.ok(Math.abs(growingO.x + growingO.width/2 - restingO.x - restingO.width/2) < 2);
  await page.evaluate(y => scrollTo({top:y,behavior:"instant"}), heroBoundary * .48);
  await expect(remainingWord).toHaveCSS("clip-path", /inset/);
  const travelingWord = await remainingWord.boundingBox();
  assert.ok(Math.abs(travelingWord.width - restingWord.width) < 1 && Math.abs(travelingWord.height - restingWord.height) < 1);
  assert.ok(travelingWord.x < restingWord.x);
  await page.evaluate(y => scrollTo({top:y,behavior:"instant"}), heroBoundary * .78);
  await expect(remainingWord).toHaveCSS("clip-path", /100%/);
  await expect(page.locator(".orb-prop")).toBeHidden();
  const centeredO = await glyph.boundingBox();
  assert.ok(centeredO.height > restingO.height * 1.5);
  assert.ok(Math.abs(centeredO.x + centeredO.width/2 - 720) < 2);
  assert.ok(Math.abs(centeredO.y + centeredO.height/2 - 450) < 2);
  await page.evaluate(() => scrollTo({top:0,behavior:"instant"}));
  await expect(glyph).toHaveCSS("transform","none");
  assert.deepEqual(await glyph.boundingBox(), restingO);
  await page.getByRole("link", {name:"Explore work"}).click();
  await expect(page.locator("#featured-title")).toBeInViewport();
  await expect(page.locator(".orbit-track")).toHaveAttribute("data-rendered","true");
  await expect(page.locator(".orb-industries li")).toHaveCount(3);
  const next = page.getByRole("button", {name:"Next project",exact:true});
  await expect(page.locator(".orbit-caption h3")).toHaveText("Talio");
  await next.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".orbit-caption h3")).toHaveText("MW Futuretech");
  await page.waitForTimeout(500);
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".orbit-caption h3")).toHaveText("Talio");
  const beforeWheel = await page.evaluate(() => scrollY);
  await page.locator(".orbit-platform").hover();
  await page.mouse.wheel(0, 2500);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(beforeWheel + 65);
  await page.waitForTimeout(480);
  assert.ok(await page.evaluate(() => scrollY) <= beforeWheel + 145, "large wheel tick stays in Featured Works");
  const burstStart=await page.evaluate(()=>scrollY);
  await page.evaluate(async()=>{
    const target=document.querySelector(".orbit-platform");
    for(let i=0;i<14;i++){
      target.dispatchEvent(new WheelEvent("wheel",{deltaY:460,bubbles:true,cancelable:true}));
      await new Promise(resolve=>setTimeout(resolve,12));
    }
  });
  await page.waitForTimeout(600);
  const burstEnd=await page.evaluate(()=>scrollY);
  assert.ok(burstEnd-burstStart>150 && burstEnd-burstStart<=469,"momentum burst has one shared travel limit");
  await page.mouse.wheel(0,-2500);
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeLessThan(burstEnd-50);

  // Check each shared object in both scroll directions, including a jump across the page.
  const transitions = await chapters.evaluateAll(nodes => nodes.slice(0,-1).flatMap((node,i) => {
    const kind = node.dataset.handoff;
    const boundary = nodes[i+1].getBoundingClientRect().top + scrollY;
    return kind ? [{kind,y:boundary-innerHeight*.17}] : [];
  }));
  for (const {kind,y} of [...transitions,...transitions.slice().reverse()]) {
    await page.evaluate(top => scrollTo({top,behavior:"instant"}), y);
    await expect(page.locator(".orb-handoff")).toHaveAttribute("data-kind",kind);
    const bounds = await (kind === "window" ? glyph : page.locator(".orb-prop")).boundingBox();
    assert.ok(bounds && bounds.width > 0 && bounds.height > 0, kind);
    if(kind === "light"){
      await expect(page.locator("#workflow .orb-slide")).toHaveCSS("clip-path",/^circle/);
      const scout = await page.locator(".orb-scout").boundingBox();
      assert.ok(Math.abs(bounds.width - scout.width) < 1 && Math.abs(bounds.height - scout.height) < 1);
    }
  }
  await page.goto(base + "/#workflow");
  await page.getByRole("button",{name:"Frame",exact:true}).click();
  await expect(page.locator("#field-note-copy h3")).toHaveText("Choose the bet");
  await page.keyboard.press("End");
  await expect(page.locator("#field-note-copy small")).toContainText("Learn");
  await expect.poll(()=>page.locator(".orb-chart-guide").evaluate(el=>parseFloat(el.style.left))).toBeCloseTo(95,0);
  await page.goto(base + "/#case-studies");
  await page.reload();
  await expect(page.locator("#cases-title")).toBeInViewport();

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
  await expect(page.locator(".orb-graphics img[alt*='Walter']")).toBeVisible();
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
  await expect(page.locator("#graphics-title")).toBeInViewport();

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
  await expect(mobile.locator(".distortion-pointer")).toBeHidden();
  await expect(mobile.locator(".orb-marker")).toHaveCount(8);
  await expect(mobile.locator(".orb-sequence")).not.toHaveAttribute("data-motion","");
  await expect(mobile.locator(".warp-surface")).toHaveCount(0);
  await mobile.getByRole("button",{name:"Release",exact:true}).click();
  await expect(mobile.locator("#field-note-copy small")).toContainText("Release");
  const projectLink = mobile.locator("#featured .project-link").first();
  await projectLink.click();
  await expect(mobile.locator(".editorial-page")).toBeVisible();
  await mobile.locator(".back-link").first().click();
  await expect(projectLink).toBeFocused();
  const touchPage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await touchPage.goto(base+"/projects");
  await expect(touchPage.locator("#featured-title")).toBeInViewport();
  const cdp=await touchPage.context().newCDPSession(touchPage);
  const rect=await touchPage.locator(".orbit-track").boundingBox();
  const y=Math.round(rect.y+rect.height*.6);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:320,y}]});
  for(let x=300;x>=65;x-=20){
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x,y}]});
    await touchPage.waitForTimeout(20);
  }
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await expect(touchPage.locator(".orbit-caption h3")).not.toHaveText("Talio");
  assert.deepEqual(errors, []);
  console.log("Portfolio migration checks passed.");
} finally {
  await browser.close();
}
