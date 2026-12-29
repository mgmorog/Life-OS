/* ---------- v434 · Closet (Home): clothes with photos, outfits, what you wore, packing and what to buy ----------
   Items are entries with no type; outfits are entries with t:'fit'. Both keep worn:[dates]. */
const CL_KINDS=['Tops','Sweaters','Bottoms','Suits and blazers','Outerwear','Shoes','Accessories','Activewear','Other'];
const CL_SEAS=['All year','Warm weather','Cold weather'],CL_OCC=['Work','Casual','Going out','Dressy','Gym','Travel'];
const clAll=()=>ofType('Home','closet',''),clOwn=()=>clAll().filter(x=>(x.f.status||'Own')==='Own'),clWant=()=>clAll().filter(x=>x.f.status==='Want'),clFits=()=>ofType('Home','closet','fit');
const clTool=()=>toolOf('Home','closet');
const clWorn=x=>(x.f.worn||[]).slice().sort();
const clLast=x=>{const w=clWorn(x);return w[w.length-1]||null;};
const clAdded=x=>{try{return k(new Date(x.createdAt||Date.now()));}catch(e){return todayK();}};
/* quiet for 90 days, or owned that long and never worn */
const clIdle=x=>daysBetween(clLast(x)||clAdded(x),todayK())>=90;
const clItems=f=>(f.f.items||[]).map(id=>get.id(id)).filter(x=>x&&!x.deleted);
const clName=x=>x.f.what||x.f.kind||'New item';
const clWears=n=>n===1?'Worn once':`Worn ${n} times`;
const clPic=(x,cls='')=>{const p=(x.f.photos||[])[0];return el('span',{class:`clpic ${cls}`.trim(),style:p?`background-image:url("${p.url}")`:null,'aria-hidden':'true',html:p?null:ic('hanger',IC.lg)});};
/* an outfit shows its own photo, or its pieces together */
const clFitPic=f=>{if((f.f.photos||[]).length)return clPic(f);const L=clItems(f).slice(0,4);if(!L.length)return clPic(f);return el('span',{class:`clpic mix n${L.length}`,'aria-hidden':'true'},L.map(x=>clPic(x)));};
const clTile=(x,on,{sub=null,pic=null,sel=null}={})=>el('button',{class:'cltile'+(sel?' on':''),type:'button','aria-label':clName(x)+(sub?`, ${sub}`:''),'aria-pressed':sel==null?null:String(sel),onclick:on},pic||clPic(x),sel?el('i',{class:'clck',html:ic('check',IC.xs)}):null,el('b',{},clName(x)),sub?el('small',{},sub):null);
/* ---------- worn ---------- */
function clWear(L,dk=todayK(),{quiet=false}={}){const did=L.filter(x=>!(x.f.worn||[]).includes(dk));did.forEach(x=>{x.f.worn=[...(x.f.worn||[]),dk].sort();put(x,{silent:true});});App.refresh();
  if(!quiet)toast(did.length?`Logged for ${dk===todayK()?'today':mD(dk)}`:'Already logged',did.length?()=>{did.forEach(x=>{x.f.worn=(x.f.worn||[]).filter(d=>d!==dk);put(x,{silent:true});});App.refresh();}:null);}
const clUnwear=(L,dk)=>{L.forEach(x=>{x.f.worn=(x.f.worn||[]).filter(d=>d!==dk);put(x,{silent:true});});App.refresh();};
const clWearFit=(f,dk=todayK())=>clWear([f,...clItems(f)],dk);
/* ---------- choose clothes from a grid ---------- */
function clPick({title,sel=[],label='Save',extra=null,onSave}){const S=new Set(sel);let kind='All',inst;
  inst=openSheet({title,full:true,left:{label:'Cancel'},right:{label,onclick:()=>{if(!S.size){toast('Pick at least one piece');return false;}inst.close();onSave([...S]);}},build:b=>{const box=el('div');const draw=()=>{const own=clOwn(),ks=CL_KINDS.filter(c=>own.some(x=>x.f.kind===c)),L=own.filter(x=>kind==='All'||x.f.kind===kind);
      box.replaceChildren(...[ks.length>1?el('div',{class:'chips clchips'},['All',...ks].map(c=>Chip(c,{selected:c===kind,'aria-pressed':String(c===kind),onclick:()=>{kind=c;draw();}}))):null,el('div',{class:'clgrid'},L.map(x=>clTile(x,()=>{S.has(x.id)?S.delete(x.id):S.add(x.id);buzz(6);draw();},{sel:S.has(x.id)})))].filter(Boolean));};
    draw();if(extra)b.append(extra);b.append(box);}});return inst;}
/* ---------- add several photos at once: each one becomes an item ---------- */
async function clAddPhotos(status='Own'){const files=await crPick('image/*',{multiple:true});if(!files||!files.length)return;const made=[];toast(`Adding ${dCount(files.length,'photo')}…`,null,'Undo',{force:true});
  for(const f of files){const ph=await savePhoto(f,{photos:[]});if(!ph)continue;made.push(create('entry',{hub:'Home',tool:'closet',f:{what:'',kind:'',color:'',season:'All year',status,photos:[ph],worn:[]}}));}
  App.refresh();if(made.length)toast(`${dCount(made.length,'item')} added to Closet`,()=>{made.forEach(r=>remove(r.id,{silent:true,hard:true}));App.refresh();},'Undo',{force:true});}
/* Claude looks at the photos that have no name yet and fills in the details */
const clBare=()=>clAll().filter(x=>!x.f.what&&(x.f.photos||[]).length);
let clBusy=false;
async function clNameAll(){if(clBusy)return;const L=clBare().slice(0,20);if(!L.length)return;clBusy=true;App.refresh();let n=0;
  for(const x of L){try{const b=await(await fetch(x.f.photos[0].url)).blob(),sm=await resizeImage(b,640);if(!sm)continue;
      const j=await c3Ask(`This photo shows one piece of clothing or an accessory for a closet app. If there are several, describe the main one. Do not describe any person. Reply as JSON: {"what":"short name, 2 to 4 words, like Navy oxford shirt","kind":"one of: ${CL_KINDS.join(', ')}","color":"main color","season":"one of: ${CL_SEAS.join(', ')}"}`,{images:[sm.dataUrl],quiet:n>0});
      if(!j||!j.what){if(!n)break;continue;}
      const r=get.id(x.id);if(!r||r.f.what)continue;r.f.what=String(j.what).slice(0,60);if(CL_KINDS.includes(j.kind))r.f.kind=j.kind;if(j.color)r.f.color=String(j.color).slice(0,30);if(CL_SEAS.includes(j.season))r.f.season=j.season;put(r,{silent:true});n++;}catch(e){}}
  clBusy=false;App.refresh();toast(n?`Named ${dCount(n,'item')}`:'Those photos couldn’t be read. You can name them yourself.',null,'Undo',{force:true});}
/* ---------- one item ---------- */
function clItemSheet(x){if(!x)return;const own=(x.f.status||'Own')==='Own',w=clWorn(x),last=clLast(x),dk=todayK(),today=w.includes(dk),fits=clFits().filter(f=>(f.f.items||[]).includes(x.id)),pr=+x.f.price||0;let inst;
  inst=openSheet({title:clName(x),left:{label:'Close'},right:{label:'Edit',onclick:()=>{inst.close();entrySheet('Home',clTool(),x);}},build:b=>{
    if((x.f.photos||[]).length)b.append(el('button',{class:'clbig',type:'button','aria-label':'Open photo',style:`background-image:url("${x.f.photos[0].url}")`,onclick:()=>photoViewer(x.f.photos,0)}));
    const facts=[x.f.kind,x.f.color,x.f.season!=='All year'?x.f.season:null,x.f.brand,x.f.size?`Size ${x.f.size}`:null].filter(Boolean).join(' · ');
    b.append(el('div',{class:'list'},[facts?Row({as:'div',title:facts}):null,x.f.note?Row({as:'div',title:x.f.note}):null,
      own?Row({as:'div',title:w.length?clWears(w.length):'Not worn yet',sub:last?`Last on ${mD(last)}`:null,trail:pr&&w.length?`${money0(pr/w.length)} a wear`:null}):pr?Row({as:'div',title:money(pr)}):null,
      ...fits.map(f=>Row({title:clName(f),sub:'Outfit',trail:'chevron',onOpen:()=>{inst.close();setTimeout(()=>clFitSheet(f),220);}}))].filter(Boolean)));
    b.append(el('div',{class:'btnrow2 clbtns'},own?[Button(today?'Worn today':'Wore it today',{variant:today?'secondary':'primary',icon:today?'check':null,onclick:()=>{inst.close();today?clUnwear([x],dk):clWear([x]);}}),Button('Another day',{variant:'secondary',onclick:()=>{inst.close();clOtherDay(d=>clWear([x],d));}})]:[Button('I bought it',{variant:'primary',onclick:()=>{inst.close();clBought(x);}}),x.f.url?Button('Open link',{variant:'secondary',onclick:()=>window.open(fileUrl(x.f.url),'_blank','noopener')}):null].filter(Boolean)));}});}
const clOtherDay=on=>setTimeout(()=>askFields({title:'When did you wear it?',addLabel:'Log',isEdit:false,req:false,word:'date',D:{d:addK(todayK(),-1)},fields:[F('d','Date','date')],save:X=>{if(X.d>todayK()){toast('Pick today or earlier');return false;}on(X.d);}}),220);
function clBought(x){const s0=x.f.status;x.f.status='Own';put(x);toast(`${clName(x)} is in your closet`,()=>{x.f.status=s0;put(x);App.refresh();});}
/* ---------- one outfit ---------- */
function clFitSheet(f){const L=clItems(f),w=clWorn(f),dk=todayK(),today=w.includes(dk);let inst;
  inst=openSheet({title:clName(f),left:{label:'Close'},right:{label:'Edit',onclick:()=>{inst.close();clFitEdit(f);}},build:b=>{
    if((f.f.photos||[]).length)b.append(el('button',{class:'clbig',type:'button','aria-label':'Open photo',style:`background-image:url("${f.f.photos[0].url}")`,onclick:()=>photoViewer(f.f.photos,0)}));
    b.append(el('div',{class:'clgrid'},L.map(x=>clTile(x,()=>{inst.close();setTimeout(()=>clItemSheet(x),220);}))),el('div',{class:'list'},Row({as:'div',title:w.length?clWears(w.length):'Not worn yet',sub:[f.f.occ,clLast(f)?`last on ${mD(clLast(f))}`:null].filter(Boolean).join(' · ')}),Row({title:'Pack for a trip',trail:'chevron',onOpen:()=>{inst.close();setTimeout(()=>clPack([f]),220);}})),
      el('div',{class:'btnrow2 clbtns'},Button(today?'Worn today':'Wore it today',{variant:today?'secondary':'primary',icon:today?'check':null,onclick:()=>{inst.close();today?clUnwear([f,...L],dk):clWearFit(f);}}),Button('Another day',{variant:'secondary',onclick:()=>{inst.close();clOtherDay(d=>clWearFit(f,d));}})));}});}
function clFitEdit(f,items=null){const isEdit=!!f,D=isEdit?clone(f.f):{t:'fit',what:'',occ:'Work',items:items||[],photos:[],worn:[]};
  formSheet({title:isEdit?'Edit outfit':'New outfit',addLabel:isEdit?'Save':'Add',D,word:'outfit',isEdit,canAdd:()=>!!String(D.what||'').trim()&&(D.items||[]).length>0,commit:()=>{if(isEdit){f.f=D;put(f);toast('Saved');}else{create('entry',{hub:'Home',tool:'closet',f:D});App.state.t_clTab='fits';toast('Outfit added');App.refresh();}},build:(b,update,i)=>{
    renderFields(b,[F('what','Name','text',{ph:'First day, Friday casual'}),F('occ','For','select',{opts:CL_OCC})],D,update);
    const box=el('div');const draw=()=>{const L=(D.items||[]).map(id=>get.id(id)).filter(Boolean);box.replaceChildren(el('div',{class:'clgrid'},L.map(x=>clTile(x,()=>pick())),el('button',{class:'cltile add',type:'button',onclick:()=>pick()},el('span',{class:'clpic',html:ic('plus',IC.lg)}),el('b',{},L.length?'Change':'Choose clothes'))));update();},pick=()=>clPick({title:'Choose clothes',sel:D.items,label:'Done',onSave:v=>{D.items=v;draw();}});
    b.append(SectionLabel('Clothes'),box,SectionLabel('Photo of the whole outfit (optional)'),photosEditor(D));draw();
    if(isEdit)b.append(el('button',{class:'delete',onclick:()=>{const c=clone(f);remove(f.id);i.close();toast('Outfit deleted',()=>{put(c);App.refresh();});}},'Delete outfit'));}});}
/* ---------- log what you have on ---------- */
function clLogToday(){const fits=clFits();if(!clOwn().length){toast('Add some clothes first');return;}const dk=todayK(),sel=clOwn().filter(x=>(x.f.worn||[]).includes(dk)).map(x=>x.id);
  let ex=null;const save=ids=>{const L=ids.map(id=>get.id(id)).filter(Boolean),off=sel.filter(id=>!ids.includes(id)).map(id=>get.id(id)).filter(Boolean);if(off.length)clUnwear(off,dk);clWear(L);};
  if(fits.length)ex=el('div',{class:'clfitrow'},SectionLabel('Outfits'),el('div',{class:'clgrid'},fits.slice().sort((a,b)=>(clLast(b)||'')<(clLast(a)||'')?-1:1).slice(0,3).map(f=>clTile(f,()=>{P.close();clWearFit(f);},{pic:clFitPic(f)}))),SectionLabel('Or pick the pieces'));
  const P=clPick({title:'What are you wearing?',sel,label:'Log',extra:ex,onSave:save});}
/* ---------- packing: puts the pieces on a trip's list, or on a new one ---------- */
function clPack(F0){const L=[...new Map(F0.flatMap(f=>f.f.t==='fit'?clItems(f):[f]).map(x=>[x.id,x])).values()],trips=(()=>{try{return liveTrips().filter(x=>tripEnd(x)>=todayK());}catch(e){return[];}})();
  const add=l=>{l.items=l.items||[];l.sections=l.sections||[];let s=l.sections.find(q=>q.name==='Clothes');if(!s){s={id:uid('c'),name:'Clothes'};l.sections.push(s);}const have=new Set(l.items.map(i=>String(i.t).toLowerCase())),N=L.filter(x=>!have.has(clName(x).toLowerCase()));N.forEach(x=>l.items.push({id:uid('i'),t:clName(x),note:'',d:false,sec:s.id}));put(l);toast(N.length?`${dCount(N.length,'item')} added to ${l.title}`:'Already on that list',null,'Undo',{open:dest('list',{id:l.id})});};
  const toTrip=x=>{let l=x.f.packId&&get.id(x.f.packId);if(!l){l=create('list',{title:`${x.f.what} packing`,items:[],sections:[],reusable:false,tripId:x.id});x.f.packId=l.id;put(x,{silent:true});}add(l);};
  const fresh=()=>add(create('list',{title:'Packing',items:[],sections:[],reusable:false}));
  if(!trips.length){fresh();return;}pickSheet('Pack for…',[...trips.map(x=>[x.id,x.f.what,mD(x.f.date)]),['new','A new packing list']],v=>v==='new'?fresh():toTrip(get.id(v)));}
/* ---------- the page ---------- */
const clAddMenu=e=>Menu([{label:'Add photos',icon:'image',onclick:()=>clAddPhotos()},{label:'One item',icon:'hanger',onclick:()=>entrySheet('Home',clTool(),null,{preset:{status:'Own'}})},{label:'An outfit',icon:'layers',onclick:()=>clOwn().length?clFitEdit(null):toast('Add some clothes first')},{label:'Something to buy',icon:'plus',onclick:()=>entrySheet('Home',clTool(),null,{preset:{status:'Want'}})}],{at:e&&e.currentTarget});
function vCloset(page,hub,t){const tab=sVal('clTab','items'),own=clOwn(),fits=clFits(),want=clWant(),dk=todayK(),bare=clBare();
  toolHead(page,hub,t,{sub:'',actions:[IconButton('Add to Closet',{cls:'green',html:ic('plus',IC.lg),onclick:clAddMenu})]});page.querySelectorAll(':scope>.addbar,:scope>.quickadd').forEach(n=>n.remove());
  if(!own.length&&!fits.length&&!want.length){page.append(el('section',{class:'card clstart'},el('span',{class:'clpic',html:ic('hanger',IC.hero)}),el('b',{},'Start with a few photos'),el('p',{},'Pick several at once. Each photo becomes one item, and you can fill in the details after.'),Button('Add photos',{variant:'primary',full:true,icon:'image',onclick:()=>clAddPhotos()}),Button('Add one without a photo',{variant:'link',size:'sm',onclick:()=>entrySheet(hub,t,null,{preset:{status:'Own'}})})));return;}
  const on=own.filter(x=>(x.f.worn||[]).includes(dk));
  if(own.length)page.append(el('button',{class:'card cltoday',type:'button',onclick:()=>clLogToday()},el('span',{class:'grow'},el('b',{},on.length?'Wearing today':'What are you wearing today?'),el('small',{},on.length?on.map(clName).join(', '):'Tap to log it')),on.length?el('span',{class:'clstack'},on.slice(0,3).map(x=>clPic(x,'sm'))):RowEnd('chevron')));
  if(bare.length)page.append(el('div',{class:'list'},Row({as:'div',title:`${dCount(bare.length,'photo')} without details`,sub:clBusy?'Claude is looking at them…':'Claude can fill in the name, type and color',trail:clBusy?null:Button('Fill in',{variant:'secondary',size:'sm',onclick:()=>clNameAll()})})));
  page.append(Segmented([['items','Clothes'],['fits','Outfits'],['want','To buy']],tab,v=>sSet('clTab',v)));
  if(tab==='items'){let kind=sVal('clKind','All');const ks=CL_KINDS.filter(c=>own.some(x=>x.f.kind===c)),idle=own.filter(clIdle);if(kind!=='All'&&kind!=='idle'&&!ks.includes(kind))kind='All';if(kind==='idle'&&!idle.length)kind='All';
    const opts=[['All','All'],...ks.map(c=>[c,c]),...(idle.length?[['idle','Not worn lately']]:[])];
    if(opts.length>2||idle.length)page.append(el('div',{class:'chips clchips'},opts.map(([v,l])=>Chip(l,{selected:v===kind,'aria-pressed':String(v===kind),onclick:()=>sSet('clKind',v)}))));
    const L=(kind==='All'?own:kind==='idle'?idle:own.filter(x=>x.f.kind===kind)).slice().sort((a,b)=>kind==='idle'?((clLast(a)||'')<(clLast(b)||'')?-1:1):(b.createdAt||0)-(a.createdAt||0));
    page.append(el('div',{class:'clgrid'},L.map(x=>clTile(x,()=>clItemSheet(x),{sub:kind==='idle'?(clLast(x)?`Last ${mD(clLast(x))}`:'Never worn'):(x.f.worn||[]).length?clWears(x.f.worn.length):null})),kind==='All'?el('button',{class:'cltile add',type:'button',onclick:()=>clAddPhotos()},el('span',{class:'clpic',html:ic('plus',IC.lg)}),el('b',{},'Add photos')):null));}
  else if(tab==='fits'){page.append(el('div',{class:'clgrid two'},fits.slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(f=>clTile(f,()=>clFitSheet(f),{pic:clFitPic(f),sub:[f.f.occ,(f.f.worn||[]).length?clWears(f.f.worn.length).toLowerCase():null].filter(Boolean).join(' · ')})),el('button',{class:'cltile add',type:'button',onclick:()=>own.length?clFitEdit(null):toast('Add some clothes first')},el('span',{class:'clpic',html:ic('plus',IC.lg)}),el('b',{},'New outfit'))));}
  else{const tot=want.reduce((n,x)=>n+(+x.f.price||0),0);page.append(el('div',{class:'list'},want.length?want.map(x=>Row({as:'div'},clPic(x,'sm'),el('button',{class:'grow',type:'button',style:'text-align:left',onclick:()=>clItemSheet(x)},el('b',{class:'rt'},clName(x)),el('small',{},[+x.f.price?money0(+x.f.price):null,x.f.kind,x.f.note].filter(Boolean).join(' · '))),Button('Bought',{variant:'link',size:'sm',onclick:()=>clBought(x)}))):null,el('button',{class:'qempty',type:'button',onclick:()=>entrySheet(hub,t,null,{preset:{status:'Want'}})},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Something to buy')));
    if(tot)page.append(Caption(`${money0(tot)} for everything on this list`,{as:'p',style:'padding:0 var(--s1)'}));}}
P.hanger='<path d="M9.6 7.1a2.4 2.4 0 1 1 3.5 2.1c-.7.4-1.1.8-1.1 1.5v.6"/><path d="M12 11.3 3.7 16.9a1.25 1.25 0 0 0 .7 2.3h15.2a1.25 1.25 0 0 0 .7-2.3z"/>';
HUBS.Home.tools.push({id:'closet',name:'Closet',icon:'hanger',word:'item',photos:true,view:vCloset,
  fields:[F('what','What it is','text',{ph:'Navy oxford shirt'}),F('kind','Type','select',{opts:CL_KINDS}),F('status','Do you have it?','select',{opts:['Own','Want']}),F('color','Color'),F('season','Season','select',{opts:CL_SEAS}),F('brand','Brand'),F('size','Size'),F('price','Price','number',{blank:true}),F('url','Link'),F('note','Note')],
  types:{fit:{word:'outfit',photos:true,fields:[F('what','Name'),F('occ','For','select',{opts:CL_OCC})]}},
  title:x=>clName(x),sub:x=>x.f.t==='fit'?'Outfit':[x.f.kind,x.f.color].filter(Boolean).join(' · '),
  sum:()=>{const a=clOwn().length,b=clFits().length;return [dCount(a,'item'),b?dCount(b,'outfit'):null].filter(Boolean).join(' · ');},tile:()=>({v:'',sub:''}),
  say:'Your clothes in photos, outfits you like, what you wore and what to buy.'});
window.__closet={clAll,clOwn,clFits,clWant,clWear,clWearFit,clUnwear,clIdle,clPack,clNameAll,clBare,clItemSheet,clFitSheet,clFitEdit,clLogToday,CL_KINDS};
