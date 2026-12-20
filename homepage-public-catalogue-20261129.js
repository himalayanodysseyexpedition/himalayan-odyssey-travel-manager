
"use strict";

/* SUPABASE CONFIGURATION */
const SUPABASE_URL = "https://ynkoiuyjevclypumnyes.supabase.co";
const SUPABASE_KEY = "sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-";

/* Read-only PostgREST client for the public homepage. Never handles auth or writes.
   Server RLS and the same publishable key remain the security boundary. */
function createHomepagePublicCatalogue(base,key,fetcher=fetch){
 const tables=new Set(["packages","itineraries","itinerary_days","cabs","hotels","hotel_photos","destinations","site_hero_promotions","site_destination_promotions","featured_travel_photos"]);
 return {from(table){
  if(!tables.has(table))throw Error("Unsupported public catalogue table");
  const params=new URLSearchParams();let signal,single=false,request;
  const builder={
   select(columns="*"){params.set("select",columns);return this;},
   eq(column,value){params.append(column,"eq."+String(value));return this;},
   in(column,values){params.append(column,"in.("+values.map(v=>'"'+String(v).replace(/["\\]/g,"\\$&")+'"').join(",")+")");return this;},
   order(column,options={}){const order=column+(options.ascending===false?".desc":".asc");params.set("order",[params.get("order"),order].filter(Boolean).join(","));return this;},
   limit(n){params.set("limit",String(n));return this;},
   abortSignal(value){signal=value;return this;},
   maybeSingle(){single=true;return this;},
   then(resolve,reject){if(!request)request=(async()=>{
    try{const response=await fetcher(base+"/rest/v1/"+table+"?"+params,{headers:{apikey:key,Accept:"application/json"},cache:"no-store",signal:signal||(typeof AbortSignal!=="undefined"&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined)});
     const data=await response.json();if(!response.ok)return {data:null,error:data||{message:"Catalogue unavailable"}};
     if(single){if(!Array.isArray(data)||data.length>1)return {data:null,error:{message:"Expected at most one catalogue record"}};return {data:data[0]||null,error:null};}
     return {data,error:null};
    }catch(error){return {data:null,error};}
   })();return request.then(resolve,reject);}
  };return builder;
 }};
}
const db=createHomepagePublicCatalogue(SUPABASE_URL,SUPABASE_KEY);
window.HOEPublicCatalogue = db;

/* Share the published itinerary request between the package and itinerary sections. */
let publishedItinerariesRequest;
function getPublishedItineraries() {
  if (!publishedItinerariesRequest) {
    const query = db
      .from("itineraries")
      .select("id,package_id,title,destination,duration_days,duration_nights,price,summary,published,created_at,gallery_images,cover_image")
      .eq("published", true)
      .order("created_at", { ascending: false });
    // Supabase query builders are thenables; share one actual request on both viewports.
    publishedItinerariesRequest = Promise.resolve(query);
  }
  return publishedItinerariesRequest;
}

/* COMMON FUNCTIONS */
function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function rupees(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

// Use the dedicated noindex enquiry page, not a parameter variant of the homepage.
function catalogueEnquiryUrl(values) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (["package","itinerary","hotel","topic"].includes(key) && value != null && String(value).trim()) params.set(key, String(value).trim());
  }
  return "/build-your-trip/" + (params.size ? "?" + params.toString() : "");
}

function whatsappLink(message) {
  return "https://wa.me/919816929669?text=" + encodeURIComponent(message);
}

function imageFallback(label, height = 220) {
  return `<div style="height:${height}px;display:grid;place-items:center;text-align:center;padding:20px;background:#dce5df;color:#52645e;font-size:13px">${safe(label)}</div>`;
}

window.imageFallback = imageFallback;

function showLoadingError(element, title, message, enquiry) {
  element.innerHTML = `
    <div class="hotel-empty">
      <h3>${safe(title)}</h3>
      <p>${safe(message)}</p>
      <a class="btn" href="${whatsappLink(enquiry)}">Contact Us</a>
    </div>`;
}

/* Match each package to a destination photograph when no custom cover is saved. */
function packageImageFor(pkg) {
  const destination = String(pkg.destination || "").toLowerCase();
  const details = [pkg.name,pkg.destination,pkg.description,pkg.Description,pkg.itinerary].filter(Boolean).join(" ").toLowerCase();
  const photos = [
    {keys:["spiti","kaza","tabo","pin valley","dhankar","langza","kibber"],src:"/responsive-media/spiti-640.webp",alt:"Spiti Valley Himalayan landscape"},
    {keys:["kinnaur","sangla","chitkul","kalpa","reckong"],src:"/responsive-media/kinnaur-640.webp",alt:"Kinnaur mountain valley"},
    {keys:["narkanda","hatu peak","theog"],src:"/responsive-media/narkanda-640.webp",alt:"Narkanda mountain landscape"},
    {keys:["manali","solang","atal tunnel","sissu"],src:"/responsive-media/manali-640.webp",alt:"Manali Himalayan mountain landscape"},
    {keys:["kasol","parvati","manikaran","pulga","tosh"],src:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/The_Parbati_River%2C_Kasol%2C_Himachal_Pradesh.jpg/960px-The_Parbati_River%2C_Kasol%2C_Himachal_Pradesh.jpg",alt:"Parvati River in Kasol"},
    {keys:["jibhi","tirthan","jalori","serolsar"],src:"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Jibhi_Waterfall%2C_Jibhi%2C_Himachal_Pradesh.jpg/960px-Jibhi_Waterfall%2C_Jibhi%2C_Himachal_Pradesh.jpg",alt:"Jibhi forest waterfall"},
    {keys:["shimla","kufri","mall road"],src:"https://staticimg.amarujala.com/assets/images/2021/02/17/christ-church-shimla_1613564278.jpeg",alt:"Shimla heritage town"}
  ];
  const match = photos.find(photo => photo.keys.some(key => destination.includes(key))) ||
    photos.find(photo => photo.keys.some(key => details.includes(key)));
  return match || {src:"/responsive-media/spiti-640.webp",alt:"Himalayan mountain journey"};
}

async function loadPackages() {
  const list = document.getElementById("packageList");
  if (!list) return;

  if (!db) {
    showLoadingError(list,"Packages Temporarily Unavailable","The website connection could not be started.","Please share your available tour packages.");
    return;
  }

  try {
    const {data,error} = await db
      .from("packages")
      .select("*")
      .order("created_at",{ascending:false});

    if (error) throw error;

    if (!data || !data.length) {
      showLoadingError(list,"New Journeys Coming Soon","Contact us for our latest Himalayan tour packages.","Please share your available tour packages.");
      return;
    }

    let linkedItineraries = [];
    try {
      const {data:rows,error:itineraryError} = await getPublishedItineraries();
      if (itineraryError) console.warn('Linked itineraries unavailable:', itineraryError);
      else linkedItineraries = rows || [];
    } catch (itineraryError) { console.warn('Linked itineraries unavailable:', itineraryError); }

    const itineraryPageFor = p => {
      const rows = linkedItineraries || [];
      const exact = rows.find(item => String(item.package_id || "") === String(p.id));
      if (exact) return "/itinerary.html?id=" + encodeURIComponent(exact.id);

      const normalize = value => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
      const packageDestination = normalize(p.destination);
      const duration = String(p.duration || "").toLowerCase();
      const dayMatch = duration.match(/(\d+)\s*days?/);
      const nightMatch = duration.match(/(\d+)\s*nights?/);
      const candidates = rows.filter(item => {
        const destination = normalize(item.destination);
        const sameDestination = destination && packageDestination &&
          (destination === packageDestination || destination.includes(packageDestination) || packageDestination.includes(destination));
        const sameDays = !dayMatch || Number(item.duration_days) === Number(dayMatch[1]);
        const sameNights = !nightMatch || Number(item.duration_nights) === Number(nightMatch[1]);
        return sameDestination && sameDays && sameNights;
      });
      const packageName = normalize(p.name);
      const preferred = packageName.includes("4 people")
        ? candidates.find(item => normalize(item.title).includes("4 people"))
        : candidates.find(item => normalize(item.title).includes("all cab options"));
      const match = preferred || candidates[0];
      return match ? "/itinerary.html?id=" + encodeURIComponent(match.id) : null;
    };

    const publicPackages = data.map(p => ({
      ...p, linkedItineraryPage:itineraryPageFor(p)
    }));
    window.hoePackageRecords = publicPackages;
    const packageSelect = document.getElementById("selectedPackage");
    if (packageSelect) {
      packageSelect.innerHTML = '<option value="">Custom itinerary / General enquiry</option>' +
        publicPackages.map(p => '<option value="' + safe(p.id) + '">' + safe(p.name || p.destination || "Himalayan Tour") + '</option>').join("");
      const requestedPackage = new URLSearchParams(window.location.search).get("package");
      if (requestedPackage && publicPackages.some(p => String(p.id) === requestedPackage)) packageSelect.value = requestedPackage;
      packageSelect.addEventListener("change",()=>{
        const chosen=publicPackages.find(p=>String(p.id)===String(packageSelect.value));
        const durationMatch=String(chosen?.duration||"").match(/(\d+)\s*days?/i);
        if(durationMatch){tripDaysInput.value=Number(durationMatch[1]);calculateJourneyEstimate();}
      });
      if(packageSelect.value)packageSelect.dispatchEvent(new Event("change"));
    }
    const topicInput=document.getElementById("enquiryTopic");
    const queryTopic=new URLSearchParams(window.location.search).get("topic");
    if(topicInput&&queryTopic)topicInput.value=queryTopic;

    list.innerHTML = publicPackages.map(p => {

      const relatedPhoto = packageImageFor(p);
      const image = p.image_url || p.cover_image || relatedPhoto.src;
      const photo = `<img class="package-photo" src="${safe(window.hoePublicMedia(image))}" data-fallback-src="${safe(relatedPhoto.src)}" alt="${safe(p.name || relatedPhoto.alt)}" loading="lazy" decoding="async" fetchpriority="low" onerror="if(this.dataset.fallbackSrc && this.src!==this.dataset.fallbackSrc){this.src=this.dataset.fallbackSrc;this.dataset.fallbackSrc='';}else{this.outerHTML=window.imageFallback('Himalayan landscape',220)}">`;

      const message = "Hello, I am interested in " +
        (p.name || "your travel package") +
        ". Please share details.";

      return `
        <article class="card package-slide" data-package-id="${safe(p.id)}" data-price="${p.price_per_person != null && p.price_per_person !== "" ? safe(rupees(p.price_per_person)) : "Price on request"}">
          ${photo}

          <div class="card-body">

            <h3 class="package-title-desktop">${safe(p.name || "Himalayan Tour")}</h3>
            <h3 class="package-title-mobile">${safe(p.destination || p.name || "Himalayan Tour")}</h3>

            <p>${safe(p.destination || "")}</p>

            <p>${safe(p.duration || "")}</p>

            ${p.departure_dates ? `<p class="package-dates">${safe(p.departure_dates)}</p>` : ""}

            

            ${p.price_per_person != null && p.price_per_person !== "" ? `
              <div class="price">${rupees(p.price_per_person)} <small>per person</small></div>
            ` : ""}

            <div class="package-card-actions">
              <a class="btn package-enquire-link" rel="nofollow" href="${safe(catalogueEnquiryUrl({package:p.id,topic:"Package enquiry: "+(p.name||"Himalayan tour")}))}">Enquire About This Package</a>
              <a class="btn package-itinerary-link" href="${safe(({"51870eb4-dfb5-442a-8cff-f99126ef77f6":"/shimla-kinnaur-valley-5-day-tour/","e6989e7c-1bc6-464d-89a0-fc7ac97aa0f8":"/shimla-narkanda-jibhi-5-day-tour/","5aa6f2a4-96fa-4299-8238-7b41d420823b":"/spiti-kinnaur-valley-7-day-tour/","c4ac062f-8b1f-4aa0-97dc-483966f1c55a":"/winter-spiti-valley-8-day-tour/"})[p.id] || ("/tour-detail.html?package="+encodeURIComponent(p.id)))}">View Tour Details</a>
            </div>

          </div>
        </article>`;
    }).join("");

    observeReveals();

  } catch (error) {
    console.error("Package loading error:",error);

    showLoadingError(list,"Packages Temporarily Unavailable","Packages could not be loaded right now. Please contact us for available tours.","Please share your available tour packages.");
  } finally {
    }
}

/* LOAD PUBLISHED ITINERARY WEBPAGES */
async function loadItineraries() {
  const list=document.getElementById("itineraryList");
  // The desktop Difference section has no visible itinerary carousel.
  if (!list || (list.hidden && matchMedia("(min-width:761px)").matches)) return;
  if(!db){showLoadingError(list,"Itineraries Temporarily Unavailable","The website connection could not be started.","Please share your tour itineraries.");return;}
  try{
    const {data,error}=await getPublishedItineraries();
    if(error)throw error;
    const available=data||[];
    if(!available.length){showLoadingError(list,"Itineraries Coming Soon","Our curated Himalayan journeys will be listed here shortly.","Please share your tour itineraries.");return;}
    list.innerHTML=available.map(item=>{
      const duration=[item.duration_days?item.duration_days+" Days":"",item.duration_nights?item.duration_nights+" Nights":""].filter(Boolean).join(" / ");
      const message="Hello, I am interested in the "+(item.title||"tour itinerary")+". Please share more details.";
      const gallery=Array.isArray(item.gallery_images)?item.gallery_images:[];
      const cover=item.cover_image||(gallery[0]&&gallery[0].url)||"";
      const pageUrl="/itinerary.html?id="+encodeURIComponent(item.id);
      const coverHtml=cover?'<img src="'+safe(window.hoePublicMedia(cover))+'" alt="'+safe(item.title||"Himalayan tour")+'" loading="lazy" decoding="async" fetchpriority="low">':'<div class="itinerary-cover-placeholder"><span>✧</span><b>HIMALAYAN ODYSSEY EXPEDITION</b><small>CURATED HIMALAYAN JOURNEY</small></div>';
      return '<article class="card package-slide itinerary-slide reveal"><a class="itinerary-cover-link" href="'+safe(pageUrl)+'"><div class="itinerary-cover">'+coverHtml+'</div></a><div class="card-body"><h3>'+safe(item.title||"Himalayan Tour")+'</h3><p>'+safe(item.destination||"Himalayan Tour")+'</p>'+(duration?'<p class="itinerary-meta">'+safe(duration)+'</p>':"")+'<div class="itinerary-card-actions"><a class="btn" href="'+safe(pageUrl)+'">Explore Full Itinerary</a><a class="btn" rel="nofollow" href="'+safe(catalogueEnquiryUrl({itinerary:item.id,topic:"Itinerary enquiry: "+(item.title||"Himalayan tour")}))+'">Enquire About This Itinerary</a></div></div></article>';
    }).join("");
    observeReveals();
  }catch(error){console.error("Itinerary loading error:",error);showLoadingError(list,"Itineraries Temporarily Unavailable","Please contact us on WhatsApp for current tour details.","Please share your tour itineraries.");}
}


/* Independent cab enquiry: native button + same-page dialog, no global click guard. */
function openCabEnquiryPopup(button){
  let d=document.getElementById("hoeCabEnquiryDialog");
  if(d?.open)return;
  if(d?.dataset.pending==="1")return;
  if(d)d.remove();
  d=document.createElement("dialog");d.id="hoeCabEnquiryDialog";d.setAttribute("aria-labelledby","hoeCabEnquiryTitle");
  d.innerHTML=`<style>
#hoeCabEnquiryDialog{box-sizing:border-box!important;width:min(calc(100% - 24px),480px)!important;max-width:480px!important;max-height:calc(100vh - 24px)!important;max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))!important;margin:auto!important;padding:0!important;border:1px solid #d8cbb5!important;border-radius:16px!important;background:#fffdf9!important;color:#14283e!important;font-family:system-ui,-apple-system,sans-serif!important;overflow:hidden!important}
#hoeCabEnquiryDialog[open]{display:flex!important;flex-direction:column!important}
#hoeCabEnquiryDialog::backdrop{background:rgba(20,40,62,.62)}
#hoeCabEnquiryDialog *{box-sizing:border-box}
#hoeCabEnquiryDialog .cab-header{position:relative;flex:none;isolation:isolate;overflow:hidden;background:linear-gradient(115deg,#14283e 20%,#254f60 100%);padding:14px 52px 14px 16px;border-bottom:0}
#hoeCabEnquiryDialog #hoeCabEnquiryTitle{margin:0 0 5px!important;font-size:22px!important;line-height:1.25!important;color:#fffdf9!important;font-weight:750!important}
#hoeCabEnquiryDialog [data-cab-summary]{margin:0!important;font-size:13px!important;line-height:1.45!important;color:#fff5e6!important;overflow-wrap:anywhere;max-width:100%}
#hoeCabEnquiryDialog [data-cab-close]{position:absolute!important;right:10px!important;top:10px!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;display:grid!important;place-items:center!important;border-radius:50%!important;border:1px solid #ffffff55!important;background:#ffffff18!important;color:#fff!important;font:26px/1 system-ui!important;box-shadow:none!important;cursor:pointer}
#hoeCabEnquiryDialog form{display:flex!important;flex-direction:column!important;flex:1 1 auto!important;min-height:0!important;min-width:0!important;margin:0!important;padding:0!important;gap:0!important;overflow:hidden!important}
#hoeCabEnquiryDialog .cab-fields{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:13px 16px 12px;scroll-padding:12px;background:#fffdf9}
#hoeCabEnquiryDialog .cab-section-title{margin:0 0 9px!important;font-size:11px!important;line-height:1.3!important;letter-spacing:.065em;text-transform:uppercase;font-weight:750;color:#14283e;display:flex;align-items:center;gap:7px}
#hoeCabEnquiryDialog label{display:block!important;min-width:0!important;font-size:12px!important;line-height:1.35!important;font-weight:650!important;margin:0 0 10px!important;color:#14283e!important}
#hoeCabEnquiryDialog input:not([type=checkbox]),#hoeCabEnquiryDialog textarea{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:4px 0 0!important;border:1px solid #d8cbb5!important;border-radius:8px!important;padding:8px 10px!important;background:#fff!important;color:#14283e!important;font:16px/1.25 system-ui!important;min-height:44px!important;box-shadow:none!important}
#hoeCabEnquiryDialog input[type=date]{appearance:none;-webkit-appearance:none}
#hoeCabEnquiryDialog input[type=date]::-webkit-date-and-time-value{text-align:left}
#hoeCabEnquiryDialog input:focus-visible,#hoeCabEnquiryDialog textarea:focus-visible,#hoeCabEnquiryDialog button:focus-visible{outline:2px solid #a34d21!important;outline-offset:2px}
#hoeCabEnquiryDialog .cab-enquiry-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0 10px!important;min-width:0}
#hoeCabEnquiryDialog textarea{resize:vertical;min-height:52px!important}
#hoeCabEnquiryDialog .cab-enquiry-consent{display:flex!important;gap:9px!important;align-items:center!important;font-size:12px!important;font-weight:500!important;margin:0!important;cursor:pointer;background:#edf3ef;padding:10px;border-radius:8px;color:#14283e!important}
#hoeCabEnquiryDialog .cab-enquiry-consent input{appearance:auto!important;-webkit-appearance:checkbox!important;accent-color:#14283e;width:20px!important;height:20px!important;min-width:20px!important;min-height:20px!important;flex:none!important;margin:0!important;padding:0!important}
#hoeCabEnquiryDialog .cab-actions{flex:none;padding:12px 16px max(12px,env(safe-area-inset-bottom,0px));background:#fffdf9;border-top:1px solid #e1d6c5}
#hoeCabEnquiryDialog button[type=submit]{display:block!important;width:100%!important;min-height:46px!important;margin:0!important;background:#f28b45!important;color:#14283e!important;font:750 14px/1.3 system-ui!important;border:0!important;border-radius:9px!important;padding:12px!important;box-shadow:none!important;cursor:pointer}
#hoeCabEnquiryDialog button:disabled{opacity:.65!important;cursor:wait}
#hoeCabEnquiryDialog [data-cab-status]{font-size:12px!important;line-height:1.4!important;margin:7px 0 0!important;overflow-wrap:anywhere}
#hoeCabEnquiryDialog [data-cab-status]:empty{display:none}
#hoeCabEnquiryDialog [data-cab-status][data-state=error]{color:#a13b32!important}
#hoeCabEnquiryDialog .cab-actions a{display:block;margin-top:7px;color:#14283e;font-weight:650;text-decoration:underline}
@media(max-width:350px){#hoeCabEnquiryDialog .cab-fields{padding-inline:12px}#hoeCabEnquiryDialog .cab-actions{padding-inline:12px}#hoeCabEnquiryDialog .cab-enquiry-grid{gap:0 7px!important}}
#hoeCabEnquiryDialog .cab-art{position:absolute;inset:auto 0 0 auto;width:172px;height:108px;z-index:-1;pointer-events:none;opacity:.50}
#hoeCabEnquiryDialog .cab-kicker{display:block;margin:0 0 5px;color:#ffb27f;font-size:10px;font-weight:750;letter-spacing:.1em;text-transform:uppercase}
#hoeCabEnquiryDialog .cab-section-title svg{display:block;width:26px;height:26px;padding:5px;background:#fce5d4;border-radius:8px;color:#994619;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#hoeCabEnquiryDialog .cab-section-title.cab-trip-title svg{background:#e0ece7;color:#27604e}
#hoeCabEnquiryDialog button[type=submit] svg{width:18px;height:18px;vertical-align:-4px;margin-right:6px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#hoeCabEnquiryDialog button[type=submit]:hover:not(:disabled){background:#ffad79!important}
#hoeCabEnquiryDialog .cab-vehicle{display:flex;align-items:center;gap:10px;min-width:0;margin-top:10px;padding:8px;border:1px solid #ffffff30;border-radius:11px;background:#14283ed9}
#hoeCabEnquiryDialog .cab-photo[hidden]{display:none!important}
#hoeCabEnquiryDialog .cab-photo:not([hidden]){display:block!important;width:76px!important;height:56px!important;object-fit:cover!important;flex:0 0 76px!important;border-radius:8px!important;margin:0!important}
#hoeCabEnquiryDialog .cab-vehicle-text{min-width:0;flex:1}
#hoeCabEnquiryDialog [data-cab-name]{display:block;color:#fffdf9!important;font-size:14px;line-height:1.3;overflow-wrap:anywhere}
#hoeCabEnquiryDialog [data-cab-summary]{font-size:11px!important;margin-top:3px!important}
#hoeCabEnquiryDialog .cab-progress{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:5px 8px;padding:9px 16px;background:#f5ecdc;color:#14283e;font-size:11px;font-weight:650;flex:none}
#hoeCabEnquiryDialog .cab-progress-track{grid-column:1/-1;height:4px;background:#ded3c3;border-radius:20px;overflow:hidden}
#hoeCabEnquiryDialog .cab-progress-fill{height:100%;width:0;background:#b85222;border-radius:20px;transition:width .24s ease}
#hoeCabEnquiryDialog input:not([type=checkbox]),#hoeCabEnquiryDialog textarea{transition:border-color .18s ease,box-shadow .18s ease,background-color .18s ease}
#hoeCabEnquiryDialog input:not([type=checkbox]):focus,#hoeCabEnquiryDialog textarea:focus{border-color:#b85222!important;background:#fffdf9!important;box-shadow:0 0 0 3px #f28b452b!important}
#hoeCabEnquiryDialog button[type=submit],#hoeCabEnquiryDialog [data-cab-close]{transition:transform .16s ease,background-color .18s ease,opacity .18s ease}
#hoeCabEnquiryDialog button[type=submit]:active:not(:disabled),#hoeCabEnquiryDialog [data-cab-close]:active{transform:scale(.98)}
#hoeCabEnquiryDialog [data-cab-status][data-state=success]{color:#27604e!important}
#hoeCabEnquiryDialog button[type=submit]:disabled{cursor:default}
#hoeCabEnquiryDialog[data-pending="1"] button[type=submit]::after{content:"";display:inline-block;width:12px;height:12px;margin-left:8px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;vertical-align:-2px;animation:hoeCabSpin .8s linear infinite}
@keyframes hoeCabEnter{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}
@keyframes hoeCabBackdrop{from{opacity:0}to{opacity:1}}
@keyframes hoeCabSun{from{transform:translateY(12px);opacity:.5}to{transform:none;opacity:1}}
@keyframes hoeCabCloud{from{transform:translateX(-10px);opacity:.25}to{transform:translateX(8px);opacity:.8}}
@keyframes hoeCabRoad{from{stroke-dashoffset:30}to{stroke-dashoffset:0}}
@keyframes hoeCabSpin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:no-preference){
#hoeCabEnquiryDialog[open]{animation:hoeCabEnter .28s cubic-bezier(.2,.75,.25,1) both}
#hoeCabEnquiryDialog[open]::backdrop{animation:hoeCabBackdrop .25s ease both}
#hoeCabEnquiryDialog .cab-sun{animation:hoeCabSun .85s ease-out both}
#hoeCabEnquiryDialog .cab-cloud{animation:hoeCabCloud 2.4s ease-out both}
#hoeCabEnquiryDialog .cab-road{animation:hoeCabRoad 1.4s ease-out both}
}
@media(prefers-reduced-motion:reduce){#hoeCabEnquiryDialog,#hoeCabEnquiryDialog::backdrop,#hoeCabEnquiryDialog *,#hoeCabEnquiryDialog *::before,#hoeCabEnquiryDialog *::after{animation:none!important;transition:none!important}}
@media(max-height:480px){#hoeCabEnquiryDialog .cab-header{padding-block:8px}#hoeCabEnquiryDialog .cab-vehicle{margin-top:5px;padding:5px}#hoeCabEnquiryDialog .cab-photo:not([hidden]){width:48px!important;height:36px!important;flex-basis:48px!important}#hoeCabEnquiryDialog .cab-kicker{display:none}#hoeCabEnquiryDialog .cab-progress{padding-block:5px}#hoeCabEnquiryDialog .cab-actions{padding-block:6px}}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header{position:relative!important;isolation:isolate!important;min-height:158px;background:#14283e!important;padding:15px 48px 15px 16px!important;overflow:hidden!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#14283ef5 0%,#14283ec7 37%,#14283e38 100%),linear-gradient(0deg,#14283e85,transparent 60%);pointer-events:none}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-photo:not([hidden]){position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;object-position:65% 52%;border-radius:0!important;z-index:-2!important;animation:hoeCabPhoto .5s ease-out both}
#hoeCabEnquiryDialog .cab-art{z-index:-2}
#hoeCabEnquiryDialog .cab-header:has(.cab-photo:not([hidden])) .cab-art{display:none}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header :is(h2,strong,p,.cab-kicker){color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 1px 8px #14283e}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-kicker{font-size:10px!important;letter-spacing:.13em}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog #hoeCabEnquiryTitle{font-size:25px!important;margin:3px 0 9px!important;line-height:1.1!important}
#hoeCabEnquiryDialog .cab-category{display:inline-block;padding:3px 9px;border-radius:30px;background:#ffe2c7!important;color:#713812!important;-webkit-text-fill-color:#713812!important;font-size:11px;font-weight:750}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-vehicle{display:block;background:none!important;border:0!important;margin-top:7px!important;padding:0!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-name]{font-size:19px!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-summary]{font-size:13px!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-close]{z-index:4!important;opacity:1!important;visibility:visible!important;background:#fffdf9!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;box-shadow:0 3px 12px #14283e55!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog select{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;height:44px!important;margin:4px 0 0!important;border:1px solid #d8cbb5!important;border-radius:10px!important;padding:8px 22px 8px 9px!important;background-color:#fff!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;font:16px system-ui!important;appearance:auto!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog :is(input:not([type=checkbox]),textarea){border-radius:10px!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog select:focus{outline:2px solid #c96930;outline-offset:1px}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog button[type=submit]{background:linear-gradient(150deg,#fa974c,#bd4d0b)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:14px!important;box-shadow:0 5px 12px #bb5a2533!important;font-size:13px!important}
#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-wa{fill:currentColor!important;stroke:none!important}
#hoeCabEnquiryDialog .cab-enquiry-consent input{accent-color:#b85222!important}
@keyframes hoeCabPhoto{from{opacity:0}to{opacity:1}}
@media(max-height:480px){#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header{min-height:0!important;padding-block:8px!important}#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-photo:not([hidden]){width:100%!important;height:100%!important}#hoeCabEnquiryDialog .cab-category{display:none}}
@media(prefers-reduced-motion:reduce){#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-photo{animation:none!important}}

/* Split hero: opaque text panel, independent image layer and readable foreground. */
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header{background:#14283e!important;min-height:158px!important;padding:15px 12px 15px 16px!important;box-sizing:border-box!important;isolation:isolate!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header::after{inset:0!important;z-index:1!important;background:linear-gradient(90deg,#14283e 0%,#14283e 49%,#14283ef5 54%,#14283e88 66%,#14283e00 86%)!important;pointer-events:none}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-photo:not([hidden]){inset:0 0 0 auto!important;width:54%!important;height:100%!important;object-fit:cover!important;object-position:65% center!important;z-index:0!important;filter:none!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-art{z-index:0!important;opacity:.85!important;width:48%!important;height:auto!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-heading-copy{position:relative!important;z-index:2!important;width:59%!important;max-width:calc(100% - 48px)!important;min-width:0!important;overflow-wrap:anywhere!important;text-align:left!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-heading-copy :is(h2,strong,p,.cab-kicker){opacity:1!important;visibility:visible!important;text-shadow:none!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-kicker{display:flex!important;align-items:center!important;gap:5px!important;color:#ffb27f!important;-webkit-text-fill-color:#ffb27f!important;font:750 10px/1.3 system-ui!important;letter-spacing:.06em!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-kicker svg{width:16px!important;height:16px!important;flex:none!important;color:#ffb27f!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog #hoeCabEnquiryTitle{color:#f5ecdc!important;-webkit-text-fill-color:#f5ecdc!important;font:800 clamp(18px,5vw,25px)/1.15 system-ui!important;margin:5px 0 7px!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-category{background:#f28b45!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;font:750 11px/1.3 system-ui!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-name]{color:#ffe8c9!important;-webkit-text-fill-color:#ffe8c9!important;font:800 clamp(17px,4.5vw,21px)/1.18 system-ui!important}
html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog [data-cab-summary]{color:#f5ecdc!important;-webkit-text-fill-color:#f5ecdc!important;font:600 12px/1.4 system-ui!important;border-left:2px solid #f28b45!important;padding-left:7px!important;margin:5px 0 0!important}
@media(max-width:350px){html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-heading-copy{width:64%!important}html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-kicker{font-size:9px!important}}
@media(max-height:480px){html body #hoeCabEnquiryDialog#hoeCabEnquiryDialog#hoeCabEnquiryDialog .cab-header{min-height:0!important;padding-block:8px!important}}

</style><header class="cab-header"><img class="cab-photo" data-cab-photo alt="" decoding="async" hidden><svg class="cab-art" viewBox="0 0 150 94" aria-hidden="true" focusable="false"><circle class="cab-sun" cx="112" cy="22" r="15" fill="#f28b45"/><path d="M0 94 48 27 76 62 105 39 150 94Z" fill="#6b8290"/><path d="m48 27 16 21-16-7-12 7Z" fill="#f5ecdc"/><path d="M33 94 85 48 150 94Z" fill="#344e65"/><path class="cab-road" d="M110 94c-24-13-35-10-18-24" fill="none" stroke="#f5ecdc" stroke-width="3" stroke-dasharray="5 5"/><g class="cab-cloud" fill="none" stroke="#fff5e6" stroke-width="1.5" stroke-linecap="round"><path d="M9 20h25M17 15h24M57 11h19"/></g></svg><button type="button" data-cab-close aria-label="Close enquiry">×</button><div class="cab-heading-copy"><span class="cab-kicker"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m2 19 7-12 4 7 3-5 6 10H2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg> Himalayan Odyssey</span><h2 id="hoeCabEnquiryTitle">Cab enquiry</h2><span class="cab-category">Private cabs</span><div class="cab-vehicle"><div class="cab-vehicle-text"><strong data-cab-name></strong><p data-cab-summary></p></div></div></div></header><form><div class="cab-progress"><span>Enquiry details</span><span data-cab-progress-label>0% complete</span><div class="cab-progress-track" role="progressbar" aria-label="Required enquiry details completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="cab-progress-fill"></div></div></div><div class="cab-fields"><p class="cab-section-title"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>Contact details</p><div class="cab-enquiry-grid"><label>Your name<input name="name" autocomplete="name" required minlength="2" maxlength="100" placeholder="Full name"></label><label>WhatsApp number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" required pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit number"></label></div><p class="cab-section-title cab-trip-title"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>Trip details</p><div class="cab-enquiry-grid"><label>Travellers<input name="persons" type="number" min="1" max="100" step="1" value="1" required></label><label>Travel date<input name="travelDate" type="date" required></label><label>Pickup<select name="pickup" required><option value="">Select pickup</option><option value="Shimla">Shimla</option><option value="Chandigarh">Chandigarh</option><option value="Delhi">Delhi</option></select></label><label>Drop<select name="drop" required><option value="">Select drop</option><option value="Shimla">Shimla</option><option value="Chandigarh">Chandigarh</option><option value="Delhi">Delhi</option></select></label><label>Days<input name="days" type="number" min="1" max="60" step="1" value="1" required></label><label>Destination<select name="destination" required><option value="">Select destination</option><option value="Narkanda">Narkanda</option><option value="Spiti Valley">Spiti Valley</option><option value="Kinnaur">Kinnaur</option><option value="Manali">Manali</option><option value="Kasol">Kasol</option><option value="Jibhi">Jibhi</option><option value="Other / on request">Other / on request</option></select></label></div><label>Other requirements (optional)<textarea name="requirements" rows="2" maxlength="500" placeholder="Luggage, route or special requests"></textarea></label><label class="cab-enquiry-consent"><input type="checkbox" name="consent" required> <span>I agree to be contacted about this enquiry.</span></label><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-10000px;width:1px;height:1px"></div><div class="cab-actions"><button type="submit"><svg class="cab-wa" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-8.65 15.02L2 22l5.12-1.33A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 0 1 0 16.4 8.14 8.14 0 0 1-4.3-1.22l-.32-.2-2.83.74.75-2.75-.22-.35A8.2 8.2 0 0 1 12 3.8Zm-3.54 3.4c-.2-.45-.4-.46-.62-.46h-.52c-.18 0-.46.07-.7.33-.24.26-.92.9-.92 2.2s.95 2.57 1.08 2.75c.13.18 1.85 2.97 4.57 4.05 2.26.9 2.72.72 3.21.68.49-.05 1.58-.65 1.8-1.28.22-.63.22-1.17.15-1.28-.07-.11-.25-.18-.52-.32-.26-.13-1.55-.76-1.8-.85-.24-.09-.42-.13-.6.14-.17.27-.68.85-.83 1.03-.15.18-.3.2-.56.07-.26-.02-1.1-.41-2.09-1.3-.78-.7-1.31-1.55-1.47-1.81-.15-.26-.01-.4.12-.53.12-.12.26-.31.4-.46.13-.15.17-.26.26-.44.09-.18.04-.33-.02-.46Z"/></svg>Submit enquiry &amp; continue to WhatsApp</button><p data-cab-status role="status" aria-live="polite"></p></div></form>`;
  const vehicle=button.dataset.hoeCabLabel||"Vehicle",summary=button.dataset.hoeCabSummary||"";
  d.querySelector("[data-cab-name]").textContent=vehicle;
  d.querySelector("[data-cab-summary]").textContent=summary||"Confirm availability and rate";
  // Inline contrast protection against site-wide theme text overrides, including WebKit.
  for(const [selector,color] of [[".cab-kicker","#ffb27f"],["#hoeCabEnquiryTitle","#f5ecdc"],[".cab-category","#14283e"],["[data-cab-name]","#ffe8c9"],["[data-cab-summary]","#f5ecdc"]]){const el=d.querySelector(selector);el.style.setProperty("color",color,"important");el.style.setProperty("-webkit-text-fill-color",color,"important");}
  const photo=d.querySelector("[data-cab-photo]"),cataloguePhoto=button.closest(".cab-card")?.querySelector("img");
  if(cataloguePhoto?.getAttribute("src")){try{const imageUrl=new URL(cataloguePhoto.currentSrc||cataloguePhoto.src,document.baseURI);if(imageUrl.protocol==="https:"||imageUrl.origin===location.origin){photo.addEventListener("load",()=>{photo.hidden=false;},{once:true});photo.addEventListener("error",()=>{photo.hidden=true;},{once:true});photo.src=imageUrl.href;}}catch(_){}}
  document.body.append(d);
  const form=d.querySelector("form"),status=d.querySelector("[data-cab-status]"),submit=form.querySelector("button[type=submit]");
  if(db){Promise.resolve(db.from("destinations").select("title").eq("is_active",true).order("sort_order",{ascending:true})).then(({data,error})=>{if(error||!Array.isArray(data))return;for(const name of ["destination"]){const select=form.elements[name];for(const item of data){const title=String(item.title||"").trim();if(title&&title.length<=100&&![...select.options].some(o=>o.value.toLowerCase()===title.toLowerCase()))select.add(new Option(title,title),select.options.length-1);}}}).catch(()=>{});}
  const requiredFields=Array.from(form.querySelectorAll("[required]")),progress=d.querySelector(".cab-progress-track"),progressLabel=d.querySelector("[data-cab-progress-label]"),progressFill=d.querySelector(".cab-progress-fill");
  const updateProgress=()=>{const filled=requiredFields.filter(field=>field.validity.valid&&(field.type==="checkbox"?field.checked:field.value.trim()!=="")).length;const percent=Math.round(filled/requiredFields.length*100);progress.setAttribute("aria-valuenow",String(percent));progressLabel.textContent=percent+"% complete";progressFill.style.width=percent+"%";};
  form.addEventListener("input",updateProgress);form.addEventListener("change",updateProgress);updateProgress();
  const close=()=>{if(d.dataset.pending==="1")return;d.close();button.focus({preventScroll:true});};
  d.querySelector("[data-cab-close]").addEventListener("click",close);
  d.addEventListener("cancel",e=>{if(d.dataset.pending==="1")e.preventDefault();});
  form.addEventListener("submit",async e=>{
    e.preventDefault();if(submit.disabled||!form.reportValidity())return;
    const v=new FormData(form),val=k=>String(v.get(k)||"").trim();
    const name=val("name"),phone=val("phone"),persons=Number(val("persons")),travelDate=val("travelDate"),destination=val("destination"),pickup=val("pickup"),drop=val("drop"),days=val("days");
    const notes=["Service: Cab / sightseeing","Vehicle: "+vehicle,summary,"Starting city: "+pickup,"Drop: "+drop,"Tour days: "+days,"Requirements: "+(val("requirements")||"Not specified")].join("\n");
    const message=["Hello Himalayan Odyssey Expedition,","I have submitted a cab enquiry.","Name: "+name,"WhatsApp: +91 "+phone,"Destination: "+destination,"Travel date: "+travelDate,"Travellers: "+persons,notes].join("\n");
    const url="https://wa.me/919816929669?text="+encodeURIComponent(message);
    submit.disabled=true;d.dataset.pending="1";status.dataset.state="";status.textContent="Saving your enquiry…";
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    try{
      let channel="unknown",landing="/";
      try{const a=window.HOEAnalytics?.getAcquisition?.();if(/^(google_business_profile|google_search|bing_search|instagram|facebook|chatgpt|gemini|perplexity|claude|copilot|grok|deepseek|you_ai|tripoto|whatsapp|travel_referral|pinterest|quora|paid_campaign|other_campaign|referral|unknown)$/.test(a?.channel||""))channel=a.channel;if(typeof a?.landing==="string"&&a.landing.length<=100&&/^\/[a-z0-9/_\-.]*$/i.test(a.landing)&&!/\d{7,}/.test(a.landing))landing=a.landing;}catch(_){}
      const response=await fetch(SUPABASE_URL+"/functions/v1/submit-website-enquiry",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY},body:JSON.stringify({name,phone,destination,persons,travelDate,budget:0,sourceDetails:"Website lead form · Channel: "+channel+" · Landing: "+landing+" · Enquiry: / · Cab enquiry",notes,website:val("website")})});
      const result=await response.json();if(!response.ok||result.saved!==true)throw Error("Save failed");
      status.dataset.state="success";status.textContent="Enquiry saved. Tap Send in WhatsApp to share it.";
      submit.textContent="Enquiry saved";try{if(!val("website"))window.HOEAnalytics?.track("generate_lead",{form_name:"cab_enquiry",page_path:"/",acquisition_channel:channel,acquisition_landing:landing});}catch(_){}
      const link=document.createElement("a");link.href=url;link.dataset.hoeDirect="1";link.textContent="Continue to WhatsApp";status.after(link);
      d.dataset.pending="0";location.href=url;
    }catch(_){status.dataset.state="error";status.textContent="Enquiry could not be saved. Please retry.";submit.disabled=false;}
    finally{clearTimeout(timer);d.dataset.pending="0";}
  });
  d.showModal();
}

/* LOAD PUBLISHED CABS */
// Distinguish deliberate taps from horizontal swipes and vertical page scrolling.
function bindCabTapGuard(list) {
  if (!list || list.dataset.hoeTapGuard === "1") return;
  list.dataset.hoeTapGuard = "1";
  let gesture = null;
  const cardOf = event => event.target?.closest?.(".cab-card");
  const positions = () => [list.scrollLeft, list.scrollTop, window.scrollX, window.scrollY,
    document.body?.scrollLeft || 0, document.body?.scrollTop || 0,
    document.scrollingElement?.scrollLeft || 0, document.scrollingElement?.scrollTop || 0];
  const moved = (g, event) => Math.hypot(event.clientX - g.x, event.clientY - g.y) > (g.pointerType === "touch" ? 12 : 6);
  const scrolled = g => positions().some((value, index) => Math.abs(value - g.positions[index]) > (g.pointerType === "touch" ? 4 : 2));
  const passiveCapture = {capture:true, passive:true};
  window.addEventListener("pointerdown", event => {
    const card = cardOf(event);
    if (!event.isPrimary) { if (gesture) gesture.cancelled = true; return; }
    gesture = card && list.contains(card) && event.button === 0
      ? {card, id:event.pointerId, pointerType:event.pointerType, x:event.clientX, y:event.clientY, positions:positions(), started:performance.now(), cancelled:false, ended:false}
      : null;
  }, passiveCapture);
  window.addEventListener("pointermove", event => {
    if (gesture && event.pointerId === gesture.id && (moved(gesture,event) || scrolled(gesture))) gesture.cancelled = true;
  }, passiveCapture);
  window.addEventListener("pointercancel", event => {
    if (gesture && event.pointerId === gesture.id) { gesture.cancelled = true; gesture.ended = true; }
  }, passiveCapture);
  window.addEventListener("pointerup", event => {
    if (gesture && event.pointerId === gesture.id) {
      gesture.cancelled ||= moved(gesture,event) || scrolled(gesture);
      gesture.ended = true;
    }
  }, passiveCapture);
  window.addEventListener("scroll", () => {
    if (gesture && scrolled(gesture)) gesture.cancelled = true;
  }, passiveCapture);
  window.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && cardOf(event)) gesture = null;
  }, passiveCapture);
  // Capture before native links, card handlers and enquiry buttons can activate.
  window.addEventListener("click", event => {
    const card = cardOf(event);
    if (!card || !list.contains(card)) return;
    const g = gesture;
    gesture = null;
    const keyboard = event.isTrusted && event.detail === 0 &&
      event.target.closest("a[href],button:not(:disabled)");
    const valid = event.isTrusted && (keyboard || g && g.card === card && g.ended &&
      !g.cancelled && !scrolled(g) && performance.now() - g.started < 2500);
    if (!valid) { event.preventDefault(); event.stopImmediatePropagation(); }
  }, {capture:true});
  window.addEventListener("pageshow", () => { gesture = null; });
}
async function loadCabs() {
  const list = document.getElementById("cabList");
  bindCabTapGuard(list);

  if (!db) {
    showLoadingError(list,"Vehicles Temporarily Unavailable","The website connection could not be started.","Please share your available cabs.");
    return;
  }

  try {
    const {data,error} = await db
      .from("cabs")
      .select("*")
      .eq("published",true)
      .order("created_at",{ascending:false});

    if (error) throw error;

    if (!data || !data.length) {
      showLoadingError(list,"Vehicles Coming Soon","Contact us for current cab availability and rates.","Please share your available cabs.");
      return;
    }

    list.innerHTML = data.map(cab => {

      const name = cab.name === "Traveller" ? "Tempo Traveller "+cab.seating_capacity+"-seater" : (cab.name || "Himalayan Travel Vehicle");
      const detailUrl = ({"Suzuki Ignis":"/cabs/suzuki-ignis/","Suzuki Dzire":"/cabs/suzuki-dzire/","Ertiga":"/cabs/suzuki-ertiga/","Isuzu Dmax Vcross":"/cabs/isuzu-d-max-v-cross/","Mahindra Scorpio 4X4":"/cabs/mahindra-scorpio-4x4/","Tata Safari SUV":"/cabs/tata-safari/","Suzuki Jimny":"/cabs/suzuki-jimny/","Tempo Traveller 12-seater":"/cabs/tempo-traveller-12-seater/","Tempo Traveller 17-seater":"/cabs/tempo-traveller-17-seater/"})[name] || "";
      const model = cab.model || "";
      const capacity = cab.seating_capacity || "Contact us";
      const description = cab.description || "";
      const image = cab.image_url || "";

      const message =
        "Hello Himalayan Odyssey Expedition,\n\n" +
        "I am interested in booking this vehicle:\n" +
        "Vehicle: " + name + "\n" +
        "Model: " + model + "\n" +
        "Seating Capacity: " + capacity + "\n" +
        "Daily Rate: " + (cab.daily_price != null ? rupees(cab.daily_price) : "Please share rate") +
        "\n\nPlease share availability and booking details.";

      const photo = image
        ? `<img src="${safe(window.hoePublicMedia(image))}" alt="${safe(name + " – Spiti Valley cab catalogue")}" loading="lazy" decoding="async" fetchpriority="low" onerror="this.outerHTML=window.imageFallback('Vehicle photograph unavailable',220)">`
        : imageFallback("Vehicle photograph unavailable",220);

      const price = cab.daily_price != null && cab.daily_price !== ""
        ? rupees(cab.daily_price)
        : "Contact us";

      return `
        <article class="card cab-card package-slide reveal" data-price="${safe(price)}" ${detailUrl?`data-cab-detail="${safe(detailUrl)}"`:""}>

          ${detailUrl?`<a href="${safe(detailUrl)}" aria-label="View ${safe(name)} details">${photo}</a>`:photo}

          <div class="card-body">

            <h3>${detailUrl?`<a href="${safe(detailUrl)}" style="color:inherit;text-decoration:none">${safe(name)}</a>`:safe(name)}</h3>

            ${model ? `<p class="cab-details">${safe(model)}</p>` : ""}

            <p class="cab-details cab-capacity">
              <b>Seating Capacity:</b>
              ${safe(capacity)}${cab.seating_capacity ? " passengers" : ""}
            </p>

            ${description ? `<p>${safe(description)}</p>` : ""}

            <div class="price">${price} <small>per day</small></div>

            ${detailUrl?`<a class="btn" href="${safe(detailUrl)}" style="width:100%">View cab details &amp; enquire</a>`:`<button type="button" class="btn" data-hoe-cab-enquiry="true" data-hoe-service="Cab / sightseeing"
               data-hoe-cab-whatsapp="${safe(whatsappLink(message))}"
               data-hoe-cab-label="${safe(name+(model?" ("+model+")":""))}"
               data-hoe-cab-summary="${safe("Seating: "+capacity+" | Daily rate: "+price)}"
               aria-haspopup="dialog" style="width:100%;font-family:inherit;cursor:pointer">Enquire About This Cab</button>`}
            <p data-hoe-cab-error role="status" hidden></p>

          </div>
        </article>`;
    }).join("");

    list.querySelectorAll("[data-cab-detail]").forEach(card=>{card.style.cursor="pointer";card.addEventListener("click",event=>{if(!event.defaultPrevented&&!event.target.closest("a,button,input,select"))location.href=card.dataset.cabDetail;});});
    list.querySelectorAll("button[data-hoe-cab-enquiry]").forEach(button=>{
      button.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();openCabEnquiryPopup(button);});
    });
    observeReveals();

  } catch (error) {
    console.error("Cab loading error:",error);

    showLoadingError(list,"Vehicles Temporarily Unavailable","We are unable to load vehicle details at the moment.","Please share your available cabs.");
  }
}

/* HOTEL AND PROPERTY GALLERY */
let publicHotels = [];
let publicHotelPhotos = [];
let mobileHotelPhotosById = null;

function photosForHotel(hotelId) {
  if (mobileHotelPhotosById) return mobileHotelPhotosById.get(String(hotelId)) || [];
  return publicHotelPhotos.filter(photo => String(photo.hotel_id) === String(hotelId));
}

function hotelFacilities(value) {
  if (Array.isArray(value)) return value.filter(Boolean).join(" • ");
  return String(value || "");
}

async function loadHotels() {
  const list = document.getElementById("galleryList");

  if (!db) {
    showLoadingError(list,"Properties Temporarily Unavailable","The website connection could not be started.","Please share your hotel details.");
    return;
  }

  try {
    const {data:hotels,error:hotelError} = await db
      .from("hotels")
      .select("*")
      .eq("published",true)
      .order("created_at",{ascending:false});

    if (hotelError) throw hotelError;

    publicHotels = hotels || [];

    if (!publicHotels.length) {
      showLoadingError(list,"Our Properties Are Coming Soon","Our selected hotels and mountain homestays will appear here shortly.","Please share your hotel and property details.");
      return;
    }

    const hotelIds = publicHotels.map(h => h.id);

    const {data:photos,error:photoError} = await db
      .from("hotel_photos")
      .select(window.matchMedia("(max-width: 760px)").matches ? "hotel_id,photo_url,caption" : "*")
      .in("hotel_id",hotelIds);

    if (photoError) throw photoError;

    publicHotelPhotos = photos || [];
    mobileHotelPhotosById = null;
    if (window.matchMedia("(max-width: 760px)").matches) {
      mobileHotelPhotosById = new Map();
      for (const photo of publicHotelPhotos) {
        const id = String(photo.hotel_id);
        if (!mobileHotelPhotosById.has(id)) mobileHotelPhotosById.set(id, []);
        mobileHotelPhotosById.get(id).push(photo);
      }
    }

    list.innerHTML = publicHotels.map(hotel => {

      const hotelPhotos = photosForHotel(hotel.id);

      const firstPhoto = hotelPhotos.find(photo => photo.photo_url);

      const imageHTML = firstPhoto
        ? `<img src="${safe(window.hoePublicMedia(firstPhoto.photo_url))}" alt="${safe(hotel.name)}" loading="lazy" decoding="async" fetchpriority="low" onerror="this.outerHTML=window.imageFallback('Property photograph unavailable',220)">`
        : imageFallback("Property photograph unavailable",220);

      const facilities = hotelFacilities(hotel.facilities);

      const message = "Hello, I would like to enquire about " +
        (hotel.name || "your property") + " in " +
        (hotel.location || "Himachal Pradesh") + ".";

      return `
        <article class="card hotel-card hotel-survi-card reveal" data-property-name="${safe(hotel.name || "")}">

          ${imageHTML}

          <div class="card-body">

            <h3>${safe(hotel.name || "Mountain Property")}</h3>

            <p class="hotel-location"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><span>${safe(hotel.location || "Himachal Pradesh")}</span></p>

            ${facilities ? `<p class="hotel-facilities"><b>Facilities:</b> ${safe(facilities)}</p>` : ""}

            <p class="hotel-facilities">${hotelPhotos.length} photograph(s)</p>

            <button type="button"
                    class="btn${String(hotel.name || "").toLowerCase().includes("survi") ? " hotel-survi-action-btn" : ""}"
                    data-view-hotel="${safe(hotel.id)}">View Property</button>

            <a class="btn${String(hotel.name || "").toLowerCase().includes("survi") ? " hotel-survi-action-btn" : ""}"
               rel="nofollow" href="${safe(catalogueEnquiryUrl({hotel:hotel.id,topic:"Property enquiry: "+(hotel.name||"Accommodation")}))}">Enquire Now</a>

          </div>
        </article>`;
    }).join("");

    observeReveals();

  } catch (error) {
    console.error("Hotel gallery loading error:",error);

    showLoadingError(list,"Properties Temporarily Unavailable","We are unable to load property details at the moment.","Please share your hotel details.");
  }
}

/* OPEN PROPERTY DETAILS */
let hoePropertyPopupTrigger = null;
function showHotelDetails(hotelId, trigger) {

  const hotel = publicHotels.find(h => String(h.id) === String(hotelId));

  if (!hotel) return;
  hoePropertyPopupTrigger = trigger || document.activeElement;

  const photos = photosForHotel(hotel.id);

  const facilities = hotelFacilities(hotel.facilities);

  const photoHTML = photos
    .filter(photo => photo.photo_url)
    .map(photo => `
      <img src="${safe(window.hoePublicMedia(photo.photo_url))}"
        alt="${safe(photo.caption || hotel.name || "Property photograph")}"
        loading="lazy" decoding="async" fetchpriority="low"
        onerror="this.style.display='none'">
    `).join("");

  const message = "Hello, I would like to enquire about " +
    (hotel.name || "your property") + " in " +
    (hotel.location || "Himachal Pradesh") + ".";

  document.getElementById("hotelDetailBody").innerHTML = `

    <h2>${safe(hotel.name || "Property Details")}</h2>

    <p class="hotel-location"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><span>${safe(hotel.location || "Himachal Pradesh")}</span></p>

    <p style="line-height:1.9">${safe(hotel.description || "Please contact us for more information.")}</p>

    ${facilities ? `<h3>Facilities & Amenities</h3><p>${safe(facilities)}</p>` : ""}

    <h3>Rooms & Stay Options</h3>
    <div id="propertyRoomOptions" role="status" aria-live="polite">Loading room details…</div>
    <h3>Property Photographs</h3>

    <div class="hotel-photo-grid">
      ${photoHTML || `<div class="hotel-empty">No photographs have been added for this property yet.</div>`}
    </div>

    <div style="margin-top:25px">
      <a class="btn"
         rel="nofollow" href="${safe(catalogueEnquiryUrl({hotel:hotel.id,topic:"Property enquiry: "+(hotel.name||"Accommodation")}))}">Enquire About This Property</a>
    </div>
  `;

  document.getElementById("hoePropertyPopupTitle").textContent = hotel.name || "Property Details";
  document.getElementById("hotelDetailModal").classList.add("is-open");
  document.getElementById("hotelDetailModal").style.display = "block";
  document.getElementById("hotelDetailModal").setAttribute("aria-hidden","false");
  if (matchMedia("(max-width:760px)").matches) document.getElementById("hotelDetailBody").scrollTop = 0;

  document.body.classList.add("modal-open");

  document.getElementById("closeHotelDetails").focus();
  const roomOptions=document.getElementById("propertyRoomOptions");
  fetch("/api/v1/hotels/"+encodeURIComponent(hotel.id),{headers:{Accept:"application/json"},cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Rooms unavailable");return r.json();}).then(result=>{
    if(!roomOptions.isConnected)return;
    const rooms=result.data?.room_categories||[];
    if(!rooms.length){roomOptions.textContent="Room categories, rates and availability are on request.";return;}
    roomOptions.innerHTML=rooms.map(room=>`<div style="margin:10px 0;padding:12px;border:1px solid currentColor;border-radius:8px"><strong>${safe(room.name)}</strong><p>₹${safe(Number(room.nightly_rate_inr).toLocaleString("en-IN"))} / room / night · Up to ${safe(String(room.guest_capacity))} guests</p><p>Meal plan: ${safe(String(room.meal_plan).replaceAll("_"," "))}</p></div>`).join("")+"<p>Enquire for date-specific availability and final rates.</p>";
  }).catch(()=>{if(roomOptions.isConnected)roomOptions.textContent="Please enquire for room details and availability.";});
}

function closeHotelDetails() {
  const modal = document.getElementById("hotelDetailModal");
  if (!modal.classList.contains("is-open")) return;
  modal.classList.remove("is-open");
  document.getElementById("hotelDetailModal").style.display = "none";
  document.body.classList.remove("modal-open");
  modal.setAttribute("aria-hidden","true");
  if (hoePropertyPopupTrigger?.isConnected) hoePropertyPopupTrigger.focus({preventScroll:true});
  hoePropertyPopupTrigger = null;
}

document.getElementById("closeHotelDetails")
  .addEventListener("click",closeHotelDetails);

document.getElementById("hotelDetailModal")
  .addEventListener("click",function(event) {
    if (event.target === this) closeHotelDetails();
  });

document.addEventListener("keydown",function(event) {
  if (event.key === "Escape") closeHotelDetails();
});

document.getElementById("galleryList")
  .addEventListener("click",function(event) {
    const button = event.target.closest("[data-view-hotel]");
    if (!button) return;

    showHotelDetails(button.getAttribute("data-view-hotel"),button);
  });

/* SCROLL REVEAL ANIMATIONS */
let revealObserver;

function observeReveals() {

  const elements = document.querySelectorAll(".reveal:not(.visible)");

  if (document.documentElement.dataset.hoeTheme === "home" || window.matchMedia("(min-width:761px)").matches || !("IntersectionObserver" in window)) {
    elements.forEach(element => element.classList.add("visible"));
    return;
  }

  if (!revealObserver) {

    revealObserver = new IntersectionObserver((entries,observer) => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }

      });

    },{threshold:0.12});
  }

  elements.forEach(element => revealObserver.observe(element));
}

/* FLOATING CONTACT BAR - HIDE ON SCROLL DOWN, SHOW ON SCROLL UP */
const footerContactBar = document.getElementById("footerContactBar");
if (footerContactBar) {
  let lastBarScrollY = (document.documentElement.classList.contains('hoe-ios26-scroll-shell')?document.body:(document.scrollingElement||document.documentElement)).scrollTop;
  footerContactBar.classList.add("visible");
  window.addEventListener("scroll", () => {
    if (window.matchMedia("(min-width:761px)").matches) return;
    const currentY = (document.documentElement.classList.contains('hoe-ios26-scroll-shell')?document.body:(document.scrollingElement||document.documentElement)).scrollTop;
    if (currentY < 40 || currentY < lastBarScrollY - 4) {
      footerContactBar.classList.remove("scroll-hidden");
      footerContactBar.classList.add("visible");
    } else if (currentY > lastBarScrollY + 4) {
      footerContactBar.classList.add("scroll-hidden");
      footerContactBar.classList.remove("visible");
    }
    lastBarScrollY = currentY;
  }, { passive: true });
}


/* TRAVEL PACKAGE CAROUSEL CONTROLS */
(() => {
  const rail=document.getElementById("packageList");
  if(!rail)return;
  const count=document.getElementById("packagesCount");
  const progress=document.getElementById("packagesProgress");
  const prev=document.getElementById("packagesPrev");
  const next=document.getElementById("packagesNext");
  const cards=()=>[...rail.querySelectorAll(".package-slide")];
  const step=()=>{const card=cards()[0];if(!card)return 1;const gap=parseFloat(getComputedStyle(rail).gap)||0;return card.getBoundingClientRect().width+gap;};
  const update=()=>{const items=cards();if(!items.length)return;const index=Math.min(items.length-1,Math.max(0,Math.round(rail.scrollLeft/step())));if(count){const label=String(index+1).padStart(2,"0")+' <i>/</i> '+String(items.length).padStart(2,"0");if(count.innerHTML!==label)count.innerHTML=label;}if(progress)progress.style.width=((index+1)/items.length*100)+"%";};
  const move=direction=>rail.scrollBy({left:direction*step(),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  prev?.addEventListener("click",()=>move(-1));
  next?.addEventListener("click",()=>move(1));
  let updateFrame=0;
  const queueUpdate=()=>{if(!updateFrame)updateFrame=requestAnimationFrame(()=>{updateFrame=0;update();});};
  rail.addEventListener("scroll",queueUpdate,{passive:true});
  rail.addEventListener("keydown",event=>{if(event.key==="ArrowRight"){event.preventDefault();move(1)}if(event.key==="ArrowLeft"){event.preventDefault();move(-1)}});
  new MutationObserver(queueUpdate).observe(rail,{childList:true});
  update();
})();


/* TOUR ITINERARY CAROUSEL CONTROLS */
(() => {
  const rail=document.getElementById("itineraryList");
  if(!rail||(rail.hidden&&matchMedia("(min-width:761px)").matches))return;
  const count=document.getElementById("itinerariesCount");
  const progress=document.getElementById("itinerariesProgress");
  const prev=document.getElementById("itinerariesPrev");
  const next=document.getElementById("itinerariesNext");
  const cards=()=>[...rail.querySelectorAll(".itinerary-slide")];
  const step=()=>{const card=cards()[0];if(!card)return 1;const gap=parseFloat(getComputedStyle(rail).gap)||0;return card.getBoundingClientRect().width+gap;};
  const update=()=>{const items=cards();if(!items.length)return;const index=Math.min(items.length-1,Math.max(0,Math.round(rail.scrollLeft/step())));if(count){const label=String(index+1).padStart(2,"0")+' <i>/</i> '+String(items.length).padStart(2,"0");if(count.innerHTML!==label)count.innerHTML=label;}if(progress)progress.style.width=((index+1)/items.length*100)+"%";};
  const move=direction=>rail.scrollBy({left:direction*step(),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  prev?.addEventListener("click",()=>move(-1));
  next?.addEventListener("click",()=>move(1));
  let updateFrame=0;
  const queueUpdate=()=>{if(!updateFrame)updateFrame=requestAnimationFrame(()=>{updateFrame=0;update();});};
  rail.addEventListener("scroll",queueUpdate,{passive:true});
  rail.addEventListener("keydown",event=>{if(event.key==="ArrowRight"){event.preventDefault();move(1)}if(event.key==="ArrowLeft"){event.preventDefault();move(-1)}});
  new MutationObserver(queueUpdate).observe(rail,{childList:true});
  update();
})();



/* VEHICLES & CABS CAROUSEL CONTROLS */
(() => {
  const rail=document.getElementById("cabList");
  if(!rail)return;
  const count=document.getElementById("cabsCount");
  const progress=document.getElementById("cabsProgress");
  const prev=document.getElementById("cabsPrev");
  const next=document.getElementById("cabsNext");
  const cards=()=>[...rail.querySelectorAll(".cab-card")];
  const step=()=>{const card=cards()[0];if(!card)return 1;const gap=parseFloat(getComputedStyle(rail).gap)||0;return card.getBoundingClientRect().width+gap;};
  const update=()=>{const items=cards();if(!items.length)return;const index=Math.min(items.length-1,Math.max(0,Math.round(rail.scrollLeft/step())));if(count){const label=String(index+1).padStart(2,"0")+' <i>/</i> '+String(items.length).padStart(2,"0");if(count.innerHTML!==label)count.innerHTML=label;}if(progress)progress.style.width=((index+1)/items.length*100)+"%";};
  const move=direction=>rail.scrollBy({left:direction*step(),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  prev?.addEventListener("click",()=>move(-1));
  next?.addEventListener("click",()=>move(1));
  let updateFrame=0;
  const queueUpdate=()=>{if(!updateFrame)updateFrame=requestAnimationFrame(()=>{updateFrame=0;update();});};
  rail.addEventListener("scroll",queueUpdate,{passive:true});
  rail.addEventListener("keydown",event=>{if(event.key==="ArrowRight"){event.preventDefault();move(1)}if(event.key==="ArrowLeft"){event.preventDefault();move(-1)}});
  new MutationObserver(queueUpdate).observe(rail,{childList:true});
  update();
})();


/* Mobile hamburger navigation: reliable toggle, close-on-select/outside/Escape. */
(() => {
  const initMobileHeaderMenu = () => {
    const header = document.querySelector('body > header');
    const toggle = header?.querySelector('.header-menu-toggle');
    const nav = header?.querySelector('#mobileMainNavigation');
    if (!header || !toggle || !nav || toggle.dataset.menuBound === 'true') return;
    toggle.dataset.menuBound = 'true';

    const setOpen = (open) => {
      header.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };

    setOpen(false);
    toggle.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', (event) => {
      if (!header.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('menu-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.matchMedia('(min-width: 761px)').matches) setOpen(false);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileHeaderMenu, { once: true });
  } else {
    initMobileHeaderMenu();
  }
})();

/* Accessible Services menu */
(() => {
  const dropdown=document.querySelector('.nav-dropdown');
  const toggle=document.querySelector('.nav-dropdown-toggle');
  if(!dropdown||!toggle)return;
  const close=()=>{dropdown.classList.remove('open');toggle.setAttribute('aria-expanded','false')};
  toggle.addEventListener('click',()=>{const open=!dropdown.classList.contains('open');dropdown.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open))});
  document.addEventListener('click',event=>{if(!dropdown.contains(event.target))close()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){close();toggle.focus()}});
  dropdown.querySelectorAll('a').forEach(link=>link.addEventListener('click',close));
})();
/* FLOATING QUICK NAV MENU */
const quickMenuToggle = document.getElementById("quickMenuToggle");
const quickNavMenu = document.getElementById("quickNavMenu");
if (quickMenuToggle && quickNavMenu) {
  let menuCloseTimer;
  function setQuickMenu(open) {
    window.clearTimeout(menuCloseTimer);
    quickMenuToggle.setAttribute("aria-expanded", String(open));
    if (open) {
      quickNavMenu.hidden = false;
      requestAnimationFrame(() => quickNavMenu.classList.add("open"));
    } else {
      quickNavMenu.classList.remove("open");
      menuCloseTimer = window.setTimeout(() => { quickNavMenu.hidden = true; }, 230);
    }
  }
  quickMenuToggle.addEventListener("click", () => {
    setQuickMenu(quickMenuToggle.getAttribute("aria-expanded") !== "true");
  });
  quickNavMenu.addEventListener("click", event => {
    if (event.target.closest("a")) setQuickMenu(false);
  });
  document.addEventListener("click", event => {
    if (!event.target.closest("#footerContactBar")) setQuickMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") { setQuickMenu(false); quickMenuToggle.focus(); }
  });
}

/* SCROLL PROGRESS */
const progressBar = document.getElementById("scrollProgress");
if (progressBar) {
  const desktopProgress = matchMedia("(min-width:761px)");
  let scrollable = 0, scrollPosition = 0, progressFrame = 0, measureFrame = 0, progressActive = false;
  const progressRoot = () => document.documentElement.classList.contains('hoe-ios26-scroll-shell') ? document.body : (document.scrollingElement || document.documentElement);
  const updateScrollProgress = () => {
    progressFrame = 0;
    const max = scrollable;
    const fraction = max > 0 ? Math.min(1, Math.max(0, scrollPosition / max)) : 0;
    progressBar.style.width = "100%";
    progressBar.style.transformOrigin = "left center";
    progressBar.style.transform = "scaleX(" + fraction + ")";
  };
  const scheduleProgress = () => {
    if (!progressFrame) progressFrame = requestAnimationFrame(updateScrollProgress);
  };
  const measureProgress = () => {
    if (measureFrame) return;
    measureFrame = requestAnimationFrame(() => {
      measureFrame = 0;
      const scroller = progressRoot();
      scrollable = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      scheduleProgress();
    });
  };
  const activateScrollProgress = () => {
    if (progressActive) return;
    progressActive = true;
    window.addEventListener("resize", measureProgress, { passive: true });
    desktopProgress.addEventListener("change", measureProgress);
    if ("ResizeObserver" in window) new ResizeObserver(measureProgress).observe(document.body);
    else document.addEventListener("scroll", measureProgress, { passive: true });
    measureProgress();
  };
  const captureScrollProgress = () => {
    scrollPosition = progressRoot().scrollTop;
    if (!progressActive) activateScrollProgress();
    else scheduleProgress();
  };
  window.addEventListener("scroll", captureScrollProgress, { passive: true });
}

/* LOAD WEBSITE SECTIONS */
observeReveals();

const mobileCatalogue = matchMedia("(max-width:760px)").matches;
if (!mobileCatalogue || !("IntersectionObserver" in window)) {
  loadPackages();
  loadItineraries();
}
if ("IntersectionObserver" in window) {
  // Keep bookings ready; defer heavy lower-page catalogue requests on both viewports.
  const deferredSections = new Map([
    [document.getElementById("cabs"), loadCabs],
    [document.getElementById("gallery"), loadHotels]
  ]);
  if (mobileCatalogue) {
    if (document.getElementById("packageList")) deferredSections.set(document.getElementById("packages"), loadPackages);
    deferredSections.set(document.getElementById("itineraries"), loadItineraries);
  }
  const catalogueObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      catalogueObserver.unobserve(entry.target);
      const load = deferredSections.get(entry.target);
      deferredSections.delete(entry.target);
      if (load) load();
    }
  }, {rootMargin:mobileCatalogue?"400px 0px":"1000px 0px"});
  for (const [section, load] of deferredSections) {
    if (section) catalogueObserver.observe(section);
    else load();
  }
} else {
  loadCabs();
  loadHotels();
}


;

/* Load destination cards managed from the admin dashboard */
(async()=>{
  if (!document.getElementById("destinationsCarousel")) return;
  try{
    const client=window.HOEPublicCatalogue;
  if(!client)throw new Error("Public catalogue connection unavailable");
    const {data,error}=await client.from("destinations").select("title,tagline,image_url,link_url,sort_order").eq("is_active",true).order("sort_order",{ascending:true});
    if(error||!data?.length)return;
    const rail=document.getElementById("destinationsCarousel");if(!rail)return;
    rail.innerHTML=data.map(item=>{const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));const enquiry="Hello Himalayan Odyssey Expedition, I am interested in exploring "+String(item.title||"")+" . Please share the available tour packages, itinerary and pricing.";const whatsapp="https://wa.me/919816929669?text="+encodeURIComponent(enquiry);return `<a class="destination-card reveal" href="${whatsapp}" target="_blank" rel="noopener noreferrer" aria-label="Enquire about ${safe(item.title)} on WhatsApp"><img src="${safe(window.hoePublicMedia(item.image_url||""))}" alt="${safe(item.title)}" loading="lazy" decoding="async"><div class="destination-info"><small>${safe(item.tagline||"EXPLORE HIMACHAL")}</small><h3>${safe(item.title)}</h3><span>Enquire on WhatsApp ↗</span></div></a>`;}).join("");
    rail.querySelectorAll(".reveal").forEach(el=>el.classList.add("is-visible"));
    const count=document.getElementById("destinationsCount");if(count)count.innerHTML="01 <i>/</i> "+String(data.length).padStart(2,"0");
  }catch(error){console.warn("Destination cards could not be refreshed:",error);}
})();
