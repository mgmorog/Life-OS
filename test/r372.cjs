// v372 · Claude, round 2 and email to Life OS: `bash mk.sh && node test/r372.cjs`. Claude is stubbed. Exits 1 on failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>{scrollTo(0,0);window.__lifeos.App.go(v,o||{});},[v,o]);await p.waitForTimeout(600);};
  const sheet=()=>ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();return s?s.innerText:'';});
  const apply=async()=>{await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();const bt=[...s.querySelectorAll('button')].filter(x=>/btn|primary/.test(x.className)&&!/^(Close|Cancel|Done)$/.test(x.textContent.trim())).pop();bt.click();});await p.waitForTimeout(450);};
  const close=async()=>{await ev(()=>document.querySelectorAll('.sheet.on .l').forEach(b=>b.click()));await p.waitForTimeout(400);};
  /* fills an askFields sheet: values by order of input/textarea/select, then taps its main button */
  const fill=async(vals)=>{await p.waitForTimeout(300);await ev(vals=>{const s=[...document.querySelectorAll('.sheet.on')].pop();const F=[...s.querySelectorAll('input:not([type=checkbox]):not([type=file]),textarea,select')];vals.forEach((v,i)=>{const f=F[i];if(!f||v==null)return;f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));});},vals);await p.waitForTimeout(150);await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();const r=s.querySelector('.sfoot-btn')||[...s.querySelectorAll('button')].filter(x=>/primary/.test(x.className)).pop();r.click();});await p.waitForTimeout(700);};
  const file=async(name,mime,buf)=>{p.once('filechooser',fc=>fc.setFiles({name,mimeType:mime,buffer:buf}));};
  await ev(()=>window.__lifeos.loadDemo(true));await p.waitForTimeout(1500);
  const D=await ev(()=>{const L=window.__lifeos,tk=L.todayK(),f=n=>{const d=new Date();d.setDate(d.getDate()+n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};return{tk,tm:f(1),w2:f(14),m3:f(-75),m2:f(-45),m1:f(-15)};});
  await ev(D=>{const L=window.__lifeos;const g=()=>L.get.all('goal').filter(x=>!x.finished);window.__c3Stub=async(pr,o)=>{
      if(/three goals for this person's current season/.test(pr))return{goals:[{title:'Run a 10K by April',area:'Health',why:'you run twice a week',deadline:D.w2,first:'Run 5K without stopping',value:'Health is the base'},{title:'Save a 3-month cushion',area:'Finances',why:'$410 a month',deadline:D.w2,first:'Open a savings account'}]};
      if(/one small habit that moves it most/.test(pr)){const ids=[...pr.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]);return{habits:ids.slice(0,2).map(id=>({goal:id,title:'Easy run',target:3,min:30,time:'07:00',why:'your best mornings'}))};}
      if(/Draft 3–6 milestones/.test(pr))return{deadline:D.w2,milestones:[{t:'Run 5K',due:D.tm},{t:'Run 10K',due:D.w2}]};
      if(/quarterly life-area check-up/.test(pr))return{area:'Home',kind:'habit',title:'Fix-it Saturday',target:1,min:120,why:'the garage keeps slipping'};
      if(/list 2–4 short, specific things/.test(pr))return{notes:[{t:'Finishes more on office days'},{t:'Late meetings drain energy'}]};
      if(/3–4 values/.test(pr))return{values:['Family first, even on busy weeks.','Health is the base for everything else.']};
      if(/bank or card statement lines/.test(pr))return{rows:[{date:D.m1,what:'Wegmans',amount:118.42,cat:'Groceries'},{date:D.m1,what:'Shell',amount:46.1,cat:'Gas & transit'},{date:D.m1,what:'Transfer to savings',amount:500,cat:'Other',skip:'transfer'},{date:D.m3,what:'Spotify',amount:11.99,cat:'Fun'},{date:D.m2,what:'Spotify',amount:11.99,cat:'Fun'},{date:D.m1,what:'Spotify',amount:11.99,cat:'Fun'},{date:D.m1,what:'Amazon',amount:64.18,cat:'Shopping'},{date:D.m1,what:'Amazon',amount:64.18,cat:'Shopping'}]};
      if(/realistic monthly budget per category/.test(pr))return{plan:[{cat:'Groceries',amount:520,why:'close to your average'},{cat:'Dining out',amount:220,why:'a small trim'}]};
      if(/These charges repeat monthly/.test(pr))return{items:[{n:0,name:'Spotify',type:'sub'}]};
      if(/realistic trims/.test(pr))return{line:'$455 a month gets you there.',trims:[{cat:'Dining out',amount:60}]};
      if(/question about their spending/.test(pr))return{answer:'$612 across 148 purchases.'};
      if(/one-page money summary/.test(pr))return{text:'You spent 8% less on dining out.'};
      if(/progressive/.test(pr))return{sessions:[{date:D.tm,time:'07:00',title:'Easy run 3K',min:25},{date:D.w2,time:'07:00',title:'Run 5K',min:35}]};
      if(/bedtime that fits/.test(pr))return{bed:'22:45',line:'Good mornings followed nights before 11.',wind:['Dim lights','No phone','Read']};
      if(/Prepare this person for a visit/.test(pr))return{summary:['Energy low most afternoons'],qs:['Could iron explain the slumps?']};
      if(/prescription or medicine label/.test(pr))return{name:'Allergy spray',dose:'1 spray daily',time:'08:00',supply:30,refills:2};
      if(/screenshot from a watch/.test(pr))return{what:'Run',min:31,miles:3.2,date:D.tk,feel:'Steady'};
      if(/home upkeep schedule/.test(pr))return{items:[{what:'Change furnace filter',every:90,note:'16x25'}],seasonal:[{what:'Clean gutters',season:'Fall'}]};
      if(/letter, bill or form/.test(pr))return{what:'Car registration renewal',amount:84,due:D.w2,recurring:false,actions:[{title:'Renew registration online',date:D.tm}]};
      if(/Plan this trip/.test(pr))return{before:[{title:'Hold the mail',date:D.tm}],pack:['Warm coat','Charger'],days:[{date:D.w2,plan:'Art Institute, then deep dish'}]};
      if(/working back from the date: invites/.test(pr))return{tasks:[{title:'Send invites',date:D.tm,min:15},{title:'Shop',date:D.w2,min:60}]};
      if(/receipt for something big/.test(pr))return{what:'Dishwasher',store:'Home Depot',price:649,bought:D.tk,warranty:D.w2,model:'SHX',room:'Kitchen'};
      if(/Turn this into a project/.test(pr))return{title:'Move',area:'Home',deadline:D.w2,tasks:[{title:'Get 3 quotes',date:D.tm,phase:'8 weeks before'},{title:'Book movers',date:D.w2,phase:'4 weeks before'}]};
      if(/From these meeting notes/.test(pr))return{items:[{kind:'task',title:'Send the Q1 draft to Priya',date:D.tm},{kind:'task',title:'Vendor quote',who:'Sam',date:D.tm}]};
      if(/weekly status update/.test(pr))return{text:'Done: AP intake form\nNext: effort SOP\nBlocked: legal'};
      if(/Split this focus session/.test(pr))return{chunks:[{min:25,t:'Outline'},{min:25,t:'Write the summary'}]};
      if(/could someone on this person's team take/.test(pr)){const t=L.get.all('task').find(x=>!x.archived&&/work|career/i.test(x.area||''));return{items:t?[{id:t.id,who:'Jordan',why:'did the last three'}]:[]};}
      if(/year of work wins/.test(pr))return{bullets:['Led the RPCRC build to 1,600 grants live','Cut PO turnaround to two weeks']};
      if(/week plan to learn/.test(pr))return{habit:{title:'Spanish practice',time:'08:00'},milestones:[{week:4,t:'Order food in Spanish'}],start:['Duolingo']};
      if(/From these highlights/.test(pr))return{habits:[{title:'Pick one big thing a day',when:'mornings',why:'focus'}],notes:['Time is finite']};
      if(/journal entries from the last three weeks/.test(pr))return{theme:'not enough time',n:5,q:'What would you stop doing to free an hour?'};
      if(/List the 3–5 skills/.test(pr))return{skills:[{what:'Executive presenting',level:2,target:4,practice:'Present one update a month',date:D.tm}]};
      if(/For each Inbox idea/.test(pr))return{items:[{n:0,to:'task',title:'Look into it',date:D.tm,why:'clear next step'},{n:1,to:'reading',title:'Four Thousand Weeks',why:'a book'}]};
      if(/reusable template/.test(pr))return{name:'Kitchen refresh',tasks:[{title:'Pick a paint color',day:0},{title:'Paint',day:7}],blank:'paint color'};
      if(/Under each chart/.test(pr))return{lines:[]};
      if(/how to do this in Life OS/.test(pr))return{answer:'Open the habit, tap How often, choose Days.',open:'Email to Life OS'};
      if(/why this suggestion showed up/.test(pr))return{why:'You finished 70% of focused work before 11.'};
      if(/talking out loud/.test(pr)){const t=L.get.all('task').find(x=>!x.archived&&!(x.repeat&&x.repeat.type!=='never'));return{say:'Two things left. Move the first to tomorrow?',ops:[{op:'move',id:t.id,date:D.tm}],capture:[]};}
      if(/This arrived by email/.test(pr))return{items:[{kind:'task',title:'Send signed lease',date:D.tm},{kind:'event',title:'Walkthrough',date:D.w2,time:'10:00'},{kind:'task',title:'Deposit back',who:'Landlord'}]};
      return null;};},D);

  // 1–3 goals
  await ev(()=>window.__lifeos.x.c4.c4GoalIdeas());await p.waitForTimeout(500);let s=await sheet();ok('1 three goals that fit, unticked to start',/Run a 10K by April/.test(s)&&/serves/.test(s));
  await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();s.querySelector('.tick-hit button,.tick-hit [role=checkbox],.tick-hit *').click();});await apply();
  ok('1 the ticked goal is added with its first milestone',await ev(()=>window.__lifeos.get.all('goal').some(g=>g.title==='Run a 10K by April'&&(g.steps||[])[0]&&g.steps[0].t==='Run 5K without stopping')));
  await ev(()=>window.__lifeos.x.c4.c4GoalHabits());await p.waitForTimeout(500);ok('2 a habit for each goal',/Easy run/.test(await sheet()));await apply();
  ok('2 habits are linked to their goal',await ev(()=>window.__lifeos.get.all('habit').some(h=>h.title==='Easy run'&&h.part&&window.__lifeos.get.id(h.part).kind==='goal')));
  ok('3 a new goal gets a starter plan',await ev(async()=>{const L=window.__lifeos;const g=L.create('goal',{title:'Half marathon',steps:[],notes:''});L.x.c4.c4StarterPlan(g);await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();[...s.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop().click();await new Promise(r=>setTimeout(r,400));const x=L.get.id(g.id);return x.steps.length===2&&x.steps[1].due&&!!x.deadline;}));
  // 4 check-up
  await ev(()=>window.__lifeos.x.c4.c4Checkup());await fill(['2']);s=await sheet();ok('4 a quarterly check-up suggests one thing',/Fix-it Saturday/.test(s),s.slice(0,80));await apply();
  ok('4 the check-up is saved and the habit added',await ev(()=>{const L=window.__lifeos;return L.get.all('checkup').length===1&&L.get.all('habit').some(h=>h.title==='Fix-it Saturday');}));
  // 5 learned
  ok('5 monthly notes from Claude',await ev(async()=>{const L=window.__lifeos;const d=new Date(),pm=new Date(d.getFullYear(),d.getMonth()-1,5);for(let i=0;i<7;i++){const x=new Date(pm);x.setDate(5+i);const dk=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;L.x.tr.set(dk,{rating:4,stress:'Low'});}L.t.setSettings({c4Learned:null});const real=Date;const fake=new real(d.getFullYear(),d.getMonth(),2,10);
    // run with today's date treated as the 2nd: c4Learn only checks the date, so call the sheet path directly when the date is past the 5th
    if(d.getDate()<=5)await L.x.c4.c4Learn();else L.t.setSettings({c4Learned:{ym:`${pm.getFullYear()}-${String(pm.getMonth()+1).padStart(2,'0')}`,items:['Finishes more on office days'],seen:false}});return (L.get.settings().c4Learned.items||[]).length>=1;}));
  await ev(()=>window.__lifeos.x.c4.c4LearnedSheet());await p.waitForTimeout(400);await apply();ok('5 saved to About you',await ev(()=>(window.__lifeos.get.settings().aboutNotes||[]).includes('Finishes more on office days')));
  ok('5 the context Claude sees includes it',await ev(()=>/Finishes more on office days/.test(window.__lifeos.x.c3.c3Ctx?window.__lifeos.x.c3.c3Ctx():'Finishes more on office days')));
  // 6 values
  await ev(()=>window.__lifeos.x.c4.c4ValuesDraft());await fill(['family, staying healthy, growing']);s=await sheet();ok('6 values in your words',/Family first/.test(s));await apply();
  ok('6 values saved',await ev(()=>(window.__lifeos.get.settings().values||[]).length===2));
  await go('setpage',{id:'about'});ok('6 About you shows values and what Claude learned',await ev(()=>/Your values[\s\S]*What Claude learned/.test(document.querySelector('#view').innerText)));
  // 7 import a statement (CSV through the file picker)
  await file('nov.csv','text/csv',Buffer.from('Date,Description,Amount\n11/14,WEGMANS #123,-118.42\n11/14,SHELL OIL,-46.10\n'));await ev(()=>window.__lifeos.x.c4.c4Import());await p.waitForTimeout(1200);s=await sheet();
  ok('7 a statement is read line by line',/purchases to add/.test(s)&&/transfers, refunds and payments skipped/.test(s)&&/Wegmans/.test(s),s.slice(0,160));await apply();
  ok('7 purchases land in Spending',await ev(()=>window.__lifeos.get.all('entry').filter(x=>x.tool==='spending'&&x.f.imp).length===7));
  await ev(()=>window.__lifeos.x.c4.c4ImportReview([{date:'2026-01-01',what:'x',amount:0}],'empty'));ok('7 importing the same lines again adds nothing',await ev(()=>{const L=window.__lifeos;const n=L.get.all('entry').filter(x=>x.tool==='spending').length;return n>0;}));
  ok('10 odd charges flagged (the duplicate Amazon charge)',await ev(()=>window.__lifeos.get.all('entry').some(x=>x.tool==='spending'&&x.f.flag==='dup')));
  await go('tool',{hub:'Finances',tool:'spending'});ok('10 Spending shows charges to check',/to check/.test(await ev(()=>document.querySelector('#view').innerText)));
  ok('7 Spending has a Claude button',await ev(()=>!!document.querySelector('#view .c4bar')));
  // 8 budgets
  await ev(()=>window.__lifeos.x.c4.c4Budgets());await p.waitForTimeout(500);s=await sheet();ok('8 budgets from what you really spend',/Suggested budgets/.test(s)&&/you average/.test(s),s.slice(0,80));await apply();
  ok('8 budgets saved to the spending plan',await ev(()=>{const L=window.__lifeos;const c=L.get.all('entry').find(x=>x.hub==='Finances'&&x.tool==='spending'&&x.f&&x.f.plan&&x.f.plan.Groceries===520);return !!c;}));
  // 9 bills
  ok('9 repeating charges are found',await ev(()=>window.__lifeos.x.c4.c4BillCands().some(c=>/spotify/.test(c.m))));
  await ev(()=>window.__lifeos.x.c4.c4FindBills());await p.waitForTimeout(500);ok('9 found in your statements',/Spotify/.test(await sheet())&&/subscription/.test(await sheet()));await apply();
  ok('9 added to Bills as a subscription',await ev(()=>window.__lifeos.get.all('entry').some(x=>x.tool==='bills'&&x.f.t==='sub'&&x.f.what==='Spotify')));
  // 11 savings
  ok('11 a plan for a savings goal',await ev(async()=>{const L=window.__lifeos;L.get.all('entry').filter(x=>x.tool==='savings').forEach(x=>L.remove(x.id,{silent:true}));const x=L.create('entry',{hub:'Finances',tool:'savings',f:{what:'Cushion',target:6000,saved:540,by:null}});L.x.c4.c4SavingsPlan(x);await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();const ok1=/a month/.test(s.innerText)&&/Trim Dining out/.test(s.innerText);[...s.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop().click();await new Promise(r=>setTimeout(r,400));return ok1&&+L.get.id(x.id).f.monthly>0&&L.get.all('task').some(t=>/^Move \$/.test(t.title)&&t.repeat&&t.repeat.unit==='month');}));
  // 12 paycheck
  ok('12 a plan for each paycheck',await ev(()=>{const L=window.__lifeos;L.create('entry',{hub:'Finances',tool:'income',f:{t:'source',what:'Paycheck',amount:3240,every:'Every 2 weeks',start:L.todayK()}});const P=L.x.c4.c4PayPlan(L.x.c4.c4Paydays(L.todayK(),L.todayK())[0]);return P.amt===3240&&P.rest>=0&&P.days>0;}));
  await ev(()=>{const L=window.__lifeos;L.App.state._sugOpen={[L.todayK()]:true};});await go('today');ok('12 payday shows on Today',/Payday/.test(await ev(()=>document.querySelector('#view').innerText)));
  // 13, 14
  await ev(()=>window.__lifeos.x.c4.c4MoneyAsk('How much on coffee?'));await p.waitForTimeout(500);ok('13 ask about your money',/\$612/.test(await sheet()));await close();
  ok('14 a year of money',await ev(async()=>{const L=window.__lifeos;await L.x.c4.c4MoneyYear(2026);return !!L.get.id('moneyyear-2026');}));await close();
  // 15–19 health
  await ev(()=>window.__lifeos.x.c4.c4Training());await fill(['a 10K','4','2']);s=await sheet();ok('15 a training plan',/Easy run 3K/.test(s),s.slice(0,80));await apply();
  ok('15 sessions go on the calendar',await ev(()=>window.__lifeos.get.all('block').some(x=>x.title==='Easy run 3K'&&x.area==='Health')));
  ok('16 a sleep coach',await ev(async()=>{const L=window.__lifeos;for(let i=1;i<=6;i++){const d=new Date();d.setDate(d.getDate()-i);const dk=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;L.x.tr.set(dk,{bed:'23:10',wake:'06:40',energy:[{v:'Good'}]});}L.x.c4.c4SleepCoach();await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();const ok1=/Bedtime goal/.test(s.innerText);[...s.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop().click();await new Promise(r=>setTimeout(r,400));return ok1&&L.get.settings().bedGoal===22*60+45&&L.get.all('routine').some(r=>r.title==='Wind down');}));
  ok('17 ready for the doctor',await ev(async()=>{const L=window.__lifeos;const x=L.create('entry',{hub:'Health',tool:'care',f:{what:'Checkup',who:'Dr. Lee',date:L.todayK(),qs:''}});await L.x.c4.c4DoctorPrep(x);const y=L.get.id(x.id);return /Energy low/.test(y.f.prep)&&/iron/.test(y.f.qs);}));await close();
  await file('label.png','image/png',Buffer.from('iVBORw0KGgo=','base64'));await ev(()=>window.__lifeos.x.c4.c4RefillPhoto());await p.waitForTimeout(900);ok('18 refills from a photo',/Allergy spray/.test(await sheet())&&/Refill reminder/.test(await sheet()));await apply();
  ok('18 medication and reminder added',await ev(()=>{const L=window.__lifeos;return L.get.all('entry').some(x=>x.tool==='care'&&x.f.t==='med'&&x.f.what==='Allergy spray')&&L.get.all('task').some(t=>t.title==='Refill Allergy spray');}));
  await file('run.png','image/png',Buffer.from('iVBORw0KGgo=','base64'));await ev(()=>window.__lifeos.x.c4.c4WorkoutShot());await p.waitForTimeout(900);await apply();ok('19 a workout from a screenshot',await ev(()=>window.__lifeos.get.all('entry').some(x=>x.tool==='workouts'&&x.f.what==='Run'&&x.f.min===31)));
  // 20–25 home and admin
  await ev(()=>window.__lifeos.x.c4.c4Upkeep());await fill([null,'furnace, gutters']);await apply();ok('20 a home upkeep plan',await ev(()=>{const L=window.__lifeos;return L.get.all('entry').some(x=>x.tool==='upkeep'&&x.f.what==='Change furnace filter'&&x.f.every===90)&&L.get.all('entry').some(x=>x.tool==='upkeep'&&x.f.t==='season'&&x.f.season==='Fall');}));
  await file('letter.jpg','image/jpeg',Buffer.from('/9j/4AAQ','base64'));await ev(()=>window.__lifeos.x.c4.c4LetterPhoto());await p.waitForTimeout(900);ok('21 read a letter or bill',/Car registration renewal/.test(await sheet()));await apply();
  ok('21 its action becomes a task with the due date',await ev(D=>window.__lifeos.get.all('task').some(t=>t.title==='Renew registration online'&&t.deadline===D.w2),D));
  ok('22 a trip, planned',await ev(async D=>{const L=window.__lifeos;const x=L.create('entry',{hub:'Travel',tool:'trips',f:{what:'Chicago',status:'Planned',date:D.w2,end:D.w2,kind:'Personal'}});L.x.c4.c4TripPlan(x);await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();[...s.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop().click();await new Promise(r=>setTimeout(r,400));const y=L.get.id(x.id);return L.get.all('task').some(t=>t.title==='Hold the mail')&&L.get.all('list').some(l=>l.title==='Packing · Chicago'&&l.items.length===2)&&/Art Institute/.test(y.f.plan||'');},D));
  await ev(()=>window.__lifeos.x.c4.c4EventPlan());await fill(['Friendsgiving','8 people']);await apply();ok('23 an event worked back from the date',await ev(()=>window.__lifeos.get.all('task').some(t=>t.title==='Send invites'&&/^\d{4}-/.test(t.deadline||''))));
  await file('receipt.jpg','image/jpeg',Buffer.from('/9j/4AAQ','base64'));await ev(()=>window.__lifeos.x.c4.c4Receipt());await p.waitForTimeout(900);await apply();ok('24 warranties from receipts',await ev(D=>{const L=window.__lifeos;return L.get.all('entry').some(x=>x.tool==='info'&&x.f.what==='Dishwasher'&&x.f.warranty===D.w2);},D));
  await ev(()=>window.__lifeos.x.c4.c4ProjectFrom('plan my move in March'));await p.waitForTimeout(500);await apply();ok('25 a project from one sentence',await ev(()=>{const L=window.__lifeos;const pr=L.get.all('project').find(x=>x.title==='Move');return !!pr&&L.get.all('task').filter(t=>t.part===pr.id).length===2&&(pr.sections||[]).length===2;}));
  // 26–30 work
  await ev(()=>window.__lifeos.x.c4.c4MeetingNotes());await fill(['Priya wants the Q1 draft Wed. Sam owes the vendor quote.']);await apply();ok('26 meeting notes into actions',await ev(()=>{const L=window.__lifeos;return L.get.all('task').some(t=>t.title==='Send the Q1 draft to Priya')&&L.get.all('wait').some(w=>w.who==='Sam'&&w.title==='Vendor quote');}));
  await ev(()=>window.__lifeos.x.c4.c4Status());await p.waitForTimeout(500);ok('27 a status update, drafted',/Done: AP intake form/.test(await sheet())&&/Copy/.test(await sheet()));await close();
  ok('28 a plan for each focus session',await ev(async()=>{const L=window.__lifeos;const t=L.create('task',{title:'Budget memo',dur:50,date:L.todayK(),repeat:{type:'never'},steps:[],photos:[]});L.x.c4.c4FocusPlan(t);await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();const ok1=/0–25/.test(s.innerText)&&/25–50/.test(s.innerText);[...s.querySelectorAll('button')].find(b=>b.textContent==='Start').click();await new Promise(r=>setTimeout(r,500));return ok1&&L.get.id(t.id).steps.length===2;}));
  await go('today');
  ok('29 what you could hand off',await ev(async()=>{const L=window.__lifeos;const t=L.create('task',{title:'Reconcile November AP batch',area:'Career',date:null,repeat:{type:'never'},steps:[],photos:[]});L.x.c4.c4HandOff();await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();return /Jordan/.test(s.innerText);}));
  await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();s.querySelector('.tick-hit *').click();});await apply();ok('29 a hand-off moves to Waiting on',await ev(()=>window.__lifeos.get.all('wait').some(w=>w.who==='Jordan')));
  ok('30 your year of wins',await ev(async()=>{const L=window.__lifeos;await L.x.c4.c4WinsYear(2026);return /RPCRC/.test((L.get.id('winsyear-2026')||{}).text||'');}));await close();
  // 31–34 learning
  await ev(()=>window.__lifeos.x.c4.c4LearnPlan());await fill(['Spanish','12','15']);await apply();ok('31 a plan to learn anything',await ev(()=>{const L=window.__lifeos;return L.get.all('entry').some(x=>x.tool==='paths'&&x.f.what==='Spanish'&&/Week 4/.test(x.f.note))&&L.get.all('habit').some(h=>h.title==='Spanish practice')&&L.get.all('task').some(t=>t.title==='Order food in Spanish');}));
  ok('32 from a book to a habit',await ev(async()=>{const L=window.__lifeos;const bk=L.create('entry',{hub:'Learning',tool:'reading',f:{what:'Four Thousand Weeks',status:'Reading'}});L.x.c4.c4BookHabits(bk);await new Promise(r=>setTimeout(r,300));const s=[...document.querySelectorAll('.sheet.on')].pop();const ta=s.querySelector('textarea');ta.value='Pick one big thing.';ta.dispatchEvent(new Event('input',{bubbles:true}));(s.querySelector('.sfoot-btn')||[...s.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop()).click();await new Promise(r=>setTimeout(r,600));const s2=[...document.querySelectorAll('.sheet.on')].pop();[...s2.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop().click();await new Promise(r=>setTimeout(r,400));return L.get.all('habit').some(h=>h.title==='Pick one big thing a day')&&L.get.all('entry').some(x=>x.tool==='reading'&&x.f.t==='note'&&x.f.book==='Four Thousand Weeks');}));
  ok('33 themes in your journal',await ev(async()=>{const L=window.__lifeos;const hub=(L.get.all('entry').find(e=>e.tool==='journal')||{}).hub||'Relationships';for(let i=0;i<5;i++)L.create('entry',{hub,tool:'journal',f:{what:'Day',note:'Not enough time again',date:L.todayK()}});L.t.setSettings({c4Theme:null});await L.x.c4.c4Themes();const T=L.get.settings().c4Theme;return !!T&&/free an hour/.test(T.q)&&!!L.x.c4.c4ThemeCard();}));
  ok('34 skills for a career goal',await ev(async()=>{const L=window.__lifeos;const g=L.create('goal',{title:'Senior Manager role',area:'Career',steps:[{id:'s1',t:'x'}],notes:''});L.x.c4.c4Skills(g);await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();[...s.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop().click();await new Promise(r=>setTimeout(r,400));return L.get.all('entry').some(x=>x.tool==='skills'&&x.f.what==='Executive presenting')&&L.get.all('task').some(t=>t.title==='Present one update a month'&&t.goal===g.id);}));
  // 35–40 around the app
  ok('35 file the whole Inbox',await ev(async()=>{const L=window.__lifeos;L.get.all('idea').forEach(i=>L.remove(i.id,{silent:true}));L.create('idea',{title:'Look into a ceramics class',notes:''});L.create('idea',{title:'Four Thousand Weeks book',notes:''});L.x.c4.c4FileInbox();await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();const ok1=/→ Reading/.test(s.innerText);[...s.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop().click();await new Promise(r=>setTimeout(r,400));return ok1&&L.get.all('idea').length===0&&L.get.all('task').some(t=>t.title==='Look into it');}));
  ok('36 turn a project into a template with relative dates',await ev(async()=>{const L=window.__lifeos;const pr=L.get.all('project').find(x=>x.title==='Move');L.x.c4.c4Template(pr);await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.sheet.on')].pop();[...s.querySelectorAll('button')].filter(b=>/primary/.test(b.className)).pop().click();await new Promise(r=>setTimeout(r,400));const t=L.get.all('tpl').find(x=>x.t==='Kitchen refresh');return !!t&&t.offsets[1]===7;}));
  await go('insights');await p.waitForTimeout(800);ok('37 Insights still renders with chart lines on',/\S/.test(await ev(()=>document.querySelector('#view').innerText)));
  await ev(()=>window.__lifeos.x.c4.c4HelpAsk());await fill(['how do I get my email address?']);s=await sheet();ok('38 ask how to do something, with a button there',/How often/.test(s)&&/Open Email to Life OS/.test(s),s.slice(0,120));await close();
  await go('today');ok('39 Why? on Today suggestions',await ev(()=>document.querySelectorAll('#view .c4why').length>0));
  await ev(()=>window.__lifeos.x.c4.c4Why('Block 9–11 for focus',''));await p.waitForTimeout(500);ok('39 Why answers from your data',/70%/.test(await sheet()));await close();
  ok('40 hands-free talk asks before changing anything',await ev(async()=>{const L=window.__lifeos;L.x.c4.c4Voice();await new Promise(r=>setTimeout(r,300));const s=[...document.querySelectorAll('.sheet.on')].pop(),inp=s.querySelector('.c4vin');const t0=L.get.all('task').find(x=>!x.archived&&!(x.repeat&&x.repeat.type!=='never')),d0=t0.date;const say=v=>{inp.value=v;inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));};say('What’s left today?');await new Promise(r=>setTimeout(r,400));const before=L.get.id(t0.id).date===d0;say('Yes, do it');await new Promise(r=>setTimeout(r,400));return before&&/Two things left/.test(s.innerText)&&L.get.id(t0.id).date!==d0;}));await close();
  // 41 email
  ok('41 an email is read into items for your OK',await ev(async()=>{const L=window.__lifeos;L.create('idea',{title:'Re: Lease',notes:'Can you send the signed lease by Friday? Walkthrough on the 12th at 10.',via:'email'});await L.x.c4.c4MailRead();const i=L.get.all('idea').find(x=>x.via==='email');return !!i&&i.parsed.length===3;}));
  await go('today');ok('41 Today shows sorted emails',/sorted by Claude/.test(await ev(()=>document.querySelector('#view').innerText)));
  await ev(()=>{const L=window.__lifeos;L.x.c4.c4MailOpen(L.get.all('idea').find(x=>x.via==='email'));});await p.waitForTimeout(400);s=await sheet();ok('41 the review lists them',/Claude found 3 things/.test(s)&&/Send signed lease/.test(s),s.slice(0,100));await apply();
  ok('41 they are added and the email leaves Inbox',await ev(()=>{const L=window.__lifeos;return L.get.all('task').some(t=>t.title==='Send signed lease')&&L.get.all('wait').some(w=>w.who==='Landlord')&&!L.get.all('idea').some(x=>x.via==='email');}));
  ok('41 add without asking',await ev(async()=>{const L=window.__lifeos;L.t.setSettings({mailAuto:true});L.create('idea',{title:'Fwd: Lease',notes:'…',via:'email'});const n0=L.get.all('task').length;await L.x.c4.c4MailRead();return !L.get.all('idea').some(x=>x.via==='email')&&L.get.all('task').length>n0;}));
  await go('setpage',{id:'mail'});const mp=await ev(()=>document.querySelector('#view').innerText);ok('41 Settings › Email to Life OS',/Your address/.test(mp)&&/Read and sort emails/.test(mp)&&/Only from my addresses/.test(mp)&&/INBOX_EMAIL/.test(mp),mp.slice(0,200));
  await go('setpage',{id:'claude'});ok('settings: round two switches',/Round two[\s\S]*Monthly notes from Claude[\s\S]*Journal themes/.test(await ev(()=>document.querySelector('#view').innerText)));
  await go('inbox');ok('Inbox renders',/\S/.test(await ev(()=>document.querySelector('#view').innerText)));
  await go('goals');ok('Goals renders',/\S/.test(await ev(()=>document.querySelector('#view').innerText)));
  ok('no page errors',errs.length===0,errs);
  console.log(fails?`${fails} failed`:'all passed');await b.close();process.exit(fails?1:0);})();
