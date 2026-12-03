"use strict";
window.heroPromotionsReady=(async()=>{
 if(window.HOEHeroDOMReady)await window.HOEHeroDOMReady;
 const carousel=document.getElementById("heroPromoCarousel"),track=document.getElementById("heroPromoTrack");if(!carousel||!track)return;
 const unavailable=()=>{window.heroPromoRecords=[];const msg=document.createElement("p");msg.setAttribute("role","status");msg.textContent="Current tour packages are temporarily unavailable. Please contact our team.";track.replaceChildren(msg);carousel.querySelector(".hero-promo-pagination")?.replaceChildren();track.dispatchEvent(new Event("hoe:promotions-refreshed"));};

 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 // The homepage begins this public, uncached read before loading the SDK.
 let result=await (window.HOEHeroCataloguePrefetch||Promise.resolve(null));
 if(!result||result.error||!Array.isArray(result.data)){
   // Only the error path needs the SDK; never wait for it on a successful public prefetch.
   if(!window.HOEPublicCatalogue&&document.readyState==="loading"){
     await new Promise(resolve=>document.addEventListener("DOMContentLoaded",resolve,{once:true}));
   }else if(!window.HOEPublicCatalogue&&window.HOEPublicCatalogueReady){
     await window.HOEPublicCatalogueReady;
   }
   const db=window.HOEPublicCatalogue;
   if(!db){unavailable();return;}
   const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),6000);
   try{result=await db.from("site_hero_promotions").select("*").eq("is_active",true).order("sort_order").order("created_at").abortSignal(controller.signal);}
   catch(_){unavailable();return;}finally{clearTimeout(timeout);}
 }
 const{data,error}=result;
 if(error||!Array.isArray(data)){unavailable();return;}
 if(!data.length){unavailable();track.firstElementChild.textContent="No current group departures are listed. Contact our team for a custom tour.";return;}
 // Public card headlines are keyed by stable promotion IDs, not by mutable catalogue names.
 const seoTitles=Object.freeze({"e24fe087-b29a-461a-868a-852c2651ed67":"Winter Spiti Valley Tour Package","1d2b887f-e4dd-4216-a38f-e858e5a07201":"Spiti Valley Group Tour Package","77a1d9fc-b6a7-4cb9-a34d-566bfd710264":"New Year Spiti Valley Tour"});
 const cardTitle=c=>seoTitles[c.id]||[c.title_line1,c.title_emphasis,c.title_line2].filter(Boolean).join(" ");
 function compactPackageFacts(r){const facts=Array.isArray(r.facts)?r.facts.map(x=>String(x).trim()):[];const d=Number(r.duration_days),g=Number(r.package_guest_count);const duration=Number.isInteger(d)&&d>0?(d-1)+" Nights / "+d+" Days":facts.find(x=>/\b\d+\s*nights?\s*\/\s*\d+\s*days?\b/i.test(x))||"";const guestFact=facts.find(x=>/\b\d+\s*(?:guests?|travell?ers?|persons?|pax)\b/i.test(x));const guest=Number.isInteger(g)&&g>0?g+" guests":guestFact?.match(/\b\d+\s*(?:guests?|travell?ers?|persons?|pax)\b/i)?.[0]||"";const pickup=facts.find(x=>/\b(?:pickup|pick-up|drop|chandigarh|delhi|ambala|kalka)\b/i.test(x)&&!/\bcustom itinerary\b/i.test(x))||"";return [duration,guest,pickup].filter(Boolean);}
 const cards=data;
 window.heroPromoRecords=cards;
 const markup=cards.map((c,i)=>{
  const pct=c.total_seats?Math.min(100,Math.round(c.booked_count/c.total_seats*100)):0;
  const full=c.top_label==='GROUP TOUR' && Number(c.total_seats)>0 && Number(c.booked_count)>=Number(c.total_seats);
  const factValues=compactPackageFacts(c);const facts=factValues.map(x=>'<span>'+esc(x)+'</span>').join("");
  const seats=c.top_label==='GROUP TOUR'&&c.total_seats?'<div class="mobile-departure-seats"><strong>'+esc(c.booked_count)+' of '+esc(c.total_seats)+' people booked</strong><span>'+(full?'Bookings closed':'Only '+esc(Math.max(0,c.total_seats-c.booked_count))+' seats left')+'</span></div>':'';
  const progress=c.top_label==='GROUP TOUR'&&c.total_seats?'<div class="mobile-departure-track" role="progressbar" aria-label="Tour seats booked" aria-valuemin="0" aria-valuemax="'+Number(c.total_seats)+'" aria-valuenow="'+Number(c.booked_count)+'"><span style="width:'+pct+'% !important"></span></div>':'';
  const itinerary='<a class="mobile-departure-cta mobile-departure-itinerary" href="'+esc(({"1d2b887f-e4dd-4216-a38f-e858e5a07201":"/kinnaur-spiti-group-tour-december-2026/","e24fe087-b29a-461a-868a-852c2651ed67":"/winter-spiti-expedition-december-2026/","77a1d9fc-b6a7-4cb9-a34d-566bfd710264":"/new-year-winter-spiti-group-tour-2026-2027/"})[c.id]||("/travel-package.html?section=spiti&id="+encodeURIComponent(c.id)))+'" data-itinerary-promo="'+esc(c.id)+'">'+esc(c.itinerary_label)+' <span aria-hidden="true">→</span></a>';
  const booking=full?'<span class="mobile-departure-cta" role="status" aria-disabled="true" style="cursor:default;pointer-events:none">FULLY BOOKED</span>':'<a class="mobile-departure-cta" href="'+esc(c.cta_url)+'" target="_blank" rel="noopener noreferrer">'+esc(c.cta_label)+' <span aria-hidden="true">↗</span></a>';
  return '<div class="hero-promo-slide" role="group" aria-roledescription="slide" aria-label="'+(i+1)+' of '+cards.length+'"><section class="mobile-next-departure'+(i>0?' mobile-departure-secondary':'')+'" aria-label="'+esc(cardTitle(c))+'" data-promo-id="'+esc(c.id)+'"><div class="mobile-departure-topline"><span class="mobile-departure-live-dot" aria-hidden="true"></span> '+esc(c.top_label==='GROUP TOUR'?'GROUP TOUR':'TOUR PACKAGE')+' <span class="mobile-departure-season">'+esc(c.season_label)+'</span></div><p class="mobile-departure-kicker">'+esc(c.kicker)+'</p><h2>'+(seoTitles[c.id]?esc(cardTitle(c)):(esc(c.title_line1)+' '+(c.title_emphasis?'<em>'+esc(c.title_emphasis)+'</em>':'')+(c.title_line2?'<br>'+esc(c.title_line2):'')))+'</h2><div class="mobile-departure-date">'+esc(c.date_label)+'</div><div class="mobile-departure-facts">'+facts+'</div><div class="mobile-departure-price">'+(Number(c.price_per_person)>0?'<strong>₹'+Number(c.price_per_person).toLocaleString("en-IN")+'</strong>'+(Number(c.original_price_per_person)>Number(c.price_per_person)?' <s>₹'+Number(c.original_price_per_person).toLocaleString("en-IN")+'</s><span class="hoe-save">Save ₹'+(Number(c.original_price_per_person)-Number(c.price_per_person)).toLocaleString("en-IN")+'</span>':'')+'<small>/ person</small>':'<strong>Price on request</strong>')+'</div>'+seats+progress+itinerary+booking+'</section></div>';
 }).join("");
 // Render photos from the current record only.
 // Build the replacement off-DOM, then publish the complete cards together.
 {
   const key = card => (card.querySelector("h2")?.textContent || "").toLowerCase().replace(/\s+/g,"").replace(/&/g,"and");
   const existing = Array.from(track.querySelectorAll(".hero-promo-slide > .mobile-next-departure"));
   const template = document.createElement("template");
   template.innerHTML = markup;
   for (const card of template.content.querySelectorAll(".mobile-next-departure")) {
     const previous = existing.find(old => old.dataset.promoId && old.dataset.promoId === card.dataset.promoId) || existing.find(old => key(old) === key(card));
     const title = key(card);
     const record=cards.find(c=>String(c.id)===card.dataset.promoId);
     const path=record?.photo_path;
     const weeklyPhoto=({"winter-spiti-valley-group-tour-12-dec-2026":{"slug":"winter-spiti-valley-group-tour-12-dec-2026","file":"Kee_monastery_Spiti_Valley_(edited).jpg","alt":"Key Monastery overlooking snowy Spiti Valley","author":"Kulbhushan Singh Suryawanshi; edited by Aristeas","version":"4.0","source":"https://commons.wikimedia.org/wiki/File:Kee_monastery_Spiti_Valley_%28edited%29.jpg","license":"https://creativecommons.org/licenses/by-sa/4.0/","original":"https://upload.wikimedia.org/wikipedia/commons/f/f5/Kee_monastery_Spiti_Valley_%28edited%29.jpg","url":"/public-media/weekly-spiti-v11/winter-spiti-valley-group-tour-12-dec-2026.webp"},"january-winter-spiti-expedition-2-jan-2027":{"slug":"january-winter-spiti-expedition-2-jan-2027","file":"SPITI_IN_WINTER.jpg","alt":"Winter Spiti mountain and river landscape","author":"Konu-9712","version":"4.0","source":"https://commons.wikimedia.org/wiki/File:SPITI_IN_WINTER.jpg","license":"https://creativecommons.org/licenses/by-sa/4.0/","original":"https://upload.wikimedia.org/wikipedia/commons/c/c6/SPITI_IN_WINTER.jpg","url":"/public-media/weekly-spiti-v11/january-winter-spiti-expedition-2-jan-2027.webp"},"spiti-snow-season-tour-9-jan-2027":{"slug":"spiti-snow-season-tour-9-jan-2027","file":"Kibber_village,_Spiti_valley,_Himachal_Pradesh.JPG","alt":"Snow-covered Kibber village in Spiti","author":"Ksuryawanshi","version":"4.0","source":"https://commons.wikimedia.org/wiki/File:Kibber_village%2C_Spiti_valley%2C_Himachal_Pradesh.JPG","license":"https://creativecommons.org/licenses/by-sa/4.0/","original":"https://upload.wikimedia.org/wikipedia/commons/1/1a/Kibber_village%2C_Spiti_valley%2C_Himachal_Pradesh.JPG","url":"/public-media/weekly-spiti-v11/spiti-snow-season-tour-9-jan-2027.webp"},"winter-spiti-valley-road-trip-16-jan-2027":{"slug":"winter-spiti-valley-road-trip-16-jan-2027","file":"Chicham_Bridge_in_Spiti.jpg","alt":"Chicham Bridge and Spiti mountain road","author":"Nrr1729","version":"4.0","source":"https://commons.wikimedia.org/wiki/File:Chicham_Bridge_in_Spiti.jpg","license":"https://creativecommons.org/licenses/by-sa/4.0/","original":"https://upload.wikimedia.org/wikipedia/commons/3/39/Chicham_Bridge_in_Spiti.jpg","url":"/public-media/weekly-spiti-v11/winter-spiti-valley-road-trip-16-jan-2027.webp"},"kinnaur-spiti-winter-group-tour-23-jan-2027":{"slug":"kinnaur-spiti-winter-group-tour-23-jan-2027","file":"Snow_caps_at_chitkul_village.jpg","alt":"Chitkul village and snowy Kinnaur peaks","author":"Vishalnagula","version":"4.0","source":"https://commons.wikimedia.org/wiki/File:Snow_caps_at_chitkul_village.jpg","license":"https://creativecommons.org/licenses/by-sa/4.0/","original":"https://upload.wikimedia.org/wikipedia/commons/b/be/Snow_caps_at_chitkul_village.jpg","url":"/public-media/weekly-spiti-v11/kinnaur-spiti-winter-group-tour-23-jan-2027.webp"},"spiti-valley-winter-expedition-30-jan-2027":{"slug":"spiti-valley-winter-expedition-30-jan-2027","file":"Kinner_Kailash_Mountain_Range_(edited).jpg","alt":"Kinner Kailash mountain range above Kalpa in December","author":"Anubhav Agarwal; edited by UnpetitproleX","version":"4.0","source":"https://commons.wikimedia.org/wiki/File:Kinner_Kailash_Mountain_Range_%28edited%29.jpg","license":"https://creativecommons.org/licenses/by-sa/4.0/","original":"https://upload.wikimedia.org/wikipedia/commons/d/db/Kinner_Kailash_Mountain_Range_%28edited%29.jpg","url":"/public-media/weekly-spiti-v11/spiti-valley-winter-expedition-30-jan-2027.webp"}})[record?.slug];
     if(typeof path==="string" && /^hero-promotions\/[a-z0-9-]+\/[a-f0-9-]+\.webp$/.test(path)){
       const img=document.createElement("img");img.className="hoe-promo-thumb";img.dataset.customPhoto=path;
       img.alt=(card.querySelector("h2")?.textContent||"Himalayan tour")+" — tour background";
       img.loading=card.parentElement===template.content.firstElementChild?"eager":"lazy";img.fetchPriority=card.parentElement===template.content.firstElementChild?"high":"low";img.decoding="async";
       img.onerror=()=>{img.onerror=null;img.src=title.includes("spiti")?"/responsive-media/spiti-640.webp":"/responsive-media/kinnaur-640.webp";};
       img.src="https://ynkoiuyjevclypumnyes.supabase.co/storage/v1/object/public/marketplace-service-photos/"+path;
       card.prepend(img);
     } else if(weeklyPhoto){
       const img=document.createElement("img");img.className="hoe-promo-thumb";img.dataset.customPhoto=weeklyPhoto.url;img.alt=weeklyPhoto.alt;img.title=weeklyPhoto.author+" · CC BY-SA "+weeklyPhoto.version+" · Wikimedia Commons";img.loading=card.parentElement===template.content.firstElementChild?"eager":"lazy";img.fetchPriority=card.parentElement===template.content.firstElementChild?"high":"low";img.decoding="async";img.referrerPolicy="no-referrer";
       img.onerror=()=>{img.onerror=null;img.src="/responsive-media/spiti-640.webp";};
       img.src=weeklyPhoto.url;card.prepend(img);
     } else {
       const img = document.createElement("img");
       img.className = "hoe-promo-thumb";
       img.alt = "Himalayan mountain landscape";
       img.loading = card.parentElement === template.content.firstElementChild ? "eager" : "lazy";
       img.fetchPriority = card.parentElement === template.content.firstElementChild ? "high" : "low";
       img.decoding = "async";
       const spiti = title.includes("spiti") && !title.includes("kinnaur");
       img.src = spiti ? "/responsive-media/spiti-640.webp" : "/responsive-media/kinnaur-640.webp";
       img.dataset.customPhoto = img.getAttribute("src");
       img.width = spiti ? 1350 : 1200;
       img.height = spiti ? 1800 : 1600;
       card.prepend(img);
     }
     const route = previous?.querySelector(".hoe-ticket-route");
     if (route) card.append(route.cloneNode(true));
     card.classList.add("hoe-cinematic-ticket");const badge=document.createElement('span');badge.className='hoe-group-tour-label';badge.textContent=record?.top_label==='GROUP TOUR'?'GROUP TOUR':'TOUR PACKAGE';card.prepend(badge);
   }
   const next = Array.from(template.content.children);
   const current = Array.from(track.children);
   // Keep the scroll anchor and poster nodes in place for the common unchanged order.
   if (next.length === current.length && next.every((slide,i) => key(slide) === key(current[i]))) {
     next.forEach((slide,i) => {
       const oldCard = current[i].querySelector(".mobile-next-departure");
       const newCard = slide.querySelector(".mobile-next-departure");
       const oldPhoto = oldCard.querySelector("img.hoe-promo-thumb");
       const oldHeading = oldCard.querySelector("h2");
       const newPhoto = newCard.querySelector("img.hoe-promo-thumb");
       const newHeading = newCard.querySelector("h2");
       if (oldPhoto && newPhoto && oldPhoto.getAttribute("src")===newPhoto.getAttribute("src") && oldPhoto.dataset.customPhoto===newPhoto.dataset.customPhoto) newPhoto.replaceWith(oldPhoto);
       if (oldHeading && newHeading && oldHeading.innerHTML === newHeading.innerHTML) {
         oldHeading.classList.remove("hoe-promo-heading-reveal");
         newHeading.replaceWith(oldHeading);
       }
       current[i].setAttribute("aria-label",slide.getAttribute("aria-label"));
       oldCard.className = newCard.className;
       oldCard.setAttribute("aria-label",newCard.getAttribute("aria-label"));
       oldCard.dataset.promoId = newCard.dataset.promoId;
       oldCard.replaceChildren(...newCard.childNodes);
     });
     // Notify existing direct-child observers without disturbing the card order.
     track.dispatchEvent(new Event("hoe:promotions-refreshed"));
   } else {
     track.replaceChildren(template.content);
   }
 }
 const dots=cards.map((c,i)=>'<button type="button" '+(i===0?'class="is-active" aria-current="true"':'')+' aria-label="Show '+esc(cardTitle(c))+'"></button>').join("");
 let pagination=carousel.querySelector(".hero-promo-pagination");if(!pagination){pagination=document.createElement("div");pagination.className="hero-promo-pagination";pagination.setAttribute("aria-label","Choose a group departure");carousel.appendChild(pagination);}pagination.innerHTML=dots;track.dispatchEvent(new Event("hoe:promotions-refreshed"));
})().finally(()=>document.documentElement.classList.remove("hoe-live-hero-pending"));