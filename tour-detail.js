(()=>{"use strict";
const root=document.querySelector("#tour"),q=new URLSearchParams(location.search),fixedPromo=document.querySelector('meta[name="hoe-promo-id"]')?.content,promo=fixedPromo||q.get("promo"),fixedPackage=document.querySelector('meta[name="hoe-package-id"]')?.content,id=fixedPromo?null:(fixedPackage||q.get("package")),itinerary=fixedPromo||fixedPackage?null:q.get("itinerary");
const premiumDetail=!!(fixedPromo||id);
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
const fixedSeoHTML=(fixedPromo||fixedPackage)?["hoe-departure-intent-answer","hoe-origin-route-services","hoe-spiti-package-comparison"].map(id=>root.querySelector("#"+id)?.outerHTML||"").join(""):"";
const seasonalTitle=(fixedPromo||fixedPackage)?root.querySelector("h1")?.textContent:"";
const promoSections=fixedPromo?Object.fromEntries(["inclusions","exclusions","faq","policies"].map(id=>[id,root.querySelector("#"+id)?.outerHTML||""])):fixedPackage?Object.fromEntries(["faq","policies"].map(id=>[id,root.querySelector("#"+id)?.outerHTML||""])):{};
const fixedPickup=fixedPromo?({"e24fe087-b29a-461a-868a-852c2651ed67":"Ambala","1d2b887f-e4dd-4216-a38f-e858e5a07201":"Chandigarh","77a1d9fc-b6a7-4cb9-a34d-566bfd710264":"Chandigarh"}[fixedPromo]||"Chandigarh"):"";
const listText=(v,missing)=>{if(!v)return plain("",missing);const lines=Array.isArray(v)?v:String(v).split(/\r?\n/);return '<ul class="tour-info-list">'+lines.filter(x=>String(x).trim()).map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'};

function setupPromoScrollSpy(){
  if(!premiumDetail||!root)return;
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
  const entries=links.map(link=>({link,section:document.getElementById(link.hash.slice(1))})).filter(x=>x.section&&root.contains(x.section));
  if(!entries.length)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const header=document.querySelector("body > header");
  let active=null,frame=0;
  const offset=()=>Math.max(0,header?.getBoundingClientRect().bottom||0)+tabs.getBoundingClientRect().height+12;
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
  if(typeof ResizeObserver!=="undefined"){const observer=new ResizeObserver(schedule);observer.observe(content);observer.observe(tabs)}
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
const facts=fixedPromo?[duration||"7 Nights / 8 Days",str(dates),fixedPickup?fixedPickup+" Pickup & Drop":"", "Himachal Pradesh, India"].filter(Boolean):id?[duration,dates||"Travel dates on request","Pickup & Drop on request","Himachal Pradesh, India"].filter(Boolean):[duration,destination,dates,...arr(promo?p.facts:[])].filter(Boolean);
const keyword=profile?.keyword||title;
const heading=suffix=>esc(suffix);
const routeName=keyword.replace(/ (?:Tour Package|Group Tour)$/,"");
const durationText=duration|| (days.length?days.length+" days":"");
const summary=[keyword,durationText,dates?str(dates):"",price?money(price)+" per person":"", "Day-wise itinerary, sightseeing, stays and enquiry information."].filter(Boolean).join(" · ");
if(!fixedPromo&&!fixedPackage)document.title=keyword+(durationText?" | "+durationText:"")+" | Himalayan Odyssey Expedition";
function meta(name,value,property=false){const key=property?"property":"name";let m=document.head.querySelector("meta["+key+'="'+name+'"]');if(!m){m=document.createElement("meta");m.setAttribute(key,name);document.head.append(m)}m.content=value}
if(!fixedPromo&&!fixedPackage){meta("description",summary.slice(0,160));meta("og:title",document.title,true);meta("og:description",summary.slice(0,200),true);}meta("og:image",new URL(images[0],location.origin).href,true);
const route=days.map(x=>x.overnight_location).filter(Boolean).filter((x,i,a)=>i===0||x!==a[i-1]);
const attractions=days.map(x=>x.title).filter(Boolean).map(x=>String(x).replace(/^day\s*\d+\s*[-–—:·]?\s*/i,""));
const guide=profile?'<p>Read our <a href="'+esc(profile.guide)+'">'+esc(profile.guideLabel)+'</a> for more trip-planning information.</p>':"";
const overview=plain(profile?.intro||p?.description||it?.summary,"Explore the available itinerary and contact our local team for a personalised quote.");
const highlightSource=p?.highlights||p?.description||it?.summary||p?.kicker;const liveHighlights=highlightSource?plain(highlightSource,""):"";
const routeSummary=route.length?'<p><strong>Overnight route:</strong> '+esc(route.join(" → "))+'</p>':"";
const tripSummary='<p><strong>Destination:</strong> '+esc(str(destination))+'</p>'+(durationText?'<p><strong>Duration:</strong> '+esc(durationText)+'</p>':"")+(dates?'<p><strong>Departure:</strong> '+esc(str(dates))+'</p>':"")+'<p><strong>Starting price:</strong> '+esc(money(price))+(Number(price)>0?' per person':'')+'</p>'+routeSummary+'<p><strong>Availability:</strong> '+esc(availability)+'</p>';

const nav=[["highlights","Highlights"],["options","Package Options"],["itinerary","Itinerary"],["inclusions","Inclusions"],["exclusions","Exclusions"],["trip","Trip Details"],...(answerHTML?[["trip-answers","Quick answers"]]:[]),...(commercialHTML?[["commercial-booking","Booking & Price"]]:[]),...(seasonalHTML?[["seasonal-planning","Seasonal Travel FAQs"]]:[]),["before","Know Before You Go"],["faq","FAQs"],...(!premiumDetail?[["reviews","Reviews"]]:[]),["policies","Policies"]];
const dayHtml=days.map((x,i)=>'<details '+(i===0?'open':'')+'><summary><span class="day">DAY '+esc(x.day_number||i+1)+'</span>'+esc(x.title||"Journey details")+'</summary>'+plain(x.description,"Details to be confirmed.")+(x.overnight_location?'<p class="overnight"><strong>Overnight:</strong> '+esc(x.overnight_location)+'</p>':'')+'</details>').join("");
const faq=[[profile?.faq[0]||"What is included in this Himalayan tour?",profile?.faq[1]||"Review the published itinerary, inclusions and quote before confirming."],["What is the starting price of "+keyword+"?",money(price)+(Number(price)>0?" per person.":"; contact our team.")+" Final rates depend on the agreed quotation."],["Is this price final?","The published price is a starting rate; your travel preferences and availability will be confirmed before booking."],["How can I book?",canEnquire?"Send an enquiry to our team for confirmation of availability and payment terms.":"This departure is not currently open for booking. Compare other departures and confirm their live availability."],["Can the itinerary change?","Road access, weather and operational conditions can affect Himalayan itineraries. Confirm the final route with our team."]];
root.innerHTML='<div class="gallery '+(images.length===1?'single':'')+'">'+images.map((u,i)=>'<img src="'+esc(u)+'" alt="'+esc(!promoPhoto&&weeklyDefaultPhoto?weeklyAlt:title+' photo '+(i+1))+'" '+(i?'loading="lazy"':'fetchpriority="high"')+' decoding="async">').join("")+'</div>'+weeklyCredit+'<h1>'+esc(seasonalTitle||keyword+(fixedPromo&&dates?" – "+str(dates):""))+'</h1><div class="facts">'+facts.map(v=>'<span>'+esc(v)+'</span>').join("")+'<span class="availability">'+esc(availability)+'</span></div>'+newYearIntentHTML+'<div class="layout"><div class="content"><nav class="tabs" aria-label="Package sections">'+nav.map(x=>'<a href="#'+x[0]+'">'+x[1]+'</a>').join("")+'</nav>'+
section("highlights",heading(routeName+" – Highlights & Places to Visit"),overview+liveHighlights+routeSummary+(attractions.length?listText(attractions,""):"")+guide,true)+
section("options",heading("Tour Price, Departure Dates & Travel Options"),'<p class="muted">Starting rate: '+esc(money(price))+(fixedPromo?'. Select departure and number of travellers. Scheduled pickup and drop: '+esc(fixedPickup)+'.':id?'. Select your travel date and number of travellers. Pickup and drop will be confirmed in the quotation.':'. Choose pickup, vehicle, room sharing and travellers for a personalised quotation. All options are subject to confirmation.')+'</p><form id="prefs"><div class="options">'+(id?'<label>Travel date<input type="date" name="departure"></label>':field("Departure","departure",dates?[dates]:[]))+(premiumDetail?"":preference("Pickup & drop","pickup")+preference("Vehicle type","vehicle")+preference("Room sharing","sharing"))+'<label>Travellers<input type="number" name="persons" min="1" max="'+(seats!==null?Math.max(1,seats):99)+'" value="1" required></label></div></form><p class="availability">'+esc(availability)+'</p><p>Final quote: confirmed after enquiry.</p>')+
section("itinerary",heading(routeName+" – "+(durationText?durationText+" ":"")+"Day-wise Itinerary"),routeSummary+(dayHtml||"<p>Request the day-wise itinerary from our team.</p>"))+
(promoSections.inclusions||section("inclusions",heading("Package Inclusions"),listText(p?.inclusions,"Ask our team to confirm hotel or homestay accommodation, meals, transport, sightseeing and other inclusions in the written quotation."),true))+
(promoSections.exclusions||section("exclusions",heading("Exclusions & Additional Expenses"),listText(p?.exclusions,"Ask about personal expenses, meals not included, permits, entry charges and other additional costs before booking.")))+
section("trip",heading("Route, Duration & Trip Details"),tripSummary)+
answerHTML+commercialHTML+seasonalHTML+fixedSeoHTML+section("before",heading(routeName+" – Travel Tips & Know Before You Go"),plain(profile?.tip||"Confirm road conditions, required clothing, stay arrangements and the final route before departure.","")+ (p?.travel_notes?plain(p.travel_notes,""):"")+guide,true)+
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
if(answerDeparture)answerDeparture.textContent=(fixedPromo?[dates,duration,fixedPickup+" pickup and drop"]: [dates,duration,...arr(p.facts)]).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(" · ")+". Confirm the exact meeting point.";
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
const lead=document.createElement("script");lead.src=fixedPromo?"/website-lead-form.js?v=weekly-spiti-20261201-v8":id?"/website-lead-form.js?v=package-parity-20261201-v6":"/website-lead-form.js?v=promo-funnel-20261201";document.body.append(lead);
}catch(e){console.error("Tour detail",e);fail()}
})();
})();