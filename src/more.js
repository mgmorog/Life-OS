/* ---------- More, search, and every place behind it ---------- */
const PLACES={
 inbox:{n:'Inbox',i:'inbox',g:'organize'},tasks:{n:'Tasks',i:'task',g:'organize'},habits:{n:'Habits',i:'habit',g:'organize'},routines:{n:'Routines',i:'routine',g:'organize'},goals:{n:'Goals',i:'target',g:'organize'},lists:{n:'Lists',i:'list',g:'organize'},done:{n:'Done',i:'check',g:'organize'},
 trash:{n:'Recently deleted',i:'trash'},
 reviews:{n:'Reviews',i:'clip',g:'reflect'},checkins:{n:'Check-ins',i:'sun',g:'reflect'},insights:{n:'Insights',i:'chart',g:'reflect'},discover:{n:'Discover',i:'compass'},tools:{n:'Tools & Resources',i:'books'},archive:{n:'Archive',i:'archive'},areas:{n:'Life areas',i:'leaf'},
 today:{n:'Today',i:'sun'},studio:{n:'Studio',i:'layers'},calendar:{n:'Calendar',i:'cal'},noticed:{n:'Noticed',i:'spark'},year:{n:'Year at a glance',i:'cal'},goalsboard:{n:'Goals overview',i:'target'},
};
/* v325 · the page you came from, even when it's the same kind of page */
function sameSpot(a,b){if(!a||!b||a.view!==b.view)return false;try{return JSON.stringify(a.params||{})===JSON.stringify(b.params||{});}catch(e){return true;}}
const backBtn=(label='More',to='more')=>{const st=App.state.stack||[];let i=st.length-1;while(i>=0&&sameSpot(st[i],App.state))i--;const top=st[i];if(top&&top.t)label=top.t;/* v370 · Settings goes back to the tab you came from */if(App.state.view==='prefs'){const TB={today:'Today',studio:'Studio',calendar:'Calendar',more:'More'};let j=i;while(j>=0&&!(st[j]&&TB[st[j].v||st[j].view]))j--;const tv=j>=0?(st[j].v||st[j].view):'more';return el('button',{class:'back',onclick:()=>App.go(tv),html:ic('chevl',IC.md)+`<span class="clip">${TB[tv]||'More'}</span>`});}return el('button',{class:'back',onclick:()=>App.back(to),html:ic('chevl',IC.md)+`<span class="clip">${esc(label)}</span>`});};
function pageHead(title,sub,{back='More',to='more',actions=null,icon=null}={}){return PageHeader({back:{label:back,to},title,subtitle:sub,actions});}
function placeCount(id){
  const tk=todayK();
  switch(id){
    case 'inbox':{const n=get.all('idea').length;return{c:n||'',s:n?`${n} idea${n>1?'s':''} to sort`:'Nothing to sort'};}
    case 'tasks':{const d=carried().length+get.all('task').filter(t=>t.date&&occursOn(t.date,t.repeat,tk,t.skip)&&!isDone(t,tk)).length;return{c:d?`${d} today`:'',s:d?`${d} left today`:(n=>n?`${n} open`:'None yet')(get.all('task').filter(isOpenTask).length)};}
    case 'habits':{const hs=get.all('habit'),l=habitsToday().filter(h=>!habitDone(h,tk)).length;return{c:l?`${l} left`:'',s:hs.length?(l?`${l} left today`:`${hs.length} active`):'None yet'};}
    case 'routines':{const r=get.all('routine');return{c:'',s:r.length?`${r.length} routine${r.length>1?'s':''}`:'None yet'};}
    case 'goals':{const g=get.all('goal');return{c:'',s:g.length?`${g.length} active`:'None yet'};}
    case 'lists':{const l=get.all('list');return{c:'',s:l.length?`${l.length} list${l.length>1?'s':''}`:'None yet'};}
    case 'reviews':return{c:'',s:`Weekly review due ${DOW[get.settings().reviewDay??0].slice(0,3)}`};
    case 'insights':return{c:'',s:'Plans vs. what happened'};
    default:return{c:'',s:''};
  }
}
const readRecent=()=>{try{return JSON.parse(localStorage.getItem('lifeos-recent')||'[]');}catch(e){return[];}};
function noteRecent(r){if(!r||!r.id)return;const list=readRecent().filter(x=>x!==r.id);list.unshift(r.id);try{localStorage.setItem('lifeos-recent',JSON.stringify(list.slice(0,6)));}catch(e){}}
const KINDN={task:'Task',block:'Time block',allday:'All-day',habit:'Habit',goal:'Goal',project:'Goal',routine:'Routine',list:'List',idea:'Idea',resource:'Resource',wait:'Waiting on'};
const KINDI={task:'task',block:'hour',allday:'cal',habit:'habit',goal:'target',routine:'routine',list:'list',idea:'inbox',resource:'books',wait:'time'};
function openRec(r){switch(r.kind){case 'task':taskSheet(r);break;case 'block':blockSheet(r);break;case 'allday':alldaySheet(r);break;case 'habit':App.go('habit',{id:r.id});break;case 'goal':App.go('plan',{id:r.id});;break;case 'routine':App.go('routine',{id:r.id});break;case 'list':App.go('list',{id:r.id});break;case 'idea':captureSheet(r);break;case 'resource':resourceSheet(r);break;case 'wait':waitSheet(r);break;}noteRecent(r);}
/* when the next review is due: [text, due now?] */
function nextReviewLine(){const s=get.settings();if(s.weeklyReview===false)return pendingReviews().length?['Due now',true]:null;const tk=todayK(),c=rvCur();if(!rvCovered(c.a)&&c.due<=tk)return[c.due===tk?'Weekly review due today':'Weekly review due',true];
  let d=c.due;while(d<=tk)d=addK(d,7);return[`Next review ${relDay(d)==='Tomorrow'?'tomorrow':daysBetween(tk,d)===7?'next '+DOW[fromK(d).getDay()]:DOW[fromK(d).getDay()]}`,false];}
function viewMore(root){
  if(App.state.loading&&!recs.size){root.append(tabSkeleton('more'));return;}
  const S=get.settings(),page=el('div',{class:'page'});
  /* v387 · Edit this page lives in the ••• menu; something new shows as a dot on the gear, not a banner */
  page.append(el('div',{class:'pghead'},el('h1',{class:'pgtitle'},'More'),el('div',{class:'morehd'},moreB('More options',e=>Menu([{label:'Edit this page',icon:'layers',onclick:moreEditSheet}],{at:e})),IconButton(newVerN()?'Settings, something new':'Settings',{cls:'green gearb',html:ic('gear',IC.lg)+(newVerN()?'<span class="badge dot"></span>':''),onclick:()=>App.go('prefs')}))));
  page.append(el('button',{class:'searchbox',style:'color:var(--ink-3);width:100%;flex:none',onclick:e=>{searchFrom(e.currentTarget);App.state.qType='All';App.go('search');},html:ic('search',IC.md)+'<span>Search everything</span>'}));
  const PE=!!App.state.pinEdit;const MS=moreSecs(S),secAt={};const mark=id=>{secAt[id]=page.childNodes.length;};
  mark('pinned');
  page.append(el('div',{class:'sh2 pinh'},el('span',{class:'lbl'},'Pinned'),el('span',{style:'display:flex;gap:var(--s5)'},PE?Button('Add',{variant:'link',onclick:editPins}):null,Button(PE?'Done':'Edit',{variant:'link',onclick:()=>{App.state.pinEdit=!PE;App.refresh();}}))));
  page.append(el('div',{class:'pins'+(PE?' edit':'')},(S.pinned||[]).map(id=>{const p=pinInfo(id);if(!p)return null;return pinDrag(el('button',{class:'ptile','data-pin':id,'aria-label':p.n,onclick:()=>{if(App.state.pinEdit)return;p.go();}},PE?el('span',{class:'pin-x',role:'button','aria-label':`Unpin ${p.n}`,onclick:e=>{e.stopPropagation();setSettings({pinned:(get.settings().pinned||[]).filter(x=>x!==id)});}},'−'):null,el('span',{class:'ic',html:ic(p.i,IC.lg)},id==='inbox'?(n=>n?el('b',{class:'pinbadge','aria-label':`${n} ideas`},n>99?'99+':String(n)):null)(get.all('idea').filter(x=>!(x.snooze&&x.snooze>todayK())).length):null),el('span',{class:'clip',style:'max-width:100%'},p.n)));})));
  mark('views');const absent=['today','studio','calendar'].filter(x=>!(S.nav||[]).includes(x));
  if(absent.length)page.append(SectionLabel('Main views'),el('div',{class:'list'},absent.map(x=>Row({style:'',onclick:()=>App.go(x)},IconTile(null,{html:ic(PLACES[x].i,IC.md)}),el('span',{class:'grow'},el('b',{},PLACES[x].n)),RowEnd('chevron')))));
  /* your life areas, one tap away */
  mark('areas');{const areas=(S.areas||AREAS);page.append(el('div',{class:'sh2 pinh areah'},el('span',{class:'lbl'},'Life areas'),lnk('All',()=>App.go('areas'))),
    (rail=>{/* coming back to More, the rail starts at the beginning again */try{let was=true;new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!was)rail.scrollLeft=0;was=e.isIntersecting;})).observe(rail);}catch(e){}return rail;})(el('div',{class:'arail'},areas.map(a=>el('button',{class:'acirc',onclick:()=>App.go('area',{name:a})},el('span',{class:'ic',html:ic(areaIcon(a),IC.xl)}),el('span',{class:'an'},a))))));}
  const row=(i,n,sub,on,subCls)=>Row({style:'',onclick:on},IconTile(null,{html:ic(i,IC.md)}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},n),sub?el('small',{class:subCls||null},sub):null),RowEnd('chevron'));
  const place=id=>id==='reviews'?(()=>{const nr=nextReviewLine();return row(PLACES[id].i,PLACES[id].n,(nr&&nr[0])||(rwBadgeDot()?'New badge':null),()=>App.go(id),nr&&nr[1]?'duenow':null);})():row(PLACES[id].i,PLACES[id].n,null,()=>App.go(id));
  /* anything pinned above isn't listed a second time below */
  const pinS=new Set(S.pinned||[]),planL=['inbox','tasks','habits','goals','routines','lists','year','done','checkins','reviews'].filter(x=>!(S.moreHideP||[]).includes(x)).filter(x=>!pinS.has(x));
  /* v373 · Plan splits into what you plan, what you look back on, and your numbers */
  mark('plan');/* v387 · two lists: Organize, and Review (Insights joined it; Noticed lives inside Reviews) */[['Organize',['inbox','tasks','habits','goals','routines','lists']],['Review',['checkins','reviews','done','year']]].forEach(([lbl,ids])=>{const L=planL.filter(x=>ids.includes(x)).sort((a,b)=>ids.indexOf(a)-ids.indexOf(b));if(L.length)page.append(SectionLabel(lbl),el('div',{class:'list morelist'},L.map(place)));});
  mark('end');{/* v340 · your order and hidden sections */const kids=[...page.childNodes],order=['pinned','views','areas','plan'],chunk={};order.forEach((id,i)=>{chunk[id]=kids.slice(secAt[id],secAt[order[i+1]||'end']);});const head=kids.slice(0,secAt.pinned);page.replaceChildren(...head,...MS.filter(x=>!x.hidden).flatMap(x=>chunk[x.id]||[]));}
  root.append(page);
}
/* choose a few places and put them in order: used by pins and the bottom bar */
function orderSheet({title,init,max,word,limit,groups,info,exact=false,onDone,preview=null,extra=null}){
  let D=init.slice(),inst,nudge='';const X=extra?Object.assign({},extra.init):{};
  inst=openSheet({title,left:{label:'Cancel'},right:{label:'Done',onclick:()=>{if(exact&&D.length!==max){nudge=`Pick ${max} to finish.`;draw();return;}onDone(D,X);inst.close();}},build:body=>{
    box=el('div',{style:'display:grid;gap:var(--s4)'});draw();body.append(box);}});
  var box;
  function toTop(){const sb=box.closest('.sbody');if(sb)sb.scrollTop=0;}
  function draw(){if(!box)return;box.innerHTML='';const full=D.length>=max;
    box.append(el('p',{class:'small',role:'status',style:nudge?'font-weight:var(--fw-medium);color:var(--now)':'color:var(--ink-2)'},nudge||(full?`${D.length} of ${max} ${word}. Remove one to add another.`:`${D.length} of ${max} ${word}. Drag to set the order.`)));
    if(preview)box.append(preview(D,X));
    const icon=id=>IconTile(null,{html:ic(info(id).i,IC.md)});
    if(D.length){const list=el('div',{class:'list'});D.forEach((id,i)=>{const r=Row({as:'div',style:'','data-i':String(i)},icon(id),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},info(id).n)),IconButton(`Remove ${info(id).n}`,{style:'color:var(--ink-3)',html:ic('x',IC.sm),onclick:()=>{D=D.filter(x=>x!==id);nudge='';draw();}}));const h=el('span',{class:'grip','aria-label':`Drag ${info(id).n} to reorder`,html:sv('<circle cx="9" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="18" r="1"/>',18)});r.append(h);list.append(r);reorderable(h,r,list,()=>{const c=D.slice();D=[...list.children].map(n=>c[+n.dataset.i]);draw();});});box.append(list);}
    const pickRow=id=>el('button',{class:'li'+(full?' pinfull':''),style:'',onclick:()=>{if(full){nudge=limit;draw();toTop();return;}D.push(id);nudge='';draw();toTop();}},icon(id),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},info(id).n)),el('span',{style:`display:grid;color:${full?'var(--ink-faint)':'var(--action-text)'}`,'aria-hidden':'true',html:ic('plus',IC.md)}));
    groups.forEach(([label,ids])=>{const f=ids.filter(x=>!D.includes(x));if(f.length)box.append(SectionLabel(label),el('div',{class:'list'},f.map(pickRow)));});
    if(extra)box.append(extra.build(X,draw));}
  return inst;
}
const pinInfo=id=>{if(id&&id.startsWith('area:')){const a=id.slice(5);return (get.settings().areas||AREAS).includes(a)?{n:a,i:areaIcon(a),go:()=>App.go('area',{name:a}),c:''}:null;}const p=PLACES[id];if(!p||id==='tools'||id==='discover')return null;return{n:p.n,i:p.i,go:()=>App.go(id),c:placeCount(id).c};};
function editPins(){const s=get.settings();orderSheet({title:'Edit pinned',init:(s.pinned||[]).filter(pinInfo),max:4,word:'pinned',limit:'Four is the limit. Remove one to add another.',info:pinInfo,groups:[['Places',['inbox','tasks','habits','goals','routines','lists','reviews','archive','trash','today','calendar','studio','areas']],['Life areas',(s.areas||AREAS).map(a=>'area:'+a)]],onDone:D=>setSettings({pinned:D})});}
/* search */
function searchIndex(){
  const out=[];const push=(type,t,sub,icon,go,n,m)=>out.push(Object.assign({type,t:t||'',sub,icon,go,n:n||''},m||{}));const cd=r=>r.createdAt?k(new Date(r.createdAt)):null;
  get.all('task').forEach(r=>push('Tasks',r.title,`${r.date?relDay(r.date):'No date'}${r.area?' · '+r.area:''}`,'task',()=>openRec(r),[r.notes,(r.tags||[]).join(' '),Object.values(r.cf||{}).filter(v=>typeof v==='string'||typeof v==='number').join(' '),(stOf(r)||{}).name].filter(Boolean).join(' '),{a:r.area,d:r.date||cd(r)}));
  [...get.all('block'),...get.all('allday')].forEach(r=>push('Calendar',r.title,`${relDay(r.date||r.start)}${r.kind==='block'?' · '+fmtT(r.start):''}`,'cal',()=>openRec(r),r.notes,{a:r.area,d:r.date||r.start}));
  get.all('habit').forEach(r=>push('Habits',r.title,`${r.target} times a week`,'habit',()=>openRec(r),r.notes,{a:r.area,d:cd(r)}));
  get.all('limit').forEach(r=>push('Habits',r.title,`At most ${r.max} a week`,'habit',()=>openRec(r),r.notes,{a:r.area,d:cd(r)}));
  get.all('goal').forEach(r=>push('Goals',r.title,r.area||'Goal','target',()=>openRec(r),r.notes,{a:r.area,d:cd(r)}));
  get.all('goal').forEach(p=>(p.steps||[]).forEach(s=>push('Steps',s.t,`Step in “${p.title}”`,'list',()=>openRec(p))));
  get.all('task').forEach(r=>(r.steps||[]).forEach(s=>push('Steps',s.t,`Step in “${r.title}”`,'list',()=>openRec(r))));
  get.all('idea').forEach(r=>push('Ideas',r.title||r.notes,'In your Inbox','inbox',()=>openRec(r),r.title?r.notes:'',{d:cd(r)}));
  get.all('list').forEach(l=>{push('Lists',l.title,`${(l.items||[]).length} items`,'list',()=>openRec(l));(l.items||[]).forEach(i=>push('Lists',i.t,`In “${l.title}”`,'list',()=>openRec(l),i.note));});
  get.all('routine').forEach(r=>push('Routines',r.title,'Routine','routine',()=>openRec(r)));
  get.all('wait').forEach(r=>push('Tasks',r.title,`Waiting on${r.who?' '+r.who:''}${r.done?' · received':''}`,'time',()=>openRec(r),r.notes,{d:r.since}));
  (get.settings().areas||AREAS).forEach(a=>{push('Life areas',a,'Life area',areaIcon(a),()=>App.go('area',{name:a}));toolsOf(a).filter(t=>!t.hide&&!hubHidden(a).includes(t.id)&&!t.priv).forEach(t=>push(a,t.name,`Module in ${a}`,t.icon||'grid',()=>App.go('tool',{hub:a,tool:t.id})));});
  get.all('entry').filter(x=>!isCfg(x)).forEach(x=>{const t=toolOf(x.hub,x.tool);if(t&&!t.priv)push(x.hub,t.title(x),t.name,t.icon||'grid',()=>App.go('tool',{hub:x.hub,tool:x.tool}),x.f.secret==='Yes'?'':[x.f.note,x.f.how,x.f.ing,x.f.impact,x.f.result].filter(v=>typeof v==='string').join(' '),{a:x.hub,d:(x.f.date&&/^\d{4}-/.test(x.f.date)?x.f.date:cd(x))});});
  allPhotos().forEach(({r,title,what})=>{if(!out.some(o=>o.type==='Photos'&&o.t===title))push('Photos',title,`Photo · ${what}`,'image',()=>openPhotoRec(r));});
  get.all('resource').forEach(r=>push('Resources',r.title,r.area?`Resource · ${r.area}`:'Resource','books',()=>r.area?App.go('area',{name:r.area}):openRec(r)));
  [...userTpls(),...TEMPLATES.filter(t=>t.kind!=='upkeep')].forEach(t=>push('Templates',t.t,`${t.mine?'Your template':'Template'} · ${t.kind[0].toUpperCase()+t.kind.slice(1)}`,'books',()=>addTemplate(t)));
  Object.entries(PLACES).filter(([id])=>!['tools','discover'].includes(id)).forEach(([id,p])=>push('Pages',p.n,'Open','arrow',()=>App.go(id)));
  SET_INDEX.forEach(([l,id])=>{const pg=SET_PAGES.find(x=>x[0]===id);push('Settings',l,`Settings › ${pg?pg[1]:id==='modules'?'Modules':id==='help'?'How Life OS works':'Settings'}`,'gear',()=>id==='help'?App.go('help'):id==='modules'?App.go('modules'):(App.state.setFocus=l,App.go('setpage',{id})),(SET_WORDS[l]||''));});
  return out;
}
const readSearches=()=>{try{return JSON.parse(localStorage.getItem('lifeos-searches')||'[]');}catch(e){return[];}};
function saveSearch(q){q=(q||'').trim();if(q.length<2)return;const l=readSearches().filter(x=>x.toLowerCase()!==q.toLowerCase());l.unshift(q);try{localStorage.setItem('lifeos-searches',JSON.stringify(l.slice(0,5)));}catch(e){}}
const readOpened=()=>{try{return JSON.parse(localStorage.getItem('lifeos-opened')||'[]');}catch(e){return[];}};
function saveOpened(h){const l=readOpened().filter(x=>!(x.type===h.type&&x.t===h.t));l.unshift({type:h.type,t:h.t});try{localStorage.setItem('lifeos-opened',JSON.stringify(l.slice(0,5)));}catch(e){}}
function viewSearch(root){
  const S=App.state;S.q=S.q||'';S.qType=S.qType||'All';
  const page=el('div',{class:'page'});
  const results=el('div',{class:'page',style:'gap:var(--s2)'}),chips=el('div',{class:'fchips'});
  const scoped=S.qType!=='All'?S.qType.toLowerCase():null;const sf=SearchField({id:'q',placeholder:scoped?`Search ${scoped}`:'Search everything',label:'Search everything',value:S.q,cls:'searchbox',onInput:v=>{S.q=v;draw();settleIn(results);}}),input=sf.input,clr=sf.clear;
  page.append(el('div',{style:'display:flex;align-items:center;gap:var(--s3)'},sf,Button('Cancel',{variant:'link',onclick:()=>searchShrink(()=>{S.q='';S.qType='All';App.back('more');})})),chips,results);
  const hl=(t,q)=>{const i=t.toLowerCase().indexOf(q);if(i<0)return esc(t);return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length));};
  const draw=()=>{const q=S.q.trim().toLowerCase();chips.innerHTML='';results.innerHTML='';
    const rvSeen=readRecent().length>0;
    if(!q){const rs=readSearches();if(rs.length&&!scoped)results.append(el('div',{class:'sh2'},el('span',{class:'lbl'},'Recent'),lnk('Clear',()=>{try{localStorage.removeItem('lifeos-searches');}catch(e){}draw();})),el('div',{class:'list'},rs.map(x=>Row({as:'div',style:'padding-right:var(--s2)'},el('button',{class:'grow',style:'display:flex;align-items:center;gap:var(--s3);text-align:left;min-height:var(--size-44)',onclick:()=>{S.q=x;input.value=x;clr.hidden=false;draw();}},el('span',{style:'display:grid;color:var(--ink-3)',html:ic('search',IC.sm)}),el('span',{},x)),IconButton(`Remove ${x}`,{size:'sm',style:'color:var(--ink-3)',html:ic('x',IC.xs),onclick:()=>{try{localStorage.setItem('lifeos-searches',JSON.stringify(readSearches().filter(y=>y!==x)));}catch(e){}draw();}})))));{/* v340 · recently viewed: anything opened anywhere, newest first */const KI={task:['task','Tasks'],block:['cal','Calendar'],allday:['cal','Calendar'],habit:['habit','Habits'],goal:['target','Goals'],routine:['routine','Routines'],list:['list','Lists'],idea:['inbox','Inbox'],resource:['link','Saved'],wait:['time','Waiting']};const rv=scoped?[]:readRecent().map(id=>get.id(id)).filter(r=>r&&!r.deleted&&KI[r.kind]).slice(0,6);if(rv.length)results.append(el('div',{class:'sh2'},el('span',{class:'lbl'},'Recently viewed')),el('div',{class:'list'},rv.map(r=>Row({style:'',onclick:()=>openRec(r)},el('span',{style:'color:var(--action-text);display:grid',html:ic(KI[r.kind][0],IC.md)}),el('span',{class:'grow'},el('span',{style:'display:block'},r.title||r.text||'Untitled'),el('small',{},KI[r.kind][1]))))));}
    {const op=rvSeen?[]:readOpened(),idx=op.length&&!scoped?searchIndex():[],items=op.map(o=>idx.find(x=>x.type===o.type&&x.t===o.t)).filter(Boolean);if(items.length)results.append(el('div',{class:'sh2'},el('span',{class:'lbl'},'Recently opened')),el('div',{class:'list'},items.map(h=>Row({style:'',onclick:()=>{saveOpened(h);h.go();}},el('span',{style:'color:var(--action-text);display:grid',html:ic(h.icon,IC.md)}),el('span',{class:'grow'},el('span',{style:'display:block'},h.t),el('small',{},h.sub))))));}
    if(!scoped)results.append(el('div',{class:'sh2'},el('span',{class:'lbl'},'Try')),el('div',{class:'chips trychips'},SEARCH_TRY.map(([l,v])=>Chip(l,{onclick:()=>{S.q=v;input.value=v;clr.hidden=false;try{saveSearch&&saveSearch(v);}catch(e){}draw();}}))));results.append(el('p',{class:'muted',style:'padding:var(--s2) var(--s1)'},scoped?`Type a word to find any of your ${scoped}.`:'Search tasks, plans, notes and settings. Ask simple questions too, like “spent on dining in November”.'));return;}
    {let ans=null;try{ans=askData2(S.q)||askCompare(S.q,askData(S.q));}catch(e){}if(ans)results.append(el('div',{class:'askcard'},el('span',{class:'big'},ans.big),el('span',{},ans.line)));/* v360 · ask Claude about your own data, on tap */const qq=String(S.q||'').trim();if(typeof C3_CMD!=='undefined'&&C3_CMD.test(qq)&&qq.split(/\s+/).length>=3)results.append(el('div',{class:'list',style:'margin-bottom:var(--s3)'},quickRow('Do this with Claude',`“${qq}”`,()=>c3Command(qq))));if(qq.length>8&&(/\?$/.test(qq)||/^(what|when|how|which|who|did|have|why|where|show)\b/i.test(qq)))results.append(el('div',{class:'list',style:'margin-bottom:var(--s3)'},quickRow('Ask Claude',`“${qq}”`,()=>askLifeSheet(qq))));}
    const hits=searchIndex().map(x=>{const a=fuzzyScore(x.t,q),b=a<0&&x.n?fuzzyScore(x.n,q):-1;return a>=0?[a,x]:b>=0?[b+10,x]:null;}).filter(Boolean).sort((a,b)=>a[0]-b[0]).map(([,x])=>x).map(x=>{if(fuzzyScore(x.t,q)>=0||x.type==='Settings'||!x.n.toLowerCase().includes(q))return x;const nl=x.n.replace(/\s+/g,' '),i=nl.toLowerCase().indexOf(q),a=Math.max(0,i-24);return Object.assign({},x,{sub:`${a?'…':''}${nl.slice(a,i+q.length+40)}${i+q.length+40<nl.length?'…':''}`,inNote:true});}).sort((a,b)=>(a.inNote?1:0)-(b.inNote?1:0));const tk0=todayK(),since={week:k(weekStartOf(today())),month:tk0.slice(0,8)+'01',year:tk0.slice(0,5)+'01-01'}[S.qWhen];const hits0=hits.length;hits.splice(0,hits.length,...hits.filter(x=>(!S.qArea||x.a===S.qArea)&&(!since||(x.d&&x.d>=since))));const by={};hits.forEach(h=>(by[h.type]=by[h.type]||[]).push(h));if(S.qType!=='All'&&!by[S.qType])S.qType='All';
    {const areas=[...new Set(searchIndex().map(x=>x.a).filter(Boolean))].filter(a=>(get.settings().areas||AREAS).includes(a));
      const fc=el('div',{class:'fchips fchips2'},el('button',{class:'chip'+(S.qArea?' on':''),onclick:e=>{const r=e.currentTarget.getBoundingClientRect();openMenu(r.left,r.bottom+4,[{label:'Any area',icon:'grid',onclick:()=>{S.qArea=null;draw();}},...areas.map(a=>({label:a,icon:areaIcon(a),onclick:()=>{S.qArea=a;draw();}}))]);}},S.qArea||'Area',el('span',{style:'display:grid;margin-left:var(--nudge)',html:ic('chevd',IC.xs)})),
        ...[['week','This week'],['month','This month'],['year','This year']].map(([v,l])=>el('button',{class:'chip'+(S.qWhen===v?' on':''),onclick:()=>{S.qWhen=S.qWhen===v?null:v;draw();}},l)));
      results.append(fc);}
    chips.append(el('button',{class:'chip'+(S.qType==='All'?' on':''),onclick:()=>{S.qType='All';draw();}},`All · ${hits.length}`),...Object.keys(by).map(t=>el('button',{class:'chip'+(S.qType===t?' on':''),onclick:()=>{S.qType=t;draw();}},`${t} · ${by[t].length}`)));
    if(!hits.length){results.append(emptyState(`Nothing for “${S.q.trim()}”`,'Capture it so it isn’t lost.',Button('Quick capture',{variant:'secondary',onclick:()=>captureSheet(null)})));return;}
    Object.keys(by).filter(t=>S.qType==='All'||S.qType===t).forEach(t=>{results.append(SectionLabel(t,{style:'margin:var(--s3) 0 0 var(--s1)'}),el('div',{class:'list'},by[t].slice(0,S.qType==='All'?5:50).map(h=>Row({style:'',onclick:()=>{saveSearch(S.q);saveOpened(h);h.go();}},el('span',{style:'color:var(--action-text);display:grid',html:ic(h.icon,IC.md)}),el('span',{class:'grow'},el('span',{style:'display:block',html:hl(h.t,q)}),h.inNote?el('small',{html:hl(h.sub,q)}):el('small',{},h.sub))))));});
  };
  draw();root.append(page);if(!isTouch())setTimeout(()=>input.focus({preventScroll:true}),60);
}

/* Inbox: oldest first, every entry is an idea */
function tidySheet(list){list=list.map((x,n)=>[x,n]).sort((a,b)=>((ideaHome(b[0])?1:0)-(ideaHome(a[0])?1:0))||a[1]-b[1]).map(x=>x[0]);
  let i=0,inst;const ids=list.map(x=>x.id),tally={task:0,filed:0,deleted:0,kept:0};
  inst=openSheet({title:'Tidy up',build:body=>{
    body.style.minHeight='min(600px,72dvh)';
    const alive=()=>ids.map(id=>get.id(id)).filter(Boolean);
    const next=dir=>{const n=i+dir;if(n<0)return;i=n;draw();};
    const draw=()=>{body.innerHTML='';const ls=alive(),r=ls[i];
      if(!r){const parts=[[tally.task,'task'],[tally.filed,'filed'],[tally.deleted,'deleted'],[ls.length,'kept']].filter(x=>x[0]).map(([n,w])=>w==='task'?`${n} task${n>1?'s':''}`:`${n} ${w}`);body.append(emptyState(ls.length?'That’s the pile':'All sorted',parts.length?parts.join(' · '):'That’s every idea.',Button('Done',{variant:'primary',onclick:()=>inst.close()})));return;}
      const left=ls.length-i,prog=el('div',{style:'height:4px;border-radius:var(--r-micro);background:var(--line-2);overflow:hidden','aria-label':`${i+1} of ${ls.length}`},el('i',{style:`display:block;height:100%;width:${Math.round((i+1)/Math.max(1,ls.length)*100)}%;background:var(--action);transition:width .25s`})),g=suggestKind(r.title==='Unnamed Idea'?'':r.title,r.notes,new Date(r.createdAt)),u=(`${r.title} ${r.notes}`.match(URL_RE)||[])[0];
      const gone=(k2)=>{if(k2==='task')tally.task++;else tally.filed++;remove(r.id);draw();},home=typeof ideaHome==='function'?ideaHome(r):null;
      const turn=k2=>routeInto(k2,{title:r.title,notes:r.notes,photos:r.photos,createdAt:r.createdAt},()=>gone(k2)),del=()=>{const c=clone(r);tally.deleted++;remove(r.id);draw();toast('Idea deleted',()=>{tally.deleted--;put(c);draw();});},guess=home&&!home.tool&&home.kind?home.kind:g?g.kind:'task';
      const more=el('div',{class:'tdmore',hidden:true},turnGrid(turn,{compact:true,suggest:guess}),moreTurn(null,()=>({title:r.title,notes:r.notes,photos:r.photos}),gone));
      body.append(el('div',{style:'display:flex;align-items:center;gap:var(--s3);margin:var(--nudge) 0 var(--s1)'},el('div',{style:'flex:1'},prog),i>0?Button('Back',{variant:'link',size:'sm',onclick:()=>next(-1)}):null),
        deckSwipe(Card({as:'div',cls:'tdcard'},el('h2',{},typeof ideaTitle==='function'?ideaTitle(r):ideaLabel(r)),r.notes?el('p',{class:'muted',style:'white-space:pre-wrap;overflow-wrap:anywhere;margin-top:var(--s2)'},...linkText(r.notes)):null,(r.photos||[]).length?el('div',{class:'photos',style:'margin-top:var(--s3)'},r.photos.map((p,n)=>el('div',{class:'photo',role:'button',tabindex:0,'aria-label':`Open photo ${n+1}`,style:`background-image:url("${p.url}")`,onclick:()=>photoViewer(r.photos,n)}))):null,u?el('a',{class:'linkbtn small',style:'display:inline-block;margin-top:var(--s2)',href:/^www\./i.test(u)?'https://'+u:u,target:'_blank',rel:'noopener'},'Open link'):null,Caption([`${home&&home.tool?`Goes in ${home.label}`:`Looks like a${/^[aeiou]/i.test(kindName(guess))?'n':''} ${kindName(guess).toLowerCase()}`}`,r.source?`From ${r.source}`:null,timeAgo(r.createdAt)].filter(Boolean).join(' · '),{as:'p',style:'margin-top:var(--s3)'})),{right:()=>turn('task'),left:del,up:()=>next(1)}),(()=>{let seen=false;try{seen=!!localStorage.getItem('lifeos-tidyhint');localStorage.setItem('lifeos-tidyhint','1');}catch(e){}return seen?null:Caption('Swipe right for a task, left to delete, up to keep for later.',{as:'p',style:'text-align:center'});})(),
        Button([home&&home.tool?`Save to ${home.label}`:`Make it a ${kindName(guess).toLowerCase()}`,el('span',{style:'display:grid;margin-left:var(--s2)',html:ic('arrow',IC.sm)})],{variant:'primary',full:true,onclick:()=>home&&home.tool?sendHome(r,home,()=>{tally.filed++;setTimeout(draw,MOT.slow);}):turn(guess)}),
        el('div',{style:'display:flex;gap:var(--s2)'},Button('Later',{variant:'secondary',style:'flex:1',onclick:()=>next(1)}),Button('Delete',{variant:'secondary',style:'flex:1;color:var(--overdue)',onclick:del})),
        Button('Something else…',{variant:'link',size:'sm',style:'align-self:center',onclick:e=>{more.hidden=!more.hidden;e.currentTarget.textContent=more.hidden?'Something else…':'Hide options';}}),more);};
    draw();}});
}
/* Tasks */
/* Reviews live in review.js */
/* Insights: only ever real numbers */
function viewInsights(root){
  const page=el('div',{class:'page'}),tk=todayK();
  page.append(pageHead('Insights',null,{back:'More',to:'more',icon:'chart'}));
  const weeks=[];let s=weekStartOf(today());for(let i=0;i<8;i++){const a=k(addD(s,-7*i)),st=weekStats(a,k(addD(fromK(a),6)));weeks.unshift({a,...st});}
  const total=weeks.reduce((n,w)=>n+w.planned,0);
  if(total<3){page.append(el('div',{class:'list'},emptyState('Not enough history yet','Plan and finish a few things. Patterns show up here after about a week.')));{const mi=typeof moodInsight==='function'?moodInsight():null;if(mi)page.append(mi);}root.append(page);return;}
  const max=Math.max(...weeks.map(w=>w.planned),1),W=320,H=120,bw=W/8;
  const chart=Card({title:'Last 8 weeks',as:'div'},el('div',{class:'serif',style:'font-size:var(--fs-title);margin:var(--s1) 0 var(--s1)'},(()=>{const pc=Math.min(100,Math.round(weeks.reduce((n,w)=>n+w.done,0)/total*100));return pc>=95?'You finished everything you planned':`You finished ${pc}% of what you planned`;})()),(()=>{/* v363 · one clear comparison: how many things, not a points swing */const sum=ws=>ws.reduce((n,w)=>n+w.done,0),d1=sum(weeks.slice(4)),d0=sum(weeks.slice(0,4)),p1=weeks.slice(4).reduce((n,w)=>n+w.planned,0),p0=weeks.slice(0,4).reduce((n,w)=>n+w.planned,0);if(!d0&&!d1)return el('div',{style:'height:6px'});const d=d1-d0,why=d<0&&p1<p0?'You planned less in the last 4 weeks, so you finished ':'In the last 4 weeks you finished ';return el('p',{class:'small',style:`margin:0 0 var(--s3);color:var(--text-muted)`},d===0?'You finished the same number of things as the 4 weeks before.':`${why}${Math.abs(d)} ${d>0?'more':'fewer'} things than the 4 weeks before.`);})(),el('div',{html:`<svg viewBox="0 0 ${W} ${H+20}" width="100%" role="img" aria-label="Planned and finished items per week">${weeks.map((w,i)=>{const h=w.planned/max*H,d=w.done/max*H;return `<rect x="${i*bw+6}" y="${H-h}" width="${bw-12}" height="${h}" rx="4" style="fill:var(--h1)"/><rect x="${i*bw+6}" y="${H-d}" width="${bw-12}" height="${d}" rx="4" style="fill:var(--accent-mid)"/><text x="${i*bw+bw/2}" y="${H+15}" font-size="10" text-anchor="middle" style="fill:var(--ink-2)" font-family="Figtree,sans-serif">${fromK(w.a).getMonth()+1}/${fromK(w.a).getDate()}</text><rect data-w="${i}" x="${i*bw}" y="0" width="${bw}" height="${H+20}" fill="transparent" style="cursor:pointer"><title>Week of ${shortDay(w.a)}</title></rect>`;}).join('')}</svg>`,onclick:e=>{const t=e.target.closest('[data-w]');if(!t)return;const w=weeks[+t.dataset.w];const inst=openSheet({title:`Week of ${shortDay(w.a)}`,left:{label:'Close'},build:b=>{b.append(StatRow([[String(w.done),'finished'],[String(w.planned),'planned'],[w.planned?`${Math.round(w.done/w.planned*100)}%`:'–','done']],{cls:'stat3'}),Caption(`${w.habit} habit session${w.habit===1?'':'s'}${w.open?` · ${w.open} left open`:''}`,{as:'p',style:'margin-top:var(--s3)'}),btnL('Open this week in Studio',()=>{inst.close();App.state.studio=Object.assign(App.state.studio||{},{mode:'w',anchor:w.a});App.go('studio');},{style:'width:100%;margin-top:var(--s3)'}));}});}}),(()=>{const cur=weeks[7],prev=weeks.slice(0,7).filter(w=>w.planned),avg=prev.length?prev.reduce((n,w)=>n+w.done,0)/prev.length:null;return avg==null?null:el('p',{class:'small',style:'margin:var(--s2) 0 0;color:var(--text-muted)'},`This week so far: ${cur.done} finished · your weekly average is ${Math.round(avg)}`);})(),el('div',{class:'heat-key',style:'justify-content:flex-start'},el('i',{style:'background:var(--action)'}),'Finished',el('i',{style:'background:var(--h1)'}),'Planned'));
  page.append(chart);
  insightsExtras(page);
  const byArea={},byDow=[0,0,0,0,0,0,0];let dk=k(addD(today(),-55));while(dk<=tk){const d=dayItems(dk);[...d.timed,...d.anytime].forEach(e=>{if(e.done){byArea[e.area||'No area']=(byArea[e.area||'No area']||0)+1;byDow[fromK(dk).getDay()]++;}});dk=addK(dk,1);}
  const areas=Object.entries(byArea).sort((a,b)=>b[1]-a[1]),amax=areas[0]?areas[0][1]:1;
  if(areas.length)page.append(el('div',{class:'bars rvbars'},SectionLabel('Finished by life area'),areas.map(([a,n])=>el('div',{class:'bar-row'},el('span',{class:'clip'},a),Progress(n/amax,{size:'lg'}),el('span',{class:'small muted tnum'},String(n))))));
  {const t0=today(),dn=t0.getDate(),a1=k(new Date(t0.getFullYear(),t0.getMonth(),1)),b1=tk,lm=new Date(t0.getFullYear(),t0.getMonth()-1,1),a0=k(lm),b0=k(new Date(lm.getFullYear(),lm.getMonth(),Math.min(dn,new Date(lm.getFullYear(),lm.getMonth()+1,0).getDate())));
    const count=(a,b)=>{const m={};for(let d=a;d<=b;d=addK(d,1)){const di=dayItems(d);[...di.timed,...di.anytime].forEach(e=>{if(e.done&&e.area)m[e.area]=(m[e.area]||0)+1;});}get.all('entry').forEach(x=>{if(x.f&&x.f.t==='cfg')return;const d=x.f&&x.f.date||k(new Date(x.createdAt||0));if(d>=a&&d<=b&&x.hub)m[x.hub]=(m[x.hub]||0)+1;});return m;};
    const now=count(a1,b1),then=count(a0,b0),rowsA=(get.settings().areas||AREAS).filter(a=>now[a]||then[a]).map(a=>[a,now[a]||0,then[a]||0]).sort((x,y)=>(y[1]-y[2])-(x[1]-x[2]));
    if(rowsA.length)page.append(Card({title:`Life areas · ${MONL[t0.getMonth()]} vs. ${MONL[lm.getMonth()]}`,as:'div'},Caption(`Things done and logged in the first ${dn} day${dn>1?'s':''} of each month.`,{as:'p',style:'margin:var(--nudge) 0 var(--s2)'}),el('div',{class:'list',style:'box-shadow:none;border:0'},rowsA.map(([a,n,p])=>{const d=n-p,dir=d>0?'up':d<0?'down':'flat';return Row({style:'width:100%;text-align:left;padding-inline:0',onclick:()=>App.go('area',{name:a})},el('span',{class:'grow'},el('span',{class:'tt'},a),el('small',{},`${n} this month · ${p} last month`)),el('span',{class:'atr '+dir},dir==='up'?`▲ ${d}`:dir==='down'?`▼ ${-d}`:'Same'));}))));}
  const hs=get.all('habit').filter(h=>!h.paused).map(h=>[h,habitRate(h)]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);
  if(hs.length)page.append(el('div',{class:'bars rvbars'},SectionLabel('Habits kept · last 30 days'),hs.map(([h,r])=>el('button',{class:'bar-row',style:'width:100%;text-align:left',onclick:()=>App.go('habit',{id:h.id})},el('span',{class:'clip'},h.title),Progress(r,{size:'lg'}),el('span',{class:'small muted tnum'},`${Math.round(r*100)}%`)))));
  const cl=carried();if(cl.length){const oldest=cl.reduce((m,t)=>t.date<m.date?t:m,cl[0]);page.append(Card({title:'Still open from past days',as:'div'},el('h2',{},`${cl.length} task${cl.length>1?'s':''}`),el('p',{class:'sub'},`The oldest, “${oldest.title}”, has waited since ${shortDay(oldest.date)}.`),el('div',{class:'btnrow'},Button('Sort them in a review',{variant:'secondary',onclick:()=>{App.state.rv=null;App.go('review');}}))));}
  const bd=byDow.indexOf(Math.max(...byDow));if(byDow[bd])page.append(Card({title:'Your strongest day',as:'div'},el('h2',{},DOW[bd]),el('p',{class:'sub'},`${byDow[bd]} things finished on ${DOW[bd]}s in the last 8 weeks.`)));
  root.append(page);
}
const andList=a=>a.length>1?`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`:a[0]||'';
/* Tools */
const TEMPLATES=[{t:'Packing list',kind:'list',items:['Chargers','Toiletries','Medications','ID and wallet','Clothes for each day','Snacks']},{t:'Grocery staples',kind:'list',items:['Eggs','Milk','Bread','Coffee','Fruit','Vegetables','Rice or pasta']},{t:'Weekly reset',kind:'routine',steps:[['Empty Inbox',10],['Check next week’s calendar',5],['Clear the kitchen and desk',15],['Plan the week in Studio',15]]},{t:'Morning routine',kind:'routine',steps:[['Water and stretch',5],['Shower and dress',15],['Breakfast',15],['Look over Today',5]]},{t:'Shutdown routine',kind:'routine',steps:[['Capture loose ends',5],['Check tomorrow',5],['Set out what you need',5]]},{t:'Home upkeep basics',kind:'upkeep',items:[['Test smoke alarms',180],['Replace furnace filter',90],['Clean gutters',365],['Check fire extinguisher',365],['Clean dryer vent',365]]}];
function saveTemplate(kind,r){const name=r.title.replace(/ copy$/,'');const ex=get.all('tpl').find(x=>x.t===name&&x.tk===kind);const data=kind==='list'?{items:(r.items||[]).map(i=>i.t)}:{steps:(r.steps||[]).map(s=>[s.t,s.min||0,s.src||s.subs||s.opt?{src:s.src||null,subs:(s.subs||[]).map(x=>x.t),opt:!!s.opt}:null])};if(ex){Object.assign(ex,data);put(ex);toast('Template updated');return;}create('tpl',Object.assign({t:name,tk:kind,title:name},data));toast(`Saved as a template. It’s under Your templates when you add a new ${kind}.`);}
const userTpls=()=>get.all('tpl').map(x=>({t:x.t,kind:x.tk,items:x.items,steps:x.steps,notes:x.notes,offsets:x.offsets||null,id:x.id,mine:true}));
function addTemplate(t){
  if(t.kind==='upkeep'){const have=entries('Home','upkeep').map(x=>(x.f.what||'').toLowerCase());let n=0;t.items.forEach(([w,ev])=>{if(!have.includes(w.toLowerCase())){create('entry',{hub:'Home',tool:'upkeep',f:{what:w,every:ev,last:addK(todayK(),7*(n+1)-ev)}});n++;}});App.go('tool',{hub:'Home',tool:'upkeep'});toast(n>1?`${n} added, spread over the next ${n} weeks`:`${n} upkeep item added`);return;}
  if(t.kind==='project'){const r=create('goal',{title:t.t,notes:t.notes||'',steps:[],track:'linked',checkIn:'off',status:'active',color:defCol(),createdAt:Date.now()});(t.items||[]).forEach((x,i)=>create('task',{title:x,notes:'',steps:[],date:t.offsets&&t.offsets[i]!=null?addK(todayK(),t.offsets[i]):null,time:null,repeat:{type:'never',end:null},priority:'normal',part:r.id,order:i}));App.go('plan',{id:r.id});toast(`${t.t} started with ${(t.items||[]).length} tasks`);return;}
  if(t.kind==='list'){const r=create('list',{title:t.t,items:t.items.map(x=>({id:uid('i'),t:x,d:false})),packTpl:t.t==='Packing list'?true:undefined,reusable:true});App.go('list',{id:r.id});}
  else{const r=create('routine',{title:t.t,steps:t.steps.map(([x,m,o])=>rtClean({id:uid('s'),t:x,min:m,src:o&&o.src,opt:!!(o&&o.opt),subs:((o&&o.subs)||[]).map(z=>({id:uid('u'),t:z}))}))});App.go('routine',{id:r.id});}
  toast(`${t.t} added`);}
/* Archive */
const trashTitle=t=>{const r=t.rec||{};if(r.kind==='entry'){const x=toolOf(r.hub,r.tool);return (x&&x.title(r))||'Item';}return r.title||r.notes||'Untitled';};
const trashWhat=t=>{const r=t.rec||{};if(r.kind==='entry'){const x=toolOf(r.hub,r.tool);return x?x.name:'Life area';}return KINDN[r.kind]||'Item';};
function purgeTrash(){const cut=Date.now()-30*864e5;get.all('trashed').forEach(t=>{if((t.deletedAt||0)<cut)remove(t.id,{silent:true,hard:true});});}
/* v403 · once per item: ideas that already became something leave this list, and finished tasks deleted earlier are kept for learning */
function trashTidy(){const tr=get.all('trashed').filter(t=>!t.seen403&&t.rec&&(t.rec.kind==='idea'||t.rec.kind==='task')&&(t.deletedAt||0)<Date.UTC(2026,11,29));if(!tr.length)return;const made=[...recs.values()].filter(r=>r.createdAt&&['task','block','allday','habit','goal','list','entry'].includes(r.kind));
  tr.forEach(t=>{t.seen403=true;if(t.rec.kind==='task')pastKeep(t.rec);else{const own=String(t.rec.title||'').trim().toLowerCase(),un=!own||own==='unnamed idea';if(made.some(r=>t.deletedAt>=r.createdAt&&t.deletedAt-r.createdAt<3000&&(un||String(r.title||'').trim().toLowerCase()===own)))t.used=true;}t.updatedAt=Date.now();queueWrite(t.id);});}
function trashRestore(t){put(t.rec);const cal=t.rec.f&&t.rec.f.calId&&get.id('del-'+t.rec.f.calId);if(cal)put(cal.rec);}
function viewTrash(root){
  purgeTrash();const S=App.state,list=get.all('trashed').filter(t=>!t.used).sort((a,b)=>(b.deletedAt||0)-(a.deletedAt||0)),page=el('div',{class:'page'});
  page.append(pageHead('Recently deleted',list.length?`${list.length} item${list.length===1?'':'s'}`:null,{icon:'trash',back:'Archive',to:'archive'}));
  if(!list.length){S.trashSel=null;page.append(el('div',{class:'list'},emptyState('Nothing here','Things you delete stay here for 30 days, then they’re gone.')));root.append(page);return;}
  const emptyAll=()=>askConfirm({title:'Empty Recently deleted?',body:'Everything here will be gone for good.',yes:`Delete ${list.length} for good`,hold:true,no:'Keep it',onYes:()=>{list.forEach(t=>remove(t.id,{silent:true,hard:true}));S.trashSel=null;App.refresh();}});
  const left=t=>Math.max(1,30-Math.floor((Date.now()-t.deletedAt)/864e5)),meta=t=>`${trashWhat(t)} · ${left(t)} day${left(t)===1?'':'s'} left`;
  if(S.trashSel){
    const sel=list.filter(t=>S.trashSel.has(t.id)),n=sel.length,need=()=>{if(!n){toast('Tap items to select them');return false;}return true;};
    mountFloat(el('div',{class:'selbar'},el('div',{class:'bl'},el('b',{},n?`${n} selected`:'Select items'),el('span',{style:'display:flex;gap:var(--s4)'},Button(n===list.length?'None':'All',{variant:'link',onclick:()=>{S.trashSel=n===list.length?new Set():new Set(list.map(t=>t.id));App.refresh();}}),Button('Cancel',{variant:'link',onclick:()=>{S.trashSel=null;App.refresh();}}))),
      el('div',{class:'chips'},Chip('Restore',{onclick:()=>{if(!need())return;sel.forEach(trashRestore);S.trashSel=null;App.refresh();toast(`${n} restored`);}}),
        Chip('Delete for good',{cls:'line',style:'color:var(--danger)',onclick:()=>{if(!need())return;askConfirm({title:`Delete ${n} for good?`,body:n===1?`“${trashTitle(sel[0])}” can’t be brought back.`:'They can’t be brought back.',yes:`Delete ${n} for good`,no:'Keep them',onYes:()=>{sel.forEach(t=>remove(t.id,{silent:true,hard:true}));S.trashSel=null;App.refresh();}});}}))));
    page.append(el('div',{class:'list'},list.map(t=>{const on=S.trashSel.has(t.id);return el('button',{class:'li tsel'+(on?' on':''),'aria-pressed':String(on),style:'width:100%;text-align:left;',onclick:()=>{on?S.trashSel.delete(t.id):S.trashSel.add(t.id);App.refresh();}},Check({on,size:'sm',cls:'selbox'}),el('span',{class:'grow'},el('span',{class:'tt'},trashTitle(t)),el('small',{},meta(t))));})));
    root.append(page);return;}
  page.append(el('div',{class:'trbar'},Chip([el('span',{style:'display:grid',html:ic('check',IC.xs)}),'Select'],{onclick:()=>{S.trashSel=new Set();App.refresh();}}),Chip('Empty all',{cls:'line',style:'color:var(--danger)',onclick:emptyAll})));
  page.append(el('div',{class:'list'},list.map(t=>Row({as:'div',style:'flex-wrap:wrap'},el('span',{class:'grow',style:'min-width:150px'},el('b',{style:'font-weight:var(--fw-medium)'},trashTitle(t)),el('small',{},meta(t))),el('span',{style:'display:flex;gap:var(--s2)'},Chip('Restore',{onclick:()=>{trashRestore(t);toast(`Restored to ${t.rec.kind==='entry'?`${t.rec.hub} › ${trashWhat(t)}`:(PLACES[t.rec.kind+'s']?PLACES[t.rec.kind+'s'].n:trashWhat(t))}`);}}),Chip('Delete',{onclick:()=>askConfirm({title:'Delete for good?',body:`“${trashTitle(t)}” can’t be brought back.`,yes:'Delete for good',no:'Keep it',onYes:()=>remove(t.id,{hard:true})})}))))));
  root.append(page);
}
/* 5: every photo you've attached, for search */
function allPhotos(){const out=[];[...recs.values()].forEach(r=>{if(r.kind==='trashed')return;const ph=r.photos||(r.f&&r.f.photos);if(!(ph||[]).length)return;const t=r.kind==='entry'?toolOf(r.hub,r.tool):null,title=t?t.title(r):r.title||r.notes||'Untitled',what=t?t.name:(KINDN[r.kind]||'Item');ph.forEach(p=>out.push({p,r,title,what,at:r.updatedAt||0}));});return out.sort((a,b)=>b.at-a.at);}
const openPhotoRec=r=>{if(r.kind==='entry'){const t=toolOf(r.hub,r.tool);if(t)App.go('tool',{hub:r.hub,tool:r.tool});}else openRec(r);};
function viewArchive(root){
  const S=App.state;S.archType=S.archType||'all';S.archSort=S.archSort||'new';
  let all=[...recs.values()].filter(r=>r.archived);if(S.archType!=='all')all=all.filter(r=>r.kind===S.archType);
  all.sort((a,b)=>S.archSort==='new'?(b.archivedAt||0)-(a.archivedAt||0):(a.archivedAt||0)-(b.archivedAt||0));
  const page=el('div',{class:'page'});
  const anyArch=[...recs.values()].some(r=>r.archived);
  page.append(pageHead('Archive',anyArch?`${all.length} item${all.length===1?'':'s'}`:null,{icon:'archive',back:'Settings',to:'prefs'}));
  /* v387 · Recently deleted moved here from More */{page.append(el('div',{class:'list archtrash'},Row({style:'',onclick:()=>App.go('trash')},IconTile(null,{html:ic('trash',IC.md)}),el('span',{class:'grow'},el('b',{},'Recently deleted')),RowEnd('chevron'))));}
  if(!anyArch){page.append(el('div',{class:'list'},emptyState('Nothing archived','Finished goals and habits you’ve set down rest here.')));root.append(page);return;}
  const kinds=[...new Set([...recs.values()].filter(r=>r.archived).map(r=>r.kind))];
  page.append(el('div',{class:'chips'},Chip([S.archType==='all'?'All types':S.archType==='entry'?'Life areas':KINDN[S.archType],el('span',{style:'display:grid',html:ic('chevd',IC.xs)})],{cls:'line',onclick:e=>Menu([{label:'All types',onclick:()=>{S.archType='all';App.refresh();}},...kinds.map(x=>({label:x==='entry'?'Life areas':KINDN[x]||x,onclick:()=>{S.archType=x;App.refresh();}}))],{at:e})}),Chip(S.archSort==='new'?'Newest first':'Oldest first',{cls:'line',onclick:()=>{S.archSort=S.archSort==='new'?'old':'new';App.refresh();}})));
  if(!all.length){page.append(el('div',{class:'list'},emptyState('Nothing archived','Finished goals and habits you’ve set down rest here.')));root.append(page);return;}
  page.append(el('div',{class:'list'},all.map(r=>{
    const ttl=trashTitle({rec:r}),what=trashWhat({rec:r});const restore=()=>{r.archived=false;r.archivedAt=null;put(r);toast(`${ttl} restored`,()=>{r.archived=true;r.archivedAt=Date.now();put(r);});};
    const del=()=>{const c=clone(r);remove(r.id);toast('Deleted',()=>put(c));}
    const front=Row({cls:'sw-front',onclick:e=>Menu([{label:'Open',icon:'arrow',onclick:()=>r.kind==='entry'?openPhotoRec(r):openRec(r)},{label:'Restore',icon:'undo',onclick:restore},{label:'Delete',icon:'trash',danger:true,onclick:del}],{at:e})},IconTile(null,{html:ic(KINDI[r.kind]||'archive',IC.md)}),el('span',{class:'grow'},el('b',{},ttl),el('small',{},`${r.kind==='entry'?`${r.hub} · ${what}`:what} · Archived ${r.archivedAt?timeAgo(r.archivedAt):''}`)));
    const w=el('div',{class:'sw-wrap'},el('div',{class:'sw-acts'},el('button',{style:'background:var(--action)',onclick:restore},'Restore'),el('button',{style:'background:var(--danger)',onclick:del},'Delete')),front);
    let x0,y0,dx=0,on=false;front.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;on=true;},{passive:true});front.addEventListener('touchmove',e=>{if(!on)return;dx=e.touches[0].clientX-x0;if(Math.abs(dx)>Math.abs(e.touches[0].clientY-y0)&&dx<0)front.style.transform=`translateX(${Math.max(dx,-168)}px)`;},{passive:true});front.addEventListener('touchend',()=>{on=false;const open=dx<-70;document.querySelectorAll('.sw-front').forEach(f=>{if(f!==front&&f._open){f.style.transition='transform var(--dur-fast)';f.style.transform='';f._open=false;}});front.style.transform=open?'translateX(-168px)':'';front._open=open;dx=0;if(open){const shut=ev=>{if(w.contains(ev.target)&&ev.target.closest('.sw-acts'))return;front.style.transition='transform var(--dur-fast)';front.style.transform='';front._open=false;document.removeEventListener('pointerdown',shut,true);if(!w.contains(ev.target)){}else{ev.stopPropagation();ev.preventDefault();}};setTimeout(()=>document.addEventListener('pointerdown',shut,true),0);}});
    return w;})));
  page.append(Caption('Swipe left on an item to restore or delete it, or tap it.',{as:'p',style:'text-align:center'}));
  root.append(page);
}
/* Settings */
function pickOne(title,opts,val,on){Picker({title,items:opts,selected:[val],onPick:on,left:'Close'});}
/* v358 · Bottom bar & More is a settings page; the tab picker is the one sheet it opens */
const navPrev=(D,X)=>{const slot=id=>id?el('span',{class:'nvp'},el('i',{html:ic(PLACES[id].i,IC.md)}),X.labels?el('small',{},PLACES[id].n):null):el('span',{class:'nvp empty'},el('i'),X.labels?el('small',{},' '):null);
    return el('div',{class:'navprev','aria-label':'Preview of the bottom bar'},slot(D[0]),slot(D[1]),X.four?null:el('span',{class:'nvplus',html:ic('plus',IC.md)}),slot(D[2]),el('span',{class:'nvp'},el('i',{html:sv('<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>',22)}),X.labels?el('small',{},'More'):null));};
const navX=s=>({labels:s.tabLabels!==false,four:!!s.navFour});
function navSheet(){const s=get.settings();orderSheet({title:'Tabs',init:s.nav||[],max:3,exact:true,word:'chosen',limit:'Three is the limit. Remove one to add another.',info:id=>PLACES[id],
  groups:[['Places',['today','studio','calendar','inbox','tasks','habits','goals','routines','lists','reviews','areas']]],
  preview:(D)=>navPrev(D,navX(get.settings())),onDone:D=>setSettings({nav:D})});}
function navSettings(page,group,ctx){const s=get.settings(),D=s.nav||[];
  page.append(el('div',{class:'navprevc','aria-hidden':'true',style:'margin-bottom:var(--s3)'},navPrev(D,navX(s))));
  let g=group('Bottom bar');g.append(setRow('Tabs',D.map(id=>PLACES[id]?PLACES[id].n:id).join(', '),null,navSheet));
  setToggle(ctx,g,null,'Show labels','Names under each icon',s.tabLabels!==false,v=>setSettings({tabLabels:v}));
  setToggle(ctx,g,null,'Four tabs','The + moves off the bar and floats above it',!!s.navFour,v=>setSettings({navFour:v}));
  const cur=PLUS_ACTS[s.plusTap]?s.plusTap:'capture';g=group('The + button');g.append(setRow('Tap + to',null,cur==='capture'?'Quick capture':PLUS_ACTS[cur][0],()=>pickOne('Tap + to',[['capture','Quick capture'],...Object.keys(PLUS_ACTS).filter(x=>x!=='idea'&&x!=='log').map(x=>[x,PLUS_ACTS[x][0]])],cur,v=>setSettings({plusTap:v}))),setRow('Hold + for',`${plusMenuOf(s).length} actions`,null,plusMenuSheet));
  g=group('More page');g.append(setRow('Sections','Order and hide what More shows',null,moreEditSheet));}
function areasSheet(){
  const s=get.settings();let D=[...(s.areas||AREAS)];let v='';let inst;
  inst=openSheet({title:'Life areas',left:{label:'Cancel'},right:{label:'Done',onclick:()=>{setSettings({areas:D,foundation:{...(s.foundation||{}),areas:true}});inst.close();}},build:body=>{
    const box=el('div',{class:'chips'});const draw=()=>{box.innerHTML='';[...new Set([...AREAS,...OPT_AREAS,...D])].forEach(a=>box.append(el('button',{class:'chip'+(D.includes(a)?' on':''),'aria-pressed':String(D.includes(a)),onclick:()=>{D.includes(a)?D=D.filter(x=>x!==a):D.push(a);draw();}},a)));};draw();
    const T=fieldTitle('f-new-area','Add your own','Faith, pets, side business…','',x=>v=x,()=>{if(v.trim()&&!D.includes(v.trim())){D.push(v.trim());T.input.value='';v='';draw();}});
    body.append(Caption('Choose the parts of life you plan around.',{as:'p'}),box,T.wrap);}});
}
/* a step counts as done when it's really done, wherever you did it */
function foundationDone(s){const f=s.foundation||{},d=DEFAULT_SETTINGS;return{areas:f.areas||JSON.stringify(s.areas)!==JSON.stringify(d.areas),work:f.work||JSON.stringify(s.work)!==JSON.stringify(d.work)||JSON.stringify(s.workDays)!==JSON.stringify(d.workDays),review:f.review||(s.reviewDay??0)!==d.reviewDay,goal:f.goal||get.all('goal').length>0,calendar:f.calendar||s.icsAdded===true||(s.icsAdded==null&&!!s.icsToken)||!!(s.calendar&&s.calendar.on)};}
function viewFoundation(root){
  const s=get.settings(),f=foundationDone(s),page=el('div',{class:'page'});
  const steps=[['areas','Choose your life areas','The parts of life you want to plan around',areasSheet],['work','Set your working hours','So Studio knows when you’re free',workSheet],['review','Pick your review day','When the weekly check-in shows up',()=>pickOne('Review day',DOW.map((d,i)=>[i,d]),s.reviewDay??0,v=>setSettings({reviewDay:v,foundation:{...(get.settings().foundation||{}),review:true}}))],['goal','Add your first goal','Something you are working toward this quarter',()=>goalSheet(null,{after:()=>setSettings({foundation:{...(get.settings().foundation||{}),goal:true}})})],['calendar','Connect a calendar',PWA.on?'See your plans in Apple Calendar':'Bring in events you already have',()=>App.go('setpage',{id:'calendar'})]];
  const done=steps.filter(x=>f[x[0]]).length;
  page.append(pageHead('Personalized foundation',null,{back:'Settings',to:'prefs'}));
  page.append(SectionLabel(`${done} of 5 done`),el('div',{class:'list'},steps.map(([id,t,sub,on])=>{const d=!!f[id];const next=!d&&steps.find(x=>!f[x[0]])[0]===id;return Row({style:'',onclick:on},el('span',{class:'tick'+(d?' on':''),html:ic('check',IC.xs)}),el('span',{class:'grow'},el('b',{style:d?'color:var(--ink-2)':''},t),el('small',{},sub)),next?el('span',{class:'linkbtn small'},'Next'):null,RowEnd('chevron'));})));
  if(done===5)page.append(Button('Go to Today',{variant:'primary',full:true,onclick:()=>{setSettings({introDone:true});App.go('today');}}));
  else{page.append(Button('Finish setup',{variant:'secondary',full:true,onclick:()=>askConfirm({title:'Finish setup?',body:'The checklist leaves Settings. You can still do any step later, and bring the checklist back from Data & help.',yes:'Finish',no:'Keep going',danger:false,onYes:()=>{setSettings({introDone:true,foundationOff:true});toast('Setup finished');App.go('prefs');}})}),Caption('Skip what’s left. Nothing is lost.',{as:'p',style:'text-align:center;margin:calc(var(--s1) * -1) 0 0'}));}
  root.append(page);
}
function photoRefs(list){const out=[];const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o.photos))o.photos.forEach(ph=>{if(ph&&typeof ph==='object'&&ph.url)out.push(ph);});for(const k in o){const v=o[k];if(v&&typeof v==='object'&&k!=='photos')walk(v);}};list.forEach(walk);return out;}
const blobToData=b=>new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>res(null);fr.readAsDataURL(b);});
async function exportData(withPhotos=false){let records=[...recs.values()];if(withPhotos){records=clone(records);const refs=photoRefs(records).filter(ph=>!/^data:/.test(ph.url));const bz=busyNote(`Packing ${refs.length} photo${refs.length===1?'':'s'}…`);let ok=0;for(const ph of refs){try{const r=await fetch(ph.url);if(r.ok){const d=await blobToData(await r.blob());if(d){ph.url=d;ph.id=null;ok++;}}}catch(e){}}bz();if(refs.length&&ok<refs.length)toast(`${refs.length-ok} photo${refs.length-ok===1?'':'s'} couldn’t be packed and keep their links`);}
  /* private calendar links stay off backups */
  records=records.map(r=>r&&r.kind==='settings'&&r.icalFeeds?Object.assign({},r,{icalFeeds:undefined}):r);
  const data=JSON.stringify({app:'life-os',version:2,appVer:APP_VER,exportedAt:new Date().toISOString(),photos:withPhotos?'embedded':'linked',records},null,1);await saveFile(`Life-OS-backup-${todayK()}${withPhotos?'-with-photos':''}.json`,data);setSettings({lastExport:Date.now()});}
async function importData(file){if(!file)return;let p;try{p=JSON.parse(await file.text());if(!p.records||p.app!=='life-os')throw 0;}catch(e){toast('That file isn’t a Life OS backup.');return;}
  const bz=busyNote('Restoring your backup…');let n=0;const added=[];p.records.forEach(r=>{if(r&&r.id&&r.kind&&r.kind!=='settings'&&!recs.has(r.id)){put(r,{silent:true});added.push(r);n++;}});
  const bs=p.records.find(r=>r&&r.kind==='settings');if(bs){const cur=get.settings(),patch={};const uniq=(a,b,key)=>{const m=new Map();[...(a||[]),...(b||[])].forEach(x=>m.set(key?x[key]:JSON.stringify(x),x));return[...m.values()];};
    patch.customMods=uniq(cur.customMods,bs.customMods,'id');patch.todayPins=uniq(cur.todayPins,bs.todayPins).slice(0,6);if(!cur.todayLayout&&bs.todayLayout)patch.todayLayout=bs.todayLayout;['jobs','mode','palette','customAccent','titleFont','bgTone','density','tabLabels','dateFmt','weeklyReview'].forEach(k=>{if(bs[k]!==undefined&&cur[k]===undefined)patch[k]=bs[k];});['hubShown','hubHidden','timeBudget','top3','skinLog','toolSeen'].forEach(k=>{if(bs[k]&&typeof bs[k]==='object')patch[k]=Object.assign({},bs[k],cur[k]||{});});
    Object.keys(bs).forEach(k=>{if(!(k in patch)&&!['id','kind','updatedAt','createdAt'].includes(k)&&(cur[k]===undefined||cur[k]===null))patch[k]=bs[k];});if(!cur.areas&&bs.areas)patch.areas=bs.areas;setSettings(patch);}
  let up=0;if(store.assets){for(const ph of photoRefs(added).filter(ph=>/^data:/.test(ph.url))){try{const b=await (await fetch(ph.url)).blob();const a=await store.assets.upload(b);ph.id=a.id;ph.url=a.url;up++;}catch(e){}}if(up)added.forEach(r=>put(r,{silent:true}));}
  bz();App.refresh();toast(`Added ${n} item${n===1?'':'s'}${bs?' and your settings':''}${up?`, ${up} photo${up===1?'':'s'}`:''}`);}
function clearExamples(){[...recs.values()].filter(r=>r.example).forEach(r=>remove(r.id,{silent:true,hard:true}));App.refresh();toast('Example data cleared');}
function loadExamples(){
  const t=todayK(),n=nowMin(),nx=Math.min(21*60,Math.ceil((n+45)/30)*30),ex={example:true};
  const mk=(kind,f)=>create(kind,Object.assign({},ex,f));
  mk('block',{title:'Focus time (example)',notes:'',date:t,start:nx,dur:60,repeat:{type:'never',end:null},reminder:null,part:null,area:'Career',color:defCol(),icon:'focus'});
  mk('block',{title:'Dinner with Sam (example)',notes:'',date:addK(t,1),start:18*60+30,dur:90,repeat:{type:'never',end:null},reminder:null,part:null,area:'Relationships',color:'rose',icon:'meal'});
  mk('task',{title:'Call the pharmacy back (example)',notes:'',steps:[],date:t,time:null,repeat:{type:'never',end:null},reminder:null,deadline:null,priority:'high',part:null,area:'Health'});
  mk('task',{title:'Groceries for the week (example)',notes:'',steps:[{id:uid('s'),t:'Oat milk',d:false},{id:uid('s'),t:'Lemons',d:true},{id:uid('s'),t:'Coffee beans',d:false}],date:t,time:null,repeat:{type:'never',end:null},reminder:null,deadline:null,priority:'normal',part:null,area:'Home'});
  mk('task',{title:'Book dentist cleaning (example)',notes:'',steps:[],date:null,time:null,repeat:{type:'never',end:null},reminder:null,deadline:addK(t,5),priority:'normal',part:null,area:'Health'});
  mk('task',{title:'Pay water bill (example)',notes:'',steps:[],date:null,time:null,repeat:{type:'never',end:null},reminder:null,deadline:addK(t,3),priority:'normal',part:null,area:'Finances'});
  mk('allday',{title:'Mom’s birthday (example)',notes:'',start:addK(t,2),end:null,repeat:{type:'custom',unit:'year',n:1,end:null},reminder:null,area:'Relationships',color:'plum',icon:'cake'});
  mk('habit',{title:'Run (example)',notes:'',target:3,dur:45,days:[],area:'Health',color:'blue',icon:'dumbbell',logs:{},sessions:{},startDate:t});
  mk('habit',{title:'Read (example)',notes:'',target:4,dur:30,days:[],area:'Learning',color:'plum',icon:'book',logs:{},sessions:{},startDate:t});
  mk('goal',{title:'Run a 10K (example)',notes:'',area:'Health',deadline:addK(t,60),color:'blue',status:'active',steps:[{id:uid('s'),t:'Pick a training plan',d:true},{id:uid('s'),t:'Sign up for a race',d:false},{id:uid('s'),t:'Build to 5 miles',d:false}]});
  mk('goal',{title:'Kitchen refresh (example)',notes:'',area:'Home',deadline:null,color:'clay',status:'active',part:null,track:'milestones',checkIn:'off',steps:[{id:uid('s'),t:'Measure the cabinets',d:false},{id:uid('s'),t:'Choose a paint color',d:false}]});
  mk('idea',{title:'Look into a ceramics class (example)',notes:'',photos:[],source:null});
  mk('list',{title:'Packing (example)',items:[{id:uid('i'),t:'Chargers',d:false},{id:uid('i'),t:'Running shoes',d:true}]});
  setSettings({introDone:true});toast('Examples loaded');
}

/* ---------- catch-up reviews: every weekly, monthly and quarterly review not done yet,
   from the first week you actually used the app; each can be skipped ---------- */
function rvEnd(per,a){const d=fromK(a);return per==='week'?k(addD(d,6)):per==='month'?k(new Date(d.getFullYear(),d.getMonth()+1,0)):k(new Date(d.getFullYear(),d.getMonth()+3,0));}
function rvFirstActive(){let t=Infinity;['task','habit','goal','routine','idea','entry','list','block','review'].forEach(kd=>get.all(kd).forEach(r=>{if(r.createdAt&&r.createdAt<t)t=r.createdAt;}));return t===Infinity?null:new Date(t);}
const rvLabel=x=>{const d=fromK(x.a);return x.per==='week'?`Week of ${shortDay(x.a)}`:x.per==='month'?`${MONL[d.getMonth()]} ${d.getFullYear()}`:fqLabel(d);};
function skipReviews(ids){const s=get.settings(),was=s.rvSkip||[];setSettings({rvSkip:[...new Set([...was,...ids])]});App.refresh();toast(ids.length>1?`${ids.length} reviews skipped`:'Review skipped',()=>{setSettings({rvSkip:was});App.refresh();});}
/* v239 · import tasks from Todoist, TickTick, any CSV with a title column, or a pasted list; preview first, Undo after */
function importRowsFromCsv(txt,fileName=''){const rows=parseCSV(txt.replace(/^﻿/,''));if(!rows.length)return{tasks:[],src:'CSV'};
  let hi=rows.findIndex(r=>r.some(c=>/^(TYPE|Title|CONTENT|title|name|task)$/i.test(String(c).trim())));if(hi<0)hi=0;const H=rows[hi].map(c=>String(c).trim().toLowerCase()),col=(...ns)=>H.findIndex(h=>ns.includes(h));const body=rows.slice(hi+1);
  const base=String(fileName).replace(/\.csv$/i,'').replace(/[_-]+/g,' ').replace(/\s*\[\d+\]$/,'').trim();
  if(H.includes('type')&&H.includes('content')){/* Todoist */const ty=col('type'),ct=col('content'),ds=col('description'),pr=col('priority'),dt=col('date');let sec=null;const out=[];
    body.forEach(r=>{const t=String(r[ty]||'').toLowerCase();if(t==='section'){sec=r[ct];return;}if(t!=='task')return;const w=r[dt]?parseWhen(`x ${r[dt]}`,new Date()):{};out.push({title:String(r[ct]||'').replace(/\s*@\S+/g,'').trim(),notes:r[ds]||'',high:+r[pr]>=4,date:w.date||null,time:w.time??null,project:base||null,section:sec});});return{tasks:out.filter(t=>t.title),src:'Todoist'};}
  if(H.includes('title')&&(H.includes('list name')||H.includes('folder name'))){/* TickTick */const tt=col('title'),ct=col('content'),ls=col('list name'),dd=col('due date'),pr=col('priority'),stc=col('status');
    return{tasks:body.filter(r=>String(r[stc]??'0').trim()==='0').map(r=>{const d=String(r[dd]||'').match(/(\d{4}-\d{2}-\d{2})(?:T(\d{2}):(\d{2}))?/);return{title:String(r[tt]||'').trim(),notes:r[ct]||'',high:+r[pr]>=5,date:d?d[1]:null,time:d&&d[2]&&!(d[2]==='00'&&d[3]==='00')?+d[2]*60+ +d[3]:null,project:r[ls]||null};}).filter(t=>t.title),src:'TickTick'};}
  const tc=col('title','name','task','content','summary');if(tc<0)return{tasks:[],src:'CSV'};const dc=col('due','due date','date','deadline'),nc=col('notes','description','note'),pc=col('project','list','list name');
  return{tasks:body.map(r=>{const w=dc>=0&&r[dc]?parseWhen(`x ${r[dc]}`,new Date()):{};const iso=dc>=0&&String(r[dc]).match(/\d{4}-\d{2}-\d{2}/);return{title:String(r[tc]||'').trim(),notes:nc>=0?r[nc]||'':'',date:iso?iso[0]:w.date||null,time:w.time??null,project:pc>=0?r[pc]||null:base||null};}).filter(t=>t.title),src:'CSV'};}
function importRowsFromText(txt){return{tasks:String(txt).split(/\r?\n/).map(x=>x.replace(/^\s*(?:[-*•▢☐]|\[[ x]?\]|\d+[.)])\s*/i,'').trim()).filter(Boolean).map(l=>{const w=parseWhen(l,new Date());return{title:w.title||l,notes:'',date:w.date||null,time:w.time??null,deadline:w.deadline||null,project:null};}),src:'your list'};}
function importTasksSheet(){let found=null,inst;const box=el('div',{});/* v357 · from Things or Apple Reminders: copy the to-dos as text and paste them, one per line */
  const preview=()=>{box.innerHTML='';if(!found)return;const T=found.tasks;if(!T.length){box.append(Empty({icon:'task',title:'No tasks found',body:'Check that the file is a CSV export, or paste one task per line.',size:'sm'}));return;}
    const projs=[...new Set(T.map(t=>t.project).filter(Boolean))],dated=T.filter(t=>t.date).length;
    box.append(SectionLabel(`${T.length} task${T.length>1?'s':''} from ${found.src}`),Caption([dated?`${dated} with dates`:'No dates',projs.length?`${projs.length} list${projs.length>1?'s':''}, kept as tags: ${projs.slice(0,3).join(', ')}${projs.length>3?'…':''}`:null],{as:'p'}),
      el('div',{class:'list'},T.slice(0,8).map(t=>Row({as:'div'},Check({on:false,size:'sm'}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},t.title),el('small',{},joinMeta([t.date?relDay(t.date)+(t.time!=null?` ${fmtT(t.time)}`:''):'No date',t.project,t.high?'High priority':null].filter(Boolean))))))),
      T.length>8?Caption(`and ${T.length-8} more`,{as:'p',style:'margin:var(--s2) var(--s1)'}):null,
      Button(`Add ${T.length} task${T.length>1?'s':''}`,{variant:'primary',full:true,style:'margin-top:var(--s3)',onclick:()=>{const made=[];
        T.forEach((t,i)=>{made.push(newTask(t.title,{notes:t.notes||'',date:t.date,time:t.time,deadline:t.deadline||null,priority:t.high?'high':'normal',...(t.project?{tags:[t.project]}:{}),order:i}));});
        inst.close();toast(`${T.length} tasks imported`,()=>{made.forEach(r=>remove(r.id,{hard:true,silent:true}));App.refresh();},'Undo',{open:dest('tasks')});App.refresh();}}));};
  const file=el('input',{type:'file',accept:'.csv,text/csv,text/plain',hidden:true,onchange:async e=>{const f=e.target.files[0];if(!f)return;const txt=await f.text();found=/\.csv$/i.test(f.name)||/,/.test(txt.split('\n')[0])?importRowsFromCsv(txt,f.name):importRowsFromText(txt);preview();}});
  const ta=el('textarea',{rows:4,placeholder:'Or paste a list, one task per line. Dates like “Friday” are picked up.','aria-label':'Paste tasks',style:'width:100%'});ta.addEventListener('input',()=>{found=ta.value.trim()?importRowsFromText(ta.value):null;preview();});
  inst=openSheet({title:'Import tasks',left:{label:'Cancel'},build:b=>{b.append(Caption('From Todoist (Export as a CSV file), TickTick (Settings › Backup), or any CSV with a title column. You see everything before it’s added.',{as:'p',style:'margin:0 var(--s1) var(--s3)'}),Button('Choose a CSV file',{variant:'secondary',full:true,icon:'plus',onclick:()=>file.click()}),file,Field({label:'Paste',control:ta,style:'margin-top:var(--s3)'}),box);}});}

/* v340 · More page sections: order and visibility, from Settings › Bottom bar or the foot of More */
const MORE_SECS=[['pinned','Pinned'],['views','Main views'],['areas','Life areas'],['plan','Organize and Review']];
function moreSecs(s){const L=Array.isArray(s.moreSecs)?s.moreSecs.filter(x=>MORE_SECS.some(m=>m[0]===x.id)):[];MORE_SECS.forEach(([id])=>{if(!L.some(x=>x.id===id))L.push({id,hidden:false});});return L;}
function toggleOrderSheet({title,items,onDone,preview=null}){let L=items.map(x=>Object.assign({},x)),inst;const draw=b=>{b.replaceChildren(...(preview?[preview(L)]:[]),el('div',{class:'list'},L.map((x,i)=>el('div',{class:'rorow'},Switch({on:!x.hidden,label:x.label,sub:x.hidden?'Hidden':null,onChange:v=>{x.hidden=!v;draw(b);}}),IconButton(`Move ${x.label} up`,{size:'sm',html:ic('chevu',IC.sm),disabled:i===0,onclick:()=>{[L[i-1],L[i]]=[L[i],L[i-1]];draw(b);}}),IconButton(`Move ${x.label} down`,{size:'sm',html:ic('chevd',IC.sm),disabled:i===L.length-1,onclick:()=>{[L[i+1],L[i]]=[L[i],L[i+1]];draw(b);}}),null))));};
  inst=openSheet({title,left:{label:'Cancel'},right:{label:'Done',onclick:()=>{inst.close();onDone(L);}},build:b=>draw(b)});}
function moreEditSheet(){toggleOrderSheet({title:'More page',items:moreSecs(get.settings()).map(x=>({id:x.id,hidden:!!x.hidden,label:MORE_SECS.find(m=>m[0]===x.id)[1]})),onDone:L=>setSettings({moreSecs:L.map(x=>({id:x.id,hidden:!!x.hidden}))})});}
/* v340 · the + button: what a tap does and what the hold menu lists */
const PLUS_ACTS={task:['Task','task',()=>taskSheet(null,{date:todayK()})],block:['Time block','hour',()=>blockSheet(null,{date:todayK(),start:nextFreeSlot(todayK())})],allday:['All-day item','cal',()=>alldaySheet(null,{start:App.state.view==='today'&&App.state.sel?App.state.sel:todayK()})],habit:['Habit','habit',()=>habitSheet(null)],goal:['Goal','target',()=>goalSheet(null)],idea:['Idea for the Inbox','inbox',()=>captureSheet(null)],list:['List','list',()=>newListSheet()],checkin:['Check in','check',()=>ckOpen('night',ckNightK())],log:['Quick log','check',()=>captureSheet(null)],focus:['Start focus','time',()=>App.go('tasks')]};
const plusMenuOf=s=>{const L=Array.isArray(s.plusMenu)?s.plusMenu.filter(id=>PLUS_ACTS[id]):['task','block','allday','habit','goal','idea','checkin'];return L;};
function plusMenuItems(){return plusMenuOf(get.settings()).map(id=>({label:PLUS_ACTS[id][0],icon:PLUS_ACTS[id][1],onclick:PLUS_ACTS[id][2]}));}
function plusTap(){const t=get.settings().plusTap||'capture';if(t!=='capture'&&PLUS_ACTS[t]){PLUS_ACTS[t][2]();return;}captureSheet(null);}
function plusMenuSheet(){const on=plusMenuOf(get.settings());toggleOrderSheet({title:'+ menu',items:[...on.map(id=>({id,hidden:false})),...Object.keys(PLUS_ACTS).filter(id=>!on.includes(id)).map(id=>({id,hidden:true}))].map(x=>Object.assign(x,{label:PLUS_ACTS[x.id][0]})),onDone:L=>setSettings({plusMenu:L.filter(x=>!x.hidden).map(x=>x.id)})});}
