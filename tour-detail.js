(()=>{"use strict";
const root=document.querySelector("#tour"),q=new URLSearchParams(location.search),fixedPromo=document.querySelector('meta[name="hoe-promo-id"]')?.content,promo=fixedPromo||q.get("promo"),fixedPackage=document.querySelector('meta[name="hoe-package-id"]')?.content,id=fixedPromo?null:(fixedPackage||q.get("package")),itinerary=fixedPromo||fixedPackage?null:q.get("itinerary");
const premiumDetail=!!(fixedPromo||id);
// Theme only: inserted ahead of existing layers to override legacy purple important styles.
if(root){document.documentElement.classList.add("hoe-tour-sand");if(!document.getElementById("hoe-tour-sand-v1")){const palette=document.createElement("style");palette.id="hoe-tour-sand-v1";palette.textContent="@layer hoeTourSand {\nhtml.hoe-tour-sand{color-scheme:light!important;background:#f3ead9!important;--hoe-ui-bg:#f3ead9!important;--hoe-ui-card:#fcf9f2!important;--hoe-ui-panel:#f2ebdc!important;--hoe-ui-text:#14283e!important;--hoe-ui-muted:#354759!important;--hoe-ui-primary:#f28b45!important;--hoe-ui-border:#d8cbb5!important}\nhtml.hoe-tour-sand body,html.hoe-tour-sand body>main,html.hoe-tour-sand body #tour,html.hoe-tour-sand body #tour .layout,html.hoe-tour-sand body #tour .content{background:#f3ead9!important;background-image:none!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;font-family:system-ui,-apple-system,Arial,sans-serif!important}\nhtml.hoe-tour-sand body #tour :is(h1,h2,h3,h4,h5,label,summary,strong,b,span,p,li,small,div,time,s){color:#14283e!important;-webkit-text-fill-color:#14283e!important;text-shadow:none!important}\nhtml.hoe-tour-sand body #tour :is(h1,h2,h3,h4,label,summary),html.hoe-tour-sand body .hoe-lead-dialog :is(h2,h3,label,summary){font-family:system-ui,-apple-system,Arial,sans-serif!important}\nhtml.hoe-tour-sand body #tour :is(p,li,.muted,.hoe-booking-context,.hoe-date-tile small,.hoe-per-person,s),html.hoe-tour-sand body .hoe-lead-dialog :is(p,.hoe-lead-optional,.hoe-lead-status){color:#354759!important;-webkit-text-fill-color:#354759!important}\nhtml.hoe-tour-sand body>main>a,html.hoe-tour-sand body #tour a:not(.btn):not(.hoe-checkout-action):not(.tabs a),html.hoe-tour-sand body .hoe-lead-dialog .hoe-lead-fallback{color:#9a4215!important;-webkit-text-fill-color:#9a4215!important;text-shadow:none!important}\nhtml.hoe-tour-sand body #tour :is(.section,aside,.section.soft,.error,details,.refund-grid>div,.hoe-book-options,.hoe-stay-route,.hoe-book-summary,#new-year-booking-intent){background:#fcf9f2!important;background-image:none!important;border:1px solid #d8cbb5!important;border-radius:12px!important;color:#14283e!important;box-shadow:none!important;color-scheme:light!important}\nhtml.hoe-tour-sand body #tour :is(.section.soft,.hoe-stay-route,.hoe-book-summary,.refund-grid>div){background:#f2ebdc!important}\nhtml.hoe-tour-sand body #tour .gallery{background:#14283e!important;background-image:none!important;border:1px solid #d8cbb5!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour .gallery img{border-color:#d8cbb5!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour :is(.facts span,.availability,.day,.overnight,.hoe-stay-grid li,.hoe-itinerary-date,.hoe-selected-travel-day){background:#f2ebdc!important;background-image:none!important;border-color:#d8cbb5!important;border-radius:7px!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour :is(.facts [data-trip-fact=price],.hoe-stay-nights,.day){background:#f28b45!important;border-color:#f28b45!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important}\nhtml.hoe-tour-sand body #tour :is(.hoe-stay-head span,.hoe-stay-link,.hoe-more-dates,#hoe-sharing-total,#hoe-total-savings,.hoe-booking-offer b){color:#9a4215!important;-webkit-text-fill-color:#9a4215!important}\nhtml.hoe-tour-sand body #tour .hoe-stay-grid li::after{color:#9a4215!important}\nhtml.hoe-tour-sand body #tour :is(.tabs,.hoe-selected-trip-sticky){background:#fcf9f2!important;background-image:none!important;border-color:#d8cbb5!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour .hoe-selected-trip-summary{background:#f2ebdc!important;border-color:#d8cbb5!important;color:#14283e!important}\nhtml.hoe-tour-sand body #tour .hoe-selected-trip-summary strong{color:#9a4215!important;-webkit-text-fill-color:#9a4215!important}\nhtml.hoe-tour-sand body #tour .tabs a{background:#f2ebdc!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border-color:#d8cbb5!important;box-shadow:none!important;border-radius:7px!important}\nhtml.hoe-tour-sand body #tour .tabs a:is(.is-active,[aria-current=location],:hover,:focus-visible){background:#f28b45!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border-color:#f28b45!important}\nhtml.hoe-tour-sand body #tour :is(input:not([type=radio]):not([type=checkbox]),select,textarea),html.hoe-tour-sand body .hoe-lead-dialog :is(input:not([type=checkbox]):not([type=radio]),select,textarea){background:#fcf9f2!important;background-image:none!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border:1px solid #b7ad9b!important;border-radius:7px!important;box-shadow:none!important;color-scheme:light!important}\nhtml.hoe-tour-sand body #tour :is(input,textarea)::placeholder,html.hoe-tour-sand body .hoe-lead-dialog :is(input,textarea)::placeholder{color:#647284!important;-webkit-text-fill-color:#647284!important;opacity:1!important}\nhtml.hoe-tour-sand body #tour :is(input[type=radio],input[type=checkbox]),html.hoe-tour-sand body .hoe-lead-dialog input[type=checkbox]{accent-color:#9a4215!important}\nhtml.hoe-tour-sand body #tour :is(.hoe-sharing-grid label,.hoe-date-tile){background:#fcf9f2!important;background-image:none!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border:1px solid #b7ad9b!important;border-radius:9px!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour :is(.hoe-sharing-grid label:has(input:checked),.hoe-date-tile[aria-pressed=true]){background:#14283e!important;color:#fcf9f2!important;-webkit-text-fill-color:#fcf9f2!important;border:2px solid #f28b45!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour :is(.hoe-sharing-grid label:has(input:checked),.hoe-date-tile[aria-pressed=true]) :is(strong,small,span){color:#fcf9f2!important;-webkit-text-fill-color:#fcf9f2!important}\nhtml.hoe-tour-sand body #tour .hoe-date-tile:disabled{background:#e6ddcc!important;color:#354759!important;-webkit-text-fill-color:#354759!important;border-color:#d8cbb5!important;opacity:.7!important}\nhtml.hoe-tour-sand body #tour .hoe-date-tile:disabled :is(strong,small){color:#354759!important;-webkit-text-fill-color:#354759!important}\nhtml.hoe-tour-sand body #tour :is(.btn,.hoe-checkout-action,.hoe-person-stepper button),html.hoe-tour-sand body .hoe-lead-dialog :is(.hoe-lead-submit,.hoe-quote-retry,.hoe-person-stepper button){background:#f28b45!important;background-image:none!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border:0!important;border-radius:8px!important;box-shadow:none!important;text-shadow:none!important;font-family:system-ui,-apple-system,Arial,sans-serif!important}\nhtml.hoe-tour-sand body #tour :is(.btn.alt,.hoe-person-stepper button),html.hoe-tour-sand body .hoe-lead-dialog .hoe-lead-close{background:#14283e!important;background-image:none!important;color:#fcf9f2!important;-webkit-text-fill-color:#fcf9f2!important;border:0!important;border-radius:8px!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour :is(.btn,.hoe-checkout-action)::before,html.hoe-tour-sand body #tour :is(.btn,.hoe-checkout-action)::after,html.hoe-tour-sand body .hoe-lead-dialog .hoe-lead-submit::before,html.hoe-tour-sand body .hoe-lead-dialog .hoe-lead-submit::after{content:none!important;display:none!important}\nhtml.hoe-tour-sand body #tour :is(.btn:disabled,.btn[aria-disabled=true],.hoe-checkout-action[aria-disabled=true]){background:#d8cbb5!important;color:#354759!important;-webkit-text-fill-color:#354759!important;opacity:.7!important}\nhtml.hoe-tour-sand body #tour .price{background:transparent!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border:0!important;box-shadow:none!important;font-weight:800!important}\nhtml.hoe-tour-sand body #tour .hoe-booking-save{background:#f28b45!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border:0!important;border-radius:5px!important}\nhtml.hoe-tour-sand body #tour .mobile-bar{background:#14283e!important;background-image:none!important;color:#fcf9f2!important;-webkit-text-fill-color:#fcf9f2!important;border:0!important;border-top:2px solid #f28b45!important;box-shadow:none!important}\nhtml.hoe-tour-sand body #tour .mobile-bar :is(div,p,span,small,s,.muted,.hoe-per-person,.hoe-booking-context){color:#f2ebdc!important;-webkit-text-fill-color:#f2ebdc!important}\nhtml.hoe-tour-sand body #tour .mobile-bar .hoe-booking-offer b{color:#f28b45!important;-webkit-text-fill-color:#f28b45!important}\nhtml.hoe-tour-sand body #tour .mobile-bar .price{color:#f28b45!important;-webkit-text-fill-color:#f28b45!important}\nhtml.hoe-tour-sand body #tour .mobile-bar .hoe-booking-save{background:#f28b45!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important}\nhtml.hoe-tour-sand body #tour .mobile-bar .btn{background:#f28b45!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important}\nhtml.hoe-tour-sand body #tour .mobile-bar .btn[aria-disabled=true],html.hoe-tour-sand body #tour .mobile-bar .btn:disabled{background:#d8cbb5!important;color:#354759!important;-webkit-text-fill-color:#354759!important}\nhtml.hoe-tour-sand body>footer{background:#14283e!important;background-image:none!important;border-top:2px solid #f28b45!important;color:#fcf9f2!important;-webkit-text-fill-color:#fcf9f2!important}\nhtml.hoe-tour-sand body>footer :is(p,b,strong,span){color:#fcf9f2!important;-webkit-text-fill-color:#fcf9f2!important}\nhtml.hoe-tour-sand body>footer a{color:#f28b45!important;-webkit-text-fill-color:#f28b45!important}\nhtml.hoe-tour-sand body>header{background:#f2ebdc!important;background-image:none!important;border-color:#d8cbb5!important;color:#14283e!important}\nhtml.hoe-tour-sand body>header :is(.brand,.header-menu-toggle,nav.glass-nav a){color:#14283e!important;-webkit-text-fill-color:#14283e!important;border-color:#d8cbb5!important;text-shadow:none!important}\nhtml.hoe-tour-sand body>header nav.glass-nav{background:#fcf9f2!important;border-color:#d8cbb5!important}\nhtml.hoe-tour-sand body .hoe-lead-dialog,html.hoe-tour-sand body .hoe-lead-dialog :is(.hoe-lead-card,.hoe-lead-more,.hoe-checkout-quote){background:#fcf9f2!important;background-image:none!important;border-color:#d8cbb5!important;color:#14283e!important;box-shadow:none!important;color-scheme:light!important}\nhtml.hoe-tour-sand body .hoe-lead-dialog :is(h2,h3,label,summary,strong,span,small){color:#14283e!important;-webkit-text-fill-color:#14283e!important;text-shadow:none!important}\nhtml.hoe-tour-sand body .hoe-lead-dialog :is(.hoe-lead-eyebrow,.hoe-quote-title,.hoe-quote-save){color:#9a4215!important;-webkit-text-fill-color:#9a4215!important}\nhtml.hoe-tour-sand body .hoe-lead-dialog .hoe-lead-status[data-state=error]{color:#a13b32!important;-webkit-text-fill-color:#a13b32!important}\nhtml.hoe-tour-sand body .hoe-lead-dialog .hoe-lead-status[data-state=success]{color:#24634a!important;-webkit-text-fill-color:#24634a!important}\nhtml.hoe-tour-sand body .hoe-lead-dialog::backdrop{background:#14283eb3!important}\nhtml.hoe-tour-sand body #tour :is(a,button,input,select,textarea,label):focus-visible,html.hoe-tour-sand body #tour .hoe-sharing-grid label:has(input:focus-visible),html.hoe-tour-sand body .hoe-lead-dialog :focus-visible{outline:2px solid #9a4215!important;outline-offset:2px!important}\nhtml.hoe-tour-sand body #tour [hidden],html.hoe-tour-sand body .hoe-lead-dialog [hidden]{display:none!important}\n}";document.head.prepend(palette);}}

const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const arr=v=>Array.isArray(v)?v:v?[v]:[], str=v=>Array.isArray(v)?v.join(" · "):String(v??"");
const money=v=>v!=null&&v!==""&&Number.isFinite(Number(v))&&Number(v)>0?"₹"+Number(v).toLocaleString("en-IN"):"Price on request";
const img=v=>{try{const u=new URL(typeof v==="string"?v:v?.url,location.origin);return u.protocol==="https:"&&v?u.href:""}catch{return ""}};
const fallback=v=>/kinnaur|sangla|kalpa/i.test(v)?"/kinnaur.jpg":/narkanda/i.test(v)?"/narkanda.jpg":/manali/i.test(v)?"/manali.jpg":"/spiti.jpg";
const section=(id,title,body,soft=false)=>'<section class="section'+(soft?' soft':'')+'" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
const plain=(v,missing)=>'<p>'+esc(str(v)||missing)+'</p>';
const field=(title,name,values)=>'<label>'+title+'<select name="'+name+'"><option value="">Confirm with our team</option>'+arr(values).filter(x=>typeof x==="string"||typeof x==="number").map(x=>'<option>'+esc(x)+'</option>').join("")+'</select></label>';
const preference=(title,name)=>'<label>'+title+' (preference)<input name="'+name+'" maxlength="100" placeholder="Optional · subject to confirmation"></label>';
// Editorial guidance is package-specific; live records remain authoritative for rates, routes and availability.
const profiles={
"e6989e7c-1bc6-464d-89a0-fc7ac97aa0f8":{keyword:"Shimla, Narkanda & Jibhi Tour Package",intro:"Explore a Himachal hill-station and village holiday combining Narkanda's forest scenery, Jibhi's riverside surroundings and Shimla's heritage streets.",guide:"/narkanda-tours/",guideLabel:"Narkanda sightseeing and tour guide",tip:"Choose comfortable walking shoes for village walks and carry layers for cooler evenings. Hatu Peak and local sightseeing depend on road conditions.",faq:["What places can I visit on a Shimla, Narkanda and Jibhi trip?","The published itinerary covers Narkanda, Jibhi and Shimla, including local sightseeing where time and access permit."]},
"51870eb4-dfb5-442a-8cff-f99126ef77f6":{keyword:"Shimla & Kinnaur Valley Tour Package",intro:"Plan a Kinnaur road trip through Narkanda, Sangla and Kalpa, with a return to Shimla. Explore the Baspa and Sutlej valleys and Himalayan village landscapes.",guide:"/kinnaur-tours/",guideLabel:"Kinnaur Valley tour and sightseeing guide",tip:"Carry warm layers and allow flexibility for mountain-road delays. Access to Chitkul and higher viewpoints depends on local conditions.",faq:["Can I visit Sangla, Chitkul and Kalpa on this Kinnaur tour?","Sangla and Kalpa are in the published itinerary. Chitkul sightseeing is subject to local access, road and weather conditions."]},
"5aa6f2a4-96fa-4299-8238-7b41d420823b":{keyword:"Spiti & Kinnaur Valley Tour Package",intro:"Explore the transition from the Kinnaur valleys to the high-altitude cold desert around Kaza. This road trip is designed for travellers interested in Himalayan villages, monasteries and mountain scenery.",guide:"/spiti-valley-tours/",guideLabel:"Spiti Valley tour packages and travel guide",tip:"High-altitude travel requires gradual acclimatisation, rest and flexibility. Confirm the route, weather and road access with the local team before travelling.",faq:["Does this Spiti and Kinnaur itinerary include Kaza sightseeing?","The published itinerary includes Kaza and nearby villages, with Key Monastery, Kibber and Chicham Bridge subject to road access."]},
"c4ac062f-8b1f-4aa0-97dc-483966f1c55a":{keyword:"Winter Spiti Valley Tour Package",intro:"Discover winter landscapes along the Kinnaur approach to Spiti, with the published route through Narkanda, Sangla, Tabo, Kaza, Kalpa and Shimla.",guide:"/winter-spiti-tours/",guideLabel:"Winter Spiti travel packages and road conditions",tip:"Pack insulated layers, gloves, winter footwear and essential medicines. Confirm heating arrangements, road access and contingency plans before departure.",faq:["Can I visit Spiti Valley in winter?","Winter journeys depend on road access and weather. Confirm the Kinnaur approach, accommodation and itinerary before booking; sightseeing cannot be guaranteed."]},
"e24fe087-b29a-461a-868a-852c2651ed67":{keyword:"Winter Spiti Expedition Group Tour",intro:"A fixed-departure winter expedition for travellers interested in the snowy Himalayan landscape and shared group travel. Review the departure dates, seat status and actual itinerary below.",guide:"/winter-spiti-tours/",guideLabel:"Explore other Winter Spiti tours",tip:"Check winter road conditions and confirm heating, warm clothing and contingency arrangements before travel.",faq:["Can solo travellers join the Winter Spiti expedition?","Solo travellers can enquire about available group departures. This departure's current seat status is displayed above."]},
"1d2b887f-e4dd-4216-a38f-e858e5a07201":{keyword:"Kinnaur & Spiti Valley Group Tour",intro:"A fixed-departure group road trip combining the mountain valleys of Kinnaur with the high-altitude landscapes of Spiti. Check the published daily route and overnight stops before joining.",guide:"/spiti-tour-from-chandigarh/",guideLabel:"Spiti road trip planning from Chandigarh",tip:"Allow for changing winter road conditions and high-altitude acclimatisation. Confirm pickup, luggage requirements and the final route before departure.",faq:["How do I join a Kinnaur and Spiti group tour?","Check the current seats, travel dates and itinerary, then enquire about your group size, pickup and room sharing."]},
"77a1d9fc-b6a7-4cb9-a34d-566bfd710264":{keyword:"New Year Winter Spiti Group Tour",intro:"Plan a New Year holiday in the Himalayas with a fixed winter group departure spanning December and January. The dates, day-wise route and availability below reflect the published tour.",guide:"/winter-spiti-tours/",guideLabel:"Compare winter Spiti holiday options",tip:"Carry winter layers and verify road access, accommodation heating and any New Year arrangements with the team before booking.",faq:["Is a New Year celebration included in this winter Spiti package?","Ask the team to confirm the specific celebration arrangements, if any, and what is included in the written quotation."]}
};
const profile=profiles[promo||id]||null;
// Preserve the page-specific editorial section and heading across live data hydration.
const seasonalSection=fixedPromo?root.querySelector("#seasonal-planning"):null;
const seasonalHTML=seasonalSection?.outerHTML||"";
const commercialHTML=fixedPromo?(root.querySelector("#commercial-booking")?.outerHTML||""):"";
const answerHTML=(fixedPromo||fixedPackage)?(root.querySelector("#trip-answers")?.outerHTML||""):"";
const newYearIntentHTML=fixedPromo?(root.querySelector("#new-year-booking-intent")?.outerHTML||""):"";
const fixedSeoHTML=(fixedPromo||fixedPackage)?["hoe-departure-intent-answer","hoe-origin-route-services","hoe-spiti-package-comparison","departure-calendar"].map(id=>root.querySelector("#"+id)?.outerHTML||"").join(""):"";
const seasonalTitle=(fixedPromo||fixedPackage)?root.querySelector("h1")?.textContent:"";
const promoSections=fixedPromo?Object.fromEntries(["inclusions","exclusions","faq","policies"].map(id=>[id,root.querySelector("#"+id)?.outerHTML||""])):fixedPackage?Object.fromEntries(["faq","policies"].map(id=>[id,root.querySelector("#"+id)?.outerHTML||""])):{};
const fixedPickup=fixedPromo?({"e24fe087-b29a-461a-868a-852c2651ed67":"Ambala","1d2b887f-e4dd-4216-a38f-e858e5a07201":"Chandigarh","77a1d9fc-b6a7-4cb9-a34d-566bfd710264":"Chandigarh"}[fixedPromo]||"Chandigarh"):"";
const listText=(v,missing)=>{if(!v)return plain("",missing);const lines=Array.isArray(v)?v:String(v).split(/\r?\n/);return '<ul class="tour-info-list">'+lines.filter(x=>String(x).trim()).map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'};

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
    if(height!==lastHeader){root.style.setProperty("--hoe-tour-visible-header",height+"px");lastHeader=height;}
    if(barHeight!==lastTabs){root.style.setProperty("--hoe-tour-tabs-height",barHeight+"px");lastTabs=barHeight;}
    return height+barHeight+12;
  }
  function reveal(link){
    const outer=tabs.getBoundingClientRect(),inner=link.getBoundingClientRect();
    const left=tabs.scrollLeft+(inner.left+inner.width/2)-(outer.left+outer.width/2);
    const target=Math.max(0,Math.min(left,tabs.scrollWidth-tabs.clientWidth));
    if(Math.abs(target-tabs.scrollLeft)>3)tabs.scrollTo({left:target,behavior:reduced.matches?"auto":"smooth"});
  }
  function activate(entry){
    if(active===entry)return;
    active=entry;
    entries.forEach(x=>{const yes=x===entry;x.link.classList.toggle("is-active",yes);if(yes)x.link.setAttribute("aria-current","location");else x.link.removeAttribute("aria-current")});
    reveal(entry.link);
  }
  function sync(){
    frame=0;
    const line=offset();
    let current=entries[0];
    for(const entry of entries){if(entry.section.getBoundingClientRect().top<=line+2)current=entry;else break}
    const scrolling=document.scrollingElement||document.documentElement;
    if(window.scrollY>0&&scrolling.scrollHeight-window.innerHeight-window.scrollY<=3)current=entries[entries.length-1];
    activate(current);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
  tabs.addEventListener("click",event=>{
    const link=event.target.closest('a[href^="#"]'),entry=entries.find(x=>x.link===link);
    if(!entry||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    activate(entry);
    const y=Math.max(0,window.scrollY+entry.section.getBoundingClientRect().top-offset());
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
function fail(){if(root.dataset.staticPromo==="true"||root.dataset.staticPackage==="true"){const status=document.getElementById("tour-live-status");if(status)status.textContent="Live tour information is temporarily unavailable. Check current departures before making a booking.";setupPromoScrollSpy();return;}root.innerHTML='<div class="error"><h1>Tour details unavailable</h1><p>We could not verify this package. Please return to the current tour catalogue.</p><a class="btn" href="/#packages">Explore available tours</a></div>'}
(async()=>{
try{
if(!window.supabase||(!promo&&!id&&!itinerary))return fail();
const db=window.supabase.createClient("https://ynkoiuyjevclypumnyes.supabase.co","sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-",{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
async function one(table,key,val,published){let r=db.from(table).select("*").eq(key,val);if(published)r=r.eq(published,true);const x=await r.maybeSingle();if(x.error)throw x.error;return x.data}
let p=null,it=null,days=[];
if(promo){p=await one("site_hero_promotions","id",promo,"is_active");if(!p)return fail();days=arr(p.itinerary_items).map((x,i)=>typeof x==="object"&&x?{day_number:x.day_number||i+1,title:x.heading,description:x.description,overnight_location:x.overnight_stay}:{day_number:i+1,description:x})}
else{if(id){p=await one("packages","id",id);if(!p||p.published===false||p.is_active===false)return fail();const r=await db.from("itineraries").select("*").eq("package_id",id).eq("published",true).order("created_at",{ascending:false}).limit(1);if(!r.error)it=r.data?.[0]||null}
else{it=await one("itineraries","id",itinerary,"published");if(!it)return fail()}
if(it){const r=await db.from("itinerary_days").select("day_number,title,description,overnight_location").eq("itinerary_id",it.id).order("day_number");if(!r.error)days=r.data||[]}}
// Regular cards store their itinerary in packages.itinerary when no published day rows exist.
if(id&&!days.length&&typeof p?.itinerary==="string"){
  days=p.itinerary.split(/(?=^Day\s+\d+\s*[-–—])/mi).filter(s=>/^Day/i.test(s)).map(s=>{
    const m=s.match(/^Day\s+(\d+)\s*[-–—]\s*(.+)\s*\nStay:\s*(.*)\nDescription:\s*([\s\S]*)$/i);
    return m?{day_number:Number(m[1]),title:m[2].trim(),description:m[4].trim(),overnight_location:/^not specified$/i.test(m[3].trim())?"":m[3].trim()}:null;
  }).filter(Boolean);
}
const title=promo?[p.title_line1,p.title_emphasis,p.title_line2].filter(Boolean).join(" "):p?.name||it?.title||"Himalayan tour";
const duration=p?.duration||(promo?arr(p.facts).find(x=>/\d+\s*nights?\s*\/\s*\d+\s*days?/i.test(x))||"":"")||[it?.duration_nights!=null?it.duration_nights+" Nights":"",it?.duration_days?it.duration_days+" Days":""].filter(Boolean).join(" / ");
const dates=p?.date_label||p?.departure_dates||"",destination=p?.destination||it?.destination||"Himachal Pradesh",price=p?.price_per_person??it?.price;
const knownSeats=!!promo&&Number(p.total_seats)>0&&p.booked_count!=null&&Number.isFinite(Number(p.booked_count));
const seats=knownSeats?Math.max(0,Number(p.total_seats)-Number(p.booked_count)):null,full=seats===0,canEnquire=!promo||(!full&&seats!==null&&(!fixedPromo||new Date().toISOString().slice(0,10)<=(document.querySelector('meta[name="hoe-promo-start"]')?.content||"")));
// Promotional hero uses the exact same uploaded photo_path as the homepage card.
const promoPhoto=promo&&typeof p?.photo_path==="string"&&p.photo_path.startsWith("hero-promotions/")?img("https://ynkoiuyjevclypumnyes.supabase.co/storage/v1/object/public/marketplace-service-photos/"+p.photo_path.split("/").map(encodeURIComponent).join("/")):"";
const weeklyDefaultPhoto=fixedPromo?img(document.querySelector('meta[name="hoe-promo-default-photo"]')?.content):"";
const weeklyOriginal=fixedPromo?img(document.querySelector('meta[name="hoe-promo-photo-original"]')?.content):"";
const weeklyAlt=document.querySelector('meta[name="hoe-promo-photo-alt"]')?.content||"";
const weeklyCredit=!promoPhoto&&weeklyDefaultPhoto?(root.querySelector(".promo-photo-credit")?.outerHTML||""):"";
const images=promoPhoto?[promoPhoto]:weeklyDefaultPhoto?[weeklyDefaultPhoto]:[...new Set([p?.image_url,p?.cover_image,it?.cover_image,...arr(p?.gallery_images),...arr(it?.gallery_images)].map(img).filter(Boolean))].slice(0,5);
if(!images.length)images.push(promo?(title.toLowerCase().includes("kinnaur")?"/kinnaur.jpg":"/spiti.jpg"):fallback(title+" "+destination));
const availability=full?"Fully booked":fixedPromo&&!canEnquire&&seats!==null?"Departure closed":seats!==null?seats+" seats available":"Availability on request";
const facts=fixedPromo?[duration||"7 Nights / 8 Days",str(dates),full?"Original departure: "+fixedPickup+" · new dates: Chandigarh / Delhi":"Chandigarh / Delhi Pickup & Drop", "Himachal Pradesh, India"].filter(Boolean):id?[duration,dates||"Travel dates on request","Pickup & Drop on request","Himachal Pradesh, India"].filter(Boolean):[duration,destination,dates,...arr(promo?p.facts:[])].filter(Boolean);
const keyword=profile?.keyword||title;
const heading=suffix=>esc(suffix);
const routeName=keyword.replace(/ (?:Tour Package|Group Tour)$/,"");
const durationText=duration|| (days.length?days.length+" days":"");
const summary=[keyword,durationText,dates?str(dates):"",price?money(price)+" per person":"", "Day-wise itinerary, sightseeing, stays and enquiry information."].filter(Boolean).join(" · ");
if(!fixedPromo&&!fixedPackage)document.title=keyword+(durationText?" | "+durationText:"")+" | Himalayan Odyssey Expedition";
function meta(name,value,property=false){const key=property?"property":"name";let m=document.head.querySelector("meta["+key+'="'+name+'"]');if(!m){m=document.createElement("meta");m.setAttribute(key,name);document.head.append(m)}m.content=value}
if(!fixedPromo&&!fixedPackage){meta("description",summary.slice(0,160));meta("og:title",document.title,true);meta("og:description",summary.slice(0,200),true);}meta("og:image",new URL(images[0],location.origin).href,true);
function promoStayStops(days){
  const stops=[];
  for(const day of days){
    const raw=String(day.overnight_location||"").trim();
    if(!raw||/^(?:no\s+(?:overnight|stay)|none\b|n\/a\b|not specified\b|day trip\b|drop\b)/i.test(raw))continue;
    const name=raw.replace(/\s*\(\s*\d+(?:st|nd|rd|th)?\s*nights?\s*\)\s*$/i,"").trim();
    if(!name)continue;
    const previous=stops[stops.length-1];
    if(previous&&previous.name.toLowerCase()===name.toLowerCase())previous.nights++;
    else stops.push({name,nights:1});
  }
  return stops;
}
function promoStayGraphic(days,link=false){
  const stops=promoStayStops(days);
  if(!stops.length)return "";
  const nights=stops.reduce((sum,s)=>sum+s.nights,0);
  return '<div class="hoe-stay-route" aria-label="Overnight route"><div class="hoe-stay-head">Overnight route <span>'+nights+'N / '+(nights+1)+'D</span></div><ol class="hoe-stay-grid">'+stops.map(s=>'<li><span class="hoe-stay-name">'+esc(s.name)+'</span><span class="hoe-stay-nights" aria-label="'+s.nights+' '+(s.nights===1?'night':'nights')+'">'+s.nights+'N</span></li>').join("")+'</ol>'+(link?'<a class="hoe-stay-link" href="#itinerary">View day-wise itinerary</a>':'')+'</div>';
}
const route=days.map(x=>x.overnight_location).filter(Boolean).filter((x,i,a)=>i===0||x!==a[i-1]);
const attractions=days.map(x=>x.title).filter(Boolean).map(x=>String(x).replace(/^day\s*\d+\s*[-–—:·]?\s*/i,""));
const guide=profile?'<p>Read our <a href="'+esc(profile.guide)+'">'+esc(profile.guideLabel)+'</a> for more trip-planning information.</p>':"";
const overview=plain(profile?.intro||p?.description||it?.summary,"Explore the available itinerary and contact our local team for a personalised quote.");
const highlightSource=p?.highlights||p?.description||it?.summary||p?.kicker;const liveHighlights=highlightSource?plain(highlightSource,""):"";
const routeSummary=promo?promoStayGraphic(days):route.length?'<p><strong>Overnight route:</strong> '+esc(route.join(" → "))+'</p>':"";
const tripSummary='<p><strong>Destination:</strong> '+esc(str(destination))+'</p>'+(durationText?'<p><strong>Duration:</strong> '+esc(durationText)+'</p>':"")+(dates?'<p><strong>Departure:</strong> '+esc(str(dates))+'</p>':"")+'<p><strong>Starting price:</strong> '+esc(money(price))+(Number(price)>0?' per person':'')+'</p>'+routeSummary+'<p><strong>Availability:</strong> '+esc(availability)+'</p>';

const nav=[["highlights","Highlights"],["options","Package Options"],["itinerary","Itinerary"],["inclusions","Inclusions"],["exclusions","Exclusions"],["trip","Trip Details"],...(answerHTML?[["trip-answers","Quick answers"]]:[]),...(commercialHTML?[["commercial-booking","Booking & Price"]]:[]),...(seasonalHTML?[["seasonal-planning","Seasonal Travel FAQs"]]:[]),["before","Know Before You Go"],["faq","FAQs"],...(!premiumDetail?[["reviews","Reviews"]]:[]),["policies","Policies"]];
const dayHtml=days.map((x,i)=>'<details '+(i===0?'open':'')+'><summary><span class="day">DAY '+esc(x.day_number||i+1)+'</span>'+esc(x.title||"Journey details")+'</summary>'+plain(x.description,"Details to be confirmed.")+(x.overnight_location?'<p class="overnight"><strong>Overnight:</strong> '+esc(x.overnight_location)+'</p>':'')+'</details>').join("");
const faq=[[profile?.faq[0]||"What is included in this Himalayan tour?",profile?.faq[1]||"Review the published itinerary, inclusions and quote before confirming."],["What is the starting price of "+keyword+"?",money(price)+(Number(price)>0?" per person.":"; contact our team.")+" Final rates depend on the agreed quotation."],["Is this price final?","The published price is a starting rate; your travel preferences and availability will be confirmed before booking."],["How can I book?",canEnquire?"Send an enquiry to our team for confirmation of availability and payment terms.":"This departure is not currently open for booking. Compare other departures and confirm their live availability."],["Can the itinerary change?","Road access, weather and operational conditions can affect Himalayan itineraries. Confirm the final route with our team."]];
root.innerHTML='<div class="gallery '+(images.length===1?'single':'')+'">'+images.map((u,i)=>'<img src="'+esc(u)+'" alt="'+esc(!promoPhoto&&weeklyDefaultPhoto?weeklyAlt:title+' photo '+(i+1))+'" '+(i?'loading="lazy"':'fetchpriority="high"')+' decoding="async">').join("")+'</div>'+weeklyCredit+'<h1>'+esc(seasonalTitle||keyword+(fixedPromo&&dates?" – "+str(dates):""))+'</h1><div class="facts">'+facts.map(v=>'<span>'+esc(v)+'</span>').join("")+'<span class="availability">'+esc(availability)+'</span></div><div class="layout"><div class="content"><nav class="tabs" aria-label="Package sections">'+nav.map(x=>'<a href="#'+x[0]+'">'+x[1]+'</a>').join("")+'</nav>'+
section("highlights",heading(routeName+" – Highlights & Places to Visit"),promo?overview+promoStayGraphic(days,true)+guide:overview+liveHighlights+routeSummary+(attractions.length?listText(attractions,""):"")+guide,true)+
section("options",heading("Tour Price, Departure Dates & Travel Options"),'<p class="muted">Starting rate: '+esc(money(price))+(fixedPromo?'. Select departure and number of travellers. Choose Chandigarh or Delhi pickup and drop.':id?'. Select your travel date and number of travellers. Pickup and drop will be confirmed in the quotation.':'. Choose pickup, vehicle, room sharing and travellers for a personalised quotation. All options are subject to confirmation.')+'</p><form id="prefs"><div class="options">'+(id?'<label>Travel date<input type="date" name="departure"></label>':field("Departure","departure",dates?[dates]:[]))+(premiumDetail?"":preference("Pickup & drop","pickup")+preference("Vehicle type","vehicle")+preference("Room sharing","sharing"))+'<label>Travellers<input type="number" name="persons" min="1" max="'+(seats!==null?Math.max(1,seats):99)+'" value="1" required></label></div></form><p class="availability">'+esc(availability)+'</p><p>Final quote: confirmed after enquiry.</p>')+
section("itinerary",heading(routeName+" – "+(durationText?durationText+" ":"")+"Day-wise Itinerary"),routeSummary+(dayHtml||"<p>Request the day-wise itinerary from our team.</p>"))+
(promoSections.inclusions||section("inclusions",heading("Package Inclusions"),listText(p?.inclusions,"Ask our team to confirm hotel or homestay accommodation, meals, transport, sightseeing and other inclusions in the written quotation."),true))+
(promoSections.exclusions||section("exclusions",heading("Exclusions & Additional Expenses"),listText(p?.exclusions,"Ask about personal expenses, meals not included, permits, entry charges and other additional costs before booking.")))+
section("trip",heading("Route, Duration & Trip Details"),tripSummary)+
answerHTML+commercialHTML+seasonalHTML+newYearIntentHTML+fixedSeoHTML+section("before",heading(routeName+" – Travel Tips & Know Before You Go"),plain(profile?.tip||"Confirm road conditions, required clothing, stay arrangements and the final route before departure.","")+ (p?.travel_notes?plain(p.travel_notes,""):"")+guide,true)+
(promoSections.faq||section("faq",heading(routeName+" – FAQs"),faq.map(x=>'<details><summary>'+esc(x[0])+'</summary>'+plain(x[1],"")+'</details>').join("")))+
(premiumDetail?"":section("reviews","Guest Moments & "+esc(keyword)+" Reviews","<p>Request recent guest photographs and verified feedback for this route. Package-specific reviews have not been published here.</p>"))+
(promoSections.policies||section("policies",heading("Booking, Cancellation & Payment Policies"),plain(p?.policies,"Request the written booking quotation, payment schedule, cancellation charges, refund conditions and weather-related itinerary change terms before confirming your trip.")))+(promo?section("related","Compare Other Spiti Group Tours",'<p>Compare fixed departures and check live availability before booking.</p>'+Object.entries({"1d2b887f-e4dd-4216-a38f-e858e5a07201":"/kinnaur-spiti-group-tour-december-2026/","e24fe087-b29a-461a-868a-852c2651ed67":"/winter-spiti-expedition-december-2026/","77a1d9fc-b6a7-4cb9-a34d-566bfd710264":"/new-year-winter-spiti-group-tour-2026-2027/"}).filter(([key])=>key!==promo).map(([key,url])=>'<p><a href="'+esc(url)+'">'+esc(profiles[key].keyword)+'</a></p>').join("")+'<p><a href="/spiti-tour-from-across-india/">Travel planning from Delhi, Mumbai, Bengaluru and other cities</a></p>'):"")+
'</div><aside><p class="muted">Starting price / person</p><div class="price">'+money(price)+'</div><p class="availability">'+esc(availability)+'</p><p class="muted">'+(premiumDetail?'Select travellers for an exact quotation.':'Select preferences for an exact quotation.')+'</p>'+(!canEnquire?'<button class="btn" disabled>'+esc(full?"Fully Booked":"Booking unavailable")+'</button>':'<a class="btn enquiry" href="https://wa.me/919816929669">Send Enquiry</a><a class="btn alt enquiry" data-callback="true" href="https://wa.me/919816929669">Request Callback</a>')+'<a class="btn alt" href="tel:+919816929669">Call our team</a></aside></div><div class="mobile-bar"><div><span class="price">'+money(price)+'</span><div class="muted">'+esc(availability)+'</div></div>'+(!canEnquire?'<button class="btn" disabled>'+esc(full?"Fully Booked":"Booking unavailable")+'</button>':'<a class="btn enquiry" href="https://wa.me/919816929669">Send Enquiry</a>')+'</div>';
if(premiumDetail)setupPromoScrollSpy();
root.querySelectorAll(".gallery img").forEach(x=>x.addEventListener("error",()=>{if(!promoPhoto&&weeklyOriginal&&!x.dataset.originalTried&&x.src!==weeklyOriginal){x.dataset.originalTried="1";x.src=weeklyOriginal}else if(!x.dataset.fallback){x.dataset.fallback="1";root.querySelector(".promo-photo-credit")?.remove();x.src=fallback(title)}else{x.remove()}},{once:false}));
const commercialCTA=root.querySelector("#commercial-cta");
if(commercialCTA){commercialCTA.innerHTML=canEnquire?'<p><strong>Starting price: '+esc(money(price))+'</strong> · '+esc(availability)+'</p><a class="btn enquiry" href="https://wa.me/919816929669">Request Package Quote</a><a class="btn alt" href="#options">Choose travellers and departure</a>':'<p><strong>'+esc(availability)+'</strong></p><a class="btn" href="#related">Compare available departures</a>';}
const answerPrice=root.querySelector("#answer-price"),answerSeats=root.querySelector("#answer-seats"),answerDeparture=root.querySelector("#answer-departure");
if(answerPrice)answerPrice.textContent=Number(price)>0?"Current published starting price: "+money(price)+" per person; two seats at this rate would be "+money(Number(price)*2)+" before any additional charges. Confirm the final quotation.":"Request a current quotation; the package price is not published.";
if(answerSeats)answerSeats.textContent=availability+". An enquiry does not reserve a seat. Confirm live availability and written payment terms.";
if(answerDeparture)answerDeparture.textContent=fixedPromo?"Choose a 7-night / 8-day departure with Chandigarh or Delhi pickup and drop. Original advertised dates: "+dates+". Confirm the selected departure and reporting point.":[dates,duration,...arr(p.facts)].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(" · ")+". Confirm the exact meeting point.";
const quickQuote=root.querySelector("#new-year-quick-quote");
if(quickQuote){quickQuote.innerHTML=canEnquire?'<p><strong>'+esc(money(price))+' per person starting rate</strong> · '+esc(availability)+'</p><a class="btn enquiry" href="https://wa.me/919816929669">Enquire for New Year 2027</a><a class="btn alt" href="#options">Choose group size and departure</a>':'<p>'+esc(availability)+'</p><a class="btn alt" href="#related">Compare other departures</a>';}
const form=document.querySelector("#prefs");
const departureMatch=String(dates).match(/^\s*(\d{1,2})\s+([A-Z]{3})\s+(\d{4})\b/i);
const months=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const monthIndex=departureMatch?months.indexOf(departureMatch[2].toUpperCase()):-1;
const liveStart=promo&&monthIndex>=0&&Number(departureMatch[1])>=1&&Number(departureMatch[1])<=31?departureMatch[3]+"-"+String(monthIndex+1).padStart(2,"0")+"-"+departureMatch[1].padStart(2,"0"):"";
const pickupFact=promo?arr(p.facts).find(x=>/pickup/i.test(x))||"":"";
const defaultPickup=fixedPickup||(/chandigarh/i.test(pickupFact)&&!/ambala|delhi|shimla/i.test(pickupFact)?"Chandigarh":"");
if(defaultPickup&&form.elements.pickup&&!form.elements.pickup.value)form.elements.pickup.value=defaultPickup;
function update(){const f=new FormData(form),count=Math.max(1,Math.min(seats??99,Number(f.get("persons"))||1));root.querySelectorAll("a.enquiry").forEach(a=>{const msg=[a.dataset.callback?"Please arrange a callback.":"Hello, I would like to enquire about "+title,"Package: "+title,"Destination: "+destination,duration?"Duration: "+duration:"","Travellers: "+count,liveStart?"Travel date: "+liveStart:"",dates?"Dates: "+dates:"",id&&f.get("departure")?"Travel date: "+f.get("departure"):"",fixedPickup?"Scheduled pickup & drop: "+fixedPickup:"",...["pickup","vehicle","sharing"].map(k=>f.get(k)?k+": "+f.get(k):""),"Please confirm final price and availability."].filter(Boolean).join("\n");a.href="https://wa.me/919816929669?text="+encodeURIComponent(msg);a.dataset.hoePersons=String(count);if(id){a.dataset.hoePackage=title;a.dataset.hoeService="Private / custom tour";}if(promo){a.dataset.hoeService="Group tour";a.dataset.hoePickup=String(f.get("pickup")||defaultPickup||"");}})}
if(id&&form.elements.departure?.type==="date")form.elements.departure.min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
form.addEventListener("input",update);form.addEventListener("change",update);update();

if(promo){
  // Lock the existing booking control to the viewport, not the scrolling content.
  const fixedBar=root.querySelector(":scope > .mobile-bar");
  if(fixedBar){
    const doc=document.documentElement;doc.classList.add("hoe-promo-fixed-bottom");
    if(!document.getElementById("hoe-promo-fixed-bottom-v1")){const fixedStyle=document.createElement("style");fixedStyle.id="hoe-promo-fixed-bottom-v1";fixedStyle.textContent="@layer hoeTourSand{\n@media(max-width:760px){\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom,html.hoe-tour-sand.hoe-promo-fixed-bottom body,html.hoe-tour-sand.hoe-promo-fixed-bottom body>main,html.hoe-tour-sand.hoe-promo-fixed-bottom body #tour{transform:none!important;translate:none!important;filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body #tour>.mobile-bar{position:fixed!important;inset:auto 0 0 0!important;bottom:0!important;left:0!important;right:0!important;top:auto!important;display:flex!important;z-index:1650!important;width:100%!important;max-width:none!important;box-sizing:border-box!important;margin:0!important;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px))!important;transform:none!important;translate:none!important;transition:none!important;animation:none!important;background:#14283e!important;align-items:center!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body{padding-bottom:calc(var(--hoe-promo-bar-height,122px) + 12px)!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body>main{padding-bottom:16px!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom,html.hoe-tour-sand.hoe-promo-fixed-bottom body{scroll-padding-bottom:calc(var(--hoe-promo-bar-height,122px) + 12px)!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom.hoe-contact-ready body>#hoe-whatsapp-contact-v1{inset:auto max(12px,env(safe-area-inset-right,0px)) calc(var(--hoe-promo-bar-height,122px) + 10px) auto!important}\nhtml.hoe-tour-sand.hoe-promo-fixed-bottom body:has(dialog[open]) #tour>.mobile-bar{visibility:hidden!important;pointer-events:none!important}\n}\n}";document.head.append(fixedStyle);}
    const measure=()=>{const height=Math.ceil(fixedBar.getBoundingClientRect().height);if(height>0)doc.style.setProperty("--hoe-promo-bar-height",height+"px");};
    if("ResizeObserver"in window){const observer=new ResizeObserver(measure);observer.observe(fixedBar);}
    requestAnimationFrame(measure);window.addEventListener("resize",measure,{passive:true});
  }
  // The promotional checkout replaces enquiry labels; keep only the primary sidebar CTA.
  root.querySelectorAll("aside a.enquiry[data-callback]").forEach(a=>a.remove());
  const highlights=root.querySelector("#highlights");if(highlights)highlights.classList.add("hoe-compact-highlights");
  const style=document.createElement("style");
  style.textContent="#options .hoe-book-options{display:grid;gap:18px;background:#fff;color:#111;border:1px solid #ded9e6;border-radius:12px;padding:16px;margin:12px 0}#options .hoe-book-options h3{font-size:1.05rem;color:#111;margin:0 0 10px}#options .hoe-sharing-grid,#options .hoe-date-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#options .hoe-sharing-grid label,#options .hoe-date-tile{display:flex;flex-direction:column;justify-content:center;gap:4px;position:relative;box-sizing:border-box;min-height:68px;border:1px solid #ded9e6;border-radius:10px;padding:10px;background:#fff;color:#111;text-align:left;font:inherit;overflow-wrap:anywhere;cursor:pointer}#options .hoe-sharing-grid input{position:absolute;opacity:0;width:1px;height:1px}#options .hoe-sharing-grid label:has(input:checked){background:#5b21b6;color:#fff;border-color:#5b21b6}#options .hoe-sharing-grid label:has(input:focus-visible),#options .hoe-date-tile:focus-visible{outline:3px solid #a78bfa;outline-offset:2px}#options .hoe-date-tile[aria-pressed=true]{border:2px solid #5b21b6;color:#5b21b6}#options .hoe-date-tile:disabled{background:#f3f1f5;color:#6c6671;cursor:not-allowed}#options .hoe-date-tile small{font-size:.78rem;color:#514b57}#options .hoe-date-tile strong{font-size:.95rem;line-height:1.3}#options .hoe-book-options p{margin:0;color:#48434e;font-size:.85rem}#options .hoe-book-options input[type=number]{color:#111;background:#fff;border:1px solid #ded9e6}#options .hoe-more-dates{border:0;background:none;color:#5b21b6;font:inherit;font-weight:700;text-align:left;padding:8px 0;cursor:pointer}#options .hoe-book-options [hidden]{display:none!important}#options .hoe-book-options .btn{background:#5b21b6;color:#fff;text-align:center}#options .hoe-book-options .btn[aria-disabled=true]{opacity:.5;pointer-events:none} @media(max-width:360px){#options .hoe-book-options{padding:10px}#options .hoe-date-tile{padding:8px}#options .hoe-date-tile strong{font-size:.84rem}}";
  style.textContent+="html body #tour #options .hoe-book-options{background:#000;color:#fff;border:1px solid #7c3aed;color-scheme:dark}html body #tour #options .hoe-book-options h3,html body #tour #options .hoe-book-options>label{color:#fff!important}html body #tour #options .hoe-book-options .hoe-sharing-grid label{background:#100c17;color:#fff!important;border:2px solid #8b5cf6;font-weight:700}html body #tour #options .hoe-book-options .hoe-sharing-grid label small{color:#fff!important;font-weight:500}html body #tour #options .hoe-book-options .hoe-sharing-grid label:has(input:checked){background:#5b21b6!important;color:#fff!important;border:2px solid #c4a5ff;box-shadow:0 0 0 1px #c4a5ff}html body #tour #options .hoe-book-options .hoe-date-tile{background:#fff;color:#111!important;border:2px solid #c7b5e4}html body #tour #options .hoe-book-options .hoe-date-tile strong{color:#111!important;font-weight:750}html body #tour #options .hoe-book-options .hoe-date-tile small{color:#333!important}html body #tour #options .hoe-book-options .hoe-date-tile[aria-pressed=true]{background:#5b21b6!important;border-color:#c4a5ff;color:#fff!important}html body #tour #options .hoe-book-options .hoe-date-tile[aria-pressed=true] strong,html body #tour #options .hoe-book-options .hoe-date-tile[aria-pressed=true] small{color:#fff!important}html body #tour #options .hoe-book-options .hoe-date-tile:disabled{background:#e8e6ec;color:#4c4655!important;opacity:1}html body #tour #options .hoe-book-options .hoe-date-tile:disabled strong,html body #tour #options .hoe-book-options .hoe-date-tile:disabled small{color:#4c4655!important}html body #tour #options .hoe-book-options p{color:#fff!important}html body #tour #options .hoe-book-options #hoe-sharing-total{color:#c4a5ff!important;font-weight:800;font-size:1rem}html body #tour #options .hoe-book-options .hoe-more-dates{color:#c4a5ff!important}";
  style.textContent+="html body #tour .hoe-booking-offer{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;color:#fff;font-size:12px;line-height:1.4;margin:4px 0}html body #tour .hoe-booking-offer s{color:#e4d9f7;font-weight:500}html body #tour .hoe-booking-offer b{color:#d7baff;font-weight:800}html body #tour .hoe-booking-offer .hoe-per-person{color:#fff}html body #tour .hoe-booking-context{color:#e6dff2;font-size:12px;line-height:1.4;margin:4px 0;overflow-wrap:anywhere}html body #tour .hoe-booking-save{display:inline-flex;background:#2a1549;color:#e3ccff;border:1px solid #8b5cf6;border-radius:5px;padding:2px 6px;font-size:11px;font-weight:800}html body #tour #options .hoe-book-summary{display:grid;gap:8px;border:1px solid #8b5cf6;background:#170d29;padding:14px;border-radius:10px}html body #tour #options .hoe-book-summary .hoe-booking-context{color:#fff!important}html body #tour #options .hoe-book-summary h3{margin:0 0 3px}html body #tour #options .hoe-book-summary strong{color:#fff!important}html body #tour #options .hoe-summary-row{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:13px;color:#fff}html body #tour #options .hoe-summary-row s{color:#e4d9f7}html body #tour .hoe-checkout-action{display:flex;align-items:center;justify-content:center;min-height:48px;text-align:center;font-weight:800}html body #tour .mobile-bar .hoe-checkout-action{flex:0 0 auto;max-width:47%;white-space:normal;line-height:1.25;padding:12px 14px}html body #tour .mobile-bar .price{font-size:clamp(20px,5.4vw,28px);line-height:1.1}html body #tour .mobile-bar{gap:10px;align-items:center}html body #tour .mobile-bar>div{min-width:0;flex:1}html body #tour .mobile-bar .hoe-booking-context{font-size:11px}html body #tour .mobile-bar .muted{font-size:12px}html body #tour .hoe-checkout-action[aria-disabled=true]{opacity:.5;pointer-events:none}";
  style.textContent+="#tour .hoe-stay-route{margin:14px 0 10px;padding:12px;border:1px solid #6941a8;border-radius:10px;background:#100b19;color:#fff}#tour .hoe-stay-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px;font-size:13px;font-weight:800;color:#fff}#tour .hoe-stay-head span{color:#d2b8ff;font-size:11px;white-space:nowrap}#tour .hoe-stay-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px 11px;list-style:none;padding:0;margin:0}#tour .hoe-stay-grid li{position:relative;display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;padding:8px 6px;margin:0;border:1px solid #8b5cf6;border-radius:7px;background:#1c1030;color:#fff;font-size:12px;line-height:1.2}#tour .hoe-stay-grid li:not(:nth-child(3n)):not(:last-child)::after{content:\"›\";position:absolute;right:-9px;color:#c4a5ff;font-weight:800;font-size:15px}#tour .hoe-stay-name{font-weight:750;overflow-wrap:anywhere;color:#fff!important}#tour .hoe-stay-nights{flex:none;background:#5b21b6;color:#fff;border-radius:4px;padding:3px 4px;font-size:10px;font-weight:800;white-space:nowrap}#tour .hoe-stay-link{display:inline-block;margin-top:10px;color:#c4a5ff;font-size:12px;font-weight:750;text-decoration:underline}#tour #highlights.hoe-compact-highlights{padding:14px}#tour #highlights.hoe-compact-highlights h2{margin:0 0 10px;font-size:clamp(19px,4.8vw,25px);line-height:1.25}#tour #highlights.hoe-compact-highlights>p{font-size:14px;line-height:1.5;margin:8px 0} @media(min-width:1050px){#tour .hoe-stay-grid{grid-template-columns:repeat(6,minmax(0,1fr))}#tour .hoe-stay-grid li:nth-child(3n):not(:last-child)::after{content:\"›\";position:absolute;right:-9px;color:#c4a5ff;font-weight:800;font-size:15px}} @media(max-width:360px){#tour .hoe-stay-route{padding:9px}#tour .hoe-stay-grid{gap:6px 9px}#tour .hoe-stay-grid li{padding:7px 4px;font-size:11px}#tour .hoe-stay-nights{font-size:9px;padding:2px 3px}}";
  document.head.append(style);
  form.innerHTML='<div class="hoe-book-options"><div><h3>Pickup &amp; Drop Station *</h3><div class="hoe-sharing-grid hoe-station-grid"><label><input type="radio" name="station" value="Chandigarh" checked>Chandigarh <small>Pickup &amp; drop</small></label><label><input type="radio" name="station" value="Delhi">Delhi <small>Pickup &amp; drop · +₹2,000/person</small></label></div></div><div><h3>Room Sharing</h3><div class="hoe-sharing-grid"><label><input type="radio" name="sharing" value="Triple" checked>Triple <small data-sharing-rate="Triple">₹17,000 / person</small></label><label><input type="radio" name="sharing" value="Double">Double <small data-sharing-rate="Double">₹18,000 / person</small></label></div></div><div id="trip-dates"><h3>Trip Dates *</h3><div class="hoe-date-grid" id="hoe-published-dates" aria-live="polite"></div><button class="hoe-more-dates" type="button" id="hoe-more-dates" hidden>Show more dates</button><p id="hoe-date-note">Checking upcoming group departures…</p></div><div><label for="hoeTripPersons">Number of travellers</label><div class="hoe-person-stepper"><button type="button" data-person-step="-1" aria-label="Remove one traveller">−</button><input id="hoeTripPersons" type="number" name="persons" min="1" max="100" step="1" inputmode="numeric" value="1" required><button type="button" data-person-step="1" aria-label="Add one traveller">+</button></div><p id="hoe-person-note" aria-live="polite"></p></div><div class="hoe-book-summary"><h3>Booking Summary</h3><p class="hoe-booking-context" id="hoe-summary-context"></p><div class="hoe-summary-row"><span>Regular price / person</span><s id="hoe-regular-price"></s></div><div class="hoe-summary-row"><span>Offer price / person</span><strong id="hoe-offer-price"></strong></div><p id="hoe-sharing-total" aria-live="polite"></p><p id="hoe-total-savings"></p><a class="btn enquiry hoe-selected-enquiry hoe-checkout-action" aria-disabled="true" tabindex="-1">Review &amp; Book</a><p>Request booking confirmation. No online payment is collected.</p></div></div>';
  const grid=form.querySelector("#hoe-published-dates"),more=form.querySelector("#hoe-more-dates"),note=form.querySelector("#hoe-date-note"),total=form.querySelector("#hoe-sharing-total");
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const dateText=v=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(v+"T00:00:00Z"));
  const dayGap=(a,b)=>Math.round((Date.parse(b+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/86400000);
  const validBase=v=>v!=null&&v!==""&&Number.isFinite(Number(v))&&Number(v)>0;
  const original={basePrice:validBase(price)?Number(price):null,id:promo,start:liveStart||document.querySelector('meta[name="hoe-promo-start"]')?.content||"",label:dates,seats:canEnquire?seats:0,known:knownSeats,original:true,closed:!canEnquire&&!full};
  let items=[original],selected=null,expanded=false;
  const destinations=()=>root.querySelectorAll("a.enquiry");
  for(const priceEl of root.querySelectorAll("aside .price,.mobile-bar .price")){const offer=document.createElement("div");offer.className="hoe-booking-offer";const context=document.createElement("div");context.className="hoe-booking-context";priceEl.after(offer,context);}
  const bookingActions=()=>root.querySelectorAll("a.enquiry");
  const availableItems=()=>items.filter(item=>item.start>=today&&item.known&&!item.closed&&item.seats>0&&validBase(item.basePrice));
  const minimumBase=()=>{const rates=availableItems().map(item=>item.basePrice);return rates.length?Math.min(...rates):original.basePrice;};
  const bookingRate=(station,sharing,item=selected)=>{const base=item?item.basePrice:minimumBase();return validBase(base)?Number(base)+(station==="Delhi"?2000:0)+(sharing==="Double"?1000:0):0;};
  function syncTripSchema(){
    if(!fixedPromo)return;
    try{
      const script=document.querySelector('script[type="application/ld+json"]');
      const graph=JSON.parse(script.textContent),trip=graph["@graph"]?.find(n=>n["@type"]==="TouristTrip");
      if(!trip)return;
      const url=trip.url,agency=location.origin+"/#travelagency";
      trip.provider={"@id":agency};
      trip.image=images.map(v=>new URL(v,location.origin).href);
      const stops=days.map(d=>str(d.overnight_location).trim().replace(/\s*\(\d+(?:st|nd|rd|th)?\s+nights?\)\s*$/i,"")).filter(v=>v&&!/^(?:no overnight(?: stay)?|none|n\/a|not applicable|day trip)$/i.test(v));
      if(stops.length)trip.itinerary={"@type":"ItemList",name:"Published overnight stops",numberOfItems:stops.length,itemListElement:stops.map((name,i)=>({"@type":"ListItem",position:i+1,item:{"@type":"Place",name}}))};
      delete trip.offers;
      const stations=["Chandigarh","Delhi"];
      trip.tripOrigin=stations.map(name=>({"@type":"Place",name}));
      const bookable=availableItems().length>0;
      // The parent tour represents multiple departures; a full original batch must not mark the whole tour sold out.
      if(bookable)trip.offers=stations.flatMap(station=>["Triple","Double"].map(sharing=>({"@type":"Offer","@id":url+"#offer-"+station.toLowerCase()+"-"+sharing.toLowerCase(),name:station+" pickup and drop – "+sharing+" sharing",price:bookingRate(station,sharing,null),priceCurrency:"INR",...(bookable?{availability:"https://schema.org/InStock"}:{}),url:url+"#trip-dates",seller:{"@id":agency},description:"Per person; choose an available departure and confirm final booking."})));
      script.textContent=JSON.stringify(graph);
    }catch(error){/* Preserve static schema. */}
  }

  const summary=document.createElement("div");
  summary.className="hoe-selected-trip-summary";
  summary.setAttribute("aria-label","Selected trip details");
  const tabs=root.querySelector(".tabs");
  const heroFacts=root.querySelector(".facts"),heroHeading=root.querySelector("h1");
  const chooseDates=document.createElement("a");chooseDates.className="btn hoe-hero-choose-dates";chooseDates.href="#trip-dates";chooseDates.textContent="Choose Dates";heroFacts?.after(chooseDates);
  if(tabs){
    const sticky=document.createElement("div");sticky.className="hoe-selected-trip-sticky";
    tabs.before(sticky);sticky.append(summary,tabs);
  }
  const summaryStyle=document.createElement("style");
  summaryStyle.textContent="#tour .hoe-selected-trip-sticky{position:sticky;top:var(--header-height,0px);z-index:8;background:#000;color:#fff;border-bottom:1px solid #8b5cf6}#tour .hoe-selected-trip-sticky .tabs{position:static!important;top:auto!important;margin:0!important;z-index:auto!important}#tour .hoe-selected-trip-summary{display:flex;flex-wrap:wrap;gap:4px 9px;padding:7px 9px;background:#170d29;border-bottom:1px solid #563883;font:700 11px/1.35 Inter,Arial,sans-serif;color:#fff}#tour .hoe-selected-trip-summary strong{color:#d7baff!important}#tour .hoe-selected-trip-summary span{color:#fff!important}#tour .hoe-selected-trip-summary:empty{display:none}#tour .content>section[id]{scroll-margin-top:calc(var(--header-height,0px) + 115px)}";
  summaryStyle.textContent+="#tour h1.hoe-promo-compact-title{margin:12px 0 8px!important;font-size:clamp(23px,6vw,34px)!important;line-height:1.18!important;overflow-wrap:anywhere}#tour .facts.hoe-promo-compact-facts{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px!important;margin:8px 0 12px!important}#tour .facts.hoe-promo-compact-facts>span{display:flex!important;align-items:center!important;justify-content:center!important;min-height:0!important;padding:6px 7px!important;font-size:12px!important;line-height:1.3!important;border-radius:6px!important;white-space:normal!important;overflow-wrap:anywhere!important;text-align:center!important;background:#170d29!important;color:#fff!important;border-color:#7545c6!important}#tour .facts.hoe-promo-compact-facts>[data-trip-fact=dates]{grid-column:1/-1!important}#tour .facts.hoe-promo-compact-facts>[data-trip-fact=price]{font-weight:850!important;color:#e2cfff!important}#tour .facts.hoe-promo-compact-facts>[data-trip-fact=seats]{background:#5b21b6!important;color:#fff!important}#tour #options .hoe-book-summary{gap:6px!important;padding:11px!important}#tour #options .hoe-book-summary p{margin:0!important}#tour .hoe-selected-trip-summary{font-size:11px!important;padding:5px 7px!important;gap:3px 7px!important}";
  summaryStyle.textContent+="#tour #options .hoe-person-stepper{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px;align-items:center;margin:6px 0}#tour #options .hoe-person-stepper input{margin:0!important;min-width:0;width:100%;text-align:center;font-weight:800!important}#tour #options .hoe-person-stepper button{min-height:46px;background:#5b21b6;color:#fff;border:1px solid #a78bfa;border-radius:7px;font-size:23px;font-weight:700;cursor:pointer}#tour #options .hoe-person-stepper button:disabled{opacity:.4;cursor:default}";
  summaryStyle.textContent+="#tour .facts.hoe-promo-compact-facts>[data-trip-fact=pickup]{grid-column:1/-1!important}#tour .hoe-hero-choose-dates{display:flex;align-items:center;justify-content:center;min-height:44px;margin:0 0 14px;background:#5b21b6;color:#fff!important;font-weight:800;border-radius:8px;text-decoration:none}#tour #trip-dates{scroll-margin-top:calc(var(--header-height,88px) + 115px)}";
  document.head.append(summaryStyle);
  const dateBlock=form.querySelector("#trip-dates");form.querySelector(".hoe-book-options")?.prepend(dateBlock);
  root.addEventListener("click",event=>{const link=event.target.closest?.("a[href=\"#trip-dates\"]");if(!link||!dateBlock)return;event.preventDefault();history.replaceState(null,"","#trip-dates");dateBlock.scrollIntoView({block:"start",behavior:"smooth"});});
  // Date arithmetic is UTC based to avoid local timezone and month/year rollover errors.
  const isoDay=(start,index)=>{
    if(!/^\d{4}-\d{2}-\d{2}$/.test(start||""))return "";
    const d=new Date(start+"T00:00:00Z");
    if(!Number.isFinite(d.getTime()))return "";
    d.setUTCDate(d.getUTCDate()+index);
    return d.toISOString().slice(0,10);
  };
  const selectedDateLabel=start=>start?dateText(start)+" – "+dateText(isoDay(start,7)):"Choose a departure";
  const datePrefix=/^\s*\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:\s+\d{4})?\s*[·:—–-]\s*/i;
  const itinerary=root.querySelector("#itinerary");
  const rows=[...itinerary?.querySelectorAll("details")||[]];
  // Preserve the published mountain route; selected joining point is explicit on travel days.
  const travelDayNotes=new Map();
  rows.forEach((row,index)=>{
    if(index!==0&&index!==rows.length-1)return;
    const note=document.createElement("p");note.className="hoe-selected-travel-day";
    row.querySelector("summary")?.after(note);travelDayNotes.set(index,note);
  });

  rows.forEach((row,index)=>{
    const heading=row.querySelector("summary .day");
    if(heading){const time=document.createElement("time");time.className="hoe-itinerary-date";time.hidden=true;heading.after(time);}
    const description=row.querySelector("p:not(.overnight):not(.hoe-selected-travel-day)");
    if(description)description.textContent=description.textContent.replace(datePrefix,"");
  });
  const itineraryStyle=document.createElement("style");
  itineraryStyle.textContent="#tour #itinerary .hoe-itinerary-date{display:inline-block;margin:3px 8px 3px 0;color:#d7baff!important;font-size:12px;font-weight:750}#tour #itinerary .hoe-itinerary-date[hidden]{display:none!important}";
  document.head.append(itineraryStyle);
  function updateItinerary(station,sharing,rate,count){
    const start=selected?.start||"";
    rows.forEach((row,index)=>{const time=row.querySelector(".hoe-itinerary-date"),date=isoDay(start,index);if(time){time.textContent=date?dateText(date):"";time.hidden=!date;if(date)time.dateTime=date;else time.removeAttribute("datetime");}const note=travelDayNotes.get(index);if(note)note.textContent=(index===0?"Selected pickup: ":"Selected drop: ")+station+". Exact meeting point and transfer timing will be confirmed with your quotation.";});
    const trip=root.querySelector("#trip");if(trip){
      const fields={"Departure:":start?selectedDateLabel(start):"Choose a departure","Starting price:":money(rate)+" per person","Availability:":selected?selected.seats+" seats left":"Select an available departure"};
      for(const p of trip.querySelectorAll(":scope > p")){const strong=p.querySelector("strong");if(strong&&Object.hasOwn(fields,strong.textContent)){p.replaceChildren(strong,document.createTextNode(" "+fields[strong.textContent]));}}
    }
  }
  // The review dialog and this page share one selection. No new inventory is created.
  window.HOESelectedTrip={
    get:()=>({id:selected?.id||"",station:form.elements.station.value,sharing:form.elements.sharing.value,persons:Number(form.elements.persons.value)||1,eligibleIds:items.map(x=>x.id)}),
    set:next=>{
      const match=items.find(x=>x.id===next.id&&x.known&&!x.closed&&x.seats>0);
      if(!match||!Number.isInteger(Number(next.persons))||Number(next.persons)<1||Number(next.persons)>Math.min(100,match.seats))return false;
      selected=match;
      form.elements.station.value=next.station==="Delhi"?"Delhi":"Chandigarh";
      form.elements.sharing.value=next.sharing==="Double"?"Double":"Triple";
      form.elements.persons.value=String(next.persons||1);
      if(items.indexOf(match)>=5)expanded=true;
      render();return true;
    }
  };
  const showSelection=(station,sharing,rate,count,status)=>{
    const label=selected?.start?selectedDateLabel(selected.start):"Choose a departure";
    updateItinerary(station,sharing,rate,count);
    const heroStation="Chandigarh / Delhi Pickup & Drop";
    const factsData=[["price","From "+money(bookingRate("Chandigarh","Triple",null))+" / person"],["duration","7 Nights / 8 Days"],["pickup",heroStation]];
    if(heroFacts){
      heroFacts.classList.add("hoe-promo-compact-facts");
      heroFacts.replaceChildren(...factsData.map(([key,value])=>{const span=document.createElement("span");span.dataset.tripFact=key;span.textContent=value;if(key==="seats")span.className="availability";return span;}));
    }
    if(heroHeading&&fixedPromo){heroHeading.classList.add("hoe-promo-compact-title");heroHeading.textContent=[p.title_line1,p.title_emphasis,p.title_line2].filter(Boolean).join(" ").trim()||keyword;}
    summary.replaceChildren(...(selected?[label,station+" · "+sharing+" sharing","7N / 8D",money(rate)+" / person",(count>0?money(rate*count)+" total":"Enter travellers")]:[]).map((v,i)=>{const el=document.createElement(i===0?"strong":"span");el.textContent=v;return el;}));
  };

  function sync(){
    const sharing=form.elements.sharing.value==="Double"?"Double":"Triple",station=form.elements.station.value==="Delhi"?"Delhi":"Chandigarh",base=bookingRate(station,"Triple"),rate=bookingRate(station,sharing),count=Number(form.elements.persons.value),countValid=Number.isInteger(count)&&count>=1&&count<=100,valid=!!selected&&selected.known&&!selected.closed&&selected.seats>=count&&countValid&&validBase(selected.basePrice);
    form.elements.persons.max="100";
    form.querySelectorAll("[data-person-step]").forEach(b=>{b.disabled=b.dataset.personStep==="-1"?count<=1:count>=100;});
    form.querySelector("#hoe-person-note").textContent=!countValid?"Enter 1–100 travellers.":selected&&count>selected.seats?"Only "+selected.seats+" seats available. Select another date or reduce travellers.":"";
    form.querySelector("[data-sharing-rate=Triple]").textContent=money(base)+" / person";
    form.querySelector("[data-sharing-rate=Double]").textContent=money(base+1000)+" / person";
    const regular=rate+3000,context=station+" · "+sharing+" sharing",saving=3000*count;
    total.textContent=countValid?"Trip total: "+money(rate*count)+" · "+count+" × "+money(rate):"Enter a valid traveller count to calculate the total.";
    form.querySelector("#hoe-summary-context").textContent=context+" · "+(selected?.start?selectedDateLabel(selected.start):"Choose a departure");
    form.querySelector("#hoe-regular-price").textContent=money(regular);
    form.querySelector("#hoe-offer-price").textContent=money(rate);
    form.querySelector("#hoe-total-savings").textContent=countValid?"You save "+money(saving)+" total":"";
    root.querySelectorAll("aside .hoe-booking-offer,.mobile-bar .hoe-booking-offer").forEach(el=>{el.innerHTML='<span class="hoe-per-person">/ person</span> <s>'+money(regular)+'</s> <span class="hoe-booking-save">Save '+money(3000)+'</span>'});
    root.querySelectorAll("aside .hoe-booking-context,.mobile-bar .hoe-booking-context").forEach(el=>el.textContent=context+" · "+(selected?.label||"Choose a departure"));
    bookingActions().forEach(a=>{a.classList.add("hoe-checkout-action");a.textContent=valid?"Review & Book":"Choose Dates";});
    const status=!selected?"Choose your trip dates":!countValid?"Enter traveller count":!valid?"Choose a date with enough seats":"Departure selected · "+selected.seats+" seats available";
    showSelection(station,sharing,rate,countValid?count:0,status);
    root.querySelectorAll("aside .price,.mobile-bar .price").forEach(el=>el.textContent=money(rate));
    const asideStatus=root.querySelector("aside .availability"),mobileStatus=root.querySelector(".mobile-bar .muted");if(asideStatus)asideStatus.textContent=status;if(mobileStatus)mobileStatus.textContent=status;
    destinations().forEach(a=>{if(!valid){a.removeAttribute("href");a.setAttribute("aria-disabled","true");a.tabIndex=-1;return}a.removeAttribute("aria-disabled");a.removeAttribute("tabindex");const msg=["Hello, I would like to enquire about "+(selected.original?title:"Spiti Valley Group Tour – 7N/8D"),"Departure ID: "+selected.id,"Travel date: "+selected.start,"Dates: "+selectedDateLabel(selected.start),"Duration: 7 Nights / 8 Days","Room sharing: "+sharing,"Price per person: INR "+rate,"Travellers: "+count,"Indicative total: INR "+rate*count,"Pickup & drop: "+station,"Please confirm availability and final quotation."].join("\n");a.href="https://wa.me/919816929669?text="+encodeURIComponent(msg);a.dataset.hoePersons=String(count);a.dataset.hoeService="Group tour";a.dataset.hoePickup=station;});
    if(!valid)bookingActions().forEach(a=>{a.href="#trip-dates";a.removeAttribute("aria-disabled");a.removeAttribute("tabindex");});
    grid.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.departure===selected?.id)));
  }
  function render(){
    grid.replaceChildren();
    for(const [i,item] of items.entries()){const b=document.createElement("button");b.type="button";b.className="hoe-date-tile";b.dataset.departure=item.id;b.hidden=!expanded&&i>=5&&selected?.id!==item.id;b.disabled=!item.known||item.closed||item.seats<=0||!validBase(item.basePrice);b.setAttribute("aria-pressed",String(selected?.id===item.id));const label=document.createElement("strong");label.textContent=item.label;const sub=document.createElement("small");sub.textContent=!validBase(item.basePrice)?"Price on request":!item.known?"Availability unconfirmed":item.closed?"Departure closed":item.seats===0?"Fully booked":item.seats+" seats left";b.append(label,sub);b.addEventListener("click",()=>{if(b.disabled)return;selected=item;sync();window.HOEAnalytics?.track?.("promo_departure_select",{page_path:location.pathname,departure_month:item.start.slice(0,7),departure_type:item.original?"original":"recurring"});});grid.append(b);}
    more.hidden=items.length<=5;more.textContent=expanded?"Show less":"Show more dates";more.setAttribute("aria-expanded",String(expanded));sync();syncTripSchema();
  }
  more.addEventListener("click",()=>{expanded=!expanded;render()});
  // Replace disabled original CTAs with a selector-driven CTA; the original remains unavailable.
  for(const box of root.querySelectorAll("aside,.mobile-bar")){if(!box.querySelector("a.enquiry")){const b=box.querySelector("button.btn[disabled]");if(b){const a=document.createElement("a");a.className="btn enquiry";a.textContent="Send Enquiry";b.replaceWith(a)}}}
  form.addEventListener("input",sync);form.addEventListener("change",sync);form.querySelectorAll("[data-person-step]").forEach(b=>b.addEventListener("click",()=>{const input=form.elements.persons,current=Number(input.value);input.value=String(Math.max(1,Math.min(100,(Number.isInteger(current)&&current>=1?current:1)+Number(b.dataset.personStep))));sync();}));
  render();
  const recurring=await db.from("group_departures").select("id,title,start_date,end_date,max_travellers,joined_count,status,price_per_person").eq("title","Spiti Valley Group Tour – 7N/8D").in("status",["published","full"]).gte("start_date",today).order("start_date");
  if(!recurring.error&&Array.isArray(recurring.data)){
    items.push(...recurring.data.filter(r=>r.id!==original.id&&dayGap(r.start_date,r.end_date)===7&&r.start_date!==original.start).map(r=>{const known=Number(r.max_travellers)>0&&r.joined_count!=null&&Number.isFinite(Number(r.joined_count));return {basePrice:validBase(r.price_per_person)?Number(r.price_per_person):null,id:r.id,start:r.start_date,label:dateText(r.start_date)+" – "+dateText(r.end_date),seats:known&&r.status==="published"?Math.max(0,r.max_travellers-r.joined_count):0,known,original:false}}));
    items.sort((a,b)=>a.start.localeCompare(b.start));
    const requested=q.get("departure");
    if(fixedPromo&&requested){const match=items.find(item=>item.start===requested&&item.known&&!item.closed&&item.seats>0&&validBase(item.basePrice));if(match){selected=match;expanded=true;}}
    // Keep a sold-out original card visible until the guest explicitly chooses another departure.
    note.textContent="Future dates are shared group departures with 7 nights / 8 days and one rest day between batches. Choose Chandigarh or Delhi pickup and drop. Seasonal itinerary and exact reporting point are confirmed separately. Enquiry does not reserve seats.";
    const calendar=root.querySelector("#departure-calendar"),list=calendar?.querySelector("[data-departure-calendar-list]");
    if(list){
      const visible=items.filter(item=>/^\d{4}-\d{2}-\d{2}$/.test(item.start)&&item.start>=today);
      const grouped=new Map();
      for(const item of visible){const month=new Intl.DateTimeFormat("en-IN",{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(item.start+"T00:00:00Z"));if(!grouped.has(month))grouped.set(month,[]);grouped.get(month).push(item);}
      const fragment=document.createDocumentFragment();
      for(const [month,entries] of grouped){const h=document.createElement("h3");h.textContent=month+" Spiti Valley group tour departures";fragment.append(h);const ul=document.createElement("ul");ul.className="tour-info-list";for(const item of entries){const li=document.createElement("li");const a=document.createElement("a");a.href="?departure="+encodeURIComponent(item.start)+"#trip-dates";a.textContent=item.label+" · 7N/8D · "+(validBase(item.basePrice)?"from "+money(item.basePrice)+" per person":"price on request");li.append(a,document.createTextNode(item.closed?" — departure closed":!validBase(item.basePrice)?" — price unconfirmed":!item.known?" — check availability":item.seats>0?" — "+item.seats+" seats available":" — fully booked; choose another date"));ul.append(li);}fragment.append(ul);}
      list.replaceChildren(fragment);
      const status=calendar.querySelector("[data-calendar-status]");if(status)status.textContent="Dates updated from the current booking calendar. Confirm seats, room sharing and final price for your selected departure.";
      try{const script=document.querySelector('script[type="application/ld+json"]');const graph=JSON.parse(script.textContent);const node=graph["@graph"]?.find(n=>n["@id"]===location.origin+location.pathname+"#departure-calendar");if(node){node.numberOfItems=visible.length;node.itemListElement=visible.map((item,index)=>({"@type":"ListItem",position:index+1,name:"Spiti Valley group tour "+item.label,url:location.origin+location.pathname+"?departure="+encodeURIComponent(item.start)+"#trip-dates"}));script.textContent=JSON.stringify(graph);}}catch(_){}
    }
  }else note.textContent="Future departure availability could not be checked. Please retry or call our team.";
  render();
  if(location.hash==="#options"||location.hash==="#trip-dates")requestAnimationFrame(()=>root.querySelector(location.hash)?.scrollIntoView({block:"start",behavior:"auto"}));
}

const lead=document.createElement("script");lead.src=fixedPromo?"/website-lead-form.js?v=all-promo-enquiry-20261201-v6":id?"/website-lead-form.js?v=package-parity-20261201-v6":"/website-lead-form.js?v=promo-funnel-20261201";document.body.append(lead);
}catch(e){console.error("Tour detail",e);fail()}
})();
})();