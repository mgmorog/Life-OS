/* v436 · role icons in one column; a role ending later is still current */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME}),errs=[];let n=0,f=0;const ok=(t,c,x)=>{console.log(c?'  ok  ':'  FAIL',t,c?'':JSON.stringify(x));c?n++:f++;};
for(const w of [360,393]){const p=await (await b.newContext({viewport:{width:w,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/page.html');await p.waitForTimeout(1500);
 await p.evaluate(()=>{const L=window.__lifeos,K=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA');},C=f=>L.create('entry',{hub:'Career',tool:'roles',f:Object.assign({end:'',par:null,pay:[],wrap:{}},f)});L.get.all('entry').filter(x=>x.hub==='Career').forEach(x=>L.remove(x.id));
  C({what:'Manager',co:'Huron',start:K(13)});const m=C({what:'Manager, Research Administration (Post-Award)',co:'Roswell',start:K(-180),end:K(6)});C({what:'Workday Governance Board Member, Grants SME',co:'Roswell',start:K(-400),end:K(6),par:m.id});C({what:'Grant Operations Analyst',co:'Roswell',start:K(-800),end:K(-180)});
  L.App.go('tool',{hub:'Career',tool:'roles'});});await p.waitForTimeout(900);
 ok(w+' a role ending next week is current',await p.evaluate(()=>(window.__career.crCurRole()||{f:{}}).f.co)==='Roswell');
 const r=await p.evaluate(()=>[...document.querySelectorAll('#view .crrole')].map(x=>{const i=x.querySelector('.crri').getBoundingClientRect(),t=x.querySelector('button.grow').getBoundingClientRect(),s=x.closest('.swr'),l=s.previousElementSibling?s.getBoundingClientRect().left+parseFloat(getComputedStyle(s,'::before').left):null;return{i:i.left,w:i.width,h:i.height,t:t.left,l};}));
 ok(w+' icons share one column',r.length===4&&new Set(r.map(x=>x.i)).size===1&&r.every(x=>x.w===x.h),r);ok(w+' dividers start at the text',r.filter(x=>x.l!=null).every(x=>Math.abs(x.l-x.t)<=1.5),r);
 await p.screenshot({path:`/tmp/roles-${w}.png`});await p.close();}
ok('no errors',!errs.length,errs);console.log(n+' ok, '+f+' failed');await b.close();process.exit(f?1:0);})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
