// v405 · Projects folded into Goals: `bash mk.sh && node test/goalsonly.cjs`
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a),W=n=>p.waitForTimeout(n),go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await W(450);},txt=()=>ev(()=>document.querySelector('.page').innerText);
  // old data converts
  const r=await ev(()=>{const L=window.__lifeos,tk=L.todayK();const T=(t,o)=>L.create('task',Object.assign({title:t,date:null,steps:[],notes:'',repeat:{type:'never'},priority:'normal'},o));
    const top=L.create('goal',{title:'Big outcome',steps:[],track:'linked'});
    const g=L.get.id('zzp')||L.put({id:'zzp',kind:'project',title:'Closeout rollout',area:'Career',steps:[],part:top.id,deadline:'2099-01-01'});
    ['Draft SOP','Train the team','Go live'].forEach((t,i)=>T(t,{part:'zzp',order:i}));
    const m=L.put({id:'zzm',kind:'project',title:'Old steps',steps:[{id:'s1',t:'First',d:true},{id:'s2',t:'Second',d:false}]});
    L.put({id:'del-zzt',kind:'trashed',deletedAt:Date.now(),rec:{id:'zzt',kind:'project',title:'Binned',steps:[]}});L.put(L.get.id('del-zzt').rec);
    return{k:g.kind,tr:g.track,m:[m.kind,m.track,m.steps.length],b:L.get.id('zzt').kind,left:L.get.all('project',{archived:true,every:true}).length,top:top.id};});
  ok('a saved project becomes a goal with its tasks',r.k==='goal'&&r.tr==='linked',r);ok('old steps stay as milestones',r.m.join()==='goal,milestones,2',r.m);ok('a restored one is a goal too',r.b==='goal'&&r.left===0,r);
  await go('plan',{id:'zzp'});let t=await txt();ok('the goal page lists its tasks',/0 of 3 tasks/i.test(t)&&/Draft SOP/.test(t)&&/Big outcome/.test(t),t.slice(0,400));
  await p.screenshot({path:'/tmp/goal.png',fullPage:true});
  await ev(()=>document.querySelector('.gtasks .prow2 .tick-hit button, .gtasks .prow2 .tick-hit *').click());await W(900);t=await txt();ok('ticking one counts toward the goal',/33%/.test(t)&&/1 of 3/.test(t),t.slice(0,200));
  await p.fill('#pt-new','Announce it');await p.press('#pt-new','Enter');await W(500);ok('a task can be added on the page',await ev(()=>window.__lifeos.get.all('task').some(x=>x.title==='Announce it'&&x.part==='zzp')));
  await go('plan',{id:r.top});t=await txt();ok('a goal inside a goal shows and counts',/Closeout rollout/.test(t)&&/25%/.test(t),t.slice(0,300));
  await ev(()=>{const g=window.__lifeos.get.id('zzp');g.paused=true;window.__lifeos.put(g);const x=window.__lifeos.get.all('task').find(q=>q.title==='Go live');x.date=window.__lifeos.todayK();window.__lifeos.put(x);});await go('tasks');ok('tasks in a goal on hold step aside',!/Go live/.test(await txt()));
  // the word is gone
  await ev(()=>window.__lifeos.App.go('projects'));await W(300);ok('an old projects link opens Goals',/Goals/.test(await ev(()=>document.querySelector('.page h1').textContent)));
  for(const [v,o] of [['more'],['goals'],['tasks'],['studio'],['inbox'],['prefs'],['setpage',{id:'nav'}],['setpage',{id:'tasks'}],['setpage',{id:'smart'}],['help'],['area',{name:'Home'}],['area',{name:'Career'}]]){await go(v,o);const m=(await ev(()=>document.body.innerText)).match(/.{0,30}\bprojects?\b.{0,30}/i);ok(`no "project" on ${v}${o?' '+Object.values(o)[0]:''}`,!m,m&&m[0]);}
  for(const s of ['task','goal','habit']){await ev(s=>window.__lifeos.sheets[s](null),s);await W(500);const m=(await ev(()=>[...document.querySelectorAll('.sheet.on')].pop().innerText)).match(/.{0,30}\bprojects?\b.{0,30}/i);ok(`no "project" in the new ${s} sheet`,!m,m&&m[0]);await p.reload();await W(900);}
  ok('no page errors',!errs.length,errs);await b.close();process.exit(fails?1:0);})();
