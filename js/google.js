// Google sign-in and Google Drive storage for MyFamily.
// Uses Google Identity Services (token model) and the Drive v3 REST API directly from the browser.
(function(){
'use strict';
const CLIENT_ID='424247421972-b06t1mvgd0d5osfiifdk38pif8n98j66.apps.googleusercontent.com';
const SCOPES='openid email profile https://www.googleapis.com/auth/drive.file';
const FULL='https://www.googleapis.com/auth/drive';
let wantFull=false;try{wantFull=localStorage.getItem('mf-g-full')==='1';}catch(_){}
const API='https://www.googleapis.com/drive/v3';
const UP='https://www.googleapis.com/upload/drive/v3';
const FOLDER='application/vnd.google-apps.folder';
let tokenClient=null,token=null,tokenExp=0,pending=null,me=null,needConsent=false,hasFull=false;
const DRIVE='https://www.googleapis.com/auth/drive.file';
const SCOPE_MSG='MyFamily needs permission to save files in your Google Drive. Press Continue with Google again and tick the box "See, edit, create and delete only the specific Google Drive files that you use with this app".';

function loadGis(){return new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return res();
  const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>res();s.onerror=()=>rej(new Error('Could not load Google sign-in. Check your internet connection.'));document.head.append(s);});}

async function getToken(interactive){
  if(token&&Date.now()<tokenExp-60000)return token;
  await loadGis();
  if(!tokenClient)tokenClient=google.accounts.oauth2.initTokenClient({client_id:CLIENT_ID,scope:SCOPES,callback:()=>{}});
  if(pending)return pending;
  pending=new Promise((res,rej)=>{
    tokenClient.callback=r=>{pending=null;if(r.error){rej(new Error(r.error_description||r.error));return;}
      if(!google.accounts.oauth2.hasGrantedAllScopes(r,DRIVE)&&!google.accounts.oauth2.hasGrantedAllScopes(r,FULL)){token=null;needConsent=true;const e=new Error(SCOPE_MSG);e.code='scope';rej(e);return;}needConsent=false;hasFull=google.accounts.oauth2.hasGrantedAllScopes(r,FULL);token=r.access_token;tokenExp=Date.now()+(+r.expires_in||3600)*1000;try{sessionStorage.setItem('mf-g-hint',me?me.email:'');}catch(_){}res(token);};
    tokenClient.error_callback=e=>{pending=null;rej(new Error(e&&e.type==='popup_closed'?'Sign-in window was closed.':(e&&e.message)||'Sign-in failed'));};
    let hint='';try{hint=localStorage.getItem('mf-g-email')||'';}catch(_){}
    tokenClient.requestAccessToken({scope:wantFull?SCOPES+' '+FULL:SCOPES,include_granted_scopes:true,prompt:needConsent?'consent':(interactive?'':'none'),login_hint:hint||undefined});
  });
  return pending;
}

async function call(url,opts,raw){
  for(let attempt=0;attempt<2;attempt++){
    let t;try{t=await getToken(false);}catch(e){const x=new Error('Your Google session has ended. Press Reconnect to continue.');x.code='auth';if(window.MF_onAuthLost)window.MF_onAuthLost();throw x;}
    const r=await fetch(url,{...opts,headers:{...(opts&&opts.headers||{}),Authorization:'Bearer '+t}});
    if(r.status===401&&attempt===0){token=null;continue;}
    if(!r.ok){let m='';try{const j=await r.json();m=j.error&&j.error.message;}catch(_){}
      if(r.status===403&&/insufficient.*scope/i.test(m)){token=null;needConsent=true;const e=new Error(SCOPE_MSG);e.code='scope';if(window.MF_onScopeLost)window.MF_onScopeLost();throw e;}const e=new Error(m||('Google Drive error '+r.status));e.status=r.status;throw e;}
    return raw?r:(r.status===204?null:r.json());
  }
}

const q=s=>"'"+String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";
async function list(query,fields){let out=[],pageToken='';do{const p=new URLSearchParams({q:query,fields:'nextPageToken,files('+(fields||'id,name,mimeType,modifiedTime,appProperties,webViewLink')+')',pageSize:'1000',supportsAllDrives:'true',includeItemsFromAllDrives:'true',spaces:'drive'});if(pageToken)p.set('pageToken',pageToken);
  const r=await call(API+'/files?'+p);out=out.concat(r.files||[]);pageToken=r.nextPageToken||'';}while(pageToken);return out;}

function multipart(meta,body,type){const b='mfb'+Math.random().toString(36).slice(2);
  const head='--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+b+'\r\nContent-Type: '+(type||'application/octet-stream')+'\r\n\r\n';
  return{body:new Blob([head,body,'\r\n--'+b+'--']),type:'multipart/related; boundary='+b};}

const G={
  kind:'google',label:'Google Drive',
  async signIn(){await getToken(true);return this.whoami();},
  async trySilent(){return null;},
  async reconnect(){token=null;await getToken(true);},
  // Family members open a folder someone else shared with them; the drive.file scope cannot see it, so ask once for Drive access.
  async requestShared(){wantFull=true;try{localStorage.setItem('mf-g-full','1');}catch(_){}token=null;needConsent=true;await getToken(true);},
  hasShared(){return hasFull;},
  scopeInfo(){return hasFull?'full Drive':(token?'app files only':'none');},
  askedShared(){return wantFull;},
  async whoami(){if(me)return me;const r=await call('https://www.googleapis.com/oauth2/v3/userinfo');me={email:String(r.email||'').toLowerCase(),name:r.name||r.email,picture:r.picture||''};try{localStorage.setItem('mf-g-email',me.email);}catch(_){}return me;},
  signOut(){if(token&&window.google&&google.accounts)try{google.accounts.oauth2.revoke(token,()=>{});}catch(_){}token=null;me=null;try{localStorage.removeItem('mf-g-email');}catch(_){}},
  async debug(folderId){const out=[];const tryit=async(label,fn)=>{try{out.push(label+': '+(await fn()));}catch(e){out.push(label+': failed: '+(e.message||e));}};
    await tryit('folder',async()=>{const r=await call(API+'/files/'+encodeURIComponent(folderId)+'?fields=name,ownedByMe,owners(emailAddress),capabilities(canListChildren,canEdit,canAddChildren),permissionIds,shared&supportsAllDrives=true');return r.name+' · owner '+((r.owners||[])[0]||{}).emailAddress+' · canList '+(r.capabilities||{}).canListChildren+' · canEdit '+(r.capabilities||{}).canEdit+' · shared '+r.shared;});
    await tryit('list A',async()=>(await list(q(folderId)+' in parents','id,name')).length+' files');
    await tryit('list B (user)',async()=>{const r=await call(API+'/files?'+new URLSearchParams({q:q(folderId)+' in parents',fields:'files(id,name)',pageSize:'100',corpora:'user'}));return (r.files||[]).length+' files';});
    await tryit('list C (all drives)',async()=>{const r=await call(API+'/files?'+new URLSearchParams({q:q(folderId)+' in parents',fields:'files(id,name)',pageSize:'100',corpora:'allDrives',includeItemsFromAllDrives:'true',supportsAllDrives:'true'}));return (r.files||[]).length+' files';});
    await tryit('roles.json anywhere',async()=>{const r=await call(API+'/files?'+new URLSearchParams({q:"name='roles.json' and trashed=false",fields:'files(id,parents,owners(emailAddress))',pageSize:'20'}));return (r.files||[]).map(f=>f.id.slice(0,6)+' in '+String((f.parents||[])[0]||'').slice(0,6)).join(', ')||'none';});
    await tryit('shared with me',async()=>{const r=await call(API+'/files?'+new URLSearchParams({q:'sharedWithMe=true',fields:'files(id,name)',pageSize:'20'}));return (r.files||[]).map(f=>f.name).join(', ')||'none';});
    await tryit('index',async()=>{const f=await call(API+'/files/'+encodeURIComponent(folderId)+'?fields=appProperties&supportsAllDrives=true');const idx=f.appProperties&&f.appProperties.mfIdx;if(!idx)return 'none yet (Admin must open the portal once)';
      const d=await G.readJson(idx);const ents=(d&&d.files)||[];let ok=0,bad=0,err='';for(const e of ents.slice(0,8)){try{await call(API+'/files/'+encodeURIComponent(e.id)+'?fields=id&supportsAllDrives=true');ok++;}catch(x){bad++;err=x.message;}}
      return ents.length+' files named; opened by id '+ok+', failed '+bad+(err?' ('+err+')':'');});
    await tryit('granted',async()=>{const r=await call('https://www.googleapis.com/oauth2/v3/tokeninfo?access_token='+encodeURIComponent(token));return String(r.scope||'').replace(/https:\/\/www.googleapis.com\/auth\//g,'');});
    return out;},
  async findByProp(key,val){return list('appProperties has { key='+q(key)+' and value='+q(val)+' } and trashed=false');},
  // Some family members' Google accounts can open the family folder and its files but get nothing back when listing it.
  // So the folder carries the id of a small index file (mf-index.json) that names its files, and members open them by id.
  async children(folderId){const r=await list(q(folderId)+' in parents and trashed=false','id,name,mimeType,modifiedTime,createdTime,size,appProperties,webViewLink');if(r.length)return r;
    try{const f=await call(API+'/files/'+encodeURIComponent(folderId)+'?fields=appProperties&supportsAllDrives=true');const idx=f.appProperties&&f.appProperties.mfIdx;if(!idx)return r;
      const d=await G.readJson(idx);const ents=(d&&d.files)||[];
      const out=await Promise.all(ents.map(e=>call(API+'/files/'+encodeURIComponent(e.id)+'?fields=id,name,mimeType,modifiedTime,createdTime,size,trashed,appProperties,webViewLink&supportsAllDrives=true').catch(()=>null)));
      const got=out.filter(x=>x&&!x.trashed);got.viaIndex=true;return got;}catch(_){return r;}},
  async readIndex(folderId){try{const f=await call(API+'/files/'+encodeURIComponent(folderId)+'?fields=appProperties&supportsAllDrives=true');const idx=f.appProperties&&f.appProperties.mfIdx;if(!idx)return null;const d=await G.readJson(idx);return{id:idx,files:(d&&d.files)||[]};}catch(_){return null;}},
  async saveIndex(folderId,files,idxId){if(!files.length)return idxId;const body={app:'MyFamily',files:files.map(f=>({id:f.id,name:f.name,mimeType:f.mimeType||''})),savedAt:new Date().toISOString()};
    if(idxId){try{await G.writeJson(idxId,body);return idxId;}catch(_){}}
    const c=await G.createJson('mf-index.json',folderId,body,{mfIndex:'1'});
    await call(API+'/files/'+encodeURIComponent(folderId)+'?supportsAllDrives=true',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({appProperties:{mfIdx:c.id}})});return c.id;},
  async get(id){return call(API+'/files/'+encodeURIComponent(id)+'?fields=id,name,mimeType,modifiedTime,appProperties,webViewLink,capabilities(canEdit,canShare)&supportsAllDrives=true');},
  async mkdir(name,parent,props){return call(API+'/files?fields=id,name,webViewLink&supportsAllDrives=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,mimeType:FOLDER,parents:parent?[parent]:undefined,appProperties:props||undefined})});},
  async readJson(id){const r=await call(API+'/files/'+encodeURIComponent(id)+'?alt=media&supportsAllDrives=true',null,true);const t=await r.text();return t?JSON.parse(t):null;},
  async writeJson(id,data){return call(UP+'/files/'+encodeURIComponent(id)+'?uploadType=media&fields=id,modifiedTime&supportsAllDrives=true',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});},
  async createJson(name,parent,data,props){const m=multipart({name,parents:[parent],mimeType:'application/json',appProperties:props||undefined},JSON.stringify(data),'application/json');
    return call(UP+'/files?uploadType=multipart&fields=id,name,modifiedTime&supportsAllDrives=true',{method:'POST',headers:{'Content-Type':m.type},body:m.body});},
  async upload(blob,name,parent){const m=multipart({name,parents:[parent]},blob,blob.type||'application/octet-stream');
    return call(UP+'/files?uploadType=multipart&fields=id,name,mimeType,size,webViewLink&supportsAllDrives=true',{method:'POST',headers:{'Content-Type':m.type},body:m.body});},
  async blob(id){const r=await call(API+'/files/'+encodeURIComponent(id)+'?alt=media&supportsAllDrives=true',null,true);return r.blob();},
  async trash(id){return call(API+'/files/'+encodeURIComponent(id)+'?supportsAllDrives=true',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});},
  async share(id,email,role,message,quiet){return call(API+'/files/'+encodeURIComponent(id)+'/permissions?sendNotificationEmail='+(quiet?'false':'true')+'&supportsAllDrives=true'+(message&&!quiet?'&emailMessage='+encodeURIComponent(message):''),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'user',role:role||'writer',emailAddress:email})});},
  async perms(id){const r=await call(API+'/files/'+encodeURIComponent(id)+'/permissions?fields=permissions(id,type,emailAddress,role,pendingOwner,deleted)&supportsAllDrives=true');return r.permissions||[];},
  async unshare(id,email){const r=await call(API+'/files/'+encodeURIComponent(id)+'/permissions?fields=permissions(id,emailAddress,role)&supportsAllDrives=true');const p=(r.permissions||[]).filter(x=>String(x.emailAddress||'').toLowerCase()===email.toLowerCase()&&x.role!=='owner');
    for(const x of p)await call(API+'/files/'+encodeURIComponent(id)+'/permissions/'+x.id+'?supportsAllDrives=true',{method:'DELETE'});return p.length;},
  fileUrl(id){return 'https://drive.google.com/file/d/'+encodeURIComponent(id)+'/view';},
  folderUrl(id){return 'https://drive.google.com/drive/folders/'+encodeURIComponent(id);}
};
window.MF_BACKENDS=window.MF_BACKENDS||{};window.MF_BACKENDS.google=G;
})();
