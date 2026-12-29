/* ---------- v370 · the polishing round ---------- */
/* short names that fit: drop a leading verb phrase, keep whole words */
const SHORT_LEAD=/^(pick up|drop off|go to|call|email|text|book|buy|pay|send|reply to|meet|finish|start|review|order)\s+/i;
function shortName(t,max=18){let s=String(t||'').trim();const s2=s.replace(SHORT_LEAD,'');if(s2.length>=4)s=s2.replace(/^./,c=>c.toUpperCase());if(s.length<=max)return s;const w=s.split(/\s+/);let o='';for(const x of w){if((o+' '+x).trim().length>max)break;o=(o+' '+x).trim();}return o||w[0];}
/* one format for time left: 25 min, 1h 5m, 3h 47m */
const fmtLeft=m=>{m=Math.max(0,Math.round(m));return m<60?`${m} min`:fmtDurS(m);};
/* a haptic for each kind of moment */
function hapticKind(kind){const st=get.settings();if(!st.haptics)return;const P={tick:[10],day:[16,60,22],week:[8,70,8,70,8]}[kind]||[10];try{if(navigator.vibrate)navigator.vibrate(P.length===1?P[0]:P);else if(IOS){iosTap();if(P.length>1)setTimeout(iosTap,90);if(P.length>3)setTimeout(iosTap,180);}}catch(e){}}
function hapticDayDone(dk){setTimeout(()=>{try{const it=dayItems(dk),L=[...(it.timed||[]),...(it.anytime||[])].filter(e=>e.kind==='task');if(L.length>=2&&L.every(e=>e.done||isDone(e.rec,dk)))hapticKind('day');}catch(e){}},60);}
/* rings draw in the first time a page opens */
const RINGS_SEEN=new Set();
function ringsDrawIn(root,key){if(!motionOK()||RINGS_SEEN.has(key))return;RINGS_SEEN.add(key);const R=[...root.querySelectorAll('.ring,.acring,.anring,.bring,.cookring')].slice(0,40);R.forEach(n=>{const isR=n.classList.contains('ring'),pn=isR?'--p':'--pp',v=n.style.getPropertyValue(pn);if(!v)return;n.dataset.pv=v;n.dataset.pn=pn;n.style.setProperty(pn,isR?'0':'0%');if(isR)n.style.transition='--p .7s cubic-bezier(.2,.8,.2,1)';});
  requestAnimationFrame(()=>requestAnimationFrame(()=>R.forEach(n=>{if(n.dataset.pv){n.style.setProperty(n.dataset.pn,n.dataset.pv);delete n.dataset.pv;}})));}
/* a quiet sign when you're offline */
function offlineDot(root){try{if(App.state.view!=='today')return;const h=root.querySelector('.page h1');if(!h||h.querySelector('.offdot'))return;const n=typeof dirty!=='undefined'?dirty.size+deleted.size:0;if(navigator.onLine!==false&&!(n&&store.mode==='synced'&&navigator.onLine===false))return;h.append(el('button',{class:'offdot','aria-label':`Offline${n?`, ${n} changes waiting`:''}`,onclick:e=>{e.stopPropagation();toast(`Offline${n?` · ${n} change${n===1?'':'s'} waiting to sync`:' · changes are saved on this phone'}`,null,null,{force:true});}}));}catch(e){}}
function polishAfter(root,S){try{ringsDrawIn(root,S.view+'|'+JSON.stringify(S.params||{}));}catch(e){}offlineDot(root);/* v372 · one line under each chart */try{if(S.view==='insights'&&typeof c4ChartLines==='function')setTimeout(()=>c4ChartLines(root,'Insights'),400);}catch(e){}}
/* one look for empty pages: a circle icon, a line, one button */
const EMPTY_IC={Tasks:'task',Habits:'habit',Goals:'target',Lists:'list',Inbox:'inbox',Routines:'routine'};
function emptyLook(t,s,{icon=null,action=null}={}){const ic0=icon||EMPTY_IC[(App.state.view||'').replace(/^./,c=>c.toUpperCase())]||'check';const inp=document.querySelector('#view .page input');
  return el('div',{class:'empty1'},el('span',{class:'e1c',html:ic(ic0,IC.lg)}),el('b',{},t),s?el('span',{},s):null,action||(/^(No|Your first)\b/.test(t)?Button(t.replace(/^No (.+?) yet$/,'Add a $1').replace(/^Add a (\w+)s\b/,'Add a $1').replace(/^Your first (\w+)$/,'Add a $1'),{variant:'secondary',size:'sm',onclick:()=>{const i=document.querySelector('#view .page input');if(i){i.focus();i.scrollIntoView({block:'center',behavior:'smooth'});}}}):null));}
/* a friendlier empty Today: one calm card instead of three empty ones */
function todayEmpty(page,dk,secs){if(dk!==todayK())return;const it=dayItems(dk),tasks=[...(it.timed||[]),...(it.anytime||[])].filter(e=>e.kind!=='habit'),hab=[...(it.timed||[]),...(it.anytime||[])].filter(e=>e.kind==='habit');let late=0;try{late=get.all('task').filter(t=>isOpenTask(t)&&t.date&&t.date<dk).length;}catch(e){}
  if(tasks.length||late||hab.length)return;/* v417 · meds due today never hide behind the empty card */try{if(get.settings().areaDue!==false&&vtTodayRows(dk).some(r=>/^dm[gw]/.test(r.id)))return;}catch(e){}const hide=['tasks','sched','top3'].map(k2=>secs[k2]).filter(Boolean);if(!hide.length)return;hide.forEach(n=>n.style.display='none');
  const c=el('section',{class:'card tdempty1','data-tk':'empty'},el('span',{class:'e1c',html:ic('sun',IC.lg)}),el('b',{},'Nothing planned yet'),el('span',{},'Pick a few things for today, or let Life OS suggest some.'),el('div',{class:'abfb'},Button('Plan my day',{variant:'primary',size:'sm',onclick:()=>planDaySheet(dk)}),Button('Add a task',{variant:'link',size:'sm',onclick:()=>taskSheet(null,{date:dk})})));hide[0].before(c);}
/* toasts never cover what you tapped: the page gets a little more room while one shows */
/* the Calendar bar steps aside while you scroll down */
function polishBoot(){try{const t=$('#toast');if(t)new MutationObserver(()=>document.body.classList.toggle('toasting',t.classList.contains('on'))).observe(t,{attributes:true,attributeFilter:['class']});}catch(e){}
  let y0=scrollY;addEventListener('scroll',()=>{const y=scrollY,d=y-y0;if(Math.abs(d)<6)return;document.body.classList.toggle('bar-away',d>0&&y>120);y0=y;},{passive:true});
  addEventListener('online',()=>App.refresh());addEventListener('offline',()=>App.refresh());}
