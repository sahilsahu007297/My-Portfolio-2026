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
    const aircraft = frame.locator(".hero-aircraft img");
    await expect.poll(() => aircraft.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    const nav = await view.getByRole("navigation", { name: "Portfolio navigation" }).boundingBox();
    const heading = await frame.locator(".vista-title").boundingBox();
    const copy = await frame.locator(".vista-copy").boundingBox();
    assert.ok(heading.y + heading.height < copy.y);
    assert.ok(nav.y >= box.y && nav.y + nav.height <= heading.y);
    assert.ok(Math.abs(nav.x + nav.width / 2 - width / 2) < 1);
    assert.ok(nav.y - box.y <= 24);
  }
  await checkHero(page);
  const nav = page.getByRole("navigation", { name: "Portfolio navigation" });
  const expanded = await nav.boundingBox();
  await expect(nav.getByRole("link")).toHaveCount(8);
  await expect(nav.locator("a[download]")).toBeInViewport();
  await page.evaluate(() => scrollTo({top:220,behavior:"instant"}));
  await expect(nav.getByRole("link")).toHaveCount(2);
  await expect(nav.getByRole("link", { name: "Contact me" })).toBeInViewport();
  await expect.poll(async () => (await nav.boundingBox()).width).toBeLessThan(expanded.width / 2);
  assert.equal((await nav.boundingBox()).y, expanded.y);
  await page.evaluate(() => scrollTo({top:160,behavior:"instant"}));
  await expect(nav.getByRole("link", { name: "Work", exact: true })).toBeInViewport();
  await nav.getByRole("link", { name: "Contact me" }).click();
  await expect(page.locator("#contact")).toBeInViewport({ratio:.97});
  await nav.getByRole("link", { name: "Sahil Sahu" }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator(".vista-copy")).toBeInViewport();
  await expect(page.locator("#case-studies")).toHaveCount(0);
  await page.locator(".vista-copy a").click();
  await expect(page.getByRole("heading", { name: "Selected work", exact: true })).toBeInViewport();
  const dearScene = page.locator(".du-scene");
  await expect(dearScene.locator(".du-circle")).toHaveCSS("opacity", "0");
  await expect(dearScene.locator(".du-phone")).toHaveCSS("opacity", "0");
  const phone = dearScene.locator(".du-phone img");
  await expect.poll(() => phone.evaluate(image => {
    const box = image.getBoundingClientRect();
    return Math.abs(box.width / box.height - 780 / 1688);
  })).toBeLessThan(.002);
  await page.locator(".du-sequence").evaluate(section => {
    window.scrollBy({ top: section.getBoundingClientRect().top + innerHeight * .49, behavior: "instant" });
  });
  await expect(dearScene.locator(".du-circle")).toBeInViewport({ ratio: .99 });
  await expect(dearScene.locator(".du-phone")).toBeInViewport({ ratio: .99 });
  await expect(page.locator("#dearuniverse .universe-stats")).toContainText("1 lakh+");
  await expect(page.locator("#dearuniverse a")).toHaveAttribute("href","https://dearuniverse.co/");
  await expect(page.locator("#featured-teamio")).toHaveCount(1);
  const cards=page.locator(".workline-screen");
  await expect(cards).toHaveCount(13);
  const showcase=page.getByRole("region", { name: "Projects I’ve worked on", exact: true });
  await expect(showcase.getByRole("heading", { level: 2 })).toHaveCount(1);
  const stops=page.locator(".workline-stop");
  await stops.first().evaluate(el=>el.scrollIntoView({behavior:"instant"}));
  await expect(cards.first()).toBeInViewport({ratio:.99});
  await expect(cards.first()).toHaveAttribute("aria-label","View whole case study: DTPS");
  await expect(showcase.locator(".workline-model")).not.toHaveCount(0);
  await expect(showcase.getByRole("navigation",{name:"Jump to project"})).toHaveCount(0);
  await expect(showcase.getByRole("link",{name:"Visit DTPS project"})).toHaveAttribute("href","https://dtps.tech/");
  await cards.first().press("ArrowRight");
  await expect(cards.nth(1)).toBeFocused();
  await expect(cards.nth(1).locator("..")).toHaveAttribute("data-active","true");
  await expect(cards.nth(1).locator("..").locator(".workline-note")).toContainText("A furniture store");

  await expect(page).toHaveURL(/#featured$/);
  for(const index of [0,1,2,3,4,3,4]){
    await stops.nth(index).evaluate(el=>el.scrollIntoView({behavior:"instant"}));
    await expect(cards.nth(index).locator("..")).toHaveAttribute("data-active","true");
    await expect(cards.nth(index)).toBeInViewport();
    await expect.poll(()=>cards.nth(index).locator("img").evaluate(async img=>{img.loading="eager";await img.decode();return img.naturalWidth})).toBeGreaterThan(0);

  }
  await stops.last().evaluate(el=>el.scrollIntoView({behavior:"instant"}));
  await expect(cards.last().locator("..")).toHaveAttribute("data-active","true");
  await cards.last().click();
  await expect(page.locator(".feature h1")).toBeVisible();
  await page.locator(".feature nav a").first().click();
  await expect(cards.last()).toBeInViewport();
  await stops.nth(1).evaluate(el=>el.scrollIntoView({behavior:"instant"}));
  await expect(cards.nth(1).locator("..")).toHaveAttribute("data-active","true");
  await page.evaluate(() => {
    window.__routeFrames = [];
    function sample() {
      window.__routeFrames.push({ path: location.pathname, scrollY });
      if (window.__routeFrames.length < 240) requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await cards.nth(1).click();
  await expect(page.locator(".feature .reader-text h2").first()).toBeVisible();
  await expect(page).toHaveURL(/\/projects\/aangan-studio$/);
  await page.waitForTimeout(50);
  const staleScrollFrames = await page.evaluate(() =>
    window.__routeFrames.filter(frame => frame.path === "/projects/aangan-studio" && frame.scrollY !== 0)
  );
  assert.deepEqual(staleScrollFrames, []);
  await expect(page.locator(".vista")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator(".reader-contents")).toHaveCount(0);
  const projectStudy = page.locator(".feature .reader-text");
  await expect(projectStudy).toHaveCSS("text-align", "left");
  await expect(projectStudy).toHaveCSS("max-width", "850px");
  await expect(projectStudy.locator("h2").first()).toHaveCSS("color", "rgb(161, 119, 87)");
  await expect(projectStudy.locator("h3").first()).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileStudy = await projectStudy.boundingBox();
  assert.ok(mobileStudy.x >= 0 && mobileStudy.x + mobileStudy.width <= 390);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + "/#workflow");
  await expect(page.locator(".process-title")).toHaveAccessibleName("How I design.");
  const workflow = page.locator("#workflow");
  await expect(workflow.getByRole("heading", { name: "Observe" })).toBeInViewport();
  const camera = workflow.locator(".workflow-render");
  await expect(camera).toHaveAttribute("style", /scale[(]0[.]50*[)]/);
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 2);
  const seekWorkflow = chapter => workflow.evaluate((el, progress) => {
    const distance = el.offsetHeight - el.firstElementChild.offsetHeight;
    window.scrollTo({ top: scrollY + el.getBoundingClientRect().top + distance * progress / 6, behavior: "instant" });
  }, chapter);
  await seekWorkflow(1.32);
  await expect(workflow.getByRole("heading", { name: "Frame" })).toBeInViewport();
  await expect(camera).toHaveAttribute("style", /rotate[(]2(?:[.]0+)?deg[)]/);
  await seekWorkflow(3.18);
  await expect(workflow.getByRole("heading", { name: "Prototype" })).toBeVisible();
  await expect(camera).toHaveAttribute("style", /rotate[(]-/);
  await seekWorkflow(3.47);
  await expect(camera).toHaveAttribute("style", /rotate[(]1[.]80*deg[)]/);
  await seekWorkflow(5.76);
  await expect(workflow.getByRole("heading", { name: "Release" })).toBeVisible();
  await expect(workflow.locator('[data-part=cutaway]')).toBeVisible();
  await seekWorkflow(.29);
  await expect(workflow.getByRole("heading", { name: "Observe" })).toBeVisible();
  await page.goto(base + "/#services");
  const services = page.locator(".ascent");
  await expect(services.getByRole("heading", { name: "My design skills." })).toBeInViewport();
  const fly = fraction => services.evaluate((el,p)=>scrollBy({top:el.getBoundingClientRect().top+p*(el.offsetHeight-innerHeight),behavior:"instant"}),fraction);
  await fly(.3);
  await expect(services.locator(".globe")).toBeInViewport();
  await fly(.95);
  await expect(services.locator(".jet")).toHaveCount(12);
  await expect(services.locator(".globe")).toBeInViewport();
  await expect(services.getByText("Project management")).toHaveCSS("opacity","1");
  await expect(services.locator(".skill-label").last()).toHaveCSS("opacity","1");
  await expect(page.locator(".ascent + .takeoff")).not.toBeInViewport();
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
    await expect(page.locator(".reader-contents")).toHaveCount(0);
    await expect.poll(()=>page.locator(".reader-project-screen img").evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  }
  const studyUrls=studies.map(study=>base+"/case-studies/"+study.id);
  for (const url of studyUrls) {
    await page.goto(url);
    await expect(page.locator(".reader-text h2").first()).toBeVisible();
    await expect(page.locator(".reader-contents")).toHaveCount(0);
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
  const disclosure = mobile.getByRole("button", { name: "Menu", exact: true });
  await disclosure.click();
  await expect(disclosure).toHaveAttribute("aria-expanded", "true");
  await mobile.keyboard.press("Escape");
  await expect(disclosure).toBeFocused();
  await expect(disclosure).toHaveAttribute("aria-expanded", "false");
  await disclosure.click();
  await mobile.locator("#hero-nav-menu").getByRole("link", { name: "Process" }).click();
  const mobileWorkflow = mobile.locator("#workflow");
  await mobileWorkflow.getByRole("button", { name: "Release" }).click();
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
  await mobile.locator(".workline-screen[href='/projects/talio']").click();
  await expect(mobile.locator(".feature h1")).toHaveText("Keeping team decisions close to the work.");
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
