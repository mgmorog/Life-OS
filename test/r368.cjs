// v368 · Settings round: `bash mk.sh && node test/r368.cjs`. Exits 1 on failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(450);};
  const txt=()=>ev(()=>document.querySelector('#view').innerText);const set=o=>ev(o=>window.__lifeos.t.setSettings(o),o);
  // 1 · the Settings home
  await go('prefs');let t=await txt();
  ok('1 hub groups',['Your day','You','Smart and Claude','Look and feel','Connected and data'].every(x=>t.includes(x)),t.slice(0,400));
  ok('1 About you sits under You',/You\s+About you\s+Your week & planning/.test(t));
  // 2 · finish About you
  ok('2 finish card shows',await ev(()=>!!document.querySelector('.abfin')));
  await set({workStyle:{peak:'morning'},seasonRank:['Career'],meetMax:4,protectedTimes:[{title:'Dinner',days:[0,1,2,3,4,5,6],from:'18:00',to:'19:00'}],neverSuggest:['No calls on Fridays']});await go('today');await go('prefs');
  ok('2 finish card leaves once all five are set',await ev(()=>!document.querySelector('.abfin')));
  // 3 · search: where it lives, flip it there, recently changed
  await ev(()=>{window.__lifeos.App.state.setQ='swipe between';window.__lifeos.App.go('prefs');});await p.waitForTimeout(500);
  ok('3 search shows the path',/Accessibility & motion › Gestures/.test(await txt()));
  const before=await ev(()=>window.__lifeos.get.settings().daySwipe!==false);
  await p.click('.setres .sw');await p.waitForTimeout(400);
  ok('3 a switch flips from the results',await ev(()=>window.__lifeos.get.settings().daySwipe!==false)!==before);
  await ev(()=>{window.__lifeos.App.state.setQ='';});await go('setpage',{id:'motion'});
  await p.evaluate(()=>{const r=[...document.querySelectorAll('#view .li, #view [class*=row]')].find(n=>/Grow from the tap/.test(n.innerText)&&n.querySelector('.sw'));r.querySelector('.sw').click();});await p.waitForTimeout(300);
  await go('prefs');ok('3 recently changed lists it',/Recently changed[\s\S]*Grow from the tap/.test(await txt()));
  // 4,5,10,6 · one place each
  await go('setpage',{id:'suggest'});t=await txt();
  ok('14 suggestions page has topics',['Tasks and time','Habits','Money and home','People and places','Looking back','Stopped'].every(x=>t.includes(x)),t.slice(0,300));
  ok('4,5,9,10 moved switches are not here',!/^(Your best hours|Why did it slip\?|Batch similar tasks|Protect focus time|Daily health check-in)$/m.test(t));
  await go('setpage',{id:'today'});t=await txt();
  ok('14 Today settings no longer hold the nudges',!/Streak saver|Leave-by times/.test(t)&&/Suggestions on Today/.test(t));
  await go('setpage',{id:'smart'});t=await txt();ok('4,21 best hours in Smart with Show on Today',/What Life OS learns/.test(t)&&/Your best hours/.test(t)&&/Offer to block them on Today/.test(t));
  ok('5 the slip nudge follows Why it moved',await ev(()=>{const L=window.__lifeos;L.t.setSettings({trk:{moved:false},sm_slip:true});const a=L.x.smOn?L.x.smOn('slip'):null;L.t.setSettings({trk:{}});return a;})===false);
  ok('10 batching follows About you',await ev(()=>{const L=window.__lifeos;L.t.setSettings({workStyle:{batch:'spread'}});const a=L.x.smOn('batch');L.t.setSettings({workStyle:{batch:'batch'}});return a===false&&L.x.smOn('batch')===true;}));
  await go('setpage',{id:'about'});t=await txt();ok('6 health check-in is a check-in prompt',/Health check-in/.test(t));
  ok('16 check-in times in About you',/When to ask/.test(t));ok('17 bedtime goal',/Bedtime goal/.test(t));ok('19 ask again each quarter',/Ask again each quarter/.test(t));
  // 7,9,11,12,13,18 · Your week & planning
  await go('setpage',{id:'planning'});t=await txt();
  ok('11 quiet weekends in Your week',/Quiet weekends/.test(t));ok('12 how full a day should be',/How full a day should be/.test(t)&&!/Daily capacity/.test(t));
  ok('9 protect evenings folded into protected time',!/Protect evenings/.test(t)&&/Protected time/.test(t));ok('18 work hours limit',/Work hours limit/.test(t));ok('13 week start moved out',!/Week starts on/.test(t));
  await go('setpage',{id:'formats'});ok('13 week and year start in Formats',/Week starts on[\s\S]*Year starts in/.test(await txt()));
  ok('7 real hours learned from the log',await ev(()=>{const L=window.__lifeos;for(let i=1;i<=10;i++){const d=new Date();d.setDate(d.getDate()-i);if(d.getDay()===0||d.getDay()===6)continue;const dk=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;L.x.tr.set(dk,{workStart:'08:20',workEnd:'17:40'});}L.App.go('setpage',{id:'planning'});return true;}));
  await p.waitForTimeout(400);ok('7 You actually work row',/You actually work[\s\S]*8:20 AM/.test(await txt()));
  // 15 · header icons picker
  await go('setpage',{id:'today'});await p.evaluate(()=>[...document.querySelectorAll('.hdpick .chip')].find(c=>/Search/.test(c.innerText)).click());await p.waitForTimeout(300);
  ok('15 a third icon swaps out the oldest',JSON.stringify(await ev(()=>window.__lifeos.get.settings().hdIcons))==='["inbox","search"]');
  // 29 · gestures, 28 · light only
  await go('setpage',{id:'motion'});t=await txt();ok('29 gestures group',/Gestures[\s\S]*Swipe right[\s\S]*Swipe between days[\s\S]*Grow from the tap/.test(t));
  await go('setpage',{id:'display'});ok('28 no dark mode choice',!/Match phone|Dark/.test(await txt()));
  ok('28 dark mode switches back to light',await ev(()=>{const L=window.__lifeos;L.t.setSettings({mode:'dark'});L.x.setxBoot();return L.get.settings().mode==='light';}));
  // 26,27 · notifications
  await go('setpage',{id:'notify'});t=await txt();ok('26 every reminder time in Notifications',['Plan tomorrow','Evening shutdown','Task reminders','Time blocks','All-day items','Check-ins'].every(x=>t.includes(x)),t.slice(0,500));
  ok('26 wind-down shows once a bedtime goal is set',await ev(async()=>{window.__lifeos.t.setSettings({bedGoal:1380});window.__lifeos.App.go('setpage',{id:'notify'});await new Promise(r=>setTimeout(r,400));return /Wind-down reminder/.test(document.querySelector('#view').innerText);}));
  ok('27 a reminder you act on later is offered a new time',await ev(()=>{const L=window.__lifeos,tk=L.todayK();const h=L.create('habit',{title:'Floss',target:7,time:1260,reminder:0,tod:'set',repeat:{type:'daily'}});for(let i=1;i<=4;i++){const d=new Date();d.setDate(d.getDate()-i);const dk=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;L.x.tr.set(dk,{rem:[{t:1335+i,key:h.id,act:'done'}]});}const c=L.x.remCand();return c.some(x=>x.title==='Floss'&&x.at===1335);}));
  ok('27 Today offers it',await ev(()=>{const L=window.__lifeos,out=[];L.x.tr.rows(L.todayK(),t=>out.push(t));return out.some(t=>/Remind you about Floss at 10:15 PM/.test(t));}));
  // 16 · energy prompt follows the times you pick
  ok('16 energy prompt waits for your first time',await ev(()=>{const L=window.__lifeos,tk=L.todayK();L.remove('day-'+tk);L.t.setSettings({trkN:1,trkTimes:[1439],trk:{sleep:false,where:false,hours:false,mood:false,stress:false,social:false,rating:false}});const c=L.x.tr.card(tk);L.t.setSettings({trk:{},trkN:3,trkTimes:null});return !c;}));
  // 18,19 · Today rows
  ok('19 a new quarter asks to re-rank',await ev(()=>{const L=window.__lifeos,out=[];L.t.setSettings({seasonRank:['Career','Health'],seasonAt:'2020-01-15'});L.x.tr.rows(L.todayK(),t=>out.push(t));return out.some(t=>/new quarter/.test(t));}));
  // 20 · calendar bands and pins
  await go('setpage',{id:'calendar'});t=await txt();ok('20 calendar extras: protected time and anchors',/Protected time[\s\S]*Weekly anchors/.test(t));
  ok('20 protected band on the day',await ev(()=>window.__lifeos.x.protBands(window.__lifeos.todayK()).length===1));
  // 22-25 · Claude and Help
  await go('setpage',{id:'claude'});t=await txt();
  ok('22 asks trimmed with a link to all',/All \d+ asks/.test(t));ok('23 ideas and errors moved off the Claude page',!/Suggest an idea|Send error reports/.test(t));
  ok('24 check-in sharing switches',/From your check-ins[\s\S]*Check-ins[\s\S]*Day log[\s\S]*Big decisions/.test(t));ok('25 About you permission',/Change it[\s\S]*Ask first[\s\S]*Only read/.test(t));
  await go('setpage',{id:'asks'});ok('22 Things to ask Claude page',/Copy/.test(await txt()));
  await go('setpage',{id:'data'});t=await txt();ok('23 Help holds ideas and error reports',/Suggest an idea/.test(t)&&/Send error reports/.test(t)&&/Things to ask Claude/.test(t));
  // 30 · personal log
  ok('30 personal log rows',/Your personal log[\s\S]*Keep check-ins for[\s\S]*Download my log[\s\S]*Clear my log/.test(t));
  ok('30 log as CSV',await ev(()=>{const c=window.__lifeos.x.logCsv();return /^date,bed,wake/.test(c)&&/08:20/.test(c);}));
  ok('30 old days pruned',await ev(()=>{const L=window.__lifeos;L.x.tr.set('2020-01-01',{mood:'Good'});L.t.setSettings({logKeep:90});L.x.logPrune();return !L.get.id('day-2020-01-01');}));
  // level
  ok('14 Fewer shows at most two suggestions',await ev(async()=>{const L=window.__lifeos;L.t.setSettings({sugLevel:'few'});L.App.go('today');await new Promise(r=>setTimeout(r,600));const n=document.querySelectorAll('.sugcard .suglist > *').length;const more=!!document.querySelector('.sugcard .sugmore');L.t.setSettings({sugLevel:'bal'});return n<=2&&!more;}));
  ok('no page errors',errs.length===0,errs);
  await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
