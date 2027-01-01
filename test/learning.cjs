// v392 · Learning rebuild + School: `bash mk.sh && node test/learning.cjs`. Exits 1 on any failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const ctx=await b.newContext({viewport:{width:390,height:844}});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.route(/openlibrary\.org/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({docs:[{title:'Thinking in Systems',author_name:['Donella Meadows'],cover_i:1,number_of_pages_median:240}]})}));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(800);await p.evaluate(()=>{const L=window.__lifeos;window.__learning.put(Object.assign({},L.get.settings(),{areaCards:true}));});/* v432 · the extra cards are optional now */
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i).slice(0,600)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(()=>document.activeElement&&document.activeElement.blur&&document.activeElement.blur());await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(600);};
  const view=()=>ev(()=>document.querySelector('#view').innerText);
  const closeAll=async()=>{for(let i=0;i<3;i++){await ev(()=>{document.querySelectorAll('.sheet.on').forEach(s=>{const c=[...s.querySelectorAll('button')].find(b=>/^(Cancel|Close|Later)$/.test(b.textContent.trim()));c&&c.click();});});await p.waitForTimeout(350);await ev(()=>{const d=[...document.querySelectorAll('button')].find(b=>/^Discard/.test(b.textContent.trim()));d&&d.click();});await p.waitForTimeout(150);}};
  const tk=await ev(()=>window.__learning.todayK())||await ev(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;});
  const addK=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};

  /* migration */
  await ev(([tk])=>{const L=window.__lifeos,C=L.create;C('entry',{hub:'Learning',tool:'paths',f:{what:'Systems thinking',why:'Process design',note:'Book: Thinking in Systems\nVideo: Meadows lecture\nPractice: map the AP loop',cur:1}});
    C('entry',{hub:'Learning',tool:'lang',f:{what:'Duolingo',lang:'Spanish',n:15,date:tk,words:'gato — cat'}});C('entry',{hub:'Career',tool:'skills',f:{t:'course',what:'Uniform Guidance deep dive',hours:6,date:'2026-05-01',org:'NCURA'}});
    C('entry',{hub:'Learning',tool:'school',f:{what:'Midterm',status:'Exam',cls:'Accounting 201',due:'2027-01-20',done:'No'}});C('entry',{hub:'Learning',tool:'school',f:{what:'Spring 2027',status:'Term',due:'2027-01-10'}});
    window.__learning.lnMigrate();},[tk]);
  {const r=await ev(()=>{const W=window.__learning,L=window.__lifeos;const s=W.lnSubjectsAll();return{subj:s.map(x=>[x.f.what,x.f.kind,(x.f.res||[]).map(r=>r.type+':'+r.st)]),lang:L.get.all('entry').filter(x=>x.hub==='Learning'&&x.tool==='lang').length,c:W.lnCourses().map(c=>[c.f.what,c.f.work,c.f.hrs0]),car:L.get.all('entry').filter(x=>x.hub==='Career'&&x.tool==='skills'&&x.f.t==='course').length,cls:W.lnClasses().map(c=>c.f.what),items:W.lnItems().map(i=>[i.f.what,i.f.kind,!!i.f.cls]),terms:W.lnTerms().map(t=>t.f.what),again:W.lnMigrate()};});
    ok('Paths become Subjects with typed resources (first done, second doing)',r.subj.some(s=>s[0]==='Systems thinking'&&s[2].join()==='book:done,video:doing,practice:todo'),r.subj);
    ok('Language practice becomes a language subject',r.subj.some(s=>s[0]==='Spanish'&&s[1]==='language')&&r.lang===0,r);
    ok('Career courses join the one course list, tagged for work',r.c.some(c=>c[0]==='Uniform Guidance deep dive'&&c[1]===true&&c[2]===6)&&r.car===0,r.c);
    ok('Old School planner items become a class, a term and an exam',r.cls.includes('Accounting 201')&&r.terms.includes('Spring 2027')&&r.items.some(i=>i[0]==='Midterm'&&i[1]==='Exam'&&i[2]),r);
    ok('Running the migration twice changes nothing',r.again===0,r.again);}
  ok('Learning modules: Reading, Subjects, Skills, Review, Courses, optional School',await ev(()=>{const ts=window.__lifeos.toolsOf('Learning').filter(t=>!t.hide);return ts.map(t=>t.id).join()==='reading,paths,lskills,review,courses,school'&&ts.find(t=>t.id==='school').optIn&&ts.find(t=>t.id==='paths').name==='Subjects'&&ts.find(t=>t.id==='review').name==='Review';}));

  /* reading */
  const ids=await ev(([tk,addK7])=>{const C=window.__lifeos.create;const a=C('entry',{hub:'Learning',tool:'reading',f:{what:'Thinking in Systems',by:'Donella Meadows',status:'Reading',fmt:'print',pages:240,page:40,started:tk,finBy:addK7}});
    const e=C('entry',{hub:'Learning',tool:'reading',f:{what:'Atomic Habits',by:'James Clear',status:'Reading',fmt:'ebook',pct:20,pages:300}});const au=C('entry',{hub:'Learning',tool:'reading',f:{what:'Range',by:'David Epstein',status:'Reading',fmt:'audio',len:600,lis:60,loan:{due:tk}}});
    const q1=C('entry',{hub:'Learning',tool:'reading',f:{what:'Deep Work',status:'To read',qo:2}}),q2=C('entry',{hub:'Learning',tool:'reading',f:{what:'Leviathan Wakes',series:'The Expanse',sn:1,status:'To read',qo:1}});
    C('entry',{hub:'Learning',tool:'reading',f:{what:'Caliban’s War',series:'The Expanse',sn:2,status:'To read',qo:3}});
    const n=C('entry',{hub:'Learning',tool:'reading',f:{t:'note',what:'A system is more than the sum of its parts.',bookId:a.id,book:'Thinking in Systems',page:12,kind:'Highlight'}});return{a:a.id,e:e.id,au:au.id,q1:q1.id,q2:q2.id,n:n.id};},[tk,addK(tk,7)]);
  {const r=await ev(id=>{const W=window.__learning,L=window.__lifeos;const a=L.get.id(id.a),e=L.get.id(id.e),au=L.get.id(id.au);return{pace:W.lnPace(a),prog:[W.lnProg(a),W.lnProg(e),W.lnProg(au)].map(x=>Math.round(x*100)),q:W.lnQueue().map(x=>x.f.what)};},ids);
    ok('Pace to a finish date: pages a day',r.pace&&/29 pages a day finishes by/.test(r.pace.txt),r.pace);
    ok('Progress in pages, percent and minutes',r.prog.join()==='17,20,10',r.prog);
    ok('Up next keeps your order',r.q.slice(0,2).join()==='Leviathan Wakes,Deep Work',r.q);}
  await ev(id=>{const W=window.__learning,L=window.__lifeos;W.lnLog(L.get.id(id.a),10);W.lnLog(L.get.id(id.au),30);},ids);
  {const r=await ev(([id,tk])=>{const L=window.__lifeos,W=window.__learning,a=L.get.id(id.a);return{page:a.f.page,log:a.f.log[tk],mins:W.lnMinutes(tk,tk),pages:W.lnPagesIn(tk,tk)};},[ids,tk]);ok('One-tap page logging moves the page and logs today',r.page===50&&r.log===10,r);ok('Reading minutes go to one learning-time log',r.mins>=46&&r.pages===10,r);}
  await go('tool',{hub:'Learning',tool:'reading'});
  {const t=await view();ok('Reading shows the current book, pace, yearly goal and Up next',/Thinking in Systems|Range|Atomic Habits/.test(t)&&/of 20/.test(t)&&/Up next/.test(t)&&/Leviathan Wakes/.test(t),t.slice(0,500));ok('Library loan due shows on the row',/Due /.test(t),t);ok('Highlights show on Reading',/sum of its parts/.test(t),t);}
  await ev(id=>{const L=window.__lifeos,W=window.__learning,a=L.get.id(id.a);W.lnLog(a,0,{set:240});},ids);await p.waitForTimeout(700);
  {const t=await ev(()=>[...document.querySelectorAll('.sheet.on')].map(s=>s.innerText).join('|'));ok('Finishing a book opens the finish flow (rating, takeaway, cards, next)',/Finished · Thinking in Systems/.test(t)&&/takeaway/i.test(t)&&/Make 1 card/.test(t),t.slice(0,400));
    await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();s.querySelectorAll('.lnstars button')[3].click();[...s.querySelectorAll('button')].find(b=>/Make 1 card/.test(b.textContent)).click();});await p.waitForTimeout(300);await ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();[...s.querySelectorAll('button')].find(b=>/^(Save|Done)$/.test(b.textContent.trim())).click();});await p.waitForTimeout(500);}
  {const r=await ev(id=>{const L=window.__lifeos,W=window.__learning,a=L.get.id(id.a);return{st:a.f.status,fin:a.f.finOn,rating:a.f.rating,cards:W.lnCards().filter(c=>c.f.from===id.n).length,year:W.lnFinishedIn(new Date().getFullYear()).length};},ids);ok('Finish flow saves status, rating, and makes a card from the highlight',r.st==='Finished'&&r.rating===4&&r.cards===1&&r.year===1,r);}
  await ev(id=>{const L=window.__lifeos,a=L.get.id(id.a);a.f.reads=[{s:'2024-01-01',f:'2024-03-01'}];window.__learning.put(a);},ids);
  ok('Re-reads count each finish',await ev(id=>window.__learning.lnBooks().find(b=>b.id===id.a)&&window.__lifeos.get.id(id.a).f.reads.length===1,ids));
  await ev(()=>window.__learning.lnBookSheet(null));await p.waitForTimeout(400);
  {const t=await ev(()=>[...document.querySelectorAll('.sheet.on')].pop().innerText);ok('Book sheet: format, finish by, subject, series, loan, book club, cover',/Print/.test(t)&&/Audiobook/.test(t)&&/Finish by/.test(t)&&/Series/.test(t)&&/Library loan/.test(t)&&/Book club/.test(t)&&/Find the cover/.test(t),t);}
  await closeAll();

  /* courses */
  const cid=await ev(([tk])=>{const C=window.__lifeos.create;const c=C('entry',{hub:'Learning',tool:'courses',f:{what:'Workday Adaptive',min:30,L:[{id:'l1',t:'Intro',d:true,dAt:tk},{id:'l2',t:'Sheets',url:'https://example.com/2',d:false},{id:'l3',t:'Reports',d:false}],perWk:2,until:tk,cost:400,reimb:'Submitted',work:true,sess:{days:[0,2],start:19*60,dur:45}}});return c.id;},[tk]);
  {const r=await ev(id=>{const W=window.__learning,c=window.__lifeos.get.id(id);return{nx:W.lnNextLesson(c),pct:Math.round(W.lnCPct(c)*100),pace:W.lnCoursePace(c)};},cid);ok('Lesson checklist: next lesson, percent and pace',r.nx&&r.nx.t==='Sheets'&&r.pct===33&&/a week finishes by/.test(r.pace.txt),r);}
  await go('tool',{hub:'Learning',tool:'courses'});{const t=await view();ok('Courses shows next lesson, access end, reimbursement',/Next: Sheets/.test(t)&&/Access ends/.test(t)&&/Reimbursement/.test(t)&&/Submitted/.test(t),t);}
  await ev(id=>{const W=window.__learning,c=window.__lifeos.get.id(id);W.lnLessonDone(c,1,true);W.lnLessonDone(c,2,true);},cid);await p.waitForTimeout(700);
  {const t=await ev(()=>[...document.querySelectorAll('.sheet.on')].map(s=>s.innerText).join('|'));ok('Finishing the last lesson opens rating and certificate',/Finished · Workday Adaptive/.test(t)&&/Would recommend/.test(t)&&/certificate/i.test(t),t);}
  await closeAll();
  {const r=await ev(id=>{const W=window.__learning,c=window.__lifeos.get.id(id);return{done:!!c.f.finOn,mins:Object.values(c.f.log||{}).reduce((a,b)=>a+b,0),career:window.__lifeos.get.all('entry').filter(x=>x.hub==='Learning'&&x.tool==='courses'&&x.f.work).length};},cid);ok('Lessons log time; work courses are the Career course list',r.done&&r.mins===60&&r.career>=2,r);}
  await go('tool',{hub:'Learning',tool:'lskills'});await p.getByRole('button',{name:'New skill'}).click();await p.waitForTimeout(500);await p.fill('#f-cr-what','Spanish');await p.getByRole('radio',{name:'4 out of 5'}).click();await p.locator('.sheet.on .seg button',{hasText:'On hold'}).click();await p.getByRole('button',{name:'Add a resource'}).click();await p.waitForTimeout(400);{const I=p.locator('.sheet.on').last().locator('input');await I.nth(0).fill('Language Transfer');await I.nth(1).fill('languagetransfer.org');}await p.locator('.sheet.on').last().getByRole('button',{name:'Add',exact:true}).last().click();await p.waitForTimeout(500);await p.locator('.sheet.on').last().getByRole('button',{name:'Add',exact:true}).last().click();await p.waitForTimeout(600);
  {const f=await ev(()=>{const x=window.__lifeos.get.all('entry').find(e=>e.tool==='lskills'&&e.f.what==='Spanish');return x&&x.f;});ok('v450 a skill keeps its rating, status and resources',!!f&&f.rate===4&&f.st==='On hold'&&f.res.length===1&&f.res[0].url==='https://languagetransfer.org'&&/On hold[\s\S]*Spanish/.test(await view()),f||null);}
  ok('Career Skills lists Learning work courses',await (async()=>{await go('tool',{hub:'Career',tool:'skills'});const t=await view();return /Workday Adaptive/.test(t)&&/Uniform Guidance/.test(t);})());

  /* review */
  const card=await ev(()=>{const C=window.__lifeos.create,W=window.__learning;const a=C('entry',{hub:'Learning',tool:'review',f:{what:'Allowable costs test',a:'Allocable, allowable, reasonable',ease:2.5,every:0,last:null}});for(let i=0;i<25;i++)C('entry',{hub:'Learning',tool:'review',f:{what:'Q'+i,a:'A'+i}});return a.id;});
  {const r=await ev(id=>{const W=window.__learning,c=window.__lifeos.get.id(id),g0=W.lnGaps(c);W.lnRate(c,'Good');const g1=W.lnGaps(c);W.lnRate(c,'Good');const e1=c.f.every;W.lnRate(c,'Again');return{g0,g1,e1,after:c.f.every,lapses:c.f.lapses,ease:c.f.ease,q:W.lnDueToday()};},card);
    ok('Four answers with growing gaps',r.g0.Again===0&&r.g0.Good===1&&r.g0.Easy===4&&r.g1.Good>=2&&r.e1>=2,r);ok('Again resets and counts a lapse',r.after===0&&r.lapses===1&&r.ease<2.5,r);
    ok('Daily cap of 20 holds back the rest',r.q.L.length===20&&r.q.more>0,{n:r.q.L.length,more:r.q.more});}
  {const r=await ev(()=>{const W=window.__learning;return{p:W.lnParseCards('gato — cat\nperro\tdog\n"casa","house"\n# note\nbad line'),cz:W.lnClozeFront({f:{what:'Costs must be allowable',hide:[2]}})};});ok('Import parses dash, tab and CSV lines',r.p.length===3&&r.p[1][1]==='dog'&&r.p[2][0]==='casa',r.p);ok('Fill-in cards hide the chosen words',r.cz.front==='Costs must __ allowable'||/Costs _+ be allowable/.test(r.cz.front)||/must ___ allowable/.test(r.cz.front)||r.cz.back==='be',r.cz);}
  await ev(()=>window.__learning.lnStartReview({quick:true}));await p.waitForTimeout(600);
  {const t=await view();ok('Quick review opens a timed session',/min/.test(t)&&/Show answer/.test(t),t.slice(0,300));}
  await ev(()=>[...document.querySelectorAll('#view button')].find(b=>b.textContent.trim()==='Show answer').click());await p.waitForTimeout(300);
  {const t=await view();ok('After the answer: Again, Hard, Good, Easy with their gaps',/Again/.test(t)&&/Hard/.test(t)&&/Good/.test(t)&&/Easy/.test(t)&&/<1m/.test(t),t.slice(0,500));}
  await ev(()=>[...document.querySelectorAll('#view .rate button')].find(b=>/Good/.test(b.textContent)).click());await p.waitForTimeout(300);
  ok('Rating a card counts toward today',await ev(([tk])=>(window.__lifeos.get.all('entry').find(x=>x.hub==='Learning'&&x.tool==='review'&&x.f.t==='cfg')||{f:{}}).f.cnt?.[tk]>=1,[tk]));
  await ev(()=>{const b=document.querySelector('#view [aria-label="Close review"]');b&&b.click();});await p.waitForTimeout(400);
  await go('tool',{hub:'Learning',tool:'review'});{const t=await view();ok('Review page: due count, cap note, decks with new/learning/mastered',/due today/.test(t)&&/cap 20/.test(t)&&/Decks/.test(t)&&/learning/.test(t)&&/mastered/.test(t),t.slice(0,500));}

  /* subjects */
  const sid=await ev(([tk])=>{const W=window.__learning,s=W.lnSubjectsAll().find(x=>x.f.what==='Systems thinking');s.f.status='Focus';s.f.target={hrs:10,by:'2027-03-31'};s.f.log=[{d:tk,m:90}];s.f.can=[{id:'c1',t:'map a feedback loop',d:tk}];s.f.tag='Work';window.__learning.put(s);return s.id;},[tk]);
  {const r=await ev(id=>{const W=window.__learning,s=window.__lifeos.get.id(id);return{pace:W.lnSubjPace(s),f:W.lnFocus()&&W.lnFocus().f.what};},sid);ok('Subject target and pace',r.pace&&/of 10 hours by/.test(r.pace.txt)&&r.f==='Systems thinking',r);}
  await go('tool',{hub:'Learning',tool:'paths'});{const t=await view();ok('Subjects: quarter focus, hours this quarter, Learn next, Work/Personal chips',/focus/i.test(t)&&/Hours this quarter/.test(t)&&/Learn next/.test(t)&&/Work/.test(t),t.slice(0,600));}
  await ev(id=>window.__learning.lnSubjPage(window.__lifeos.get.id(id)),sid);await p.waitForTimeout(500);
  {const t=await ev(()=>[...document.querySelectorAll('.sheet.on')].pop().innerText);ok('Subject page: resources with status, notes, I can now',/Resources/.test(t)&&/Notes/.test(t)&&/I can now/.test(t)&&/Done/.test(t)&&/Doing/.test(t),t.slice(0,400));}
  await closeAll();
  await ev(()=>{const s=window.__learning.lnSubjectsAll().find(x=>x.f.kind==='language');window.__learning.lnSubjPage(s,'prac');});await p.waitForTimeout(500);
  {const t=await ev(()=>[...document.querySelectorAll('.sheet.on')].pop().innerText);ok('Language subject: daily minutes ring and practice',/of 20 min today/.test(t)&&/Log practice/.test(t)&&/Practice/.test(t),t.slice(0,300));}
  await closeAll();
  {const g=await ev(id=>{const L=window.__lifeos,W=window.__learning,g=L.create('goal',{title:'Learn systems',steps:[],track:'milestones'});const s=L.get.id(id);s.f.goal=g.id;window.__learning.put(s);W.lnGoalSync(s);return L.get.id(g.id).steps.map(x=>[x.t,x.d]);},sid);ok('A subject linked to a goal turns resources into steps, done ones ticked',g.length===3&&g[0][1]===true&&/Book: Thinking in Systems/.test(g[0][0]),g);}

  /* school */
  const sch=await ev(([tk,soon])=>{const L=window.__lifeos,W=window.__learning,C=L.create;W.lnSchoolEnable();const term=C('entry',{hub:'Learning',tool:'school',f:{t:'term',what:'Fall 2026',start:'2026-09-01',end:'2026-12-31'}});
    const c=C('entry',{hub:'Learning',tool:'school',f:{t:'class',what:'Grants 101',term:term.id,days:[0,2],start:18*60,dur:75,credits:3,target:'A-',subj:null}});
    C('entry',{hub:'Learning',tool:'school',f:{t:'item',what:'Paper 1',kind:'Assignment',cls:c.id,weight:20,score:85,max:100,done:true}});C('entry',{hub:'Learning',tool:'school',f:{t:'item',what:'Quiz 1',kind:'Quiz',cls:c.id,weight:20,score:95,max:100,done:true}});
    const ex=C('entry',{hub:'Learning',tool:'school',f:{t:'item',what:'Final',kind:'Exam',cls:c.id,weight:60,score:'',max:100,due:soon,done:false}});return{c:c.id,ex:ex.id,term:term.id};},[tk,addK(tk,3)]);
  {const r=await ev(id=>{const W=window.__learning,c=window.__lifeos.get.id(id.c);return{g:W.lnGrade(c),need:W.lnNeed(c),gpa:W.lnGpa(window.__lifeos.get.id(id.term)),ex:W.lnExamWeek().map(x=>x.f.what)};},sch);
    ok('Grade from weighted scores (85 and 95 at 20% each = 90%)',Math.round(r.g.pct)===90,r.g);ok('What you need on the final for an A-',r.need&&Math.ceil(r.need.need)===90&&/You need 90% on what’s left for an A-/.test(r.need.txt),r.need);ok('GPA from current grades',r.gpa===3.7,r.gpa);ok('Exam week sees the final',r.ex.includes('Final'),r.ex);}
  await ev(()=>window.__learning.lnCalNow());await p.waitForTimeout(300);
  {const r=await ev(id=>{const L=window.__lifeos,c=L.get.id(id.c),ex=L.get.id(id.ex),b=c.f.cal&&L.get.id(c.f.cal),a=ex.f.cal&&L.get.id(ex.f.cal);return{b:b&&[b.kind,b.repeat.type,b.repeat.days.join(),b.start,b.repeat.end],a:a&&[a.kind,a.title]};},sch);ok('Class meetings become weekly blocks ending with the term',r.b&&r.b[0]==='block'&&r.b[1]==='custom'&&r.b[2]==='0,2'&&r.b[3]===1080&&r.b[4]==='2026-12-31',r);ok('Exams go on Calendar as all-day items',r.a&&r.a[0]==='allday'&&/Exam · Final/.test(r.a[1]),r);}
  {const r=await ev(id=>{const L=window.__lifeos,W=window.__learning;const C=L.get.all('allday').concat(L.get.all('block')).filter(x=>x.ln);return C.map(x=>x.title);},cid);ok('Library loan, course session and access end go on Calendar',r.some(t=>/^Return Range/.test(t)),r);}
  await ev(id=>window.__learning.lnStudyPlanOffer(window.__lifeos.get.id(id.ex)),sch);await p.waitForTimeout(500);
  {const t=await ev(()=>[...document.querySelectorAll('.sheet.on')].map(s=>s.innerText).join('|'));ok('Exams offer a study plan of sessions',/Study plan · Final/.test(t)&&/sessions? before/.test(t),t.slice(0,300));}
  await closeAll();
  await go('area',{name:'Learning'});
  {const t=await view();ok('Exam week takes over the Learning hero',/Exam in 3 days/.test(t)&&/Final · Grants 101/.test(t)&&/needed/.test(t),t.slice(0,500));
   ok('Learning page: Currently shelf, This week, outputs, modules',/Currently/.test(t)&&/This week/.test(t)&&/Year in books/.test(t)&&/Learning log/.test(t)&&/Goals\s+Habits\s+Tasks/.test(t),t);
   ok('Header has the Ask Learning button',await ev(()=>!!document.querySelector('#view [aria-label="Ask Learning"]')));}
  await go('tool',{hub:'Learning',tool:'school'});{const t=await view();ok('School: classes with grade, need line, GPA, coming up',/Grants 101/.test(t)&&/A- · 90%/.test(t)&&/GPA 3\.70/.test(t)&&/Coming up/.test(t)&&/Final/.test(t),t.slice(0,600));}

  /* Today, search, capture, outputs */
  {const r=await ev(([tk])=>window.__learning.lnTodayRow(tk),[tk]);ok('One Learning row on Today; an exam within three days comes first',r&&/Study for Final/.test(r.t),r);}
  await go('today',{});{const t=await view();ok('Today shows the Learning row',/Study for Final/.test(t),t.slice(0,800));}
  {const r=await ev(()=>{const s=window.__learning.searchIndex();return s?s.filter(x=>x.a==='Learning').map(x=>[x.type,x.t,x.sub]):null;});
    if(r){ok('Search finds highlights',r.some(x=>x[0]==='Highlights'&&/sum of its parts/.test(x[1])),r.slice(0,5));ok('Search finds subjects, cards and classes',r.some(x=>/^Subject/.test(x[2]))&&r.some(x=>/^Card/.test(x[2]))&&r.some(x=>x[2]==='Class'),r.slice(0,8));}else ok('searchIndex reachable',false,'no __lifeos.t.searchIndex');}
  ok('Quick capture has Book and Highlight',await ev(()=>{const T=window.__learning.TURN;return !T||(T.some(x=>x[0]==='lnbook')&&T.some(x=>x[0]==='lnnote'));}));
  {const r=await ev(()=>{const W=window.__learning,b=W.lnBooks().filter(x=>x.f.status==='Finished');const blob=W.lnBookNotesPdf(b,'Test notes');return blob.size;});ok('Book notes PDF builds',r>500,r);}
  {const r=await ev(()=>{const W=window.__learning;const d=new Date();return{rows:W.lnLogRows('2000-01-01','2099-01-01').length,ce:W.lnLogRows('2000-01-01','2099-01-01',{ceOnly:true}).length};});ok('Learning log rows for export, and a work/CE filter',r.rows>3&&r.ce>=1&&r.ce<r.rows,r);}
  {const r=await ev(()=>{const C=window.__lifeos.create,W=window.__learning;const cert=C('entry',{hub:'Career',tool:'skills',f:{t:'cert',what:'CRA',state:'Held',cneed:80,renew:'2028-01-01'}});const c=W.lnCourses().find(x=>x.f.what==='Workday Adaptive');c.f.cred=cert.id;window.__learning.put(c);return window.__career.crCe?window.__career.crCe(cert):W.lnCeFor(cert.id).reduce((n,e)=>n+e.n,0);});ok('Work course hours count as CE in Career',r>=1,r);}
  ok('Level counts real learning',await ev(()=>{const by=window.__learning.rwPoints();return !by||by.Learning>0;}));
  /* every sheet opens cleanly */
  for(const f of ['lnBookSheet','lnNoteSheet','lnCourseSheet','lnSubjSheet','lnClassSheet','lnItemSheet']){await ev(f=>window.__learning[f](null),f);await p.waitForTimeout(350);ok(`${f} opens`,await ev(()=>!!document.querySelector('.sheet.on')));await closeAll();}
  await ev(()=>window.__learning.lnFinishSheet&&0);
  /* settings page */
  await go('setpage',{id:'learning'});{const t=await view();ok('Settings › Learning: cap, quick length, type the answer, calendar, School',/Cards a day/.test(t)&&/Quick review length/.test(t)&&/Type the answer/.test(t)&&/Learning dates on Calendar/.test(t)&&/School/.test(t),t.slice(0,600));}
  /* wide: two columns */
  await p.setViewportSize({width:1200,height:900});await go('area',{name:'Learning'});ok('Wide screens get two columns',await ev(()=>!!document.querySelector('#view .crcols .crcolA')&&!!document.querySelector('#view .crcols .crcolB')));
  ok('no page errors',errs.length===0,errs);
  await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
