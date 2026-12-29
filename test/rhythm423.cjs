/* v423 · repeats are chips, date pickers fill their sheet */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME}),errs=[];let n=0,f=0;const ok=(t,c,x)=>{console.log(c?'  ok  ':'  FAIL',t,c?'':JSON.stringify(x));c?n++:f++;};
for(const w of [360,393,1200]){const p=await (await b.newContext({viewport:{width:w,height:852},hasTouch:w<900,isMobile:w<900})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/page.html');await p.waitForTimeout(1500);const ev=(g,a)=>p.evaluate(g,a),T=ms=>p.waitForTimeout(ms),O=t=>w+' '+t,top=()=>p.locator('.sheet.on').last();
 await ev(()=>{const L=window.__lifeos;window.X=L.create('entry',{hub:'Health',tool:'care',f:{what:'Physical',every:182,last:'',date:'',qs:'',visit:''}}).id;L.App.go('tool',{hub:'Health',tool:'care'});});await T(700);
 await p.locator('#view button',{hasText:'Physical'}).first().click();await T(700);
 const c=await top().locator('.rhythm .chip').allInnerTexts();ok(O('care offers plain choices'),c.join()==='Never,30 days,60 days,90 days,6 months,1 year,Other…'&&!/\(days/.test(await top().innerText()),c);
 ok(O('26 weeks reads as 6 months'),(await top().locator('.rhythm .chip.on').allInnerTexts()).join()==='6 months',await top().locator('.rhythm').innerHTML());
 await top().locator('.rhythm').scrollIntoViewIfNeeded();await p.screenshot({path:`/tmp/rh-${w}.png`});await top().locator('.rhythm .chip',{hasText:'90 days'}).click();
 await top().locator('.fpk').last().click();await T(700);const m=await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop(),c=s.querySelector('.cal').getBoundingClientRect(),d=s.querySelector('.cg button').getBoundingClientRect(),B=s.querySelector('.sbody').getBoundingClientRect();return{cal:c.width,body:B.width,d:[d.width,d.height],over:s.scrollWidth>s.clientWidth};});
 ok(O('the calendar fills the sheet with round, tappable days'),m.cal>=Math.min(430,m.body-40)&&m.d[0]>=44&&Math.abs(m.d[0]-m.d[1])<1&&!m.over,m);await p.screenshot({path:`/tmp/cal-${w}.png`});
 await top().locator('.cg button:not(.out)').nth(2).click();await T(500);await top().getByRole('button',{name:'Save',exact:true}).click();await T(700);const r=await ev(()=>window.__lifeos.get.id(window.X).f);ok(O('both save'),r.every===90&&/-03$/.test(r.last),r);
 await ev(()=>{const L=window.__lifeos;L.t.setToolOn&&L.t.setToolOn('Home','chores',true);L.App.go('tool',{hub:'Home',tool:'chores'});});await T(600);
 await ev(()=>[...document.querySelectorAll('#view button')].find(x=>/Add|New/.test(x.getAttribute('aria-label')||'')).click());await T(700);if(await p.locator('.menu button').count()){await p.locator('.menu button').first().click();await T(700);}
 const h=await top().locator('.rhythm .chip').allInnerTexts();ok(O('chores can still be weekly, and Other takes any number'),h.includes('Weekly')&&h.includes('Other…'),h);
 if(h.length){await top().locator('.rhythm .chip',{hasText:'Other'}).click();await T(600);await top().locator('#f-x-n').fill('10');await top().getByRole('button',{name:'Use',exact:true}).click();await T(600);ok(O('a custom number shows in words'),(await top().locator('.rhythm .chip.on').allInnerTexts()).join()==='Every 10 days');}
 await p.close();}
ok('no errors',!errs.length,errs);console.log(n+' ok, '+f+' failed');await b.close();process.exit(f?1:0);})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
