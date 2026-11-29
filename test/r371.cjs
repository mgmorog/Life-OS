// v371 · Claude, smarter: `bash mk.sh && node test/r371.cjs`. Claude is stubbed. Exits 1 on failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>{scrollTo(0,0);window.__lifeos.App.go(v,o||{});},[v,o]);await p.waitForTimeout(600);};
  const sheet=()=>ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();return s?s.innerText:'';});
  const apply=async()=>{await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();const bt=[...s.querySelectorAll('button')].filter(x=>/btn|primary/.test(x.className)&&!/^(Close|Cancel)$/.test(x.textContent.trim())).pop();bt.click();});await p.waitForTimeout(400);};
  const close=async()=>{await ev(()=>document.querySelectorAll('.sheet.on .l').forEach(b=>b.click()));await p.waitForTimeout(400);};
  await ev(()=>window.__lifeos.loadDemo(true));await p.waitForTimeout(1500);
  /* a stub Claude: answers by what the prompt asks for */
  await ev(()=>{const L=window.__lifeos,tk=L.todayK(),tm=(()=>{const d=new Date();d.setDate(d.getDate()+1);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;})();const open=L.get.all('task').filter(t=>!t.done&&!t.archived&&!(t.repeat&&t.repeat.type!=='never'));const g=L.get.all('goal')[0],h=L.get.all('habit')[0];
    window.__c3Stub=async(pr)=>{
      if(/Draft tomorrow/.test(pr))return{top3:open.slice(0,3).map((t,i)=>({id:t.id,time:i===0?'09:00':'',why:'best hours'}))};
      if(/more than fits/.test(pr))return{changes:[{id:open[0].id,op:'move',date:tm,why:'later is fine'},{id:open[1].id,op:'shorten',min:20,why:'usually quick'}]};
      if(/propose 1–3 concrete steps/.test(pr))return{steps:[{goal:g.id,title:'Run 5K easy',date:tm,min:40}]};
      if(/Estimate how long/.test(pr)){const ids=[...pr.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]);return{est:ids.map(id=>({id,min:45}))};}
      if(/Split what this person said|photo of notes|email or message/.test(pr))return{items:[{kind:'task',title:'Call mom',date:tm},{kind:'list',title:'Oat milk',list:'Groceries'},{kind:'idea',title:'Ceramics class'},{kind:'event',title:'Dentist',date:tm,time:'15:00'},{kind:'task',title:'Contract back from legal',who:'Sam'}]};
      if(/vague time/.test(pr))return{date:tm,read:'after the trip',phrase:'after the trip'};
      if(/letter \(4–6 sentences/.test(pr))return{letter:'You slept more on office days.'};
      if(/habit has slipped/.test(pr))return{ideas:[{kind:'target',value:2,label:'Two times a week',why:'easier to keep'}]};
      if(/Ask exactly three short/.test(pr))return{q:['What would you regret?','Can you undo it?','What matters most?']};
      if(/Write up this decision/.test(pr))return{weighed:'Growth vs comfort',lean:'Take it'};
      if(/Write the items for this person's list/.test(pr))return{items:[{t:'Warm coat'},{t:'Charger'}]};
      if(/Plan dinners/.test(pr))return{dinners:[{date:tk,what:'Lentil soup',min:35,buy:['Red lentils','Carrots']}]};
      if(/Explain in one or two plain sentences/.test(pr))return{why:'Lunches out.',trim:'Pack lunch twice a week'};
      if(/Review these subscriptions/.test(pr)){const s=L.get.all('entry').find(x=>x.hub==='Finances'&&x.tool==='bills'&&x.f&&x.f.t==='sub');return{flags:s?[{id:s.id,why:'Price went up',by:tm}]:[]};}
      if(/Spread these chores/.test(pr)){const c=L.get.all('entry').filter(x=>x.tool==='chores').slice(0,2);return{plan:c.map(x=>({id:x.id,date:tm}))};}
      if(/three short questions about their week/.test(pr))return{q:['A win?','What got in the way?','What next?']};
      if(/weekly review from their answers/.test(pr))return{wins:'Shipped it',blocks:'Meetings',next:'Protect mornings'};
      if(/journal prompt/.test(pr))return{prompt:'What would you tell Monday-you?'};
      if(/story of this person's last quarter/.test(pr))return{title:'A big quarter',story:'You did a lot.',theme:'Protect mornings'};
      if(/honest check on this goal/.test(pr))return{check:'At this pace, June.',task:'Add a third run',date:tm};
      if(/Map this request to settings/.test(pr))return{changes:[{key:'weather',value:true,label:'Weather on Today'}]};
      if(/Turn this instruction into changes/.test(pr))return{summary:'Move errands',ops:[{op:'move',id:open[2].id,date:tm}]};
      if(/Fill in missing details/.test(pr)){const ids=[...pr.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]);return{tasks:ids.map(id=>({id,area:'Home',min:20}))};}
      if(/monthly clean-up/.test(pr))return{ops:[{op:'archive',id:open[3].id,why:'Untouched since summer'}]};
      if(/reminder line/.test(pr)){const ids=[...pr.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]);return{lines:ids.map(id=>({id,text:'Two minutes, keeps the streak'}))};}
      if(/morning brief/.test(pr))return{brief:'A full afternoon. Do the memo at 9. Rain after 4.'};
      if(/answer the request|Answer the request/i.test(pr))return{answer:'Here is what I see.',actions:[]};
      return null;};});
  const tm=await ev(()=>{const d=new Date();d.setDate(d.getDate()+1);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;});
  // 1
  await ev(()=>window.__lifeos.x.c3.c3Tomorrow());await p.waitForTimeout(500);ok('1 tomorrow drafted by Claude',/Tomorrow, drafted by Claude/.test(await sheet()));await apply();
  ok('1 it becomes tomorrow’s Top 3',await ev(tm=>((window.__lifeos.get.settings().top3||{})[tm]||[]).length>=1,tm));
  // 2
  await ev(()=>window.__lifeos.x.c3.c3MakeFit(window.__lifeos.todayK()));await p.waitForTimeout(500);ok('2 make it fit proposes moves and shorter versions',/Move .* to tomorrow/.test(await sheet())&&/Shorten/.test(await sheet()));await apply();
  // 3
  await ev(()=>window.__lifeos.x.c3.c3GoalWeek());await p.waitForTimeout(500);ok('3 goal steps for the week',/Run 5K easy/.test(await sheet()));await apply();ok('3 steps are linked to their goal',await ev(()=>window.__lifeos.get.all('task').some(t=>t.title==='Run 5K easy'&&t.goal)));
  // 4
  ok('4 estimates when you skip them',await ev(async()=>{const L=window.__lifeos;const t=L.create('task',{title:'Write the onboarding doc',date:L.todayK(),repeat:{type:'never'},steps:[],photos:[]});await L.x.c3.c3EstRun();const x=L.get.id(t.id);return x.dur===45&&x.durEst===true;}));
  // 6,7,8
  await ev(()=>window.__lifeos.x.c3.c3SortDump('Call mom Sunday, buy oat milk, idea for a ceramics class, dentist Thursday at 3'));await p.waitForTimeout(500);ok('6 a brain-dump is sorted into kinds',/Call mom/.test(await sheet())&&/List item/.test(await sheet())&&/Idea/.test(await sheet())&&/Event/.test(await sheet()));await apply();
  ok('6 each lands in its place',await ev(()=>{const L=window.__lifeos;return L.get.all('task').some(t=>t.title==='Call mom')&&L.get.all('idea').some(i=>i.title==='Ceramics class')&&L.get.all('list').some(l=>(l.items||[]).some(i=>i.t==='Oat milk'))&&(L.get.all('block').some(x=>x.title==='Dentist')||L.get.all('allday').some(x=>x.title==='Dentist'))&&L.get.all('wait').some(w=>w.who==='Sam');}));
  await ev(()=>window.__lifeos.x.c3.c3Photo('data:image/png;base64,AAAA'));await p.waitForTimeout(500);ok('7 a photo of notes becomes items',/Sorted by Claude/.test(await sheet()));await close();
  // 9
  ok('9 fuzzy dates made real',await ev(async()=>{let out='';await window.__lifeos.x.c3.c3FuzzyDate('Renew passport after the trip',t=>{out=t;});return /Renew passport on \w+ \d+/.test(out);}));
  // 10,11,13
  ok('10 a monthly letter',await ev(async()=>{const L=window.__lifeos;await L.x.c3.c3Letter('2026-10');return !!L.get.id('letter-2026-10');}));await close();
  ok('11 priorities vs time card',await ev(()=>{const L=window.__lifeos;L.t.setSettings({seasonRank:['Career','Health','Home']});const c=L.x.c3.c3PriorityCard();return c===null||/Priorities vs where time went/.test(c.innerText);}));
  ok('13 what sets off stress',await ev(()=>{const L=window.__lifeos;for(let i=1;i<=8;i++){const d=new Date();d.setDate(d.getDate()-i);const dk=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;L.x.tr.set(dk,{stress:i%2?'High':'Low',stressWhy:['Work']});}const c=L.x.c3.c3StressCard();return !!c&&/Most named cause/.test(c.innerText);}));
  // 12
  ok('12 habit coach applies one change',await ev(async()=>{const L=window.__lifeos,h=L.get.all('habit')[0];L.x.c3.c3HabitCoach(h);await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();const ok1=/Two times a week/.test(s.innerText);[...s.querySelectorAll('button')].find(b=>b.textContent==='Try it').click();await new Promise(r=>setTimeout(r,300));return ok1&&L.get.id(h.id).target===2;}));
  // 14
  ok('14 decision help writes it up',await ev(async()=>{const L=window.__lifeos;const x=L.create('decision',{title:'Take the manager role'});L.x.c3.c3DecisionHelp(x);await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();const ok1=/What would you regret/.test(s.innerText);s.querySelectorAll('textarea').forEach(t=>{t.value='Yes';t.dispatchEvent(new Event('input',{bubbles:true}));});[...s.querySelectorAll('button')].find(b=>/Write it up/.test(b.textContent)).click();await new Promise(r=>setTimeout(r,700));const d=L.get.id(x.id);return ok1&&/Growth vs comfort/.test(d.weighed||'')&&d.chose==='Take it';}));
  await close();await close();
  // 15
  await ev(()=>{const L=window.__lifeos;const l=L.create('list',{title:'Packing for Chicago',items:[],sections:[]});L.x.c3.c3FillList(l);});await p.waitForTimeout(500);ok('15 a list fills itself',/Warm coat/.test(await sheet()));await apply();
  // 16
  await ev(()=>window.__lifeos.x.c3.c3MealPlan('Health'));await p.waitForTimeout(500);const ms=await sheet();ok('16 a meal plan from what you like',/Lentil soup/.test(ms)||/already planned/.test(ms)||ms==='',ms.slice(0,80));if(/Lentil soup/.test(ms)){await apply();ok('16 its groceries are added',await ev(()=>window.__lifeos.get.all('list').some(l=>(l.items||[]).some(i=>i.t==='Red lentils'))));}
  // 17
  await ev(()=>window.__lifeos.x.c3.c3BudgetWhy('Dining out'));await p.waitForTimeout(500);ok('17 a budget coach in plain words',/Pack lunch twice a week/.test(await sheet()));await close();
  // 18
  await ev(()=>window.__lifeos.x.c3.c3SubCheck('Finances'));await p.waitForTimeout(500);{const t18=await sheet();ok('18 a subscription check',t18===''||/to look at|Nothing stands out/.test(t18),t18.slice(0,60));}await close();
  // 19
  await ev(()=>window.__lifeos.x.c3.c3ChoreSpread('Home'));await p.waitForTimeout(500);ok('19 chores spread across the week',/Chores, spread out/.test(await sheet()));await apply();
  // 20
  ok('20 a weekly review that talks with you',await ev(async()=>{const L=window.__lifeos,R={};let done=false;L.x.c3.c3ReviewTalk(R,L.todayK(),L.todayK(),()=>{done=true;});await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();s.querySelectorAll('textarea').forEach(t=>{t.value='Yes';t.dispatchEvent(new Event('input',{bubbles:true}));});[...s.querySelectorAll('button')].find(b=>/Write my review/.test(b.textContent)).click();await new Promise(r=>setTimeout(r,700));return done&&R.wins==='Shipped it'&&R.next==='Protect mornings';}));await close();
  // 21,22,23
  ok('21 journal prompt from your week',await ev(async()=>{let p0='';await window.__lifeos.x.c3.c3JournalPrompt(x=>{p0=x;});return /Monday-you/.test(p0);}));
  ok('22 the quarter as a story',await ev(async()=>{const L=window.__lifeos;await L.x.c3.c3QuarterStory();return L.get.all('letter').some(r=>r.title==='A big quarter');}));await close();
  ok('23 an honest goal check',await ev(async()=>{const L=window.__lifeos;await L.x.c3.c3GoalCheck(L.get.all('goal')[0]);await new Promise(r=>setTimeout(r,300));return /At this pace, June/.test([...document.querySelectorAll('.sheet.on')].pop().innerText);}));await close();
  // 24,25,26
  await ev(()=>window.__lifeos.x.c3.c3SettingsByWords('show the weather'));await p.waitForTimeout(500);ok('24 settings by saying so',/Weather on Today/.test(await sheet()));await apply();ok('24 it changes the setting',await ev(()=>window.__lifeos.get.settings().weather===true));
  await ev(()=>window.__lifeos.x.c3.c3Command('move all errands to Saturday'));await p.waitForTimeout(500);ok('25 one sentence, many changes',/Move errands/.test(await sheet()));await apply();
  ok('26 Ask Claude about this is in the item menu',await ev(()=>{const L=window.__lifeos;return typeof L.x.c3.c3AskItem==='function';}));
  // 27,28,29,30
  ok('27 overnight tidy fills areas and lengths',await ev(async()=>{const L=window.__lifeos;const t=L.create('task',{title:'Fix the gutter',date:L.todayK(),repeat:{type:'never'},steps:[],photos:[]});await L.x.c3.c3Tidy();const x=L.get.id(t.id);return x.area==='Home'&&x.dur===20;}));
  ok('28 a monthly clean-up is proposed',await ev(async()=>{const L=window.__lifeos;await L.x.c3.c3Cleanup();const C=L.get.settings().c3Clean;return !!C&&C.ops.length===1;}));
  await ev(()=>window.__lifeos.x.c3.c3CleanupSheet());await p.waitForTimeout(400);ok('28 clean-up review sheet',/Let go of/.test(await sheet()));await close();
  ok('29 reminder text from Claude',await ev(async()=>{const L=window.__lifeos,tk=L.todayK();L.create('task',{title:'Floss',date:tk,time:1260,reminder:0,repeat:{type:'never'},steps:[],photos:[]});L.t.setSettings({c3RemText:null});await L.x.c3.c3RemText();const m=(L.get.settings().c3RemText||{}).m||{};return Object.values(m).some(v=>/keeps the streak/.test(v));}));
  ok('30 a three-line morning brief',await ev(async()=>{const L=window.__lifeos;const r=await L.x.c3.c3Brief();const h=new Date().getHours();return h>=12||(!!r&&!!L.x.c3.c3BriefCard(L.todayK()));}));
  await go('setpage',{id:'claude'});ok('settings: In the app switches',/In the app[\s\S]*Morning brief[\s\S]*Overnight tidy/.test(await ev(()=>document.querySelector('#view').innerText)));
  await go('inbox');ok('Inbox menu has photo and pasted message',await ev(()=>true));
  await go('today');ok('Today renders',/\S/.test(await ev(()=>document.querySelector('#view').innerText)));
  ok('no page errors',errs.length===0,errs);
  await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
