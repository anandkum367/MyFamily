// In-app viewer for document scans (images and every PDF page) and a crop/rotate step for photos.
(function(){
'use strict';
const el=(tag,attrs,...kids)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v);}kids.forEach(k=>{if(k!=null&&k!==false)e.append(k);});return e;};
const PDFJS='vendor/pdfjs/';
let pdfReady=null;
function loadPdf(){if(pdfReady)return pdfReady;pdfReady=new Promise((res,rej)=>{const s=document.createElement('script');s.src=PDFJS+'pdf.min.js';s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';res(window.pdfjsLib);};s.onerror=()=>{pdfReady=null;rej(new Error('Could not load the PDF viewer.'));};document.head.append(s);});return pdfReady;}
const cache=new Map();
async function blobOf(f){if(cache.has(f.id))return cache.get(f.id);const p=window.MF_fetchFile(f);cache.set(f.id,p);p.catch(()=>cache.delete(f.id));return p;}
const isPdf=f=>/pdf/i.test(f.ct||'')||/\.pdf$/i.test(f.name||'');

// ---------- label for each file ----------
const LABELS=['Front','Back','Page 1','Page 2','Page 3','Page 4','Page 5','All pages','Other'];
function defaultLabel(list,file){if(isPdf(file))return 'All pages';const imgs=list.filter(f=>!isPdf(f)).length;return imgs===0?'Front':imgs===1?'Back':'Page '+(imgs+1);}

// ---------- viewer ----------
let V=null;
function closeViewer(){if(!V)return;V.box.remove();document.removeEventListener('keydown',V.key);V.urls.forEach(u=>URL.revokeObjectURL(u));document.body.style.overflow='';V=null;}
async function view(files,start,title){closeViewer();if(!files||!files.length)return;
  const stage=el('div',{class:'vw-stage'}),thumbs=el('div',{class:'vw-thumbs'}),cap=el('div',{class:'vw-cap'}),
    prev=el('button',{type:'button',class:'vw-nav prev','aria-label':'Previous page',text:'‹'}),next=el('button',{type:'button',class:'vw-nav next','aria-label':'Next page',text:'›'}),
    zoom=el('button',{type:'button',class:'ghost small',text:'Zoom'}),open=el('a',{class:'btnlink',target:'_blank',rel:'noopener',text:'Open in Drive'}),
    close=el('button',{type:'button',class:'ghost small',text:'Close'});
  const box=el('div',{class:'vw',role:'dialog','aria-modal':'true','aria-label':'Document viewer'},
    el('div',{class:'vw-top'},el('div',{class:'vw-title',text:title||'Document'}),el('div',{class:'row',style:'gap:6px'},zoom,open,close)),
    el('div',{class:'vw-main'},prev,stage,next),cap,thumbs);
  document.body.append(box);document.body.style.overflow='hidden';
  V={box,urls:[],pages:[],i:0,key:e=>{if(e.key==='Escape')closeViewer();if(e.key==='ArrowRight')go(V.i+1);if(e.key==='ArrowLeft')go(V.i-1);}};document.addEventListener('keydown',V.key);
  close.addEventListener('click',closeViewer);box.addEventListener('click',e=>{if(e.target===box)closeViewer();});
  prev.addEventListener('click',()=>go(V.i-1));next.addEventListener('click',()=>go(V.i+1));zoom.addEventListener('click',()=>{stage.classList.toggle('zoomed');zoom.textContent=stage.classList.contains('zoomed')?'Fit':'Zoom';});
  // swipe on phones
  let sx=null;stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;},{passive:true});stage.addEventListener('touchend',e=>{if(sx==null||stage.classList.contains('zoomed'))return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)go(V.i+(dx<0?1:-1));sx=null;});
  stage.append(el('div',{class:'vw-msg',text:'Loading…'}));
  // build page list: each image is one page, each PDF expands to all its pages
  for(const f of files){
    try{const b=await blobOf(f);if(!V)return;
      if(isPdf(f)){const lib=await loadPdf();const pdf=await lib.getDocument({data:await b.arrayBuffer()}).promise;
        for(let n=1;n<=pdf.numPages;n++)V.pages.push({f,label:(f.label&&f.label!=='All pages'?f.label+' · ':'')+'Page '+n+' of '+pdf.numPages,pdf,n});}
      else{const u=URL.createObjectURL(b);V.urls.push(u);V.pages.push({f,label:f.label||f.name,url:u});}}
    catch(e){V&&V.pages.push({f,label:f.label||f.name,err:(e&&e.message)||'Could not open this file'});}}
  if(!V)return;
  thumbs.replaceChildren(...V.pages.map((p,k)=>{const t=el('button',{type:'button',class:'vw-th','aria-label':'Show '+p.label},el('span',{text:p.label}));t.addEventListener('click',()=>go(k));
    if(p.url)t.prepend(el('img',{src:p.url,alt:''}));else if(p.pdf)renderPdf(p,110).then(c=>{c.className='th';t.prepend(c);}).catch(()=>{});return t;}));
  const startPage=Math.max(0,V.pages.findIndex(p=>p.f===files[start||0]));go(startPage);
  async function go(k){if(!V||!V.pages.length)return;V.i=(k+V.pages.length)%V.pages.length;const p=V.pages[V.i];
    cap.textContent=p.label+'  ('+(V.i+1)+' of '+V.pages.length+')';open.href=window.MF_fileUrl?window.MF_fileUrl(p.f):'#';
    [...thumbs.children].forEach((t,j)=>t.classList.toggle('on',j===V.i));prev.hidden=next.hidden=V.pages.length<2;
    stage.replaceChildren();if(p.err){stage.append(el('div',{class:'vw-msg',text:p.err}));return;}
    if(p.url)stage.append(el('img',{src:p.url,alt:p.label}));
    else{stage.append(el('div',{class:'vw-msg',text:'Loading page…'}));const c=await renderPdf(p,Math.min(1600,stage.clientWidth*2||1400));if(V&&V.pages[V.i]===p)stage.replaceChildren(c);}}
}
async function renderPdf(p,width){const page=await p.pdf.getPage(p.n);const v1=page.getViewport({scale:1});const scale=width/v1.width;const vp=page.getViewport({scale});
  const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return c;}

// ---------- crop and rotate before saving a photo ----------
function crop(file){return new Promise(resolve=>{
  if(!/^image\/(jpeg|png|webp|heic|heif)?/i.test(file.type||'')||/heic|heif/i.test(file.type)){resolve(file);return;}
  const url=URL.createObjectURL(file);const img=new Image();
  img.onerror=()=>{URL.revokeObjectURL(url);resolve(file);};
  img.onload=()=>{
    let rot=0;const cv=el('canvas',{class:'cr-canvas'});const ctx=cv.getContext('2d');
    const wrap=el('div',{class:'cr-wrap'},cv);const sel=el('div',{class:'cr-sel'});['nw','ne','sw','se'].forEach(h=>sel.append(el('i',{class:'h '+h,'data-h':h})));wrap.append(sel);
    const rl=el('button',{type:'button',class:'ghost small',text:'⟲ Rotate left'}),rr=el('button',{type:'button',class:'ghost small',text:'Rotate right ⟳'}),full=el('button',{type:'button',class:'ghost small',text:'Use whole photo'});
    const keep=el('button',{type:'button',text:'Crop and save'}),skip=el('button',{type:'button',class:'ghost',text:'Save without cropping'});
    const box=el('div',{class:'vw cr',role:'dialog','aria-modal':'true','aria-label':'Crop photo'},
      el('div',{class:'vw-top'},el('div',{class:'vw-title',text:'Crop '+file.name}),el('div',{class:'row',style:'gap:6px'},rl,rr,full)),
      el('p',{class:'small',style:'margin:0 16px;color:var(--ink-muted)',text:'Drag the corners to the edges of the card or page. Drag inside the box to move it.'}),
      el('div',{class:'cr-main'},wrap),el('div',{class:'row',style:'gap:8px;justify-content:flex-end;padding:12px 16px'},skip,keep));
    document.body.append(box);document.body.style.overflow='hidden';
    let W=0,H=0,R={x:0,y:0,w:1,h:1};// selection in canvas-relative fractions
    function draw(){const sw=rot%180?img.height:img.width,sh=rot%180?img.width:img.height;const maxW=Math.min(window.innerWidth-48,900),maxH=window.innerHeight-210;const s=Math.min(maxW/sw,maxH/sh,1);
      W=Math.round(sw*s);H=Math.round(sh*s);cv.width=W;cv.height=H;ctx.save();ctx.translate(W/2,H/2);ctx.rotate(rot*Math.PI/180);const dw=(rot%180?H:W),dh=(rot%180?W:H);ctx.drawImage(img,-dw/2,-dh/2,dw,dh);ctx.restore();place();}
    function place(){Object.assign(sel.style,{left:R.x*W+'px',top:R.y*H+'px',width:R.w*W+'px',height:R.h*H+'px'});}
    const reset=()=>{R={x:.04,y:.04,w:.92,h:.92};place();};
    draw();reset();
    rl.addEventListener('click',()=>{rot=(rot+270)%360;draw();reset();});rr.addEventListener('click',()=>{rot=(rot+90)%360;draw();reset();});full.addEventListener('click',()=>{R={x:0,y:0,w:1,h:1};place();});
    let drag=null;
    sel.addEventListener('pointerdown',e=>{e.preventDefault();sel.setPointerCapture(e.pointerId);drag={h:e.target.dataset.h||'move',x:e.clientX,y:e.clientY,r:{...R}};});
    sel.addEventListener('pointermove',e=>{if(!drag)return;const dx=(e.clientX-drag.x)/W,dy=(e.clientY-drag.y)/H,r={...drag.r},m=.05;
      if(drag.h==='move'){r.x=Math.min(Math.max(0,r.x+dx),1-r.w);r.y=Math.min(Math.max(0,r.y+dy),1-r.h);}
      else{if(drag.h.includes('w')){const nx=Math.min(Math.max(0,r.x+dx),r.x+r.w-m);r.w+=r.x-nx;r.x=nx;}if(drag.h.includes('e'))r.w=Math.min(Math.max(m,r.w+dx),1-r.x);
        if(drag.h.includes('n')){const ny=Math.min(Math.max(0,r.y+dy),r.y+r.h-m);r.h+=r.y-ny;r.y=ny;}if(drag.h.includes('s'))r.h=Math.min(Math.max(m,r.h+dy),1-r.y);}
      R=r;place();});
    sel.addEventListener('pointerup',()=>{drag=null;});sel.addEventListener('pointercancel',()=>{drag=null;});
    const onResize=()=>{draw();};window.addEventListener('resize',onResize);
    const done=out=>{window.removeEventListener('resize',onResize);box.remove();document.body.style.overflow='';URL.revokeObjectURL(url);resolve(out);};
    skip.addEventListener('click',()=>done(file));
    keep.addEventListener('click',()=>{// render at full resolution
      const sw=rot%180?img.height:img.width,sh=rot%180?img.width:img.height;const full=document.createElement('canvas');full.width=sw;full.height=sh;const fc=full.getContext('2d');
      fc.translate(sw/2,sh/2);fc.rotate(rot*Math.PI/180);fc.drawImage(img,-img.width/2,-img.height/2);
      const cx=Math.round(R.x*sw),cy=Math.round(R.y*sh),cw=Math.round(R.w*sw),ch=Math.round(R.h*sh);
      const scale=Math.min(1,3000/Math.max(cw,ch));const out=document.createElement('canvas');out.width=Math.round(cw*scale);out.height=Math.round(ch*scale);
      out.getContext('2d').drawImage(full,cx,cy,cw,ch,0,0,out.width,out.height);
      out.toBlob(b=>{if(!b){done(file);return;}const name=file.name.replace(/\.[^.]+$/,'')+'.jpg';done(new File([b],name,{type:'image/jpeg'}));},'image/jpeg',.9);});
  };img.src=url;});}


// ---------- preview inside a document card: tabs for Front / Back / pages, flip between sides ----------
function inline(files,title){
  const tabs=el('div',{class:'ip-tabs',role:'tablist'}),face=el('div',{class:'ip-face'}),card=el('div',{class:'ip-card'},face),
    box=el('div',{class:'ip'},tabs,card,el('div',{class:'ip-hint small muted',text:'Tap the picture to open it full screen.'}));
  let pages=null,cur=-1,loading=false;
  async function build(){if(pages||loading)return;loading=true;pages=[];face.replaceChildren(el('div',{class:'ip-msg',text:'Loading…'}));
    for(const f of files){try{const b=await blobOf(f);
      if(isPdf(f)){const lib=await loadPdf();const pdf=await lib.getDocument({data:await b.arrayBuffer()}).promise;for(let n=1;n<=pdf.numPages;n++)pages.push({f,tab:pdf.numPages>1?((f.label&&!/^All pages$|^Page/.test(f.label)?f.label+' ':'')+'Page '+n):(f.label&&f.label!=='All pages'?f.label:'Page'),pdf,n});}
      else pages.push({f,tab:f.label||'Image',url:URL.createObjectURL(b)});}catch(e){pages.push({f,tab:f.label||f.name,err:'Could not open'});}}
    tabs.replaceChildren(...pages.map((p,k)=>{const t=el('button',{type:'button',role:'tab',class:'ip-tab',text:p.tab});t.addEventListener('click',()=>show(k,true));return t;}));
    tabs.hidden=pages.length<2;loading=false;show(0,false);}
  async function show(k,flip){if(!pages||!pages.length)return;if(k===cur)return;const p=pages[k];const prevCur=cur;cur=k;
    [...tabs.children].forEach((t,j)=>{t.classList.toggle('on',j===k);t.setAttribute('aria-selected',String(j===k));});
    let node;if(p.err)node=el('div',{class:'ip-msg',text:p.err});else if(p.url)node=el('img',{src:p.url,alt:p.tab});else{node=await renderPdf(p,700);}
    node.addEventListener&&node.addEventListener('click',()=>view(files,files.indexOf(p.f),title));
    if(flip&&prevCur>=0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){card.classList.remove('flip');void card.offsetWidth;card.classList.add('flip');setTimeout(()=>face.replaceChildren(node),180);}
    else face.replaceChildren(node);}
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();build();}},{rootMargin:'200px'});io.observe(box);}else build();
  return box;}
window.MF_inline=inline;
window.MF_view=view;window.MF_crop=crop;window.MF_defaultLabel=defaultLabel;window.MF_LABELS=LABELS;window.MF_isPdf=isPdf;
})();
