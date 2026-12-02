(() => {
 const carousel=document.getElementById('heroPromoCarousel'),track=document.getElementById('heroPromoTrack');
 if(!carousel||!track)return;
 const desktop=matchMedia('(min-width:761px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let slides=[],dots=[],active=0,frame=0;
 const last=()=>Math.max(0,slides.length-(desktop.matches?3:1));
 const offset=i=>slides[i].offsetLeft-slides[0].offsetLeft;
 const paint=i=>{active=Math.max(0,Math.min(i,last()));dots.forEach((d,n)=>{d.classList.toggle('is-active',n===active);if(n===active)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});};
 const go=i=>{if(!slides.length)return;i=Math.max(0,Math.min(i,last()));track.scrollTo({left:offset(i),behavior:reduced.matches?'auto':'smooth'});paint(i);};
 const refresh=()=>{slides=Array.from(track.querySelectorAll(':scope > .hero-promo-slide'));dots=Array.from(carousel.querySelectorAll('.hero-promo-pagination button'));carousel.classList.toggle('has-fourth-promotion',slides.length>3);track.style.removeProperty('height');for(const slide of slides)slide.style.removeProperty('height');paint(active);for(const arrow of carousel.querySelectorAll('.hero-promo-arrow'))arrow.hidden=last()===0;};
 for(const [direction,step] of [['previous',-1],['next',1]]){
  const arrow=document.createElement('button');arrow.type='button';arrow.className='hero-promo-arrow hero-promo-arrow-'+direction;arrow.setAttribute('aria-label',direction==='next'?'Next departure':'Previous departure');arrow.setAttribute('aria-controls',track.id);arrow.addEventListener('click',()=>{go((active+step+last()+1)%(last()+1));});carousel.appendChild(arrow);
 }
 carousel.addEventListener('click',e=>{const dot=e.target.closest('.hero-promo-pagination button');if(dot){go(dots.indexOf(dot));}});
 track.addEventListener('scroll',()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!slides.length)return;let best=0,distance=Infinity;for(let i=0;i<=last();i++){const d=Math.abs(track.scrollLeft-offset(i));if(d<distance){distance=d;best=i;}}if(best!==active)paint(best);});},{passive:true});
 desktop.addEventListener('change',refresh);
 track.addEventListener('hoe:promotions-refreshed',()=>requestAnimationFrame(refresh));
 if(window.heroPromotionsReady)window.heroPromotionsReady.then(refresh,refresh);
 refresh();
})();
