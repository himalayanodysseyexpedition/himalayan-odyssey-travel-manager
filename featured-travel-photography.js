(()=>{"use strict";const section=document.getElementById("featured-travel-photography"),carousel=document.getElementById("featuredTravelCarousel"),track=document.getElementById("featuredTravelTrack"),dots=document.getElementById("featuredTravelDots"),prev=document.getElementById("featuredTravelPrev"),next=document.getElementById("featuredTravelNext");if(!section||!carousel||!track)return;const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));let photos=[],index=0,startX=0,lastX=0,dragging=false,timer=null;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,desktopImagesOnly=matchMedia("(min-width: 761px)").matches;
let galleryVisible=typeof IntersectionObserver==="undefined";
const watchGallery=(start,stop)=>{if(typeof IntersectionObserver==="undefined"){start();return;}const observer=new IntersectionObserver(entries=>{galleryVisible=entries.some(entry=>entry.isIntersecting);if(galleryVisible)start();else stop();},{threshold:0});observer.observe(carousel);};
function initDesktop(){
 // Desktop renders only the current three photos, without 3D layers or autoplay.
 let active=0, drag=null, near=false;
 const slots=new Map();
 section.classList.add("featured-travel-lightweight");
 function renderDesktop(){
  if(!near||!photos.length)return;
  const count=Math.min(3,photos.length);
  const indexes=Array.from({length:count},(_,i)=>(active+i-Math.floor(count/2)+photos.length)%photos.length);
  const wanted=new Set(indexes);
  for(const [i,node] of slots){
   if(!wanted.has(i)){node.remove();slots.delete(i);}
  }
  indexes.forEach((i,position)=>{
   let item=slots.get(i);
   if(!item){
    const p=photos[i];
    item=document.createElement("article");
    item.className="featured-travel-slide";
    item.setAttribute("role","group");
    item.setAttribute("aria-roledescription","slide");
    item.setAttribute("aria-label",(i+1)+" of "+photos.length);
    const img=document.createElement("img");
    img.alt=p.alt_text||p.title||"Himalayan travel photograph";
    img.width=360;img.height=480;
    img.loading="lazy";img.decoding="async";img.fetchPriority="low";
    img.draggable=false;
    img.src=window.hoePublicMedia?window.hoePublicMedia(p.image_url):p.image_url;
    item.appendChild(img);
    slots.set(i,item);
   }
   item.classList.toggle("is-active",i===active);
   if(track.children[position]!==item)track.insertBefore(item,track.children[position]||null);
  });
 }
 function goDesktop(value){
  if(!photos.length)return;
  active=(value+photos.length)%photos.length;
  near=true;renderDesktop();
 }
 [prev,next].forEach((button,i)=>{
  if(!button)return;
  button.addEventListener("click",e=>{e.preventDefault();goDesktop(active+(i===0?-1:1));});
 });
 carousel.addEventListener("pointerdown",e=>{
  if(e.target.closest("button")||!e.isPrimary||(e.pointerType==="mouse"&&e.button!==0))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 carousel.addEventListener("pointerup",e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy))goDesktop(active+(dx<0?1:-1));
 });
 ["pointercancel","pointerleave"].forEach(name=>carousel.addEventListener(name,()=>{drag=null;}));
 carousel.addEventListener("keydown",e=>{
  if(e.key==="ArrowRight"){e.preventDefault();goDesktop(active+1);}
  else if(e.key==="ArrowLeft"){e.preventDefault();goDesktop(active-1);}
  else if(e.key==="Home"){e.preventDefault();goDesktop(0);}
  else if(e.key==="End"){e.preventDefault();goDesktop(photos.length-1);}
 });
 (async()=>{
  try{
   const client=window.supabase.createClient("https://ynkoiuyjevclypumnyes.supabase.co","sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-");
   const {data,error}=await client.from("featured_travel_photos").select("title,caption,alt_text,image_url,sort_order").eq("is_active",true).order("sort_order",{ascending:true});
   if(error)throw error;
   photos=(data||[]).filter(p=>p.image_url);
   if(!photos.length)return;
   active=Math.floor(photos.length/2);
   [prev,next].forEach(button=>{if(button)button.disabled=photos.length<2;});
   section.hidden=false;
   if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
     if(!entries.some(entry=>entry.isIntersecting))return;
     near=true;observer.disconnect();renderDesktop();
    },{rootMargin:"400px 0px"});
    observer.observe(carousel);
   }else{near=true;renderDesktop();}
  }catch(e){console.info("Featured photography is not configured yet.",e.message);}
 })();
}
if(desktopImagesOnly){initDesktop();return;}
// Mobile only: seamless rightward photo ribbon, no timed slide jumps.
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const mobileWidth=matchMedia("(max-width:760px)");
let paused=false;
function setPaused(value){paused=value;section.classList.toggle("hoe-photo-paused",paused);carousel.setAttribute("aria-label",paused?"Travel photographs, motion paused. Tap or press Space to resume.":"Travel photographs, moving left to right. Tap or press Space to pause.");}
function renderRibbon(){
 section.classList.add("hoe-photo-ribbon");
 const makeGroup=(duplicate)=>{
  const group=document.createElement("div");group.className="hoe-photo-ribbon-group";
  if(duplicate)group.setAttribute("aria-hidden","true");
  photos.forEach(p=>{
   const item=document.createElement("article");item.className="featured-travel-slide";
   const img=document.createElement("img");img.alt=duplicate?"":p.alt_text||p.title||"Himalayan travel photograph";
   img.width=360;img.height=480;img.decoding="async";img.loading="lazy";img.fetchPriority="low";img.draggable=false;
   img.src=window.hoePublicMedia?window.hoePublicMedia(p.image_url):p.image_url;
   item.appendChild(img);group.appendChild(item);
  });return group;
 };
 const ribbon=document.createElement("div");ribbon.className="hoe-photo-ribbon-motion";ribbon.append(makeGroup(false),makeGroup(true));track.replaceChildren(ribbon);
 track.style.setProperty("--hoe-photo-seconds",Math.max(12,photos.length*5)+"s");
 section.classList.toggle("hoe-photo-single",photos.length===1);
 setPaused(false);
 // No pointer capture, scroll listener, or off-screen observer: vertical page scrolling never resets motion.
 carousel.addEventListener("click",()=>{if(mobileWidth.matches&&!motion.matches&&photos.length>1)setPaused(!paused);});
 carousel.addEventListener("keydown",e=>{if(mobileWidth.matches&&(e.key===" "||e.key==="Enter")&&!motion.matches&&photos.length>1){e.preventDefault();setPaused(!paused);}});
 // Preserve the desktop implementation on normal desktop loads; reinitialise on crossing layout breakpoint.
 mobileWidth.addEventListener?.("change",e=>{if(!e.matches){section.classList.remove("hoe-photo-ribbon","hoe-photo-paused","hoe-photo-single");track.replaceChildren();initDesktop();}},{once:true});
}
(async()=>{try{const client=window.supabase.createClient("https://ynkoiuyjevclypumnyes.supabase.co","sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-");const {data,error}=await client.from("featured_travel_photos").select("title,caption,alt_text,image_url,sort_order").eq("is_active",true).order("sort_order",{ascending:true});if(error)throw error;
 photos=(data||[]).filter(p=>p.image_url);if(!photos.length)return;renderRibbon();section.hidden=false;
}catch(e){console.info("Featured photography is not configured yet.",e.message);}finally{document.documentElement.classList.remove("hoe-gallery-pending");}})();
})();