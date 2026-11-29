const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')errs.push('console: '+m.text().slice(0,200));});
await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
await p.evaluate(()=>window.__lifeos.App.go('prefs'));await p.waitForTimeout(500);
await p.screenshot({path:'/home/claude/shots368/hub.png',fullPage:true});
for(const id of ['today','suggest','tasks','reviews','planning','about','areas','fields','smart','claude','asks','display','nav','motion','formats','rewards','calendar','notify','data','learners','holidays']){
 await p.evaluate(id=>window.__lifeos.App.go('setpage',{id}),id);await p.waitForTimeout(350);
 const t=await p.evaluate(()=>document.querySelector('#view').innerText.length);if(t<50)errs.push('empty '+id);
 if(['today','suggest','planning','about','notify','data','motion','claude','smart'].includes(id))await p.screenshot({path:`/home/claude/shots368/${id}.png`,fullPage:true});}
await p.evaluate(()=>{window.__lifeos.App.state.setQ='swipe';window.__lifeos.App.go('prefs');});await p.waitForTimeout(500);
await p.screenshot({path:'/home/claude/shots368/search.png'});
console.log(errs.join('\n')||'no errors');await b.close();})();
