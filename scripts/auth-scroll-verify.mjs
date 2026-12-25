import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const base=process.env.TEST_URL||'http://127.0.0.1:3144';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const report={base,desktop:[],mobile:[],errors:[]};
const page=await browser.newPage({viewport:{width:1440,height:720},reducedMotion:'reduce'});
page.on('pageerror',e=>report.errors.push(e.message));
for(const route of ['register','login']){
 const res=await page.goto(`${base}/${route}`);assert.equal(res.status(),200);
 if(route==='register'){
  await page.locator('#identity').fill('20001234567890123');
  await page.locator('button[type=submit]').click();
  await page.locator('#mobile').fill('01712345678');
  await page.locator('button[type=submit]').click();
  await page.getByTestId('demo-otp').waitFor();
 }
 await page.waitForTimeout(350);
 const panel=page.locator('.ns-auth-story'); const form=page.locator('.ns-auth-form-side');
 await form.evaluate(el=>el.scrollTop=0);
 const before=await panel.boundingBox();
 const headingBefore=await panel.locator('h1').boundingBox();
 await page.screenshot({path:`shot-${route}.png`});
 const dimensions=await form.evaluate(el=>({client:el.clientHeight,scroll:el.scrollHeight}));
 assert.ok(dimensions.scroll>dimensions.client,`${route} should overflow at 720px tall`);
 await form.hover();await page.mouse.wheel(0,500);await page.waitForTimeout(300);
 const scroll=await form.evaluate(el=>el.scrollTop);assert.ok(scroll>0);
 const after=await panel.boundingBox(); const headingAfter=await panel.locator('h1').boundingBox();
 assert.deepEqual(after,before);assert.deepEqual(headingAfter,headingBefore);
 assert.equal(await page.evaluate(()=>window.scrollY),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await form.evaluate(el=>el.scrollTop=el.scrollHeight);
 assert.equal(await page.locator('.ns-form-switch').isVisible(),true);
 if(route==='register')await page.screenshot({path:'shot-register-scrolled.png'});
 report.desktop.push({route,viewport:'1440x720',before,after,formScrollTop:scroll,dimensions,pageScrollY:0});
 // Taller desktop: no clipped story content; independent form region remains available.
 await page.setViewportSize({width:1440,height:1050});
 const left=await panel.boundingBox(), chips=await panel.locator('.ns-story-chips').boundingBox();
 assert.ok(chips.y+chips.height<=left.y+left.height+1);
 await page.setViewportSize({width:1440,height:720});
}
for(const width of [390,768,1023]){
 await page.setViewportSize({width,height:844});
 for(const route of ['register','login']){
  await page.goto(`${base}/${route}`);await page.locator('.ns-auth-card').waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  const formOverflow=await page.locator('.ns-auth-form-side').evaluate(el=>getComputedStyle(el).overflowY);
  assert.notEqual(formOverflow,'auto');
  await page.mouse.move(100,400);await page.mouse.wheel(0,600);await page.waitForTimeout(150);
  assert.ok(await page.evaluate(()=>window.scrollY)>0,`${width}px ${route} should naturally scroll`);
  report.mobile.push({route,width,normalPageScroll:true,noHorizontalOverflow:true});
 }
}
await browser.close();await writeFile('auth-scroll-verification.json',JSON.stringify(report,null,2));assert.equal(report.errors.length,0);console.log(JSON.stringify(report,null,2));
