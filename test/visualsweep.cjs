// Screenshot 33 screens with a frozen clock and no motion: bash mk.sh && node test/visualsweep.cjs <outdir>. Run before and after a style change and diff the folders to see exactly what moved.
const {chromium}=require('playwright');
const out=process.argv[2];require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const p=await ctx.newPage();await p.clock.install({time:new Date('2026-11-29T19:30:00')});
await p.goto('file:///home/claude/life-os/test/page.html');await p.clock.runFor(1500);
await p.evaluate(()=>window.__lifeos.loadDemo());await p.clock.runFor(2000);
await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'});
const reset=()=>p.evaluate(()=>{document.querySelectorAll('.sheet,.menu,.toast').forEach(s=>s.remove());document.querySelectorAll('.scrim').forEach(s=>s.classList.remove('on'));document.documentElement.classList.remove('sheet-up');document.body.style.cssText='';});
const L=[['today','today',{},0],['today2','today',{},800],['today3','today',{},1600],['today4','today',{},2400],['more','more',{},0],['more2','more',{},900],['studio','studio',{},0],['calendar','calendar',{},0],['prefs','prefs',{},0],['reviews','reviews',{},0],
['income','tool',{hub:'Finances',tool:'income'},0],['bills','tool',{hub:'Finances',tool:'bills'},0],['spending','tool',{hub:'Finances',tool:'spending'},0],['area','area',{name:'Health'},0],['areas','areas',{},0],['tasks','tasks',{},0],['habits','habits',{},0],['goals','goals',{},0],['inbox','inbox',{},0],['lists','lists',{},0],['year','year',{},0],['reports','reports',{},0],['done','done',{},0],['projects','projects',{},0],['trackers','trackers',{},0],['views','views',{},0],['noticed','noticed',{},0],['mydash','mydash',{},0]];
for(const [n,v,params,y] of L){try{await reset();await p.evaluate(([v,params])=>{window.__lifeos.App.go(v,params);},[v,params]);await p.clock.runFor(800);await p.evaluate(y=>scrollTo(0,y),y);await p.clock.runFor(800);await p.evaluate(()=>document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}}));await p.clock.runFor(100);await p.screenshot({path:`${out}/${n}.png`});}catch(e){console.log(n,e.message.slice(0,90));}}
const S=[['ci',()=>{const L=window.__lifeos;L.t.ciEditSheet(L.todayK());}],['shut',()=>window.__lifeos.t.shutdownSheet()],['capture',()=>window.__lifeos.captureSheet(null)],['tasksheet',()=>window.__lifeos.sheets.task(null)],['habitsheet',()=>window.__lifeos.sheets.habit(null)]];
for(const [n,f] of S){try{await reset();await p.evaluate(()=>{window.__lifeos.App.go('today');scrollTo(0,0);});await p.clock.runFor(800);await p.evaluate(f);await p.clock.runFor(1200);await p.evaluate(()=>document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}}));await p.clock.runFor(100);await p.screenshot({path:`${out}/${n}.png`});}catch(e){console.log(n,e.message.slice(0,90));}}
await b.close();})();
