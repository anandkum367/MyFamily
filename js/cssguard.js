// If a style file failed to load (flaky network, a stale cache), fetch it again once.
(function(){
  function ok(){return !!getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()&&!!getComputedStyle(document.documentElement).getPropertyValue('--mf-shell').trim();}
  function retry(){if(ok())return;document.querySelectorAll('link[rel="stylesheet"][href^="css/"]').forEach(l=>{const n=l.cloneNode();n.href=l.getAttribute('href').split('?')[0]+'?r='+Date.now();l.after(n);});}
  if(document.readyState==='complete')setTimeout(retry,300);else window.addEventListener('load',()=>setTimeout(retry,300));
  setTimeout(retry,4000);
})();
