/* Lazy same-origin modules; keep independent role checks and size to their content. */
(function(){
 const modules={websitePackages:'/admin-hero-promotions.html',callingDesk:'/calling-staff.html',researchCentre:'/research.html',serviceCards:'/admin-service-cards.html',serviceMarketplace:'/admin-marketplace.html',b2bSales:'/b2b-sales-desk.html'};
 const nav=document.querySelector('#app>nav');
 if(nav&&document.body.classList.contains('hoe-crm-admin')){
  const bindings=new WeakMap();
  function connect(frame){
   const old=bindings.get(frame);if(old)old();
   try{
    const doc=frame.contentDocument,win=frame.contentWindow,body=doc.body;
    if(!body||!body.classList.contains('hoe-embedded'))return;
    let scheduled=0;
    function measure(){
     scheduled=0;
     if(!frame.getClientRects().length||frame.clientWidth<1)return;
     const main=doc.querySelector('body>main');
     const header=doc.querySelector('body>header');
     const ends=[main,header,...doc.querySelectorAll('body>dialog[open]')].filter(el=>el&&el.getClientRects().length).map(el=>el.getBoundingClientRect().bottom+win.scrollY);
     const h=Math.max(180,Math.ceil(Math.max(0,...ends))+16);
     if(frame.style.getPropertyValue('--crm-frame-height')!==h+'px')frame.style.setProperty('--crm-frame-height',h+'px');
    }
    function schedule(){if(!scheduled)scheduled=requestAnimationFrame(measure);}
    const ro=new ResizeObserver(schedule);ro.observe(body);const main=doc.querySelector('main');if(main)ro.observe(main);
    const mo=new MutationObserver(records=>{schedule();for(const r of records){if(r.attributeName==='open'&&r.target.matches('dialog[open]')){requestAnimationFrame(()=>{const y=frame.getBoundingClientRect().top+r.target.getBoundingClientRect().top+window.scrollY;window.scrollTo({top:Math.max(0,y-24),behavior:'auto'});});}}});
    mo.observe(body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','class']});
    win.addEventListener('load',schedule,true);window.addEventListener('resize',schedule);
    bindings.set(frame,()=>{ro.disconnect();mo.disconnect();win.removeEventListener('load',schedule,true);window.removeEventListener('resize',schedule);if(scheduled)cancelAnimationFrame(scheduled);});
    schedule();
   }catch(err){frame.style.removeProperty('--crm-frame-height');}
  }
  nav.addEventListener('click',event=>{
   const button=event.target.closest('button[data-tab]');
   if(!button||!Object.hasOwn(modules,button.dataset.tab))return;
   const frame=document.getElementById(button.dataset.tab)?.querySelector('iframe');
   if(!frame)return;
   if(!frame.hasAttribute('src')){frame.addEventListener('load',()=>connect(frame));frame.src=modules[button.dataset.tab]+'?workspace=embedded';}
   else requestAnimationFrame(()=>connect(frame));
  });
 }
 if(window.parent!==window&&new URLSearchParams(location.search).get('workspace')==='embedded'){
  const key=Object.keys(modules).find(k=>modules[k]===location.pathname||modules[k].replace(/\.html$/,'')===location.pathname);
  document.body.classList.add('hoe-embedded');if(key)document.body.dataset.workspaceModule=key;
  document.addEventListener('click',event=>{
   const link=event.target.closest('a[href]');
   if(!link)return;
   const url=new URL(link.href,location.href);
   if(url.origin!==location.origin)return;
   const target=Object.keys(modules).find(key=>modules[key]===url.pathname);
   if(target){
    try{const button=parent.document.querySelector('#app>nav button[data-tab="'+target+'"]');if(button){event.preventDefault();button.click();return;}}catch{}
   }
   if(url.pathname==='/admin.html'||url.pathname==='/admin'){
    if(url.hash){event.preventDefault();parent.location.href=url.href;return;}
    try{const button=parent.document.querySelector('#app>nav button[data-tab="dashboard"]');if(button){event.preventDefault();button.click();return;}}catch{}
   }
   if(url.pathname==='/'){event.preventDefault();parent.location.href=url.href;}
  });
 }
})();

/* Shared dropdown loader for pages served without the Cloudflare build transform. */
(()=>{if(window.HOEGlassSelectLoaded||document.querySelector('script[src*="/hoe-glass-select.js"]'))return;const script=document.createElement("script");script.src="/hoe-glass-select.js?v=20261216-v2";script.defer=true;document.head.append(script)})();
