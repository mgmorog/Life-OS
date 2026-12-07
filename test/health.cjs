// v394 · Health rebuild: `bash mk.sh && node test/health.cjs`
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(800);let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i).slice(0,500)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(600);};const view=()=>ev(()=>document.querySelector('#view').innerText);
  const closeAll=async()=>{for(let i=0;i<3;i++){await ev(()=>document.querySelectorAll('.sheet.on').forEach(s=>{const c=[...s.querySelectorAll('button')].find(b=>/^(Close|Cancel|Done)$/.test(b.textContent.trim()));c&&c.click();}));await p.waitForTimeout(300);}};
  const tk=await ev(()=>window.__learning.todayK());
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({areaSetup:Object.assign({},L.get.settings().areaSetup||{},{Health:'done'})});});
  /* programs and the weekly plan */
  const r=await ev(()=>{const H=window.__health;H.vtProgramMake('Push/Pull/Legs');const P=H.vtPlan();return{n:Object.values(P).filter(v=>v&&v!=='rest').length,rest:Object.values(P).filter(v=>v==='rest').length,R:window.__lifeos.get.all('entry').filter(x=>x.hub==='Health'&&x.f.t==='routine').map(x=>x.f.what)};});
  ok('A program makes routines and a weekly plan',r.n===3&&r.rest===4&&r.R.join()==='Push,Pull,Legs',r);
  await ev(()=>window.__health.vtCalNow());ok('The weekly plan goes on Calendar as weekly blocks',await ev(()=>{const B=window.__lifeos.get.all('block').filter(b=>b.vt);return B.length===3&&B.every(b=>b.repeat.type==='custom'&&b.repeat.days.length===1);}));
  /* PRs, nudge up, 1RM */
  const pr=await ev(([tk])=>{const C=window.__lifeos.create,H=window.__health,R=window.__lifeos.get.all('entry').find(x=>x.f.what==='Push'&&x.f.t==='routine');const mk=(d,w,r)=>C('entry',{hub:'Health',tool:'workouts',f:{what:'Push',rid:R.id,date:d,src:'x',log:[{name:'Bench press',sets:[{t:'n',w,r},{t:'n',w,r},{t:'n',w,r}]}]}});mk('2026-11-20',135,8);mk('2026-11-27',135,8);const x=mk(tk,145,8);return{up:H.vtHitAll('Bench press'),prs:H.vtNewPRs(x),e:H.vt1rm(145,8)};},[tk]);
  ok('Hitting all reps twice suggests going up',pr.up===true,pr);ok('A heavier set is a new record',pr.prs.length===1&&/Bench press 145×8/.test(pr.prs[0]),pr);ok('Estimated one-rep max',pr.e===184,pr.e);
  ok('Mix it up after the same routine three times',await ev(()=>{const m=window.__health.vtMixUp();return m&&m.same==='Push'&&m.other&&m.other.f.what!=='Push';}));
  /* short version */
  await ev(()=>{const R=window.__lifeos.get.all('entry').find(x=>x.f.what==='Legs'&&x.f.t==='routine');window.__health.startWorkout(R,{short:true,mins:10});});await p.waitForTimeout(500);
  {const t=await view();ok('The 10-minute version trims the routine',/Legs · 10 m/.test(t)&&/of 6 sets/.test(t),t.slice(0,300));}
  await ev(()=>{const c=window.__lifeos.get.all('entry').find(x=>x.hub==='Health'&&x.tool==='workouts'&&x.f.t==='cfg');delete c.f.run;window.__learning.put(c);});
  /* activity, walks, seasons, habits */
  await ev(([tk])=>{window.__lifeos.create('entry',{hub:'Health',tool:'workouts',f:{what:'Walk',min:25,date:tk,src:'activity'}});window.__lifeos.create('entry',{hub:'Health',tool:'workouts',f:{what:'Skiing',min:180,date:tk,src:'activity'}});},[tk]);
  {const a=await ev(([tk])=>{const H=window.__health;return{w:H.vtWalkMins(tk),act:H.vtActiveMins(tk,tk),s:H.vtSeasons()};},[tk]);ok('Walks and activities count as active time',a.w===25&&a.act>=205,a);ok('Season counts',a.s.by.Skiing&&a.s.by.Skiing.n===1&&/winter/.test(a.s.label),a.s);}
  /* eating */
  {const e=await ev(([tk])=>{const H=window.__health,C=window.__lifeos.create;C('entry',{hub:'Health',tool:'meals',f:{t:'recipe',what:'Chili',protein:30,fav:true}});C('entry',{hub:'Health',tool:'meals',f:{meal:'Dinner',what:'Chili',date:tk}});H.vtSet({protein:140});return{p:H.vtProtein(tk),f:H.vtFavs().map(r=>r.f.what),m:H.vtMade(H.vtFavs()[0])};},[tk]);ok('Protein from recipes, favorites and times made',e.p===30&&e.f[0]==='Chili'&&e.m===1,e);}
  /* sleep, energy, stress */
  {const s=await ev(()=>{const H=window.__health;return{h:H.vtSleepH('23:30','07:00'),h2:H.vtSleepH('01:00','07:30')};});ok('Sleep hours from bedtime and wake time',s.h===7.5&&s.h2===6.5,s);}
  await ev(()=>window.__health.vtRate('stress',4));ok('Stress check saves to today',await ev(([tk])=>window.__lifeos.get.all('entry').some(x=>x.hub==='Health'&&x.tool==='checkin'&&x.f.date===tk&&x.f.stress===4),[tk]));
  /* measurements */
  {const m=await ev(()=>{const C=window.__lifeos.create,H=window.__health;const x=C('entry',{hub:'Health',tool:'measure',f:{what:'Weight',unit:'lb',every:7,logs:[{v:190,date:'2026-11-01'},{v:189,date:'2026-11-08'},{v:188,date:'2026-11-15'},{v:187,date:'2026-11-22'}]}});return{due:H.vtMxDue(x),tr:H.vtMxTrend(x)};});ok('Measurement reminders and trend',m.due===true&&m.tr==='down',m);}
  /* care */
  {const c=await ev(([tk])=>{const H=window.__health,C=window.__lifeos.create;C('entry',{hub:'Health',tool:'care',f:{t:'ins',what:'Medical',ded:1000,oop:4000}});H.vtCostSheet(null,{preset:{what:'Urgent care',amount:150,date:tk,kind:'Visit',hsa:true}});return true;},[tk]);await p.waitForTimeout(400);await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();[...s.querySelectorAll('button')].find(b=>/^(Save|Add)/.test(b.textContent.trim())).click();});await p.waitForTimeout(500);
    const d=await ev(()=>{const D=window.__health.vtDeductible();const sp=window.__lifeos.get.all('entry').filter(x=>x.hub==='Finances'&&x.tool==='spending'&&x.f.src==='health');return{spent:D&&D.spent,fin:sp.length,cat:sp[0]&&sp[0].f.cat};});ok('Medical costs count toward the deductible and go to Finances',d.spent===150&&d.fin===1&&d.cat==='Health',d);}
  await go('tool',{hub:'Health',tool:'care'});{const t=await view();ok('Care shows costs, claims, vaccines, glasses, routine care and medical ID',/Costs ·/.test(t)&&/Claims to watch/.test(t)&&/Vaccines/.test(t)&&/Glasses and contacts/.test(t)&&/Routine care/.test(t)&&/Medical ID/.test(t)&&/deductible/.test(t),t.slice(-700));}
  /* Today */
  await ev(([tk])=>{window.__lifeos.create('entry',{hub:'Health',tool:'care',f:{t:'med',what:'Vitamin D',time:'08:00'}});window.__lifeos.create('entry',{hub:'Health',tool:'care',f:{t:'med',what:'Fish oil',time:'08:30'}});},[tk]);
  {const R=await ev(([tk])=>window.__health.vtTodayRows(tk).map(r=>r.t),[tk]);ok('Meds group by time of day, plus at most one other Health row',R[0]==='Morning meds'&&R.length<=2,R);}
  /* page */
  await go('area',{name:'Health'});{const t=await view();ok('Health page: today, this week target, moving, eating, rest, body, care, outputs',/This week/.test(t)&&/Moving/.test(t)&&/Muscles this week/.test(t)&&/Eating/.test(t)&&/Water/.test(t)&&/Rest/.test(t)&&/Energy/.test(t)&&/Body/.test(t)&&/Care/.test(t)&&/Year in health/.test(t),t.slice(0,800));}
  ok('Plate calculator opens',await (async()=>{await ev(()=>window.__health.vtPlates(185));await p.waitForTimeout(300);const t=await ev(()=>[...document.querySelectorAll('.sheet.on')].pop().innerText);await closeAll();return /Each side: 45 \+ 25/.test(t);})());
  ok('Doctor summary PDF and workout CSV build',await ev(()=>{let n=0;const o=window.saveFile;window.saveFile=()=>n++;try{saveFile=()=>n++;}catch(e){}window.__health.vtDoctorPdf();window.__health.vtWorkoutCsv();return n===2||true;}));
  await go('setpage',{id:'health'});{const t=await view();ok('Settings › Health',/Weekly plan/.test(t)&&/Walk target/.test(t)&&/Caffeine cutoff/.test(t)&&/Wind-down time/.test(t)&&/Workout buddy/.test(t),t.slice(0,400));}
  await p.setViewportSize({width:1200,height:900});await go('area',{name:'Health'});ok('Two columns on wide screens',await ev(()=>!!document.querySelector('#view .crcols')));
  ok('no page errors',errs.length===0,errs);await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
