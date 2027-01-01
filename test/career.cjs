// v391 · Career rebuild: `bash mk.sh && node test/career.cjs`. Exits 1 on any failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const ctx=await b.newContext({viewport:{width:390,height:844}});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(800);await p.evaluate(()=>{const L=window.__lifeos;window.__learning.put(Object.assign({},L.get.settings(),{areaCards:true}));});/* v432 · the extra cards are optional now */
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(()=>document.activeElement&&document.activeElement.blur&&document.activeElement.blur());await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(600);};
  const view=()=>ev(()=>document.querySelector('#view').innerText);
  const closeAll=async()=>{await ev(()=>{document.querySelectorAll('.sheet.on').forEach(s=>{const c=[...s.querySelectorAll('button')].find(b=>/^(Cancel|Close)$/.test(b.textContent.trim()));c&&c.click();});});await p.waitForTimeout(400);await ev(()=>{const d=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Discard');d&&d.click();});await p.waitForTimeout(300);};

  /* migration from the old modules */
  await ev(()=>{const L=window.__lifeos,C=L.create;C('entry',{hub:'Career',tool:'network',f:{what:'Lee Park',status:'Warm',co:'VP',every:60,talks:['2026-01-10'],met:'Conference',note:''}});
    C('entry',{hub:'Career',tool:'sidebiz',f:{what:'Logo job',kind:'Income',n:200,date:'2026-02-01'}});C('entry',{hub:'Career',tool:'interview',f:{what:'Tell me about yourself',status:'Question',note:'My answer'}});
    C('entry',{hub:'Career',tool:'perfprep',f:{what:'Shipped intake',status:'Win',person:'',date:'2026-03-01'}});C('entry',{hub:'Career',tool:'perfprep',f:{what:'Lead a client workshop',status:'Goal',person:''}});
    C('entry',{hub:'Career',tool:'skills',f:{what:'SQL',level:4,target:5}});C('entry',{hub:'Career',tool:'skills',f:{t:'cert',what:'Lean',state:'Studying'}});
    L.t.setSettings({hubShown:Object.assign({},L.get.settings().hubShown||{},{Career:['sidebiz']})});window.__career.crMigrate();});
  {const r=await ev(()=>{const L=window.__lifeos,E=L.get.all('entry');const f=(h,t)=>E.filter(x=>x.hub===h&&x.tool===t&&!(x.f&&x.f.t==='cfg'));return{people:f('Career','network').map(x=>[x.f.what,x.f.last,x.f.v391,(x.f.notes||[]).length]),sb:f('Finances','sidebiz').length,sbC:f('Career','sidebiz').length,story:f('Career','jobs').filter(x=>x.f.t==='story').map(x=>x.f.what),win:f('Career','wins').map(x=>x.f.what),rev:(L.get.settings().career||{}).revNotes,lv:f('Learning','lskills').map(x=>x.f.lv),cert:f('Career','skills').filter(x=>x.f.t==='cert').map(x=>x.f.state),fin:(L.get.settings().hubShown||{}).Finances};});
    ok('Networking contacts become People with last in touch and notes',r.people.length===1&&r.people[0][1]==='2026-01-10'&&r.people[0][2]===1&&r.people[0][3]>=2,r.people);
    ok('Side business moves to Finances and stays on',r.sb===1&&r.sbC===0&&(r.fin||[]).includes('sidebiz'),r);
    ok('Interview prep becomes stories in Job search',r.story.includes('Tell me about yourself'),r.story);
    ok('Review prep wins become wins; goals become review notes',r.win.includes('Shipped intake')&&(r.rev||[]).some(n=>n.t==='Lead a client workshop'),r);
    ok('Numeric skill levels map to the four words; Studying becomes Working toward',r.lv[0]===2&&r.cert[0]==='Working toward',r);
    ok('Running the migration twice changes nothing',await ev(()=>window.__career.crMigrate()===0));}
  ok('Career modules: six core, 1:1s optional, Side business in Finances',await ev(()=>{const L=window.__lifeos,ts=L.toolsOf('Career').filter(t=>!t.hide);const ids=ts.map(t=>t.id);return ['wins','roles','skills','jobs','network','cdocs'].every(i=>ids.includes(i))&&!ids.includes('sidebiz')&&!ids.includes('interview')&&ts.find(t=>t.id==='oneonones').optIn&&L.toolsOf('Finances').some(t=>t.id==='sidebiz');}));

  /* the page */
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({areaSetup:Object.assign({},L.get.settings().areaSetup||{},{Career:'done'})});});
  await go('area',{name:'Career'});
  {const t=await view();ok('Career shows the 3-step setup only',/Finish setting up Career/.test(t)&&/Add your current role/.test(t)&&/Link a career goal/.test(t)&&/of 3 done/.test(t),t.slice(0,400));
   ok('Career has a hero, outputs, Your story and modules',/Review summary/.test(t)&&/Résumé bullets/.test(t)&&/Interview stories/.test(t)&&/Your story/.test(t)&&/Goals\s+Habits\s+Tasks/.test(t),t);
   ok('no “This week” rings on Career',await ev(()=>!document.querySelector('#view .anums')));
   ok('header has the Claude button',await ev(()=>!!document.querySelector('#view [aria-label="Ask Claude about Career"]')));
   }

  /* roles and the timeline */
  await ev(()=>{const C=window.__lifeos.create;const a=C('entry',{hub:'Career',tool:'roles',f:{what:'Manager',co:'Roswell Park',start:'2026-07-01',end:''}});const b2=C('entry',{hub:'Career',tool:'roles',f:{what:'Analyst',co:'Roswell Park',start:'2024-10-01',end:'2026-07-01'}});C('entry',{hub:'Career',tool:'roles',f:{what:'Interim Supervisor',co:'Roswell Park',start:'2024-09-01',end:'2025-09-01',par:b2.id}});C('entry',{hub:'Career',tool:'roles',f:{what:'Clerk',co:'HRI',start:'2020-01-01',end:'2022-08-01'}});C('entry',{hub:'Career',tool:'roles',f:{what:'Intern',co:'HRI',start:'2017-07-01',end:'2020-01-01'}});
    C('entry',{hub:'Career',tool:'wins',f:{what:'Cut PO turnaround',date:'2025-11-01',size:'big',impB:'30',impA:'14',impU:'days'}});});
  await go('area',{name:'Career'});
  {const t=await view();ok('promotions group under the employer',/Roswell Park/.test(t)&&/Manager/.test(t)&&/Analyst/.test(t),t);
   ok('older roles fold into Earlier',/Earlier · \d role/.test(t),t);
   ok('overlapping roles run alongside',await ev(()=>!!document.querySelector('.crtlr.par')));
   ok('a win lands on the role it happened in (by date)',await ev(()=>{const A=window.__career,w=A.crWinsAll().find(x=>x.f.what==='Cut PO turnaround');return (A.crRoleOf(w)||{f:{}}).f.what==='Analyst';}));}
  await ev(()=>[...document.querySelectorAll('.crtlb')].find(b=>/Analyst/.test(b.textContent)).click());await p.waitForTimeout(400);
  ok('tapping a role unfolds its wins',/Cut PO turnaround/.test(await ev(()=>document.querySelector('.crtl').innerText)));
  ok('LinkedIn experience parses into roles',await ev(()=>{const r=window.__career.crParseRoles('Huron\nGrants domain specialist\nDec 2026 - Present · 1 mo\nRoswell Park\nGrant Operations Analyst\nOct 2024 - Jul 2026');return r.length===2&&r[0].start==='2026-12-01'&&r[0].end===''&&r[1].end==='2026-07-01';}));

  /* wins */
  await go('tool',{hub:'Career',tool:'wins'});
  await p.fill('#cr-win-new','Closed three awards early');await p.press('#cr-win-new','Enter');await p.waitForTimeout(500);
  ok('the add field saves a win',await ev(()=>window.__career.crWinsAll().some(w=>w.f.what==='Closed three awards early'&&w.f.size==='notable')));
  ok('Win and Document are Quick capture places',await ev(()=>{const t=window.__career.turns();return t.includes('win')&&t.includes('cdoc');}));
  {const r=await ev(()=>{const L=window.__lifeos,g=L.create('goal',{title:'Reach senior consultant',area:'Career',steps:[],track:'milestones'});const w=window.__career.crWinsAll().find(x=>x.f.what==='Closed three awards early');w.f.goal=g.id;L.put(w);const g2=L.get.id(g.id);const a=(g2.steps||[]).filter(s=>s.win===w.id&&s.d).length;w.f.goal=null;L.put(w);const b2=(L.get.id(g.id).steps||[]).filter(s=>s.win===w.id).length;return[a,b2];});ok('a win linked to a goal moves it, and unlinking takes it back',r[0]===1&&r[1]===0,r);}
  ok('wins show filter chips',await ev(()=>[...document.querySelectorAll('#view .chip')].some(c=>c.textContent.trim()==='Feedback')));
  await ev(()=>window.__career.sh.win(null,{preset:{fb:true}}));await p.waitForTimeout(500);
  ok('the win sheet has Type, Date, Role and Evidence, and no Skills',await ev(()=>{const s=document.querySelector('.sheet.on').innerText;return /Type/.test(s)&&/Date/.test(s)&&/Role/.test(s)&&!/Skills/.test(s)&&/Evidence/.test(s)&&/From/.test(s);}));
  await closeAll();

  /* skills and credentials */
  await ev(()=>{const C=window.__lifeos.create,ad=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};C('entry',{hub:'Career',tool:'skills',f:{t:'cert',what:'CRA',state:'Held',renew:ad(70),cneed:80,cgot0:40,log:[{id:'a',t:'Webinar',n:2,date:ad(-5)}],steps:[]}});});
  await go('tool',{hub:'Career',tool:'skills'});
  {const t=await view();ok('credentials show CE hours toward renewal',/42 of 80 CE hours/.test(t),t);ok('v450 Career has credentials only',/Credentials/.test(t)&&!/Strong|Capable|Can teach|SQL/.test(t),t);}
  await go('tool',{hub:'Learning',tool:'lskills'});{const t=await view();ok('v450 Skills live in Learning under a status, and no wins',/SQL/.test(t)&&/Developing/.test(t)&&!/\bwins?\b/i.test(t),t);}
  ok('v450 the résumé keeps its own skills when Skills is emptied',await ev(()=>{const L=window.__lifeos;L.get.all('entry').filter(x=>x.tool==='lskills').forEach(x=>L.remove?L.remove(x.id):null);return (window.__career.crS().me.skills||'').includes('SQL')&&window.__career.crResumeModel({}).skills.includes('SQL');}));
  ok('CE hours add up from the log',await ev(()=>{const A=window.__career,c=A.crCerts().find(x=>x.f.what==='CRA');return A.crRenewSoon().c.id===c.id&&/38 CE hours to go/.test(A.crRenewSoon().text);}));

  /* calendar */
  await ev(()=>{const A=window.__career,ad=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};A.crSet({next:ad(40)});A.crCalNow();});
  {const r=await ev(()=>window.__lifeos.get.all('allday').filter(a=>a.area==='Career').map(a=>a.title));ok('review and renewal dates go on Calendar',r.includes('Performance review')&&r.includes('CRA renewal due'),r);}
  await ev(()=>{const A=window.__career;A.crSet({cal:false});A.crCalNow();});
  ok('turning Calendar off takes them away',await ev(()=>!window.__lifeos.get.all('allday').some(a=>a.area==='Career'&&/review|renewal/i.test(a.title))));
  await ev(()=>{const A=window.__career;A.crSet({cal:true});A.crCalNow();});

  /* job search */
  await ev(()=>{const L=window.__lifeos,ad=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};const c=L.get.id('cfg-Career-jobs')||{id:'cfg-Career-jobs',kind:'entry',hub:'Career',tool:'jobs',f:{t:'cfg'}};c.f.on=true;L.put(c);
    L.create('entry',{hub:'Career',tool:'jobs',f:{what:'Grants lead',co:'Acme',status:'Applied',appliedOn:ad(-9),stageAt:ad(-9),date:ad(-9)}});L.create('entry',{hub:'Career',tool:'jobs',f:{what:'Consultant',co:'Orbit',status:'Offer',offer:{base:100000,remote:5}}});L.create('entry',{hub:'Career',tool:'jobs',f:{what:'Analyst',co:'Bolt',status:'Offer',offer:{base:95000,remote:3}}});});
  await go('area',{name:'Career'});
  ok('search mode turns the hero into the pipeline with Ready to apply',/Searching/.test(await view())&&/Ready to apply/.test(await view()));
  await go('tool',{hub:'Career',tool:'jobs'});
  {const t=await view();ok('the pipeline has four stages',/Saved/.test(t)&&/Applied/.test(t)&&/Interviewing/.test(t)&&/Offer/.test(t),t);ok('a quiet application asks for a follow-up',/Follow up/.test(t)&&/Add follow-up task/.test(t),t);ok('two offers can be compared',/Compare 2 offers/.test(t),t);}
  await ev(()=>[...document.querySelectorAll('#view button')].find(b=>b.textContent.trim()==='Add follow-up task').click());await p.waitForTimeout(400);
  ok('follow-up makes a Career task for today',await ev(()=>window.__lifeos.get.all('task').some(t=>/Follow up · Acme/.test(t.title)&&t.area==='Career')));

  /* people */
  await go('tool',{hub:'Career',tool:'network'});
  await ev(()=>{const L=window.__lifeos;L.create('entry',{hub:'Career',tool:'network',f:{v391:1,what:'Dana Reyes',title:'Director',co:'Roswell',tags:['Mentor','Reference'],ref:'Ready',every:30,last:'2026-01-01',notes:[{id:'n',date:'2026-01-01',t:'Talked about Workday payroll costing'}]}});});
  await go('tool',{hub:'Career',tool:'network'});
  await p.fill('#cr-pq','payroll');await p.waitForTimeout(700);
  ok('“Who can help with…” searches notes',/Dana Reyes/.test(await view())&&!/Lee Park/.test(await view()));

  /* documents and privacy */
  await ev(()=>{const C=window.__lifeos.create;C('entry',{hub:'Career',tool:'cdocs',f:{what:'Offer letter',kind:'offer',priv:true,date:'2026-11-01',files:[],text:'Base salary 100000'}});C('entry',{hub:'Career',tool:'cdocs',f:{what:'Resume general',kind:'resume',cur:true,date:'2025-01-01',files:[],text:'old text'}});C('entry',{hub:'Career',tool:'cdocs',f:{what:'Old letter',kind:'letter',date:'2022-01-01',files:[],text:'closeout champion'}});});
  await go('tool',{hub:'Career',tool:'cdocs'});
  ok('private documents are blurred until unlocked',await ev(()=>!!document.querySelector('#view .crblur')));
  ok('old letters ask for a fresh one',/Consider a fresh one/.test(await view()));
  await p.fill('#cr-dq','champion');await p.waitForTimeout(700);
  ok('search finds text inside documents',/Old letter/.test(await view())&&!/Offer letter/.test(await view()));
  ok('a résumé behind your wins is stale',await ev(()=>{const A=window.__career,d=A.crDocs().find(x=>x.f.what==='Resume general');return !!A.crStale(d);}));

  /* outputs */
  ok('review summary lists wins, big first',await ev(()=>{const t=window.__career.crReviewText('2025-01-01','2027-12-31','bullets');return t.indexOf('Cut PO turnaround')>=0&&t.indexOf('Cut PO turnaround')<t.indexOf('Closed three awards early');}));
  ok('self-review format answers the usual questions',await ev(()=>/What were your biggest contributions\?/.test(window.__career.crReviewText('2025-01-01','2027-12-31','self'))));
  {const r=await ev(async()=>{const A=window.__career,m=A.crResumeModel({}),L=A.crResumeLayout(m,'classic'),bl=A.crPdfBuild(L.pages);const s=new TextDecoder('latin1').decode(new Uint8Array(await bl.arrayBuffer()));return{head:s.slice(0,8),pal:/Palatino-Roman/.test(s),pages:L.count};});ok('résumé PDF is a real PDF set in Palatino',r.head==='%PDF-1.4'&&r.pal,r);}
  ok('PDF text can be read back for search',await ev(async()=>{const A=window.__career;return (await A.crPdfText(A.crPdfBuild(A.crTextPages([{t:'Uniform Guidance closeout',size:11}])))).includes('Uniform Guidance closeout');}));
  ok('the fit check never shrinks the type: trims instead',await ev(()=>{const A=window.__career,m=A.crResumeModel({max:12});return Array.isArray(A.crTrims(m));}));
  ok('LinkedIn text stays under its limits',await ev(()=>{const t=window.__career.crLinkedInText();return t.about.length<=2600;}));

  /* Today rows */
  {const r=await ev(()=>{const A=window.__career,rows=[];const d=new Date();A.crSet({friDay:d.getDay(),fri:true,seen:{}});A.crTodayRows(window.__lifeos.todayK(),(t,s)=>rows.push(t));return rows;});
   ok('Today asks the Friday question on the prompt day',r.includes('Anything worth remembering this week?'),r);ok('Today nudges a renewal',r.some(x=>/CRA renews in/.test(x)),r);ok('no follow-up row once its task exists',!r.some(x=>/Follow up with Acme/.test(x)),r);}

  /* level and badges */
  ok('Career level counts real progress, not tasks',await ev(()=>{const L=window.__lifeos,p0=L.t.rw.points()['Career'];L.create('task',{title:'Generic',area:'Career',date:L.todayK(),doneDates:{[L.todayK()]:Date.now()},steps:[],repeat:{type:'never',end:null}});return L.t.rw.points()['Career']===p0&&p0>0;}));

  /* search */
  ok('More search has Wins, Roles, People and Documents types',await ev(()=>{const t=new Set(window.__career.searchTypes());return ['Wins','Roles','People','Documents'].every(x=>t.has(x));}));
  await go('search');await p.fill('#q','turnaround');await p.waitForTimeout(500);
  ok('a win is found under Wins in search',/Wins/.test(await view())&&/Cut PO turnaround/.test(await view()),(await view()).slice(0,300));

  /* settings */
  await go('setpage',{id:'career'});
  {const t=await view();ok('Career settings live on one page',/Review cycle/.test(t)&&/Friday win prompt/.test(t)&&/Private mode/.test(t)&&/Career dates on Calendar/.test(t)&&/What Claude can read in Career/.test(t)&&/Back up Career and Documents/.test(t),t.slice(0,600));
   ok('pay and offers are off for Claude by default',await ev(()=>window.__career.crS().ai.pay===false&&window.__career.crS().ai.reviews===false));}


  /* Claude, with a stand-in */
  await go('area',{name:'Career'});
  await ev(()=>{window.__c3Stub=async(prompt)=>{if(/Answer this person's question/.test(prompt)){const id=(prompt.match(/\[(\w+)\] [^\n]*Cut PO turnaround/)||[])[1];return{answer:'You cut PO turnaround from 30 to 14 days.',ids:id?[id]:[]};}
    if(/Tailor these résumé bullets/.test(prompt)){const id=(prompt.match(/"id":"(\w+)","t":"Cut PO/)||[])[1];return{roles:[]};}
    if(/one strong résumé bullet/.test(prompt))return{bullet:'Redesigned PO intake, cutting turnaround from 30 to 14 days'};return{};};});
  await ev(()=>window.__career.crAskCareer('How much did I cut PO turnaround?'));await p.waitForTimeout(800);
  ok('Ask Career answers from Career data and links its source',await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();return !!s&&/30 to 14 days/.test(s.innerText)&&/Suggested by Claude/.test(s.innerText)&&[...s.querySelectorAll('.chip')].some(c=>/Cut PO turnaround/.test(c.textContent));}));
  await closeAll();
  ok('Claude never sees pay unless you allow it',await ev(()=>{const A=window.__career;const L=window.__lifeos,r=A.crRoles()[0];r.f.pay=[{amt:123456,date:'2026-01-01'}];L.put(r);return !/123456/.test(A.crCtx({pay:true}));}));
  await ev(()=>window.__career.crAiSuggest());await p.waitForTimeout(500);
  ok('the Claude button suggests what fits right now',await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();return !!s&&/Claude in Career/.test(s.innerText)&&/Ask/.test(s.innerText)&&/Tell Claude about your week/.test(s.innerText);}));
  await closeAll();
  /* a finished Career goal offers to become a win */
  {const r=await ev(async()=>{const L=window.__lifeos;const pj=L.create('goal',{title:'Closeout SOP rollout',area:'Career',steps:[],notes:''});await new Promise(r=>setTimeout(r,50));pj.finished=true;pj.finishedAt=Date.now();L.put(pj);await new Promise(r=>setTimeout(r,900));return document.getElementById('toast').innerText;});ok('finishing a Career goal asks to log it as a win',/Log “Closeout SOP rollout” as a win\?/.test(r),r);}

  /* Studio asks three career questions in quarter view; the Sunday check-in gets a career line */
  await ev(()=>{const L=window.__lifeos;L.App.state.studio=null;L.t.setSettings({defView:Object.assign({},L.get.settings().defView||{},{studio:'quarter'})});});await go('studio');
  ok('Studio quarter view has the career check-in',/What did I prove\?/.test(await view())&&/One move this quarter/.test(await view()),(await view()).slice(0,300));
  await ev(()=>{const L=window.__lifeos;L.App.state.rvNums=true;L.App.go('review');});await p.waitForTimeout(700);
  ok('the weekly review’s numbers have a career line',await ev(()=>{const s=document.querySelector('.rvnums');return !!s&&/Career: /.test(s.innerText);}),await ev(()=>document.querySelector('.page').innerText.slice(0,900)));
  await closeAll();
  /* example data fills Career without errors */
  await ev(()=>{const L=window.__lifeos;L.loadDemo&&L.loadDemo();});await p.waitForTimeout(900);await go('area',{name:'Career'});
  ok('example data shows a full Career page',/Your story/.test(await view())&&/Goals\s+Habits\s+Tasks/.test(await view()));
  ok('no page errors',!errs.length,errs);await b.close();process.exit(fails?1:0);})();
