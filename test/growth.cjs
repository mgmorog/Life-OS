// v400 · Personal growth rebuild: `bash mk.sh && node test/growth.cjs`
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(800);await p.evaluate(()=>{const L=window.__lifeos;window.__learning.put(Object.assign({},L.get.settings(),{areaCards:true}));});/* v432 · the extra cards are optional now */let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+String(JSON.stringify(i)).slice(0,500)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(600);};const view=()=>ev(()=>document.querySelector('#view').innerText);const sheet=()=>ev(()=>{const s=[...document.querySelectorAll('.sheet.on')].pop();return s?s.innerText:'';});const tk=await ev(()=>window.__learning.todayK());const addK=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({areaSetup:Object.assign({},L.get.settings().areaSetup||{},{'Personal growth':'done'})});});
  /* card sort */
  await ev(()=>window.__growth.gwCardSort());await p.waitForTimeout(400);
  for(let i=0;i<3;i++){await p.click('.sheet.on .gwbtns button:last-child');await p.waitForTimeout(80);}
  await p.click('.sheet.on .gwbtns button:first-child');await p.waitForTimeout(80);
  await ev(()=>[...document.querySelectorAll('.sheet.on button')].find(b=>b.textContent==='Done sorting').click());await p.waitForTimeout(200);
  await ev(()=>[...document.querySelectorAll('.sheet.on button')].find(b=>/to your compass/.test(b.textContent)).click());await p.waitForTimeout(400);
  {const r=await ev(()=>window.__growth.gwVals().map(v=>v.f.what));ok('Card sort adds the values that matter most, in order',r.join()==='Honesty,Family,Health',r);}
  {const r=await ev(()=>{const G=window.__growth,v=G.gwVals()[1];G.gwSet({focus:{[window.__lifeos.get.settings&&Object.keys({})[0]||'x']:null}});const wk=(()=>{const d=new Date();const day=(d.getDay()+6)%7;return null;})();return v.id;});await ev(id=>{const G=window.__growth;const S=G.gwS();const k=Object.keys(S.focus||{});return k;},r);}
  await ev(()=>{const G=window.__growth,v=G.gwVals()[1];window.__lifeos.t.setSettings({growth:Object.assign({},window.__lifeos.get.settings().growth||{},{focus:{}})});});
  /* value links to goals */
  {const r=await ev(()=>{const G=window.__growth,v=G.gwVals()[0],g=window.__lifeos.create('goal',{title:'Tell the truth at work',area:'Personal growth',steps:[]});g.vals=[v.id];window.__learning.put(g);return G.gwLinked(v).G.length;});ok('Goals link to values',r===1,r);}
  /* wheel */
  {const r=await ev(()=>{const A=window.__lifeos.get.settings().areas;const C=window.__lifeos.create;C('entry',{hub:'Personal growth',tool:'wheel',f:{date:'2026-10-01',scores:Object.fromEntries(A.map(a=>[a,5]))}});const s=Object.fromEntries(A.map(a=>[a,5]));s.Health=8;s.Home=3;C('entry',{hub:'Personal growth',tool:'wheel',f:{date:window.__learning.todayK(),scores:s,notes:{Health:'Gym 3x a week'}}});return{due:window.__growth.gwWheelDue(),svg:window.__growth.gwWheelSvg(window.__growth.gwWheels?null:null).querySelectorAll('.gwseg').length};});ok('Wheel: a segment per area; monthly check not due after checking',r.due===false&&r.svg>=5,r);}
  await ev(()=>window.__growth.gwChanged());await p.waitForTimeout(400);{const t=await sheet();ok('What changed lists ups and downs with notes',/Health/.test(t)&&/Up 3 to 8/.test(t)&&/Gym 3x a week/.test(t)&&/Down 2 to 3/.test(t),t.slice(0,400));}
  await ev(()=>document.querySelector('#view').click());
  /* experiments */
  const eid=await ev(([d])=>window.__lifeos.create('entry',{hub:'Personal growth',tool:'experiments',f:{what:'No phone first hour',why:'Calmer mornings?',len:14,status:'Running',date:d,log:{[d]:'kept'}}}).id,[addK(tk,-3)]);
  await ev(([id,a,b2])=>{const x=window.__lifeos.get.id(id);x.f.log[a]='kept';x.f.log[b2]='kept';window.__learning.put(x);},[eid,addK(tk,-2),addK(tk,-1)]);
  {const r=await ev(([id,tk])=>{const G=window.__growth,x=window.__lifeos.get.id(id);return{s:G.gwExpStreak(x),row:G.gwTodayRow(tk)};},[eid,tk]);ok('Experiment streak and a yes/no row on Today',r.s===3&&r.row&&r.row.id==='gwexp'&&/day 4 of 14/.test(r.row.s),r);}
  await p.waitForTimeout(500);ok('Running experiments go on Calendar',await ev(id=>{const x=window.__lifeos.get.id(id),c=x.f.calId&&window.__lifeos.get.id(x.f.calId);return !!c&&/Experiment/.test(c.title)&&c.end>c.start;},eid));
  await ev(id=>{const x=window.__lifeos.get.id(id);window.__growth.gwExpCheck(x,'kept');},eid);
  ok('Checking in moves Today on to the next thing',await ev(tk=>{const r=window.__growth.gwTodayRow(tk);return !r||r.id!=='gwexp';},tk));
  /* reflection, reviews, letters, lessons */
  {const r=await ev(tk=>{const G=window.__growth;return{p1:G.gwPromptOf(tk),same:G.gwPromptOf(tk)===G.gwPromptOf(tk)};},tk);ok('A daily prompt from the library',typeof r.p1==='string'&&r.same,r);}
  await ev(tk=>{const c=window.__lifeos.cfg?null:null;},tk);
  await ev(tk=>window.__growth.gwReflect(tk),tk);await p.waitForTimeout(400);await p.fill('.sheet.on textarea','Walked at lunch, felt clear.');await ev(()=>[...document.querySelectorAll('.sheet.on button')].find(b=>b.textContent==='Save').click());await p.waitForTimeout(300);
  ok('One-line reflection saves for today',await ev(tk=>(window.__growth.gwRefl()[tk]||{}).t==='Walked at lunch, felt clear.',tk));
  ok('A letter opens on its day',await ev(([d])=>{window.__lifeos.create('entry',{hub:'Personal growth',tool:'letters',f:{what:'To me',note:'Hi future me',date:d}});return /letter from you/.test((window.__growth.gwTodayRow(window.__learning.todayK())||{}).t||'');},[tk]));
  await ev(()=>window.__growth.gwOpenLetter(window.__growth.gwLetters()[0]));await p.waitForTimeout(300);ok('Opening the letter shows it and marks it opened',/Hi future me/.test(await sheet())&&await ev(()=>!!window.__growth.gwLetters()[0].f.opened));
  {const r=await ev(()=>{const C=window.__lifeos.create;C('entry',{hub:'Personal growth',tool:'lessons',f:{lesson:'Done is better than perfect',from:'Work',area:'Career',tags:'work, habits',fav:'Yes',date:window.__learning.todayK()}});const l=window.__growth.gwLessons()[0];return window.__growth.gwTags(l);});ok('Lessons have themes and favorites',r.join()==='work,habits',r);}
  await go('area',{name:'Personal growth'});{const t=await view();ok('Growth page: this season, value for the week, reflection, wheel, experiments, lessons, compass, outputs',/Value for the week/.test(t)&&/Reflection/.test(t)&&/Wheel/.test(t)&&/Experiments/.test(t)&&/Today’s lesson/.test(t)&&/Compass/.test(t)&&/Values PDF/.test(t)&&/Year in growth/.test(t),t.slice(0,900));}
  await ev(()=>document.querySelector('#view .gwseg').dispatchEvent(new MouseEvent('click',{bubbles:true})));await p.waitForTimeout(400);ok('Tapping a wheel area opens its note, target and step',/Target and step/.test(await sheet()));
  await go('setpage',{id:'growth'});{const t=await view();ok('Settings › Personal growth',/Wheel check/.test(t)&&/Reflection prompts/.test(t),t.slice(0,200));}
  await p.setViewportSize({width:1200,height:900});await go('area',{name:'Personal growth'});ok('Two columns on wide screens',await ev(()=>!!document.querySelector('#view .crcols')));
  ok('no page errors',errs.length===0,errs);await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
