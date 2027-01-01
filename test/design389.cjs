// v389 design pass (tokens, motion, spacing, labels): `bash mk.sh && node test/design389.cjs`. Exits 1 on failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(800);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(500);};
  await ev(()=>window.__lifeos.loadDemo(true));await p.waitForTimeout(1300);
  const rootVar=n=>ev(n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),n);

  /* A · tokens */
  ok('alpha borders: --border is ink with alpha',/^rgb\(.*\/\s*\.?\d/.test(await rootVar('--border')),await rootVar('--border'));
  ok('area colours are OKLCH at one lightness',await ev(()=>{const cs=getComputedStyle(document.documentElement);const L=['health','home','finances','career','travel'].map(a=>/^oklch\(\.57 /.test(cs.getPropertyValue('--a-'+a).trim()));return L.every(Boolean);}));
  ok('color-mix runs in oklch',await ev(()=>![...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>/color-mix\(in srgb/.test(r.cssText));}catch(e){return false;}})));
  ok('light only: a saved dark mode still renders light',await ev(()=>{const L=window.__lifeos;L.t.setSettings({mode:'dark'});L.App.refresh();const m=document.documentElement.dataset.mode;L.t.setSettings({mode:'light'});return m==='light';}));
  ok('sheet height uses dvh',await ev(()=>[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>r.selectorText==='.sheet'&&/dvh/.test(r.style.maxHeight));}catch(e){return false;}})));
  ok('text on a warm tint takes a dark amber',/oklch\(\.4/.test(await rootVar('--on-amber-soft')),await rootVar('--on-amber-soft'));

  /* B · motion */
  const bez=v=>(v.match(/cubic-bezier\(([^)]*)\)/)||[,''])[1].split(',').map(Number);
  {const s=bez(await rootVar('--spring')),c=bez(await rootVar('--celebrate'));ok('no bounce on everyday UI: --spring never overshoots',s.length===4&&s[1]<=1&&s[3]<=1&&c[1]>1,{s,c});}
  ok('a switch knob eases without overshoot',await ev(()=>{const sw=document.createElement('button');sw.className='sw';document.body.append(sw);const t=getComputedStyle(sw,'::after').transitionTimingFunction;sw.remove();return !/1\.[1-9]/.test(t);}));
  await go('tool',{hub:'Finances',tool:'spending'});
  await ev(()=>{document.querySelectorAll('.sheet,.menu').forEach(x=>x.remove());const b=document.querySelector('#view [aria-label="Spending options"]');const r=b.getBoundingClientRect();b.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+5,clientY:r.bottom}));});await p.waitForTimeout(250);
  {const o=await ev(()=>{const m=document.querySelector('.menu:not(.out)');return m?{origin:m.dataset.origin,to:getComputedStyle(m).transformOrigin,w:m.offsetWidth,l:m.getBoundingClientRect().left}:null;});
   ok('a menu from a right-side button grows from its top right',o&&o.origin==='top right'&&parseFloat(o.to)>o.w/2,o);}
  ok('menu items are concentric with the menu (row radius minus inset)',await ev(()=>{const m=document.querySelector('.menu:not(.out)'),b=m.querySelector('button');return parseFloat(getComputedStyle(b).borderTopLeftRadius)===parseFloat(getComputedStyle(m).borderTopLeftRadius)-parseFloat(getComputedStyle(m).paddingTop);}));
  {const s=await ev(()=>{window.__lifeos.x.closeMenu?window.__lifeos.x.closeMenu():document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));const m=document.querySelector('.menu');return m?{out:m.classList.contains('out'),inert:m.inert,role:m.getAttribute('role'),anim:getComputedStyle(m).animationName}:null;});
   ok('closing a menu animates it out (inert, no role) before removing it',s&&s.out&&s.inert&&!s.role&&s.anim==='menuOut',s);
   await p.waitForTimeout(450);ok('…and then it is gone',await ev(()=>!document.querySelector('.menu')));}
  await ev(()=>window.__lifeos.x.toast('Saved',null,'Undo',{force:true}));await p.waitForTimeout(300);
  ok('a save toast pulses its label once',await ev(()=>!!document.querySelector('#toast span.cpulse')||getComputedStyle(document.querySelector('#toast span')).animationName==='cpulse'));

  /* C · spacing */
  ok('toast sides are equal',await ev(()=>{const cs=getComputedStyle(document.querySelector('#toast'));return cs.paddingLeft===cs.paddingRight;}),await ev(()=>{const cs=getComputedStyle(document.querySelector('#toast'));return [cs.paddingLeft,cs.paddingRight];}));
  ok('stats share one number-to-label gap',(await rootVar('--gap-stat'))!=='' && await ev(()=>{const d=document.createElement('div');d.className='stat';document.body.append(d);const g=getComputedStyle(d).rowGap;d.remove();return g===getComputedStyle(document.documentElement).getPropertyValue('--s2').trim()||parseFloat(g)===8;}));
  {const bad=[];for(const v of ['today','tasks','habits','goals','projects','more','prefs']){await go(v);bad.push(...await ev(()=>[...document.querySelectorAll('#view button, #view .btn')].map(b=>(b.innerText||'').trim()).filter(t=>/^([A-Z][a-z]+ ){1,4}[A-Z][a-z]+$/.test(t)&&!/\b(Today|Studio|Inbox|Claude|Life OS|Workouts|Google|Apple|Top|Japan|Q1|AP|Dr|Sam|Alex|Priya|Lee|Roswell|Park|Workday|Delta|United|SkyMiles|Amazon)\b/.test(t))));}
   ok('buttons are in sentence case',!bad.length,bad.slice(0,8));}

  /* D · forms */
  await ev(()=>{const L=window.__lifeos,t=L.get.all('task').find(x=>!x.dur&&!x.deadline&&x.time==null&&!x.done);L.sheets.task(t);});await p.waitForTimeout(700);
  {const r=await ev(()=>{const s=document.querySelector('.sheet.on'),txt=s.innerText;return{more:/More details/.test(txt),dead:!!s.querySelector('[aria-label="Set a deadline"]'),rem:/Reminder/.test(txt)};});
   ok('task sheet: basics first, How long and Deadline under More details',r.more&&!r.dead,r);
   ok('task sheet: no Reminder row until there is a time',!r.rem,r);}
  await ev(()=>{const b=[...document.querySelectorAll('.sheet.on .row')].find(x=>/More details/.test(x.innerText||''));b&&b.click();});await p.waitForTimeout(300);
  ok('More details shows How long and Deadline',await ev(()=>!!document.querySelector('.sheet.on [aria-label="Set a deadline"]')&&/How long/.test(document.querySelector('.sheet.on').innerText)));
  await ev(()=>window.__lifeos.sheets.block(null));await p.waitForTimeout(700);
  ok('Place and Notes keep a visible label; the title field does not need one',await ev(()=>{const lab=t=>[...document.querySelectorAll('.sheet.on label.field>.eyebrow')].find(x=>x.textContent.trim()===t);const vis=x=>x&&x.getBoundingClientRect().width>2;return vis(lab('Place'))&&vis(lab('Notes'))&&!vis(lab('Title'));}));

  {const id=await ev(()=>{const L=window.__lifeos;return L.create('goal',{title:'Read 12 books',steps:Array.from({length:12},(_,i)=>({id:'s'+i,t:'Book '+(i+1),d:i<2})),deadline:L.todayK().slice(0,4)+'-12-28',createdAt:Date.now()-60*864e5}).id;});
   await ev(()=>document.querySelectorAll('.sheet').forEach(x=>x.remove()));await go('plan',{id});
   const r=await ev(()=>{const s=[...document.querySelectorAll('#view svg[role=img]')].find(x=>/pace/.test(x.getAttribute('aria-label')||''));return s?{labels:[...s.querySelectorAll('text.dlab')].map(t=>t.textContent),legend:!!s.closest('.card').querySelector('.olegend')}:null;});
   ok('forecast lines are labelled where they run, with no legend',r&&r.labels.includes('Your pace')&&r.labels.includes('Pace needed')&&!r.legend,r);}
  await ev(()=>document.querySelectorAll('.sheet').forEach(x=>x.remove()));await go('tool',{hub:'Finances',tool:'income'});
  await ev(()=>document.querySelector('#view [aria-label="New income"]').click());await p.waitForTimeout(400);await p.getByText('One-time income',{exact:true}).click();await p.waitForTimeout(700);
  {const f=await ev(()=>{const l=document.querySelector('.sheet.on label.field'),e=l&&l.querySelector('.eyebrow'),i=l&&l.querySelector('input');return l?{label:e&&e.textContent,vis:!!e&&e.getBoundingClientRect().width>2,ph:i&&i.placeholder}:null;});
   ok('income asks for its Source with an example, not a bare "From"',f&&f.label==='Source'&&f.vis&&/Paycheck/.test(f.ph||''),f);}
  ok('no page errors',!errs.length,errs);await b.close();process.exit(fails?1:0);})();
