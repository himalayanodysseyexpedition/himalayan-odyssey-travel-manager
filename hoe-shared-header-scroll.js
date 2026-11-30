// Load the common desktop-only visual layer on all existing public secondary pages.
(()=>{
 if(document.documentElement.dataset.hoeTheme!=='page')return;
 if(document.querySelector('link[data-hoe-desktop-theme]'))return;
 const link=document.createElement('link');
 link.rel='stylesheet';link.href='/hoe-desktop-theme.css?v=1';
 link.media='(min-width: 761px)';link.dataset.hoeDesktopTheme='true';
 document.head.appendChild(link);
})();

// Mobile prayer flags: cached artwork, a scroll-only translation and lightweight wind.
(()=>{
 const header=document.querySelector('html[data-hoe-theme="home"] body > header,html[data-hoe-theme="page"] body > .hoe-shared-mobile-header');
 if(!header)return;
 const mobile=matchMedia('(max-width:760px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const css=document.createElement('style');
 css.textContent='@media(max-width:760px){html[data-hoe-theme="home"] body > header[data-hoe-flag-motion]::after,html[data-hoe-theme="page"] body > .hoe-shared-mobile-header[data-hoe-flag-motion]::after{display:none!important;content:none!important}}';
 document.head.appendChild(css);
 let strip=null,wind=null,period=0,frame=0,lastX=null;
 function update(){
  frame=0;
  if(!strip||!period||document.hidden)return;
  const x=-((Math.max(0,window.scrollY)*.40)%period);
  if(x!==lastX){strip.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';lastX=x;}
 }
 function queue(){if(strip&&!frame&&!document.hidden)frame=requestAnimationFrame(update);}
 function stop(){
  if(frame)cancelAnimationFrame(frame);frame=0;
  window.removeEventListener('scroll',queue);
  if(wind)wind.cancel();wind=null;
  if(strip)strip.remove();strip=null;
  header.removeAttribute('data-hoe-flag-motion');lastX=null;
 }
 function sync(){
  if(!mobile.matches||reduce.matches){stop();return;}
  if(!strip){
   strip=document.createElement('div');strip.setAttribute('aria-hidden','true');
   strip.style.cssText='position:absolute;left:-4px;top:0;width:200%;height:100%;pointer-events:none;z-index:0;transform:translate3d(0,0,0);';
   const cloth=document.createElement('div');
   cloth.style.cssText='position:absolute;inset:0;background:url("/tibetan-header-flags-static.svg?v=1") repeat-x 0 0;background-size:25% 56px;opacity:.7;transform-origin:50% 2px;pointer-events:none;';
   strip.appendChild(cloth);header.prepend(strip);header.setAttribute('data-hoe-flag-motion','');
   if(typeof cloth.animate==='function'){
    wind=cloth.animate([{transform:'skewX(-2deg) scaleY(.98)'},{transform:'skewX(2.5deg) scaleY(1)'},{transform:'skewX(-2deg) scaleY(.98)'}],{duration:3600,iterations:Infinity,easing:'ease-in-out'});
    if(document.hidden)wind.pause();
   }
   window.addEventListener('scroll',queue,{passive:true});
  }
  period=header.clientWidth/2;lastX=null;queue();
 }
 window.addEventListener('resize',sync,{passive:true});
 window.addEventListener('pageshow',sync);
 document.addEventListener('visibilitychange',()=>{if(wind){if(document.hidden)wind.pause();else wind.play();}if(!document.hidden)queue();});
 for(const mq of [mobile,reduce]){if(mq.addEventListener)mq.addEventListener('change',sync);else mq.addListener(sync);}
 sync();
})();

// All public secondary pages use the same consent-based WhatsApp enquiry capture.
(()=>{if(!document.querySelector('script[src*="website-lead-form.js"]')){const s=document.createElement('script');s.src='/website-lead-form.js?v=6-leadqa20261129';document.head.appendChild(s)}})();

// One shared visual layer for public secondary pages on both screen sizes.
(()=>{
 if(document.documentElement.dataset.hoeTheme!=='page')return;
 if(document.querySelector('link[href*="hoe-global-card-system.css"]'))return;
 const link=document.createElement('link');link.rel='stylesheet';link.href='/hoe-global-card-system.css?v=3';
 document.head.appendChild(link);
})();
