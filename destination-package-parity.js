(()=>{"use strict";
const root=document.getElementById("tour"),premiumDetail=true;if(!root)return;
const params=new URLSearchParams(location.search),dynamic=root.dataset.dynamicPackage==="true",id=dynamic?params.get("id"):root.dataset.destinationId,table=(root.dataset.destination==="spiti"||dynamic&&params.get("section")==="spiti")?"site_hero_promotions":"site_destination_promotions",form=document.getElementById("destination-options"),dialog=document.getElementById("destination-quote-dialog");if(!form||!dialog)return;
const persons=form.elements.persons,sharing=form.elements.sharing,pickup=form.elements.pickup,month=form.elements.month,day=form.elements.day,duration=form.elements.duration,vehicle=form.elements.vehicle;
if(!persons||!month||!day||!duration||!vehicle)return;
let durationDays=0,originalPrice=0,price=Number((root.querySelector("[data-live-price]")?.textContent||"").replace(/[^0-9]/g,""))||0,title=root.querySelector("h1").textContent,available=true,live=false;
const money=n=>"₹"+Number(n).toLocaleString("en-IN"),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const now=today().split("-").map(Number);for(let i=0;i<24;i++){const d=new Date(Date.UTC(now[0],now[1]-1+i,1));month.add(new Option(new Intl.DateTimeFormat("en-IN",{month:"long",year:"numeric",timeZone:"UTC"}).format(d),d.toISOString().slice(0,7)));}
function refreshDays(){const selected=day.value;day.replaceChildren(new Option("Flexible / not decided",""));if(!month.value)return;const [y,m]=month.value.split("-").map(Number),max=new Date(Date.UTC(y,m,0)).getUTCDate(),start=month.value===today().slice(0,7)?Number(today().slice(8)):1;for(let n=start;n<=max;n++){const v=String(n).padStart(2,"0");day.add(new Option(String(n),v));}if([...day.options].some(o=>o.value===selected))day.value=selected;}
month.addEventListener("change",refreshDays);refreshDays();
function requestedDate(){return month.value&&day.value?month.value+"-"+day.value:"";}
function dateText(){return requestedDate()||(month.value?month.selectedOptions[0].textContent+" (flexible day)":"Flexible / to be discussed");}
function details(){return ["Custom tour enquiry: "+title,"Travellers: "+persons.value,"Preferred travel date: "+dateText(),"Duration: "+duration.selectedOptions[0].textContent,"Preferred vehicle: "+vehicle.value,"Pickup/drop: "+pickup.value,"Room sharing: "+sharing.value,"Final quote requested (not a fixed departure)"];}
function sync(){root.querySelectorAll("[data-live-price]").forEach(el=>el.textContent=price>0?money(price):"Price on request");root.querySelectorAll("[data-live-total]").forEach(el=>el.textContent="On request");root.querySelectorAll("[data-trip-fact=price]").forEach(el=>el.textContent=price>0?"From "+money(price)+" / person":"Price on request");root.querySelectorAll(".hoe-booking-context").forEach(el=>el.textContent="Custom trip · "+persons.value+" traveller(s)");root.querySelectorAll("[data-choose-action]").forEach(el=>{el.textContent=available?"Request a quote":"Contact our team";el.removeAttribute("aria-disabled");});root.querySelectorAll("[data-seats]").forEach(el=>el.remove());}
function trackPackageEvent(eventName,parameters){try{window.HOEAnalytics?.track?.(eventName,parameters);}catch(_){}}
// Contact details belong in the same form as the trip preferences, never in a second dialog.
const submit=form.querySelector('button[type="submit"]'),legacyForm=dialog.querySelector("form");
for(const field of ["name","phone"]){
  if(!form.elements[field]){
    const label=legacyForm.elements[field].closest("label");
    form.insertBefore(label,form.querySelector(".hoe-book-summary")||submit.parentElement);
  }
}
const status=dialog.querySelector("[role=status]"),a=dialog.querySelector("[data-wa]");
a.dataset.hoeDirect="1";a.hidden=true;
submit.after(status,a);
submit.textContent="Submit enquiry & continue to WhatsApp";
dialog.remove();
let intentTracked=false,saved=false;
function trackIntent(){if(!intentTracked){intentTracked=true;trackPackageEvent("promo_enquiry_open",{page_path:location.pathname,service:"tour_package"});}}
// Inline validation: never focus or invoke a native picker programmatically.
form.noValidate=true;
const quoteFields=()=>[...form.querySelectorAll("input,select,textarea")].filter(field=>field.willValidate);
const validationStyle=document.createElement("style");
validationStyle.id="hoe-inline-quote-validation";
validationStyle.textContent='#tour #destination-options label .hoe-required-indicator{display:block!important;width:fit-content!important;margin:2px 0 0!important;padding:3px 7px!important;border-radius:6px!important;background:#fff1e9!important;color:#963c17!important;font:650 12px/1.3 system-ui!important} #tour #destination-options [aria-invalid="true"]{border-color:#b34d22!important;box-shadow:0 0 0 2px #f28b4533!important} #tour #destination-options label{scroll-margin-block:12px} #tour #destination-options .hoe-required-indicator[hidden]{display:none!important} #tour [data-quote-validation-summary]{display:block!important;color:#963c17!important;font:650 12px/1.4 system-ui!important;margin:4px 0!important} #tour [data-quote-validation-summary][hidden]{display:none!important}';
document.head.append(validationStyle);
const summary=document.createElement("p");summary.dataset.quoteValidationSummary="true";summary.setAttribute("role","status");summary.hidden=true;submit.before(summary);
let validationStarted=false;
function errorFor(field){
  if(field.required&&!field.value.trim())return "Required";
  if(field.name==="name"&&field.value.trim().length<2)return "Enter your full name";
  if(field.validity.valid)return "";
  if(field.name==="phone")return "Enter a valid 10-digit mobile number";
  return field.validity.valueMissing?"Required":"Please check this field";
}
function markField(field){
  const label=field.closest("label")||field.parentElement;
  const id="hoe-quote-error-"+field.name;
  let note=document.getElementById(id);
  const message=errorFor(field);
  if(message){
    if(!note){note=document.createElement("span");note.id=id;note.className="hoe-required-indicator";field.after(note);}
    note.textContent=message;note.hidden=false;field.setAttribute("aria-invalid","true");
    const ids=new Set((field.getAttribute("aria-describedby")||"").split(/\s+/).filter(Boolean));ids.add(id);field.setAttribute("aria-describedby",[...ids].join(" "));
  }else{
    if(note)note.hidden=true;field.removeAttribute("aria-invalid");
    const ids=(field.getAttribute("aria-describedby")||"").split(/\s+/).filter(x=>x&&x!==id);if(ids.length)field.setAttribute("aria-describedby",ids.join(" "));else field.removeAttribute("aria-describedby");
  }
  return message?label:null;
}
function checkQuoteFields(reveal=false){
  const invalid=quoteFields().map(markField).filter(Boolean);
  summary.hidden=!invalid.length;
  summary.textContent=invalid.length?"Please complete the highlighted required fields.":"";
  if(reveal&&invalid.length){
    const target=invalid[0];
    const header=document.querySelector("body > #winter-pilot-header")||document.querySelector("body > header");
    const tabs=root.querySelector(".hoe-selected-trip-sticky")||root.querySelector(".tabs");
    const top=Math.max(0,header?.getBoundingClientRect().bottom||0)+Math.max(0,tabs?.getBoundingClientRect().height||0)+18;
    const y=Math.max(0,window.scrollY+target.getBoundingClientRect().top-top);
    window.scrollTo({top:y,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  }
  return !invalid.length;
}
form.addEventListener("input",()=>{if(validationStarted)checkQuoteFields();});
form.addEventListener("change",()=>{if(validationStarted)checkQuoteFields();});
root.querySelectorAll("[data-choose-action]").forEach(el=>el.addEventListener("click",ev=>{ev.preventDefault();trackIntent();if(submit.disabled||saved)return;form.requestSubmit(submit);}));

form.addEventListener("input",sync);form.addEventListener("change",()=>{sync();trackIntent();});
form.addEventListener("submit",async ev=>{
  ev.preventDefault();
  if(submit.disabled||saved)return;
  validationStarted=true;if(!checkQuoteFields(true))return;
  const name=form.elements.name.value.trim(),phone=form.elements.phone.value.trim(),notes=details().join(" · ");
  const url="https://wa.me/919816929669?text="+encodeURIComponent(["Hello Himalayan Odyssey Expedition","Name: "+name,"WhatsApp: "+phone,...details()].join("\n"));
  a.href=url;a.hidden=true;submit.disabled=true;submit.textContent="Saving enquiry…";status.textContent="Saving your enquiry securely…";
  const safePath = path => typeof path === "string" && /^\/[a-z0-9/_.-]{0,99}$/i.test(path) && !/\d{7,}/.test(path) ? path : "/";
  let channel = "unknown", landing = "/";
  try {
    const acquisition = window.HOEAnalytics?.getAcquisition?.();
    const source = acquisition?.channel;
    const known = /^(google_business_profile|google_search|bing_search|instagram|facebook|chatgpt|gemini|perplexity|claude|copilot|grok|deepseek|you_ai|tripoto|whatsapp|travel_referral|pinterest|quora|paid_campaign|other_campaign|referral|unknown)$/;
    if (typeof source === "string" && known.test(source)) channel = source;
    landing = safePath(acquisition?.landing);
  } catch (_) { /* Optional attribution must never block the CRM request. */ }
  const sourceDetails = "Website lead form · Channel: "+channel+" · Landing: "+landing+" · Enquiry: "+safePath(location.pathname)+" · Custom package quote enquiry";
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
  try{
    const res=await fetch("https://ynkoiuyjevclypumnyes.supabase.co/functions/v1/submit-website-enquiry",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json",apikey:"sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-"},body:JSON.stringify({name,phone,destination:root.dataset.destination||title,persons:Number(persons.value),travelDate:requestedDate(),budget:0,sourceDetails,notes,website:""})});
    const data=await res.json();
    if(!res.ok||data.saved!==true)throw Error("save failed");trackPackageEvent("generate_lead",{page_path:location.pathname,form_name:"destination_package_booking",service:"tour_package"});
    saved=true;status.textContent="Enquiry saved. Tap Send in WhatsApp to share the details.";submit.textContent="Enquiry submitted";
    a.textContent="Continue to WhatsApp";a.hidden=false;
    trackPackageEvent("whatsapp_click",{page_path:location.pathname,form_name:"destination_package_booking"});
    try{location.href=url;}catch(_){/* Direct continuation remains available. */}
  }catch(_){
    status.textContent="Website save unavailable; you can still send all details on WhatsApp.";
    submit.textContent="Retry enquiry";submit.disabled=false;a.textContent="Open WhatsApp without confirmed save";a.hidden=false;
  }finally{clearTimeout(timeout);}
});
sync();
function setupPromoScrollSpy(){
  if(!premiumDetail||!root)return;
  if(!document.getElementById("hoe-tour-sticky-tabs-v2")){const style=document.createElement("style");style.id="hoe-tour-sticky-tabs-v2";style.textContent="@layer hoeTourSand{\nhtml.hoe-tour-sand body #tour :is(.layout,.content){overflow:visible!important;contain:none!important}\nhtml.hoe-tour-sand body #tour .content>.tabs,html.hoe-tour-sand body #tour .content>.hoe-selected-trip-sticky{position:sticky!important;top:var(--hoe-tour-visible-header,0px)!important;z-index:1200!important;margin-top:0!important;background:#fcf9f2!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour .hoe-selected-trip-sticky>.tabs{position:static!important;top:auto!important;z-index:auto!important}\nhtml.hoe-tour-sand body #tour .tabs{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;scrollbar-width:thin!important;scrollbar-color:#f28b45 #f2ebdc!important;overscroll-behavior-x:contain!important;padding:6px 0 8px!important;gap:6px!important}\nhtml.hoe-tour-sand body #tour .tabs::-webkit-scrollbar{height:4px!important}\nhtml.hoe-tour-sand body #tour .tabs::-webkit-scrollbar-track{background:#f2ebdc!important}\nhtml.hoe-tour-sand body #tour .tabs::-webkit-scrollbar-thumb{background:#f28b45!important;border-radius:99px!important}\nhtml.hoe-tour-sand body #tour .tabs a{flex:0 0 auto!important;min-height:40px!important;white-space:nowrap!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour .tabs a:is(.is-active,[aria-current=location]){background:#f28b45!important;border-color:#f28b45!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;font-weight:750!important}\nhtml.hoe-tour-sand body #tour .content>section[id],html.hoe-tour-sand body #tour #trip-dates{scroll-margin-top:calc(var(--hoe-tour-visible-header,0px) + var(--hoe-tour-tabs-height,52px) + 12px)!important}\n}";document.head.append(style);}
  const content=root.querySelector(".content");
  if(!content)return;
  let tabs=content.querySelector(".tabs");
  if(!tabs){
    const sections=[...content.querySelectorAll(":scope > section[id]")];
    if(!sections.length)return;
    const names={highlights:"Highlights",options:"Package Options",itinerary:"Itinerary",inclusions:"Inclusions",exclusions:"Exclusions",trip:"Trip Details","trip-answers":"Quick Answers","commercial-booking":"Booking & Price","seasonal-planning":"Seasonal Travel FAQs",before:"Know Before You Go",faq:"FAQs",policies:"Policies",related:"Other Tours"};
    tabs=document.createElement("nav");tabs.className="tabs";tabs.setAttribute("aria-label","Package sections");
    sections.forEach(s=>{const a=document.createElement("a");a.href="#"+s.id;a.textContent=names[s.id]||s.querySelector("h2")?.textContent||s.id;tabs.append(a)});
    content.prepend(tabs);
  }
  if(tabs.dataset.scrollSpy==="true")return;
  tabs.dataset.scrollSpy="true";
  const links=[...tabs.querySelectorAll('a[href^="#"]')];
  const entries=links.map(link=>({link,section:document.getElementById(link.hash.slice(1))})).filter(x=>x.section&&root.contains(x.section)).sort((a,b)=>a.section.compareDocumentPosition(b.section)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
  if(!entries.length)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let active=null,frame=0,lastHeader=-1,lastTabs=-1,observedHeader=null;
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(()=>schedule()):null;
  function offset(){
    const header=document.querySelector("body > #winter-pilot-header")||document.querySelector("body > header");
    if(header!==observedHeader){if(observedHeader)observer?.unobserve(observedHeader);observedHeader=header;if(header)observer?.observe(header);}
    const height=Math.max(0,Math.ceil(header?.getBoundingClientRect().bottom||0));
    const barHeight=Math.ceil((tabs.closest(".hoe-selected-trip-sticky")||tabs).getBoundingClientRect().height);
    return {height,barHeight,line:height+barHeight+12};
  }
  function applyOffset({height,barHeight}){
    if(height!==lastHeader){root.style.setProperty("--hoe-tour-visible-header",height+"px");lastHeader=height;}
    if(barHeight!==lastTabs){root.style.setProperty("--hoe-tour-tabs-height",barHeight+"px");lastTabs=barHeight;}
  }
  // Defer active-tab centering to the next frame, after state styles settle.
  let revealFrame=0;
  function reveal(link){
    if(revealFrame)cancelAnimationFrame(revealFrame);
    revealFrame=requestAnimationFrame(()=>{
      revealFrame=0;
      const outer=tabs.getBoundingClientRect(),inner=link.getBoundingClientRect();
      const scrollLeft=tabs.scrollLeft;
      const left=scrollLeft+(inner.left+inner.width/2)-(outer.left+outer.width/2);
      const target=Math.max(0,Math.min(left,tabs.scrollWidth-tabs.clientWidth));
      if(Math.abs(target-scrollLeft)>3)tabs.scrollTo({left:target,behavior:reduced.matches?"auto":"smooth"});
    });
  }
  function activate(entry){
    if(active===entry)return;
    active=entry;
    entries.forEach(x=>{const yes=x===entry;x.link.classList.toggle("is-active",yes);if(yes)x.link.setAttribute("aria-current","location");else x.link.removeAttribute("aria-current")});
    reveal(entry.link);
  }
  function sync(){
    frame=0;
    const measurement=offset(),line=measurement.line;
    let current=entries[0];
    for(const entry of entries){if(entry.section.getBoundingClientRect().top<=line+2)current=entry;else break}
    const scrolling=document.scrollingElement||document.documentElement;
    if(window.scrollY>0&&scrolling.scrollHeight-window.innerHeight-window.scrollY<=3)current=entries[entries.length-1];
    applyOffset(measurement);
    activate(current);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
  tabs.addEventListener("click",event=>{
    const link=event.target.closest('a[href^="#"]'),entry=entries.find(x=>x.link===link);
    if(!entry||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const measurement=offset();
    const y=Math.max(0,window.scrollY+entry.section.getBoundingClientRect().top-measurement.line);
    applyOffset(measurement);
    activate(entry);
    window.scrollTo({top:y,behavior:reduced.matches?"auto":"smooth"});
    try{history.replaceState(history.state,"",link.hash)}catch(_){}
  });
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule,{passive:true});
  window.addEventListener("pageshow",schedule);
  root.addEventListener("toggle",schedule,true);
  observer?.observe(content);observer?.observe(tabs);
  const headerWatch=new MutationObserver(schedule);headerWatch.observe(document.body,{childList:true});
  schedule();
}

setupPromoScrollSpy();
const fixedBar=root.querySelector(":scope > .mobile-bar");
  if(fixedBar){
    const doc=document.documentElement;doc.classList.add("hoe-promo-fixed-bottom");
    if(!document.getElementById("hoe-promo-fixed-bottom-v1")){const fixedStyle=document.createElement("style");fixedStyle.id="hoe-promo-fixed-bottom-v1";fixedStyle.textContent="@layer hoeTourSand{\n@media(max-width:760px){\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom,html.hoe-tour-sand.hoe-promo-fixed-bottom body,html.hoe-tour-sand.hoe-promo-fixed-bottom body>main,html.hoe-tour-sand.hoe-promo-fixed-bottom body #tour{transform:none!important;translate:none!important;filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar{position:fixed!important;inset:auto 0 0 0!important;bottom:0!important;left:0!important;right:0!important;top:auto!important;display:flex!important;z-index:1650!important;width:100%!important;max-width:none!important;box-sizing:border-box!important;margin:0!important;padding:6px 12px calc(6px + env(safe-area-inset-bottom,0px))!important;gap:8px!important;transform:none!important;translate:none!important;transition:none!important;animation:none!important;background:#14283e!important;align-items:center!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar>div{min-width:0!important;flex:1!important;display:flex!important;flex-direction:column!important;gap:2px!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar .price{font-size:clamp(19px,5vw,23px)!important;line-height:1.1!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar .hoe-booking-offer{font-size:11px!important;line-height:1.2!important;gap:4px!important;margin:0!important;align-items:center!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar .hoe-booking-save{font-size:10px!important;padding:2px 4px!important;line-height:1.15!important;border:0!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar .hoe-booking-context{display:block!important;width:fit-content!important;max-width:100%!important;box-sizing:border-box!important;background:#f2ebdc!important;background-image:none!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border:1px solid #f28b45!important;border-radius:8px!important;font-size:10.5px!important;font-weight:650!important;line-height:1.25!important;padding:3px 6px!important;margin:0!important;overflow-wrap:anywhere!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar .muted{font-size:10px!important;line-height:1.25!important;margin:0!important;padding:0!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar .muted[hidden]{display:none!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar .hoe-checkout-action{min-height:44px!important;max-width:43%!important;flex:0 0 auto!important;font-size:13px!important;line-height:1.15!important;padding:8px 12px!important;margin:0!important;border-radius:9px!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body{padding-bottom:calc(var(--hoe-promo-bar-height,122px) + 12px)!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body>main{padding-bottom:16px!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom,html.hoe-tour-sand.hoe-promo-fixed-bottom body{scroll-padding-bottom:calc(var(--hoe-promo-bar-height,122px) + 12px)!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom.hoe-contact-ready body>#hoe-whatsapp-contact-v1{inset:auto max(12px,env(safe-area-inset-right,0px)) calc(var(--hoe-promo-bar-height,122px) + 10px) auto!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body:has(dialog[open]) #tour>.mobile-bar{visibility:hidden!important;pointer-events:none!important}\n}\n}";document.head.append(fixedStyle);}
    const measure=()=>{const height=Math.ceil(fixedBar.getBoundingClientRect().height);if(height>0)doc.style.setProperty("--hoe-promo-bar-height",height+"px");};
    if("ResizeObserver"in window){const observer=new ResizeObserver(measure);observer.observe(fixedBar);}
    requestAnimationFrame(measure);window.addEventListener("resize",measure,{passive:true});
  }

const routeIcons={drive:'<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="#9a4215" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17v-5l2-5h14l2 5v5M3 14h18M6 17v2m12-2v2M7 11h.01M17 11h.01"/></svg>',pin:'<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="#9a4215" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/></svg>',bed:'<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="#9a4215" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V7m18 11v-7H3m2 0V7h6v4m0 0V8h7a3 3 0 0 1 3 3M3 15h18"/></svg>'};function itineraryMarkup(d,i){return '<details class="hoe-route-day"'+(i===0?' open':'')+'><summary><span class="day">DAY '+esc(d.num)+'</span> <span class="hoe-route-heading">'+esc(d.heading)+'</span></summary>'+(d.estimate?'<div class="hoe-route-estimate">'+routeIcons.drive+'<span>Approx. '+esc(d.estimate)+'</span></div>':'')+'<p>'+esc(d.description)+'</p>'+(d.spots?.length?'<div class="hoe-route-spots">'+routeIcons.pin+'<div><strong>Places to explore</strong><ul>'+d.spots.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div></div>':'')+(d.stay?'<p class="overnight hoe-route-stay">'+routeIcons.bed+'<span><strong>Overnight:</strong> '+esc(d.stay)+'</span></p>':'')+'</details>';}
// An optimized local image is valid only for the exact published catalogue URL.
function syncCatalogueHero(image,nextImage,nextAlt){
  if(!image)return;
  const original=image.dataset.hoeHeroOriginal;
  const source=image.getAttribute("src");
  const sameMirror=original===nextImage&&/^\/public-media\/optimized-catalogue\/[a-f0-9]{24}\.webp$/.test(source||"");
  if(sameMirror){
    const fallback=()=>{
      if(image.dataset.hoeHeroOriginal!==nextImage||image.getAttribute("src")!==source)return;
      delete image.dataset.hoeHeroOriginal;
      image.src=nextImage;
    };
    if(image.complete&&!image.naturalWidth)fallback();
    else image.addEventListener("error",fallback,{once:true});
  }else if(source!==nextImage){
    if(original){
      delete image.dataset.hoeHeroOriginal;
      image.removeAttribute("width");
      image.removeAttribute("height");
    }
    image.src=nextImage;
  }
  if(image.alt!==nextAlt)image.alt=nextAlt;
}
async function withCatalogueDeadline(request,timeoutMs=8000){let timer;try{return await Promise.race([Promise.resolve(request),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Catalogue timeout")),timeoutMs);})]);}finally{clearTimeout(timer);}}
async function load(){try{if(!window.supabase)throw Error("Catalogue not loaded");const db=window.supabase.createClient("https://ynkoiuyjevclypumnyes.supabase.co","sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-",{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});const {data:r,error}=await withCatalogueDeadline(db.from(table).select("*").eq("id",id).maybeSingle());if(error)throw error;if(!r||!r.is_active){available=false;sync();return;}live=true;durationDays=Number(r.duration_days)||0;originalPrice=Number(r.original_price_per_person)||0;root.dataset.destination=r.destination||"spiti";price=Number.isFinite(Number(r.price_per_person))?Math.max(0,Number(r.price_per_person)):0;title=(table==="site_hero_promotions"?r.title_line1:[r.title_line1,r.title_emphasis,r.title_line2].filter(Boolean).join(" "))||title;root.querySelector("h1").textContent=title;const seoTitle=root.dataset.seoTitle;document.title=seoTitle?seoTitle+(durationDays?" | "+durationDays+" Days":"")+(price>0?" from "+money(price):""):title+" | "+(price>0?money(price)+" per person | ":"")+"Himalayan Odyssey Expedition";if(durationDays)root.querySelector("[data-trip-fact=duration]").textContent=(durationDays-1)+" Nights / "+durationDays+" Days";const guestFact=root.querySelector("[data-trip-fact=guests]");if(guestFact)guestFact.textContent=r.package_guest_count?r.package_guest_count+" guests":"Guest count on request";const pickupFact=(r.facts||[]).find(x=>/\b(?:pickup|pick-up|drop|chandigarh|delhi|ambala|kalka)\b/i.test(x))?.trim()||"Pickup on request";root.querySelectorAll("[data-trip-fact=pickup],[data-live-pickup]").forEach(el=>el.textContent=pickupFact);root.querySelectorAll("[data-live-duration]").forEach(el=>el.textContent=durationDays?(durationDays-1)+" Nights / "+durationDays+" Days":"Duration on request");root.querySelectorAll("[data-live-guests]").forEach(el=>el.textContent=r.package_guest_count?r.package_guest_count+" guests":"Guest count on request");root.querySelectorAll("[data-live-type]").forEach(el=>el.textContent="Tour package");if(/chandigarh|delhi/i.test(pickupFact)){for(const o of pickup.options)o.hidden=!/^(On request|Chandigarh|Delhi)$/.test(o.value);}const seoContext=root.dataset.seoContext;const dsc=seoTitle?seoTitle+(durationDays?": "+durationDays+" days": "")+(price>0?", from "+money(price)+" per person":"")+". "+(seoContext?seoContext+" ":"")+pickupFact+". Check dates and request a personalised quote.":title+". "+(durationDays?durationDays+" days, ":"")+(r.package_guest_count?r.package_guest_count+" guests, ":"")+(price>0?money(price)+" per person, ":"")+pickupFact+". Review itinerary and request a custom quote with Himalayan Odyssey Expedition.";for(const key of ["description","og:description","twitter:description"]){const m=document.querySelector(`meta[name="${key}"],meta[property="${key}"]`);if(m)m.content=dsc;}for(const key of ["og:title","twitter:title"]){const m=document.querySelector(`meta[name="${key}"],meta[property="${key}"]`);if(m)m.content=document.title;}root.querySelectorAll(".hoe-booking-offer").forEach(el=>{if(originalPrice>price)el.textContent="/ person · Original "+money(originalPrice)+" · Save "+money(originalPrice-price);});if(typeof r.photo_path==="string"&&/^hero-promotions\/[a-z0-9-]+\/[a-f0-9-]+\.webp$/.test(r.photo_path)){const image=root.querySelector(".gallery img");const nextImage="https://ynkoiuyjevclypumnyes.supabase.co/storage/v1/object/public/marketplace-service-photos/"+r.photo_path;syncCatalogueHero(image,nextImage,title+" promotional photograph");}if(Array.isArray(r.facts)&&r.facts.length){const facts=document.getElementById("destination-live-facts");facts.textContent=r.facts.filter(x=>!/custom itinerary|\bseats?\b|\bbooked\b|\bdeparture\b|\b\d{4}-\d{2}-\d{2}\b/i.test(x)).join(" · ");}if(Array.isArray(r.itinerary_items)&&r.itinerary_items.length){const items=r.itinerary_items.map((d,i)=>typeof d==="object"&&d?{num:Number(d.day_number)||i+1,heading:d.heading||"Day "+(i+1),description:d.description||"",stay:d.overnight_stay||"",estimate:d.travel_estimate||"",spots:Array.isArray(d.sightseeing_spots)?d.sightseeing_spots:[]}:{num:i+1,heading:"Day "+(i+1),description:String(d),stay:""});document.getElementById("destination-itinerary-list").innerHTML=items.map(itineraryMarkup).join("");document.getElementById("destination-itinerary-note").textContent="Road distances and driving times are planning estimates, not live navigation. Stops, snow, traffic, weather, permits and road closures can change the route. Confirm safe daylight travel and final arrangements before departure.";if(!durationDays)root.querySelector("[data-trip-fact=duration]").textContent=items.length+" Days · confirm nights";const stays=items.filter(d=>d.stay);if(stays.length){document.getElementById("destination-stays").innerHTML='<div class="hoe-stay-route"><div class="hoe-stay-head">Overnight route</div><ol class="hoe-stay-grid">'+stays.map(d=>'<li><span class="hoe-stay-name">'+esc(d.stay)+'</span></li>').join("")+'</ol><a class="hoe-stay-link" href="#itinerary">View day-wise itinerary</a></div>';}}document.getElementById("tour-live-status").textContent="Current starting rate loaded. Preferred dates, duration, vehicle and final quote are subject to confirmation.";sync();}catch(_){live=false;available=false;sync();document.getElementById("tour-live-status").textContent="Live rate unavailable. You may still send a custom quote enquiry.";}}load().finally(()=>document.documentElement.classList.remove("hoe-live-tour-pending"));})();