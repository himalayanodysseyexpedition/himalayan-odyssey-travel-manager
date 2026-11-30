(()=>{"use strict";
const root=document.querySelector("#tour"),q=new URLSearchParams(location.search),promo=q.get("promo"),id=q.get("package"),itinerary=q.get("itinerary");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const arr=v=>Array.isArray(v)?v:v?[v]:[], str=v=>Array.isArray(v)?v.join(" · "):String(v??"");
const money=v=>v!=null&&v!==""&&Number.isFinite(Number(v))&&Number(v)>0?"₹"+Number(v).toLocaleString("en-IN"):"Price on request";
const img=v=>{try{const u=new URL(typeof v==="string"?v:v?.url,location.origin);return u.protocol==="https:"&&v?u.href:""}catch{return ""}};
const fallback=v=>/kinnaur|sangla|kalpa/i.test(v)?"/kinnaur.jpg":/narkanda/i.test(v)?"/narkanda.jpg":/manali/i.test(v)?"/manali.jpg":"/spiti.jpg";
const section=(id,title,body,soft=false)=>'<section class="section'+(soft?' soft':'')+'" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
const plain=(v,missing)=>'<p>'+esc(str(v)||missing)+'</p>';
const field=(title,name,values)=>'<label>'+title+'<select name="'+name+'"><option value="">Confirm with our team</option>'+arr(values).filter(x=>typeof x==="string"||typeof x==="number").map(x=>'<option>'+esc(x)+'</option>').join("")+'</select></label>';
const preference=(title,name)=>'<label>'+title+' (preference)<input name="'+name+'" maxlength="100" placeholder="Optional · subject to confirmation"></label>';
function fail(){root.innerHTML='<div class="error"><h1>Tour details unavailable</h1><p>We could not verify this package. Please return to the current tour catalogue.</p><a class="btn" href="/#packages">Explore available tours</a></div>'}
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
const title=promo?[p.title_line1,p.title_emphasis,p.title_line2].filter(Boolean).join(" "):p?.name||it?.title||"Himalayan tour";
const duration=p?.duration||[it?.duration_nights!=null?it.duration_nights+" Nights":"",it?.duration_days?it.duration_days+" Days":""].filter(Boolean).join(" / ");
const dates=p?.date_label||p?.departure_dates||"",destination=p?.destination||it?.destination||"Himachal Pradesh",price=p?.price_per_person??it?.price;
const knownSeats=!!promo&&Number(p.total_seats)>0&&p.booked_count!=null&&Number.isFinite(Number(p.booked_count));
const seats=knownSeats?Math.max(0,Number(p.total_seats)-Number(p.booked_count)):null,full=seats===0;
const images=[...new Set([p?.cover_image,p?.image_url,it?.cover_image,...arr(p?.gallery_images),...arr(it?.gallery_images)].map(img).filter(Boolean))].slice(0,5);
if(!images.length)images.push(fallback(title+" "+destination));
const availability=full?"Fully booked":seats!==null?seats+" seats available":"Availability on request";
const facts=[duration,destination,dates,...arr(promo?p.facts:[])].filter(Boolean);
document.title=title+" | Himalayan Odyssey Expedition";
const nav=[["highlights","Highlights"],["options","Package Options"],["itinerary","Itinerary"],["inclusions","Inclusions"],["exclusions","Exclusions"],["trip","Trip Details"],["before","Know Before You Go"],["faq","FAQs"],["reviews","Reviews"],["policies","Policies"]];
const dayHtml=days.map((x,i)=>'<details '+(i===0?'open':'')+'><summary><span class="day">DAY '+esc(x.day_number||i+1)+'</span>'+esc(x.title||"Journey details")+'</summary>'+plain(x.description,"Details to be confirmed.")+(x.overnight_location?'<p><strong>Overnight:</strong> '+esc(x.overnight_location)+'</p>':'')+'</details>').join("");
const faq=[["Is this price final?","The published price is a starting rate; your travel preferences and availability will be confirmed before booking."],["How can I book?","Send an enquiry to our team for confirmation of availability and payment terms."],["Can the itinerary change?","Road access, weather and operational conditions can affect Himalayan itineraries. Confirm the final route with our team."]];
root.innerHTML='<div class="gallery '+(images.length===1?'single':'')+'">'+images.map((u,i)=>'<img src="'+esc(u)+'" alt="'+esc(title)+' photo '+(i+1)+'" '+(i?'loading="lazy"':'fetchpriority="high"')+' decoding="async">').join("")+'</div><h1>'+esc(title)+'</h1><div class="facts">'+facts.map(v=>'<span>'+esc(v)+'</span>').join("")+'<span class="availability">'+esc(availability)+'</span></div><div class="layout"><div class="content"><nav class="tabs" aria-label="Package sections">'+nav.map(x=>'<a href="#'+x[0]+'">'+x[1]+'</a>').join("")+'</nav>'+
section("highlights","Highlights",plain(p?.highlights||p?.description||it?.summary||p?.kicker,"Ask our team for the confirmed tour highlights."),true)+
section("options","Package Options",'<p class="muted">Choose your preferences. Unpublished options and prices require confirmation.</p><form id="prefs"><div class="options">'+field("Departure","departure",dates?[dates]:[])+preference("Pickup & drop","pickup")+preference("Vehicle type","vehicle")+preference("Room sharing","sharing")+'<label>Travellers<input type="number" name="persons" min="1" max="'+(seats!==null?Math.max(1,seats):99)+'" value="1" required></label></div></form><p class="availability">'+esc(availability)+'</p><p>Final quote: confirmed after enquiry.</p>')+
section("itinerary","Day-wise Itinerary",dayHtml||"<p>Request the day-wise itinerary from our team.</p>")+
section("inclusions","Inclusions",plain(p?.inclusions,"Confirmed inclusions will be provided in your quotation."),true)+
section("exclusions","Exclusions",plain(p?.exclusions,"Confirmed exclusions will be provided in your quotation."))+
section("trip","Your Trip in a Nutshell",facts.map(v=>'<p>'+esc(v)+'</p>').join(""))+
section("before","Know Before You Go",plain(p?.travel_notes,"Confirm road conditions, required clothing, stay arrangements and the final route before departure."),true)+
section("faq","Frequently Asked Questions",faq.map(x=>'<details><summary>'+esc(x[0])+'</summary>'+plain(x[1],"")+'</details>').join(""))+
section("reviews","Guest Moments & Reviews","<p>Ask our team for verified guest experiences. Package-specific reviews have not been published here.</p>")+
section("policies","Package Policies",plain(p?.policies,"Request the applicable cancellation, refund and payment terms before confirming your booking."))+
'</div><aside><p class="muted">Starting price / person</p><div class="price">'+money(price)+'</div><p class="availability">'+esc(availability)+'</p><p class="muted">Select preferences for an exact quotation.</p>'+(full?'<button class="btn" disabled>Fully Booked</button>':'<a class="btn enquiry" href="https://wa.me/919816929669">Send Enquiry</a><a class="btn alt enquiry" data-callback="true" href="https://wa.me/919816929669">Request Callback</a>')+'<a class="btn alt" href="tel:+919816929669">Call our team</a></aside></div><div class="mobile-bar"><div><span class="price">'+money(price)+'</span><div class="muted">'+esc(availability)+'</div></div>'+(full?'<button class="btn" disabled>Fully Booked</button>':'<a class="btn enquiry" href="https://wa.me/919816929669">Send Enquiry</a>')+'</div>';
root.querySelectorAll(".gallery img").forEach(x=>x.addEventListener("error",()=>{if(!x.dataset.fallback){x.dataset.fallback="1";x.src=fallback(title)}else{x.remove()}},{once:false}));
const form=document.querySelector("#prefs");
function update(){const f=new FormData(form),count=Math.max(1,Math.min(seats??99,Number(f.get("persons"))||1));root.querySelectorAll("a.enquiry").forEach(a=>{const msg=[a.dataset.callback?"Please arrange a callback.":"Hello, I would like to enquire about "+title,"Package: "+title,"Destination: "+destination,duration?"Duration: "+duration:"","Travellers: "+count,dates?"Dates: "+dates:"",...["pickup","vehicle","sharing"].map(k=>f.get(k)?k+": "+f.get(k):""),"Please confirm final price and availability."].filter(Boolean).join("\n");a.href="https://wa.me/919816929669?text="+encodeURIComponent(msg);a.dataset.hoePersons=String(count)})}
form.addEventListener("input",update);form.addEventListener("change",update);update();
const lead=document.createElement("script");lead.src="/website-lead-form.js?v=7-cro20261201";document.body.append(lead);
}catch(e){console.error("Tour detail",e);fail()}
})();
})();