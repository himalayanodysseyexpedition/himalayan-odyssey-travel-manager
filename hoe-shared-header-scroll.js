// Load the common desktop-only visual layer on all existing public secondary pages.
(()=>{
 if(document.documentElement.dataset.hoeTheme!=='page')return;
 if(document.querySelector('link[data-hoe-desktop-theme]'))return;
 const link=document.createElement('link');
 link.rel='stylesheet';link.href='/hoe-desktop-theme.css?v=1';
 link.media='(min-width: 761px)';link.dataset.hoeDesktopTheme='true';
 document.head.appendChild(link);
})();

// Mobile prayer flags: independently fluttering cached sprites, leftward on every scroll.
(()=>{
 const header=document.querySelector('html[data-hoe-theme="home"] body > header,html[data-hoe-theme="page"] body > .hoe-shared-mobile-header');
 if(!header)return;
 const mobile=matchMedia('(max-width:760px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const css=document.createElement('style');
 css.textContent='@media(max-width:760px){html[data-hoe-theme="home"] body > header[data-hoe-flag-motion]::after,html[data-hoe-theme="page"] body > .hoe-shared-mobile-header[data-hoe-flag-motion]::after{display:none!important;content:none!important}}';
 document.head.appendChild(css);
 let strip=null,winds=[],period=0,frame=0,lastY=0,travel=0,lastX=null;
 const scrollY=()=>Math.max(0,window.scrollY);
 function update(){
  frame=0;
  if(!strip||!period||document.hidden)return;
  const x=-(travel%period);
  if(x!==lastX){strip.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';lastX=x;}
 }
 function queue(){if(strip&&!frame&&!document.hidden)frame=requestAnimationFrame(update);}
 function onScroll(){
  const y=scrollY();
  if(period&&strip&&!document.hidden)travel=(travel+Math.abs(y-lastY)*.48)%period;
  lastY=y;queue();
 }
 function stop(){
  if(frame)cancelAnimationFrame(frame);frame=0;
  window.removeEventListener('scroll',onScroll);
  winds.forEach(w=>w.cancel());winds=[];
  if(strip)strip.remove();strip=null;
  header.removeAttribute('data-hoe-flag-motion');lastX=null;travel=0;
 }
 function sync(){
  if(!mobile.matches||reduce.matches){stop();return;}
  if(!strip){
   strip=document.createElement('div');strip.setAttribute('aria-hidden','true');
   strip.style.cssText='position:absolute;left:0;top:0;width:150%;height:100%;pointer-events:none;z-index:0;transform:translate3d(0,0,0);opacity:.7;';
   const rope=document.createElement('div');
   rope.style.cssText='position:absolute;left:0;right:0;top:1px;height:1px;background:#8c8274;pointer-events:none;';
   strip.appendChild(rope);
   for(let i=0;i<15;i++){
    const phase=i%5,flag=document.createElement('div');
    flag.style.cssText='position:absolute;top:2px;left:'+(i*100/15)+'%;width:'+(100/15)+'%;height:54px;pointer-events:none;transform-origin:50% 0;background-image:url("/tibetan-header-flags-static.svg?v=1");background-repeat:no-repeat;background-size:500% 56px;background-position:'+phase*25+'% -2px;';
    strip.appendChild(flag);
    if(typeof flag.animate==='function'){
     const frames=[
      {transform:'skewX(-5deg) scaleY(.98) scaleX(1)',offset:0},
      {transform:'skewX(-12deg) scaleY(.88) scaleX(.94)',offset:.22},
      {transform:'skewX(-3deg) scaleY(1) scaleX(1)',offset:.40},
      {transform:'skewX(-9deg) scaleY(.93) scaleX(.96)',offset:.58},
      {transform:'skewX(2deg) scaleY(.99) scaleX(1)',offset:.77},
      {transform:'skewX(-5deg) scaleY(.98) scaleX(1)',offset:1}
     ];
     const duration=1800+phase*170;
     const w=flag.animate(frames,{duration,iterations:Infinity,easing:'ease-in-out',delay:-phase*290});
     if(document.hidden)w.pause();winds.push(w);
    }
   }
   header.prepend(strip);header.setAttribute('data-hoe-flag-motion','');
   window.addEventListener('scroll',onScroll,{passive:true});
  }
  const oldPeriod=period;
  period=header.clientWidth/2;
  if(oldPeriod&&period)travel=travel/oldPeriod*period;
  lastY=scrollY();lastX=null;queue();
 }
 window.addEventListener('resize',sync,{passive:true});
 window.addEventListener('pageshow',sync);
 document.addEventListener('visibilitychange',()=>{lastY=scrollY();winds.forEach(w=>{if(document.hidden)w.pause();else w.play();});if(!document.hidden)queue();});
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
