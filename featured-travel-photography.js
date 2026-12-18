(()=>{"use strict";const section=document.getElementById("featured-travel-photography"),carousel=document.getElementById("featuredTravelCarousel"),track=document.getElementById("featuredTravelTrack"),dots=document.getElementById("featuredTravelDots"),prev=document.getElementById("featuredTravelPrev"),next=document.getElementById("featuredTravelNext");if(!section||!carousel||!track)return;const fallbackPhotos=Array.from(track.querySelectorAll("img[src]")).map(img=>({image_url:img.getAttribute("src"),alt_text:img.alt,srcset:img.getAttribute("srcset"),sizes:img.getAttribute("sizes")}));let photos=[],index=0,startX=0,lastX=0,dragging=false,timer=null;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,desktopImagesOnly=matchMedia("(min-width: 761px)").matches;

// Shared ribbon on desktop and mobile.
// Mobile only: seamless rightward photo ribbon, no timed slide jumps.
const motion=matchMedia("(prefers-reduced-motion: reduce)");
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
   img.src=window.hoePublicMedia?window.hoePublicMedia(p.image_url):p.image_url;if(p.srcset){img.srcset=p.srcset;img.sizes=p.sizes;}
   item.appendChild(img);group.appendChild(item);
  });return group;
 };
 const ribbon=document.createElement("div");ribbon.className="hoe-photo-ribbon-motion";ribbon.append(makeGroup(false),makeGroup(true));track.replaceChildren(ribbon);
 track.style.setProperty("--hoe-photo-seconds",Math.max(12,photos.length*5)+"s");
 section.classList.toggle("hoe-photo-single",photos.length===1);
 setPaused(false);
 // No pointer capture, scroll listener, or off-screen observer: vertical page scrolling never resets motion.
 carousel.addEventListener("click",()=>{if(!motion.matches&&photos.length>1)setPaused(!paused);});
 carousel.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!motion.matches&&photos.length>1){e.preventDefault();setPaused(!paused);}});
 // Preserve the desktop implementation on normal desktop loads; reinitialise on crossing layout breakpoint.
}
async function loadGallery(){try{const client=window.HOEPublicCatalogue||window.supabase.createClient("https://ynkoiuyjevclypumnyes.supabase.co","sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-");const {data,error}=await client.from("featured_travel_photos").select("title,caption,alt_text,image_url,sort_order").eq("is_active",true).order("sort_order",{ascending:true});if(error)throw error;
 photos=(data||[]).filter(p=>p.image_url);const seen=new Set(photos.map(p=>new URL(p.image_url,location.origin).href));photos.push(...fallbackPhotos.filter(p=>!seen.has(new URL(p.image_url,location.origin).href)));if(!photos.length)return;renderRibbon();section.hidden=false;
}catch(e){console.info("Featured photography is not configured yet.",e.message);if(fallbackPhotos.length){photos=fallbackPhotos;renderRibbon();section.hidden=false;}}finally{document.documentElement.classList.remove("hoe-gallery-pending");}}
let started=false,io;function start(){if(started)return;started=true;io?.disconnect();loadGallery();}
if(matchMedia("(max-width:760px)").matches&&"IntersectionObserver" in window){
 const anchor=section.previousElementSibling;
 if(anchor){io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();},{rootMargin:"450px 0px"});io.observe(anchor);}
 const after=()=>{if("requestIdleCallback" in window)requestIdleCallback(start,{timeout:3000});else setTimeout(start,1500);};
 if(document.readyState==="complete")after();else window.addEventListener("load",after,{once:true});
}else start();
})();