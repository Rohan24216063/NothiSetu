import { chromium } from 'playwright';
const url=process.argv[2] || 'http://localhost:3130';
const browser=await chromium.launch();
const results=[];
for(const [name,width,height] of [['desktop',1440,1000],['compare',1024,740],['mobile',390,844],['small',320,740]]){
 const page=await browser.newPage({viewport:{width,height}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto(url,{waitUntil:'networkidle'});await page.waitForTimeout(3000);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 if(name!=='small')await page.screenshot({path:name==='compare'?'hero-compare.png':`screenshot-${name}.png`});
 const before=await page.locator('.mock-tabs [aria-selected=true]').innerText();await page.waitForTimeout(4100);
 const after=await page.locator('.mock-tabs [aria-selected=true]').innerText();
 await page.getByRole('tab').nth(2).click();await page.waitForTimeout(400);
 const selected=await page.getByRole('tab').nth(2).getAttribute('aria-selected');
 await page.getByRole('button',{name:'Switch to English'}).click();await page.waitForTimeout(100);
 const english=await page.locator('h1').innerText();
 await page.locator('.ahero-bottom-actions button').click();const dialog=await page.getByRole('dialog').isVisible();await page.keyboard.press('Escape');
 results.push({name,status:response.status(),overflow,autoRotation:before!==after,tabClick:selected==='true',english:english.includes('All your documents'),dialog,errors});await page.close();
}
console.log(JSON.stringify(results,null,2));
const reduced=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});await reduced.goto(url,{waitUntil:'networkidle'});await reduced.waitForTimeout(500);console.log('reduced-motion answer:',await reduced.locator('.typed-answer').innerText());
await browser.close();
