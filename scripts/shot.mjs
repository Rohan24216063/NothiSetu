import { chromium } from 'playwright';
const url=process.argv[2]||'http://localhost:3123';
const b=await chromium.launch();
const d=await b.newContext({viewport:{width:1440,height:900},recordVideo:{dir:'/tmp/vid',size:{width:1280,height:800}}});
const p=await d.newPage();await p.goto(url,{waitUntil:'networkidle'});await p.waitForTimeout(4000);
await p.screenshot({path:'screenshot-desktop.png'});
for(let y=0;y<9000;y+=300){await p.mouse.wheel(0,300);await p.waitForTimeout(250);}
await p.evaluate(()=>window.scrollTo(0,0));
await p.screenshot({path:'/tmp/full.png',fullPage:true});
const v=p.video();await d.close();await v.saveAs('demo.webm');
const m=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
const mp=await m.newPage();await mp.goto(url,{waitUntil:'networkidle'});await mp.waitForTimeout(4000);
console.log('overflow',await mp.evaluate(()=>document.documentElement.scrollWidth));
await mp.screenshot({path:'screenshot-mobile.png'});
for(let y=0;y<12000;y+=400){await mp.mouse.wheel(0,400);await mp.waitForTimeout(150);}
await mp.screenshot({path:'/tmp/mfull.png',fullPage:true});
await b.close();
