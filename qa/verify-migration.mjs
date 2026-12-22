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
  await expect(page).toHaveTitle(/Product Design, UX Research & Strategy/);
  await expect(page.locator(".folio > canvas")).toBeVisible();
  await expect(page.locator(".folio > canvas")).toHaveCount(0,{timeout:6500});
  await page.goto(base + "/#top");
  await page.reload();
  await expect(page.locator(".folio > canvas")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".folio > canvas")).toHaveCount(0);
  async function checkHero(view) {
    const frame = view.locator(".vista");
    const {width, height} = view.viewportSize();
    const box=await frame.boundingBox();
    const gutter=10;
    for(const inset of [box.x,box.y,width-box.x-box.width])assert.ok(Math.abs(inset-gutter)<.1);
    assert.ok(Math.abs(box.y+box.height+gutter-height)<.1);
    await expect(frame.locator(".skyline img")).toHaveCSS("object-fit","cover");
    await expect(frame.locator(".toggle")).toHaveAttribute("aria-expanded","false");
    const nav = await frame.locator(".mast > .mast-row").boundingBox();
    const heading = await frame.locator("h1").boundingBox();
    const copy = await frame.locator(".vista-copy").boundingBox();
    assert.ok(heading.y + heading.height < copy.y);
    assert.ok(copy.y + copy.height < nav.y);
    assert.ok(Math.abs(nav.x + nav.width / 2 - width / 2) < 1);
    assert.ok(height - nav.y - nav.height <= 32);
  }
  await checkHero(page);
  await page.locator(".toggle").click();
  const menu = page.getByRole("dialog", { name: "Portfolio menu" });
  await expect(menu).toBeVisible();
  assert.deepEqual(await menu.boundingBox(), { x: 0, y: 0, ...page.viewportSize() });
  await expect(menu.getByRole("link")).toHaveCount(7);
  await expect(menu.locator("a[download]")).toBeInViewport();
  await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();
  const workPreview = menu.getByRole("link", { name: "Work", exact: true });
  await workPreview.hover();
  await expect(workPreview.locator(".menu-preview")).toHaveCSS("clip-path", "inset(0px)");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.locator(".toggle")).toHaveAttribute("aria-expanded","false");
  await expect(page.locator(".toggle")).toBeFocused();
  await expect(page.locator(".vista-copy")).toBeInViewport();
  await expect(page.locator("#case-studies")).toHaveCount(0);
  await page.locator(".vista-copy a").click();
  await expect(page.locator("#work-statement h3")).toBeInViewport();
  const phone = page.locator(".du-scene figure[data-ready] img");
  await expect.poll(() => phone.evaluate(image => {
    const box = image.getBoundingClientRect();
    return Math.abs(box.width / box.height - 780 / 1688);
  })).toBeLessThan(.002);
  await expect(page.locator("#dearuniverse .universe-stats")).toContainText("1 lakh+");
  await expect(page.locator("#dearuniverse a")).toHaveAttribute("href","https://dearuniverse.co/");
  await expect(page.locator("#featured-teamio")).toHaveCount(1);
  const cards=page.locator(".orbit-card:not([aria-hidden=true])");
  await expect(cards).toHaveCount(13);
  const showcase=page.getByRole("region", { name: "More projects I’ve worked on" });
  await expect(showcase.getByRole("heading", { level: 2 })).toHaveCount(1);
  const stops=page.locator(".stack-stop");
  await stops.first().evaluate(el=>el.scrollIntoView({behavior:"instant"}));
  await expect(cards.first()).toHaveCSS("opacity","1");
  await expect(cards.first()).toBeInViewport({ratio:.99});
  await expect.poll(async()=>{const box=await cards.first().boundingBox();return Math.abs(box.y+box.height/2-page.viewportSize().height/2)}).toBeLessThan(1);
  await expect(cards.first()).toHaveAttribute("aria-label","DTPS");
  await expect(showcase.locator(".orbit-nav")).toHaveCount(0);
  await cards.first().press("ArrowRight");
  await expect(cards.nth(1)).toHaveAttribute("aria-current","true");
  await expect(showcase.locator(".orbit-description")).toContainText("A furniture store");

  await expect(page).toHaveURL(/#featured$/);
  for(const index of [0,1,2,3,4,3,4]){
    await stops.nth(index).evaluate(el=>el.scrollIntoView({behavior:"instant"}));
    await expect(cards.nth(index)).toHaveAttribute("aria-current","true");
    await expect(cards.nth(index)).toBeInViewport();
    await expect.poll(()=>cards.nth(index).locator("img").evaluate(async img=>{img.loading="eager";await img.decode();return img.naturalWidth})).toBeGreaterThan(0);

  }
  await stops.last().evaluate(el=>el.scrollIntoView({behavior:"instant"}));
  await expect(cards.last()).toHaveAttribute("aria-current","true");
  await cards.last().click();
  const peek=page.locator(".project-peek");
  await expect(peek.getByRole("heading")).toHaveText("Algae Tree");
  await peek.getByRole("button",{name:/Back/}).click();
  await expect(peek).toBeHidden();
  await cards.last().click();
  await peek.getByRole("link",{name:/See more/}).click();
  await expect(page.locator(".feature h1")).toBeVisible();
  await page.locator(".feature nav a").first().click();
  await expect(cards.last()).toBeInViewport();
  await page.goto(base + "/#workflow");
  await expect(page.locator("#run")).toHaveCount(0);
  const workflow = page.locator("#workflow");
  await expect(workflow.locator("#track")).toHaveCount(0);
  await expect.poll(() => workflow.evaluate(el => el.style.getPropertyValue("--factory-dark"))).toBe("0");
  await expect(workflow.getByRole("heading", { name: "Observe" })).toBeInViewport();
  await page.mouse.wheel(0, await workflow.evaluate(el => (el.offsetHeight - innerHeight) * .19));
  await expect(workflow.getByRole("heading", { name: "Frame" })).toBeVisible();
  const seekRelease = progress => workflow.evaluate((el, fraction) => {
    const release = (12.5 + 4 * fraction) / 16.5;
    window.scrollTo({ top: scrollY + el.getBoundingClientRect().top + (el.offsetHeight - innerHeight) * release, behavior: "instant" });
  }, progress);
  await seekRelease(.68);
  await expect(workflow.locator(".factory-jet")).toBeVisible();
  await expect.poll(() => workflow.locator(".jet-smoke-puff").evaluateAll(puffs =>
    Math.max(...puffs.map(puff => Number(puff.style.opacity)))
  )).toBeGreaterThan(.25);
  await seekRelease(.99);
  await expect(workflow.locator(".factory-jet")).toBeHidden();
  await expect.poll(() => workflow.locator("svg > g").first().evaluate(world =>
    Number(getComputedStyle(world).opacity)
  )).toBe(0);
  await page.goto(base + "/#services");
  const services = page.locator(".ascent");
  await expect(services.getByRole("heading", { name: "Design has many flight paths." })).toBeInViewport();
  const fly = fraction => services.evaluate((el,p)=>scrollBy({top:el.getBoundingClientRect().top+p*(el.offsetHeight-innerHeight),behavior:"instant"}),fraction);
  await fly(.3);
  await expect(services.locator(".globe")).toBeInViewport();
  await fly(.95);
  await expect(services.locator(".jet")).toHaveCount(12);
  await expect(services.locator(".globe")).toBeInViewport();
  await expect(services.getByText("Project management")).toHaveCSS("opacity","1");
  await page.goto(base + "/#contact");
  const footer = page.locator("#contact");
  await expect(footer.locator(":scope > .footer-card .footer-name")).toHaveText("Sahil Sahu");
  await expect(footer.locator(":scope > .footer-card a[download]")).toBeInViewport();
  await expect(footer).toBeInViewport({ ratio: .97 });
  await expect(footer.getByRole("heading",{name:/make it happen/})).toBeInViewport();
  await footer.getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL(/#services$/);
  await expect(services.getByRole("heading", { level: 2 })).toBeInViewport();

  const studies=JSON.parse(await (await import("node:fs/promises")).readFile(new URL("../src/data/caseStudies.json",import.meta.url),"utf8"));
  const newStudies=JSON.parse(await (await import("node:fs/promises")).readFile(new URL("../src/data/featuredStudies.json",import.meta.url),"utf8"));
  for(const study of newStudies){
    await page.goto(base+"/case-studies/"+study.id);
    await expect(page.locator(".reader-cover h1")).toHaveText(study.title);
    await expect(page.locator(".reader-text h2").first()).toBeVisible();
    await expect.poll(()=>page.locator(".reader-project-screen img").evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  }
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
  await expect(page.locator(".exhibit h2")).toHaveText("My graphic side.");
  await expect(page.locator(".arc figure:nth-child(3)")).toBeVisible();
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
  await expect(mobile.locator(".folio > canvas")).toHaveCount(0);
  await mobile.locator(".toggle").click();
  await mobile.getByRole("dialog", { name: "Portfolio menu" }).getByRole("link", { name: "Process" }).click();
  const mobileWorkflow = mobile.locator("#workflow");
  await mobileWorkflow.evaluate(el => window.scrollBy(0, el.offsetHeight - innerHeight));
  const release = mobileWorkflow.getByRole("heading", { name: "Release" });
  await expect(release).toBeInViewport();
  await expect(release.locator("+ p")).toBeInViewport({ ratio: 1 });
  await mobile.goto(base + "/sections/contact");
  await expect(mobile).toHaveURL(/\/#contact$/);
  await expect(mobile.locator("#contact")).toBeInViewport({ ratio: .97 });
  await mobile.goto(base + "/#services");
  const mobileServices = mobile.locator(".ascent");
  await expect(mobileServices.getByRole("heading", { level: 2 })).toBeInViewport();
  await expect(mobileServices.getByText("Feature prioritization", { exact: true })).toBeVisible();
  await mobile.goto(base + "/#featured-talio");
  await mobile.locator(".orbit-card:not([aria-hidden=true])[href='/projects/talio']").click();
  await mobile.locator(".project-peek a").click();
  await expect(mobile.locator(".feature")).toBeVisible();
  const touchPage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await touchPage.goto(base+"/projects");
  await expect(touchPage.locator("#work-statement h3")).toBeInViewport();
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
