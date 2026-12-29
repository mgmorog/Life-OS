/* ---------- v421 · Care: Medical ID with emergency contacts and a PDF, and providers with what they prescribe ---------- */
const vtMid=()=>Object.assign({name:'',dob:'',allergies:'',conds:'',blood:'',contacts:'',notes:''},cfg(HL,'care').f.mid||{});
function vtMidSave(X){const c=cfg(HL,'care');c.f.mid=Object.assign(vtMid(),X);put(c);}
/* contacts used to be one block of text ("Name - Father - phone" a line); that still reads until the first edit */
function vtContacts(M=vtMid()){if(Array.isArray(M.ec))return M.ec;return String(M.contacts||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{const m=s.match(/(\+?[(\d][\d\s().-]{6,}\d)\s*$/),P=(m?s.slice(0,m.index):s).replace(/[\s,:·–—-]+$/,'').split(/\s+[-–—·]\s+|\s*,\s*/).filter(Boolean);return{n:P[0]||s,r:P.slice(1).join(', '),p:m?m[1].trim():''};});}
const vtPhone=p=>{const d=String(p||'').replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');return d.length===10?`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`:String(p||'').trim();};
const vtCall=(p,who)=>p?el('a',{class:'btn line sm',href:`tel:${String(p).replace(/[^\d+]/g,'')}`,'aria-label':`Call ${who}`,onclick:e=>e.stopPropagation()},'Call'):null;
/* directions and a call, side by side */
const vtReach=x=>el('span',{class:'phbtns'},x.f.addr?el('a',{class:'btn line sm',href:mapsUrl(`${x.f.org||x.f.what}, ${x.f.addr}`),target:'_blank',rel:'noopener','aria-label':`Directions to ${x.f.what}`,onclick:e=>e.stopPropagation()},'Go'):null,vtCall(x.f.phone,x.f.what));
function vtContactSheet(i,after){const L=clone(vtContacts()),ed=i!=null,D=ed?clone(L[i]):{n:'',r:'',p:''};const save=()=>{vtMidSave({ec:L,contacts:L.map(c=>[c.n,c.r,c.p].filter(Boolean).join(' - ')).join('\n')});after&&after();};let inst;
  inst=formSheet({title:ed?'Emergency contact':'New emergency contact',word:'contact',addLabel:ed?'Save':'Add',D,isEdit:ed,canAdd:()=>!!D.n.trim()&&!!String(D.p).trim(),commit:()=>{const c={n:D.n.trim(),r:D.r.trim(),p:vtPhone(D.p)};if(ed)L[i]=c;else L.push(c);save();toast(ed?'Saved':`${c.n} added`);},build:(body,update,i2)=>{inst=i2;renderFields(body,[F('n','Name'),F('r','Relationship','text',{ph:'Father, partner, friend'}),F('p','Phone')],D,update);
    if(ed)body.append(el('button',{class:'delete',type:'button',onclick:()=>{L.splice(i,1);save();inst.close();toast('Contact removed');}},'Remove contact'));}});}
/* every prescription in one shape, wherever it's kept: Meds, or a prescription product in Skincare */
function vtRxAll(){const S=fn=>(...a)=>{fn(...a);};return[...medLive().filter(m=>medKind(m)!=='Supplement').map(m=>({id:m.id,n:m.f.what,how:m.f.dose||'',when:medWhenTxt(m),by:m.f.by||'',why:m.f.why||'',set:S((by,why)=>{m.f.by=by;m.f.why=why;put(m,{silent:true});})})),
  ...skLive().map(id=>[id,skP(id)]).filter(([,p])=>p&&p.rx&&p.s==='use').map(([id,p])=>({id:'sk:'+id,n:skShort(p),how:'',when:p.u||'On skin',by:p.by||'',why:p.why||'',set:S((by,why)=>{p.by=by;p.why=why;skSave();})}))];}
function vtMedId(){openSheet({title:'Medical ID',full:true,left:{label:'Close'},build:b=>{const box=el('div',{class:'vtmid'});
  const draw=()=>{const M=vtMid(),C=vtContacts(M),R=vtRxAll(),sup=medLive().filter(m=>medKind(m)==='Supplement');
    const kv=(l,v)=>Row({as:'div',style:''},el('span',{class:'grow'},el('small',{class:'muted'},l),el('b',{style:'font-weight:var(--fw-medium);white-space:pre-wrap;display:block'},v||'—')));
    const line=(t,s,r,on)=>Row({as:'div',style:''},on?el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:on},el('b',{style:'font-weight:var(--fw-medium);display:block'},t),s?el('small',{},s):null):el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium);display:block'},t),s?el('small',{},s):null),r||null);
    const edit=()=>askFields({title:'Medical ID',addLabel:'Save',req:false,D:{name:M.name,dob:M.dob,allergies:M.allergies,conds:M.conds,blood:M.blood,notes:M.notes},fields:[F('name','Full name'),F('dob','Date of birth','date',{blank:true}),F('conds','Conditions'),F('allergies','Allergies'),F('blood','Blood type'),F('notes','Notes for responders','area')],save:X=>{vtMidSave(X);draw();toast('Saved');}});
    box.replaceChildren(Button('Export as PDF',{variant:'primary',full:true,onclick:()=>vtMedIdPdf()}),
      lblRow('About you',lnk('Edit',edit)),el('div',{class:'list'},M.name?kv('Name',M.name):null,M.dob?kv('Date of birth',crFull(M.dob)):null,kv('Conditions',M.conds),kv('Allergies',M.allergies),kv('Blood type',M.blood),M.notes?kv('Notes',M.notes):null),
      lblRow('Emergency contacts',lnk('Add',()=>vtContactSheet(null,draw),'plus')),C.length?el('div',{class:'list'},C.map((c,i)=>line(c.n,[c.r,c.p].filter(Boolean).join(' · '),vtCall(c.p,c.n),()=>vtContactSheet(i,draw)))):Caption('Add who to call: name, relationship and phone.',{as:'p',style:'padding:0 var(--s1)'}),
      ...(R.length?[lblRow('Medications'),el('div',{class:'list'},R.map(m=>line(m.n,[m.how,m.when,m.why?`for ${m.why}`:null].filter(Boolean).join(' · '))))]:[]),
      ...(sup.length?[lblRow('Supplements'),el('div',{class:'list'},sup.map(m=>line(m.f.what,[m.f.dose,medWhenTxt(m)].filter(Boolean).join(' · '))))]:[]));};
  draw();b.append(box);}});}
/* one page a stranger can read quickly: what matters first, then who to call, then the lists */
function vtMedIdBlocks(){const M=vtMid(),C=vtContacts(M),R=vtRxAll(),sup=medLive().filter(m=>medKind(m)==='Supplement'),P=ofType(HL,'care','provider'),B=[{t:'Medical ID',size:24,bold:true,gap:2}];
  if(M.name)B.push({t:M.name,size:16,gap:2});if(M.dob)B.push({t:`Born ${crFull(M.dob)}`,size:12,gap:2});B.push({t:`Updated ${crFull(todayK())}`,size:10,it:true,gap:12});
  const sec=(t,L)=>{if(!L.length)return;B.push({t,size:14,bold:true,gap:4},...L.map(x=>Array.isArray(x)?[{t:x[0],size:12,bold:true,gap:0},...(x[1]?[{t:x[1],size:11,gap:5}]:[{t:'',size:3,gap:2}])]:[{t:x,size:12,gap:3}]).flat(),{t:'',size:4,gap:6});};
  sec('Conditions',[M.conds||'None listed']);sec('Allergies',[M.allergies||'None listed']);if(M.blood)sec('Blood type',[M.blood]);if(M.notes)sec('Notes for responders',String(M.notes).split('\n').filter(Boolean));
  sec('Emergency contacts',C.map(c=>[`${c.n}${c.r?` (${c.r})`:''}`,c.p]));
  sec('Medications',R.map(m=>[m.n,[m.how,m.when,m.why?`for ${m.why}`:null,m.by?`prescribed by ${m.by}`:null].filter(Boolean).join(' · ')]));
  sec('Supplements',sup.map(m=>[m.f.what,[m.f.dose,medWhenTxt(m)].filter(Boolean).join(' · ')].filter(Boolean).join(' · ')));
  sec('Doctors',P.map(p=>[p.f.what,[p.f.org,p.f.addr,p.f.phone].filter(Boolean).join(' · ')]));sec('Pharmacy',ofType(HL,'care','pharmacy').map(p=>[p.f.what,[p.f.addr,p.f.phone].filter(Boolean).join(' · ')]));return B;}
function vtMedIdPdf(){saveFile('Medical ID.pdf',crPdfBuild(crTextPages(vtMedIdBlocks()),{title:'Medical ID'}));}
/* ---------- providers: name, company, phone, and which of your meds they prescribe, and what for ---------- */
const vtSameDoc=(a,b)=>{const n=s=>String(s||'').toLowerCase().replace(/^dr\.?\s+/,'').replace(/[^a-z]+/g,' ').trim();return !!n(a)&&n(a)===n(b);};
const vtProvRx=p=>vtRxAll().filter(m=>vtSameDoc(m.by,p.f.what));
function vtProvSheet(rec){const ed=!!rec,A=vtRxAll(),was=ed?rec.f.what:'',D=Object.assign({t:'provider',what:'',org:'',addr:'',phone:'',note:''},ed?clone(rec.f):{});D.rx={};A.forEach(m=>{if(ed&&vtSameDoc(m.by,was))D.rx[m.id]=m.why||'';});
  const known=ed?[]:[...new Set(A.map(m=>m.by).filter(Boolean))].filter(n=>!ofType(HL,'care','provider').some(p=>vtSameDoc(p.f.what,n)));let inst,nameI;
  return formSheet({title:ed?'Edit provider':'New provider',word:'provider',addLabel:ed?'Save':'Add',D,isEdit:ed,canAdd:()=>!!D.what.trim(),commit:()=>{const rx=D.rx,f=Object.assign({},D);delete f.rx;f.what=f.what.trim();f.org=(f.org||'').trim();f.addr=(f.addr||'').trim();f.phone=vtPhone(f.phone);
      A.forEach(m=>{if(m.id in rx){if(m.by!==f.what||m.why!==rx[m.id].trim())m.set(f.what,rx[m.id].trim());}else if(vtSameDoc(m.by,f.what)||(ed&&vtSameDoc(m.by,was)))m.set('',m.why);});
      if(ed){rec.f=f;put(rec);}else create('entry',{hub:HL,tool:'care',f});toast(ed?'Saved':`${f.what} added`);App.refresh();},
    build:(body,update,i2)=>{inst=i2;const rxBox=el('div',{class:'list vtrx'});
      const drawRx=()=>rxBox.replaceChildren(...A.map(m=>{const on=m.id in D.rx;return el('div',{class:'vtrxr'},Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},m.n),!on&&m.by&&!vtSameDoc(m.by,D.what)?el('small',{},`From ${m.by}`):null),swMake(on,`Prescribes ${m.n}`,v=>{if(v)D.rx[m.id]=m.why||'';else delete D.rx[m.id];drawRx();update();})),
        on?el('input',{class:'vtwhy',type:'text',value:D.rx[m.id],placeholder:'What it’s for','aria-label':`What ${m.n} is for`,autocomplete:'off',oninput:e=>{D.rx[m.id]=e.target.value;update();}}):null);}));
      /* a name already on your prescriptions turns those on */
      const match=()=>{let ch=false;A.forEach(m=>{if(vtSameDoc(m.by,D.what)&&!(m.id in D.rx)){D.rx[m.id]=m.why||'';ch=true;}});if(ch)drawRx();};
      if(known.length)body.append(SectionLabel('On your prescriptions'),el('div',{class:'chips wkql'},known.map(n=>Chip(n,{cls:'line',onclick:()=>{D.rx={};D.what=n;if(nameI)nameI.value=n;match();drawRx();update();}}))));
      renderFields(body,[F('what','Name'),F('org','Company or practice'),F('addr','Office address'),F('phone','Phone')],D,()=>update());nameI=body.querySelector('#f-x-what');if(nameI)nameI.addEventListener('change',match);
      if(A.length){drawRx();body.append(SectionLabel('Do they prescribe any of these?'),rxBox);}
      body.append(fieldNotes('f-vt-pn','Notes','',D.note||'',v=>{D.note=v;update();}));
      if(ed)body.append(el('button',{class:'delete',type:'button',onclick:()=>{inst.close();crDel(rec,'Provider');}},'Delete provider'));}});}
{const e0=entrySheet;entrySheet=function(hub,t,rec,o={}){if(hub==='Health'&&t&&t.id==='care'&&((o&&o.type==='provider')||(rec&&rec.f&&rec.f.t==='provider')))return vtProvSheet(rec||null);return e0.apply(this,arguments);};}
Object.assign(window.__health,{vtMedId,vtContacts,vtMedIdBlocks,vtProvSheet,vtMedIdPdf});
