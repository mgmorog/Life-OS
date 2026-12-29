// v409 · Health display fixes: `bash mk.sh && node test/healthfix409.cjs`
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
 for(const width of [360,393,1200]){const p=await(await b.newContext({viewport:{width,height:852}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a);
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(800);
  const go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(600);};
  const click=async t=>{await ev(t=>[...document.querySelectorAll('#view button')].find(x=>x.textContent.trim()===t).click(),t);await p.waitForTimeout(700);};
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({weekStart:0,areaSetup:{Health:'done'}});L.create('entry',{hub:'Health',tool:'workouts',f:{what:'Upper',min:30,date:L.todayK(),src:'x'}});});
  await go('tool',{hub:'Health',tool:'workouts'});
  const c=await ev(()=>{const w=document.querySelector('.wk7'),k=w.closest('.card').getBoundingClientRect();return[...w.querySelectorAll('.wc')].map(i=>{const r=i.getBoundingClientRect();return[r.bottom<=k.bottom,Math.abs(r.width-r.height)<.5];});});
  ok(width+': workout day circles stay in the card and stay round',c.length===7&&c.every(x=>x[0]&&x[1]),c);
  for(const [ws,d] of [[0,'Saturday'],[1,'Sunday']]){await ev(ws=>window.__lifeos.t.setSettings({weekStart:ws}),ws);await go('today');await go('area',{name:'Health'});const t=await ev(()=>document.querySelector('.vtwkh').innerText);ok(`${width}: week starting ${ws} ends on ${d}`,t.includes('more by '+d),t);}
  const r=await ev(()=>[...document.querySelectorAll('.vtrate button')].map(q=>{const g=document.createRange();g.selectNodeContents(q);const a=g.getBoundingClientRect(),z=q.getBoundingClientRect();return[Math.abs(a.left+a.width/2-z.left-z.width/2),Math.abs(z.width-z.height)];}));
  ok(width+': energy and stress numbers are centered',r.length===10&&r.every(x=>x[0]<1&&x[1]<.5),r);
  ok(width+': letters on finished days are readable',await ev(()=>{const x=getComputedStyle(document.querySelector('.vtdot.on'));return x.color==='rgb(255, 255, 255)';}));
  /* an older setup may still list the removed module */
  await ev(()=>{const L=window.__lifeos,s=L.get.settings();L.t.setSettings({hubShown:Object.assign({},s.hubShown||{},{Health:['records','symptoms','cycle']})});});await go('today');await go('area',{name:'Health'});
  const mt=await ev(()=>document.querySelector('#view').innerText);ok(width+': cycle tracking is gone and Health still opens',!/Cycle tracking/.test(mt)&&/Symptoms log/.test(mt),mt.slice(-400));
  /* iPhones don't focus a button on tap: menus must still open beside it */
  await ev(()=>{scrollTo(0,0);document.addEventListener('mousedown',e=>e.preventDefault(),true);document.activeElement&&document.activeElement.blur();});await p.waitForTimeout(200);
  const sb=await ev(()=>{const b=[...document.querySelectorAll('#view button')].find(x=>/claude|ask/i.test(x.getAttribute('aria-label')||'')&&x.getBoundingClientRect().top<200);if(!b)return null;const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,bottom:r.bottom};});
  if(sb){await p.mouse.click(sb.x,sb.y);await p.waitForTimeout(400);const mr=await ev(()=>{const m=document.querySelector('.menu');if(!m)return null;const r=m.getBoundingClientRect();return{top:r.top,right:r.right,vw:innerWidth};});
   ok(width+': the star menu opens under the star',mr&&mr.top-sb.bottom>=0&&mr.top-sb.bottom<16&&mr.right<=mr.vw,{mr,sb});await p.screenshot({path:`/tmp/star-${width}.png`});await ev(()=>document.querySelector('.mscrim').click());await p.waitForTimeout(300);await ev(()=>document.querySelector('.menu')&&document.dispatchEvent(new Event('x')));await p.mouse.click(5,600);await p.waitForTimeout(300);}
  else ok(width+': found the star',false,await ev(()=>[...document.querySelectorAll('#view button')].slice(0,6).map(b=>b.outerHTML.slice(0,120))));
  /* Target: number, routine per day, new routine from a day, one shared target */
  const top=()=>ev(()=>[...document.querySelectorAll('.sheet.on')].pop().innerText);
  await ev(()=>{const L=window.__lifeos;L.create('habit',{title:'Strength training',howOften:'times',target:2,days:[],logs:{},track:'check',area:'Health',link:{log:true,rs:[]}});});
  await go('today');await go('area',{name:'Health'});await click('Target');
  ok(width+': the sheet starts from the linked habit target',/Workouts a week\s+2/.test(await top()),await top());
  const day=async d=>{await p.locator('.sheet.on .vtday',{hasText:d}).click();await p.waitForTimeout(350);};
  for(const [d,nm] of [['Mon','Workout A'],['Wed','Workout B']]){await day(d);await p.locator('.menu button',{hasText:'New routine'}).click();await p.waitForTimeout(600);await p.fill('#f-wr-title',nm);await p.waitForTimeout(150);await p.locator('.sheet.on').last().getByRole('button',{name:'Add',exact:true}).click();await p.waitForTimeout(800);}
  {const t=await top();ok(width+': routines land on their days',/Mon\s+Workout A/.test(t)&&/Wed\s+Workout B/.test(t)&&/matching your target/.test(t),t);}
  await p.screenshot({path:`/tmp/plan-${width}.png`});
  await p.locator('.sheet.on').last().getByRole('button',{name:'More workouts a week'}).click();await p.locator('.sheet.on').last().getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(900);
  {const o=await ev(()=>{const L=window.__lifeos,h=L.get.all('habit').find(x=>x.title==='Strength training'),P=window.__health.vtPlan();return{t:h.target,p:Object.entries(P).map(([d,id])=>d+':'+L.get.id(id).f.what).join(),cal:L.get.all('block').filter(b=>b.vt).map(b=>b.title+b.repeat.days).join(),c:document.querySelector('.vtwkh').innerText};});
   ok(width+': saving updates the plan, the habit, Calendar and Health',o.t===3&&o.p==='0:Workout A,2:Workout B'&&o.cal==='Workout A0,Workout B2'&&/\/3/.test(o.c),o);}
  await click('Target');await p.locator('.sheet.on').last().locator('.sw').click();await p.locator('.sheet.on').last().getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(900);
  ok(width+': Show on Calendar off removes the blocks, keeps the plan',await ev(()=>window.__lifeos.get.all('block').filter(b=>b.vt).length===0&&Object.keys(window.__health.vtPlan()).length===2));
  await click('Target');await p.locator('.sheet.on').last().getByRole('button',{name:'Start from a program'}).click();await p.waitForTimeout(600);await p.locator('.sheet.on .li',{hasText:'no barbells'}).getByRole('button',{name:'Use'}).click();await p.waitForTimeout(900);
  {const o=await ev(()=>{const L=window.__lifeos,R=L.get.all('entry').filter(x=>x.f&&x.f.t==='routine').map(x=>x.f.what).sort().join();return{R,n:document.querySelectorAll('.sheet.on').length};});ok(width+': the machine program adds A to D and returns to the plan',o.R==='Workout A,Workout B,Workout C,Workout D'&&o.n===1,o);}
  await ev(()=>[...document.querySelectorAll('.sheet.on button')].find(x=>/Cancel/.test(x.textContent)).click());await p.waitForTimeout(600);
  await click('What helps you');await p.locator('.sheet.on').last().getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(700);
  ok(width+': Save closes the page',await ev(()=>document.querySelectorAll('.sheet.on').length===0));
  await click('Class or buddy');
  const h=await ev(()=>{const s=[...document.querySelectorAll('.sheet.on .shead')].pop(),g=document.createRange();g.selectNodeContents(s.querySelector('h2'));const a=g.getBoundingClientRect(),z=s.getBoundingClientRect();return{gap:a.left-s.querySelector('.l').getBoundingClientRect().right,inside:a.right<=z.right&&a.bottom<=z.bottom+1};});
  ok(width+': a long sheet title clears Cancel',h.gap>=4&&h.inside,h);
  await ev(()=>[...document.querySelectorAll('.sheet.on button')].find(x=>/Cancel|Close/.test(x.textContent)).click());await p.waitForTimeout(600);
  await click('Exercises');const m=await ev(()=>[...[...document.querySelectorAll('.sheet.on')].pop().querySelectorAll('.chip')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent));
  ok(width+': muscle filters show full names',m.length===0,m);
  ok(width+': no page errors',!errs.length,errs);await p.close();}
 await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
