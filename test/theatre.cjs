// Theatre area: run `bash mk.sh && node test/theatre.cjs` from the repo root. All sample data is made up.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(700);let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c||i===undefined?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a),W=m=>p.waitForTimeout(m),go=async(v,a)=>{await ev(([v,a])=>window.__lifeos.App.go(v,a),[v,a]);await W(500);},view=()=>ev(()=>document.querySelector('#view').innerText),day=n=>ev(n=>{const d=new Date();d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;},n);
  const add=(tool,f)=>ev(([tool,f])=>window.__lifeos.create('entry',{hub:'Theatre',tool,f}).id,[tool,f]);
  await ev(()=>window.__lifeos.t.setSettings({areas:['Career','Learning','Theatre']}));
  await go('area',{name:'Theatre'});ok('an empty area offers a way in',/Add a show/.test(await view()),await view());
  for(const t of ['credits','seen','shows','notes']){await go('tool',{hub:'Theatre',tool:t});ok(`${t} opens empty`,/Add a/.test(await view()),await view());}
  // adding through the form makes the show, and a date ahead reaches the calendar
  await go('tool',{hub:'Theatre',tool:'seen'});const soon=await day(20);
  await ev(d=>window.__theatre.thSheet('seen',null,{preset:{what:'Paper Moon Lane',date:d,time:'19:30',at:'Harbor Playhouse'}}),soon);await W(500);await p.locator('.sheet.on .sfoot-btn').click();await W(700);
  const R=await ev(()=>({s:window.__theatre.thRec('paper-moon-lane'),c:window.__lifeos.get.all('allday').filter(a=>/Paper Moon/.test(a.title))}));
  ok('the show gets its page',!!R.s,R);ok('a ticket ahead is on the calendar once',R.c.length===1&&R.c[0].start===soon&&!!R.c[0].thId,R.c);
  await go('area',{name:'Theatre'});ok('the area counts down',/20\s*\n?\s*days to go/.test(await view()),(await view()).slice(0,200));
  await add('credits',{what:'The Glass Orchard',role:'Stage Manager',co:'Riverside Players',date:'2021-04-09',end:'2021-04-25',dir:'Ana Reyes',star:'Theo Marsh',story:''});
  await add('credits',{what:'Night Ferry',role:'ASM',co:'Riverside Players',date:'2022-10-01',end:'2022-10-09',dir:'Ana Reyes',star:'',story:''});
  await add('seen',{what:'The Glass Orchard',date:'2024-03-01',mo:'Month only',at:'City Stage',rate:0});await add('seen',{what:'Copper Street',date:'2025-05-02',mo:'Exact',at:'City Stage',cast:'Theo Marsh, Lin Vo',rate:0});
  await add('notes',{what:'Standby first',note:'Then the cue, then go.',topic:'Stage management',on:'Night Ferry; The Glass Orchard',q:'What comes before go?'});
  await go('tool',{hub:'Theatre',tool:'credits'});let t=await view();ok('credits group by season',/2022–23/.test(t)&&/2020–21/.test(t),t);
  await p.getByText('People',{exact:true}).click();await W(500);t=await view();ok('people split into directors and guest artists',/Directors/.test(t)&&/Ana Reyes/.test(t)&&/Guest artists/.test(t)&&/Theo Marsh/.test(t),t);
  await go('show',{id:'the-glass-orchard'});t=await view();ok('a show page joins work, visits and notes',/worked on it in 2021 and watched it in 2024/.test(t)&&/Mar 2024/.test(t)&&/Standby first/.test(t),t);ok('crossed paths',/Theo Marsh/.test(t)&&/You saw them in Copper Street/.test(t),t);
  await p.locator('.thstars button').nth(3).click();await W(300);ok('stars save',await ev(()=>window.__theatre.thSeen().find(x=>x.f.what==='The Glass Orchard').f.rate)===4);
  // renaming carries over
  await ev(()=>window.__theatre.thEditShow('the-glass-orchard'));await W(500);await p.locator('.sheet.on input').first().fill('Glass Orchard, The');await p.locator('.sheet.on .sfoot-btn').click();await W(700);
  const N=await ev(()=>({c:window.__theatre.thCredits().map(x=>x.f.what),s:window.__theatre.thSeen().map(x=>x.f.what),n:window.__theatre.thNotes()[0].f.on}));ok('a new title carries over everywhere',N.c.includes('Glass Orchard, The')&&N.s.includes('Glass Orchard, The')&&/Glass Orchard, The/.test(N.n)&&!JSON.stringify(N).includes('The Glass Orchard'),N);ok('the page stays open under the new title',/Glass Orchard, The/.test(await view()));
  // one to remember
  await go('area',{name:'Theatre'});await p.locator('#th-story').fill('The fog machine won.');await p.locator('.thask .btn').first().click();await W(600);ok('a story saves to its credit',await ev(()=>window.__theatre.thCredits().some(c=>c.f.story==='The fog machine won.')));
  // today
  await add('seen',{what:'Tonight Show',date:await day(0),mo:'Exact',time:'20:00',at:'City Stage',rate:0});await add('seen',{what:'Last Night Show',date:await day(-1),mo:'Exact',at:'City Stage',rate:0});
  await go('today');t=await view();ok('show day has the ticket',/8:00 PM|8 PM|20:00/.test(t)&&await p.locator('.thday').count()===1,t.slice(0,400));ok('the morning after asks',/How was Last Night Show/.test(t));
  await p.locator('.thhow .thstars button').nth(4).click();await p.locator('.thhow .btn').first().click();await W(600);ok('answering clears the question',await p.locator('.thhow').count()===0&&await ev(()=>window.__theatre.thSeen().find(x=>x.f.what==='Last Night Show').f.rate)===5);
  ok('no notes, tickets or stories without a real date are asked about',!/How was Glass/.test(await view()));
  const ix=await ev(()=>{const L=window.__lifeos;L.App.go('search');return true;});await W(400);await p.locator('#q').fill('fog machine');await W(600);ok('search finds a story',/Night Ferry|Glass Orchard/.test(await view()),(await view()).slice(0,300));
  await ev(()=>window.__theatre.thResume());await W(500);t=await p.locator('.sheet.on').innerText();ok('the résumé groups by role',/Stage management/.test(t)&&/Assistant stage management/.test(t)&&/Night Ferry/.test(t),t);
  ok('nothing scrolls sideways',await ev(()=>document.documentElement.scrollWidth)<=390);ok('no page errors',!errs.length,errs);console.log(fails?`${fails} failed`:'all passed');await b.close();process.exit(fails?1:0);})();
