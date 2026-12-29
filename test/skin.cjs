// v401 · Skincare: `bash mk.sh && node test/skin.cjs`
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
const SEED=JSON.parse(fs.readFileSync(process.env.SKIN_SEED||path.join(__dirname,'skin-seed.json'),'utf8'));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i).slice(0,500)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(600);};const view=()=>ev(()=>document.querySelector('#view').innerText);
  const closeAll=async()=>{for(let i=0;i<3;i++){await ev(()=>document.querySelectorAll('.sheet.on').forEach(s=>{const c=[...s.querySelectorAll('button')].find(b=>/^(Close|Cancel|Done)$/.test(b.textContent.trim()));c&&c.click();}));await p.waitForTimeout(350);}};
  /* empty state */
  await go('tool',{hub:'Health',tool:'skin'});{const v0=await view();ok('Empty Skincare page offers a starter',/Build your routine/.test(v0),v0.slice(0,300));}
  /* seed the real shelf */
  await ev(S=>{const L=window.__lifeos,c={id:'cfg-Health-skin',kind:'entry',hub:'Health',tool:'skin',f:Object.assign({t:'cfg'},JSON.parse(JSON.stringify(S)))};window.__learning.put(c);L.App.refresh();},SEED);await p.waitForTimeout(500);
  const H=await ev(()=>window.__lifeos.get.all('habit').filter(h=>h.link&&h.link.skin).map(h=>({t:h.title,k:h.link.skin,n:h.goalN,track:h.track,tod:h.tod})));
  ok('AM and PM habits are made once',H.length===2&&H.some(h=>h.k==='am'&&h.track==='count')&&H.some(h=>h.k==='pm'),H);
  await ev(()=>window.__lifeos.App.refresh());await p.waitForTimeout(300);ok('No duplicate habits on refresh',await ev(()=>window.__lifeos.get.all('habit').filter(h=>h.link&&h.link.skin).length)===2);
  await go('tool',{hub:'Health',tool:'skin'});let v=await view();
  ok('Routine tab shows both routines and the Rx rule',/Morning/.test(v)&&/Evening/.test(v)&&/Prescription gel A in the morning/.test(v)&&/LRP Toleriane Cleanser/.test(v),v.slice(0,400));
  /* ticking */
  const pr=await ev(()=>{const K=window.__skin;K.skTick('am','am1',true);K.skTick('am','am3',true);const h=window.__lifeos.get.all('habit').find(h=>h.link&&h.link.skin==='am');return{p:K.skProg('am'),log:h.logs[window.__learning.todayK()]};});
  ok('Ticking steps fills the habit',pr.p.d===2&&pr.log===2,pr);
  await ev(()=>{const K=window.__skin,f=K.skF();f.shave[window.__learning.todayK()]=false;});
  ok('No shave hides the toner',await ev(()=>window.__skin.skSteps('am').length)===4);
  const dn=await ev(()=>{const K=window.__skin;K.skTick('am','am4',true);K.skTick('am','am5',true);const h=window.__lifeos.get.all('habit').find(h=>h.link&&h.link.skin==='am');return{log:h.logs[window.__learning.todayK()],g:h.goalN};});
  ok('All steps done marks the habit done',dn.log===true&&dn.g===4,dn);
  /* Today: tapping the habit opens the checklist */
  await go('today');const opened=await ev(()=>{const b=[...document.querySelectorAll('.fhab, .trow')].find(n=>/PM skincare/.test(n.textContent));if(!b)return 'no card';(b.matches('.fhab')?b:b.querySelector('.t')).click();return 'clicked';});
  await p.waitForTimeout(500);const sh=await ev(()=>{const s=document.querySelector('.sheet.on');return s?s.innerText:'';});
  ok('Tapping PM skincare on Today opens its checklist',opened==='clicked'&&/PM skincare/.test(sh)&&/Hydro Boost/.test(sh),{opened,sh:sh.slice(0,200)});
  ok('Tapping did not count a step by itself',await ev(()=>window.__skin.skProg('pm').d)===0);
  await closeAll();
  /* v414 · favorites */
  await go('tool',{hub:'Health',tool:'skin'});await ev(()=>{window.__lifeos.App.state.t_skTab='shelf';window.__lifeos.App.refresh();});await p.waitForTimeout(500);
  ok('No Favorites filter until something is starred',!/Favorites/.test(await view()));const star=n=>p.locator(`.skstar[aria-label*="${n}"]`).first();
  await star('Hydro Boost').click();await p.waitForTimeout(500);ok('Starring marks a favorite without opening the menu',await star('Hydro Boost').getAttribute('aria-pressed')==='true'&&await p.locator('.menu.on').count()===0&&/Favorites 1/.test(await view())&&await ev(()=>Object.values(window.__skin.skF().prods).filter(x=>x.fav).length)===1);
  await p.screenshot({path:'/tmp/v414.png'});await p.locator('.skchips button',{hasText:'Favorites'}).click();await p.waitForTimeout(400);ok('Favorites shows just those',await p.locator('.skcard').count()===1);
  await star('Hydro Boost').click();await p.waitForTimeout(500);ok('Unstarring the last one returns to All',!/Favorites/.test(await view())&&await p.locator('.skcard').count()>5);
  ok('Star is a 44 px circle target clear of the rank',await ev(()=>{const w=document.querySelector('.skcardw'),a=w.querySelector('.skstar').getBoundingClientRect(),r=w.querySelector('.skrank').getBoundingClientRect();return a.width===44&&a.height===44&&a.left>=r.right;}));
  /* shelf */
  await go('tool',{hub:'Health',tool:'skin'});await ev(()=>{window.__lifeos.App.state.t_skTab='shelf';window.__lifeos.App.refresh();});await p.waitForTimeout(400);v=await view();
  ok('Shelf lists the steps and products',/Face cleanser/.test(v)&&/CeraVe Cream-to-Foam/.test(v)&&/Masks and extras/.test(v),v.slice(0,300));
  ok('Product cards show photos',await ev(()=>document.querySelectorAll('.skcard img').length)>=14);
  /* restock */
  await ev(()=>{window.__lifeos.App.state.t_skTab='restock';window.__lifeos.App.refresh();});await p.waitForTimeout(400);v=await view();
  ok('Restock shows to-buy items and prescriptions',/Dove Sensitive Bar/.test(v)&&/Prescriptions/.test(v),v.slice(0,300));
  await ev(()=>window.__skin.skToList('Dove Sensitive Bar'));ok('Add to list puts it on Shopping',await ev(()=>{const l=window.__lifeos.get.all('list').find(x=>x.title==='Shopping');return !!(l&&l.items.some(i=>i.t==='Dove Sensitive Bar'));}));
  /* Health page tile */
  await go('area',{hub:'Health'});ok('Health area lists Skincare',/Skincare/.test(await view()));
  ok('No page errors',!errs.length,errs);
  console.log(fails?`${fails} failed`:'all passed');await b.close();process.exit(fails?1:0);})();
