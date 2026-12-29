// v419 · Shave days: `bash mk.sh && node test/shavedays419.cjs`
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const SEED=JSON.parse(fs.readFileSync(path.join(__dirname,'skin-seed.json'),'utf8'));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+String(JSON.stringify(i)).slice(0,500)));if(!c)fails++;};
 const p=await(await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a),T=ms=>p.clock.runFor(ms);
 await p.clock.install({time:new Date('2026-12-29T09:00:00')});await p.goto('file://'+path.join(__dirname,'page.html'));await T(1500);
 await ev(S=>{window.__learning.put({id:'cfg-Health-skin',kind:'entry',hub:'Health',tool:'skin',f:Object.assign({t:'cfg'},JSON.parse(JSON.stringify(S)))});window.__skin.skF().rt.am[1].shave=true;window.__skin.skF().shave={};window.__lifeos.App.go('tool',{hub:'Health',tool:'skin'});},SEED);await T(800);
 const wk=()=>ev(()=>['28','29','30','31'].map(d=>window.__skin.skShaving('2026-12-'+d)).concat(window.__skin.skShaving('2027-01-03')).map(Number).join(''));
 ok('no days picked keeps the old default',await wk()==='11111',await wk());
 await p.locator('#view button[aria-label="Skincare options"]').first().click();await T(500);await p.locator('.menu button',{hasText:'More options'}).click();await T(600);await p.locator('.menu button',{hasText:'Shave days'}).last().click();await T(700);
 for(const d of ['Monday','Tuesday','Thursday','Friday','Saturday']){await p.locator('.sheet.on').last().getByRole('button',{name:d,exact:true}).click();await T(300);}await p.screenshot({path:'/tmp/v419.png'});
 ok('only Wednesday and Sunday',await wk()==='00101',await wk());
 const n=await ev(()=>[window.__skin.skSteps('am','2026-12-29').length,window.__skin.skSteps('am','2026-12-30').length]);ok('the after-shave step shows on Wednesday, not Tuesday',n[1]===n[0]+1,n);
 await ev(()=>{window.__skin.skF().shave['2026-12-29']=true;});ok('the switch still wins for one day',(await wk())[1]==='1');ok('no page errors',!errs.length,errs);await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
