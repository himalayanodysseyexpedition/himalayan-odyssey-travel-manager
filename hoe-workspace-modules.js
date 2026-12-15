/* Lazy same-origin modules retain their independent authentication and existing logic. */
(function(){
 const modules={websitePackages:'/admin-hero-promotions.html',callingDesk:'/calling-staff.html',researchCentre:'/research.html',serviceCards:'/admin-service-cards.html',serviceMarketplace:'/admin-marketplace.html',b2bSales:'/b2b-sales-desk.html'};
 const nav=document.querySelector('#app>nav');
 if(nav&&document.body.classList.contains('hoe-crm-admin')){
  nav.addEventListener('click',event=>{
   const button=event.target.closest('button[data-tab]');
   if(!button||!Object.hasOwn(modules,button.dataset.tab))return;
   const frame=document.getElementById(button.dataset.tab)?.querySelector('iframe');
   if(frame&&!frame.hasAttribute('src'))frame.src=modules[button.dataset.tab]+'?workspace=embedded';
  });
 }
 if(window.parent!==window&&new URLSearchParams(location.search).get('workspace')==='embedded'){
  document.body.classList.add('hoe-embedded');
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
    try{const button=parent.document.querySelector('#app>nav button[data-tab="dashboard"]');if(button){event.preventDefault();button.click();}}catch{}
   }
  });
 }
})();
