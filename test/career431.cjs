/* v431 · roles that start later, and documents that live in Drive */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME}),errs=[];let n=0,f=0;const ok=(t,c,x)=>{console.log(c?'  ok  ':'  FAIL',t,c?'':JSON.stringify(x));c?n++:f++;};
for(const w of [360,393]){const p=await (await b.newContext({viewport:{width:w,height:852},hasTouch:true,isMobile:true})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/page.html');await p.waitForTimeout(1500);await p.evaluate(()=>{const L=window.__lifeos;window.__learning.put(Object.assign({},L.get.settings(),{areaCards:true}));});/* v432 · the extra cards are optional now */const ev=(g,a)=>p.evaluate(g,a),T=ms=>p.waitForTimeout(ms),view=()=>ev(()=>document.querySelector('#view').innerText);
 await ev(()=>{const L=window.__lifeos,d=new Date();d.setDate(d.getDate()+13);const C=(t,f)=>L.create('entry',{hub:'Career',tool:t,f});L.get.all('entry').filter(x=>x.hub==='Career').forEach(x=>L.remove(x.id));
  C('roles',{what:'Manager',co:'Huron',start:d.toLocaleDateString('en-CA'),end:'',par:null,pay:[],wrap:{}});C('roles',{what:'Manager, Research Administration',co:'Roswell',start:'2026-07-01',end:'',par:null,pay:[],wrap:{}});
  C('cdocs',{what:'Résumé, October 2026',kind:'resume',date:'2026-10-22',files:[],cur:true,label:'Workday',url:'https://drive.google.com/x'});C('cdocs',{what:'Offer letter',kind:'offer',priv:true,date:'2026-12-08',files:[],url:'https://drive.google.com/y'});});
 ok(w+' the job you have now is current',await ev(()=>window.__career.crCurRole().f.co)==='Roswell');
 await ev(()=>window.__lifeos.App.go('area',{name:'Career'}));await T(800);let t=await view();ok(w+' the next job shows its start date',/Starts [A-Z][a-z]{2}/.test(t)&&!/undefined|NaN/.test(t),t);await p.screenshot({path:`/tmp/k1-${w}.png`,fullPage:true});
 await ev(()=>window.__lifeos.App.go('tool',{hub:'Career',tool:'cdocs'}));await T(700);t=await view();ok(w+' linked documents open from the list',/Current[\s\S]*Open/.test(t),t);await p.screenshot({path:`/tmp/k2-${w}.png`});
 await p.locator('#view .crdoc button.grow').first().click();await T(700);t=await p.locator('.sheet.on').last().innerText();ok(w+' the link is editable',/Link/.test(t),t);
 await p.close();}
ok('no errors',!errs.length,errs);console.log(n+' ok, '+f+' failed');await b.close();process.exit(f?1:0);})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
