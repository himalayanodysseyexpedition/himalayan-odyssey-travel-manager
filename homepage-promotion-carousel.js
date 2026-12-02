(() => {
 const carousel=document.getElementById('heroPromoCarousel'),track=document.getElementById('heroPromoTrack');
 if(!carousel||!track)return;
 const desktop=matchMedia('(min-width:761px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let slides=[],dots=[],active=0,timer=0,frame=0,paused=false,hover=false,visible=!('IntersectionObserver' in window);
 const last=()=>Math.max(0,slides.length-(desktop.matches?3:1));
 const offset=i=>slides[i].offsetLeft-slides[0].offsetLeft;
 const paint=i=>{active=Math.max(0,Math.min(i,last()));dots.forEach((d,n)=>{d.classList.toggle('is-active',n===active);if(n===active)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});};
 const schedule=()=>{clearTimeout(timer);if(desktop.matches||reduced.matches||paused||hover||!visible||document.hidden||last()===0||carousel.contains(document.activeElement)||document.body.classList.contains('promo-itinerary-modal-open'))return;timer=setTimeout(()=>{if(!document.documentElement.classList.contains('hoe-page-scrolling'))go((active+1)%(last()+1));schedule();},3000);};
 const go=i=>{if(!slides.length)return;i=Math.max(0,Math.min(i,last()));track.scrollTo({left:offset(i),behavior:reduced.matches?'auto':'smooth'});paint(i);};
 const refresh=()=>{slides=Array.from(track.querySelectorAll(':scope > .hero-promo-slide'));dots=Array.from(carousel.querySelectorAll('.hero-promo-pagination button'));carousel.classList.toggle('has-fourth-promotion',slides.length>3);track.style.removeProperty('height');for(const slide of slides)slide.style.removeProperty('height');paint(active);for(const arrow of carousel.querySelectorAll('.hero-promo-arrow'))arrow.hidden=last()===0;schedule();};
 const pause=()=>{paused=true;clearTimeout(timer);};
 for(const [direction,step] of [['previous',-1],['next',1]]){
  const arrow=document.createElement('button');arrow.type='button';arrow.className='hero-promo-arrow hero-promo-arrow-'+direction;arrow.setAttribute('aria-label',direction==='next'?'Next departure':'Previous departure');arrow.setAttribute('aria-controls',track.id);arrow.addEventListener('click',()=>{pause();go((active+step+last()+1)%(last()+1));});carousel.appendChild(arrow);
 }
 carousel.addEventListener('click',e=>{const dot=e.target.closest('.hero-promo-pagination button');if(dot){pause();go(dots.indexOf(dot));}});
 carousel.addEventListener('pointerdown',pause,{passive:true});carousel.addEventListener('focusin',pause);
 carousel.addEventListener('mouseenter',()=>{hover=true;clearTimeout(timer);});carousel.addEventListener('mouseleave',()=>{hover=false;schedule();});
 document.addEventListener('visibilitychange',schedule);
 track.addEventListener('scroll',()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!slides.length)return;let best=0,distance=Infinity;for(let i=0;i<=last();i++){const d=Math.abs(track.scrollLeft-offset(i));if(d<distance){distance=d;best=i;}}if(best!==active)paint(best);});},{passive:true});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.15}).observe(carousel);
 const changed=()=>{track.scrollTo({left:0,behavior:'auto'});active=0;refresh();};
 desktop.addEventListener('change',changed);reduced.addEventListener('change',schedule);
 track.addEventListener('hoe:promotions-refreshed',()=>requestAnimationFrame(refresh));
 if(window.heroPromotionsReady)window.heroPromotionsReady.then(refresh,refresh);
 refresh();
})();
