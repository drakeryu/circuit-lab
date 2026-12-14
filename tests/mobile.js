// Phone check: menu, bottom bar, parts sheet, tap-to-place, pinch zoom, properties sheet, English, desktop untouched.
// Run: node tests/mobile.js   (needs playwright; exits 1 on failure)
const {chromium,devices}=require('playwright');const path=require('path');const url='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{const b=await chromium.launch();const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
for(const [nm,dev] of [['portrait',devices['iPhone 13']],['landscape',devices['iPhone 13 landscape']]]){
 const c=await b.newContext({...dev});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('ckt-lab-tour','1'));await p.goto(url);await p.waitForTimeout(800);
 ok(await p.evaluate(()=>document.body.classList.contains('mobi')),nm+': phone layout not active');
 ok(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),nm+': page scrolls');
 await p.tap('#mm');await p.waitForTimeout(250);ok(await p.isVisible('#prn'),nm+': menu does not show Print');await p.tap('#mm');
 await p.tap('#mnav [data-m=pal]');await p.waitForTimeout(300);await p.tap('#pal .tile[data-p="0.0"]');await p.waitForTimeout(300);
 ok(!(await p.evaluate(()=>document.body.classList.contains('mPal'))),nm+': parts sheet did not close');
 const n0=await p.evaluate(()=>__ckt.els.length);const box=await p.locator('#cv').boundingBox();
 await p.touchscreen.tap(box.x+box.width*.3,box.y+box.height*.3);await p.waitForTimeout(250);
 ok(await p.evaluate(()=>__ckt.els.length)===n0+1,nm+': tap did not place the part');
 ok(await p.isVisible('#qa [data-q=rot]'),nm+': quick actions not shown');
 await p.tap('#qa [data-q=side]');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.body.classList.contains('mSide')),nm+': properties sheet not open');
 await p.tap('#mnav [data-m=side]');await p.waitForTimeout(300);
 const cdp=await c.newCDPSession(p),z0=await p.evaluate(()=>__ckt.view.z),cx=box.x+box.width/2,cy=box.y+box.height/2;
 const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({x:q[0],y:q[1],id:i}))});
 await T('touchStart',[[cx-40,cy],[cx+40,cy]]);for(let k=1;k<=5;k++){await T('touchMove',[[cx-40-k*12,cy],[cx+40+k*12,cy]]);await p.waitForTimeout(20)}await T('touchEnd',[]);await p.waitForTimeout(150);
 const z1=await p.evaluate(()=>__ckt.view.z);ok(z1>z0*1.5,nm+': pinch did not zoom ('+z0+' → '+z1+')');
 ok(await p.evaluate(()=>__ckt.els.length)===n0+1,nm+': pinch changed the circuit');
 ok(!errs.length,nm+': page errors '+errs.join(' | '));await c.close()}
const p=await b.newPage({viewport:{width:1366,height:800}});await p.goto(url);await p.waitForTimeout(500);
ok(!(await p.evaluate(()=>document.body.classList.contains('mobi'))),'desktop: phone layout active');ok(await p.isVisible('#prn')&&!(await p.isVisible('#mnav')),'desktop: toolbar changed');
await b.close();if(fail.length){console.log('FAIL\n'+fail.join('\n'));process.exit(1)}console.log('mobile: OK')})();
