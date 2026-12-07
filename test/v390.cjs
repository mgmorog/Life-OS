// v390 · payday setup + "Finish setting up" checklists: `bash mk.sh && node test/v390.cjs`. Exits 1 on failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(()=>{window.__LIFEOS_INTROS__=true;});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(800);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(600);};
  const view=()=>ev(()=>document.querySelector('#view').innerText);

  /* the Income module starts on its payday form */
  await go('tool',{hub:'Finances',tool:'income'});
  {const t=await view();ok('Income opens on its payday setup, not a blank form',/Set up your payday/.test(t)&&/How often are you paid\?/.test(t)&&/Where does it go\?/.test(t)&&!/Start empty/.test(t),t.slice(0,300));}
  ok('frequency is buttons',await ev(()=>['Weekly','Every 2 weeks','Twice a month','Monthly'].every(l=>[...document.querySelectorAll('#view .pdchips .chip')].some(c=>c.textContent.trim()===l))));
  ok('one-off income stays one tap away, second',/No regular paycheck\? Log other income/.test(await view()));
  ok('Save waits for how often and how much',await ev(()=>[...document.querySelectorAll('#view button')].find(x=>/Save payday/.test(x.textContent)).disabled===true));

  /* Skip for now: the module opens normally and the checklist remembers the skip */
  await ev(()=>[...document.querySelectorAll('#view button')].find(x=>x.textContent.trim()==='Skip for now').click());await p.waitForTimeout(500);
  ok('Skip for now leaves the setup and marks payday skipped',!/How often are you paid\?/.test(await view())&&await ev(()=>window.__lifeos.t.areaTodos('Finances').find(x=>x.key==='payday').skipped===true));

  /* the payday sheet: pick, type, save */
  await ev(()=>{const L=window.__lifeos;L.create('entry',{hub:'Finances',tool:'networth',f:{t:'acct',what:'Main checking',group:'Cash',val:1200}});});
  await ev(()=>window.__lifeos.t.paydaySheet());await p.waitForTimeout(600);
  ok('your accounts are offered as buttons',await ev(()=>[...document.querySelectorAll('.sheet.on .pdchips .chip')].some(c=>c.textContent.trim()==='Main checking')));
  await ev(()=>{const s=document.querySelector('.sheet.on');[...s.querySelectorAll('.pdchips .chip')].find(c=>c.textContent.trim()==='Every 2 weeks').click();});await p.waitForTimeout(150);
  await ev(()=>{const s=document.querySelector('.sheet.on');[...s.querySelectorAll('.pdchips .chip')].find(c=>c.textContent.trim()==='Main checking').click();});await p.waitForTimeout(150);
  await p.fill('.sheet.on label.field:has(.eyebrow) input[inputmode="decimal"], .sheet.on label.field input[type="text"][inputmode="decimal"]','2150').catch(async()=>{await ev(()=>{const i=[...document.querySelectorAll('.sheet.on label.field')].find(l=>/Take-home/.test(l.innerText)).querySelector('input');i.value='2150';i.dispatchEvent(new Event('input',{bubbles:true}));});});
  await ev(()=>{const i=[...document.querySelectorAll('.sheet.on label.field')].find(l=>/Take-home/.test(l.innerText)).querySelector('input');if(!i.value){i.value='2150';}i.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForTimeout(150);
  ok('Save turns on once how often and how much are in',await ev(()=>[...document.querySelectorAll('.sheet.on button')].find(x=>/Save payday/.test(x.textContent)).disabled===false));
  await ev(()=>[...document.querySelectorAll('.sheet.on button')].find(x=>/Save payday/.test(x.textContent)).click());await p.waitForTimeout(500);
  {const r=await ev(()=>{const x=window.__lifeos.get.all('entry').find(e=>e.tool==='income'&&e.f.t==='source');return x?x.f:null;});
   ok('saved as a regular paycheck with how often, how much and the account',!!r&&r.every==='Every 2 weeks'&&+r.amount===2150&&r.acct==='Main checking'&&r.what==='Paycheck',r);}
  ok('the payday item is done',await ev(()=>window.__lifeos.t.areaTodos('Finances').find(x=>x.key==='payday').isDone===true));

  /* Finish setting up: on the area page until everything is done or skipped */
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({areaSetup:Object.assign({},L.get.settings().areaSetup||{},{Finances:'done'})});['income','bills','spending','networth','savings'].forEach(t=>L.t.setToolOn('Finances',t,true));});
  await go('area',{name:'Finances'});
  {const t=await view();ok('Finances shows a Finish setting up list',/Finish setting up Finances/.test(t)&&/Set a budget/.test(t)&&/Add your bills/.test(t)&&/Add any debts/.test(t),t.slice(0,500));
   ok('it counts what is done',/\d of \d done/.test(t));}
  ok('done items leave the list',await ev(()=>![...document.querySelectorAll('.astodo-r')].some(r=>r.dataset.key==='payday'||r.dataset.key==='accts')));
  await ev(()=>{const r=[...document.querySelectorAll('.astodo-r')].find(r=>r.dataset.key==='savings');[...r.querySelectorAll('button')].find(b=>b.textContent.trim()==='Skip').click();});await p.waitForTimeout(500);
  ok('Skip marks an item skipped, with Undo',await ev(()=>{const r=[...document.querySelectorAll('.astodo-r')].find(r=>r.dataset.key==='savings');return !!r&&r.classList.contains('skipped')&&[...r.querySelectorAll('button')].some(b=>b.textContent.trim()==='Undo');}));
  ok('a skipped item is kept as skipped in settings',await ev(()=>!!((window.__lifeos.get.settings().areaTodo||{}).Finances||{}).skip.savings));
  await ev(()=>{const c=window.__lifeos.get.all('settings')[0];});
  await ev(()=>{const L=window.__lifeos;L.t.setToolOn('Finances','savings',false);});await go('area',{name:'Finances'});
  ok('only modules that are on get an item',await ev(()=>!window.__lifeos.t.areaTodos('Finances').some(x=>x.key==='savings')));
  await ev(()=>[...document.querySelectorAll('.astodo button')].find(b=>b.textContent.trim()==='Hide this list').click());await p.waitForTimeout(500);
  ok('Hide this list hides it',!/Finish setting up Finances/.test(await view()));

  /* other areas: each module that is on asks for its first entry */
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({areaSetup:Object.assign({},L.get.settings().areaSetup||{},{Home:'done'})});L.t.setToolOn('Home','chores',true);});
  ok('Home asks for a first chore',await ev(()=>window.__lifeos.t.areaTodos('Home').some(x=>x.key==='first:chores'&&!x.isDone)));

  ok('no page errors',!errs.length,errs);await b.close();process.exit(fails?1:0);})();
