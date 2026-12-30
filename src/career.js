/* ---------- v391 · Career, rebuilt (part 1 of 3): data, migration, modules and their pages ----------
   Six core modules (Wins, Roles, Skills & credentials, Job search, People, Documents) and one optional (1:1s).
   Side business moved to Finances, Interview prep into Job search, Review prep became an output, Networking became People.
   Part 2 (career2.js) is the Career page, outputs and the hooks into the rest of Life OS. Part 3 (career3.js) is Claude. */
const CR='Career';
/* replaceChildren skips empty slots too, like append */
{const rc=Element.prototype.replaceChildren;Element.prototype.replaceChildren=function(...k){rc.apply(this,k.flat(Infinity).filter(x=>x!=null&&x!==false));};}
Object.assign(P,{
  brief:'<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6M10 17h4"/>',
  bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  badge:'<circle cx="12" cy="9" r="5"/><path d="m9 13-1.5 8L12 19l4.5 2L15 13"/>',
  steps:'<path d="M4 19h5v-5h5V9h6"/><path d="m17 6 3 3-3 3"/>',
  folder:'<path d="M3 6.5h6l2 2h10V19H3z"/>',
  doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  eye:'<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M3 3l18 18M10.6 6.2A9 9 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3 3.6M6.6 7.7A15 15 0 0 0 2.5 12s3.5 6 9.5 6a9 9 0 0 0 4-.9"/>',
  sparkc:'<path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7z"/>'});
const CR_LV=['Learning','Capable','Strong','Can teach'];
const CR_SIZE=[['small','Small'],['notable','Notable'],['big','Big']];
const CR_PTS={small:2,notable:3,big:8};
const CR_STAGES=['Saved','Applied','Interviewing','Offer'];
const CR_TAGS=['Mentor','Reference','Former manager','Peer','Client'];
const CR_REF=['Not asked','Asked','Ready'];
const CR_DOCK=[['resume','Résumé','doc'],['letter','Recommendation letter','mail'],['cover','Cover letter','doc'],['review','Performance review','clip'],['offer','Offer letter','lock'],['contract','Contract or agreement','lock'],['cert','Certificate','badge'],['wrote','Letter I wrote','edit'],['benefits','Benefits','shield'],['policy','Company policy','books'],['study','Study material','books'],['sample','Work sample','star'],['other','Other','folder']];
/* v432 · the sections of Documents, in order: id, heading, short name for its chip */
const CR_DOCF=[['all','All','All'],['resume','Résumés','Résumés'],['cover','Cover letters','Cover letters'],['letter','Recommendation letters','Letters'],['offer','Offers and agreements','Offers'],['benefits','Benefits','Benefits'],['policy','Company policies','Policies'],['review','Performance reviews','Reviews'],['cert','Certificates','Certificates'],['study','Study material','Study'],['sample','Work samples','Samples'],['wrote','Letters I wrote','I wrote'],['other','Other','Other']];
const crDocKind=k2=>CR_DOCK.find(x=>x[0]===k2)||CR_DOCK[CR_DOCK.length-1];
const crDocIn=(x,f)=>f==='all'||x.f.kind===f||(f==='offer'&&x.f.kind==='contract');

/* ---------- settings: everything Career keeps lives on one object ---------- */
const CR_DEF={cycle:'twice',next:null,fri:true,friDay:5,nudges:true,fuDays:7,thanks:true,priv:true,cal:true,order:null,nextRole:null,me:{},revNotes:[],chk:{},top3:{},
  ai:{wins:true,docs:true,people:true,pay:false,reviews:false,notes:false}};
const crS=()=>{const c=get.settings().career||{};return Object.assign({},CR_DEF,c,{ai:Object.assign({},CR_DEF.ai,c.ai||{}),me:Object.assign({},c.me||{})});};
const crSet=p=>setSettings({career:Object.assign({},get.settings().career||{},p)});
const CR_CYC={year:12,twice:6,quarter:3};
/* the review cycle: one date you set, rolled forward by the cycle once it passes */
function crReview(){const s=crS(),m=CR_CYC[s.cycle]||Math.max(1,+s.every||12),tk=todayK();let nx=s.next||null;
  if(nx&&nx<tk){let d=fromK(nx),g=0;while(k(d)<tk&&g++<60)d=new Date(d.getFullYear(),d.getMonth()+m,d.getDate());nx=k(d);}
  const last=nx?k(new Date(fromK(nx).getFullYear(),fromK(nx).getMonth()-m,fromK(nx).getDate())):null;
  return{next:nx,last,since:last||k(new Date(today().getFullYear(),0,1)),days:nx?daysBetween(tk,nx):null,months:m};}
const crSearchOn=()=>!!cfg(CR,'jobs').f.on;
function crSeason(){if(crSearchOn())return 'search';const r=crReview();if(r.days!=null&&r.days<=30)return 'review';return 'steady';}

/* ---------- reading the data ---------- */
const crByDate=(a,b)=>(b.f.date||'').localeCompare(a.f.date||'');
const crIsFb=x=>x.f.fb===true||x.f.kind==='Feedback';
const crWinsAll=()=>ofType(CR,'wins','').sort(crByDate);
const crWinsOnly=()=>crWinsAll().filter(x=>!crIsFb(x));
const crFbAll=()=>crWinsAll().filter(crIsFb);
const crSize=x=>x.f.size||'notable';
const crRoles=()=>ofType(CR,'roles','').sort((a,b)=>(b.f.end?b.f.start||'':'9'+(b.f.start||'')).localeCompare(a.f.end?a.f.start||'':'9'+(a.f.start||''))||(b.f.start||'').localeCompare(a.f.start||''));
/* v431 · a job that hasn't started yet is not your current role */const crSoonRole=r=>!!r.f.start&&r.f.start>todayK();
/* v436 · a role with an end date still ahead is current until that day */const crOpenRole=r=>!r.f.end||r.f.end>=todayK();const crCurRole=()=>{const L=crRoles().filter(r=>!crSoonRole(r)&&crOpenRole(r));return L.find(r=>!r.f.par)||L[0]||null;};
function crRoleOf(w){if(w.f.role){const r=get.id(w.f.role);if(r&&!r.deleted)return r;}const d=w.f.date;if(!d)return null;return crRoles().filter(r=>!r.f.par).find(r=>(r.f.start||'0')<=d&&(!r.f.end||r.f.end>=d))||null;}
const crRoleWins=r=>crWinsOnly().filter(w=>{const o=crRoleOf(w);return !!o&&o.id===r.id;});
const crSkills=()=>ofType(CR,'skills','').sort((a,b)=>crLv(b)-crLv(a)||(a.f.what||'').localeCompare(b.f.what||''));
const crCerts=()=>ofType(CR,'skills','cert');
const crCourses=()=>lnCourses().filter(c=>c.f.work).sort((a,b)=>(b.f.finOn||'9').localeCompare(a.f.finOn||'9'));
const crJobs=()=>ofType(CR,'jobs','');
const crStories=()=>ofType(CR,'jobs','story');
const crPeople=()=>ofType(CR,'network','').sort((a,b)=>(a.f.what||'').localeCompare(b.f.what||''));
const crDocs=()=>ofType(CR,'cdocs','').sort(crByDate);
const crLv=x=>x.f.lv!=null&&x.f.lv!==''?Math.max(0,Math.min(3,+x.f.lv)):(+x.f.level>=5?3:+x.f.level===4?2:+x.f.level===3?1:0);
const crProof=s=>crWinsOnly().filter(w=>(w.f.skills||[]).includes(s.id));
const crEndorse=s=>crFbAll().filter(w=>(w.f.skills||[]).includes(s.id));
/* a skill with no linked win in 12 months has gone quiet: the number of months, or 0 */
function crQuiet(s){const p=crProof(s).map(w=>w.f.date).filter(Boolean).sort(),last=p[p.length-1],tk=todayK();
  if(last)return daysBetween(last,tk)>365?Math.floor(daysBetween(last,tk)/30.4):0;const born=s.createdAt?k(new Date(s.createdAt)):tk;return daysBetween(born,tk)>365?Math.floor(daysBetween(born,tk)/30.4):0;}
const crCe=c=>Math.round(((+c.f.cgot0||0)+(c.f.log||[]).reduce((n,e)=>n+(+e.n||0),0)+lnCeFor(c.id).reduce((n,e)=>n+(+e.n||0),0))*10)/10;
const crCertHeld=c=>(c.f.state||'Held')!=='Working toward'&&c.f.state!=='Studying';
const crPersonDue=x=>{const ev=+x.f.every||0;if(!ev)return null;if(!x.f.last)return{over:true,days:null};const n=addK(x.f.last,ev);return{over:n<=todayK(),on:n,days:daysBetween(n,todayK())};};
const crAgo=d=>{if(!d)return 'Not yet';const n=daysBetween(d,todayK());if(n<=0)return 'Today';if(n<45)return `${n} day${n===1?'':'s'} ago`;const m=Math.round(n/30.4);return m<24?`${m} mo ago`:`${Math.round(m/12)} yrs ago`;};
/* one date style: history is month and year, deadlines are full dates */
const crMY=d=>{if(!d)return '';const x=fromK(d);return `${MON[x.getMonth()]} ${x.getFullYear()}`;};
const crFull=d=>{if(!d)return '';const x=fromK(d);return `${MON[x.getMonth()]} ${x.getDate()}, ${x.getFullYear()}`;};
const crSpan=r=>crSoonRole(r)?`Starts ${crFull(r.f.start)}`:`${crMY(r.f.start)||'?'} – ${r.f.end?crMY(r.f.end):'now'}`;
const crNum=v=>/^\d{4,}$/.test(String(v))?(+v).toLocaleString(numLoc()):v;
const crImpact=x=>{const f=Object.assign({},x.f);f.impA=crNum(f.impA);f.impB=crNum(f.impB);if(f.impB!==''&&f.impB!=null&&f.impA!==''&&f.impA!=null)return `${f.impB}${f.impU?' '+f.impU:''} → ${f.impA}${f.impU?' '+f.impU:''}`;if(f.impA!==''&&f.impA!=null)return `${f.impA}${f.impU?' '+f.impU:''}`;return f.impact||'';};
const crPct=x=>{const b=+x.f.impB,a=+x.f.impA;if(!isFinite(b)||!isFinite(a)||!b||x.f.impB===''||x.f.impA==='')return null;return Math.round((a-b)/b*100);};
const crName=id=>{const r=id&&get.id(id);return r&&r.f?r.f.what:'';};
const crGoals=()=>get.all('goal').filter(g=>!g.archived&&g.area===CR);
const crNextOne=()=>ofType(CR,'oneonones','series').filter(x=>x.f.date).sort((a,b)=>a.f.date<b.f.date?-1:1)[0]||null;
const crPrivate=x=>x&&x.f&&(x.f.priv===true||x.f.kind==='offer'||x.f.kind==='contract');

/* ---------- private mode: blurred until Face ID (or your passcode) ---------- */
let crOpenUntil=0;
const crPrivOK=()=>!crS().priv||Date.now()<crOpenUntil;
document.addEventListener('visibilitychange',()=>{if(document.hidden)crOpenUntil=0;});
async function crUnlock(then){const go=()=>{crOpenUntil=Date.now()+10*60e3;try{then&&then();}catch(e){console.warn(e);}App.refresh();};if(crPrivOK()){go();return;}
  let L={};try{L=lockLocal();}catch(e){}
  if(L.cred&&typeof faceOK==='function'&&faceOK()){const ok=await faceCheck();if(ok)go();else toast('Face ID didn’t match',null,'OK',{force:true});return;}
  if(L.hash){lockScreen(go,{title:'Show private details',sub:'Enter your passcode',cancel:true});return;}
  go();toast('Shown for 10 minutes. Turn on App lock to use Face ID here.',null,'OK',{force:true});}
const crHide=()=>{crOpenUntil=0;App.refresh();};
/* wrap anything private: a blurred chip that asks for Face ID */
const crBlur=(node,label='Hidden')=>crPrivOK()?node:el('button',{class:'crblur',type:'button','aria-label':`${label}. Tap to show`,onclick:e=>{e.stopPropagation();e.preventDefault();crUnlock();}},el('span',{'aria-hidden':'true'},node));
const crMoney=v=>v===''||v==null?'':money0(+v);

/* ---------- files: documents, certificates and evidence ---------- */
function crPick(accept,{multiple=false}={}){return new Promise(ok=>{const inp=el('input',{type:'file',accept,multiple,style:'display:none'});document.body.append(inp);inp.onchange=()=>{const fs=[...(inp.files||[])];inp.remove();ok(multiple?fs:fs[0]||null);};inp.click();});}
async function crUpload(file){if(!file)return null;const meta={name:file.name||'File',type:file.type||'application/octet-stream',size:file.size||0};
  if(file.size>10*1048576){toast('That file is over 10 MB.',null,'OK',{force:true});return null;}
  if(store.assets){try{const a=await store.assets.upload(file);return Object.assign({id:a.id,url:a.url},meta);}catch(e){console.warn(e);}}
  if(/^image\//.test(meta.type)&&typeof resizeImage==='function'){const r=await resizeImage(file,1200);if(r)return Object.assign({id:null,url:r.dataUrl},meta,{type:'image/jpeg'});}
  if(file.size>450000){toast('Files this big need the home-screen app.',null,'OK',{force:true});return null;}
  const url=await blobToData(file);return url?Object.assign({id:null,url},meta):null;}
const crIsPdf=f=>!!f&&(/pdf/i.test(f.type||'')||/\.pdf$/i.test(f.name||''));
const crIsImg=f=>!!f&&(/^image\//i.test(f.type||'')||/^data:image/.test(f.url||''));
async function crBlobOf(f){try{const r=await fetch(f.url);return await r.blob();}catch(e){return null;}}
/* text from a PDF, read on the phone: every Flate stream inflated, Tj/TJ strings joined. Good for Word and Google Docs PDFs. */
async function crPdfText(blob){try{const buf=new Uint8Array(await blob.arrayBuffer()),bin=new TextDecoder('latin1').decode(buf),out=[];let i=0,n=0;
    while((i=bin.indexOf('stream',i))>=0&&n<400){n++;let s=i+6;if(bin[s]==='\r')s++;if(bin[s]==='\n')s++;const e=bin.indexOf('endstream',s);if(e<0)break;const head=bin.slice(Math.max(0,i-300),i);i=e+9;
      let txt='';if(/FlateDecode/.test(head)){if(typeof DecompressionStream==='undefined')continue;try{const ds=new DecompressionStream('deflate');const w=ds.writable.getWriter();w.write(buf.slice(s,e)).catch(()=>{});w.close().catch(()=>{});txt=new TextDecoder('latin1').decode(await new Response(ds.readable).arrayBuffer());}catch(err){continue;}}else if(!/Filter/.test(head))txt=bin.slice(s,e);else continue;
      if(!/T[Jj]/.test(txt))continue;const lines=[];txt.replace(/\[((?:\\.|[^\]])*)\]\s*TJ|\(((?:\\.|[^)\\])*)\)\s*Tj|(T\*|Td|TD|ET)/g,(m,arr,one,brk)=>{if(brk){lines.push('\n');return m;}const str=arr!=null?[...arr.matchAll(/\(((?:\\.|[^)\\])*)\)|(-?\d+(?:\.\d+)?)/g)].map(p=>p[1]!=null?p[1]:(+p[2]<-200?' ':'')).join(''):one;lines.push(str.replace(/\\([nrt()\\])/g,(q,c)=>({n:'\n',r:'',t:' ','(':'(',')':')','\\':'\\'}[c])).replace(/\\(\d{3})/g,(q,o)=>String.fromCharCode(parseInt(o,8))));return m;});
      out.push(lines.join(''));}
    return out.join('\n').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim().slice(0,40000);}catch(e){return '';}}
/* a list of attached files, with add and remove */
function crFilesEditor(D,{word='file',accept='application/pdf,image/*',onChange=null}={}){const box=el('div',{class:'crfiles'});let busy=0;
  const draw=()=>{box.replaceChildren(...(D.files||[]).map((f,i)=>el('div',{class:'crfile'},el('span',{class:'crfi',html:ic(crIsImg(f)?'image':'doc',IC.md)}),el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>crOpenFile(f)},el('b',{class:'clip'},f.name||'File'),el('small',{},crIsPdf(f)?'PDF':crIsImg(f)?'Image':'File')),el('button',{class:'x',type:'button','aria-label':`Remove ${f.name||word}`,html:ic('x',IC.xs),onclick:()=>{D.files.splice(i,1);draw();onChange&&onChange();}}))),
    busy?el('div',{class:'crfile loading',role:'status'},el('i',{class:'spin'}),el('span',{},'Uploading…')):null,
    el('button',{class:'qempty addrow',type:'button',onclick:async()=>{const fs=await crPick(accept,{multiple:true});if(!fs||!fs.length)return;busy+=fs.length;draw();for(const f of fs){const u=await crUpload(f);busy--;if(u){D.files=D.files||[];D.files.push(u);}draw();onChange&&onChange();}}},el('span',{class:'pplus',html:ic('plus',IC.xs)}),`Attach a ${word}`));};
  draw();box._busy=()=>busy>0;return box;}
/* full-screen preview for one file, with Share and Download */
function crOpenFile(f,{title=null,priv=false,edit=null}={}){if(!f)return;if(priv&&!crPrivOK()){crUnlock(()=>crOpenFile(f,{title,priv,edit}));return;}
  if(crIsImg(f)&&typeof photoViewer==='function'&&!edit){photoViewer([{url:f.url}],0);return;}
  let inst;inst=openSheet({title:title||f.name||'Document',full:true,left:{label:'Close'},right:edit?{label:'Edit',onclick:()=>{inst.close();edit();}}:null,build:b=>{b.classList.add('crprev');
    b.append(crIsImg(f)?el('img',{src:f.url,alt:title||f.name||'',class:'crprevimg'}):crIsPdf(f)?el('iframe',{src:f.url,title:title||f.name||'Document',class:'crprevpdf'}):el('p',{class:'muted'},'This file opens in another app.'),
      el('div',{class:'btnrow2'},Button('Share',{variant:'primary',onclick:()=>crShareFile(f)}),Button('Download',{variant:'secondary',onclick:()=>crSaveFile(f)})));}});}
async function crSaveFile(f){const b=await crBlobOf(f);if(!b){toast('That file couldn’t be opened.');return;}saveFile(f.name||'Document',b);}
async function crShareFile(f){const b=await crBlobOf(f);if(!b){toast('That file couldn’t be opened.');return;}try{const file=new File([b],f.name||'Document',{type:b.type||f.type});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return;}}catch(e){if(e&&e.name==='AbortError')return;}saveFile(f.name||'Document',b);}

/* ---------- long-press to peek, swipe to act ---------- */
let crPeekEl=null;
function crPeekShow(x,y,kids){crPeekHide();const c=el('div',{class:'crpeek',role:'dialog','aria-label':'Preview'},kids);document.body.append(c);const r=c.getBoundingClientRect(),W=innerWidth,H=innerHeight;c.style.left=Math.max(12,Math.min(W-r.width-12,x-r.width/2))+'px';c.style.top=Math.max(12,Math.min(H-r.height-12,y-r.height-16))+'px';requestAnimationFrame(()=>c.classList.add('on'));crPeekEl=c;try{buzz(8);}catch(e){}}
function crPeekHide(){if(!crPeekEl)return;const c=crPeekEl;crPeekEl=null;c.classList.remove('on');setTimeout(()=>c.remove(),180);}
function crPeek(node,build){let t=null,sx=0,sy=0,shown=false;
  node.addEventListener('pointerdown',e=>{if(e.button>0)return;sx=e.clientX;sy=e.clientY;shown=false;clearTimeout(t);t=setTimeout(()=>{shown=true;crPeekShow(sx,sy,build());},430);});
  const end=()=>{clearTimeout(t);if(shown){crPeekHide();}};node.addEventListener('pointerup',end);node.addEventListener('pointercancel',end);node.addEventListener('pointerleave',end);
  node.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>8)clearTimeout(t);});
  node.addEventListener('click',e=>{if(shown){e.stopPropagation();e.preventDefault();shown=false;}},true);
  node.addEventListener('contextmenu',e=>{e.preventDefault();clearTimeout(t);crPeekShow(e.clientX,e.clientY,build());const off=ev=>{if(crPeekEl&&!crPeekEl.contains(ev.target)){crPeekHide();document.removeEventListener('pointerdown',off,true);}};setTimeout(()=>document.addEventListener('pointerdown',off,true),0);});
  return node;}
const crSwipe=(node,{right,left})=>{try{return swipeAct(node,{right,left});}catch(e){return node;}};
const crDel=(x,word)=>{const c=clone(x);remove(x.id);App.refresh();toast(`${word} deleted`,()=>{put(c);App.refresh();});};

/* ---------- migration: old Career modules move into the new ones, once, on every device ---------- */
function crMigrate(){const s=get.settings(),moved={n:0},sh=Object.assign({},s.hubShown||{}),hid=Object.assign({},s.hubHidden||{});let chS=false;
  get.all('entry').forEach(x=>{if(x.hub!==CR||isCfg(x))return;const f=x.f||{};let ch=false;
    if(x.tool==='sidebiz'){x.hub='Finances';ch=true;}
    else if(x.tool==='interview'){x.tool='jobs';x.f={t:'story',what:f.what,kind:f.status||'Story',co:f.co||'',note:f.note||''};ch=true;}
    else if(x.tool==='perfprep'&&!(f.person||'').trim()){if(f.status==='Win'||f.status==='Feedback'){x.tool='wins';x.f={what:f.what,fb:f.status==='Feedback',from:'',date:f.date||k(new Date(x.createdAt||Date.now())),size:'notable',note:f.note||''};ch=true;}
      else{const L=(crS().revNotes||[]).slice();L.push({t:f.what,kind:f.status||'Goal',note:f.note||'',date:f.date||''});crSet({revNotes:L.slice(-40)});remove(x.id,{silent:true,hard:true});moved.n++;return;}}
    else if(x.tool==='network'&&!f.v391){const talks=(f.talks||[]).slice().sort();x.f={v391:1,what:f.what,co:f.co||'',title:'',tags:f.status==='Warm'?[]:[],every:+f.every||60,last:talks[talks.length-1]||'',notes:talks.map(d=>({id:uid('n'),date:d,t:'Talked'})).concat(f.met?[{id:uid('n'),date:k(new Date(x.createdAt||Date.now())),t:`Met: ${f.met}`}]:[]).concat(f.note?[{id:uid('n'),date:k(new Date(x.createdAt||Date.now())),t:f.note}]:[]),ref:'Not asked',phone:'',email:''};ch=true;}
    else if(x.tool==='skills'&&!f.t&&(f.lv==null||f.lv==='')&&f.level!=null){f.lv=crLv(x);ch=true;}
    else if(x.tool==='skills'&&f.t==='cert'&&f.state==='Studying'){f.state='Working toward';ch=true;}
    else if(x.tool==='skills'&&f.t==='cert'&&f.cgot!=null&&f.cgot!==''&&f.cgot0==null){f.cgot0=(+f.cgot||0)-(f.log||[]).reduce((n,e)=>n+(+e.n||0),0);if(f.cgot0<0)f.cgot0=0;ch=true;}
    else if(x.tool==='wins'&&!f.fb&&/^Feedback from /.test(f.impact||'')){f.fb=true;f.from=f.impact.replace(/^Feedback from /,'');f.impact='';ch=true;}
    if(ch){put(x,{silent:true});moved.n++;}});
  /* modules that were on stay on in their new home */
  if((sh[CR]||[]).includes('sidebiz')){sh.Finances=[...new Set([...(sh.Finances||[]),'sidebiz'])];sh[CR]=(sh[CR]||[]).filter(x=>x!=='sidebiz');chS=true;}
  if(entries(CR,'oneonones').length&&!(sh[CR]||[]).includes('oneonones')&&!(hid[CR]||[]).includes('oneonones')){sh[CR]=[...(sh[CR]||[]),'oneonones'];chS=true;}
  if(entries(CR,'perfprep').length&&!(sh[CR]||[]).includes('perfprep')){sh[CR]=[...(sh[CR]||[]),'perfprep'];chS=true;}
  const pins=(s.todayPins||[]).map(p=>p==='Career|sidebiz'?'Finances|sidebiz':p==='Career|interview'?'Career|jobs':p).filter(p=>p!=='Career|perfprep');
  if(chS||JSON.stringify(pins)!==JSON.stringify(s.todayPins||[]))setSettings(Object.assign({hubShown:sh},s.todayPins?{todayPins:pins}:{}));
  return moved.n;}

/* ---------- small pieces used by every Career sheet ---------- */
const crRow=(ctx,id,icon,label,val,o)=>ctx.row(id,icon,label,val,o);
function crChipsPick(opts,sel,on,{multi=true,add=null}={}){const box=el('div',{class:'chips crchips'});const draw=()=>{box.replaceChildren(...opts().map(([v,l,ghost])=>{const on2=multi?(sel()||[]).includes(v):sel()===v;return el('button',{type:'button',class:'chip'+(on2?' on':'')+(ghost&&!on2?' ghost':''),'aria-pressed':String(on2),onclick:e=>{e.stopPropagation();on(v);draw();}},l);}),add?el('button',{type:'button',class:'chip',onclick:e=>{e.stopPropagation();add(draw);}},'+ New'):null);};draw();return box;}
/* the form every Career create sheet uses: outlined title, a Details group, then extras. It matches New task. */
function crForm({title,word,D,isEdit,titleKey='what',label='Title',ph='',details=null,extra=null,save,del=null,can=null,area=false}){let inst,T,det;const ctx=formCtx(()=>drawDet());
  const drawDet=()=>{if(!det)return;det.replaceChildren();if(details)details(ctx,det,D,drawDet);};
  inst=formSheet({title,addLabel:isEdit?'Save':'Add',D,word,isEdit,canAdd:()=>can?can():!!String(D[titleKey]||'').trim(),commit:()=>{if(inst&&inst.body&&inst.body.querySelector('.crfile.loading')){toast('A file is still uploading.');return false;}return save(D);},build:(body,update,i)=>{inst=i;body.classList.add('esheet','crform');
    if(area){body.append(fieldNotes('f-cr-'+titleKey,label,ph,D[titleKey]||'',v=>{D[titleKey]=v;update();},{rows:2,min:52}));}
    else{T=fieldTitle('f-cr-'+titleKey,label,ph,D[titleKey]||'',v=>{D[titleKey]=v;update();},()=>{if(isTouch())T.input.blur();});body.append(T.wrap);}
    det=el('div',{class:'group'});if(details){body.append(SectionLabel('Details'),det);drawDet();}
    if(extra)extra(body,D,update,drawDet);
    if(isEdit&&del)body.append(el('button',{class:'delete',type:'button',onclick:()=>{i.close();del();}},`Delete ${word}`));
    else if(!isEdit&&T&&!D[titleKey])setTimeout(()=>{try{focusIfKeyboard(T.input);}catch(e){}},60);}});
  return inst;}
const crDateRow=(ctx,box,D,key,label,{icon='cal',blank=true,redraw})=>{box.append(ctx.row(key,icon,label,D[key]?crFull(D[key]):'None'),ctx.panel(key,'calp',ctx.calendar(D[key]||null,v=>{D[key]=v;ctx.open=null;redraw();},{noDate:blank})));};
const crTextRow=(ctx,box,D,key,label,{icon='edit',ph='',num=false,redraw,money=false})=>{const v=D[key];box.append(ctx.row(key,icon,label,v!==''&&v!=null?(money?crMoney(v):String(v)):'None'),ctx.panel(key,'crpin',el('input',{class:'crin',value:v??'',placeholder:ph,inputmode:num?'decimal':null,autocomplete:'off',onclick:e=>e.stopPropagation(),oninput:e=>{D[key]=num?numIn(e.target.value):e.target.value;},onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();ctx.open=null;redraw();}},onblur:()=>setTimeout(()=>{if(ctx.open===key){ctx.open=null;redraw();}},120)})));if(ctx.open===key)setTimeout(()=>{const i=box.querySelector('.crin');if(i)i.focus();},40);};
const crSegRow=(ctx,box,D,key,label,opts,{icon='list',redraw})=>{box.append(ctx.row(key,icon,label,seg(opts,D[key],v=>{D[key]=v;redraw();}),{expand:false}));};
const crPickRow=(ctx,box,D,key,label,opts,{icon='list',none='None',redraw})=>{const cur=opts.find(o=>o[0]===D[key]);box.append(ctx.row(key,icon,label,cur?cur[1]:none,{tap:()=>{const L=[[null,none],...opts];menuAt(L.map(([v,l])=>({label:l,onclick:()=>{D[key]=v;redraw();}})));}}));};

/* ---------- Wins ---------- */
const crSugMap=new WeakMap();
const crWinF=(o={})=>Object.assign({what:'',fb:false,from:'',date:todayK(),size:'notable',role:null,skills:[],goal:null,impB:'',impA:'',impU:'',sit:'',act:'',res:'',note:'',photos:[],files:[]},o);
function crWinSheet(rec,{preset=null,after=null}={}){const isEdit=!!rec,D=isEdit?Object.assign(crWinF(),clone(rec.f)):crWinF(preset||{});if(!D.role&&!isEdit){const r=crCurRole();if(r)D.role=r.id;}let storyOpen=!!(D.sit||D.act||D.res);
  return crForm({title:isEdit?(D.fb?'Edit feedback':'Edit win'):(D.fb?'New feedback':'New win'),word:D.fb?'feedback':'win',D,isEdit,label:D.fb?'What they said':'Win',ph:D.fb?'Their words, as close as you can':'What did you get done?',area:true,
    details:(ctx,box,D,rd)=>{box.append(ctx.row('type','list','Type',seg([['win','Win'],['fb','Feedback']],D.fb?'fb':'win',v=>{D.fb=v==='fb';rd();}),{expand:false}));
      if(D.fb)crTextRow(ctx,box,D,'from','From',{icon:'users',ph:'Name and role',redraw:rd});
      crDateRow(ctx,box,D,'date','Date',{blank:false,redraw:rd});
      if(!D.fb)box.append(ctx.row('size','star','Size',seg(CR_SIZE,D.size||'notable',v=>{D.size=v;rd();}),{expand:false}));
      crPickRow(ctx,box,D,'role','Role',crRoles().map(r=>[r.id,`${r.f.what}${r.f.co?' · '+r.f.co:''}`]),{icon:'steps',none:'Not linked',redraw:rd});
      const sk=(D.skills||[]).map(crName).filter(Boolean);box.append(ctx.row('skills','bolt','Skills',sk.length?sk.join(', '):'None'),ctx.panel('skills','crskp',crChipsPick(()=>[...crSkills().map(s=>[s.id,s.f.what]),...(crSugMap.get(D)||[]).filter(n=>!crSkills().some(s=>s.f.what.toLowerCase()===n.toLowerCase())).map(n=>['new:'+n,'+ '+n,true])],()=>D.skills||[],v=>{if(String(v).startsWith('new:')){const s=create('entry',{hub:CR,tool:'skills',f:{what:v.slice(4),lv:0,note:''}});D.skills=[...(D.skills||[]),s.id];crSugMap.set(D,(crSugMap.get(D)||[]).filter(n=>n!==v.slice(4)));return;}D.skills=(D.skills||[]).includes(v)?D.skills.filter(x=>x!==v):[...(D.skills||[]),v];},{add:draw=>askFields({title:'New skill',addLabel:'Add',isEdit:false,word:'skill',fields:[F('what','Skill')],save:F2=>{const s=create('entry',{hub:CR,tool:'skills',f:{what:F2.what,lv:0,note:''}});D.skills=[...(D.skills||[]),s.id];draw();}})})));
      if(!D.fb){crPickRow(ctx,box,D,'goal','Counts toward',crGoals().filter(g=>!g.finished).map(g=>[g.id,g.title]),{icon:'target',none:'No goal',redraw:rd});
        const imp=crImpact({f:D});box.append(ctx.row('imp','chart','Impact',imp||'None'),ctx.panel('imp','crimp',el('div',{class:'crimpg',onclick:e=>e.stopPropagation()},...[['impB','Before','30'],['impA','After','14'],['impU','Unit','days']].map(([kk,l,p])=>el('label',{class:'field'},el('span',{class:'eyebrow'},l),el('input',{value:D[kk]??'',placeholder:p,inputmode:kk==='impU'?null:'decimal',oninput:e=>{D[kk]=e.target.value;}}))))));}},
    extra:(body,D,update)=>{if(D.fb){body.append(SectionLabel('Evidence'),photosEditor(D,{compact:true}),crFilesEditor(D,{word:'file'}));return;}const sb=el('div');const drawS=()=>{sb.replaceChildren(el('button',{class:'ob-more',type:'button','aria-expanded':String(storyOpen),onclick:()=>{storyOpen=!storyOpen;drawS();}},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Story'),el('small',{},'Situation, action, result · for interviews')),el('span',{class:'chev',style:storyOpen?'transform:rotate(90deg)':'',html:ic('chevr',IC.sm)})),
        storyOpen?el('div',{class:'crstory'},fieldNotes('f-cr-sit','Situation','What was going on',D.sit,v=>D.sit=v),fieldNotes('f-cr-act','Action','What you did',D.act,v=>D.act=v),fieldNotes('f-cr-res','Result','What changed',D.res,v=>D.res=v)):null);};drawS();
      body.append(sb,SectionLabel('Evidence'),photosEditor(D,{compact:true}),crFilesEditor(D,{word:'file'}));
      if(typeof crAiWinTools==='function')crAiWinTools(body,D,update);},
    save:D=>{let r;if(isEdit){const was=rec.f.size;rec.f=D;r=rec;put(rec);toast('Saved');void was;}else{r=create('entry',{hub:CR,tool:'wins',f:D});toast(D.fb?'Feedback saved':'Win saved',null,'Undo',{open:dest('tool',{hub:CR,tool:'wins'})});}crAfterWin(r);after&&after(r);},
    del:isEdit?()=>crDel(rec,D.fb?'Feedback':'Win'):null});}
function crAfterWin(r){try{if(typeof crAiAfterWin==='function')crAiAfterWin(r);}catch(e){}try{crCalSync();}catch(e){}}
function crQuickWin(text,{date=null,role=null}={}){const D=crWinF({what:text.trim(),date:date||todayK()});const cr0=crCurRole();if(role)D.role=role;else if(cr0)D.role=cr0.id;const r=create('entry',{hub:CR,tool:'wins',f:D});crAfterWin(r);return r;}
function crWinRow(x,{sub=null,plain=false}={}){const fb=crIsFb(x),imp=crImpact(x),sk=(x.f.skills||[]).map(crName).filter(Boolean),sz=crSize(x);
  const n=Row({as:'div',cls:'crwin'+(fb?' fb':''),style:''},el('span',{class:'crwi',html:ic(fb?'mail':'trophy',IC.md)}),el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>crWinSheet(x)},el('b',{style:'font-weight:var(--fw-medium)'},fb?`“${x.f.what}”`:x.f.what),el('small',{},sub||(plain?[fb?(x.f.from?'from '+x.f.from:'Feedback'):null,imp||null]:null)?.filter(Boolean).join(' · ')||[plain?null:crMY(x.f.date),fb?(x.f.from?'from '+x.f.from:'Feedback'):(sz!=='notable'&&!plain?CR_SIZE.find(s=>s[0]===sz)[1]:null),imp||null,plain?null:sk.slice(0,2).join(', ')||null].filter(Boolean).join(' · '))),((x.f.photos||[]).length||(x.f.files||[]).length)?el('span',{class:'crclip',title:'Has evidence',html:ic('image',IC.xs)}):null);
  crPeek(n,()=>[el('b',{},fb?`“${x.f.what}”`:x.f.what),el('small',{},[crFull(x.f.date),fb?x.f.from:CR_SIZE.find(s=>s[0]===sz)[1],imp].filter(Boolean).join(' · ')),x.f.res?el('p',{},x.f.res):null,sk.length?el('div',{class:'chips'},sk.map(s=>el('span',{class:'chip'},s))):null]);
  return crSwipe(n,{right:{label:'Edit',color:'var(--accent)',run:()=>crWinSheet(x)},left:{label:'Delete',color:'var(--red)',run:()=>crDel(x,fb?'Feedback':'Win')}});}
function crVWins(page,hub,t){const f0=sVal('crWF','all'),all=crWinsAll(),rl=crRoles().filter(r=>all.some(w=>{const o=crRoleOf(w);return o&&o.id===r.id;})).slice(0,4);
  toolHead(page,hub,t,{actions:[moreB('Wins options',e=>Menu([{label:'Tell Claude about your week',icon:'spark',onclick:()=>crAiWeek()},{label:'Feedback from a pasted email',icon:'mail',onclick:()=>crFbEmail()},{label:'Review summary',icon:'clip',onclick:()=>crReviewSheet()},{label:'Interview stories',icon:'mic',onclick:()=>crStoriesSheet()}],{at:e})),plusB('win',()=>crWinSheet())]});
  page.append(addField('Log a win','cr-win-new',v=>{if(!v){crWinSheet();return;}const r=crQuickWin(v);toast('Win saved',null,'Edit',{edit:()=>crWinSheet(r),open:null});}));
  /* v300 · one “Was this a win?” at a time, for goal or high-priority tasks */
  {const have=new Set(all.map(x=>(x.f.what||'').toLowerCase())),skip=cfg(hub,'wins').f.noSug||{},inGoal=new Set(get.all('goal').flatMap(g=>(g.steps||[]).map(q=>q.task).filter(Boolean))),sug=get.all('task').filter(x=>!isOpenTask(x)&&(!x.repeat||x.repeat.type==='never')&&(x.area||(x.part&&(get.id(x.part)||{}).area))===hub&&(x.part||inGoal.has(x.id)||x.priority==='high')&&!have.has(x.title.toLowerCase())&&!skip[x.id]).map(x=>({x,at:Math.max(0,...Object.values(x.doneDates||{}).map(Number))})).filter(o=>Date.now()-o.at<14*864e5).sort((a,b)=>b.at-a.at).slice(0,1);
    if(sug.length){const {x,at}=sug[0],pj=x.part&&get.id(x.part);page.append(Card({cls:'winq'},Caption('Was this a win?',{as:'p'}),el('b',{class:'winqt'},x.title),Caption([pj?pj.title:null,`done ${relDay(k(new Date(at))).toLowerCase()}`].filter(Boolean).join(' · '),{as:'p'}),el('div',{class:'chips',style:'margin-top:var(--s3)'},Chip('Log it',{selected:true,onclick:()=>crWinSheet(null,{preset:{what:x.title,date:k(new Date(at)),src:x.id}})}),Chip('Not a win',{onclick:()=>{const c=cfg(hub,'wins');c.f.noSug=Object.assign({},c.f.noSug,{[x.id]:true});put(c);}}))));}}
  try{if(typeof crAiWinsCard==='function')crAiWinsCard(page);}catch(e){}
  if(all.length)page.append(chipsH([['all','All'],['win','Wins'],['fb','Feedback'],...rl.map(r=>['r:'+r.id,r.f.co||r.f.what])],f0,v=>sSet('crWF',v)));
  const list=all.filter(x=>f0==='all'||(f0==='win'&&!crIsFb(x))||(f0==='fb'&&crIsFb(x))||(f0.startsWith('s:')&&(x.f.skills||[]).includes(f0.slice(2)))||(f0.startsWith('r:')&&(()=>{const o=crRoleOf(x);return o&&o.id===f0.slice(2);})()));
  const byM={};list.forEach(x=>{const m=(x.f.date||todayK()).slice(0,7);(byM[m]=byM[m]||[]).push(x);});
  Object.keys(byM).sort().reverse().forEach(m=>page.append(lblRow(`${MONL[+m.slice(5)-1]} ${m.slice(0,4)}`),el('div',{class:'list'},byM[m].map(x=>crWinRow(x,{plain:true})))));
  if(!list.length)page.append(crEmpty('trophy','Wins big and small, ready for your next review or résumé.','Log your first win',()=>crWinSheet()));}
const crEmpty=(icon,line,btn,fn)=>el('div',{class:'crempty'},el('span',{class:'crei',html:ic(icon,IC.lg)}),el('p',{},line),fn?btnP(btn,fn):null);

/* ---------- Roles ---------- */
const crRoleF=(o={})=>Object.assign({what:'',co:'',start:'',end:'',par:null,team:'',budget:'',systems:'',stake:'',note:'',pay:[],wrap:{}},o);
function crRoleSheet(rec,{preset=null}={}){const isEdit=!!rec,D=isEdit?Object.assign(crRoleF(),clone(rec.f)):crRoleF(preset||{});
  return crForm({title:isEdit?'Edit role':'New role',word:'role',D,isEdit,label:'Title',ph:'Grant Operations Analyst',
    details:(ctx,box,D,rd)=>{crTextRow(ctx,box,D,'co','Employer',{icon:'brief',ph:'Company or organization',redraw:rd});crDateRow(ctx,box,D,'start','Started',{blank:false,redraw:rd});crDateRow(ctx,box,D,'end','Ended',{blank:true,redraw:rd});
      crPickRow(ctx,box,D,'par','Alongside',crRoles().filter(r=>!rec||r.id!==rec.id).filter(r=>!r.f.par).map(r=>[r.id,`${r.f.what}${r.f.co?' · '+r.f.co:''}`]),{icon:'layers',none:'Main role',redraw:rd});
      crTextRow(ctx,box,D,'team','Team size',{icon:'users',num:true,ph:'8',redraw:rd});crTextRow(ctx,box,D,'budget','Budget or volume',{icon:'coins',ph:'$4M or 1,600 grants',redraw:rd});crTextRow(ctx,box,D,'systems','Systems',{icon:'grid',ph:'Workday, Excel',redraw:rd});crTextRow(ctx,box,D,'stake','Stakeholders',{icon:'users',ph:'Finance, department admins',redraw:rd});},
    extra:(body,D)=>{body.append(fieldNotes('f-cr-rnote','What you owned','Responsibilities, in a line or two',D.note,v=>D.note=v,{rows:2,min:52}));
      body.append(SectionLabel('Pay history'),crPayEditor(D));},
    save:D=>{if(D.end&&D.start&&D.end<D.start){toast('The end date is before the start date.');return false;}let r;if(isEdit){const ended=!rec.f.end&&D.end;rec.f=D;r=rec;put(rec);toast('Saved');if(ended)setTimeout(()=>crWrapSheet(r),350);}else{r=create('entry',{hub:CR,tool:'roles',f:D});toast('Role added',null,'Undo',{open:dest('tool',{hub:CR,tool:'roles'})});}crCalSync();},
    del:isEdit?()=>crDel(rec,'Role'):null});}
function crPayEditor(D){const box=el('div',{class:'crpay'});const draw=()=>{if(!crPrivOK()){box.replaceChildren(el('button',{class:'qempty',type:'button',onclick:()=>crUnlock(()=>draw())},el('span',{class:'pplus',html:ic('lock',IC.xs)}),'Private · tap to show'));return;}
    box.replaceChildren(el('div',{class:'list'},(D.pay||[]).map((p,i)=>Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},crMoney(p.amt)),el('small',{},[crMY(p.date),p.note].filter(Boolean).join(' · '))),el('button',{class:'x',type:'button','aria-label':'Remove',html:ic('x',IC.xs),onclick:()=>{D.pay.splice(i,1);draw();}})))),
      el('button',{class:'qempty addrow',type:'button',onclick:()=>askFields({title:'Pay',addLabel:'Add',isEdit:false,word:'pay',req:false,fields:[F('amt','Base pay a year','number'),F('date','From','date'),F('note','Note (raise, promotion)')],save:P2=>{D.pay=[...(D.pay||[]),{amt:+P2.amt||0,date:P2.date,note:P2.note||''}].sort((a,b)=>(a.date||'').localeCompare(b.date||''));draw();}})},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Add pay'));};draw();return box;}
function crWrapSheet(r){const w=r.f.wrap||{},it=[['wins','Log your last wins','Capture what you finished before you go',()=>crWinSheet(null,{preset:{role:r.id,date:r.f.end||todayK()}})],['people','Save colleagues to People','So you can stay in touch',()=>crPersonSheet(null,{preset:{co:r.f.co,tags:['Peer']}})],['refs','Ask for references','Mark who will speak for you',()=>App.go('tool',{hub:CR,tool:'network'})]];
  let inst;inst=openSheet({title:`Wrapping up · ${r.f.co||r.f.what}`,left:{label:'Close'},build:b=>{const draw=()=>{b.replaceChildren(Caption('A short checklist for leaving well.',{as:'p',style:'padding:0 var(--s1) var(--s3)'}),el('div',{class:'list'},it.map(([key,t,s,go])=>Row({as:'div',style:''},tickBtn(!!w[key],on=>{w[key]=on;r.f.wrap=w;put(r,{silent:true});draw();},t),el('button',{class:'grow',type:'button',style:'text-align:left',onclick:()=>{inst.close();go();}},el('b',{style:'font-weight:var(--fw-medium)'},t),el('small',{},s)),RowEnd('chevron')))));};draw();}});}
function crRoleCard(r){const wins=crRoleWins(r),w=r.f.wrap||{},left=r.f.end&&!r.f.par&&daysBetween(r.f.end,todayK())<=120&&['wins','people','refs'].filter(x=>!w[x]).length;
  const n=Row({as:'div',cls:'crrole'+(r.f.par?' par':''),style:''},el('span',{class:'crri',html:ic(r.f.par?'layers':'steps',IC.md)}),el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>crRoleSheet(r)},el('b',{style:'font-weight:var(--fw-medium)'},r.f.what),el('small',{},[crSpan(r),r.f.par?'alongside':null,wins.length?`${wins.length} win${wins.length===1?'':'s'}`:null].filter(Boolean).join(' · '))),
    left?Button('Wrap up',{variant:'link',size:'sm',onclick:e=>{e.stopPropagation();crWrapSheet(r);}}):null);
  crPeek(n,()=>[el('b',{},r.f.what),el('small',{},[r.f.co,crSpan(r)].filter(Boolean).join(' · ')),r.f.note?el('p',{},r.f.note):null,wins.slice(0,3).map(x=>el('p',{class:'small'},'• '+x.f.what))]);
  return crSwipe(n,{right:{label:'Edit',color:'var(--accent)',run:()=>crRoleSheet(r)},left:{label:'Delete',color:'var(--red)',run:()=>crDel(r,'Role')}});}
function crVRoles(page,hub,t){const R=crRoles();toolHead(page,hub,t,{actions:[moreB('Roles options',e=>Menu([{label:'Paste from LinkedIn',icon:'copy',onclick:()=>crPasteRoles()},{label:'Paste a résumé',icon:'doc',onclick:()=>crPasteResume()},{label:'Set a next role',icon:'flag',onclick:()=>crNextRoleSheet()},{label:'Set your review date',icon:'cal',onclick:()=>crReviewDateSheet()}],{at:e})),plusB('role',()=>crRoleSheet())]});
  if(!R.length){page.append(crEmpty('steps','Your roles become your timeline and your résumé.','Add your current role',()=>crRoleSheet()),el('div',{class:'crlinks'},lnk('Paste from LinkedIn',()=>crPasteRoles()),el('span',{class:'muted'},'·'),lnk('Paste a résumé',()=>crPasteResume())));return;}
  const by=crEmployers(R);by.forEach(g=>{page.append(lblRow(g.co||'Other',g.span),el('div',{class:'list'},g.roles.map(crRoleCard)));});}
/* promotions at one employer stack under one header */
function crEmployers(R){const out=[];R.forEach(r=>{const key=(r.f.co||'').trim().toLowerCase();let g=out.find(x=>x.key===key);if(!g){g={key,co:r.f.co||'',roles:[]};out.push(g);}g.roles.push(r);});
  out.forEach(g=>{const st=g.roles.map(r=>r.f.start).filter(Boolean).sort()[0],en=g.roles.some(r=>!r.f.end)?null:g.roles.map(r=>r.f.end).filter(Boolean).sort().pop();g.span=st&&st>todayK()?`From ${crMY(st)}`:`${st?fromK(st).getFullYear():'?'}–${en?fromK(en).getFullYear():'now'}`;g.roles.sort((a,b)=>(b.f.start||'').localeCompare(a.f.start||''));});return out;}
/* LinkedIn's experience section, pasted: titles and dates by pattern, Claude fills the rest when it's on */
function crParseRoles(text){const L=String(text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),M='(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?\\s+(\\d{4})',re=new RegExp(`${M}\\s*[-–—]\\s*(?:${M}|(Present|Now|Current))`,'i'),out=[];
  const mk=(mo,y)=>{const m=MON.findIndex(x=>x.toLowerCase()===mo.slice(0,3).toLowerCase());return `${y}-${pad2(m+1)}-01`;};
  L.forEach((ln,i)=>{const m=ln.match(re);if(!m)return;const start=mk(m[1],m[2]),end=m[5]?'':mk(m[3],m[4]);let title=L[i-1]||'',co=L[i-2]||'';if(/·/.test(title)){const [a]=title.split('·');title=a.trim();}if(/·/.test(co))co=co.split('·')[0].trim();
    if(out.length&&out[out.length-1]._i===i-1){title=L[i-1];co=out[out.length-1].co;}if(/full-time|part-time|contract|internship|freelance/i.test(title)){title=L[i-2]||title;co=L[i-3]||co;}
    out.push({_i:i,what:title.replace(/\s*·.*$/,''),co:co.replace(/\s*·.*$/,''),start,end});});
  return out.map(({_i,...r})=>r);}
function crPasteRoles(){askFields({title:'Paste from LinkedIn',addLabel:'Find roles',fields:[F('t','Your experience section','area')],D:{t:''},save:async D=>{let L=crParseRoles(D.t);if(typeof crAiRoles==='function'){const ai=await crAiRoles(D.t);if(ai&&ai.length)L=ai;}crConfirmRoles(L);}});}
function crConfirmRoles(L){if(!L.length){toast('No roles found. Each role needs a line like “Oct 2024 – Present”.',null,'OK',{force:true});return;}
  c3Review({title:`Found ${L.length} role${L.length===1?'':'s'}`,intro:'Tick the ones to add. You can edit each one after.',applyLabel:'Add the ones I ticked',items:L.map(r=>({label:`${r.what}${r.co?' · '+r.co:''}`,sub:`${crMY(r.start)} – ${r.end?crMY(r.end):'now'}`,on:!crRoles().some(x=>x.f.what.toLowerCase()===String(r.what).toLowerCase()&&(x.f.co||'').toLowerCase()===String(r.co||'').toLowerCase()),run:()=>{const x=create('entry',{hub:CR,tool:'roles',f:crRoleF({what:c4Str(r.what,120),co:c4Str(r.co||'',120),start:isDk(r.start)?r.start:'',end:isDk(r.end)?r.end:'',note:c4Str(r.note||'',600)})});return()=>remove(x.id,{silent:true,hard:true});}}))});}

/* ---------- Skills & credentials ---------- */
function crSkillSheet(rec){const isEdit=!!rec,D=isEdit?Object.assign({lv:crLv(rec),note:''},clone(rec.f)):{what:'',lv:0,note:''};const lv0=D.lv;
  return crForm({title:isEdit?'Edit skill':'New skill',word:'skill',D,isEdit,label:'Skill',ph:'Workday Grants configuration',
    details:(ctx,box,D,rd)=>{box.append(ctx.row('lv','bolt','Level',null,{expand:false}),el('div',{class:'crlvseg'},seg(CR_LV.map((l,i)=>[i,l]),+D.lv||0,v=>{D.lv=v;rd();})));},
    extra:(body,D)=>{body.append(fieldNotes('f-cr-snote','How you’re building it','Optional',D.note,v=>D.note=v,{rows:1,min:26}));if(isEdit){const p=crProof(rec),e2=crEndorse(rec);if(p.length||e2.length)body.append(SectionLabel('Proof'),el('div',{class:'list'},[...p,...e2].slice(0,8).map(w=>crWinRow(w))));}},
    save:D=>{if(+D.lv!==+lv0||!isEdit)D.lvHist=[...(D.lvHist||[]),{d:todayK(),lv:+D.lv}];delete D.level;delete D.target;if(isEdit){rec.f=D;put(rec);toast('Saved');}else{create('entry',{hub:CR,tool:'skills',f:D});toast('Skill added');}},
    del:isEdit?()=>crDel(rec,'Skill'):null});}
function crCertSheet(rec,{preset=null}={}){const isEdit=!!rec,D=isEdit?Object.assign({state:'Held',log:[],steps:[]},clone(rec.f)):Object.assign({t:'cert',what:'',state:'Held',org:'',renew:'',cneed:'',cgot0:0,log:[],steps:[],exam:'',doc:null,goal:null,note:''},preset||{});const held0=isEdit&&crCertHeld(rec),renew0=isEdit?rec.f.renew:'';
  return crForm({title:isEdit?'Edit credential':'New credential',word:'credential',D,isEdit,label:'Credential',ph:'Certified Research Administrator',
    details:(ctx,box,D,rd)=>{box.append(ctx.row('state','badge','Status',seg([['Held','Held'],['Working toward','Working toward']],D.state==='Studying'?'Working toward':D.state||'Held',v=>{D.state=v;rd();}),{expand:false}));
      crTextRow(ctx,box,D,'org','Issued by',{icon:'shield',ph:'RACC',redraw:rd});
      if(D.state==='Working toward'){crDateRow(ctx,box,D,'exam','Exam target',{redraw:rd});crPickRow(ctx,box,D,'goal','Study plan',crGoals().map(g=>[g.id,g.title]),{icon:'target',none:'No goal yet',redraw:rd});}
      else{crDateRow(ctx,box,D,'renew','Renews by',{redraw:rd});crTextRow(ctx,box,D,'cneed','CE hours needed',{icon:'time',num:true,ph:'80',redraw:rd});}
      const dc=D.doc&&get.id(D.doc);box.append(ctx.row('doc','doc','Certificate',dc?dc.f.what:'Not on file',{tap:()=>crPickDoc(['cert'],id=>{D.doc=id;rd();},{kind:'cert',title:D.what})}));},
    extra:(body,D)=>{if(D.state!=='Working toward'){body.append(SectionLabel('CE hours'),crCeEditor(D));}body.append(SectionLabel(D.state==='Working toward'?'Study steps':'Renewal steps'),stepsEditor(D,{word:'step'}));if(D.state==='Working toward'&&!D.goal)body.append(Button('Make a study plan goal',{variant:'link',size:'sm',onclick:()=>{const g=create('goal',typeof c4GoalRec==='function'?c4GoalRec({title:`Earn ${D.what||'the credential'}`,area:CR,deadline:isDk(D.exam)?D.exam:null,steps:(D.steps||[]).map(s=>({id:uid('s'),t:s.t}))}):{title:`Earn ${D.what}`,area:CR,steps:[],notes:''});D.goal=g.id;toast('Study plan goal made · it shows in Studio');}}));},
    save:D=>{let r;if(isEdit){const renewed=held0&&D.renew&&renew0&&D.renew>renew0,earned=!held0&&crCertHeld({f:D});if(renewed||earned){D.renewals=[...(D.renewals||[]),{d:todayK(),earned}];D.nudged={};}rec.f=D;r=rec;put(rec);toast(renewed?'Renewed. Nice.':earned?'Earned. Nice.':'Saved');}else{r=create('entry',{hub:CR,tool:'skills',f:D});toast('Credential added');}crCalSync();},
    del:isEdit?()=>crDel(rec,'Credential'):null});}
function crCeEditor(D){const box=el('div',{class:'crfiles'});const draw=()=>{const got=(+D.cgot0||0)+(D.log||[]).reduce((n,e)=>n+(+e.n||0),0),need=+D.cneed||0;box.replaceChildren(need?el('div',{class:'crcebar'},el('div',{class:'bl'},el('b',{class:'tnum'},`${got} of ${need} hours`),el('small',{class:'muted'},got>=need?'Enough to renew':`${need-got} to go`)),meter(Math.min(1,got/need))):null,
    el('div',{class:'list'},(D.log||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(e=>Row({as:'div',style:''},el('span',{class:'crri',html:ic('time',IC.sm)}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},e.t),el('small',{},[e.src,crMY(e.date)].filter(Boolean).join(' · '))),el('span',{class:'tnum small'},`${e.n} h`),el('button',{class:'x',type:'button','aria-label':`Remove ${e.t}`,html:ic('x',IC.xs),onclick:()=>{D.log=D.log.filter(x=>x!==e);draw();}})))),
    el('button',{class:'qempty addrow',type:'button',onclick:()=>crCeAdd(D,draw)},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Log CE hours'));};draw();return box;}
function crCeAdd(D,after){askFields({title:'CE hours',addLabel:'Log',isEdit:false,word:'entry',fields:[F('t','What (webinar, course, conference)'),F('src','Source or provider'),F('n','Hours','number'),F('date','Date','date')],save:E=>{D.log=[...(D.log||[]),{id:uid('ce'),t:E.t,src:E.src||'',n:+E.n||0,date:E.date||todayK()}];after&&after();}});}
function crCourseSheet(rec){return lnCourseSheet(rec&&rec.hub==='Learning'?rec:null,{preset:{work:true}});}
function crSkillRow(s){const lv=crLv(s),p=crProof(s),e2=crEndorse(s);
  const n=Row({as:'div',cls:'crskill',style:''},el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>crSkillSheet(s)},el('b',{style:'font-weight:var(--fw-medium)'},s.f.what),el('small',{},[p.length?`${p.length} win${p.length===1?'':'s'}`:'No wins linked yet',e2.length?`${e2.length} endorsement${e2.length===1?'':'s'}`:null].filter(Boolean).join(' · '))),
    el('span',{class:'crlv l'+lv},CR_LV[lv]));
  crPeek(n,()=>[el('b',{},s.f.what),el('small',{},CR_LV[lv]),p.slice(0,3).map(w=>el('p',{class:'small'},'• '+w.f.what)),e2.slice(0,1).map(w=>el('p',{class:'small'},`“${w.f.what}”`))]);
  return crSwipe(n,{right:{label:'Edit',color:'var(--accent)',run:()=>crSkillSheet(s)},left:{label:'Delete',color:'var(--red)',run:()=>crDel(s,'Skill')}});}
function crCertRow(c){const held=crCertHeld(c),got=crCe(c),need=+c.f.cneed||0,dl=c.f.renew?daysBetween(todayK(),c.f.renew):null;
  return crPeek(Row({as:'div',cls:'crcert',style:''},el('span',{class:'crri',html:ic('badge',IC.md)}),el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>crCertSheet(c)},el('b',{style:'font-weight:var(--fw-medium)'},c.f.what),
      el('small',{},held?[c.f.renew?(dl<0?`Lapsed ${crFull(c.f.renew)}`:`Renews by ${crFull(c.f.renew)}`):'No renewal date',need?`${got} of ${need} CE hours`:null,c.f.doc?'Certificate on file':null].filter(Boolean).join(' · '):[c.f.exam?`Exam ${crFull(c.f.exam)}`:'Working toward',(c.f.steps||[]).length?`${(c.f.steps||[]).filter(x=>x.d).length} of ${c.f.steps.length} steps`:null].filter(Boolean).join(' · ')),need&&held?meter(Math.min(1,got/need)):null),
    held&&dl!=null&&dl<=183?pill(dl<0?'Lapsed':dl<=31?`${dl} days`:`${Math.round(dl/30.4)} mo`,dl<=92?'warn':'soft'):null),()=>[el('b',{},c.f.what),el('small',{},[c.f.org,held?'Held':'Working toward'].filter(Boolean).join(' · ')),(c.f.steps||[]).filter(x=>!x.d).slice(0,3).map(x=>el('p',{class:'small'},'○ '+x.t))]);}
function crVSkills(page,hub,t){const S=crSkills(),C=crCerts(),held=C.filter(crCertHeld),want=C.filter(c=>!crCertHeld(c)),co=crCourses();
  toolHead(page,hub,t,{actions:[plusB('skill',e=>Menu([{label:'Skill',icon:'bolt',onclick:()=>crSkillSheet()},{label:'Credential',icon:'badge',onclick:()=>crCertSheet()},{label:'Credential to work toward',icon:'target',onclick:()=>crCertSheet(null,{preset:{state:'Working toward'}})},{label:'Course or training',icon:'books',onclick:()=>crCourseSheet()}],{at:e}))]});
  if(!S.length&&!C.length&&!co.length){page.append(crEmpty('bolt','Work skills with proof, and the credentials you keep current.','Add a skill',()=>crSkillSheet()));return;}
  if(S.length)page.append(lblRow('Skills',lnk('Add',()=>crSkillSheet(),'plus')),el('div',{class:'list'},S.map(crSkillRow)));
  page.append(lblRow('Credentials',lnk('Add',()=>crCertSheet(),'plus')),held.length?el('div',{class:'list'},held.map(crCertRow)):el('div',{class:'list'},el('button',{class:'qempty',onclick:()=>crCertSheet()},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Add a credential you hold')));
  if(want.length)page.append(lblRow('Working toward'),el('div',{class:'list'},want.map(crCertRow)));
  page.append(lblRow('Courses and trainings',lnk('Add',()=>crCourseSheet(),'plus')),co.length?el('div',{class:'list'},co.map(c=>rowX({t:c.f.what,s:[c.f.org,lnCHours(c)?`${lnCHours(c)} h`:null,lnCDone(c)?crMY(c.f.finOn):'In progress',c.f.cert||(c.f.files||[]).length?'certificate on file':null].filter(Boolean).join(' · '),on:()=>crCourseSheet(c)}))):el('div',{class:'list'},el('button',{class:'qempty',onclick:()=>crCourseSheet()},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Add a course you finished')));}

/* ---------- Job search ---------- */
const crJobF=(o={})=>Object.assign({what:'',co:'',status:'Saved',url:'',note:'',date:todayK(),appliedOn:'',stageAt:todayK(),fu:'',next:'',posting:'',resume:null,letters:[],payR:'',offer:{},rounds:[],prep:[],fuTask:null},o);
const crStage=x=>typeof jobStage==='function'?jobStage(x):(x.f.status||'Saved');
function crJobMove(x,st){const p=x.f.status,pa=x.f.stageAt;x.f.status=st;x.f.stageAt=todayK();if(st==='Applied'&&!x.f.appliedOn)x.f.appliedOn=todayK();put(x);App.refresh();toast(`${x.f.co||x.f.what} · ${st}`,()=>{x.f.status=p;x.f.stageAt=pa;put(x);App.refresh();},'Undo',{force:true});if(st==='Offer'){try{rwCheck&&rwCheck();}catch(e){}}}
function crJobSheet(rec,{tab='details',preset=null}={}){const isEdit=!!rec,D=isEdit?Object.assign(crJobF(),clone(rec.f)):crJobF(preset||{});let cur=tab,inst,host;
  const draw=()=>{if(!host)return;host.replaceChildren();const ctx=formCtx(()=>draw());
    if(cur==='details'){const box=el('div',{class:'group'});
      box.append(ctx.row('status','list','Stage',null,{expand:false}),el('div',{class:'crlvseg'},seg([...CR_STAGES,'Closed'].map(s=>[s,s]),D.status==='Interested'?'Saved':D.status,v=>{D.status=v;D.stageAt=todayK();if(v==='Applied'&&!D.appliedOn)D.appliedOn=todayK();draw();})));
      crTextRow(ctx,box,D,'url','Link',{icon:'link',ph:'https://',redraw:draw});crDateRow(ctx,box,D,'appliedOn','Applied',{redraw:draw});crTextRow(ctx,box,D,'next','Next step',{icon:'arrow',ph:'Recruiter call Thursday',redraw:draw});crTextRow(ctx,box,D,'fu','Follow up after (days)',{icon:'bell',num:true,ph:String(crS().fuDays||7),redraw:draw});
      const rs=D.resume&&get.id(D.resume);box.append(ctx.row('resume','doc','Résumé sent',rs?(rs.f.label||rs.f.what):'None',{tap:()=>crPickDoc(['resume'],id=>{D.resume=id;draw();})}));
      const ls=(D.letters||[]).map(crName).filter(Boolean);box.append(ctx.row('letters','mail','Letters sent',ls.length?ls.join(', '):'None',{tap:()=>crPickDocs(['letter'],D.letters||[],ids=>{D.letters=ids;draw();})}));
      host.append(box,fieldNotes('f-cr-jnote','Notes','Anything to remember',D.note,v=>D.note=v,{rows:1,min:26}));
      host.append(SectionLabel('Pay research'),crPrivOK()?fieldNotes('f-cr-payr','Private notes','Posted range, what you learned, your target',D.payR,v=>D.payR=v,{rows:2,min:52}):el('button',{class:'qempty',type:'button',onclick:()=>crUnlock(()=>draw())},el('span',{class:'pplus',html:ic('lock',IC.xs)}),'Private · tap to show'));
      if(D.status==='Offer'||D.offer&&Object.keys(D.offer).length){const o=D.offer=D.offer||{};host.append(SectionLabel('Offer'),crPrivOK()?el('div',{class:'group crofferg'},...[['base','Base pay','number'],['bonus','Bonus','number'],['title','Title','text'],['remote','Remote days a week','number'],['travel','Travel %','number'],['growth','Growth','text']].map(([kk,l,ty])=>el('label',{class:'field'},el('span',{class:'eyebrow'},l),el('input',{value:o[kk]??'',inputmode:ty==='number'?'decimal':null,oninput:e=>{o[kk]=ty==='number'?numIn(e.target.value):e.target.value;}}))),Switch({on:!!o.accepted,label:'Accepted',onChange:v=>{o.accepted=v;}})):el('button',{class:'qempty',type:'button',onclick:()=>crUnlock(()=>draw())},el('span',{class:'pplus',html:ic('lock',IC.xs)}),'Private · tap to show'));}}
    if(cur==='posting'){host.append(Caption('Save the posting now. It’s often gone by the time you interview.',{as:'p',style:'padding:0 var(--s1) var(--s2)'}),fieldNotes('f-cr-post','Job posting','Paste the whole posting',D.posting,v=>D.posting=v,{rows:8,min:200}));if(typeof crAiPostingTools==='function')crAiPostingTools(host,D,rec);}
    if(cur==='prep'){host.append(SectionLabel('Prep checklist'),stepsEditor({get steps(){return D.prep;},set steps(v){D.prep=v;}},{word:'step'}));
      host.append(lblRow('Interviews',lnk('Add',()=>crRoundSheet(D,null,draw),'plus')),(D.rounds||[]).length?el('div',{class:'list'},(D.rounds||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map((r0,i)=>rowX({t:`Round ${i+1} · ${r0.date?crFull(r0.date):'No date'}`,s:[r0.who,r0.felt,(r0.qs||'').split('\n')[0]].filter(Boolean).join(' · '),on:()=>crRoundSheet(D,r0,draw),r:r0.thanked?pill('Thanked','soft'):null}))):el('div',{class:'list'},el('button',{class:'qempty',onclick:()=>crRoundSheet(D,null,draw)},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Log an interview')));
      if(typeof crAiPrepTools==='function')crAiPrepTools(host,D,rec);}
    if(cur==='stories'){const W=crWinsOnly().filter(w=>w.f.res||w.f.act||crImpact(w)).slice(0,12),St=crStories();host.append(Caption('Your strongest wins, told as stories. Tap one to see it in full.',{as:'p',style:'padding:0 var(--s1) var(--s2)'}),W.length||St.length?el('div',{class:'list'},[...W.map(w=>rowX({t:w.f.what,s:crImpact(w)||crMY(w.f.date),on:()=>c4TextSheet(w.f.what,crStoryText(w),{copy:true})})),...St.map(s=>rowX({t:s.f.what,s:[s.f.kind,s.f.co].filter(Boolean).join(' · '),on:()=>entrySheet(CR,toolOf(CR,'jobs'),s)}))]):emptySm('No stories yet','Add Situation, Action and Result to a win and it shows here.'));
      host.append(Button('Add a story or question',{variant:'link',size:'sm',onclick:()=>entrySheet(CR,toolOf(CR,'jobs'),null,{type:'story'})}));}};
  inst=formSheet({title:isEdit?(D.co||'Application'):'New application',addLabel:isEdit?'Save':'Add',D,word:'application',isEdit,canAdd:()=>!!(String(D.what||'').trim()||String(D.co||'').trim()),commit:()=>{let r;if(isEdit){const was=crStage(rec);rec.f=D;r=rec;put(rec);toast('Saved');if(was!=='Offer'&&D.status==='Offer'){try{rwCheck&&rwCheck();}catch(e){}}}else{r=create('entry',{hub:CR,tool:'jobs',f:D});const c=cfg(CR,'jobs');if(!c.f.on){c.f.on=true;put(c);}toast('Application added',null,'Undo',{open:dest('tool',{hub:CR,tool:'jobs'})});}crCalSync();},
    build:(body,update,i)=>{body.classList.add('esheet','crform','crjob');const T=fieldTitle('f-cr-jwhat','Role','Grants lead',D.what,v=>{D.what=v;update();},()=>{});body.append(T.wrap,Field({label:'Company',control:el('input',{id:'f-cr-jco',value:D.co||'',placeholder:'Company',autocomplete:'off',oninput:e=>{D.co=e.target.value;update();}})}));
      const tabs=el('div',{class:'crtabs'}),TB=[['details','Details'],['posting','Posting'],['prep','Prep'],['stories','Stories']],drawTabs=()=>tabs.replaceChildren(seg(TB,cur,v=>{cur=v;drawTabs();draw();}));drawTabs();
      host=el('div',{class:'crtabhost'});body.append(tabs,host);draw();
      if(isEdit)body.append(el('button',{class:'delete',type:'button',onclick:()=>{i.close();crDel(rec,'Application');}},'Delete application'));}});
  return inst;}
function crRoundSheet(D,r0,after){const isEdit=!!r0,R=isEdit?clone(r0):{id:uid('rd'),date:todayK(),time:'',who:'',qs:'',felt:'Good',note:'',thanked:false};
  askFields({title:isEdit?'Interview':'Log an interview',addLabel:isEdit?'Save':'Add',isEdit,word:'interview',req:false,D:R,fields:[F('date','Date','date'),F('time','Time','time',{blank:true}),F('who','Who you met'),F('qs','Questions they asked','area'),F('felt','How it felt','select',{opts:['Good','OK','Rough']}),F('note','Notes','area')],
    save:X=>{D.rounds=D.rounds||[];if(isEdit){Object.assign(r0,X);}else D.rounds.push(X);after&&after();}});}
const crStoryText=w=>[w.f.sit?`Situation: ${w.f.sit}`:null,w.f.act?`Action: ${w.f.act}`:null,w.f.res?`Result: ${w.f.res}`:(crImpact(w)?`Result: ${crImpact(w)}`:null)].filter(Boolean).join('\n\n')||w.f.what;
function crJobCard(x){const st=crStage(x),dd=daysBetween(x.f.stageAt||x.f.date||todayK(),todayK()),fu=crFollowDue(x);
  const n=el('div',{class:'crjc','data-id':x.id,draggable:'false'},el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0;display:block;width:100%',onclick:()=>crJobSheet(x)},el('b',{},x.f.co||x.f.what),el('small',{},[x.f.co?x.f.what:null,dd?`${dd}d`:'Today'].filter(Boolean).join(' · '))),fu?el('span',{class:'pill warn crfu'},'Follow up'):null);
  crPeek(n,()=>[el('b',{},`${x.f.what}${x.f.co?' · '+x.f.co:''}`),el('small',{},`${st} · ${dd} day${dd===1?'':'s'} in stage`),x.f.next?el('p',{class:'small'},x.f.next):null,(x.f.rounds||[]).length?el('p',{class:'small'},`${x.f.rounds.length} interview${x.f.rounds.length===1?'':'s'} logged`):null]);
  crBoardDrag(n,x);return n;}
/* drag a card onto another column to move it */
function crBoardDrag(n,x){let sx=0,sy=0,dragging=false,ghost=null,t=null;
  n.addEventListener('pointerdown',e=>{if(e.button>0)return;sx=e.clientX;sy=e.clientY;clearTimeout(t);t=setTimeout(()=>{dragging=true;n.classList.add('dragging');ghost=n.cloneNode(true);ghost.classList.add('crghost');ghost.style.width=n.offsetWidth+'px';document.body.append(ghost);mv(e);try{n.setPointerCapture(e.pointerId);}catch(err){}},380);});
  const mv=e=>{if(!dragging||!ghost)return;ghost.style.left=(e.clientX-ghost.offsetWidth/2)+'px';ghost.style.top=(e.clientY-20)+'px';document.querySelectorAll('.crcol').forEach(c=>{const r=c.getBoundingClientRect();c.classList.toggle('over',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);});};
  n.addEventListener('pointermove',e=>{if(!dragging){if(Math.hypot(e.clientX-sx,e.clientY-sy)>8)clearTimeout(t);return;}e.preventDefault();mv(e);});
  const up=e=>{clearTimeout(t);if(!dragging)return;dragging=false;n.classList.remove('dragging');const over=document.querySelector('.crcol.over');document.querySelectorAll('.crcol').forEach(c=>c.classList.remove('over'));if(ghost){ghost.remove();ghost=null;}if(over&&over.dataset.st&&over.dataset.st!==crStage(x))crJobMove(x,over.dataset.st);};
  n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up);n.addEventListener('click',e=>{if(n.classList.contains('dragging')){e.stopPropagation();e.preventDefault();}},true);}
const crFollowDue=x=>{if(crStage(x)!=='Applied'||!x.f.appliedOn)return false;const d=+x.f.fu||+crS().fuDays||7;return daysBetween(x.f.appliedOn,todayK())>=d&&!(x.f.fuTask&&get.id(x.f.fuTask))&&!x.f.fuDone;};
function crFollowTask(x){const t=newTask(`Follow up · ${x.f.co||x.f.what}`,{area:CR,date:todayK(),notes:`Applied ${crFull(x.f.appliedOn)}${x.f.url?'\n'+x.f.url:''}`});x.f.fuTask=t.id;put(x);App.refresh();toast('Follow-up task added for today',()=>{remove(t.id,{hard:true,silent:true});x.f.fuTask=null;put(x);App.refresh();});}
function crVJobs(page,hub,t){const c=cfg(hub,'jobs'),all=crJobs(),live=all.filter(x=>crStage(x)!=='Closed'),closed=all.filter(x=>crStage(x)==='Closed');
  toolHead(page,hub,t,{sub:'Private to you.',actions:[moreB('Job search options',e=>Menu([c.f.on?{label:'Turn off search mode',icon:'x',onclick:()=>{c.f.on=false;put(c);App.refresh();toast('Search mode is off. Your history stays.');}}:{label:'Turn on search mode',icon:'arrow',onclick:()=>{c.f.on=true;put(c);App.refresh();}},{label:'Compare offers',icon:'chart',onclick:()=>crOfferCompare()},{label:'Interview stories',icon:'mic',onclick:()=>crStoriesSheet()},{label:'Application packet',icon:'doc',onclick:()=>crPacketSheet()},{label:'Weekly goal',icon:'target',onclick:()=>askFields({title:'Weekly goal',fields:[F('goal','Applications a week','number')],D:{goal:+c.f.goal||3},save:D=>{c.f.goal=+D.goal||3;put(c);}})}].filter(Boolean),{at:e})),plusB('application',()=>crJobSheet())]});
  if(!c.f.on&&!live.length){page.append(Card({cls:'croff'},el('span',{class:'crei',html:ic('brief',IC.lg)}),el('h2',{class:'upn'},'Search mode is off'),el('p',{class:'sub small'},closed.length?`${closed.length} past application${closed.length===1?'':'s'} kept.`:'Turn it on when you start looking. It stays out of the way until then.'),btns(btnP('Turn on search mode',()=>{c.f.on=true;put(c);App.refresh();},{style:'flex:1'}))));if(closed.length)page.append(SectionLabel('History'),rows(closed.slice(0,20),x=>rowX({t:x.f.what,s:[x.f.co,crMY(x.f.date)].filter(Boolean).join(' · '),on:()=>crJobSheet(x)})));return;}
  {const goal=+c.f.goal||3,[a,b]=weekRange(todayK()),ap=all.filter(x=>x.f.appliedOn&&x.f.appliedOn>=a&&x.f.appliedOn<=b).length;page.append(Card({cls:'crgoal'},el('div',{class:'bl'},el('b',{class:'tnum'},`${ap} of ${goal}`),el('small',{class:'muted'},'applications this week')),meter(Math.min(1,ap/goal)),crReadyMini()));}
  page.append(el('div',{class:'crboard',role:'group','aria-label':'Pipeline'},CR_STAGES.map(st=>{const L=live.filter(x=>crStage(x)===st);return el('section',{class:'crcol','data-st':st,'aria-label':st},el('div',{class:'crcolh'},el('b',{},st),el('small',{class:'tnum'},String(L.length))),...L.map(crJobCard),st==='Saved'?el('button',{class:'crcadd',type:'button',onclick:()=>crJobSheet()},el('span',{html:ic('plus',IC.xs)}),'Add'):null);})));
  const fus=live.filter(crFollowDue);if(fus.length)page.append(lblRow('Follow up'),el('div',{class:'list'},fus.map(x=>Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},`${x.f.co||x.f.what}`),el('small',{},`Applied ${daysBetween(x.f.appliedOn,todayK())} days ago · no reply`)),Button('Add follow-up task',{variant:'secondary',size:'sm',onclick:()=>crFollowTask(x)}),Button('Dismiss',{variant:'link',size:'sm',onclick:()=>{x.f.fuDone=true;put(x);App.refresh();}})))));
  const offers=live.filter(x=>crStage(x)==='Offer');if(offers.length>=2)page.append(Button(`Compare ${offers.length} offers`,{variant:'secondary',full:true,onclick:()=>crOfferCompare()}));
  if(closed.length)page.append(SectionLabel(`Closed · ${closed.length}`),rows(closed.slice(0,5),x=>rowX({t:x.f.what,s:[x.f.co,crMY(x.f.date)].filter(Boolean).join(' · '),on:()=>crJobSheet(x)})));}
function crOfferCompare(){const O=crJobs().filter(x=>crStage(x)==='Offer'||(x.f.offer&&x.f.offer.base));if(O.length<2){toast('Add offer details to two applications to compare them.',null,'OK',{force:true});return;}if(!crPrivOK()){crUnlock(()=>crOfferCompare());return;}
  const L=O.slice(0,3),rowsD=[['Base','base',v=>crMoney(v),'max'],['Bonus','bonus',v=>crMoney(v),'max'],['Title','title',v=>v||'—',null],['Remote','remote',v=>v===''||v==null?'—':`${v} days`,'max'],['Travel','travel',v=>v===''||v==null?'—':`${v}%`,'min'],['Growth','growth',v=>v||'—',null]];
  openSheet({title:'Compare offers',left:{label:'Close'},build:b=>{const tb=el('table',{class:'crcmp'},el('thead',{},el('tr',{},el('th',{}),...L.map(x=>el('th',{},x.f.co||x.f.what)))),el('tbody',{},...rowsD.map(([lab,kk,fmt,best])=>{const vals=L.map(x=>(x.f.offer||{})[kk]),nums=vals.map(v=>+v).filter(v=>isFinite(v)&&v!==0),bv=best&&nums.length>1?(best==='max'?Math.max(...nums):Math.min(...nums)):null;return el('tr',{},el('th',{scope:'row'},lab),...vals.map(v=>el('td',{class:bv!=null&&+v===bv?'best':null},fmt(v),bv!=null&&+v===bv?el('span',{class:'crstar','aria-label':'better'},' ★'):null)));})));b.append(el('div',{class:'scroll'},tb),Caption('★ marks the better value on each line.',{as:'p',style:'margin-top:var(--s2)'}));}});}

/* ---------- People ---------- */
const crPersonF=(o={})=>Object.assign({v391:1,what:'',co:'',title:'',tags:[],phone:'',email:'',url:'',every:60,last:'',notes:[],ref:'Not asked',refAt:''},o);
function crPersonSheet(rec,{preset=null}={}){const isEdit=!!rec,D=isEdit?Object.assign(crPersonF(),clone(rec.f)):crPersonF(preset||{});
  return crForm({title:isEdit?'Edit person':'New person',word:'person',D,isEdit,label:'Name',ph:'Dana Reyes',
    details:(ctx,box,D,rd)=>{crTextRow(ctx,box,D,'title','Role',{icon:'brief',ph:'Director of Research Admin',redraw:rd});crTextRow(ctx,box,D,'co','Employer',{icon:'brief',redraw:rd});
      box.append(ctx.row('tags','users','Relationship',(D.tags||[]).join(', ')||'None'),ctx.panel('tags','crskp',crChipsPick(()=>CR_TAGS.map(x=>[x,x]),()=>D.tags||[],v=>{D.tags=(D.tags||[]).includes(v)?D.tags.filter(x=>x!==v):[...(D.tags||[]),v];})));
      if((D.tags||[]).includes('Reference')||D.ref!=='Not asked')box.append(ctx.row('ref','check','Reference',seg(CR_REF.map(x=>[x,x]),D.ref||'Not asked',v=>{D.ref=v;D.refAt=todayK();rd();}),{expand:false}));
      D.every=+D.every||'';crPickRow(ctx,box,D,'every','Check in',[...RHYTHMS.map(([v])=>[v,everyWord(v)]),...(D.every&&!RHYTHMS.some(x=>x[0]===D.every)?[[D.every,everyWord(D.every)]]:[])],{icon:'rep',none:'Never',redraw:rd});crDateRow(ctx,box,D,'last','Last in touch',{icon:'time',redraw:rd});
      crTextRow(ctx,box,D,'email','Email',{icon:'mail',redraw:rd});crTextRow(ctx,box,D,'phone','Phone',{icon:'bell',redraw:rd});crTextRow(ctx,box,D,'url','LinkedIn',{icon:'link',redraw:rd});},
    extra:(body,D)=>{const nb=el('div');const drawN=()=>{nb.replaceChildren(lblRow('Conversations',lnk('Add',()=>crNoteAdd(D,drawN),'plus')),(D.notes||[]).length?el('div',{class:'list'},(D.notes||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(n=>Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},n.t),el('small',{},crFull(n.date))),el('button',{class:'x',type:'button','aria-label':'Remove note',html:ic('x',IC.xs),onclick:()=>{D.notes=D.notes.filter(x=>x!==n);drawN();}})))):null);};drawN();body.append(nb);
      if(isEdit){const L=crDocs().filter(d=>d.f.writer===rec.id||d.f.about===rec.id);if(L.length)body.append(SectionLabel('Letters'),el('div',{class:'list'},L.map(x=>crDocRow(x))));body.append(Button('Write them a letter',{variant:'link',size:'sm',onclick:()=>crDocSheet(null,{preset:{kind:'wrote',about:rec.id,what:`Letter for ${D.what}`}})}));}},
    save:D=>{if(isEdit){rec.f=D;put(rec);toast('Saved');}else{create('entry',{hub:CR,tool:'network',f:D});toast('Added to People',null,'Undo',{open:dest('tool',{hub:CR,tool:'network'})});}},
    del:isEdit?()=>crDel(rec,'Person'):null});}
function crNoteAdd(D,after){askFields({title:'Conversation',addLabel:'Add',isEdit:false,word:'note',fields:[F('t','What you talked about','area'),F('date','When','date')],save:N=>{D.notes=[...(D.notes||[]),{id:uid('n'),date:N.date||todayK(),t:N.t}];if(!D.last||N.date>D.last)D.last=N.date||todayK();after&&after();}});}
function crTalked(x,{note=true}={}){const c=clone(x.f);x.f.last=todayK();put(x);App.refresh();toast(`In touch with ${x.f.what}`,()=>{x.f=c;put(x);App.refresh();},note?'Add note':'Undo',note?{force:true}:{force:true});
  if(note){const t=$('#toast');const b=t&&t.querySelector('button');if(b){b.onclick=e=>{e.stopPropagation();t.classList.remove('on');x.f=c;x.f.last=todayK();crNoteAdd(x.f,()=>{put(x);App.refresh();});};}}}
function crPersonRow(x,refMode=false){const due=crPersonDue(x),sub=[(x.f.tags||[]).join(', ')||null,x.f.title&&x.f.co?`${x.f.title}, ${x.f.co}`:(x.f.co||x.f.title||null),x.f.last?`in touch ${crAgo(x.f.last).toLowerCase()}`:'not in touch yet'].filter(Boolean).join(' · ');
  const n=Row({as:'div',cls:'crperson',style:''},typeof avatar==='function'?avatar(x.f.what,36):null,el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>crPersonSheet(x)},el('b',{style:'font-weight:var(--fw-medium)'},x.f.what),el('small',{},sub)),
    refMode?pill(x.f.ref||'Not asked',x.f.ref==='Ready'?'soft':x.f.ref==='Asked'?'warn':'neu'):IconButton(`Talked with ${x.f.what} today`,{cls:'crtalk'+(due&&due.over?' due':''),html:ic('check',IC.sm),onclick:e=>{e.stopPropagation();crTalked(x);}}));
  crPeek(n,()=>{const nt=(x.f.notes||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];return[el('b',{},x.f.what),el('small',{},[x.f.title,x.f.co].filter(Boolean).join(', ')),nt?el('p',{class:'small'},`${crFull(nt.date)}: ${nt.t}`):null];});
  return crSwipe(n,{right:{label:'Talked today',color:'var(--accent)',run:()=>crTalked(x)},left:{label:'Edit',color:'var(--ink-2)',run:()=>crPersonSheet(x)}});}
function crPeopleMatch(x,q){q=q.toLowerCase();return [x.f.what,x.f.co,x.f.title,(x.f.tags||[]).join(' '),(x.f.notes||[]).map(n=>n.t).join(' ')].join(' ').toLowerCase().includes(q);}
function crVPeople(page,hub,t){const all=crPeople(),tg=sVal('crPT','all');
  toolHead(page,hub,t,{actions:[plusB('person',()=>crPersonSheet())]});
  if(!all.length){page.append(crEmpty('users','Mentors, references and the people who help your career.','Add a person',()=>crPersonSheet()));return;}
  const host=el('div',{class:'crphost'});
  page.append(SearchField({id:'cr-pq',placeholder:'Who can help with…',label:'Search people',value:sVal('crPQ',''),cls:'searchbox',onInput:v=>{App.state.t_crPQ=v;draw();}}));
  page.append(chipsH([['all','All'],...CR_TAGS.filter(x=>all.some(p=>(p.f.tags||[]).includes(x))).map(x=>[x,x])],tg,v=>sSet('crPT',v)),host);
  const draw=()=>{const q=sVal('crPQ','').trim(),L=all.filter(x=>(tg==='all'||(x.f.tags||[]).includes(tg))&&(!q||crPeopleMatch(x,q)));host.replaceChildren();
    if(q){host.append(L.length?el('div',{class:'list'},L.map(x=>crPersonRow(x))):emptySm('No one matches',`Nothing about “${q}” in names, roles, tags or notes.`));return;}
    const over=L.filter(x=>{const d=crPersonDue(x);return d&&d.over;}),refs=L.filter(x=>(x.f.tags||[]).includes('Reference'));
    const shown=new Set();if(over.length&&tg==='all'){host.append(lblRow('Catch up'),el('div',{class:'list'},over.map(x=>{shown.add(x.id);return crPersonRow(x);})));}
    if(tg==='Reference'||(refs.length&&tg==='all')){const R2=tg==='all'?refs.filter(x=>!shown.has(x.id)):refs;if(R2.length)host.append(lblRow('References',`${refs.filter(x=>x.f.ref==='Ready').length} ready`),el('div',{class:'list'},R2.map(x=>{shown.add(x.id);return crPersonRow(x,true);})));}
    const rest=L.filter(x=>!shown.has(x.id));if(rest.length)host.append(lblRow(shown.size?'Everyone else':tg==='all'?'Everyone':tg),el('div',{class:'list'},rest.map(x=>crPersonRow(x))));
    try{if(typeof crPeopleAi==='function')crPeopleAi(host);}catch(e){}};
  draw();}

/* ---------- Documents ---------- */
const crDocF=(o={})=>Object.assign({what:'',kind:'resume',date:todayK(),files:[],cur:false,label:'',app:null,writer:null,about:null,forWhat:'',wTitle:'',role:null,rating:'',take:'',priv:false,text:'',cred:null,url:''},o);
function crDocSheet(rec,{preset=null,file=null,after=null}={}){const isEdit=!!rec,D=isEdit?Object.assign(crDocF(),clone(rec.f)):crDocF(preset||{});if(file)D.files=[file];if(!isEdit&&(D.kind==='offer'||D.kind==='contract'))D.priv=true;
  if(isEdit&&crPrivate(rec)&&!crPrivOK()){crUnlock(()=>crDocSheet(rec,{preset,file,after}));return;}
  return crForm({title:isEdit?'Edit document':'New document',word:'document',D,isEdit,label:'Name',ph:'Résumé · grants specialist',
    details:(ctx,box,D,rd)=>{crPickRow(ctx,box,D,'kind','Kind',CR_DOCK.map(x=>[x[0],x[1]]),{icon:'folder',none:'Other',redraw:()=>{if(D.kind==='offer'||D.kind==='contract')D.priv=true;rd();}});
      crDateRow(ctx,box,D,'date','Date',{blank:false,redraw:rd});
      if(D.kind==='resume'){crTextRow(ctx,box,D,'label','Version label',{icon:'edit',ph:'Process improvement focus',redraw:rd});box.append(ctx.row('cur','star','Current résumé',null,{expand:false,trailing:ctx.sw(!!D.cur,'Current résumé',v=>{D.cur=v;})}));crPickRow(ctx,box,D,'app','Made for',crJobs().map(j=>[j.id,`${j.f.co||''} · ${j.f.what}`]),{icon:'brief',none:'General',redraw:rd});}
      if(D.kind==='letter'){crPickRow(ctx,box,D,'writer','Written by',crPeople().map(p=>[p.id,p.f.what]),{icon:'users',none:'Choose a person',redraw:rd});crTextRow(ctx,box,D,'wTitle','Their title then',{icon:'brief',ph:'CFO, HRI',redraw:rd});crTextRow(ctx,box,D,'forWhat','Written for',{icon:'target',ph:'Manager, post-award',redraw:rd});}
      if(D.kind==='wrote')crPickRow(ctx,box,D,'about','For',crPeople().map(p=>[p.id,p.f.what]),{icon:'users',none:'Choose a person',redraw:rd});
      if(D.kind==='review'){crPickRow(ctx,box,D,'role','Role',crRoles().map(r=>[r.id,r.f.what]),{icon:'steps',none:'Not linked',redraw:rd});crTextRow(ctx,box,D,'rating','Rating',{icon:'star',ph:'Exceeds',redraw:rd});}
      if(D.kind==='offer'||D.kind==='contract'){crPickRow(ctx,box,D,'app','Application',crJobs().map(j=>[j.id,`${j.f.co||''} · ${j.f.what}`]),{icon:'brief',none:'Not linked',redraw:rd});crPickRow(ctx,box,D,'role','Role',crRoles().map(r=>[r.id,r.f.what]),{icon:'steps',none:'Not linked',redraw:rd});}
      if(D.kind==='cert')crPickRow(ctx,box,D,'cred','Credential',crCerts().map(c=>[c.id,c.f.what]),{icon:'badge',none:'Not linked',redraw:rd});
      crTextRow(ctx,box,D,'url','Link',{icon:'link',ph:'Google Drive link',redraw:rd});
      box.append(ctx.row('priv','lock','Private',null,{expand:false,trailing:ctx.sw(!!D.priv,'Private',v=>{D.priv=v;})}));},
    extra:(body,D)=>{body.append(SectionLabel('File'),crFilesEditor(D,{word:'file',onChange:()=>{const f=(D.files||[])[0];if(f&&!D.what)D.what=(f.name||'').replace(/\.[a-z0-9]+$/i,'');if(f&&crIsPdf(f)&&!D.text)crBlobOf(f).then(b=>b&&crPdfText(b)).then(t=>{if(t)D.text=t;});}}));
      if(D.kind==='review')body.append(fieldNotes('f-cr-take','Takeaways','One line each',D.take,v=>D.take=v,{rows:2,min:52}));
      if(typeof crAiDocTools==='function')crAiDocTools(body,D);},
    save:async D=>{let r;if(D.cur&&D.kind==='resume')crDocs().filter(x=>x.f.kind==='resume'&&x.f.cur&&(!rec||x.id!==rec.id)).forEach(x=>{x.f.cur=false;put(x,{silent:true});});
      if(isEdit){rec.f=D;r=rec;put(rec);toast('Saved');}else{r=create('entry',{hub:CR,tool:'cdocs',f:D});toast('Saved to Documents',null,'Undo',{open:dest('tool',{hub:CR,tool:'cdocs'})});if(D.kind==='cert'&&D.cred){const c=get.id(D.cred);if(c&&!c.f.doc){c.f.doc=r.id;put(c,{silent:true});}}}
      if(!D.text&&(D.files||[])[0]&&crIsPdf(D.files[0])){const b=await crBlobOf(D.files[0]);const t=b?await crPdfText(b):'';if(t){r.f.text=t;put(r,{silent:true});}}
      try{if(typeof crAiAfterDoc==='function')crAiAfterDoc(r,isEdit);}catch(e){}try{rwCheck&&rwCheck();}catch(e){}after&&after(r);},
    del:isEdit?()=>crDel(rec,'Document'):null});}
const crDocAge=x=>x.f.kind==='letter'&&x.f.date&&daysBetween(x.f.date,todayK())>730;
function crDocRow(x,compact=false,{grp=false}={}){const kk=crDocKind(x.f.kind),f=(x.f.files||[])[0],priv=crPrivate(x),w=x.f.writer&&crName(x.f.writer),ab=x.f.about&&crName(x.f.about);
  const sub=grp?[x.f.kind==='resume'&&x.f.cur?'Current':null,x.f.kind==='contract'?'Agreement':null,crMY(x.f.date),x.f.label||null,x.f.rating||null].filter(Boolean).join(' · '):[kk[1],crMY(x.f.date),x.f.kind==='resume'&&x.f.label?x.f.label:null,w?`from ${w}`:null,ab?`for ${ab}`:null,x.f.rating||null].filter(Boolean).join(' · ');
  const n=Row({as:'div',cls:'crdoc',style:''},el('span',{class:'crdi k-'+x.f.kind,html:ic(priv?'lock':kk[2],IC.md),'aria-label':priv?'Private':null}),el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>f?crOpenFile(f,{title:x.f.what,priv,edit:()=>crDocSheet(x)}):crDocSheet(x)},el('b',{style:'font-weight:var(--fw-medium)'},priv&&!crPrivOK()?crBlur(el('span',{},x.f.what),'Private document'):x.f.what),el('small',{},sub)),
    /* v431 · a document can live in Drive and open from here */!f&&x.f.url?el('span',{class:'crdr'},x.f.kind==='resume'&&x.f.cur&&!grp?pill('Current','soft'):null,Button('Open',{variant:'secondary',size:'sm',onclick:()=>{const go=()=>window.open(x.f.url,'_blank','noopener');priv&&!crPrivOK()?crUnlock(go):go();}})):compact?null:crDocAge(x)?el('span',{class:'pill crold',title:'Over two years old'},'Consider a fresh one'):x.f.kind==='resume'&&x.f.cur?pill('Current','soft'):priv?el('span',{class:'crlock',html:ic('lock',IC.xs),'aria-label':'Private'}):null);
  crPeek(n,()=>[el('b',{},priv&&!crPrivOK()?'Private document':x.f.what),el('small',{},sub),!priv&&x.f.text?el('p',{class:'small'},x.f.text.slice(0,180)+(x.f.text.length>180?'…':'')):null]);
  return crSwipe(n,{right:{label:'Share',color:'var(--accent)',run:()=>f?(priv&&!crPrivOK()?crUnlock(()=>crShareFile(f)):crShareFile(f)):crDocSheet(x)},left:{label:'Edit',color:'var(--ink-2)',run:()=>crDocSheet(x)}});}
function crVDocs(page,hub,t){const f0=sVal('crDF','all'),all=crDocs();
  toolHead(page,hub,t,{actions:[moreB('Documents options',e=>Menu([{label:'Application packet',icon:'doc',onclick:()=>crPacketSheet()},{label:'Export a résumé',icon:'doc',onclick:()=>crResumeSheet()}],{at:e})),plusB('document',()=>crDocAddFlow())]});
  if(!all.length){page.append(crEmpty('folder','Résumés, recommendation letters, reviews and offers, in one private place.','Add a document',()=>crDocAddFlow()));return;}
  const host=el('div',{class:'crdhost'});
  page.append(SearchField({id:'cr-dq',placeholder:'Search inside documents',label:'Search documents',value:sVal('crDQ',''),cls:'searchbox',onInput:v=>{App.state.t_crDQ=v;draw();}}));
  page.append(chipsH(CR_DOCF.filter(([v])=>v==='all'||all.some(x=>crDocIn(x,v))).map(([v,,c])=>[v,c]),f0,v=>sSet('crDF',v)),host);
  const draw=()=>{const q=sVal('crDQ','').trim(),ql=q.toLowerCase(),L=all.filter(x=>crDocIn(x,f0)&&(!q||[x.f.what,x.f.label,x.f.forWhat,crPrivate(x)&&!crPrivOK()?'':x.f.text,x.f.take].join(' ').toLowerCase().includes(ql)));host.replaceChildren();
    if(q){host.append(L.length?el('div',{class:'list'},L.map(x=>{const r=crDocRow(x),t0=(x.f.text||'').toLowerCase().indexOf(ql);if(t0>=0&&!(crPrivate(x)&&!crPrivOK())){const sn=x.f.text.slice(Math.max(0,t0-40),t0+60);const sm=r.querySelector('small');if(sm)sm.textContent=`…${sn}…`;}return r;})):emptySm('Nothing found',`No document mentions “${q}”.`));return;}
    /* v432 · one section per kind */
    CR_DOCF.slice(1).forEach(([v,l])=>{const G=L.filter(x=>crDocIn(x,v));if(!G.length)return;if(v==='resume')G.sort((a,b)=>(b.f.cur?1:0)-(a.f.cur?1:0)||crByDate(a,b));host.append(lblRow(l,v==='resume'?lnk('Export new',()=>crResumeSheet()):null),el('div',{class:'list'},G.map(x=>crDocRow(x,false,{grp:true}))));});};
  draw();}
async function crDocAddFlow(preset={}){const f=await crPick('application/pdf,image/*,.doc,.docx');if(!f){crDocSheet(null,{preset});return;}const bz=busyNote('Uploading…');const u=await crUpload(f);bz();if(!u)return;const g=/resume|cv/i.test(f.name)?'resume':/letter|recommend/i.test(f.name)?'letter':/review|appraisal|evaluation/i.test(f.name)?'review':/offer/i.test(f.name)?'offer':/certificate|cert/i.test(f.name)?'cert':preset.kind||'other';crDocSheet(null,{preset:Object.assign({what:f.name.replace(/\.[a-z0-9]+$/i,''),kind:g},preset),file:u});}
function crPickDoc(kinds,on,{kind=null,title=null}={}){const L=crDocs().filter(d=>!kinds||kinds.includes(d.f.kind));menuAt([...L.map(d=>({label:d.f.label||d.f.what,onclick:()=>on(d.id)})),{label:'Upload a new one',icon:'plus',onclick:()=>crDocAddFlowThen({kind:kind||kinds[0],what:title?`${title} certificate`:''},r=>on(r.id))},{label:'None',onclick:()=>on(null)}]);}
async function crDocAddFlowThen(preset,cb){const f=await crPick('application/pdf,image/*');if(!f)return;const u=await crUpload(f);if(!u)return;const r=create('entry',{hub:CR,tool:'cdocs',f:crDocF(Object.assign({what:f.name.replace(/\.[a-z0-9]+$/i,''),files:[u]},preset))});if(crIsPdf(u)){const b=await crBlobOf(u);const t=b?await crPdfText(b):'';if(t){r.f.text=t;put(r,{silent:true});}}cb&&cb(r);}
function crPickDocs(kinds,sel,on){const L=crDocs().filter(d=>kinds.includes(d.f.kind));if(!L.length){toast('No letters in Documents yet.');return;}let S=[...sel];openSheet({title:'Letters sent',left:{label:'Cancel'},right:{label:'Done',closes:true,onclick:()=>on(S)},build:b=>{const draw=()=>{b.replaceChildren(el('div',{class:'list'},L.map(d=>Row({as:'div',style:''},tickBtn(S.includes(d.id),v=>{S=v?[...S,d.id]:S.filter(x=>x!==d.id);},d.f.what),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},d.f.what),el('small',{},[d.f.writer?crName(d.f.writer):null,crMY(d.f.date)].filter(Boolean).join(' · ')))))));};draw();}});}

/* ---------- the module catalog ---------- */
(()=>{const hub=HUBS[CR];if(!hub)return;const old=hub.tools,keep=id=>old.find(t=>t.id===id);
  const ones=keep('oneonones'),perf=keep('perfprep'),sk0=keep('skills');
  const wins={id:'wins',name:'Wins',icon:'trophy',word:'win',view:(...a)=>crVWins(...a),fields:[F('what','What you got done','area'),DATE],title:x=>crIsFb(x)?`“${x.f.what}”`:x.f.what,sub:x=>[crMY(x.f.date),crImpact(x)].filter(Boolean).join(' · '),
    sum:l=>{const r=crReview(),n=l.filter(x=>!crIsFb(x)&&(x.f.date||'')>=r.since).length;return n?`${n} since ${r.last?'your review':'January'}`:'';},tile:()=>({v:crWinsOnly().length,sub:'wins'}),statusX:()=>{const r=crReview(),n=crWinsOnly().filter(x=>(x.f.date||'')>=r.since).length;return n?`${n} this half`:null;}};
  const roles={id:'roles',name:'Roles',icon:'steps',word:'role',view:(...a)=>crVRoles(...a),fields:[F('what','Title'),F('co','Employer'),F('start','Started','date'),F('end','Ended','date',{blank:true})],title:x=>x.f.what,sub:x=>[x.f.co,crSpan(x)].filter(Boolean).join(' · '),sum:l=>{const c=crCurRole();return c?`${c.f.what}${c.f.co?' · '+c.f.co:''}`:'';},tile:()=>({v:crRoles().length,sub:'roles'})};
  const skills=Object.assign({},sk0||{},{id:'skills',name:'Skills & credentials',icon:'bolt',word:'skill',view:(...a)=>crVSkills(...a),fields:[F('what','Skill'),F('note','How you’re building it')],
    types:{cert:{word:'credential',fields:[F('what','Credential'),F('renew','Renews by','date',{blank:true}),F('note','Note')]},course:{word:'course',fields:[F('what','Course'),F('hours','Hours','number',{blank:true}),DATE]}},
    title:x=>x.f.what,sub:x=>x.f.t==='cert'?(crCertHeld(x)?'Held':'Working toward'):x.f.t==='course'?'Course':CR_LV[crLv(x)],
    sum:()=>{const c=crCerts().filter(crCertHeld).filter(x=>x.f.renew).sort((a,b)=>a.f.renew.localeCompare(b.f.renew))[0];if(c){const d=daysBetween(todayK(),c.f.renew);if(d<=183)return d<0?`${c.f.what} lapsed`:`Renew in ${d<=31?d+' days':Math.round(d/30.4)+' mo'}`;}const n=crSkills().length;return n?`${n} skill${n===1?'':'s'}`:'';},tile:()=>({v:crSkills().length,sub:'skills'})});
  const jobs={id:'jobs',name:'Job search',icon:'brief',word:'application',view:(...a)=>crVJobs(...a),fields:[F('what','Role'),F('co','Company'),F('status','Stage','select',{opts:JOB_ST}),F('url','Link'),F('note','Notes','area'),DATE],
    types:{story:{word:'story',fields:[F('what','Question, story or company'),F('kind','Kind','select',{opts:['Story','Question','Company']}),F('co','Company'),F('note','Your answer or notes','area')]}},
    title:x=>x.f.what,sub:x=>[x.f.co,crStage(x)].filter(Boolean).join(' · '),sum:l=>{if(!crSearchOn()&&!l.filter(x=>x.f.t!=='story'&&crStage(x)!=='Closed').length)return '';const L=crJobs().filter(x=>crStage(x)!=='Closed'),iv=L.filter(x=>crStage(x)==='Interviewing').length;return L.length?`${L.length} open${iv?` · ${iv} interviewing`:''}`:'';},tile:jobTile};
  const network={id:'network',name:'People',icon:'users',word:'person',view:(...a)=>crVPeople(...a),fields:[F('what','Name'),F('co','Employer'),F('title','Role'),F('every','Check in every (days)','number',{def:60}),F('last','Last in touch','date',{blank:true})],title:x=>x.f.what,sub:x=>[(x.f.tags||[]).join(', '),x.f.co].filter(Boolean).join(' · '),
    sum:l=>{const n=l.filter(x=>{const d=crPersonDue(x);return d&&d.over;}).length;return n?`${n} to catch up`:'';},tile:()=>({v:crPeople().length,sub:'people'})};
  const docs={id:'cdocs',name:'Documents',icon:'folder',word:'document',view:(...a)=>crVDocs(...a),priv:false,fields:[F('what','Name'),F('kind','Kind','select',{opts:CR_DOCK.map(x=>x[0])}),DATE],title:x=>x.f.what,sub:x=>crDocKind(x.f.kind)[1],
    sum:l=>{const cur=l.find(x=>x.f.kind==='resume'&&x.f.cur);if(cur&&typeof crStale==='function'&&crStale(cur))return 'Résumé is behind';const n=l.length;return n?`${n} document${n===1?'':'s'}`:'';},tile:()=>({v:crDocs().length,sub:'documents'})};
  const L=[wins,roles,skills,jobs,network,docs];if(ones){ones.optIn=true;ones.name='1:1s';
    /* a running agenda can ride on any recurring event */if(!ones.fields.some(f=>f.id==='blk'))ones.fields.push(F('blk','Runs on a recurring event','select',{opts:()=>['None',...[...new Set(get.all('block').filter(b=>b.repeat&&b.repeat.type!=='never').map(b=>b.title))]]}));
    ones.statusX=()=>{const n=crNextOne();if(!n)return null;const open=(n.f.agenda||[]).filter(a=>!a.d).length+(n.f.actions||[]).filter(a=>!a.d).length;return `Next ${relDay(n.f.date).replace(/^Today$/,'today')}${open?` · ${open} open`:''}`;};L.push(ones);}if(perf){perf.hide=true;perf.optIn=true;perf.name='Review notes for your team';L.push(perf);}
  const sb=keep('sidebiz');hub.tools=L;
  /* Side business lives in Finances now */if(sb&&HUBS.Finances&&!HUBS.Finances.tools.some(t=>t.id==='sidebiz'))HUBS.Finances.tools.push(sb);
  hub.up=null;hub.high=()=>{const n=crWinsOnly().filter(x=>(x.f.date||'')>=crReview().since).length;return n?['star',`${n} win${n>1?'s':''} since your last review`]:null;};})();
Object.assign(TOOL_INTRO,{roles:{say:'Your roles, with dates and scope. They build your timeline and résumé.',shows:[['R','Your story so far']],add:'Add your current role'},cdocs:{say:'Résumés, recommendation letters, reviews and offers, in one private place.',shows:[['R','Your current résumé']],add:'Add a document'},network:{say:'Mentors, references and the people who help your career, with a nudge to keep in touch.',shows:[['T','Who to catch up with']],add:'Add a person'}});
TOOL_INTRO.skills={say:'Work skills with proof, and the credentials you keep current.',shows:[['R','Renewals coming up']],add:'Add a skill'};
TOOL_INTRO.jobs={say:'Applications from saved to offer, with follow-ups, prep and stories.',shows:[['T','Follow-ups that are due']],add:'Add an application'};
