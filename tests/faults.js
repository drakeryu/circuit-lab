const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await pg.waitForTimeout(300);
const res0=await pg.evaluate(()=>{const c=window.__ckt;const out=[];
 const sim=(T,mod)=>{c.loadEx(17);const E=c.els,f=t=>E.filter(e=>e.t===t);const o={km:f('km')[0],ka:f('ka')[0],th:f('th3')[0],thc:f('thc')[0],m:f('ka3')[0],mcb:f('mcb').find(x=>x.p.n==='Ελέγχου'),mcbS:f('mcb').find(x=>x.p.n==='Σήμανσης'),mcb3:f('mcb3')[0],L:f('pil')};
  o.thc.p.T=T;if(mod)mod(o,c);c.rebuild();for(let i=0;i<4000;i++)c.step(1e-3);
  const lamp=n=>{const l=o.L.find(l=>(l.p.n||l.p.c)===n);return (l.s.pf||0)>.4};
  return {KA:+!!o.ka.s.on,KM:+!!o.km.s.on,run:Math.abs(o.m.s.w||0)>1&&!o.m.s.hum,hum:!!o.m.s.hum,tr:!!o.th.s.tr,G:lamp('πράσινο'),Y:lamp('κίτρινο'),R:lamp('Βλάβη'),W:lamp('Τάση σήμανσης')}};
 const W=JSON.parse(JSON.stringify(c.EX[17].w));
 const cases=[['KA: πηνίο δεν οπλίζει',o=>o.ka.p.fail=1],['KM: πηνίο δεν οπλίζει',o=>o.km.p.fail=1],['Θερμικό πέφτει',o=>{o.th.p.on=0;o.th.s.tr=1}],
  ['Τριπολικός αυτόματος κατεβασμένος',o=>o.mcb3.p.on=0],['Αυτόματος ελέγχου κατεβασμένος',o=>o.mcb.p.on=0],['Αυτόματος σήμανσης κατεβασμένος',o=>o.mcbS.p.on=0],['KA και KM χαλασμένα μαζί',o=>{o.ka.p.fail=1;o.km.p.fail=1}],['Θερμικό ρυθμισμένο πολύ χαμηλά (Ir 3 A)',o=>o.th.p.A=3],['Κινητήρας υπερφορτωμένος (τραβά σαν 9 kW)',o=>o.m.p.P=9000],['Θερμοστάτης χωρίς φάση (κομμένο C)',null,[[31,-10]]],['Καμένη πράσινη λυχνία',o=>o.L.find(l=>l.p.c==='πράσινο').fx='open'],['Καμένη κίτρινη λυχνία',o=>o.L.find(l=>l.p.c==='κίτρινο').fx='open'],['Καμένη κόκκινη λυχνία',o=>o.L.find(l=>l.p.n==='Βλάβη').fx='open'],['Καμένη λευκή λυχνία (τάση σήμανσης)',o=>o.L.find(l=>l.p.n==='Τάση σήμανσης').fx='open']];
 W.forEach((w,i)=>{cases.push(['Κομμένο καλώδιο #'+i+' '+w[0]+' '+JSON.stringify(w[1]),null,null,i])});
 for(const[nm,mod,_,wi]of cases){const r={};for(const[k,T]of[['κλήση',22],['αναμονή',26]]){
   r[k]=sim(T,(o,cc)=>{if(mod)mod(o);if(wi!=null){const p=W[wi][1];const ws=cc.wires;for(let s=1;s<p.length;s++){const a=p[s-1],bb=p[s];const j=ws.findIndex(x=>x.a[0]===a[0]&&x.a[1]===a[1]&&x.b[0]===bb[0]&&x.b[1]===bb[1]);if(j>=0)ws.splice(j,1)}}
    if(nm.startsWith('Θερμοστάτης')){const j=cc.wires.findIndex(x=>x.a[0]===31&&x.a[1]===-10&&x.b[0]===31&&x.b[1]===-16);cc.wires.splice(j,1)}})}
  out.push([nm,r])}
 const lt=[];for(const[k,T]of[['κλήση',22],['αναμονή',26]])for(const b of[null,'πράσινο','κίτρινο','Βλάβη']){
  const r=sim(T,o=>{if(b)o.L.find(l=>(l.p.n||l.p.c)===b||l.p.c===b&&!l.p.n).fx='open';o.lt=c.els.find(e=>e.t==='blt')});
  const B=c.els.find(e=>e.t==='blt');B.s.on=1;for(let i=0;i<1500;i++)c.step(1e-3);const L=c.els.filter(e=>e.t==='pil'),on=n=>(L.find(l=>(l.p.n||l.p.c)===n).s.pf||0)>.4;
  const p={G:on('πράσινο'),Y:on('κίτρινο'),R:on('Βλάβη'),W:on('Τάση σήμανσης'),KA:+!!c.els.find(e=>e.t==='ka').s.on,KM:+!!c.els.find(e=>e.t==='km').s.on};B.s.on=0;for(let i=0;i<1500;i++)c.step(1e-3);
  const q={G:on('πράσινο'),Y:on('κίτρινο'),R:on('Βλάβη'),W:on('Τάση σήμανσης'),KA:+!!c.els.find(e=>e.t==='ka').s.on,KM:+!!c.els.find(e=>e.t==='km').s.on};lt.push({k,b,before:r,press:p,after:q})}
 return {out,lt}});const LT=res0.lt,res=res0.out;
const ok=(s,T)=>s.W&&(T==='κλήση'?(s.KM&&s.run&&s.G&&!s.Y&&!s.R):(s.KA&&!s.KM&&s.Y&&!s.G&&!s.R));
const fmt=s=>`KA${s.KA} KM${s.KM} ${s.run?'τρέχει':s.hum?'βουίζει':'σταματ.'}${s.tr?' θερμ.έπεσε':''} ${s.G?'Π':'-'}${s.Y?'Κ':'-'}${s.R?'R':'-'}${s.W?'W':'-'}`;
if(process.env.OUT)require('fs').writeFileSync(process.env.OUT,JSON.stringify({res,lt:LT}));for(const x of LT)console.log('ΔΟΚΙΜΗ ΛΥΧΝΙΩΝ',x.k,x.b||'όλες καλές','πατημένο:',JSON.stringify(x.press),'μετά:',JSON.stringify(x.after),'πριν:',fmt(x.before));let bad=0;for(const[nm,r]of res){let line=nm.padEnd(60);for(const k of['κλήση','αναμονή']){const s=r[k];const normal=ok(s,k);const verdict=normal?'κανονικό':s.R?'ΚΟΚΚΙΝΟ ✓':!s.W?'ΣΒΗΣΤΟ ΛΕΥΚΟ ✓':!s.G&&!s.Y?'ΚΑΜΙΑ ΛΥΧΝΙΑ ΚΑΤΑΣΤΑΣΗΣ ✓':'✗ αθέατη';if(!normal&&!s.R&&s.W&&(s.G||s.Y))bad++;line+=` | ${k}: ${fmt(s)} → ${verdict}`}console.log(line)}
console.log('bad',bad,'errs',errs);await b.close()})();
