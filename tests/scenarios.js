// Regression check for the «Σενάρια» manager: every row must offer rename, load and delete, and they must work.
// Run: node tests/scenarios.js   (needs playwright; exits 1 on failure)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
for(const vp of [{width:1400,height:900},{width:390,height:844}]){const pg=await b.newPage({viewport:vp});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>localStorage.setItem('ckt-lab-tour','1'));await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(400);
 if(await pg.isVisible('#mm')){await pg.click('#mm');await pg.waitForTimeout(250)}
 await pg.click('#scn');await pg.waitForTimeout(200);
 const rows=await pg.$$eval('#scl .scr',rs=>rs.map(r=>['data-sr','data-sl','data-sd'].map(a=>{const b=r.querySelector('button['+a+']');return!!b&&b.offsetParent!==null})));
 ok(rows.length>0,vp.width+': no scenario rows');ok(rows.every(r=>r.every(Boolean)),vp.width+': a row is missing a visible rename/load/delete button');
 await pg.fill('#scname','Δοκιμή');await pg.click('#scsave');await pg.waitForTimeout(150);
 const mine=await pg.$('#scl .scr button[data-sr^="u"]');ok(!!mine,vp.width+': saved scenario has no rename button');
 if(mine){await mine.click();await pg.fill('#scren','Δοκιμή 2');await pg.press('#scren','Enter');await pg.waitForTimeout(150);
  ok(await pg.$eval('#scl',e=>e.textContent.includes('Δοκιμή 2')),vp.width+': rename did not work');
  const d=await pg.$('#scl .scr button[data-sd^="u"]');await d.click();await pg.waitForTimeout(100);await (await pg.$('#scl .scr button[data-sd^="u"]')).click();await pg.waitForTimeout(150);
  ok(!(await pg.$eval('#scl',e=>e.textContent.includes('Δοκιμή 2'))),vp.width+': delete did not work')}
 ok(errs.length===0,vp.width+': page errors '+errs.join(' | '));await pg.close()}
await b.close();if(fail.length){console.error('FAIL\n'+fail.join('\n'));process.exit(1)}console.log('scenarios: OK')})();
