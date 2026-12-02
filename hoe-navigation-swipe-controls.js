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
 function refresh(){
  const end=Math.max(0,nav.scrollWidth-nav.clientWidth);
  const position=Math.max(0,Math.min(end,nav.scrollLeft));
  // Overlay controls never resize the scrolling rail.
  left.disabled=end<=1||position<=1;
  right.disabled=end<=1||position>=end-1;
  left.setAttribute('aria-hidden',String(left.disabled));
  right.setAttribute('aria-hidden',String(right.disabled));
  shell.dataset.scrollLeft=String(!left.disabled);
  shell.dataset.scrollRight=String(!right.disabled);
 }
 function step(dir){
  nav.scrollBy({left:dir*Math.max(80,Math.floor(nav.clientWidth*.65)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 left.addEventListener('click',()=>step(-1));right.addEventListener('click',()=>step(1));
 nav.addEventListener('scroll',refresh,{passive:true});
 window.addEventListener('resize',refresh,{passive:true});
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(refresh);observer.observe(nav);Array.from(nav.children).forEach(el=>observer.observe(el));}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refresh);
 refresh();requestAnimationFrame(refresh);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.addEventListener('pageshow',mount);
})();