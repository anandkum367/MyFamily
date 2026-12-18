// Device lock for MyFamily: a 6-digit PIN (required) and, where the device supports it,
// fingerprint or face unlock. Stored only on this device; nothing about the PIN leaves it.
// Locks again after IDLE_MS without use, or when the app has been in the background for AWAY_MS.
(function(){
'use strict';
const IDLE_MS=5*60*1000, AWAY_MS=60*1000, MAX_FAILS=5, ITER=310000;
const enc=new TextEncoder();
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const key=e=>'mf-lock:'+e;
function load(e){try{return JSON.parse(localStorage.getItem(key(e))||'null');}catch(_){return null;}}
function save(e,v){try{localStorage.setItem(key(e),JSON.stringify(v));}catch(_){}}
function wipe(e){try{localStorage.removeItem(key(e));}catch(_){}}
async function hashPin(pin,salt){const k=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
  return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:ITER},k,256));}
function same(a,b){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
async function bioAvailable(){try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());}catch(_){return false;}}
async function bioRegister(email){
  const cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'MyFamily',id:location.hostname},
    user:{id:crypto.getRandomValues(new Uint8Array(16)),name:email,displayName:email},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
    authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});
  return b64(cred.rawId);}
async function bioCheck(id){
  const a=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:unb64(id),transports:['internal']}],userVerification:'required',timeout:60000,rpId:location.hostname}});
  const flags=new Uint8Array(a.response.authenticatorData)[32];return !!(flags&0x04);} // user verified

// ---------- screen ----------
let box=null;
function el(t,a,...k){const e=document.createElement(t);for(const n in a||{}){const v=a[n];if(v==null)continue;if(n==='text')e.textContent=v;else if(n==='class')e.className=v;else e.setAttribute(n,v);}k.forEach(x=>x&&e.append(x));return e;}
function screen(title,lede){
  if(!box){box=el('div',{id:'mf-lock',class:'mf-lock',role:'dialog','aria-modal':'true','aria-labelledby':'mf-lock-h'});document.body.append(box);}
  box.replaceChildren();document.body.classList.add('mf-locked');
  const card=el('div',{class:'mf-lock-card'},el('div',{class:'mf-lock-logo','aria-hidden':'true'}),el('h1',{id:'mf-lock-h',text:title}),lede?el('p',{class:'mf-lock-lede',text:lede}):null);
  box.append(card);box.hidden=false;return card;}
function pinInput(label,id){return el('label',{class:'mf-lock-f'},el('span',{text:label}),el('input',{id,type:'password',inputmode:'numeric',autocomplete:'off',maxlength:'6',pattern:'[0-9]*',enterkeyhint:'done'}));}
function msgEl(){return el('p',{class:'mf-lock-msg',role:'alert','aria-live':'assertive'});}
function close(){if(box)box.hidden=true;document.body.classList.remove('mf-locked');}

function setup(email){return new Promise(res=>{
  const c=screen('Protect MyFamily on this device','Choose a 6-digit PIN. You will need it, or your fingerprint or face, every time MyFamily opens and after 5 minutes without use.');
  const m=msgEl();const p1=pinInput('New PIN','mf-pin1'),p2=pinInput('Type it again','mf-pin2');
  const bioRow=el('label',{class:'mf-lock-chk',hidden:''},el('input',{type:'checkbox',id:'mf-bio',checked:''}),el('span',{text:'Also unlock with fingerprint or face'}));
  const go=el('button',{type:'button',class:'mf-lock-btn',text:'Turn on the lock'});
  c.append(p1,p2,bioRow,go,m);bioAvailable().then(ok=>{if(ok)bioRow.hidden=false;});
  setTimeout(()=>c.querySelector('#mf-pin1').focus(),50);
  go.addEventListener('click',async()=>{const a=c.querySelector('#mf-pin1').value,b=c.querySelector('#mf-pin2').value;
    if(!/^\d{6}$/.test(a)){m.textContent='The PIN must be exactly 6 digits.';return;}
    if(/^(\d)\1{5}$/.test(a)||'0123456789'.includes(a)||'9876543210'.includes(a)){m.textContent='That PIN is too easy to guess. Avoid repeated or running digits.';return;}
    if(a!==b){m.textContent='The two PINs do not match.';return;}
    go.disabled=true;m.textContent='';const salt=crypto.getRandomValues(new Uint8Array(16));
    const rec={v:1,salt:b64(salt),hash:await hashPin(a,salt),iter:ITER,fails:0,bio:null,at:new Date().toISOString()};
    if(!bioRow.hidden&&c.querySelector('#mf-bio').checked){try{rec.bio=await bioRegister(email);}catch(_){m.textContent='Fingerprint or face was not set up. The PIN lock is on; you can add it later from the lock button.';}}
    save(email,rec);setTimeout(()=>{close();res();},rec.bio||!m.textContent?0:1600);});
  c.querySelector('#mf-pin2').addEventListener('keydown',e=>{if(e.key==='Enter')go.click();});
});}

function unlock(email,onReset){return new Promise(res=>{
  const rec=load(email);const c=screen('MyFamily is locked','Signed in as '+email);
  const m=msgEl();const p=pinInput('PIN','mf-pin');const go=el('button',{type:'button',class:'mf-lock-btn',text:'Unlock'});
  const bio=rec.bio?el('button',{type:'button',class:'mf-lock-btn ghost',text:'Use fingerprint or face'}):null;
  const forgot=el('button',{type:'button',class:'mf-lock-link',text:'Forgot PIN? Sign in with Google again'});
  c.append(...[p,go,bio,forgot,m].filter(Boolean));
  const done=()=>{const r=load(email);if(r){r.fails=0;save(email,r);}close();res();};
  const fail=()=>{const r=load(email)||rec;r.fails=(r.fails||0)+1;save(email,r);const left=MAX_FAILS-r.fails;
    if(left<=0){wipe(email);m.textContent='Too many wrong tries. For safety you have been signed out.';setTimeout(()=>onReset&&onReset(),1500);return;}
    m.textContent='Wrong PIN. '+left+(left===1?' try':' tries')+' left before you are signed out.';};
  go.addEventListener('click',async()=>{const v=c.querySelector('#mf-pin').value;if(!/^\d{6}$/.test(v)){m.textContent='Enter your 6-digit PIN.';return;}
    go.disabled=true;const ok=same(await hashPin(v,unb64(rec.salt)),rec.hash);go.disabled=false;c.querySelector('#mf-pin').value='';if(ok)done();else fail();});
  c.querySelector('#mf-pin').addEventListener('keydown',e=>{if(e.key==='Enter')go.click();});
  if(bio){const tryBio=async()=>{try{if(await bioCheck(rec.bio))done();}catch(_){m.textContent='Fingerprint or face did not work. Use your PIN.';}};bio.addEventListener('click',tryBio);tryBio();}
  else setTimeout(()=>c.querySelector('#mf-pin').focus(),50);
  forgot.addEventListener('click',()=>{wipe(email);onReset&&onReset();});
});}

// ---------- auto-lock ----------
let cur=null,last=Date.now(),hiddenAt=0,locking=false;
async function relock(){if(locking||!cur)return;locking=true;try{await unlock(cur.email,cur.onReset);}finally{locking=false;last=Date.now();}}
['pointerdown','keydown','touchstart','wheel'].forEach(t=>document.addEventListener(t,()=>{last=Date.now();},{passive:true,capture:true}));
setInterval(()=>{if(cur&&!locking&&Date.now()-last>IDLE_MS)relock();},15000);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();document.body.classList.add('mf-away');}
  else{document.body.classList.remove('mf-away');if(cur&&!locking&&hiddenAt&&Date.now()-hiddenAt>AWAY_MS)relock();}});

window.MF_LOCK={
  async gate(email,onReset){cur={email,onReset};if(!window.crypto||!crypto.subtle){return;}
    if(load(email))await unlock(email,onReset);else await setup(email);last=Date.now();},
  lockNow(){relock();},
  async addBio(){if(!cur)return false;const r=load(cur.email);if(!r||!(await bioAvailable()))return false;r.bio=await bioRegister(cur.email);save(cur.email,r);return true;},
  forget(email){wipe(email||(cur&&cur.email));}
};
})();
