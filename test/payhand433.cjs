/* v433 · paid on two set days, and one job handing over to the next */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME}),errs=[];let n=0,f=0;const ok=(t,c,x)=>{console.log(c?'  ok  ':'  FAIL',t,c?'':JSON.stringify(x));c?n++:f++;};
for(const [now,first] of [['2026-12-29','2026-12-16'],['2027-01-18','2027-01-13'],['2027-01-25','2027-01-25'],['2027-03-01','2027-02-25']]){
 const p=await (await b.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true,timezoneId:'America/New_York'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.clock.setFixedTime(new Date(now+'T14:00:00-05:00'));await p.goto('file://'+__dirname+'/page.html');await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const L=window.__lifeos;L.get.all('entry').filter(x=>x.hub==='Finances').forEach(x=>L.remove(x.id));const C=(t,f)=>L.create('entry',{hub:'Finances',tool:t,f});
  C('income',{t:'source',what:'Old job',amount:2839.43,every:'Every 2 weeks',start:'2026-12-16',end:'2027-01-13'});C('income',{t:'source',what:'New job',amount:4400,every:'Twice a month',start:'2027-01-25',day2:11,end:''});
  [['Car',465.9,11],['Chase',151,22],['Amex',42.88,27],['Discover',563,28],['Loan',552.93,2]].forEach(([what,amount,day])=>C('bills',{what,amount,day,pay:'Autopay'}));
  return window.__fin.fnChecks(6).map(c=>({a:c.a,b:c.b,amt:c.amt,bills:c.bills.map(o=>o.r.f.what)}));});
 ok(now+' starts with the current check',r[0]&&r[0].a===first,r);
 const g=r.map(c=>c.a);ok(now+' new job pays on the 11th and 25th',r.filter(c=>c.a>='2027-01-25').every(c=>/-(11|25)$/.test(c.a)&&c.amt===4400)&&g.some(d=>/-11$/.test(d))&&g.some(d=>/-25$/.test(d)),g);
 ok(now+' old pay until then',r.filter(c=>c.a<'2027-01-25').every(c=>c.amt===2839.43),r);
 const c25=r.find(c=>/-25$/.test(c.a)),c11=r.find(c=>/-11$/.test(c.a));ok(now+' bills land on the right check',c25.bills.join()==='Amex,Discover,Loan'&&c11.bills.join()==='Car,Chase',[c25,c11]);
 await p.evaluate(()=>window.__lifeos.App.go('tool',{hub:'Finances',tool:'income'}));await p.waitForTimeout(700);const t=await p.evaluate(()=>document.querySelector('#view').innerText);ok(now+' Income page',!/undefined|NaN/.test(t)&&(now==='2026-12-29'?/Dec 30/.test(t):now==='2027-01-18'?/Jan 25/.test(t):now==='2027-01-25'?/Payday today/i.test(t):/Mar 11/.test(t)),t.slice(0,500));
 await p.screenshot({path:`/tmp/h-${now}.png`,fullPage:true});await p.close();}
ok('no errors',!errs.length,errs);console.log(n+' ok, '+f+' failed');await b.close();process.exit(f?1:0);})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
