// Sign-in, families, roles and user management for MyFamily.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const el=(tag,attrs,...kids)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v);}kids.forEach(k=>{if(k!=null&&k!==false)e.append(k);});return e;};
const ROLE_L={admin:'Admin',super:'Super User',member:'Member'};
const APP_URL=location.origin+location.pathname;
const ls={get:k=>{try{return localStorage.getItem(k);}catch(_){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}},del:k=>{try{localStorage.removeItem(k);}catch(_){}}};
const X={be:null,me:null,root:null,registry:null,regFile:null,families:[],fam:null,role:null};
window.MF_X=X;

function gateMsg(t,bad){const m=$('gate-msg');m.textContent=t||'';m.className='small '+(bad?'bad':'muted');}
function showGate(mode){gateMsg('');$('gate').hidden=false;$('app').hidden=true;$('gate-signin').hidden=mode!=='signin';$('gate-setup').hidden=mode!=='setup';$('gate-wait').hidden=mode!=='wait';}

// ---------- discovery ----------
async function findRoot(){const r=await X.be.findByProp('mfRoot','1');return r.find(f=>f.mimeType==='application/vnd.google-apps.folder'||f.mimeType==='folder')||r[0]||null;}
// Several roles.json files can exist (e.g. two devices saving at once): merge their people, keep the newest file for saving.
async function readRoles(folderId){const kids=(await X.be.children(folderId)).filter(k=>k.name==='roles.json').sort((a,b)=>String(b.modifiedTime||'').localeCompare(String(a.modifiedTime||'')));
  if(!kids.length)return{file:null,data:{users:[]}};let data=null;const byEmail=new Map();
  for(const f of kids){let d=null;try{d=await X.be.readJson(f.id);}catch(_){}if(!d)continue;if(!data)data=d;
    (d.users||[]).forEach(u=>{const e=String(u.email||'').trim().toLowerCase();if(e&&!byEmail.has(e))byEmail.set(e,{...u,email:e});});}
  data=data||{};data.users=[...byEmail.values()];return{file:kids[0],data};}
async function writeRoles(fam){const body={family:{name:fam.name},users:fam.users,savedAt:new Date().toISOString(),savedBy:X.me.email};
  if(fam.rolesFile)await X.be.writeJson(fam.rolesFile.id,body);else fam.rolesFile=await X.be.createJson('roles.json',fam.id,body,{mfRoles:'1'});}
async function loadFamily(folder){const r=await readRoles(folder.id);return{id:folder.id,name:(r.data.family&&r.data.family.name)||folder.name.replace(/^MyFamily - /,''),users:r.data.users||[],rolesFile:r.file};}
async function saveRegistry(){const body={...X.registry,savedAt:new Date().toISOString(),savedBy:X.me.email};if(X.regFile)await X.be.writeJson(X.regFile.id,body);else X.regFile=await X.be.createJson('registry.json',X.root.id,body,{mfRegistry:'1'});}

function waitDiag(x){let d=$('wait-diag');if(!d){d=el('p',{id:'wait-diag',class:'small muted',style:'margin:0;font-size:11px;word-break:break-word'});$('gate-wait-t').after(d);}
  d.textContent='Details for support: version '+(window.MF_VER||'?')+', signed in as '+(X.me&&X.me.email)+', Drive access: '+(X.be.scopeInfo?X.be.scopeInfo():'?')+(x?', '+x:'');}
async function resolve(){
  gateMsg('Looking for your family…');
  X.root=await findRoot().catch(()=>null);
  if(X.root){const kids=await X.be.children(X.root.id);X.regFile=kids.find(k=>k.name==='registry.json')||null;X.registry=X.regFile?await X.be.readJson(X.regFile.id):null;
    if(X.registry&&(X.registry.admins||[]).includes(X.me.email)){X.role='admin';
      const folders=kids.filter(k=>/folder/.test(k.mimeType||'')&&k.appProperties&&k.appProperties.mfFamily==='1');
      X.families=await Promise.all(folders.map(loadFamily));return true;}}
  // not an admin: find families shared with this person
  const seen=new Map();
  try{(await X.be.findByProp('mfFamily','1')).forEach(f=>seen.set(f.id,f));}catch(_){}
  const join=(location.hash.match(/join=([\w-]+)/)||[])[1];const saved=ls.get('mf-fam');
  let joinErr='';for(const id of [join,saved].filter(Boolean)){if(seen.has(id))continue;try{const f=await X.be.get(id);seen.set(f.id,f);}catch(e){if(id===join)joinErr=e.message||String(e);}}
  const fams=[];let notListed='';for(const f of seen.values()){try{const fam=await loadFamily(f);const u=fam.users.find(u=>u.email===X.me.email);if(u){fam.myRole=u.role;fams.push(fam);}else if(f.id===join||f.id===saved){
      // The Admin shared the folder with this person in Drive but the people list missed them: Drive sharing is the real lock, so let them in as a Member.
      let g=null;try{g=await X.be.get(f.id);}catch(_){}
      if(g&&g.capabilities&&g.capabilities.canEdit){fam.myRole='member';fam.users.push({email:X.me.email,name:X.me.name||'',role:'member',addedAt:new Date().toISOString(),addedBy:'drive-share'});fams.push(fam);}else notListed=fam.name;}}catch(e){if(f.id===join)joinErr=e.message||String(e);}}
  X.families=fams;if(fams.length)return true;
  const canGrant=X.be.requestShared&&!X.be.hasShared();$('wait-grant').hidden=$('wait-grant-t').hidden=!canGrant;
  if(join){showGate('wait');let t='This invite link could not be opened with '+X.me.email+'. ';
    if(notListed)t+='The folder opened, but '+X.me.email+' is not on the list of people in '+notListed+'. Ask the Admin to add this exact email address.';
    else if(canGrant)t+=X.be.askedShared&&X.be.askedShared()?'Google did not give MyFamily access to the shared folder. Press the button below again, and this time tick the Google Drive box.':'Press the button below once so MyFamily can open the folder your Admin shared with you.';
    else t+='Make sure you signed in with the email address the invite was sent to, and that the Admin has added it. If you just got the invite, wait a minute and press Try again.'+(joinErr?' (Google said: '+joinErr+')':'');
    $('gate-wait-t').textContent=t;waitDiag('invite '+join.slice(0,6)+'…, folder '+(seen.has(join)?'found':'not found')+(notListed?', email not in family list':'')+(joinErr?', error: '+joinErr:''));return false;}
  if(X.root){showGate('wait');$('gate-wait-t').textContent='You are signed in as '+X.me.email+', but no family has been shared with you yet. Ask the family Admin to add you, then open the invite link from their email.';waitDiag('');return false;}
  showGate('setup');return false;
}

async function setupAdmin(){const name=$('setup-family').value.trim()||'My family';$('setup-go').disabled=true;gateMsg('Creating your MyFamily folder…');
  try{X.root=await X.be.mkdir('MyFamily',null,{mfRoot:'1'});X.registry={app:'MyFamily',version:1,admins:[X.me.email],createdAt:new Date().toISOString()};X.regFile=null;await saveRegistry();
    const fam=await createFamily(name);X.role='admin';X.families=[fam];ls.set('mf-fam',fam.id);start();}
  catch(e){if(e.code==='scope')showGate('signin');gateMsg(e.message,true);$('setup-go').disabled=false;}}
async function createFamily(name){const f=await X.be.mkdir('MyFamily - '+name,X.root.id,{mfFamily:'1'});const fam={id:f.id,name,users:[{email:X.me.email,name:X.me.name,role:'super',addedAt:new Date().toISOString()}],rolesFile:null};await writeRoles(fam);return fam;}

// ---------- start the app ----------
async function start(){
  if(window.MF_LOCK){$('gate').hidden=true;await window.MF_LOCK.gate(X.me.email,()=>{X.be.signOut();ls.del('mf-be');location.hash='';location.reload();});}
  const want=ls.get('mf-fam');X.fam=X.families.find(f=>f.id===want)||X.families[0];ls.set('mf-fam',X.fam.id);
  const myRole=X.role==='admin'?'admin':(X.fam.users.find(u=>u.email===X.me.email)||{}).role||'member';X.famRole=myRole;
  window.MF_FAM_NAME=X.fam.name;  window.MF_ROLE=myRole;window.MF_EMAIL=X.me.email;window.MF_CAN_DELETE=myRole!=='member';document.body.dataset.role=myRole;
  window.MF_fileUrl=f=>X.be.fileUrl(f.id);
  window.MF_fetchFile=f=>X.be.blob(f.id);
  const store=window.MF_createStore({be:X.be,folderId:X.fam.id,role:myRole,email:X.me.email,name:X.me.name,shareWith:X.fam.users.map(u=>u.email).filter(e=>e&&e!==X.me.email)});
  window.claude={use:store.use};
  if(/join=/.test(location.hash))history.replaceState(null,'',location.pathname+'#home');
  $('gate').hidden=true;$('app').hidden=false;renderBar();addSupport();
  ['js/tracker.js','js/family.js'].forEach(src=>{const s=document.createElement('script');s.src=src+'?v='+(window.MF_VER||'1');s.async=false;document.body.append(s);});
}
function renderBar(){const bar=$('whobar');bar.replaceChildren();
  if(X.families.length>1){const sel=el('select',{'aria-label':'Family',id:'fam-switch'});X.families.forEach(f=>sel.append(new Option(f.name,f.id,false,f.id===X.fam.id)));sel.addEventListener('change',()=>{ls.set('mf-fam',sel.value);location.reload();});bar.append(sel);}
  else bar.append(el('span',{class:'fam-name',text:X.fam.name,title:'Family folder '+X.fam.id.slice(0,6)}));
  bar.append(el('span',{class:'role-badge',text:ROLE_L[X.famRole]||X.famRole}),el('span',{class:'who',text:X.me.email}),window.MF_LOCK?el('button',{type:'button',class:'ghost small',text:'Lock',title:'Lock MyFamily now',onclick:()=>window.MF_LOCK.lockNow()}):null,el('button',{type:'button',class:'ghost small',text:'Sign out',onclick:()=>{X.be.signOut();ls.del('mf-be');location.hash='';location.reload();}}));
  const nav=document.querySelector('a[data-view="admin"]');if(nav)nav.textContent=X.famRole==='admin'?'Admin':'Users';
  if(nav&&X.famRole==='member')nav.remove();
}

// ---------- support details (what this account can see in the family folder) ----------
async function supportDetails(){const L=[];const add=t=>L.push(t);
  add('Version '+(window.MF_VER||'?')+' · '+X.me.email+' · role '+X.famRole+' · Drive access: '+(X.be.scopeInfo?X.be.scopeInfo():'?'));
  add('Family '+X.fam.name+' · folder '+X.fam.id.slice(0,6)+'… · people on list: '+X.fam.users.length);
  try{const kids=await X.be.children(X.fam.id);add('Files in folder: '+kids.length);
    kids.slice().sort((a,b)=>a.name.localeCompare(b.name)).forEach(k=>add('  '+k.name+(/folder/.test(k.mimeType||'')?' (folder)':' · '+(k.size?Math.round(k.size/1024*10)/10+' KB':'size ?'))+' · '+String(k.modifiedTime||'').slice(0,16)));
    const st=kids.filter(k=>k.name==='data-settings.json');for(const f of st){try{const d=await X.be.readJson(f.id);const m=d&&d.docs&&d.docs.family&&d.docs.family.members;add('data-settings.json '+f.id.slice(0,6)+'…: '+(m?m.length+' family members':'no family list'));}catch(e){add('data-settings.json '+f.id.slice(0,6)+'…: could not read: '+e.message);}}
  }catch(e){add('Could not list the folder: '+e.message);}
  if(X.be.debug){try{(await X.be.debug(X.fam.id)).forEach(add);}catch(e){add('debug failed: '+e.message);}}
  (window.MF_ERRS||[]).forEach(e=>add('Error: '+e));return L.join('\n');}
function addSupport(){const foot=document.querySelector('footer')||document.querySelector('.foot')||$('app');if(!foot||$('sup-btn'))return;
  const pre=el('pre',{id:'sup-out',style:'white-space:pre-wrap;font-size:11px;max-height:320px;overflow:auto'});pre.hidden=true;
  const b=el('button',{type:'button',class:'ghost small',id:'sup-btn',text:'Support details'});
  b.addEventListener('click',async()=>{b.disabled=true;pre.hidden=false;pre.textContent='Checking…';try{pre.textContent=await supportDetails();}catch(e){pre.textContent=String(e&&e.message||e);}b.disabled=false;});
  const box=el('div',{style:'margin-top:10px'},b,pre);foot.append(box);
  // a Member who sees an empty family: show the details at the top straight away, so a screenshot is enough
  setTimeout(()=>{const hf=$('hm-family');if(X.famRole==='admin'||!hf||!/Add your first/.test(hf.textContent||''))return;
    box.className='panel';box.style.margin='0 0 14px';const top=document.querySelector('nav')||$('app').firstElementChild;top.after(box);
    box.prepend(el('p',{class:'small',style:'margin:0 0 6px',text:'Your family looks empty. Please send a screenshot of these details to your Admin.'}));b.click();},6000);}

// ---------- admin / users screen ----------
function inviteLink(fam){return APP_URL+'#join='+fam.id;}
async function addUser(fam,email,role,name){email=email.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw new Error('Enter a valid email address.');
  if(fam.users.some(u=>u.email===email))throw new Error(email+' is already in '+fam.name+'.');
  const msg='You have been added to the "'+fam.name+'" family on MyFamily as '+(ROLE_L[role]||role)+'. Open '+inviteLink(fam)+' and sign in with this email address.';
  await X.be.share(fam.id,email,'writer',msg);fam.users.push({email,name:name||'',role,addedAt:new Date().toISOString(),addedBy:X.me.email});await writeRoles(fam);}
async function removeUser(fam,email){await X.be.unshare(fam.id,email);fam.users=fam.users.filter(u=>u.email!==email);await writeRoles(fam);}
async function setRole(fam,email,role){const u=fam.users.find(u=>u.email===email);if(u){u.role=role;await writeRoles(fam);}}
async function addAdmin(email){email=email.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw new Error('Enter a valid email address.');if(X.registry.admins.includes(email))throw new Error(email+' is already an Admin.');
  await X.be.share(X.root.id,email,'writer','You have been made an Admin of MyFamily. Open '+APP_URL+' and sign in with this email address.');X.registry.admins.push(email);await saveRegistry();}
async function removeAdmin(email){if(X.registry.admins.length<2)throw new Error('There must be at least one Admin.');await X.be.unshare(X.root.id,email);X.registry.admins=X.registry.admins.filter(a=>a!==email);await saveRegistry();}

function confirmBtn(label,confirmLabel,fn){const b=el('button',{type:'button',class:'ghost small',text:label});b.addEventListener('click',async()=>{if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent=confirmLabel;setTimeout(()=>{b.dataset.armed='';b.textContent=label;},4000);return;}b.disabled=true;b.textContent='Working…';try{await fn();}catch(e){const t='Could not do that: '+(e.message||e);amsg(t,true);b.disabled=false;b.dataset.armed='';b.textContent=label;b.title=t;
    const n=el('div',{class:'small bad',text:t,style:'max-width:260px;margin-top:4px'});b.after(n);setTimeout(()=>n.remove(),20000);}});return b;}
function amsg(t,bad){const m=$('ad-msg');if(!m)return;m.textContent=t||'';m.className='small '+(bad?'bad':'ok-t');}
function inviteMail(fam,u){const link=inviteLink(fam);const who=(u.name||'').split(' ')[0]||'there';
  const sub='Your invite to the '+fam.name+' family on MyFamily';
  const body='Hi '+who+',\n\nYou have been added to the "'+fam.name+'" family on MyFamily as '+(ROLE_L[u.role]||u.role)+'.\n\n1. Open this link: '+link+'\n2. Press "Continue with Google" and sign in with '+u.email+'.\n3. Press "Allow access to the shared folder". If Google says the app is not verified, choose Advanced, then Go to MyFamily, and tick the Google Drive box.\n4. Set your 6-digit PIN for this device.\n\nOn an Android phone you can also install the MyFamily app.\n\n'+(X.me.name||'');
  return{sub,body};}
function emailBtns(fam,u){const m=inviteMail(fam,u);
  const gm='https://mail.google.com/mail/?view=cm&fs=1&authuser='+encodeURIComponent(X.me.email)+'&to='+encodeURIComponent(u.email)+'&su='+encodeURIComponent(m.sub)+'&body='+encodeURIComponent(m.body);
  const mt='mailto:'+encodeURIComponent(u.email)+'?subject='+encodeURIComponent(m.sub)+'&body='+encodeURIComponent(m.body);
  // make sure the family folder is still shared with this person (repairs a missing share), without a second Drive email
  const fix=()=>{X.be.share(fam.id,u.email,'writer','',true).then(()=>amsg('Opened an email to '+u.email+' with the invite link. Press Send in your mail.')).catch(e=>amsg('Email opened, but the folder could not be shared with '+u.email+': '+e.message,true));};
  const a=el('a',{class:'btnlink small',href:gm,target:'_blank',rel:'noopener',text:'✉ Email invite',title:'Opens Gmail with the invite ready to send'});a.addEventListener('click',fix);
  const b=el('a',{class:'small muted',href:mt,text:'other mail app',style:'margin-left:6px'});b.addEventListener('click',fix);
  return el('span',{class:'row',style:'gap:4px;align-items:center;flex-wrap:nowrap'},a,b);}
// Compare who the folder is really shared with in Google Drive against the people list, and share again with anyone missing.
function shareCheckBtn(fam){const b=el('button',{type:'button',class:'ghost small',text:'Check sharing'});if(!X.be.perms)return null;
  b.addEventListener('click',async()=>{b.disabled=true;amsg('Checking who '+fam.name+' is shared with in Google Drive…');
    try{const ps=await X.be.perms(fam.id);const has=new Set(ps.filter(p=>p.type==='user'&&!p.deleted).map(p=>String(p.emailAddress||'').toLowerCase()));
      const anyone=ps.find(p=>p.type==='anyone');const lines=[];const fixed=[],failed=[];
      for(const u of fam.users){if(u.email===X.me.email||has.has(u.email))continue;
        try{await X.be.share(fam.id,u.email,'writer','You have been added to the "'+fam.name+'" family on MyFamily. Open '+inviteLink(fam)+' and sign in with this email address.');fixed.push(u.email);}catch(e){failed.push(u.email+' ('+(e.message||e)+')');}}
      lines.push('Shared in Drive with: '+([...has].join(', ')||'nobody')+'.');
      if(anyone)lines.push('Note: the folder is also open to anyone with the link ('+anyone.role+'). That is not needed; you can turn it off in Drive.');
      if(fixed.length)lines.push('Shared again with: '+fixed.join(', ')+'. Google has emailed them.');
      if(failed.length)lines.push('Could not share with: '+failed.join('; '));
      if(!fixed.length&&!failed.length)lines.push('Everyone on the list has access to the folder.');
      // Each file should pass the folder's sharing on to the family. Check every file and share it directly with anyone it misses.
      const want=fam.users.map(u=>u.email).filter(e=>e!==X.me.email);
      if(want.length){let files=await X.be.children(fam.id);const sub=files.filter(f=>/folder/.test(f.mimeType||''));for(const d of sub){try{files=files.concat(await X.be.children(d.id));}catch(_){}}
        let ok=0,rep=0,bad=0,inh=0;const errs=new Set();
        for(let i=0;i<files.length;i++){const f=files[i];if(i%10===0)amsg(lines.join(' ')+' Checking files: '+i+' of '+files.length+'…');
          let fp=[];try{fp=await X.be.perms(f.id);}catch(e){bad++;errs.add(e.message||String(e));continue;}
          const fe=new Set(fp.filter(p=>p.type==='user'&&!p.deleted).map(p=>String(p.emailAddress||'').toLowerCase()));
          const miss=want.filter(e=>!fe.has(e));if(!miss.length){ok++;continue;}
          for(const e of miss){try{await X.be.share(f.id,e,'writer','',true);rep++;}catch(x){bad++;errs.add(x.message||String(x));}}}
        lines.push('Files checked: '+files.length+'. Already reaching everyone: '+ok+'. Shares added: '+rep+'.'+(bad?' Problems: '+bad+' ('+[...errs].slice(0,2).join('; ')+').':''));
        if(bad)failed.push('files');}
      amsg(lines.join(' '),!!failed.length);$('ad-msg').scrollIntoView({block:'nearest'});}
    catch(e){amsg('Could not check sharing: '+(e.message||e),true);}b.disabled=false;});return b;}
function copyBtn(text){const b=el('button',{type:'button',class:'ghost small',text:'Copy invite link'});b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text);b.textContent='Copied';setTimeout(()=>b.textContent='Copy invite link',2000);}catch(_){prompt&&0;amsg(text);}});return b;}

function renderAdmin(){const box=$('ad-body');if(!box)return;box.replaceChildren();const isAdmin=X.famRole==='admin';
  const fams=isAdmin?X.families:[X.fam];
  $('ad-title').textContent=isAdmin?'Admin':'Users in '+X.fam.name;
  $('ad-sub').textContent=isAdmin?'Create families, add or remove people, and set what each person can do. Each family\'s records are kept in its own folder, shared only with that family.':'Add or remove people in your family. Super Users can do everything in the family. Members can view, upload documents and update records, but cannot delete.';
  // add user form
  const email=el('input',{type:'email',id:'ad-email',placeholder:'name@gmail.com',autocomplete:'off'});const nm=el('input',{type:'text',id:'ad-name',placeholder:'Name (optional)'});
  const famSel=el('select',{id:'ad-fam'});fams.forEach(f=>famSel.append(new Option(f.name,f.id,false,f.id===X.fam.id)));
  const roleSel=el('select',{id:'ad-role'});roleSel.append(new Option('Member','member'),new Option('Super User','super'));if(isAdmin)roleSel.append(new Option('Admin (all families)','admin'));
  const add=el('button',{type:'submit',text:'Add and send invite'});
  const form=el('form',{class:'panel grid',style:'gap:10px'},el('h2',{text:'Add a person'}),
    el('div',{class:'row',style:'gap:10px;align-items:end'},el('label',{class:'f'},'Email',email),el('label',{class:'f'},'Name',nm),isAdmin?el('label',{class:'f'},'Family',famSel):null,el('label',{class:'f'},'Role',roleSel),add),
    el('p',{class:'small muted',style:'margin:0',text:'They get an email from Google Drive with the invite link. They sign in with that same email address, Google or Microsoft account.'}),el('div',{id:'ad-msg',class:'small'}));
  form.addEventListener('submit',async e=>{e.preventDefault();add.disabled=true;amsg('Adding…');try{if(roleSel.value==='admin'){await addAdmin(email.value);}else{const fam=fams.find(f=>f.id===famSel.value)||X.fam;await addUser(fam,email.value,roleSel.value,nm.value.trim());}const who=email.value.trim();renderAdmin();amsg('Added '+who+'. Google Drive has emailed them the invite. To send your own email too, press ✉ Email invite next to their name.');}catch(err){amsg(err.message,true);}add.disabled=false;});
  box.append(form);
  // families with users
  const dupNames=fams.map(f=>f.name.toLowerCase()).filter((n,i,a)=>a.indexOf(n)!==i);
  if(dupNames.length)box.append(el('p',{class:'msg err',text:'You have more than one family called "'+fams.find(f=>f.name.toLowerCase()===dupNames[0]).name+'". Each has its own folder and its own records, so an invite to the wrong one opens an empty family. Check the folder code under each name.'}));
  fams.forEach(fam=>{const tb=el('tbody');
    fam.users.slice().sort((a,b)=>a.email.localeCompare(b.email)).forEach(u=>{const me=u.email===X.me.email;
      const rs=el('select',{'aria-label':'Role for '+u.email});rs.append(new Option('Member','member',false,u.role==='member'),new Option('Super User','super',false,u.role==='super'));rs.disabled=me;
      rs.addEventListener('change',async()=>{try{await setRole(fam,u.email,rs.value);amsg('Role updated.');}catch(e){amsg(e.message,true);}});
      tb.append(el('tr',null,el('td',null,el('b',{text:u.name||u.email.split('@')[0]}),el('div',{class:'small muted',text:u.email})),el('td',null,rs),el('td',{class:'small muted',text:u.addedAt?new Date(u.addedAt).toLocaleDateString('en-CA',{day:'numeric',month:'short',year:'numeric'}):''}),
        el('td',null,me?null:emailBtns(fam,u)),el('td',null,me?el('span',{class:'small muted',text:'You'}):confirmBtn('Remove','Press again to remove',async()=>{await removeUser(fam,u.email);renderAdmin();amsg('Removed '+u.email+' from '+fam.name+'.');}))));});
    box.append(el('section',{class:'panel grid',style:'gap:10px'},el('div',{class:'row',style:'justify-content:space-between;align-items:center'},el('div',null,el('h2',{text:fam.name}),el('div',{class:'small muted',text:'Folder '+fam.id.slice(0,6)+'… · this is the code shown in the invite link'})),el('div',{class:'row',style:'gap:8px'},shareCheckBtn(fam),copyBtn(inviteLink(fam)),el('a',{class:'btnlink',href:X.be.folderUrl(fam.id),target:'_blank',rel:'noopener',text:'Open folder'}))),
      el('div',{class:'tablewrap'},el('table',null,el('thead',null,el('tr',null,el('th',{text:'Person'}),el('th',{text:'Role'}),el('th',{text:'Added'}),el('th',{text:'Invite'}),el('th'))),tb))));});
  if(!isAdmin)return;
  // new family
  const fn=el('input',{type:'text',placeholder:'e.g. Kumar family (Chennai)'});const fb=el('button',{type:'submit',text:'Create family'});
  const ff=el('form',{class:'panel grid',style:'gap:10px'},el('h2',{text:'Create a family'}),el('p',{class:'small muted',style:'margin:0',text:'Each family gets its own folder, documents, dates, health records and money tracker. Nobody sees another family\'s records unless they are added to it.'}),el('div',{class:'row',style:'gap:10px;align-items:end'},el('label',{class:'f'},'Family name',fn),fb));
  ff.addEventListener('submit',async e=>{e.preventDefault();if(!fn.value.trim())return;fb.disabled=true;try{const fam=await createFamily(fn.value.trim());X.families.push(fam);renderAdmin();renderBar();amsg('Created '+fam.name+'.');}catch(err){amsg(err.message,true);}fb.disabled=false;});
  box.append(ff);
  // admins
  const at=el('tbody');X.registry.admins.forEach(a=>at.append(el('tr',null,el('td',{text:a}),el('td',null,a===X.me.email?el('span',{class:'small muted',text:'You'}):confirmBtn('Remove admin','Press again',async()=>{await removeAdmin(a);renderAdmin();})))));
  box.append(el('section',{class:'panel grid',style:'gap:8px'},el('h2',{text:'Admins'}),el('p',{class:'small muted',style:'margin:0',text:'Admins can see and manage every family. To add one, use Add a person with the role Admin.'}),el('div',{class:'tablewrap'},el('table',null,at))));
}
window.MF_renderAdmin=renderAdmin;

// ---------- boot ----------
async function signIn(kind){const be=window.MF_BACKENDS[kind];if(!be){gateMsg('This sign-in option is not ready yet.',true);return;}X.be=be;
  document.querySelectorAll('#gate-signin button').forEach(b=>b.disabled=true);gateMsg('Signing in…');
  try{X.me=await be.signIn();ls.set('mf-be',kind);if(await resolve())start();}
  catch(e){if(e.code==='scope')showGate('signin');gateMsg(e.message||String(e),true);}
  document.querySelectorAll('#gate-signin button').forEach(b=>b.disabled=false);}
window.MF_onAuthLost=()=>{$('authlost').hidden=false;};
window.MF_onScopeLost=()=>{if(!$('gate').hidden){showGate('signin');}};
document.addEventListener('DOMContentLoaded',()=>{
  $('go-google').addEventListener('click',()=>signIn('google'));
  const ms=$('go-ms');if(ms)ms.addEventListener('click',()=>signIn('microsoft'));
  $('setup-go').addEventListener('click',setupAdmin);
  $('wait-retry').addEventListener('click',async()=>{showGate('signin');gateMsg('');if(X.be&&X.me&&await resolve().catch(e=>{gateMsg(e.message,true);return false;}))start();});
  $('wait-grant').addEventListener('click',async()=>{try{gateMsg('');await X.be.requestShared();showGate('signin');gateMsg('Looking for your family…');if(await resolve())start();}catch(e){showGate('wait');gateMsg(e.code==='scope'?'Google did not give MyFamily Drive access. Press Allow access again and tick the Google Drive box on Google\'s screen.':(e.message||String(e)),true);waitDiag('grant failed: '+(e.message||e));}});
  $('wait-out').addEventListener('click',()=>{X.be&&X.be.signOut();location.reload();});
  $('reconnect').addEventListener('click',async()=>{try{await X.be.reconnect();$('authlost').hidden=true;}catch(e){}});
  if(/join=/.test(location.hash))$('gate-lede').textContent='You have been invited to a family on MyFamily. Sign in with the email address the invite was sent to.';
  showGate('signin');
});
})();
