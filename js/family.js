// ================= MyFamily: members, documents, dates, health, BP & sugar =================
(function(){
'use strict';
const $=id=>document.getElementById(id);
const el=(tag,attrs,...kids)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else e.setAttribute(k,v===true?'':v);}kids.forEach(k=>{if(k!=null&&k!==false)e.append(k);});return e;};
const F={db:null,assets:null,dl:null,canWrite:true,loaded:false,members:[],docs:{},dates:{},health:{},vitals:{},editDoc:null,editDate:null,editHealth:null,pendDoc:[],pendHealth:[],who:'',view:''};
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=String(s).slice(0,10).split('-').map(Number);return new Date(y,(m||1)-1,d||1);};
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d);};
const daysTo=s=>Math.round((parse(s)-parse(today()))/864e5);
const fmtD=s=>s?parse(s).toLocaleDateString('en-CA',{day:'numeric',month:'short',year:'numeric'}):'';
const fmtDM=s=>parse(s).toLocaleDateString('en-CA',{weekday:'short',day:'numeric',month:'short'});
const nid=p=>p+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const nf=new Intl.NumberFormat('en-CA',{maximumFractionDigits:2});
const money=v=>'$'+new Intl.NumberFormat('en-CA',{maximumFractionDigits:0}).format(Math.round(v));
const memName=id=>{const m=F.members.find(x=>x.id===id);return m?m.name:'Whole family';};
const when=n=>n<0?(-n===1?'1 day overdue':-n+' days overdue'):n===0?'Today':n===1?'Tomorrow':'in '+n+' days';
function msg(id,t,bad){const m=$(id);if(!m)return;m.textContent=t||'';m.className='small '+(bad?'bad':'muted');if(t&&!bad)setTimeout(()=>{if(m.textContent===t)m.textContent='';},4000);}
function armed(btn,label,fn){if(window.MF_CAN_DELETE===false){btn.hidden=true;return;}btn.addEventListener('click',()=>{if(btn.dataset.armed!=='1'){btn.dataset.armed='1';const t=btn.textContent;btn.textContent=label;setTimeout(()=>{btn.dataset.armed='';btn.textContent=t;},4000);return;}btn.dataset.armed='';fn();});}

const DOC_TYPES=['Passport','Visa or permit','PR card','Citizenship certificate','Aadhaar','PAN card','Voter ID','SIN letter','Health card (OHIP)','Photo','Birth certificate','Marriage certificate','Domicile certificate','Name change document','Ration card',"Driver's licence",'Degree or marksheet','School report','Course or certificate','School award or activity','School photo or memento','Resume or CV','Offer or appointment letter','Employment contract','Experience or relieving letter','Confirmation letter','Increment or promotion letter','Award or appreciation','Payslip','Work travel document','Professional certificate or licence','Vaccination card','Medical report','Health insurance','Bank account','Credit card','Tax return or notice','Form 16 or TDS certificate','Tax proof or receipt','Life insurance','Lease or rental agreement','Property papers','Home or tenant insurance','Will','Car registration','Car insurance','Warranty or receipt','Other'];
const FIN_T=['Bank account','Credit card'];
function numMode(){const fin=FIN_T.includes($('dc-type').value);$('dc-num-l').hidden=fin;$('dc-last4-l').hidden=!fin;}
const noRem=d=>String(d.remind)==='0';
const CATS=[['id','Identification documents',['Passport','PR card','Citizenship certificate','Visa or permit',"Driver's licence",'Health card (OHIP)','SIN letter','Aadhaar','PAN card','Voter ID','Birth certificate','Marriage certificate','Domicile certificate','Name change document','Ration card','Photo']],['edu','Education documents',['Degree or marksheet','School report','Course or certificate','School award or activity','School photo or memento']],['vax','Vaccination documents',['Vaccination card']],['med','Medical documents',['Medical report','Health insurance']]];
const catOf=t=>{const c=CATS.find(c=>c[2].includes(t));return c?c[0]:'';};
const DATE_KINDS=[['bill','Bill due date'],['renewal','Renewal'],['birthday','Birthday'],['anniversary','Anniversary'],['appointment','Appointment'],['other','Other']];
const KIND_L=Object.fromEntries(DATE_KINDS);
const H_KINDS=['Lab report','Prescription','Doctor visit','Discharge summary','Scan / X-ray','Vaccination','Medical bill / claim'];
const COMMON_TESTS=['HbA1c','Glucose (fasting)','Total cholesterol','LDL cholesterol','HDL cholesterol','Triglycerides','Creatinine (serum)','eGFR','Haemoglobin','Vitamin D','Vitamin B12','TSH','ALT','AST','Uric acid','Ferritin','Platelets','WBC'];

// ---------- who may change what ----------
// Members see everyone, but add or change only their own records. Their own card is the one whose sign-in email
// matches, or else the family member whose first name appears earliest in their email address.
function isLimited(){return window.MF_ROLE==='member';}
function myIds(){const em=String(window.MF_EMAIL||'').toLowerCase();const ex=F.members.filter(m=>String(m.email||'').trim().toLowerCase()===em);if(ex.length)return new Set(ex.map(m=>m.id));
  const local=em.split('@')[0].replace(/[^a-z]/g,'');let best=null,bi=1e9,bl=0;
  F.members.forEach(m=>{if(m.email)return;const fn=String(m.first!=null?m.first:(m.name||'').split(' ')[0]).toLowerCase().replace(/[^a-z]/g,'');if(fn.length<3)return;const i=local.indexOf(fn);if(i<0)return;if(i<bi||(i===bi&&fn.length>bl)){best=m;bi=i;bl=fn.length;}});
  return new Set(best?[best.id]:[]);}
function canFor(memberId){return !!F.canWrite&&(!isLimited()||myIds().has(memberId));}
function canAdd(){return !!F.canWrite&&(!isLimited()||myIds().size>0);}
const OWN_ONLY='Members can change only their own records';

// ---------- members select helpers ----------
function fillMemberSelects(){
  const lim=isLimited(),mine=myIds();document.querySelectorAll('select.mf-member').forEach(s=>{const v=s.value;const fam=s.id==='dt-member'&&!lim;s.replaceChildren(...(fam?[new Option('Whole family','')]:[]),...F.members.filter(m=>!lim||mine.has(m.id)).map(m=>new Option(m.name,m.id)));if(v&&[...s.options].some(o=>o.value===v))s.value=v;else if(!fam&&F.who&&F.members.some(m=>m.id===F.who))s.value=F.who;});
  document.querySelectorAll('select.mf-who').forEach(s=>{s.replaceChildren(new Option('Everyone',''),...F.members.map(m=>new Option(m.name,m.id)));s.value=F.members.some(m=>m.id===F.who)?F.who:'';});
}
document.addEventListener('change',e=>{if(e.target.classList&&e.target.classList.contains('mf-who')){F.who=e.target.value;try{localStorage.setItem('mf-who',F.who);}catch(_){}render(F.view);}});

// ---------- occurrences ----------
function occs(it,from,to){const out=[];if(!it.date)return out;
  if(!it.repeat||it.repeat==='none'){if(it.date>=from&&it.date<=to)out.push(it.date);return out;}
  const b=parse(it.date),f=parse(from),step=it.repeat==='monthly'?1:12;
  let k=(f.getFullYear()-b.getFullYear())*12+f.getMonth()-b.getMonth();k=Math.max(0,Math.floor(k/step)*step-step);
  for(let n=k;n<k+step*40;n+=step){const tm=b.getMonth()+n,y=b.getFullYear()+Math.floor(tm/12),m=tm%12,dim=new Date(y,m+1,0).getDate();const s=ymd(new Date(y,m,Math.min(b.getDate(),dim)));if(s>to)break;if(s>=from)out.push(s);}
  return out;}
function agenda(from,to){const A=[];const W=F.who;const mine=m=>!W||!m||m===W;
  Object.entries(F.dates).forEach(([id,it])=>{if(it.deleted||!mine(it.member))return;occs(it,from,to).forEach(d=>A.push({key:'d|'+id+'|'+d,src:'date',id,date:d,title:it.title,kind:it.kind,member:it.member,amount:it.amount,done:!!(it.done&&it.done[d]),phone:it.phone,year:parse(it.date).getFullYear()}));});
  Object.entries(F.docs).forEach(([id,d])=>{if(d.deleted||!d.expiry||noRem(d)||!mine(d.member))return;if(d.expiry>=from&&d.expiry<=to)A.push({key:'x|'+id,src:'doc',id,date:d.expiry,title:(d.title||d.type)+' expires',kind:'renewal',member:d.member,done:d.doneExpiry===d.expiry});});
  F.members.forEach(m=>{if(!m.dob||!mine(m.id))return;occs({date:m.dob,repeat:'yearly'},from,to).forEach(d=>{const age=parse(d).getFullYear()-parse(m.dob).getFullYear();A.push({key:'b|'+m.id+'|'+d,src:'member',id:m.id,date:d,title:m.name+'\u2019s birthday'+(age>0?' ('+age+')':''),kind:'birthday',member:m.id,done:!!(m.done&&m.done[d])});});});
  return A.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));}
async function tick(a,val){if(!F.db||!canFor(a.member))return;
  try{if(a.src==='date'){const it=F.dates[a.id];const done={...(it.done||{})};if(val)done[a.date]=true;else delete done[a.date];F.dates[a.id]={...it,done};await F.db.doc('fdates/'+a.id).set({...it,done});}
  else if(a.src==='doc'){const d=F.docs[a.id];const nd={...d,doneExpiry:val?d.expiry:''};F.docs[a.id]=nd;await F.db.doc('fdocs/'+a.id).set(nd);}
  else if(a.src==='member'){const ms=F.members.map(m=>{if(m.id!==a.id)return m;const done={...(m.done||{})};if(val)done[a.date]=true;else delete done[a.date];return{...m,done};});F.members=ms;await saveMembers();}}
  catch(e){alertBar('Could not save: '+(e.message||e.code));}
  render(F.view);}
function alertBar(t){const s=$('status');if(!s)return;s.textContent=t;s.className='msg err';s.hidden=false;}
function gcal(a){const d=a.date.replace(/-/g,''),e=addDays(a.date,1).replace(/-/g,'');const it=a.src==='date'?F.dates[a.id]:null;const rep=a.src==='member'||a.kind==='birthday'||a.kind==='anniversary'?'yearly':it?it.repeat:'none';
  const p=new URLSearchParams({action:'TEMPLATE',text:a.title,dates:d+'/'+e,details:'From MyFamily'+(a.amount?' · about '+money(a.amount):'')});let u='https://calendar.google.com/calendar/render?'+p.toString();if(rep==='monthly')u+='&recur='+encodeURIComponent('RRULE:FREQ=MONTHLY');if(rep==='yearly')u+='&recur='+encodeURIComponent('RRULE:FREQ=YEARLY');return u;}
function waLink(phone,text){let p=String(phone||'').replace(/\D/g,'');if(!p)return null;if(p.length===10)p='1'+p;return 'https://wa.me/'+p+'?text='+encodeURIComponent(text);}
function agendaRow(a,opts){const n=daysTo(a.date);const cb=el('input',{type:'checkbox','aria-label':'Done: '+a.title});cb.checked=a.done;cb.disabled=!canFor(a.member)||!F.db;cb.addEventListener('change',()=>tick(a,cb.checked));
  const badge=el('span',{class:'due '+(a.done?'done':n<0?'over':n<=7?'soon':''),text:a.done?'Done':when(n)});
  const sub=[fmtDM(a.date),KIND_L[a.kind]||a.kind,a.member?memName(a.member):'',a.amount?money(a.amount):''].filter(Boolean).join(' · ');
  const links=el('span',{class:'row small',style:'gap:10px'},el('a',{href:gcal(a),target:'_blank',rel:'noopener',text:'Add to Google Calendar'}));
  if((a.kind==='birthday'||a.kind==='anniversary')&&a.phone){const w=waLink(a.phone,a.kind==='birthday'?'Happy birthday! Wishing you a wonderful year ahead.':'Happy anniversary! Wishing you both many more happy years together.');if(w)links.append(el('a',{href:w,target:'_blank',rel:'noopener',text:'Send WhatsApp wish'}));}
  return el('div',{class:'ag'+(a.done?' is-done':'')},(opts&&opts.noTick)?el('span',{style:'width:18px'}):cb,el('div',{style:'min-width:0;flex:1'},el('div',{class:'ag-t',text:a.title}),el('div',{class:'small muted',text:sub}),links),badge);}

// ---------- persistence ----------
async function saveMembers(){if(!F.db)return;await F.db.doc('settings/family').set({members:F.members,savedAt:new Date().toISOString()});}
async function uploadFiles(input,list,msgId){const files=[...input.files];input.value='';if(!files.length)return;if(!F.assets){msg(msgId,'File storage is not available in this view. Open the page in claude.ai as its owner to attach files.',true);return;}
  for(let f of files){if(window.MF_crop&&/^image\//.test(f.type||'')){msg(msgId,'Crop '+f.name+'…');f=await window.MF_crop(f);}if(f.size>20*1024*1024){msg(msgId,f.name+' is over 20 MB; take a smaller photo or split the PDF.',true);continue;}
    msg(msgId,'Uploading '+f.name+'…');try{const r=await F.assets.upload(f,f.type?undefined:{type:/\.pdf$/i.test(f.name)?'application/pdf':'image/jpeg'});list.push({id:r.id,name:f.name,ct:r.contentType,size:r.sizeBytes,label:window.MF_defaultLabel?window.MF_defaultLabel(list,{ct:r.contentType,name:f.name}):''});msg(msgId,'Attached '+f.name);}
    catch(e){msg(msgId,(e&&e.message)||'Upload failed',true);}}}
function fileChips(list,box,removable,title){box.replaceChildren(...list.map((f,i)=>{const pdf=/pdf/.test(f.ct||'');
  const a=el('a',{class:'chip',href:window.MF_fileUrl?window.MF_fileUrl(f):'/_blob/'+f.id,target:'_blank',rel:'noopener',title:'View '+f.name},(pdf?'PDF · ':'Image · ')+(f.label?f.label+' · ':'')+f.name);
  if(window.MF_view)a.addEventListener('click',e=>{e.preventDefault();window.MF_view(list,i,title||f.name);});
  if(!removable)return a;
  const ls=el('select',{class:'chip-label','aria-label':'What this file shows'});(window.MF_LABELS||[]).forEach(l=>ls.append(new Option(l,l,false,l===f.label)));if(f.label&&!(window.MF_LABELS||[]).includes(f.label))ls.append(new Option(f.label,f.label,true,true));
  ls.addEventListener('change',()=>{f.label=ls.value;});
  const up=el('button',{type:'button',class:'ghost small',text:'↑','aria-label':'Move up',title:'Move up'});up.disabled=i===0;up.addEventListener('click',()=>{list.splice(i-1,0,list.splice(i,1)[0]);fileChips(list,box,true,title);});
  const x=el('button',{type:'button',class:'ghost small',text:'×','aria-label':'Remove '+f.name});x.addEventListener('click',()=>{list.splice(i,1);fileChips(list,box,true,title);});return el('span',{class:'row chiprow',style:'gap:4px'},a,ls,up,x);}));}
async function dropAssets(files){if(!F.assets)return;for(const f of files||[]){try{await F.assets.delete(f.id);}catch(_){}}}

// ---------- HOME ----------

// ---------- member photos ----------
const PHOTO={};
function avatarEl(m,cls){const ini=((m.first||m.name||'?')[0]+((m.last||'')[0]||'')).toUpperCase();const a=el('span',{class:'avatar '+(cls||''),'aria-hidden':'true',text:ini});
  if(m.photo&&m.photo.id){const set=u=>{a.textContent='';a.style.backgroundImage='url("'+u+'")';a.classList.add('has-photo');};
    if(PHOTO[m.photo.id]&&PHOTO[m.photo.id].url)set(PHOTO[m.photo.id].url);
    else{if(!PHOTO[m.photo.id])PHOTO[m.photo.id]={p:(window.MF_fetchFile?window.MF_fetchFile(m.photo):Promise.reject()).then(b=>{const u=URL.createObjectURL(b);PHOTO[m.photo.id].url=u;return u;})};PHOTO[m.photo.id].p.then(set,()=>{});}}
  return a;}
function squarePhoto(file){return new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(img.width,img.height),S=Math.min(480,s);const c=document.createElement('canvas');c.width=c.height=S;
  c.getContext('2d').drawImage(img,(img.width-s)/2,Math.max(0,(img.height-s)/2-s*0.08),s,s,0,0,S,S);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('Could not read the photo')),'image/jpeg',0.86);};img.onerror=()=>rej(new Error('Could not read the photo'));img.src=u;});}
let mbPhoto; // undefined = unchanged, null = remove, Blob = new
function showPhotoPv(url,has){const pv=$('mb-photo-pv');pv.style.backgroundImage=url?'url("'+url+'")':'';pv.classList.toggle('has-photo',!!url);$('mb-photo-rm').hidden=!has;}
$('mb-photo-f').addEventListener('change',async()=>{const f=$('mb-photo-f').files[0];$('mb-photo-f').value='';if(!f)return;try{mbPhoto=await squarePhoto(f);showPhotoPv(URL.createObjectURL(mbPhoto),true);}catch(e){msg('mb-msg',e.message,true);}});
$('mb-photo-rm').addEventListener('click',()=>{mbPhoto=null;showPhotoPv('',false);});
const REL_ORDER=['Self','Spouse','Husband','Wife','Son','Daughter','Father','Mother','Brother','Sister'];
function famOrder(){return [...F.members].sort((a,b)=>{const ra=REL_ORDER.indexOf(a.relation),rb=REL_ORDER.indexOf(b.relation);const A=ra<0?99:ra,B=rb<0?99:rb;if(A!==B)return A-B;return String(a.dob||'9').localeCompare(String(b.dob||'9'));});}
async function setMemberPhoto(id,file,btn){if(!file||!F.assets)return;btn.disabled=true;btn.textContent='…';
  try{const blob=await squarePhoto(file);const m=F.members.find(x=>x.id===id);if(!m)return;const prev=m.photo;
    const r=await F.assets.upload(new File([blob],'photo-'+String(m.first||m.name||'member').toLowerCase()+'.jpg',{type:'image/jpeg'}),{type:'image/jpeg'});
    PHOTO[r.id]={url:URL.createObjectURL(blob),p:Promise.resolve()};F.members=F.members.map(x=>x.id===id?{...x,photo:{id:r.id,ct:'image/jpeg'}}:x);await saveMembers();if(prev&&prev.id)dropAssets([prev]);render(F.view||'home');}
  catch(e){alertBar('Could not save the photo: '+(e.message||e.code));btn.disabled=false;btn.textContent='📷';}}
function renderFamCards(){const box=$('hm-family');if(!box)return;box.replaceChildren();const t=today();
  const fam=window.MF_FAM_NAME||'';$('hm-fam-h').textContent=fam?fam+' family':'Our family';
  const L=famOrder();$('hm-fam-sub').textContent=F.members.length?F.members.length+(F.members.length===1?' member':' members')+' · tap a card to see their documents':'Add your family under Family to see them here.';
  const pal=['g1','g3','g5','g6','g7','g8','g2','g11'];
  L.forEach(m=>{const ci=F.members.indexOf(m)%pal.length;const nd=Object.values(F.docs).filter(d=>!d.deleted&&d.member===m.id).length;
    const ren=Object.values(F.docs).filter(d=>!d.deleted&&d.member===m.id&&d.expiry&&!noRem(d)&&daysTo(d.expiry)<=(+d.remind||60)&&d.doneExpiry!==d.expiry).length;
    let bday=null;if(m.dob){const nx=occs({date:m.dob,repeat:'yearly'},t,addDays(t,370))[0];if(nx){const n=daysTo(nx);const turns=parse(nx).getFullYear()-parse(m.dob).getFullYear();bday=n===0?'Birthday today! 🎉':'Turns '+turns+' on '+fmtDM(nx)+(n<=30?' · in '+n+(n===1?' day':' days'):'');}}
    const tob=m.tob?new Date('2000-01-01T'+m.tob).toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit'}):'';
    const facts=[['Nakshatram',m.nak,'f-nak'],['Rashi',m.rashi,'f-rashi'],['Gothram',m.gothram,'f-goth'],['Blood group',m.blood,'f-blood'],['Time of birth',tob,'f-tob']];
    const chips=el('dl',{class:'fc-facts'},...facts.map(([k,v,c])=>el('div',{class:'ff '+c+(v?'':' empty')},el('dt',{text:k}),el('dd',{text:v||'–'}))));
    const warn=ren?el('span',{class:'chip c-warn',text:'⏰ '+ren+' to renew'}):null;
    const av=el('div',{class:'fc-av'},avatarEl(m,'xl'));
    if(canFor(m.id)&&F.assets){const cam=el('button',{type:'button',class:'fc-cam',title:(m.photo&&m.photo.id?'Change ':'Add ')+m.name+'\u2019s photo','aria-label':(m.photo&&m.photo.id?'Change ':'Add ')+m.name+'\u2019s photo',text:'📷'});
      cam.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.addEventListener('change',()=>setMemberPhoto(m.id,inp.files[0],cam));inp.click();});av.append(cam);}
    const card=el('a',{class:'fam-card',href:'#docs',style:'--mc:var(--'+pal[ci]+')'},el('div',{class:'fc-band'}),av,
      el('div',{class:'fc-body'},el('div',{class:'fc-name',text:m.name}),m.relation?el('span',{class:'fc-rel',text:m.relation}):null,
        el('div',{class:'fc-age',text:m.dob?'Age '+(ageOf(m.dob)||'–')+' · Born '+fmtD(m.dob):'Birth date not added'}),bday?el('div',{class:'fc-bday',text:'🎂 '+bday}):null,chips,warn));
    card.addEventListener('click',()=>{F.who=m.id;F.cat='';try{localStorage.setItem('mf-who',F.who);}catch(_){}});
    box.append(card);});
  if(!L.length)box.append(el('a',{class:'fam-card empty',href:'#members'},el('div',{class:'fc-body'},el('div',{class:'fc-name',text:'+ Add your first family member'}))));}
function renderHome(){const t=today();
  const A=agenda(addDays(t,-60),addDays(t,7)).filter(a=>(!a.done||a.date>=t)&&!(a.date<t&&(a.kind==='birthday'||a.kind==='anniversary')));
  const due=A.filter(a=>a.date<=addDays(t,7)&&!(a.done&&a.date<t));
  const box=$('hm-due');box.replaceChildren(...due.map(a=>agendaRow(a)));
  if(!due.length)box.append(el('p',{class:'muted',style:'margin:0',text:F.loaded?(Object.keys(F.dates).length||F.members.length||Object.keys(F.docs).length?'Nothing overdue and nothing due in the next 7 days.':'Nothing here yet. Start with Family, then add documents and dates.'):'Loading…'}));
  const more=agenda(addDays(t,8),addDays(t,90));$('hm-more-sum').textContent='Show more dates ('+more.length+' in the next 3 months)';$('hm-more').replaceChildren(...more.map(a=>agendaRow(a)));$('hm-more-wrap').hidden=!more.length;
  const bd=agenda(t,addDays(t,365)).filter(a=>a.kind==='birthday'||a.kind==='anniversary');$('hm-bdays').replaceChildren(...(bd.length?bd.slice(0,8).map(a=>agendaRow(a)):[el('p',{class:'muted small',style:'margin:0',text:'None yet. Add birth dates under Family, or add birthdays and anniversaries of relatives and friends under Dates.'})]));
  const ren=Object.entries(F.docs).filter(([,d])=>!d.deleted&&d.expiry&&(!F.who||d.member===F.who)&&!noRem(d)&&daysTo(d.expiry)<=(+d.remind||60)&&d.doneExpiry!==d.expiry).sort((a,b)=>a[1].expiry.localeCompare(b[1].expiry));
  $('hm-docs').replaceChildren(...(ren.length?ren.map(([id,d])=>agendaRow({key:'x|'+id,src:'doc',id,date:d.expiry,title:(d.title||d.type)+(daysTo(d.expiry)<0?' expired':' expires'),kind:'renewal',member:d.member,done:false})):[el('p',{class:'muted small',style:'margin:0',text:'Nothing to renew soon.'})]));
  renderFamCards();
}

// ---------- MEMBERS ----------
let editMember=null;
function ageOf(dob){if(!dob)return null;const d=parse(dob),n=new Date();let y=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))y--;
  if(y<0)return null;if(y>=2)return y+' years';let mo=(n.getFullYear()-d.getFullYear())*12+n.getMonth()-d.getMonth();if(n.getDate()<d.getDate())mo--;return mo<1?'Under 1 month':mo+(mo===1?' month':' months');}
function showAge(){$('mb-age').textContent=ageOf($('mb-dob').value)||'–';}
$('mb-dob').addEventListener('input',showAge);
function renderMembers(){const b=$('mb-body');b.replaceChildren();
  F.members.forEach(m=>{const nd=Object.values(F.docs).filter(d=>!d.deleted&&d.member===m.id).length,nh=Object.values(F.health).filter(d=>!d.deleted&&d.member===m.id).length;
    const ed=el('button',{type:'button',class:'ghost small',text:'Edit'});ed.disabled=!canFor(m.id);if(ed.disabled&&isLimited())ed.title=OWN_ONLY;ed.addEventListener('click',()=>{editMember=m.id;$('mb-email').value=m.email||'';$('mb-first').value=m.first!=null?m.first:(m.name||'').split(' ')[0];$('mb-last').value=m.last!=null?m.last:(m.name||'').split(' ').slice(1).join(' ');$('mb-addr').value=m.address||'';$('mb-height').value=m.height||'';$('mb-weight').value=m.weight||'';$('mb-marks').value=m.marks||'';$('mb-tob').value=m.tob||'';$('mb-gothram').value=m.gothram||'';$('mb-rashi').value=m.rashi||'';$('mb-nak').value=m.nak||'';$('mb-about').value=m.about||'';setTimeout(showAge,0);mbPhoto=undefined;showPhotoPv('',!!(m.photo&&m.photo.id));if(m.photo&&m.photo.id&&window.MF_fetchFile)(PHOTO[m.photo.id]&&PHOTO[m.photo.id].url?Promise.resolve(PHOTO[m.photo.id].url):window.MF_fetchFile(m.photo).then(b=>URL.createObjectURL(b))).then(u=>showPhotoPv(u,true),()=>{});$('mb-rel').value=m.relation||'Other';$('mb-dob').value=m.dob||'';$('mb-blood').value=m.blood||'';$('mb-save').textContent='Save changes';$('mb-form-h').textContent='Edit '+m.name;$('mb-form').hidden=false;$('mb-form').scrollIntoView({behavior:'smooth',block:'start'});$('mb-first').focus();});
    const rm=el('button',{type:'button',class:'ghost small',text:'Remove'});rm.disabled=!F.canWrite||isLimited()||nd+nh>0;rm.title=nd+nh?'Move or delete this person\u2019s documents and health records first':'';
    armed(rm,'Press again to remove',async()=>{F.members=F.members.filter(x=>x.id!==m.id);await saveMembers();render('members');});
    const pal=['g1','g3','g5','g6','g7','g8','g2','g11'];const ci=F.members.indexOf(m)%pal.length;const ini=((m.first||m.name||'?')[0]+((m.last||'')[0]||'')).toUpperCase();
    const tobTxt=m.tob?new Date('2000-01-01T'+m.tob).toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit'}):'–';const dash=v=>v?String(v):'–';
    b.append(el('tr',{style:'--mc:var(--'+pal[ci]+')'},
      el('td',{class:'stick'},el('div',{class:'mbname'},avatarEl(m),el('div',{style:'min-width:0'},el('b',{text:m.name}),el('div',{class:'small muted',text:m.address||'No address yet'})))),
      el('td',{class:'g-birth'},m.relation?el('span',{class:'pill rel',text:m.relation}):'–'),
      el('td',{class:'g-birth'},el('div',{class:'age',text:ageOf(m.dob)||'–'}),m.dob?el('div',{class:'small muted',text:fmtD(m.dob)}):null),
      el('td',{class:'g-birth',text:tobTxt}),
      el('td',{class:'g-birth'},m.blood?el('span',{class:'pill blood',text:m.blood}):'–'),
      el('td',{class:'g-body n',text:m.height?m.height+' cm':'–'}),el('td',{class:'g-body n',text:m.weight?m.weight+' kg':'–'}),el('td',{class:'g-body wrapcell',text:dash(m.marks)}),
      el('td',{class:'g-astro',text:dash(m.gothram)}),el('td',{class:'g-astro',text:dash(m.rashi)}),el('td',{class:'g-astro',text:dash(m.nak)}),
      el('td',{class:'g-about wrapcell small',text:dash(m.about)}),
      el('td',{class:'g-rec n'},el('a',{href:'#docs',class:'count',text:String(nd)})),el('td',{class:'g-rec n'},el('a',{href:'#health',class:'count',text:String(nh)})),
      el('td',null,el('span',{class:'row',style:'gap:4px;flex-wrap:nowrap'},ed,rm))));});
  if(!F.members.length)b.append(el('tr',null,el('td',{colspan:'15',class:'muted',text:'No family members yet. Press + Add member and start with yourself.'})));
  const sg=$('mb-suggest');const owners=(window.MF_owners?window.MF_owners():[]).filter(n=>!F.members.some(m=>m.name.toLowerCase().startsWith(n.toLowerCase())));
  sg.replaceChildren();if(owners.length&&F.canWrite&&!isLimited()){sg.append(el('span',{class:'muted',text:'From your bank accounts:'}));owners.forEach(n=>{const bt=el('button',{type:'button',class:'ghost small',text:'+ '+n});bt.addEventListener('click',async()=>{F.members.push({id:nid('m'),name:n,first:n,last:'',address:'',relation:'Other'});await saveMembers();render('members');});sg.append(bt);});}
  sg.hidden=!sg.children.length;$('mb-save').disabled=!F.canWrite;$('mb-new').disabled=!F.canWrite||isLimited();$('mb-email').disabled=isLimited();}
$('mb-form').addEventListener('submit',async e=>{e.preventDefault();const first=$('mb-first').value.trim(),last=$('mb-last').value.trim();if(!first)return;const name=[first,last].filter(Boolean).join(' ');const rec={name,first,last,email:isLimited()?((F.members.find(x=>x.id===editMember)||{}).email||''):$('mb-email').value.trim().toLowerCase(),address:$('mb-addr').value.trim(),height:+$('mb-height').value||'',weight:+$('mb-weight').value||'',marks:$('mb-marks').value.trim(),tob:$('mb-tob').value,gothram:$('mb-gothram').value.trim(),rashi:$('mb-rashi').value,nak:$('mb-nak').value,about:$('mb-about').value.trim(),relation:$('mb-rel').value,dob:$('mb-dob').value,blood:$('mb-blood').value};
  const prev=editMember?(F.members.find(m=>m.id===editMember)||{}).photo:null;
  if(mbPhoto instanceof Blob){if(!F.assets){msg('mb-msg','Photo storage is not available here.',true);return;}try{msg('mb-msg','Saving photo…');const r=await F.assets.upload(new File([mbPhoto],'photo-'+first.toLowerCase()+'.jpg',{type:'image/jpeg'}),{type:'image/jpeg'});rec.photo={id:r.id,ct:'image/jpeg'};PHOTO[r.id]={url:URL.createObjectURL(mbPhoto),p:Promise.resolve()};if(prev&&prev.id)dropAssets([prev]);}catch(err){msg('mb-msg','Could not save the photo: '+(err.message||err.code),true);return;}}
  else if(mbPhoto===null){rec.photo=null;if(prev&&prev.id)dropAssets([prev]);}
  mbPhoto=undefined;
  if(editMember)F.members=F.members.map(m=>m.id===editMember?{...m,...rec}:m);else F.members.push({id:nid('m'),...rec});
  try{await saveMembers();msg('mb-msg','Saved');}catch(err){msg('mb-msg','Could not save: '+(err.message||err.code),true);}resetMember();render('members');});
function resetMember(){editMember=null;mbPhoto=undefined;showPhotoPv('',false);$('mb-form').reset();$('mb-age').textContent='–';$('mb-form').hidden=true;$('mb-form-h').textContent='Add a family member';$('mb-save').textContent='Add member';}
$('mb-cancel').addEventListener('click',resetMember);
$('mb-new').addEventListener('click',()=>{resetMember();$('mb-form').hidden=false;$('mb-first').focus();});

// ---------- DOCUMENTS ----------
function openDocForm(id){if(!F.members.length){location.hash='#members';alertBar('Add a family member first.');return;}F.editDoc=id||null;const d=id?F.docs[id]:{};
  $('dc-form-h').textContent=id?'Edit document':'Add document';fillMemberSelects();$('dc-member').value=d.member||F.who||F.members[0].id;$('dc-type').value=d.type||'Passport';
  $('dc-title').value=d.title||'';$('dc-name').value=d.nameOn||'';$('dc-last4').value=d.last4||'';$('dc-num').value=d.number||'';setTimeout(numMode,0);$('dc-issued').value=d.issued||'';$('dc-expiry').value=d.expiry||'';$('dc-remind').value=d.remind==null||d.remind===''?'0':String(d.remind);$('dc-notes').value=d.notes||'';$('dc-details').value=(d.details||[]).map(r=>r[0]+': '+r[1]).join('\n');
  F.pendDoc=[...(d.files||[])];fileChips(F.pendDoc,$('dc-files'),true);$('dc-form').hidden=false;$('dc-member').focus();}
$('dc-new').addEventListener('click',()=>openDocForm(null));
$('dc-cancel').addEventListener('click',()=>{$('dc-form').hidden=true;});
$('dc-file').addEventListener('change',async()=>{await uploadFiles($('dc-file'),F.pendDoc,'dc-msg');fileChips(F.pendDoc,$('dc-files'),true);});
$('dc-type').addEventListener('change',numMode);
$('dc-last4').addEventListener('input',()=>{const v=$('dc-last4').value.replace(/[^0-9A-Za-z]/g,'').slice(-4);if(v!==$('dc-last4').value)$('dc-last4').value=v;});
$('dc-form').addEventListener('submit',async e=>{e.preventDefault();if(!F.db)return;if(isLimited()&&!canFor($('dc-member').value)){alertBar(OWN_ONLY+'.');return;}const id=F.editDoc||nid('doc');const old=F.docs[id]||{};
  const rec={member:$('dc-member').value,type:$('dc-type').value,title:$('dc-title').value.trim(),nameOn:$('dc-name').value.trim(),last4:FIN_T.includes($('dc-type').value)?$('dc-last4').value.trim():'',number:FIN_T.includes($('dc-type').value)?'':$('dc-num').value.trim(),issued:$('dc-issued').value,expiry:$('dc-expiry').value,remind:+$('dc-remind').value,notes:$('dc-notes').value.trim(),details:parseDetails($('dc-details').value),files:F.pendDoc,doneExpiry:old.doneExpiry===$('dc-expiry').value?old.doneExpiry:'',createdAt:old.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
  const gone=(old.files||[]).filter(f=>!F.pendDoc.some(p=>p.id===f.id));
  try{await F.db.doc('fdocs/'+id).set(rec);F.docs[id]=rec;await dropAssets(gone);$('dc-form').hidden=true;msg('dc-msg','');render('docs');}catch(err){msg('dc-msg','Could not save: '+(err.message||err.code),true);}});
function numRow(n){const masked=n.length>4?'•••• '+n.slice(-4):n;const v=el('span',{class:'docnum',text:masked});let shown=false;
  const sb=el('button',{type:'button',class:'ghost small',text:'Show'});sb.addEventListener('click',()=>{shown=!shown;v.textContent=shown?n:masked;sb.textContent=shown?'Hide':'Show';});
  const cb=el('button',{type:'button',class:'ghost small',text:'Copy'});cb.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(n);cb.textContent='Copied';}catch(_){v.textContent=n;sb.textContent='Hide';shown=true;}setTimeout(()=>cb.textContent='Copy',1500);});
  return el('div',{class:'row small',style:'gap:6px;align-items:center;margin-top:4px'},el('span',{class:'muted',text:'No.'}),v,sb,cb);}
function parseDetails(t){return String(t||'').split('\n').map(l=>{const i=l.indexOf(':');return i>0?[l.slice(0,i).trim(),l.slice(i+1).trim()]:null;}).filter(r=>r&&r[0]&&r[1]).slice(0,40);}
function detailsBox(rows){if(!rows||!rows.length)return null;const dl=el('dl',{class:'dkv'});rows.forEach(r=>dl.append(el('dt',{text:r[0]}),el('dd',{text:r[1]})));
  return dl;}
// ---------- import: a MyFamily import file holds documents with their details and cropped scans ----------
let IMP=null;
// an earlier import may have saved a type this version did not know yet as 'Other'; re-importing moves it
function fixType(d){if(!d.key||!DOC_TYPES.includes(d.type)||d.type==='Other')return null;const ex=Object.entries(F.docs).filter(([,x])=>x.importKey===d.key&&x.type==='Other');return ex.length?ex:null;}
function b64Blob(b64,type){const bin=atob(b64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type});}
$('dc-import').addEventListener('click',()=>$('dc-import-f').click());
$('dc-import-f').addEventListener('change',async()=>{const f=$('dc-import-f').files[0];$('dc-import-f').value='';if(!f)return;
  try{const j=JSON.parse(await f.text());if(j.format!=='myfamily-docs'||!Array.isArray(j.docs))throw new Error('This is not a MyFamily import file.');IMP=j;}catch(e){alertBar(e.message||'Could not read that file.');return;}
  fillMemberSelects();const want=String(IMP.member||'').toLowerCase();const m=F.members.find(m=>(m.first||m.name||'').toLowerCase()===want)||F.members.find(m=>(m.name||'').toLowerCase().includes(want));const ims=$('dc-imp-member');if(m)ims.value=m.id;else{ims.prepend(new Option('Choose who these are for'+(want?' ('+IMP.member+' is not under Family)':''),''));ims.value='';}
  const have=new Set(Object.values(F.docs).map(d=>d.importKey).filter(Boolean));
  $('dc-imp-h').textContent='Import '+IMP.docs.length+' documents';
  $('dc-imp-list').replaceChildren(el('ul',{style:'margin:0;padding-left:18px'},...IMP.docs.map(d=>el('li',{text:(d.title||d.type)+(d.files&&d.files.length?' · '+d.files.length+(d.files.length>1?' pictures':' picture'):'')+(have.has(d.key)?(fixType(d)?' (already imported, will be moved to '+d.type+')':' (already imported, will be skipped)'):'')}))));
  msg('dc-imp-msg','');$('dc-imp-go').disabled=false;$('dc-imp').hidden=false;$('dc-imp').scrollIntoView({block:'nearest'});});
$('dc-imp-cancel').addEventListener('click',()=>{$('dc-imp').hidden=true;IMP=null;});
$('dc-imp-go').addEventListener('click',async()=>{if(!IMP||!F.db)return;if(!F.assets){msg('dc-imp-msg','File storage is not available.',true);return;}
  const member=$('dc-imp-member').value;if(!member){msg('dc-imp-msg','Choose the person these documents belong to. Add them under Family first if they are not listed.',true);return;}const have=new Set(Object.values(F.docs).map(d=>d.importKey).filter(Boolean));$('dc-imp-go').disabled=true;let n=0,skip=0;
  let moved=0;
  try{for(const d of IMP.docs){if(have.has(d.key)){const ex=fixType(d);if(ex){for(const [k,x] of ex){x.type=d.type;x.updatedAt=new Date().toISOString();await F.db.doc('fdocs/'+k).set(x);moved++;}}else skip++;continue;}msg('dc-imp-msg','Saving '+(d.title||d.type)+'…');const files=[];
      for(const x of d.files||[]){const file=new File([b64Blob(x.data,x.ct)],x.name,{type:x.ct});const r=await F.assets.upload(file,{type:x.ct});files.push({id:r.id,name:x.name,ct:r.contentType,size:r.sizeBytes,label:x.label||''});}
      const id=nid('doc');const now=new Date().toISOString();
      const rec={member,type:DOC_TYPES.includes(d.type)?d.type:'Other',title:d.title||'',nameOn:d.nameOn||'',last4:'',number:d.number||'',issued:d.issued||'',expiry:d.expiry||'',remind:+(d.remind||0),notes:d.notes||'',details:(d.details||[]).slice(0,40),files,doneExpiry:'',importKey:d.key||'',createdAt:now,updatedAt:now};
      await F.db.doc('fdocs/'+id).set(rec);F.docs[id]=rec;n++;}
    msg('dc-imp-msg','Imported '+n+' documents'+(moved?', moved '+moved+' to the right section':'')+(skip?', skipped '+skip+' already there':'')+'.');IMP=null;render('docs');setTimeout(()=>{$('dc-imp').hidden=true;},2500);}
  catch(e){msg('dc-imp-msg','Stopped after '+n+' documents: '+(e.message||e.code)+'. Import the same file again to finish; finished ones are skipped.',true);$('dc-imp-go').disabled=false;}});
// sections (top level) with sub-groups; section keys match the Home widgets
const SECT=[['id','Identification',[['Passports and visas',['Passport','Visa or permit','PR card','Citizenship certificate']],['Identity cards',['Aadhaar','PAN card','Voter ID','SIN letter','Health card (OHIP)','Photo']],['Certificates',['Birth certificate','Marriage certificate','Domicile certificate','Name change document','Ration card']],['Driving licences',["Driver's licence"]]]],
  ['edu','Education',[['Degrees and diplomas',['Degree or marksheet']],['School',['School report']],['Courses and certificates',['Course or certificate']],['Awards and activities',['School award or activity']],['Photos and mementos',['School photo or memento']]]],
  ['pro','Professional',[['Certifications and licences',['Professional certificate or licence']],['Offers and appointments',['Offer or appointment letter','Employment contract']],['Confirmations, increments and promotions',['Confirmation letter','Increment or promotion letter']],['Awards and appreciation',['Award or appreciation']],['Relieving and service',['Experience or relieving letter']],['Resumes, payslips and other work papers',['Resume or CV','Payslip','Work travel document']]]],
  ['vax','Vaccination',[['',['Vaccination card']]]],
  ['med','Medical',[['',['Medical report','Health insurance']]]],
  ['fin','Financial',[['Income tax',['Tax return or notice','Form 16 or TDS certificate','Tax proof or receipt']],['Bank accounts and cards',['Bank account','Credit card']],['Insurance',['Life insurance']]]],
  ['home','Home and vehicle',[['',['Lease or rental agreement','Property papers','Home or tenant insurance','Will','Car registration','Car insurance','Warranty or receipt']]]],
  ['other','Other',[['',['Other']]]]];
$('dc-type').replaceChildren(...SECT.map(x=>{const g=document.createElement('optgroup');g.label=x[1];x[2].forEach(sg=>sg[1].forEach(t=>g.append(new Option(t,t))));return g;}));
function placeOf(t){for(let i=0;i<SECT.length;i++)for(let j=0;j<SECT[i][2].length;j++){const k=SECT[i][2][j][1].indexOf(t);if(k>=0)return[i,j,k];}return[SECT.length-1,0,99];}
function renderDocs(){const q=$('dc-q').value.trim().toLowerCase();const list=$('dc-list');list.replaceChildren();
  const cf=$('dc-catf');if(cf)cf.hidden=true;
  if(F.cat&&!SECT.some(x=>x[0]===F.cat))F.cat='';
  const base=Object.entries(F.docs).filter(([,d])=>!d.deleted&&(!F.who||d.member===F.who)&&(!q||[d.type,d.title,d.nameOn,d.notes,d.number,memName(d.member),...(d.details||[]).flat()].join(' ').toLowerCase().includes(q)))
    .sort((a,b)=>{const A=placeOf(a[1].type),B=placeOf(b[1].type);return A[0]-B[0]||A[1]-B[1]||A[2]-B[2]||memName(a[1].member).localeCompare(memName(b[1].member))||String(b[1].issued||'').localeCompare(String(a[1].issued||''))||String(b[1].title||'').localeCompare(String(a[1].title||''),undefined,{numeric:true});});
  const sc={};base.forEach(([,d])=>{const k=SECT[placeOf(d.type)[0]][0];sc[k]=(sc[k]||0)+1;});
  const rows=base.filter(([,d])=>!F.cat||SECT[placeOf(d.type)[0]][0]===F.cat);
  // person tabs: one per family member
  let pt=$('dc-ptabs');if(!pt){pt=el('div',{id:'dc-ptabs',class:'ptabs',role:'tablist','aria-label':'Family members'});list.before(pt);}
  const all=Object.values(F.docs).filter(d=>!d.deleted);const pc={};all.forEach(d=>{pc[d.member]=(pc[d.member]||0)+1;});
  const ptab=(id,label,n)=>{const on=(F.who||'')===id;const b=el('button',{type:'button',role:'tab',class:'ptab'+(on?' on':''),'aria-selected':String(on)},el('span',{text:label}),el('span',{class:'ptab-n',text:String(n||0)}));
    b.addEventListener('click',()=>{F.who=id;try{localStorage.setItem('mf-who',F.who);}catch(_){}document.querySelectorAll('select.mf-who').forEach(x=>x.value=id);renderDocs();});return b;};
  pt.replaceChildren(ptab('','Everyone',all.length),...F.members.map(m=>ptab(m.id,m.first||m.name,pc[m.id])));
  const wl=$('dc-who');if(wl&&wl.closest('label'))wl.closest('label').hidden=F.members.length>0;
  // section tabs
  let gf=$('dc-grpf');if(!gf){gf=el('div',{id:'dc-grpf',class:'row dgchips',role:'group','aria-label':'Document sections'});list.before(gf);}
  const chip=(k,label,n)=>{const b=el('button',{type:'button',class:'dgchip'+(F.cat===k?' on':'')+(n?'':' empty'),text:label+' '+(n||0)});b.setAttribute('aria-pressed',String(F.cat===k));b.addEventListener('click',()=>{F.cat=k;renderDocs();});return b;};
  gf.replaceChildren(chip('','All',base.length),...SECT.map(x=>chip(x[0],x[1],sc[x[0]])));
  if(F.cat&&!rows.length){const x=SECT.find(x=>x[0]===F.cat);const add=el('button',{type:'button',text:'+ Add '+x[1].toLowerCase()+' document'});add.disabled=!canAdd();
    add.addEventListener('click',()=>{openDocForm(null);$('dc-type').value=x[2][0][1][0];numMode();});
    list.append(el('div',{class:'empty-sec'},el('p',{class:'muted',style:'margin:0 0 8px',text:'No '+x[1].toLowerCase()+' documents'+(F.who?' for '+memName(F.who):'')+' yet.'}),add));}
  let lastS=null,lastG=null;
  rows.forEach(([id,d])=>{const P=placeOf(d.type);const S=SECT[P[0]];const G=S[2][P[1]][0];
    if(S[0]!==lastS){lastS=S[0];lastG=null;list.append(el('h3',{class:'dsec',text:S[1]+' documents ('+sc[S[0]]+')'}));}
    if(G&&G!==lastG){lastG=G;list.append(el('h4',{class:'dgrp',text:G}));}const n=d.expiry?daysTo(d.expiry):null;const st=n==null?null:n<0?['over','Expired '+fmtD(d.expiry)]:!noRem(d)&&n<=(+d.remind||60)?['soon','Expires '+fmtD(d.expiry)+' ('+when(n)+')']:['ok','Valid to '+fmtD(d.expiry)];
    const ed=el('button',{type:'button',class:'ghost small',text:'Edit'});ed.disabled=!canFor(d.member);if(ed.disabled&&isLimited())ed.title=OWN_ONLY;ed.addEventListener('click',()=>openDocForm(id));
    const del=el('button',{type:'button',class:'ghost small',text:'Delete'});del.disabled=!canFor(d.member);armed(del,'Press again to delete',async()=>{try{await F.db.doc('fdocs/'+id).delete();await dropAssets(d.files);delete F.docs[id];render('docs');}catch(e){alertBar('Could not delete: '+(e.message||e.code));}});
    const fb=el('div',{class:'row',style:'gap:6px'});fileChips(d.files||[],fb,false,(d.title||d.type)+' · '+memName(d.member));const pv=(d.files||[]).length&&window.MF_inline?window.MF_inline(d.files,(d.title||d.type)+' · '+memName(d.member)):null;
    list.append(el('article',{class:'card'},el('div',{class:'row',style:'justify-content:space-between;gap:6px'},el('div',null,el('div',{class:'ag-t',text:d.title||d.type}),el('div',{class:'small muted',text:[memName(d.member),d.title?d.type:'',d.last4?'ending '+d.last4:''].filter(Boolean).join(' · ')}),d.number?numRow(d.number):null),st?el('span',{class:'due '+st[0],text:st[1]}):null),
      d.nameOn||d.issued?el('div',{class:'small',text:[d.nameOn?'Name: '+d.nameOn:'',d.issued?'Issued '+fmtD(d.issued):''].filter(Boolean).join(' · ')}):null,d.notes?el('div',{class:'small muted',text:d.notes}):null,detailsBox(d.details),pv,fb,el('div',{class:'row',style:'gap:4px'},ed,del)));});
  if(!rows.length&&!F.cat)list.append(el('p',{class:'muted',style:'margin:0',text:F.loaded?(q?'No document matches.':'No documents yet. Press + Add document.'):'Loading…'}));
  $('dc-new').disabled=!canAdd();$('dc-import').hidden=!F.canWrite||isLimited();}
$('dc-q').addEventListener('input',()=>renderDocs());

// ---------- DATES ----------
$('dt-kind').replaceChildren(...DATE_KINDS.map(([v,l])=>new Option(l,v)));$('dt-kindf').append(...DATE_KINDS.map(([v,l])=>new Option(l,v)));
$('dt-kind').addEventListener('change',()=>{const k=$('dt-kind').value;if(k==='birthday'||k==='anniversary'||k==='renewal')$('dt-repeat').value='yearly';else if(k==='appointment')$('dt-repeat').value='none';else if(k==='bill')$('dt-repeat').value='monthly';});
function openDateForm(id,pre){F.editDate=id||null;const d=id?F.dates[id]:(pre||{});$('dt-form-h').textContent=id?'Edit date':'Add date';fillMemberSelects();
  $('dt-title').value=d.title||'';$('dt-kind').value=d.kind||'bill';$('dt-member').value=d.member||'';$('dt-date').value=d.date||today();$('dt-repeat').value=d.repeat||'monthly';$('dt-amount').value=d.amount||'';$('dt-phone').value=d.phone||'';$('dt-notes').value=d.notes||'';
  $('dt-form').hidden=false;$('dt-title').focus();}
$('dt-new').addEventListener('click',()=>openDateForm(null));
$('dt-cancel').addEventListener('click',()=>{$('dt-form').hidden=true;});
$('dt-form').addEventListener('submit',async e=>{e.preventDefault();if(!F.db)return;if(isLimited()&&!canFor($('dt-member').value)){alertBar(OWN_ONLY+'.');return;}const id=F.editDate||nid('dt');const old=F.dates[id]||{};
  const rec={title:$('dt-title').value.trim(),kind:$('dt-kind').value,member:$('dt-member').value,date:$('dt-date').value,repeat:$('dt-repeat').value,amount:+$('dt-amount').value||0,phone:$('dt-phone').value.trim(),notes:$('dt-notes').value.trim(),done:old.done||{},src:old.src||'',createdAt:old.createdAt||new Date().toISOString()};
  try{await F.db.doc('fdates/'+id).set(rec);F.dates[id]=rec;$('dt-form').hidden=true;render('dates');}catch(err){msg('dt-msg','Could not save: '+(err.message||err.code),true);}});
function nextOcc(it){const t=today();const o=occs(it,t,addDays(t,800));return o[0]||(it.repeat==='none'?it.date:null);}
function renderDates(){const kf=$('dt-kindf').value;const b=$('dt-body');b.replaceChildren();
  const rows=Object.entries(F.dates).filter(([,d])=>!d.deleted&&(!kf||d.kind===kf)&&(!F.who||!d.member||d.member===F.who)).map(([id,d])=>[id,d,nextOcc(d)]).sort((a,b)=>(a[2]||'9').localeCompare(b[2]||'9'));
  rows.forEach(([id,d,nx])=>{const n=nx?daysTo(nx):null;const ed=el('button',{type:'button',class:'ghost small',text:'Edit'});ed.disabled=!canFor(d.member);if(ed.disabled&&isLimited())ed.title=OWN_ONLY;ed.addEventListener('click',()=>openDateForm(id));
    const del=el('button',{type:'button',class:'ghost small',text:'Delete'});del.disabled=!canFor(d.member);armed(del,'Press again',async()=>{try{await F.db.doc('fdates/'+id).delete();delete F.dates[id];render('dates');}catch(e){alertBar('Could not delete: '+(e.message||e.code));}});
    const a={src:'date',id,date:nx||d.date,title:d.title,kind:d.kind,amount:d.amount};
    b.append(el('tr',{'data-next':nx||'9'},el('td',null,el('div',{text:nx?fmtDM(nx):fmtD(d.date)}),n!=null?el('div',{class:'small '+(n<0?'bad':n<=7?'warn':'muted'),text:when(n)}):null),el('td',null,el('b',{text:d.title}),d.notes?el('div',{class:'small muted',text:d.notes}):null),el('td',{text:KIND_L[d.kind]||d.kind}),el('td',{text:d.member?memName(d.member):'Whole family'}),
      el('td',{text:d.repeat==='monthly'?'Monthly':d.repeat==='yearly'?'Yearly':'Once'}),el('td',{class:'n',text:d.amount?money(d.amount):''}),el('td',null,el('span',{class:'row',style:'gap:4px;flex-wrap:nowrap'},el('a',{class:'small',href:gcal(a),target:'_blank',rel:'noopener',text:'Google Calendar'}),ed,del))));});
  F.members.filter(m=>m.dob&&(!kf||kf==='birthday')&&(!F.who||m.id===F.who)).forEach(m=>{const it={date:m.dob,repeat:'yearly'};const nx=nextOcc(it);const n=nx?daysTo(nx):null;const age=nx?parse(nx).getFullYear()-parse(m.dob).getFullYear():0;
    const tr=el('tr',{'data-next':nx||'9'},el('td',null,el('div',{text:nx?fmtDM(nx):fmtD(m.dob)}),n!=null?el('div',{class:'small '+(n<=7?'warn':'muted'),text:when(n)}):null),el('td',null,el('b',{text:m.name+'\u2019s birthday'+(age>0?' ('+age+')':'')}),el('div',{class:'small muted',text:'Born '+fmtD(m.dob)+' · change it under Family'})),el('td',{text:'Birthday'}),el('td',{text:m.name}),el('td',{text:'Yearly'}),el('td',{class:'n'}),
      el('td',null,el('a',{class:'small',href:gcal({src:'member',id:m.id,date:nx||m.dob,title:m.name+'\u2019s birthday',kind:'birthday'}),target:'_blank',rel:'noopener',text:'Google Calendar'})));
    const after=[...b.children].find(r=>(r.dataset.next||'9')>(nx||'9'));b.insertBefore(tr,after||null);rows.push(null);});
  if(!rows.length)b.append(el('tr',null,el('td',{colspan:'7',class:'muted',text:F.loaded?'No dates yet. Press + Add date, or add bills from the list below.':'Loading…'})));
  // suggestions from statements
  const sg=window.MF_bills?window.MF_bills():[];const have=new Set(Object.values(F.dates).filter(d=>!d.deleted).map(d=>d.src).filter(Boolean));const sb=$('dt-sugg');sb.replaceChildren();
  sg.filter(s=>!have.has(s.key)).forEach(s=>{const add=el('button',{type:'button',class:'ghost small',text:'Add reminder'});add.disabled=!F.canWrite||isLimited()||!F.db;
    add.addEventListener('click',async()=>{const t=today();const d=parse(t);let due=new Date(d.getFullYear(),d.getMonth(),Math.min(s.day,28));if(ymd(due)<t)due=new Date(d.getFullYear(),d.getMonth()+1,Math.min(s.day,28));
      const id=nid('dt');const rec={title:s.name,kind:'bill',member:'',date:ymd(due),repeat:'monthly',amount:Math.round(s.amount),phone:'',notes:'From statements: '+s.cat,done:{},src:s.key,createdAt:new Date().toISOString()};try{await F.db.doc('fdates/'+id).set(rec);F.dates[id]=rec;render('dates');}catch(e){alertBar('Could not save: '+(e.message||e.code));}});
    sb.append(el('tr',null,el('td',null,el('b',{text:s.name})),el('td',{text:s.cat}),el('td',{class:'n',text:String(s.day)}),el('td',{class:'n',text:money(s.amount)}),el('td',{class:'n',text:String(s.months)}),el('td',null,add)));});
  $('dt-sugg-wrap').hidden=!sb.children.length;$('dt-new').disabled=!canAdd();renderFound();}
$('dt-kindf').addEventListener('change',()=>renderDates());
// birthdays and anniversaries read from saved documents
const MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function docDate(v){v=String(v||'').trim();if(/x/i.test(v.slice(0,5)))return null;let y,m,d,r;const ok=()=>y>1900&&y<2100&&m>=1&&m<=12&&d>=1&&d<=new Date(y,m,0).getDate()?y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'):null;
  if(r=v.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/)){y=+r[1];m=+r[2];d=+r[3];return ok();}
  if(r=v.match(/^(\d{4})[-\/. ]([A-Za-z]{3})[A-Za-z]*[-\/. ](\d{1,2})/)){y=+r[1];m=MON[r[2].toLowerCase()];d=+r[3];return ok();}
  if(r=v.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/)){d=+r[1];m=+r[2];y=+r[3];if(m>12&&d<=12){const t=d;d=m;m=t;}return ok();}
  if(r=v.match(/^(\d{1,2})(?:st|nd|rd|th)?[-\/. ]+([A-Za-z]{3})[A-Za-z]*[-\/., ]+(\d{4})/)){d=+r[1];m=MON[r[2].toLowerCase()];y=+r[3];return ok();}
  if(r=v.match(/^([A-Za-z]{3})[A-Za-z]*[ .]+(\d{1,2}),?\s+(\d{4})/)){m=MON[r[1].toLowerCase()];d=+r[2];y=+r[3];return ok();}
  return null;}
function vote(arr){const c={};arr.forEach(x=>{c[x.date]=c[x.date]||{date:x.date,n:0,from:[]};c[x.date].n++;if(!c[x.date].from.includes(x.from))c[x.date].from.push(x.from);});return Object.values(c).sort((a,b)=>b.n-a.n)[0]||null;}
function foundDates(){const out=[];const docs=Object.values(F.docs).filter(d=>!d.deleted);
  const ids=new Set(F.members.map(m=>m.id));const nm=x=>String(x||'').toLowerCase().replace(/[^a-z ]/g,' ');
  const firsts=F.members.map(m=>[m.id,nm(m.first||(m.name||'').split(' ')[0]).trim()]).filter(x=>x[1]);
  const named=d=>{const who=' '+nm([d.nameOn,...(d.details||[]).filter(([k])=>/^(name|name \(as written\)|full name|holder|student'?s? name|name of (the )?(child|pupil|holder|student))$/i.test(String(k).trim())).map(r=>r[1])].join(' '))+' ';let best=null,pos=1e9;firsts.forEach(([id,f])=>{const k=who.indexOf(' '+f+' ');if(k>=0&&k<pos){pos=k;best=id;}});return best;};
  const ownerOf=(d,m)=>(named(d)||(ids.has(d.member)?d.member:null))===m.id;
  F.foundStatus=[];
  F.members.forEach(m=>{const c=[];docs.filter(d=>ownerOf(d,m)).forEach(d=>(d.details||[]).forEach(([k,v])=>{if(/^(date of birth|dob|birth date|born on|d\.?o\.?b\.?)$/i.test(String(k).trim())){const x=docDate(v);if(x)c.push({date:x,from:d.title||d.type});}}));
    const best=vote(c);if(!best){if(!m.dob)F.foundStatus.push({m,text:'No birth date found in '+m.name+'\u2019s documents. Add it with Edit under Family.'});return;}if(best.date===m.dob)return;out.push({key:'dob|'+m.id,kind:'birthday',member:m,date:best.date,from:best.from,title:m.name+'\u2019s birthday',note:m.dob?'Family list has '+fmtD(m.dob):''});});
  const an={};docs.filter(d=>/marriage|wedding/i.test(d.type||'')).forEach(d=>(d.details||[]).forEach(([k,v])=>{if(/(date of marriage|marriage date|married on|wedding date|marriage in effect|date of wedding)/i.test(k)){const x=docDate(v);if(x){(an[x]=an[x]||{date:x,members:[],from:[]});const txt=' '+nm([d.nameOn,...(d.details||[]).filter(([k])=>/^(husband|wife|bride|bridegroom|groom|spouse)/i.test(String(k).trim())).map(r=>r[1])].join(' '))+' ';const hit=firsts.filter(([,f])=>txt.includes(' '+f+' ')).map(([id])=>id);(hit.length?hit:(ids.has(d.member)?[d.member]:[])).forEach(id=>{if(!an[x].members.includes(id))an[x].members.push(id);});if(!an[x].from.includes(d.title||d.type))an[x].from.push(d.title||d.type);}}}));
  const md=x=>x.slice(5);const have=Object.values(F.dates).filter(d=>!d.deleted&&d.kind==='anniversary');
  Object.values(an).forEach(a=>{if(have.some(d=>d.src==='anniv|'+a.date||md(d.date)===md(a.date)))return;const names=a.members.map(id=>(F.members.find(m=>m.id===id)||{}).first||memName(id)).filter(Boolean);
    out.push({key:'anniv|'+a.date,kind:'anniversary',date:a.date,from:a.from,title:(names.length?names.join(' and ')+'\u2019s ':'')+'wedding anniversary',note:''});});
  return out;}
async function addFound(f){if(f.kind==='birthday'){F.members=F.members.map(m=>m.id===f.member.id?{...m,dob:f.date}:m);await saveMembers();}
  else{const id=nid('dt');const rec={title:f.title,kind:'anniversary',member:'',date:f.date,repeat:'yearly',amount:0,phone:'',notes:'From '+f.from.join(', '),done:{},src:f.key,createdAt:new Date().toISOString()};await F.db.doc('fdates/'+id).set(rec);F.dates[id]=rec;}}
function renderFound(){const b=$('dt-found');if(!b)return;const L=foundDates();b.replaceChildren();
  L.forEach(f=>{const add=el('button',{type:'button',class:'ghost small',text:f.kind==='birthday'?(f.member.dob?'Use this date':'Add birthday'):'Add anniversary'});add.disabled=!canFor(f.member.id)||!F.db;
    add.addEventListener('click',async()=>{add.disabled=true;try{await addFound(f);render('dates');}catch(e){add.disabled=false;alertBar('Could not save: '+(e.message||e.code));}});
    b.append(el('tr',null,el('td',null,el('b',{text:f.title}),f.note?el('div',{class:'small warn',text:f.note}):null),el('td',{text:fmtD(f.date)}),el('td',{class:'small muted',text:f.from.join(', ')}),el('td',null,add)));});
  (F.foundStatus||[]).forEach(x=>b.append(el('tr',null,el('td',null,el('b',{text:x.m.name+'\u2019s birthday'})),el('td',{class:'muted',text:'–'}),el('td',{class:'small muted',text:x.text}),el('td',null,el('a',{class:'small',href:'#members',text:'Open Family'})))));
  $('dt-found-wrap').hidden=!b.children.length;$('dt-found-all').disabled=!F.canWrite||isLimited()||!F.db||!L.some(f=>!(f.kind==='birthday'&&f.member.dob));}
$('dt-found-all').addEventListener('click',async()=>{const L=foundDates().filter(f=>!(f.kind==='birthday'&&f.member.dob));$('dt-found-all').disabled=true;let n=0;
  try{const bd=L.filter(f=>f.kind==='birthday');if(bd.length){F.members=F.members.map(m=>{const f=bd.find(x=>x.member.id===m.id);return f?{...m,dob:f.date}:m;});await saveMembers();n+=bd.length;}
    for(const f of L.filter(f=>f.kind!=='birthday')){await addFound(f);n++;}msg('dt-found-msg','Added '+n+(n===1?' date':' dates'));}catch(e){msg('dt-found-msg','Could not save: '+(e.message||e.code),true);}render('dates');});

function csvCell(v){v=v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
async function saveCsv(name,rows,msgEl){const data=rows.map(r=>r.map(csvCell).join(',')).join('\n');if(!F.dl){alertBar('Downloads are not available in this view.');return;}try{await F.dl.save({filename:name,data});}catch(e){if(e&&e.code!=='declined')alertBar('Could not save the file: '+(e.message||e.code));}}
$('dt-csv').addEventListener('click',()=>saveCsv('myfamily-dates.csv',[['Title','Kind','For','Date','Repeats','Next','Amount','Notes'],...Object.values(F.dates).filter(d=>!d.deleted).map(d=>[d.title,KIND_L[d.kind]||d.kind,d.member?memName(d.member):'Whole family',d.date,d.repeat,nextOcc(d)||'',d.amount||'',d.notes||''])]));

// ---------- HEALTH ----------
$('hl-kind').replaceChildren(...H_KINDS.map(k=>new Option(k,k)));$('hl-kindf').append(...H_KINDS.map(k=>new Option(k,k)));
function testRow(t){t=t||{};const mk=(cls,val,attrs)=>el('input',Object.assign({type:cls==='name'||cls==='unit'?'text':'number',step:'any',class:'t-'+cls,value:val==null?'':String(val)},attrs||{}));
  const x=el('button',{type:'button',class:'ghost small',text:'×','aria-label':'Remove test'});const tr=el('tr',null,el('td',null,mk('name',t.name,{list:'hl-testnames',style:'width:170px',placeholder:'e.g. HbA1c'})),el('td',{class:'n'},mk('value',t.value,{style:'width:80px'})),el('td',null,mk('unit',t.unit,{style:'width:80px',placeholder:'mg/dL'})),el('td',{class:'n'},mk('lo',t.lo,{style:'width:70px'})),el('td',{class:'n'},mk('hi',t.hi,{style:'width:70px'})),el('td',null,x));
  x.addEventListener('click',()=>tr.remove());return tr;}
function testNames(){const s=new Set(COMMON_TESTS);Object.values(F.health).forEach(h=>(h.tests||[]).forEach(t=>t.name&&s.add(t.name)));return [...s].sort();}
function openHealthForm(id){if(!F.members.length){location.hash='#members';alertBar('Add a family member first.');return;}F.editHealth=id||null;const h=id?F.health[id]:{};$('hl-form-h').textContent=id?'Edit health record':'Add health record';fillMemberSelects();
  $('hl-member').value=h.member||F.who||F.members[0].id;$('hl-kind').value=h.kind||'Lab report';$('hl-date').value=h.date||today();$('hl-title').value=h.title||'';$('hl-doctor').value=h.doctor||'';$('hl-notes').value=h.notes||'';
  $('hl-testnames').replaceChildren(...testNames().map(n=>el('option',{value:n})));$('hl-tests').replaceChildren(...((h.tests&&h.tests.length?h.tests:[{}]).map(testRow)));
  F.pendHealth=[...(h.files||[])];fileChips(F.pendHealth,$('hl-files'),true);$('hl-form').hidden=false;$('hl-member').focus();}
$('hl-new').addEventListener('click',()=>openHealthForm(null));$('hl-cancel').addEventListener('click',()=>{$('hl-form').hidden=true;});
$('hl-addtest').addEventListener('click',()=>{$('hl-tests').append(testRow());});
$('hl-file').addEventListener('change',async()=>{await uploadFiles($('hl-file'),F.pendHealth,'hl-msg');fileChips(F.pendHealth,$('hl-files'),true);});
$('hl-form').addEventListener('submit',async e=>{e.preventDefault();if(!F.db)return;if(isLimited()&&!canFor($('hl-member').value)){alertBar(OWN_ONLY+'.');return;}const id=F.editHealth||nid('h');const old=F.health[id]||{};
  const num=v=>v===''||v==null?null:+v;const tests=[...$('hl-tests').querySelectorAll('tr')].map(tr=>({name:tr.querySelector('.t-name').value.trim(),value:num(tr.querySelector('.t-value').value),unit:tr.querySelector('.t-unit').value.trim(),lo:num(tr.querySelector('.t-lo').value),hi:num(tr.querySelector('.t-hi').value)})).filter(t=>t.name&&t.value!=null);
  const rec={member:$('hl-member').value,kind:$('hl-kind').value,date:$('hl-date').value,title:$('hl-title').value.trim(),doctor:$('hl-doctor').value.trim(),notes:$('hl-notes').value.trim(),tests,files:F.pendHealth,createdAt:old.createdAt||new Date().toISOString()};
  const gone=(old.files||[]).filter(f=>!F.pendHealth.some(p=>p.id===f.id));
  try{await F.db.doc('fhealth/'+id).set(rec);F.health[id]=rec;await dropAssets(gone);$('hl-form').hidden=true;render('health');}catch(err){msg('hl-msg','Could not save: '+(err.message||err.code),true);}});
const flag=t=>t.hi!=null&&t.value>t.hi?'H':t.lo!=null&&t.value<t.lo?'L':'';
function renderHealth(){const kf=$('hl-kindf').value;const list=$('hl-list');list.replaceChildren();
  const rows=Object.entries(F.health).filter(([,h])=>!h.deleted&&(!F.who||h.member===F.who)&&(!kf||h.kind===kf)).sort((a,b)=>b[1].date.localeCompare(a[1].date));
  rows.forEach(([id,h])=>{const ed=el('button',{type:'button',class:'ghost small',text:'Edit'});ed.disabled=!canFor(h.member);if(ed.disabled&&isLimited())ed.title=OWN_ONLY;ed.addEventListener('click',()=>openHealthForm(id));
    const del=el('button',{type:'button',class:'ghost small',text:'Delete'});del.disabled=!canFor(h.member);armed(del,'Press again to delete',async()=>{try{await F.db.doc('fhealth/'+id).delete();await dropAssets(h.files);delete F.health[id];render('health');}catch(e){alertBar('Could not delete: '+(e.message||e.code));}});
    const fb=el('div',{class:'row',style:'gap:6px'});fileChips(h.files||[],fb,false,(h.title||h.kind)+' · '+memName(h.member));const pv=(h.files||[]).length&&window.MF_inline?window.MF_inline(h.files,(h.title||h.kind)+' · '+memName(h.member)):null;
    const tests=(h.tests||[]).length?el('div',{class:'row small',style:'gap:4px 14px'},...h.tests.map(t=>{const f=flag(t);return el('span',{class:f?'bad':''},t.name+' ',el('b',{text:nf.format(t.value)+(t.unit?' '+t.unit:'')+(f?' '+f:'')}));})):null;
    list.append(el('article',{class:'card'},el('div',{class:'row',style:'justify-content:space-between;gap:6px'},el('div',null,el('div',{class:'ag-t',text:h.title||h.kind}),el('div',{class:'small muted',text:[fmtD(h.date),memName(h.member),h.title?h.kind:'',h.doctor].filter(Boolean).join(' · ')}))),tests,h.notes?el('div',{class:'small muted',text:h.notes}):null,pv,fb,el('div',{class:'row',style:'gap:4px'},ed,del)));});
  if(!rows.length)list.append(el('p',{class:'muted',style:'margin:0',text:F.loaded?'No health records yet. Press + Add record.':'Loading…'}));
  $('hl-new').disabled=!canAdd();renderTrends();}
$('hl-kindf').addEventListener('change',()=>renderHealth());
function renderTrends(){const who=$('tr-who').value;const pts={};Object.values(F.health).forEach(h=>{if(h.deleted||(who&&h.member!==who))return;(h.tests||[]).forEach(t=>{(pts[t.name]=pts[t.name]||[]).push({date:h.date,...t});});});
  const names=Object.keys(pts).sort();const ts=$('tr-test');const cur=ts.value;ts.replaceChildren(...names.map(n=>new Option(n+' ('+pts[n].length+')',n)));if(names.includes(cur))ts.value=cur;
  const P=(pts[ts.value]||[]).sort((a,b)=>a.date.localeCompare(b.date));const lo=P.map(p=>p.lo).filter(v=>v!=null).pop(),hi=P.map(p=>p.hi).filter(v=>v!=null).pop();
  $('tr-chart').replaceChildren(P.length?lineChart([{pts:P.map(p=>({x:p.date,y:p.value,lab:fmtD(p.date)+': '+nf.format(p.value)+' '+(p.unit||'')+(flag(p)?' '+flag(p):'')})),color:'var(--accent)'}],{band:[lo,hi]}):el('p',{class:'muted small',style:'margin:0',text:'Add a lab report with test results to see trends here.'}));
  const tb=$('tr-body');tb.replaceChildren(...[...P].reverse().map(p=>{const f=flag(p);return el('tr',null,el('td',{text:fmtD(p.date)}),el('td',{class:'n'+(f?' bad':''),text:nf.format(p.value)+(p.unit?' '+p.unit:'')}),el('td',{text:p.lo!=null||p.hi!=null?(p.lo!=null?nf.format(p.lo):'')+' – '+(p.hi!=null?nf.format(p.hi):''):''}),el('td',{class:f?'bad':'',text:f==='H'?'High':f==='L'?'Low':''}));}));}
$('tr-test').addEventListener('change',renderTrends);$('tr-who').addEventListener('change',renderTrends);

// ---------- chart ----------
function lineChart(series,o){o=o||{};const W=640,H=230,L=44,R=12,T=12,B=28;const all=series.flatMap(s=>s.pts);const xs=[...new Set(all.map(p=>p.x))].sort();
  let ys=all.map(p=>p.y);if(o.band)o.band.forEach(v=>{if(v!=null)ys.push(v);});if(o.lines)o.lines.forEach(v=>ys.push(v));let y0=Math.min(...ys),y1=Math.max(...ys);if(y0===y1){y0-=1;y1+=1;}const pd=(y1-y0)*.12;y0-=pd;y1+=pd;
  const tx=x=>{const a=parse(xs[0]).getTime(),b=parse(xs[xs.length-1]).getTime();return L+(b===a?(W-L-R)/2:(parse(x).getTime()-a)/(b-a)*(W-L-R));};const ty=y=>T+(1-(y-y0)/(y1-y0))*(H-T-B);
  const ns='http://www.w3.org/2000/svg';const S=(t,a)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);return e;};
  const svg=S('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':o.label||'Chart'});
  if(o.band&&o.band[0]!=null&&o.band[1]!=null)svg.append(S('rect',{x:L,y:ty(o.band[1]),width:W-L-R,height:Math.max(0,ty(o.band[0])-ty(o.band[1])),fill:'var(--ok-soft)'}));
  (o.lines||[]).forEach(v=>svg.append(S('line',{x1:L,x2:W-R,y1:ty(v),y2:ty(v),stroke:'var(--muted-bar)','stroke-dasharray':'4 4'})));
  for(let i=0;i<=4;i++){const v=y0+(y1-y0)*i/4;const y=ty(v);svg.append(S('line',{x1:L,x2:W-R,y1:y,y2:y,stroke:'var(--line)'}));const t=S('text',{x:L-6,y:y+4,'text-anchor':'end'});t.textContent=nf.format(Math.round(v*10)/10);svg.append(t);}
  const step=Math.max(1,Math.ceil(xs.length/6));xs.forEach((x,i)=>{if(i%step&&i!==xs.length-1)return;const t=S('text',{x:tx(x),y:H-8,'text-anchor':'middle'});t.textContent=parse(x).toLocaleDateString('en-CA',{month:'short',year:'2-digit'});svg.append(t);});
  series.forEach(s=>{const P=s.pts.slice().sort((a,b)=>a.x.localeCompare(b.x));if(P.length>1)svg.append(S('polyline',{points:P.map(p=>tx(p.x)+','+ty(p.y)).join(' '),fill:'none',stroke:s.color,'stroke-width':2}));
    P.forEach(p=>{const c=S('circle',{cx:tx(p.x),cy:ty(p.y),r:3.5,fill:s.color});const tt=S('title',{});tt.textContent=p.lab||String(p.y);c.append(tt);svg.append(c);});});
  return svg;}

// ---------- BP & SUGAR ----------
const toMg=v=>v*18.016;
function localNow(){const d=new Date();return ymd(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes());}
$('vt-at').value=localNow();
try{const u=localStorage.getItem('mf-sugar-unit');if(u)$('vt-unit').value=u;}catch(_){}
$('vt-unit').addEventListener('change',()=>{try{localStorage.setItem('mf-sugar-unit',$('vt-unit').value);}catch(_){}renderVitals();});
$('vt-who').addEventListener('change',()=>renderVitals());
$('vt-form').addEventListener('submit',async e=>{e.preventDefault();if(!F.db)return;const who=$('vt-who').value;if(!who){msg('vt-msg','Pick the person first.',true);return;}
  const n=id=>$(id).value===''?null:+$(id).value;const unit=$('vt-unit').value;let sg=n('vt-sugar');if(sg!=null&&unit==='mgdl')sg=Math.round(sg/18.016*10)/10;
  const rec={member:who,at:$('vt-at').value,sys:n('vt-sys'),dia:n('vt-dia'),pulse:n('vt-pulse'),sugar:sg,sugarWhen:sg!=null?$('vt-when').value:'',createdAt:new Date().toISOString()};
  if(rec.sys==null&&rec.sugar==null){msg('vt-msg','Type a BP or a sugar reading.',true);return;}if((rec.sys==null)!==(rec.dia==null)){msg('vt-msg','Type both BP numbers.',true);return;}
  const id=nid('v');try{await F.db.doc('fvitals/'+id).set(rec);F.vitals[id]=rec;['vt-sys','vt-dia','vt-pulse','vt-sugar'].forEach(x=>$(x).value='');$('vt-at').value=localNow();msg('vt-msg','Saved');renderVitals();}catch(err){msg('vt-msg','Could not save: '+(err.message||err.code),true);}});
function sugarTxt(v){if(v==null)return '';return $('vt-unit').value==='mgdl'?Math.round(toMg(v))+' mg/dL':nf.format(v)+' mmol/L';}
function renderVitals(){const who=$('vt-who').value;const unit=$('vt-unit').value;const V=Object.entries(F.vitals).filter(([,v])=>!v.deleted&&v.member===who).sort((a,b)=>b[1].at.localeCompare(a[1].at));
  const since=addDays(today(),-30);const r30=V.map(x=>x[1]).filter(v=>v.at.slice(0,10)>=since);const avg=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
  const bp=r30.filter(v=>v.sys!=null),fs=r30.filter(v=>v.sugar!=null&&v.sugarWhen==='fasting'),os=r30.filter(v=>v.sugar!=null&&v.sugarWhen!=='fasting');
  const as=avg(bp.map(v=>v.sys)),ad=avg(bp.map(v=>v.dia)),ap=avg(bp.filter(v=>v.pulse!=null).map(v=>v.pulse)),af=avg(fs.map(v=>v.sugar)),ao=avg(os.map(v=>v.sugar));
  const tile=(lab,big,note,cls)=>el('div',{class:'panel tile'},el('div',{class:'lab',text:lab}),el('div',{class:'big '+(cls||''),text:big}),el('div',{class:'note',text:note}));
  $('vt-tiles').replaceChildren(tile('BP, 30-day average',as?Math.round(as)+'/'+Math.round(ad):'–',bp.length+' readings',as?(as>=135||ad>=85?'warn':'ok'):''),tile('Pulse, average',ap?String(Math.round(ap)):'–','beats a minute'),
    tile('Fasting sugar, average',af!=null?sugarTxt(af):'–',fs.length+' readings',af!=null?(af>7||af<4?'warn':'ok'):''),tile('Other sugar, average',ao!=null?sugarTxt(ao):'–',os.length+' readings',ao!=null?(ao>10?'warn':'ok'):''));
  const last=V.slice(0,60).map(x=>x[1]).reverse();const bpP=last.filter(v=>v.sys!=null);
  $('vt-bp').replaceChildren(bpP.length?lineChart([{pts:bpP.map(v=>({x:v.at.slice(0,10),y:v.sys,lab:v.at.replace('T',' ')+': '+v.sys+'/'+v.dia})),color:'var(--bad)'},{pts:bpP.map(v=>({x:v.at.slice(0,10),y:v.dia,lab:v.at.replace('T',' ')+': '+v.sys+'/'+v.dia})),color:'var(--sky)'}],{lines:[135,85],label:'Blood pressure'}):el('p',{class:'muted small',style:'margin:0',text:'No BP readings yet.'}));
  const sgP=last.filter(v=>v.sugar!=null);const cv=v=>unit==='mgdl'?Math.round(toMg(v)):v;
  $('vt-sg').replaceChildren(sgP.length?lineChart([{pts:sgP.map(v=>({x:v.at.slice(0,10),y:cv(v.sugar),lab:v.at.replace('T',' ')+': '+sugarTxt(v.sugar)+' ('+v.sugarWhen+')'})),color:'var(--income)'}],{band:unit==='mgdl'?[72,126]:[4,7],label:'Sugar'}):el('p',{class:'muted small',style:'margin:0',text:'No sugar readings yet.'}));
  const b=$('vt-body');b.replaceChildren(...V.slice(0,200).map(([id,v])=>{const del=el('button',{type:'button',class:'ghost small',text:'Delete'});del.disabled=!canFor(v.member);armed(del,'Press again',async()=>{try{await F.db.doc('fvitals/'+id).delete();delete F.vitals[id];renderVitals();}catch(e){alertBar('Could not delete: '+(e.message||e.code));}});
    return el('tr',null,el('td',{text:parse(v.at).toLocaleDateString('en-CA',{day:'numeric',month:'short',year:'numeric'})+', '+v.at.slice(11,16)}),el('td',{class:'n'+(v.sys>=135||v.dia>=85?' warn':''),text:v.sys!=null?v.sys+'/'+v.dia:''}),el('td',{class:'n',text:v.pulse!=null?String(v.pulse):''}),el('td',{class:'n',text:sugarTxt(v.sugar)}),el('td',{text:v.sugarWhen||''}),el('td',null,del));}));
  if(!V.length)b.append(el('tr',null,el('td',{colspan:'6',class:'muted',text:F.members.length?'No readings for this person yet.':'Add a family member first.'})));
  $('vt-save').disabled=!canFor(who)||!who;}
$('vt-csv').addEventListener('click',()=>{const who=$('vt-who').value;saveCsv('bp-sugar-'+memName(who).toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.csv',[['Date and time','BP upper','BP lower','Pulse','Sugar (mmol/L)','Sugar (mg/dL)','Taken'],...Object.values(F.vitals).filter(v=>!v.deleted&&v.member===who).sort((a,b)=>a.at.localeCompare(b.at)).map(v=>[v.at.replace('T',' '),v.sys??'',v.dia??'',v.pulse??'',v.sugar??'',v.sugar!=null?Math.round(toMg(v.sugar)):'',v.sugarWhen||''])]);});

// ---------- quick-add links on Home ----------
document.querySelectorAll('a[data-add]').forEach(a=>a.addEventListener('click',()=>{const k=a.dataset.add;setTimeout(()=>{if(k==='doc')openDocForm(null);if(k==='date')openDateForm(null);if(k==='health')openHealthForm(null);if(k==='vital')$('vt-sys').focus();},50);}));

// ---------- render + boot ----------
function render(view){F.view=view;fillMemberSelects();
  if(view==='home')renderHome();if(view==='members')renderMembers();if(view==='docs')renderDocs();if(view==='dates')renderDates();if(view==='health')renderHealth();if(view==='vitals')renderVitals();}
window.MF={render,views:['home','members','docs','dates','health','vitals']};
{const h=(location.hash||'').slice(1)||'home';if(window.MF.views.includes(h))render(h);}
try{F.who=localStorage.getItem('mf-who')||'';}catch(_){}
(async()=>{const use=n=>window.claude&&window.claude.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
  const db=await use('db');if(!db)return;F.db=db;
  try{const u=await use('user');if(u){const c=await u.can('data.write');if(c===false)F.canWrite=false;}}catch(_){}
  use('assets').then(a=>{F.assets=a;});use('downloads').then(d=>{F.dl=d;});
  let pending=5;const done=()=>{if(--pending<=0)F.loaded=true;if(window.MF.views.includes(F.view))render(F.view);};
  const coll=(name,key)=>{let first=true;db.collection(name).limit(1000).onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());F[key]=o;if(first){first=false;done();}else if(window.MF.views.includes(F.view))render(F.view);},e=>{alertBar('Could not read '+name+': '+(e&&e.message||e));(window.MF_ERRS=window.MF_ERRS||[]).push(name+': '+(e&&e.message||e));if(first){first=false;done();}});};
  coll('fdocs','docs');coll('fdates','dates');coll('fhealth','health');coll('fvitals','vitals');
  let first=true;db.doc('settings/family').onSnapshot(s=>{F.members=(s.exists&&s.data().members)||[];if(first){first=false;done();}else if(window.MF.views.includes(F.view))render(F.view);},e=>{alertBar('Could not read the family list: '+(e&&e.message||e));(window.MF_ERRS=window.MF_ERRS||[]).push('settings: '+(e&&e.message||e));if(first){first=false;done();}});
})();
})();
