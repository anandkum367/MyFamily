// A small document store kept as JSON files in the family's Drive folder.
// It offers the same calls the page uses (collection/doc, onSnapshot, set/update/delete),
// so the tracker and family screens run unchanged on Google Drive or OneDrive.
(function(){
'use strict';
const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
const fileName=c=>'data-'+c+'.json';

function createStore(ctx){
  // ctx: {be, folderId, role, email}
  const be=ctx.be;const C={};let index=null,filesFolder=null,pollTimer=null,busy=0;
  // A folder can hold two files with the same name (e.g. saved by someone who could not see the first one).
  // Use the biggest as the main file and read the others too, so no records are lost.
  let dups={};
  // keep the folder's index file (see google.js children) up to date, so members whose listing comes back empty can still open every file
  let idxChecked=false,idxId=null;
  async function syncIndex(force){if(!be.saveIndex||!index)return;try{
      const files=Object.values(index).filter(f=>f&&f.id&&f.name!=='mf-index.json');if(!files.length)return;
      if(!idxChecked){idxChecked=true;const cur=await be.readIndex(ctx.folderId);idxId=cur&&cur.id;
        const have=new Set(((cur&&cur.files)||[]).map(f=>f.id));if(!force&&cur&&files.every(f=>have.has(f.id)))return;}
      idxId=await be.saveIndex(ctx.folderId,files,idxId);}catch(e){console.warn('Index not saved',e);}}
  async function loadIndex(){const kids=await be.children(ctx.folderId);index={};dups={};const by={};
    kids.forEach(f=>{(by[f.name]=by[f.name]||[]).push(f);});
    for(const n in by){const l=by[n].sort((a,b)=>(+b.size||0)-(+a.size||0)||String(a.createdTime||a.modifiedTime||'').localeCompare(String(b.createdTime||b.modifiedTime||'')));index[n]=l[0];if(l.length>1)dups[n]=l.slice(1);}
    if(kids.length&&!kids.viaIndex&&!idxChecked)syncIndex(false);
    return index;}
  // returns {docs, gone}: gone lists ids deleted from the main file, so an extra copy cannot bring them back
  async function readMerged(name){const f=index[name];if(!f)return{docs:{},gone:[]};const d=await be.readJson(f.id);const gone=(d&&d.gone)||[];let out={};
    for(const x of (dups[name]||[]).slice().reverse()){try{const e=await be.readJson(x.id);Object.assign(out,(e&&e.docs)||{});}catch(_){}}
    gone.forEach(id=>delete out[id]);return{docs:Object.assign(out,(d&&d.docs)||{}),gone};}
  function coll(c){return C[c]||(C[c]={docs:{},subs:new Set(),loaded:null,chain:Promise.resolve(),mtime:''});}
  async function readColl(c){if(!index)await loadIndex();const f=index[fileName(c)];const o=coll(c);
    if(!f){o.docs={};o.mtime='';return o;}o.docs=(await readMerged(fileName(c))).docs;o.mtime=f.modifiedTime||'';return o;}
  function ensure(c){const o=coll(c);if(!o.loaded)o.loaded=readColl(c).catch(e=>{o.loaded=null;throw e;});return o.loaded;}
  function notify(c){const o=coll(c);o.subs.forEach(fn=>{try{fn();}catch(e){console.error(e);}});}
  function write(c,mutate){const o=coll(c);
    o.chain=o.chain.then(async()=>{busy++;try{await loadIndex();const name=fileName(c);const f=index[name];
      let fresh={},gone=[];const extra=dups[name]||[];if(f){const m=await readMerged(name);fresh=m.docs;gone=m.gone;}
      const before=Object.keys(fresh);mutate(fresh);const body={docs:fresh,savedAt:new Date().toISOString(),savedBy:ctx.email};
      if(extra.length||gone.length){const g=new Set(gone);before.forEach(id=>{if(!(id in fresh))g.add(id);});Object.keys(fresh).forEach(id=>g.delete(id));if(g.size)body.gone=[...g];}
      const r=f?await be.writeJson(f.id,body):await be.createJson(name,ctx.folderId,body,{mfData:'1'});
      if(!f&&r&&r.id)shareNew(r.id);
      if(r&&r.id){index[name]={...(f||{}),id:r.id,name,modifiedTime:r.modifiedTime||''};}
      if(!f&&r&&r.id){idxChecked=true;syncIndex(true);}
      // their records are now in the main file, so move the extra copies to the bin (only works for the person who owns them)
      if(f&&extra.length){const keep=[];for(const x of extra){try{await be.trash(x.id);}catch(_){keep.push(x);}}if(keep.length)dups[name]=keep;else delete dups[name];}
      o.docs=fresh;o.mtime=(r&&r.modifiedTime)||'';o.loaded=Promise.resolve(o);}finally{busy--;}notify(c);});
    const p=o.chain;o.chain=o.chain.catch(()=>{});return p;}
  async function poll(){if(busy||document.hidden)return;try{const before=index||{};await loadIndex();
    for(const c in C){const f=index[fileName(c)],old=before[fileName(c)];if(!C[c].subs.size)continue;if((f&&f.modifiedTime)!==(old&&old.modifiedTime)&&(f&&f.modifiedTime)!==C[c].mtime){C[c].loaded=null;await ensure(c);notify(c);}}}catch(e){console.warn('Refresh failed',e);}}
  function startPoll(){if(!pollTimer)pollTimer=setInterval(poll,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll();});}
  // New files should reach the family through the folder's sharing; share them directly too, in case Drive does not pass it on.
  function shareNew(id){(ctx.shareWith||[]).forEach(e=>{if(be.share)be.share(id,e,'writer','',true).catch(()=>{});});}
  const split=p=>{const i=p.indexOf('/');return[p.slice(0,i),p.slice(i+1)];};
  function snapColl(c){const o=coll(c);return{docs:Object.entries(o.docs).map(([id,v])=>({id,data:()=>clone(v),exists:true})),size:Object.keys(o.docs).length,empty:!Object.keys(o.docs).length};}
  function docRef(path){const[c,id]=split(path);return{id,
    onSnapshot(cb,err){const fire=()=>{const v=coll(c).docs[id];cb({id,exists:v!==undefined,data:()=>clone(v)});};coll(c).subs.add(fire);ensure(c).then(fire,e=>err&&err(e));startPoll();return()=>coll(c).subs.delete(fire);},
    async get(){await ensure(c);const v=coll(c).docs[id];return{id,exists:v!==undefined,data:()=>clone(v)};},
    set(v){return write(c,d=>{d[id]=clone(v);});},
    update(v){return write(c,d=>{if(d[id]===undefined){const e=new Error('Record not found');e.code='not_found';throw e;}d[id]={...d[id],...clone(v)};});},
    delete(){return write(c,d=>{delete d[id];});}};}
  function collRef(c){const q={limit:()=>q,where:()=>q,orderBy:()=>q,doc:id=>docRef(c+'/'+id),
    setMany(obj){return write(c,d=>{Object.entries(obj||{}).forEach(([id,v])=>{d[id]=clone(v);});});},
    onSnapshot(cb,err){const fire=()=>cb(snapColl(c));coll(c).subs.add(fire);ensure(c).then(fire,e=>err&&err(e));startPoll();return()=>coll(c).subs.delete(fire);},
    async get(){await ensure(c);return snapColl(c);}};return q;}
  const db={collection:collRef,doc:docRef};
  async function filesFolderId(){if(filesFolder)return filesFolder;await loadIndex();const f=index['files'];if(f){filesFolder=f.id;return f.id;}const r=await be.mkdir('files',ctx.folderId,{mfFiles:'1'});filesFolder=r.id;index['files']={...r,mimeType:'application/vnd.google-apps.folder'};shareNew(r.id);idxChecked=true;syncIndex(true);return r.id;}
  const assets={
    async upload(blob,opts){const parent=await filesFolderId();const type=(opts&&opts.type)||blob.type||'application/octet-stream';const b=blob.type?blob:new Blob([blob],{type});
      const r=await be.upload(b,blob.name||('file-'+Date.now()),parent);if(r&&r.id)shareNew(r.id);return{id:r.id,url:be.fileUrl(r.id),sizeBytes:+(r.size||blob.size||0),contentType:r.mimeType||type};},
    async delete(id){if(ctx.role==='member')return;await be.trash(id);}};
  const downloads={async save({filename,data}){const blob=data instanceof Blob?data:new Blob([data],{type:/\.csv$/i.test(filename)?'text/csv':'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);return{saved:true};}};
  const user={can:async n=>n==='data.write'?true:null,isOwner:()=>ctx.role==='admin',canEdit:()=>ctx.role!=='member',id:async()=>ctx.email,me:async()=>({id:ctx.email,name:ctx.name||ctx.email})};
  const caps={db,assets,downloads,user};
  return{use:async n=>caps[n]||null,db,reloadAll:async()=>{index=null;for(const c in C){C[c].loaded=null;await ensure(c);notify(c);}}};
}
window.MF_createStore=createStore;
})();
