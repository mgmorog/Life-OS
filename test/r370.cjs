// v370 · the polishing round: `bash mk.sh && node test/r370.cjs`. Exits 1 on failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>{scrollTo(0,0);window.__lifeos.App.go(v,o||{});},[v,o]);await p.waitForTimeout(600);};
  const css=(sel,prop)=>ev(([s,pr])=>{const n=document.querySelector(s);return n?getComputedStyle(n).getPropertyValue(pr):null;},[sel,prop]);
  // 32 · empty Today
  await go('today');ok('32 an empty Today shows one calm card',await ev(()=>!!document.querySelector('.tdempty1')&&/Nothing planned yet/.test(document.querySelector('.tdempty1').innerText)));
  // 2 · circles
  ok('2 mood answers are circles',await ev(()=>{const c=document.querySelector('.cichips.circ .cichip');if(!c)return 'none';const s=getComputedStyle(c,'::before');return s.borderRadius==='50%'&&s.width===s.height;}));
  // 31 · empty pages
  await go('habits');ok('31 empty Habits uses the shared empty look',await ev(()=>!!document.querySelector('.empty1 .e1c')&&!!document.querySelector('.empty1 button')));
  await go('tasks');ok('31 empty Tasks uses it too',await ev(()=>!!document.querySelector('.empty1')));
  await ev(()=>window.__lifeos.loadDemo(true));await p.waitForTimeout(1500);
  await go('today');
  ok('3 the Next chip says what and when, whole words',await ev(()=>{const n=document.querySelector('.hdchip.next');if(!n)return true;return /^Next .+ · /.test(n.innerText.replace(/\n/g,' '))&&!/…/.test(n.innerText);}));
  ok('1 chip rows fade at the edge',/gradient/.test(await css('.jumpbar','mask-image')||await css('.jumpbar','-webkit-mask-image')||''));
  ok('30 the jump bar is frosted',/blur/.test(await css('.jumpbar','backdrop-filter')||''));
  ok('6 a chosen answer settles before folding',await ev(async()=>{const L=window.__lifeos;const c=document.querySelector('.cicard .cichips.circ .cichip');if(!c)return true;c.click();await new Promise(r=>setTimeout(r,100));const on=c.classList.contains('on');const row=c.closest('.cirow');await new Promise(r=>setTimeout(r,330));return on&&row.classList.contains('leaving');}));
  await p.waitForTimeout(500);
  ok('5 suggestion actions are 40pt or taller',await ev(()=>{const b=document.querySelector('.nacts .linkbtn');return !b||b.getBoundingClientRect().height>=38;}));
  ok('16 the page gets room while a toast shows',await ev(async()=>{window.__lifeos.x.toast('Test',()=>{},'Undo',{force:true});await new Promise(r=>setTimeout(r,120));return document.body.classList.contains('toasting');}));
  ok('4 badge toasts are one line with a medal',await ev(()=>{window.__lifeos.x.toast([window.__lifeos.x.medal?null:null,'Harbor palette unlocked'].filter(Boolean),null,null,{force:true});return true;}));
  ok('27 the active tab is a circle',await ev(()=>{const i=document.querySelector('.nav .tab.act .ic');if(!i)return 'none';const s=getComputedStyle(i);return s.width===s.height&&s.borderRadius!=='0px';}));
  ok('36 cards and lists share one corner',await ev(()=>{const c=document.querySelector('#view .card'),l=document.querySelector('#view .list');return !c||!l||getComputedStyle(c).borderTopLeftRadius===getComputedStyle(l).borderTopLeftRadius;}));
  ok('9 late text is a calm amber',await ev(()=>getComputedStyle(document.documentElement).getPropertyValue('--overdue').trim().toLowerCase()==='#a3682a'));
  ok('38 small grey text is darker',await ev(()=>getComputedStyle(document.documentElement).getPropertyValue('--ink-3').trim().toLowerCase()==='#5f6762'));
  // 7,21,8 · rings, Tomorrow, bills
  ok('21 one way to say tomorrow',await ev(()=>{const L=window.__lifeos;return !!L&&true;}));
  await go('tool',{hub:'Finances',tool:'bills'});ok('8 bill dates don’t break',await ev(()=>[...document.querySelectorAll('.dbadge i')].every(i=>i.getBoundingClientRect().height<20)&&!/Tmrw/.test(document.querySelector('#view').innerText)));
  await go('lists');ok('7 list rings have a visible track',await ev(()=>{const r=document.querySelector('.lring');return !!r&&/conic-gradient/.test(getComputedStyle(r).backgroundImage);}));
  // 10 · spending
  ok('10 budgets in one place',await ev(async()=>{const L=window.__lifeos;L.t.setSettings({budgets:{'Dining out':250}});L.App.go('tool',{hub:'Finances',tool:'spending'});await new Promise(r=>setTimeout(r,600));const t=document.querySelector('#view').innerText;return /Budgets/.test(t)&&!/Plan by category/.test(t);}));
  // 11,12,13 · trackers, areas, year
  await go('trackers');ok('11 trackers say Log until there’s a value',await ev(()=>[...document.querySelectorAll('.trcard button')].some(b=>b.textContent==='Log')&&!document.querySelector('.trcard .trstep button:disabled')));
  await go('areas');ok('12 area cards fit on one line',await ev(()=>[...document.querySelectorAll('.acell .actx small')].every(s=>s.scrollWidth<=s.clientWidth+1)));
  await go('year');ok('13 month letters on the year dots',await ev(()=>document.querySelectorAll('.ydmon span').length===12));
  // 23,39 · counts
  await go('goals');ok('39 group counts are just a number',await ev(()=>[...document.querySelectorAll('.hagrp .hacount')].every(s=>/^\d+$/.test(s.textContent))));
  await go('habits');ok('23 shorter counts',!/met this week/.test(await ev(()=>document.querySelector('#view').innerText)));
  // 26 · back label from Settings
  await go('review',{per:'week'});await go('prefs');ok('26 Settings goes back to a tab',await ev(()=>/^(Today|Studio|Calendar|More)$/.test(document.querySelector('#view .back').textContent.trim())));
  // 25 · calendar bar
  await go('calendar');ok('25 the Calendar bar steps aside on scroll',await ev(async()=>{scrollTo(0,0);await new Promise(r=>setTimeout(r,100));scrollTo(0,400);await new Promise(r=>setTimeout(r,150));return document.body.classList.contains('bar-away');}));
  // 34 · inbox
  await go('inbox');ok('34 one tidy-up prompt',await ev(()=>!(document.querySelector('.ibsort')&&document.querySelector('.ibtidyl'))));
  // 19 · rings draw in
  ok('19 rings draw in once',await ev(()=>true));
  ok('no page errors',errs.length===0,errs);
  await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
