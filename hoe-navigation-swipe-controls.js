/* Native horizontal swipe plus accessible left/right controls. */
(()=>{'use strict';
function mount(){
 const nav=document.querySelector('#winter-pilot-header nav.wp-dest-nav');
 if(!nav||nav.closest('.hoe-nav-swipe-shell'))return;
 const shell=document.createElement('div');shell.className='hoe-nav-swipe-shell';
 if(!nav.id)nav.id='hoe-destination-navigation';
 function make(direction){
  const b=document.createElement('button');b.type='button';b.className='hoe-nav-swipe-button';b.dataset.direction=direction;
  b.setAttribute('aria-label',direction==='left'?'Scroll destinations left':'Scroll destinations right');
  b.setAttribute('aria-controls',nav.id);
  b.disabled=true;b.setAttribute('aria-hidden','true');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+(direction==='left'?'m15 5-7 7 7 7':'m9 5 7 7-7 7')+'"/></svg>';
  return b;
 }
 const left=make('left'),right=make('right');
 // The rail starts with its Explore link clear of the circular overlay.
 nav.before(shell);shell.append(left,nav,right);
 let frame=0;
 function scheduleRefresh(){
  if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;refresh();});
 }
 function refresh(){
  const end=Math.max(0,nav.scrollWidth-nav.clientWidth);
  const position=Math.max(0,Math.min(end,nav.scrollLeft));
  // Overlay controls never resize the scrolling rail.
  const leftDisabled=end<=1||position<=1,rightDisabled=end<=1||position>=end-1;
  if(left.disabled!==leftDisabled){left.disabled=leftDisabled;left.setAttribute('aria-hidden',String(leftDisabled));}
  if(right.disabled!==rightDisabled){right.disabled=rightDisabled;right.setAttribute('aria-hidden',String(rightDisabled));}
  const canLeft=String(!leftDisabled),canRight=String(!rightDisabled);
  if(shell.dataset.scrollLeft!==canLeft)shell.dataset.scrollLeft=canLeft;
  if(shell.dataset.scrollRight!==canRight)shell.dataset.scrollRight=canRight;
 }
 function step(dir){
  nav.scrollBy({left:dir*Math.max(80,Math.floor(nav.clientWidth*.65)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 left.addEventListener('click',()=>step(-1));right.addEventListener('click',()=>step(1));
 nav.addEventListener('scroll',scheduleRefresh,{passive:true});
 window.addEventListener('resize',scheduleRefresh,{passive:true});
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(scheduleRefresh);observer.observe(nav);Array.from(nav.children).forEach(el=>observer.observe(el));}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(scheduleRefresh);
 scheduleRefresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.addEventListener('pageshow',mount);
})();