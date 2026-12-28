// v403 · Deleted finished tasks keep teaching; converted ideas leave Recently deleted: `bash mk.sh && node test/pastdone.cjs`
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:900}})).newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const kinds=()=>p.evaluate(()=>({pd:window.__lifeos.get.all('pastdone').map(r=>r),tr:window.__lifeos.get.all('trashed').map(t=>[t.rec.title,!!t.used])}));
  const mk=(t,o)=>p.evaluate(([t,o])=>{const X=window.__lifeos;return X.create('task',Object.assign({title:t,date:X.todayK(),steps:[],notes:'private note',repeat:{type:'never'}},o)).id;},[t,o||{}]);
  const del=(id,o)=>p.evaluate(([id,o])=>window.__lifeos.remove(id,o),[id,o||{}]);
  const tk=await p.evaluate(()=>window.__lifeos.todayK()),dd={[tk]:Date.now()};
  const a=await mk('Encumbrance email',{doneDates:dd,dur:15,spent:20,area:'Career'});await del(a);let s=await kinds();
  ok('a deleted finished task leaves a small record',s.pd.length===1&&s.pd[0].title==='Encumbrance email'&&s.pd[0].spent===20&&s.pd[0].area==='Career',s.pd);
  ok('without its notes',!('notes' in s.pd[0]),s.pd[0]);ok('and is still restorable',s.tr.some(x=>x[0]==='Encumbrance email'&&!x[1]),s.tr);
  await p.evaluate(id=>window.__lifeos.put(window.__lifeos.get.id('del-'+id).rec),a);ok('restoring removes the record',(await kinds()).pd.length===0);
  await del(a);await del('del-'+a,{hard:true});ok('emptying the trash keeps the record',(await kinds()).pd.length===1);
  const o=await mk('Never finished');await del(o);ok('an unfinished task leaves none',(await kinds()).pd.length===1);
  const h=await mk('Undone add',{doneDates:dd});await del(h,{hard:true});ok('an undone add leaves none',(await kinds()).pd.length===1);
  // learning
  for(let i=0;i<3;i++){const x=await mk('Quarterly variance report',{doneDates:dd,dur:30,spent:60});await del(x);}
  const L=await p.evaluate(()=>{const X=window.__lifeos;return X.learn?X.learn():null;});if(L)ok('task lengths still learn from them',L.some(x=>x.learner==='lengths'&&/Quarterly variance/.test(x.title)),L.map(x=>x.title));else console.log('  (learners not exposed)');
  const nt=await p.evaluate(()=>{const X=window.__lifeos;const t=X.create('task',{title:'Quarterly variance report',date:X.todayK(),steps:[],repeat:{type:'never'}});return t.dur;});ok('a new similar task gets the learned length',nt===60,nt);
  // ideas
  await p.evaluate(()=>{const X=window.__lifeos;X.create('idea',{title:'Zebra idea to convert',notes:'',photos:[]});X.create('idea',{title:'Zebra idea to bin',notes:'',photos:[]});});
  await p.evaluate(()=>{const X=window.__lifeos,i=X.get.all('idea').find(x=>/convert/.test(x.title));X.App.state.ideaSel=new Set([i.id]);X.App.go('inbox');});await p.waitForTimeout(500);
  await p.getByText('Make tasks').click();await p.waitForTimeout(500);await p.evaluate(()=>{const X=window.__lifeos;X.remove(X.get.all('idea').find(x=>/to bin/.test(x.title)).id);X.App.go('trash');});await p.waitForTimeout(500);
  const t=await p.evaluate(()=>document.querySelector('.page').innerText);ok('converted idea is not in Recently deleted',!/convert/.test(t),t);ok('a binned idea is',/to bin/.test(t));
  const n=+(t.match(/(\d+) items?/)||[])[1],rows=(t.match(/days left/g)||[]).length;ok('count matches the rows',n===rows,[n,rows]);
  // earlier items, tidied at start
  await p.evaluate(()=>{const X=window.__lifeos,at=Date.UTC(2026,11,27,23,50,37);const T=(id,rec)=>X.put({id:'del-'+id,kind:'trashed',rec,deletedAt:at,createdAt:at});
    X.put({id:'tq1',kind:'task',title:'Old parking idea',date:'2026-12-27',steps:[],repeat:{type:'never'},createdAt:at-900});
    T('iq1',{id:'iq1',kind:'idea',title:'Old parking idea'});T('iq2',{id:'iq2',kind:'idea',title:'Personal Training?'});T('tq2',{id:'tq2',kind:'task',title:'Old finished task',date:'2026-11-30',doneDates:{'2026-11-30':1796080659389},repeat:{type:'never'}});
    X.App.dataReady();});await p.waitForTimeout(400);s=await kinds();
  const u=Object.fromEntries(s.tr);ok('an old converted idea is tidied, a plain delete is not',u['Old parking idea']===true&&u['Personal Training?']===false,u);ok('an old finished task is kept for learning',s.pd.some(x=>x.id==='pd-tq2'),s.pd.map(x=>x.id));
  await p.evaluate(()=>window.__lifeos.App.go('setpage',{id:'data'}));await p.waitForTimeout(600);await p.getByText('Deleted tasks it still learns from').click();await p.waitForTimeout(500);await p.screenshot({path:'/tmp/pd.png'});await p.getByRole('button',{name:'Forget them'}).click();await p.waitForTimeout(500);
  ok('Settings › Data clears them',(await kinds()).pd.length===0);
  await p.evaluate(()=>window.__lifeos.App.dataReady());ok('and they stay cleared',(await kinds()).pd.length===0);
  ok('no page errors',!errs.length,errs);await b.close();process.exit(fails?1:0);})();
