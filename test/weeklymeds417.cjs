// v417 · Weekly meds: `bash mk.sh && node test/weeklymeds417.cjs`
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+String(JSON.stringify(i)).slice(0,700)));if(!c)fails++;};
 for(const [day,sun] of [['2026-12-29',false],['2027-01-03',true]]){const p=await(await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a),T=ms=>p.clock.runFor(ms),O=n=>(sun?'Sunday':'Tuesday')+': '+n;
  await p.clock.install({time:new Date(day+'T09:00:00')});await p.goto('file://'+path.join(__dirname,'page.html'));await T(1500);
  const go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await T(700);},view=()=>ev(()=>document.querySelector('#view').innerText),top=()=>p.locator('.sheet.on').last();
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({areaSetup:{Health:'done'}});const m=(what,f)=>L.create('entry',{hub:'Health',tool:'care',f:Object.assign({t:'med',what,kind:'Medication',dose:'1 tablet',when:'am',time:'08:00',note:'',supply:''},f)}).id;window.__A=m('Daily pill',{});window.__B=m('Weekly shot',{when:'prn',time:''});});await T(500);
  /* change it to weekly from the form */
  await go('tool',{hub:'Health',tool:'meds'});await ev(()=>window.__meds.medSheet(window.__lifeos.get.id(window.__B)));await T(700);
  ok(O('as needed has no How often row'),!/How often/.test(await top().innerText()));
  await top().getByText('When',{exact:true}).click();await T(500);await p.locator('.menu button',{hasText:/^Morning$/}).click();await T(500);
  await top().getByText('How often').click();await T(500);await p.locator('.menu button',{hasText:'Weekly'}).click();await T(500);
  const press=()=>ev(()=>[...document.querySelectorAll('.sheet.on .meddays button')].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.getAttribute('aria-label')).join());
  if(!sun){await top().getByRole('button',{name:'Sunday',exact:true}).click();await T(300);await top().getByRole('button',{name:'Tuesday',exact:true}).click();await T(300);}
  ok(O('only Sunday is on'),await press()==='Sunday',await press());await top().getByRole('button',{name:'Sunday',exact:true}).click();await T(300);ok(O('the last day stays on'),await press()==='Sunday');
  {const r=await ev(()=>[...document.querySelectorAll('.sheet.on .meddays button')].map(x=>{const q=x.getBoundingClientRect();return Math.abs(q.width-q.height)<1;}));ok(O('day buttons are circles'),r.length===7&&r.every(Boolean),r);}
  await p.screenshot({path:`/tmp/v417-form-${day}.png`});await top().getByRole('button',{name:/^(Save|Done)$/}).first().click();await T(900);
  const f=await ev(()=>window.__lifeos.get.id(window.__B).f);ok(O('saved as Sundays'),JSON.stringify(f.days)==='[6]'&&f.when==='am',f);
  {const t=await view();await p.screenshot({path:`/tmp/v417-meds-${day}.png`});ok(O('the page counts it only when due'),t.includes(sun?'0 of 2 taken':'0 of 1 taken')&&/Sundays, morning/.test(t),t);}
  /* Today: its own row, and the daily tick leaves it alone */
  await go('today');{const t=await view();ok(O('on Today only when due'),/Morning meds/.test(t)&&/Weekly shot/.test(t)===sun,t.slice(0,900));}await p.screenshot({path:`/tmp/v417-today-${day}.png`,fullPage:true});
  const took=await ev(dk=>{const M=window.__meds,L=window.__lifeos;const r=L.create('routine',{title:'Shot',steps:[{id:'s1',t:'Meds',min:1,src:'med:pm'}],days:[0,1,2,3,4,5,6],runs:{}});const w=L.get.id(window.__B);M.medTick([L.get.id(window.__A)],'am',true,dk);return[M.medTook(w,dk,'am'),M.medDone(w,dk),M.medCount(dk),M.medDue('am',dk).length,M.medDue('am').length];},day);
  ok(O('daily tick does not mark the shot'),took[0]===false&&took[1]===!sun&&took[2].n===(sun?2:1)&&took[2].d===1&&took[3]===(sun?2:1)&&took[4]===2,took);
  await go('area',{name:'Health'});await go('tool',{hub:'Health',tool:'care'});ok(O('no page errors'),!errs.length,errs);await p.close();}
 await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
