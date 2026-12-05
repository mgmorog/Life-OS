// design pass screenshots: node test/_designshots.cjs <outdir> <prefix>
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2],pre=process.argv[3]||'x';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
const ev=f=>p.evaluate(f);const go=async v=>{await p.evaluate(v=>window.__lifeos.App.go(...v),v);await p.waitForTimeout(700);};
await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
await ev(()=>window.__lifeos.loadDemo(true));await p.waitForTimeout(1300);
await go(['today']);await p.screenshot({path:`${out}/${pre}-today.png`});
await go(['tool',{hub:'Finances',tool:'spending'}]);
await ev(()=>{const b=document.querySelector('#view [aria-label="Spending options"]');const r=b.getBoundingClientRect();b.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+5,clientY:r.bottom}));});
await p.waitForTimeout(60);await p.screenshot({path:`${out}/${pre}-menu-opening.png`,clip:{x:0,y:0,width:390,height:420}});
await p.waitForTimeout(400);await p.screenshot({path:`${out}/${pre}-menu.png`,clip:{x:0,y:0,width:390,height:420}});
await p.keyboard.press('Escape');await ev(()=>document.querySelectorAll('.mscrim').forEach(x=>x.click()));await p.waitForTimeout(400);
await p.screenshot({path:`${out}/${pre}-stats.png`});
await ev(()=>window.__lifeos.x.toast('Habit logged',()=>{},'Undo',{force:true}));await p.waitForTimeout(500);
await p.screenshot({path:`${out}/${pre}-toast.png`,clip:{x:0,y:600,width:390,height:244}});
await ev(()=>{const L=window.__lifeos,t=L.get.all('task').find(x=>x.title==='Book flights')||L.get.all('task')[0];L.sheets.task(t);});await p.waitForTimeout(800);
await p.screenshot({path:`${out}/${pre}-sheet.png`});
await b.close();})();
