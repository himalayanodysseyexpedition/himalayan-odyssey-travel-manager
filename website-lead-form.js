(() => {
  "use strict";
  if(window.HOELeadCapture)return;
  const SUPABASE_URL = "https://ynkoiuyjevclypumnyes.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-";
  const PHONE = "919816929669";
  const destinations = [
    "Spiti Valley", "Winter Spiti", "Kinnaur", "Spiti from Chandigarh",
    "Narkanda", "Shimla", "Manali", "Kasol", "Jibhi", "Custom Himachal trip", "Other / flexible destination"
  ];
  const promoPackages = [
    {id:"1d2b887f-e4dd-4216-a38f-e858e5a07201",path:"/kinnaur-spiti-group-tour-december-2026/",label:"Kinnaur & Spiti Group Tour — 19–26 Dec 2026"},
    {id:"e24fe087-b29a-461a-868a-852c2651ed67",path:"/winter-spiti-expedition-december-2026/",label:"Winter Spiti Expedition — 26 Dec 2026–2 Jan 2027"},
    {id:"77a1d9fc-b6a7-4cb9-a34d-566bfd710264",path:"/new-year-winter-spiti-group-tour-2026-2027/",label:"New Year Spiti Group Tour — 25 Dec 2026–1 Jan 2027"}
  ];

  const pagePromoId=document.querySelector('meta[name="hoe-promo-id"]')?.content||new URLSearchParams(location.search).get("promo");
  const currentPromo=promoPackages.find(p=>p.path===location.pathname)||(pagePromoId?{id:pagePromoId,path:location.pathname,label:document.querySelector("h1")?.textContent||"Group tour"}:null);
  const regularPackages=[
    {id:"51870eb4-dfb5-442a-8cff-f99126ef77f6",label:"Shimla & Kinnaur Valley"},
    {id:"e6989e7c-1bc6-464d-89a0-fc7ac97aa0f8",label:"Shimla, Narkanda & Jibhi"},
    {id:"5aa6f2a4-96fa-4299-8238-7b41d420823b",label:"Spiti & Kinnaur Valley"},
    {id:"c4ac062f-8b1f-4aa0-97dc-483966f1c55a",label:"Winter Spiti Valley"}
  ];
  const currentRegular=regularPackages.find(p=>p.id===(document.querySelector('meta[name="hoe-package-id"]')?.content||new URLSearchParams(location.search).get("package")));
  function regularFormMarkup(){
    return `<section class="hoe-lead-section" aria-labelledby="hoeLeadModalTitle"><div class="hoe-lead-card"><div class="hoe-lead-copy"><span class="hoe-lead-eyebrow">HIMALAYAN ODYSSEY EXPEDITION</span><h2 id="hoeLeadModalTitle">Travel Package Enquiry</h2><p>Select your package and share your travel details.</p></div><form class="hoe-lead-form" id="hoeWhatsAppLeadForm" data-regular-form="true"><div class="hoe-lead-grid">
      <label>Guest name<input name="name" type="text" autocomplete="name" minlength="2" maxlength="100" required placeholder="Enter guest name"></label>
      <label>WhatsApp number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" pattern="[6-9][0-9]{9}" required placeholder="10-digit WhatsApp number"></label>
      <label class="hoe-promo-package-field">Select travel package<select name="destination" required>${regularPackages.map(p=>`<option value="${esc(p.label)}" ${p.id===currentRegular.id?"selected":""}>${esc(p.label)}</option>`).join("")}</select></label>
      <label>Number of travellers<input name="persons" type="number" min="1" max="100" value="1" required></label>
      <input type="hidden" name="service" value="Not decided">
      </div><details class="hoe-lead-more"><summary>Optional details</summary><div class="hoe-lead-grid"><label>Starting city<input name="startCity" type="text" maxlength="100" placeholder="e.g. Delhi, Mumbai"></label><label>Tour duration (days)<input name="tourDays" type="number" min="1" max="60" placeholder="If decided"></label><label>Travel date<input name="travelDate" type="date"></label></div></details>
      <label class="hoe-lead-consent"><input name="consent" type="checkbox" required><span class="hoe-consent-checkmark" aria-hidden="true"><svg viewBox="0 0 12 10" width="12" height="10" focusable="false"><polyline points="1.5 6 4.5 9 10.5 1"></polyline></svg></span><span>I agree that Himalayan Odyssey Expedition may contact me about this travel enquiry.</span></label><label class="hoe-lead-honeypot" aria-hidden="true">Leave this field empty<input name="website" type="text" tabindex="-1" autocomplete="off"></label>
      <button type="submit" class="hoe-lead-submit">Submit enquiry &amp; continue to WhatsApp</button><p class="hoe-lead-status" role="status" aria-live="polite">No payment is required to send an enquiry.</p></form></div></section>`;
  }
  const reviewState=new WeakMap();
  async function loadPromoCatalogue(packageId){
    const catalogue=await fetchQuoteCatalogue();
    return packageId?catalogue.find(p=>p.id===packageId)||null:catalogue;
  }
  function promoFormMarkup(inline=false){
    return `<section class="hoe-lead-section" aria-labelledby="${inline?"hoeLeadTitle":"hoeLeadModalTitle"}"><div class="hoe-lead-card"><div class="hoe-lead-copy"><span class="hoe-lead-eyebrow">${inline?"PERSONALISED HIMALAYAN TRIP PLANNING":"HIMALAYAN ODYSSEY EXPEDITION"}</span><h2 id="${inline?"hoeLeadTitle":"hoeLeadModalTitle"}">${inline?"Get your personalised trip quote":"Review Your Trip"}</h2><p>Choose your tour, departure and sharing, then request booking confirmation. No payment is collected here.</p></div><form class="hoe-lead-form" id="${inline?"hoeWebsiteLeadForm":"hoeWhatsAppLeadForm"}" data-promo-form="true"${inline?' data-inline-quote="true"':""}><div class="hoe-lead-grid">
      <label>Guest name<input name="name" type="text" autocomplete="name" minlength="2" maxlength="100" required placeholder="Enter guest name"></label>
      <label>WhatsApp number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" pattern="[6-9][0-9]{9}" required placeholder="10-digit WhatsApp number"></label>
      <label class="hoe-promo-package-field">Select tour package<select name="destination" required disabled><option value="">Checking package…</option></select></label>
      <label class="hoe-promo-package-field">Departure dates<select name="departureId" required disabled><option value="">Select departure dates</option></select></label>
      <div class="hoe-promo-package-field"><label for="${inline?"hoeInlinePersons":"hoeReviewPersons"}">Number of travellers</label><div class="hoe-person-stepper"><button type="button" data-person-step="-1" aria-label="Remove one traveller">−</button><input id="${inline?"hoeInlinePersons":"hoeReviewPersons"}" name="persons" type="number" inputmode="numeric" step="1" min="1" max="100" value="1" required><button type="button" data-person-step="1" aria-label="Add one traveller">+</button></div></div>
      <label>Pickup &amp; drop station<select name="startCity" required><option value="Chandigarh">Chandigarh</option><option value="Delhi">Delhi</option></select></label><label>Room sharing<select name="sharing"><option value="Triple">Triple sharing</option><option value="Double">Double sharing</option></select></label><div class="hoe-promo-package-field hoe-checkout-quote" data-sharing-quote aria-live="polite"></div><input type="hidden" name="service" value="Group tour">
      </div><input type="hidden" name="tourDays" value="8"><input type="hidden" name="travelDate"><label class="hoe-lead-consent"><input name="consent" type="checkbox" required><span class="hoe-consent-checkmark" aria-hidden="true"><svg viewBox="0 0 12 10" width="12" height="10" focusable="false"><polyline points="1.5 6 4.5 9 10.5 1"></polyline></svg></span><span>I agree that Himalayan Odyssey Expedition may contact me about this travel enquiry.</span></label>
      <label class="hoe-lead-honeypot" aria-hidden="true">Leave this field empty<input name="website" type="text" tabindex="-1" autocomplete="off"></label>
      <button type="submit" class="hoe-lead-submit" disabled>Submit enquiry &amp; continue to WhatsApp</button><p class="hoe-lead-status" role="status" aria-live="polite">Checking current package availability…</p><button type="button" class="hoe-quote-retry" hidden>Retry loading packages</button></form></div></section>`;
  }
  function updatePromoSelection(form){
    const pack=reviewState.get(form)?.find(p=>p.id===form.elements.destination.value),row=pack?.choices.find(d=>d.id===form.elements.departureId.value);
    const button=form.querySelector(".hoe-lead-submit"),status=form.querySelector(".hoe-lead-status");
    if(form.dataset.submitting==="true")return;
    form.querySelector(".hoe-lead-fallback")?.remove();
    const dateValid=!!pack&&!!row&&row.seats>0&&!!row.start&&form.elements.destination.value===pack.id;
    const count=Number(form.elements.persons.value),countValid=Number.isInteger(count)&&count>=1&&count<=100;
    const valid=dateValid&&countValid&&count<=row.seats;
    form.elements.persons.max="100";
    form.querySelectorAll("[data-person-step]").forEach(b=>{b.disabled=b.dataset.personStep==="-1"?count<=1:count>=100;});
    button.disabled=!valid;
    status.textContent=!countValid?"Enter 1–100 travellers.":!dateValid?"Select an available departure to continue.":count>row.seats?"Only "+row.seats+" seats available for this departure. Choose another date or reduce travellers.":row.seats+" seats available when checked. No payment is required to send an enquiry.";
    const sharing=form.elements.sharing.value==="Double"?"Double":"Triple",station=form.elements.startCity.value==="Delhi"?"Delhi":"Chandigarh",rate=17000+(sharing==="Double"?1000:0)+(station==="Delhi"?2000:0);
    const end=dateValid?row.end||isoOffset(row.start,7):"";
    const range=dateValid?reviewDateLabel(row.start,end):"";
    form.elements.travelDate.value=dateValid?row.start:"";form.elements.tourDays.value="8";
    const quote=form.querySelector("[data-sharing-quote]"),fmt=n=>"₹"+n.toLocaleString("en-IN");
    quote.innerHTML=pack&&countValid?'<span class="hoe-quote-title">Booking summary</span><span>'+esc(pack.title)+"</span><span>"+esc(range||"Choose departure dates")+' · 7 Nights / 8 Days</span><span>'+esc(station+" pickup & drop · "+sharing+" sharing")+'</span><span class="hoe-quote-line"><span>Regular price / person</span><s>'+fmt(rate+3000)+'</s></span><span class="hoe-quote-line"><span>Offer price / person</span><strong>'+fmt(rate)+'</strong></span><span class="hoe-quote-line"><span>Total · '+count+' × '+fmt(rate)+'</span><strong>'+fmt(rate*count)+'</strong></span><span class="hoe-quote-save">Save '+fmt(3000*count)+' total</span><small>Final confirmation by our team. No payment now.</small>':"";
    form.dataset.enquiryContext=valid?"Promotional group tour: "+pack.title+" | Package ID: "+pack.id+" | Departure ID: "+row.id+" | Pickup & drop: "+station+" | Room sharing: "+sharing+" | Dates: "+range+" | Price per person: INR "+rate+" | Indicative total: INR "+(rate*count):"";
    if(valid&&pack.id===currentPromo?.id)window.HOESelectedTrip?.set({id:row.id,station,sharing,persons:count});
  }
  function renderReviewDates(form,selectedId=""){
    const pack=reviewState.get(form)?.find(p=>p.id===form.elements.destination.value),dates=form.elements.departureId;
    dates.replaceChildren(new Option("Select departure dates",""));
    for(const row of pack?.choices||[]){
      const label=row.start&&row.end?reviewDateLabel(row.start,row.end):row.label;
      const option=new Option(label+(row.seats>0?" · "+row.seats+(row.seats===1?" seat":" seats"):row.known===false?" · Check availability":" · Full / closed"),row.id);
      option.disabled=!(row.seats>0&&row.start);dates.add(option);
    }
    dates.disabled=!pack||!pack.choices.some(row=>row.seats>0&&row.start);
    if(selectedId&&[...dates.options].some(o=>o.value===selectedId&&!o.disabled))dates.value=selectedId;
    updatePromoSelection(form);
  }
  async function populatePromoPackages(form,selectedId="",preferredPackageId=currentPromo?.id||""){
    const select=form.elements.destination,dates=form.elements.departureId,button=form.querySelector(".hoe-lead-submit"),status=form.querySelector(".hoe-lead-status"),retry=form.querySelector(".hoe-quote-retry");
    select.disabled=true;dates.disabled=true;button.disabled=true;status.textContent="Checking current package availability…";
    if(retry)retry.hidden=true;
    select.replaceChildren(new Option("Checking packages…",""));dates.replaceChildren(new Option("Select departure dates",""));
    reviewState.delete(form);
    try{
      const catalogue=await loadPromoCatalogue();
      reviewState.set(form,catalogue);
      select.replaceChildren(new Option("Select tour package",""));
      for(const pack of catalogue)select.add(new Option(pack.title,pack.id));
      select.disabled=!catalogue.length;
      if(catalogue.some(pack=>pack.id===preferredPackageId))select.value=preferredPackageId;
      renderReviewDates(form,selectedId);
      if(!catalogue.length){status.textContent="No promotional packages are currently published.";if(retry)retry.hidden=false;}
    }catch(_){status.textContent="Unable to verify packages. Please retry.";select.replaceChildren(new Option("Packages unavailable",""));if(retry)retry.hidden=false;}
  }
  function reviewDateLabel(start,end){
    const fmt=(v,parts)=>new Intl.DateTimeFormat("en-GB",{...parts,timeZone:"UTC"}).format(new Date(v+"T00:00:00Z"));
    const day=v=>fmt(v,{day:"numeric"}),monthDay=v=>fmt(v,{day:"numeric",month:"short"}),full=v=>fmt(v,{day:"numeric",month:"short",year:"numeric"});
    if(start.slice(0,7)===end.slice(0,7))return day(start)+"–"+full(end);
    if(start.slice(0,4)===end.slice(0,4))return monthDay(start)+"–"+full(end);
    return full(start)+"–"+full(end);
  }
  const pageDefaults = {
    "/spiti-valley-tours/": "Spiti Valley",
    "/winter-spiti-tours/": "Winter Spiti",
    "/kinnaur-tours/": "Kinnaur",
    "/spiti-tour-from-chandigarh/": "Spiti from Chandigarh",
    "/narkanda-tours/": "Narkanda",
    "/blog/narkanda-winter-travel-guide-2027/": "Narkanda",
    "/blog/is-spiti-open-in-winter-2027/": "Winter Spiti",
    "/blog/winter-vs-summer-spiti-2027/": "Spiti Valley",
    "/chandratal-lake-trip/": "Spiti Valley"
  };
  const esc = value => String(value || "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));
  function selectedDestination() {
    const params = new URLSearchParams(location.search);
    const pagePath=location.pathname.replace(/\/index\.html$/,"/");
    const raw = params.get("package") || params.get("topic") || pageDefaults[pagePath] || "";
    const match = destinations.find(item => item.toLowerCase() === raw.toLowerCase());
    if (match) return match;
    const text = raw.toLowerCase();
    if (text.includes("winter spiti")) return "Winter Spiti";
    if (text.includes("spiti")) return location.pathname.includes("chandigarh") ? "Spiti from Chandigarh" : "Spiti Valley";
    if (text.includes("kinnaur")) return "Kinnaur";
    if (text.includes("narkanda")) return "Narkanda";
    return pageDefaults[pagePath] || "";
  }
  // Inline personal quote: use the same active catalogue as the promotional carousel.
  const quoteState=new WeakMap();
  const indiaToday=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const isoOffset=(date,n)=>new Date(Date.parse(date+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
  function parsePromoDates(label){
    const months=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
    return [...String(label||"").matchAll(/(\d{1,2})\s+([a-z]{3,9})\s+(\d{4})/gi)].map(m=>{
      const month=months.indexOf(m[2].slice(0,3).toLowerCase())+1;
      if(!month)return "";
      const day=String(m[1]).padStart(2,"0"),iso=m[3]+"-"+String(month).padStart(2,"0")+"-"+day;
      return Number.isFinite(Date.parse(iso+"T00:00:00Z"))&&isoOffset(iso,0)===iso?iso:"";
    }).filter(Boolean);
  }
  function buildQuoteCatalogue(promotions,recurring,today){
    return promotions.filter(r=>r.is_active===true&&r.id).map(r=>{
      const title=[r.title_line1,r.title_emphasis,r.title_line2].filter(Boolean).join(" ").trim();
      const parsed=parsePromoDates(r.date_label),start=parsed[0]||"";
      const duration=(Array.isArray(r.facts)?r.facts:[]).join(" ");
      const isSpiti=/spiti/i.test(title)&&(/7\s*nights?\s*\/\s*8\s*days?/i.test(duration)||(start&&parsed[1]===isoOffset(start,7)));
      const end=parsed[1]||(isSpiti&&start?isoOffset(start,7):"");
      const known=Number(r.total_seats)>0&&r.booked_count!=null&&Number.isFinite(Number(r.booked_count));
      const original={id:String(r.id),start,end,label:String(r.date_label||"Dates on request"),seats:known&&start>=today?Math.max(0,Number(r.total_seats)-Number(r.booked_count)):0,known};
      const choices=[original];
      if(isSpiti&&start)for(const d of recurring){
        if(!d.id||d.start_date<today||d.start_date<isoOffset(start,9)||!d.start_date||!d.end_date||isoOffset(d.start_date,7)!==d.end_date)continue;
        const known=Number(d.max_travellers)>0&&d.joined_count!=null&&Number.isFinite(Number(d.joined_count));
        choices.push({id:String(d.id),start:d.start_date,end:d.end_date,label:d.start_date+" – "+d.end_date,seats:known&&d.status==="published"?Math.max(0,Number(d.max_travellers)-Number(d.joined_count)):0,known});
      }
      choices.sort((a,b)=>a.start.localeCompare(b.start));
      return {id:String(r.id),title:title||"Himalayan group tour",choices};
    });
  }
  async function fetchQuoteCatalogue(){
    const headers={apikey:SUPABASE_PUBLISHABLE_KEY};
    const [a,b]=await Promise.all([
      fetch(SUPABASE_URL+"/rest/v1/site_hero_promotions?select=id,title_line1,title_emphasis,title_line2,date_label,facts,total_seats,booked_count,is_active,sort_order&is_active=eq.true&order=sort_order,created_at",{headers,cache:"no-store"}),
      fetch(SUPABASE_URL+"/rest/v1/group_departures?select=id,title,start_date,end_date,max_travellers,joined_count,status&title=eq."+encodeURIComponent("Spiti Valley Group Tour – 7N/8D")+"&status=in.(published,full)&order=start_date",{headers,cache:"no-store"}).catch(()=>null)
    ]);
    if(!a.ok)throw Error("Package catalogue unavailable");
    const promotions=await a.json(),recurring=b?.ok?await b.json():[];
    if(!Array.isArray(promotions))throw Error("Package catalogue unavailable");
    return buildQuoteCatalogue(promotions,Array.isArray(recurring)?recurring:[],indiaToday());
  }
  function personalQuoteMarkup(){
    return '<section class="hoe-lead-section" aria-labelledby="hoeLeadTitle"><div class="hoe-lead-card"><div class="hoe-lead-copy"><span class="hoe-lead-eyebrow">PERSONALISED HIMALAYAN TRIP PLANNING</span><h2 id="hoeLeadTitle">Get your personalised trip quote</h2><p>Choose your group tour, available departure and travellers. Send your enquiry to our travel team and continue to WhatsApp.</p></div><form class="hoe-lead-form" id="hoeWebsiteLeadForm" data-personal-promo="true"><div class="hoe-lead-grid"><label>Your name<input name="name" type="text" autocomplete="name" minlength="2" maxlength="100" required placeholder="Enter your name"></label><label>WhatsApp number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" pattern="[6-9][0-9]{9}" required placeholder="10-digit mobile number"></label><label class="hoe-promo-package-field">Destination / package<select name="destination" required disabled><option value="">Loading tour packages…</option></select></label><label class="hoe-promo-package-field">Departure dates<select name="departureId" required disabled><option value="">Choose a package first</option></select></label><label class="hoe-promo-package-field">Number of travellers<input name="persons" type="number" min="1" max="100" value="1" required></label></div><input type="hidden" name="travelDate"><input type="hidden" name="service" value="Group tour"><label class="hoe-lead-consent"><input name="consent" type="checkbox" required><span class="hoe-consent-checkmark" aria-hidden="true"><svg viewBox="0 0 12 10" width="12" height="10" focusable="false"><polyline points="1.5 6 4.5 9 10.5 1"></polyline></svg></span><span>I agree that Himalayan Odyssey Expedition may contact me about this enquiry.</span></label><label class="hoe-lead-honeypot" aria-hidden="true">Leave this field empty<input name="website" type="text" tabindex="-1" autocomplete="off"></label><button type="submit" class="hoe-lead-submit" disabled>Submit enquiry &amp; continue to WhatsApp</button><p class="hoe-lead-status" role="status" aria-live="polite">Checking live tour packages…</p><button type="button" class="hoe-quote-retry" hidden>Retry loading packages</button></form></div></section>';
  }
  function personalSelection(form){
    const catalogue=quoteState.get(form)||[];
    const pack=catalogue.find(p=>p.id===form.elements.destination.value);
    const departure=pack?.choices.find(d=>d.id===form.elements.departureId.value);
    return {pack,departure};
  }
  function updatePersonalQuote(form){
    if(form.dataset.submitting==="true")return;
    const {departure}=personalSelection(form),persons=form.elements.persons;
    const count=Number(persons.value),valid=!!departure&&departure.seats>0&&Number.isInteger(count)&&count>=1&&count<=departure.seats&&count<=100;
    persons.max=String(departure?.seats>0?Math.min(100,departure.seats):100);
    form.elements.travelDate.value=departure?.start||"";
    form.querySelector(".hoe-lead-submit").disabled=!valid;
    form.querySelector(".hoe-lead-status").textContent=departure?.seats>0?(valid?departure.seats+" seats available when checked. Enquiry does not reserve seats.":"Choose a valid number of travellers within available seats."):"Choose a tour and available departure.";
  }
  function renderQuoteDates(form,preferred=""){
    const {pack}=personalSelection(form),select=form.elements.departureId;
    select.replaceChildren(new Option("Select departure dates",""));
    for(const d of pack?.choices||[]){
      const label=d.label+" — "+(d.seats>0?d.seats+" seats available":d.known?"Unavailable / full":"Availability unconfirmed");
      const o=new Option(label,d.id);o.disabled=!(d.seats>0&&d.start);select.add(o);
    }
    select.disabled=!pack||!pack.choices.some(d=>d.seats>0&&d.start);
    if(preferred&&[...select.options].some(o=>o.value===preferred&&!o.disabled))select.value=preferred;
    updatePersonalQuote(form);
  }
  async function initPersonalQuote(form){
    const packages=form.elements.destination,retry=form.querySelector(".hoe-quote-retry"),status=form.querySelector(".hoe-lead-status");
    packages.disabled=true;form.elements.departureId.disabled=true;form.querySelector(".hoe-lead-submit").disabled=true;retry.hidden=true;
    status.textContent="Checking live tour packages…";
    try{
      const catalogue=await fetchQuoteCatalogue();
      quoteState.set(form,catalogue);
      packages.replaceChildren(new Option("Select a tour package",""));
      for(const pack of catalogue){
        const o=new Option(pack.title+" — "+(pack.choices[0]?.label||"Dates on request"),pack.id);
        packages.add(o);
      }
      packages.disabled=!catalogue.length;
      renderQuoteDates(form);
      if(!catalogue.length){status.textContent="No promotional packages are currently published.";retry.hidden=false;}
    }catch(_){status.textContent="Unable to load tour packages. Please retry.";retry.hidden=false;}
  }

  // Homepage quote is a catalogue enquiry, not a reservation or payment.
  const allQuoteState=new WeakMap();
  const quoteTitle=r=>[r.title_line1,r.title_emphasis,r.title_line2].filter(Boolean).join(" ").replace(/\s+/g," ").trim();
  const quoteDays=r=>{const n=Number(r.duration_days)||Number(String(r.duration||" "+(Array.isArray(r.facts)?r.facts.join(" "):"")).match(/(\d+)\s*days?/i)?.[1]);return Number.isInteger(n)&&n>=1&&n<=60?n:"";};
  function buildAllQuoteCatalogue(hero,departures,destinationRows,packages,itineraries,today){
    const items=[],used=new Set();
    const add=p=>{if(!p.title||!p.id||used.has(p.id))return;used.add(p.id);items.push(p);};
    for(const p of buildQuoteCatalogue(hero,[],today)){
      const raw=hero.find(r=>String(r.id)===p.id);
      add({...p,kind:"fixed",category:"Featured group tours",days:quoteDays(raw||{}),sourceId:p.id});
    }
    const groups=new Map();
    for(const d of departures){
      if(!d.id||!d.title||!d.start_date||!d.end_date||d.start_date<today||!["published","full"].includes(d.status))continue;
      const key=d.title.trim(),known=Number(d.max_travellers)>0&&d.joined_count!=null&&Number.isFinite(Number(d.joined_count));
      if(!groups.has(key))groups.set(key,{id:"departure:"+key,title:key,kind:"fixed",category:"Fixed group departures",days:quoteDays(d),choices:[]});
      groups.get(key).choices.push({id:String(d.id),start:d.start_date,end:d.end_date,label:reviewDateLabel(d.start_date,d.end_date),known,seats:known&&d.status==="published"?Math.max(0,Number(d.max_travellers)-Number(d.joined_count)):0});
    }
    for(const p of groups.values()){p.choices.sort((a,b)=>a.start.localeCompare(b.start));add(p);}
    const custom=(id,title,category,days)=>add({id,title:String(title||"").trim(),kind:"custom",category,days,choices:[]});
    for(const r of destinationRows)if(r.is_active===true&&r.id)custom("destination:"+r.id,quoteTitle(r),String(r.destination||"Himachal").replace(/^./,s=>s.toUpperCase())+" packages",quoteDays(r));
    for(const r of packages)if(r.id)custom("package:"+r.id,r.name||r.destination,"Regular tour packages",quoteDays(r));
    const linked=new Set(packages.map(r=>String(r.id)));
    for(const r of itineraries)if(r.published===true&&r.id&&!linked.has(String(r.package_id||"")))custom("itinerary:"+r.id,r.title,"Published itineraries",quoteDays(r));
    custom("custom:himachal","Custom Himachal trip / other route","Personalised tours","");
    return items;
  }
  async function fetchAllQuoteCatalogue(){
    const headers={apikey:SUPABASE_PUBLISHABLE_KEY};
    const queries=[
      "site_hero_promotions?select=id,title_line1,title_emphasis,title_line2,date_label,facts,duration_days,total_seats,booked_count,is_active&is_active=eq.true&order=sort_order,created_at",
      "group_departures?select=id,title,start_date,end_date,duration,max_travellers,joined_count,status&status=in.(published,full)&start_date=gte."+indiaToday()+"&order=start_date",
      "site_destination_promotions?select=id,destination,title_line1,title_emphasis,title_line2,facts,duration_days,is_active&is_active=eq.true&order=destination,sort_order",
      "packages?select=id,name,destination,duration&order=name",
      "itineraries?select=id,package_id,title,duration_days,published&published=eq.true&order=title"
    ];
    const responses=await Promise.all(queries.map(async query=>{
      try{const res=await fetch(SUPABASE_URL+"/rest/v1/"+query,{headers,cache:"no-store",signal:typeof AbortSignal!=="undefined"&&AbortSignal.timeout?AbortSignal.timeout(8000):undefined});if(!res.ok)throw Error("catalogue");const rows=await res.json();if(!Array.isArray(rows))throw Error("catalogue");return rows;}catch(_){return null;}
    }));
    return {items:buildAllQuoteCatalogue(...responses.map(rows=>rows||[]),indiaToday()),partial:responses.some(rows=>rows===null)};
  }
  function allQuoteMarkup(){
    return promoFormMarkup(true)
      .replace('data-promo-form="true" data-inline-quote="true"','data-all-quote="true"')
      .replace("Choose your tour, departure and sharing, then request booking confirmation. No payment is collected here.","Choose any published package or request a personalised tour. Our team will confirm your dates, pickup and quotation. No payment is collected here.")
      .replace('<label class="hoe-promo-package-field">Departure dates<select name="departureId" required disabled><option value="">Select departure dates</option></select></label>','<label class="hoe-promo-package-field" data-fixed-dates>Departure dates<select name="departureId" disabled><option value="">Choose a package first</option></select></label><label class="hoe-promo-package-field" data-custom-date hidden>Preferred travel date<input name="travelDate" type="date" disabled></label>')
      .replace('Pickup &amp; drop station<select name="startCity" required><option value="Chandigarh">Chandigarh</option><option value="Delhi">Delhi</option></select>','Pickup location<select name="startCity" required><option value="">Select pickup</option></select>')
      .replace('<label>Room sharing<select name="sharing"><option value="Triple">Triple sharing</option><option value="Double">Double sharing</option></select></label>','<label>Drop location<select name="dropCity" required><option value="">Select drop</option></select></label><label>Room sharing<select name="sharing" required><option value="">Select room sharing</option><option value="Double">Double sharing</option><option value="Triple">Triple sharing</option><option value="On request">Other arrangement / on request</option></select></label><label class="hoe-promo-package-field">Other requirements (optional)<input name="requirements" maxlength="600" placeholder="Vehicle, pickup on request, room preferences"></label>')
      .replace('<input type="hidden" name="service" value="Group tour">','<input type="hidden" name="service" value="Not decided">')
      .replace('<input type="hidden" name="tourDays" value="8"><input type="hidden" name="travelDate">','<input type="hidden" name="tourDays">')
      .replace('<label class="hoe-lead-consent">',"<details class=\"hoe-lead-more\"><summary>Save money with a shared departure (optional)</summary><div class=\"hoe-lead-grid\"><label>Open to sharing a vehicle?<select name=\"groupSharing\"><option value=\"\">Not decided</option><option value=\"Yes\">Yes — shared or private</option><option value=\"No\">No — private only</option></select></label><label>Can you shift your travel date?<select name=\"groupFlex\"><option value=\"\">Not decided</option><option value=\"0\">Exact date only</option><option value=\"1\">±1 day</option><option value=\"3\">±3 days</option><option value=\"5\">±5 days</option><option value=\"7\">±7 days</option></select></label><label>Target budget per person (₹)<input name=\"groupBudget\" type=\"number\" min=\"1\" max=\"1000000\" step=\"1\" placeholder=\"Optional\"></label></div><p class=\"hoe-lead-optional\">Sharing preferences are not a confirmed booking. Final date, cost and availability must be agreed separately.</p></details>"+'<label class="hoe-lead-consent">');
  }
  function allQuoteSelection(form){
    const pack=allQuoteState.get(form)?.items.find(p=>p.id===form.elements.destination.value);
    const departure=pack?.choices.find(d=>d.id===form.elements.departureId.value);
    return {pack,departure};
  }
  function updateAllQuote(form,reset=false){
    if(form.dataset.submitting==="true")return;
    const {pack}=allQuoteSelection(form),e=form.elements,fixed=pack?.kind==="fixed",count=Number(e.persons.value),countValid=Number.isInteger(count)&&count>=1&&count<=100;
    const status=form.querySelector(".hoe-lead-status"),button=form.querySelector(".hoe-lead-submit"),summary=form.querySelector("[data-sharing-quote]");
    if(reset){
      e.departureId.replaceChildren(new Option("Select departure dates",""));
      for(const row of pack?.choices||[]){const o=new Option((row.start&&row.end?reviewDateLabel(row.start,row.end):row.label)+(row.seats>0?" · "+row.seats+" seats":" · Full / unavailable"),row.id);o.disabled=!(row.start&&row.seats>0);e.departureId.add(o);}
      e.departureId.disabled=!fixed||!pack.choices.some(row=>row.start&&row.seats>0);
      e.departureId.required=!!fixed;
      form.querySelector("[data-fixed-dates]").hidden=!!pack&&!fixed;
      form.querySelector("[data-custom-date]").hidden=!pack||fixed;
      e.travelDate.disabled=!pack||fixed;e.travelDate.value="";e.travelDate.min=indiaToday();
      const stations=fixed?["Chandigarh","Delhi"]:["Shimla","Chandigarh","Delhi"];
      for(const field of [e.startCity,e.dropCity]){const previous=field.value;field.replaceChildren(new Option(field.name==="startCity"?"Select pickup":"Select drop",""));for(const station of stations)field.add(new Option(station,station));if(stations.includes(previous))field.value=previous;}
      e.tourDays.value=pack?.days||"";e.service.value=fixed?"Group tour":"Private / custom tour";
    }
    const {departure}=allQuoteSelection(form);
    const valid=!!pack&&countValid&&(!fixed||!!departure&&!!departure.start&&departure.seats>=count)&&!!e.startCity.value&&!!e.dropCity.value&&!!e.sharing.value&&(!fixed||e.startCity.value===e.dropCity.value);
    button.disabled=!valid;
    form.querySelectorAll("[data-person-step]").forEach(b=>b.disabled=b.dataset.personStep==="-1"?count<=1:count>=100);
    const warning=allQuoteState.get(form)?.partial?" Some catalogue sections could not load; retry to view all options.":"";
    status.textContent=(!pack?"Select a tour package.":!countValid?"Enter 1–100 travellers.":fixed&&(!departure||departure.seats<count)?"Select an available departure for your group size.":fixed&&e.startCity.value&&e.dropCity.value&&e.startCity.value!==e.dropCity.value?"Fixed group tours use the same pickup and drop station.":valid?"Send your enquiry for final quotation and confirmation.":"Choose pickup, drop and room sharing.")+warning;
    summary.textContent=pack?pack.title+(pack.days?" · "+pack.days+" days":"")+(fixed&&departure?" · "+departure.label:"")+" · Final quotation on request":"";
  }
  async function initAllQuote(form){
    const select=form.elements.destination,retry=form.querySelector(".hoe-quote-retry"),status=form.querySelector(".hoe-lead-status"),previous=select.value;
    form.querySelector(".hoe-lead-submit").disabled=true;select.disabled=true;retry.hidden=true;status.textContent="Loading all published tour packages…";
    const catalogue=await fetchAllQuoteCatalogue();allQuoteState.set(form,catalogue);
    select.replaceChildren(new Option("Select tour package",""));
    const groups=new Map();
    for(const p of catalogue.items){if(!groups.has(p.category)){const group=document.createElement("optgroup");group.label=p.category;groups.set(p.category,group);select.append(group);}groups.get(p.category).append(new Option(p.title,p.id));}
    select.disabled=false;if(catalogue.items.some(p=>p.id===previous))select.value=previous;
    retry.hidden=!catalogue.partial;updateAllQuote(form,true);
  }

  function formMarkup(modal = false) {
    if(!modal){if(location.pathname==="/"||location.pathname==="/index.html")return allQuoteMarkup();if(!/^\/(?:spiti-valley-tours|narkanda-tours|packages)\/(?:index\.html)?$/.test(location.pathname))return promoFormMarkup(true);}
    if(modal&&currentPromo)return promoFormMarkup();
    if(modal&&currentRegular)return regularFormMarkup();
    const selected = selectedDestination();
    return `
      <section class="hoe-lead-section" aria-labelledby="${modal ? "hoeLeadModalTitle" : "hoeLeadTitle"}">
        <div class="hoe-lead-card">
          <div class="hoe-lead-copy">
            <span class="hoe-lead-eyebrow">PERSONALISED HIMALAYAN TRIP PLANNING</span>
            <h2 id="${modal ? "hoeLeadModalTitle" : "hoeLeadTitle"}">Get your personalised trip quote</h2>
            <p>Share a few details. Our team will review your route and contact you on WhatsApp with the next steps.</p>
          </div>
          <form class="hoe-lead-form" id="${modal ? "hoeWhatsAppLeadForm" : "hoeWebsiteLeadForm"}">
            <div class="hoe-lead-grid">
              <label>Your name<input name="name" type="text" autocomplete="name" minlength="2" maxlength="100" required placeholder="Enter your name"></label>
              <label>WhatsApp number<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" pattern="[6-9][0-9]{9}" required placeholder="10-digit mobile number"></label>
              <label>Destination / package<select name="destination" required>
                <option value="">Select destination</option>
                ${destinations.map(item => `<option value="${esc(item)}" ${selected === item ? "selected" : ""}>${esc(item)}</option>`).join("")}
              </select></label>
              <label>Number of travellers<input name="persons" type="number" min="1" max="100" value="2" required></label>
              <label>Service required<select name="service" required><option>Not decided</option><option>Group tour</option><option>Private / custom tour</option><option>Cab / sightseeing</option><option>Hotel / homestay</option></select></label>
            </div>
            <details class="hoe-lead-more">
              <summary>Optional trip details — dates, pickup, city &amp; budget</summary>
              <div class="hoe-lead-grid">
                <label>Travel date<input name="travelDate" type="date"></label>
                <label>Home city<input name="homeCity" type="text" maxlength="80" autocomplete="address-level2" placeholder="e.g. Mumbai, Bengaluru"></label>
                <label>Starting city / pickup<input name="startCity" type="text" maxlength="100" placeholder="e.g. Delhi, Chandigarh, Shimla"></label>
                <label>Tour duration (days)<input name="tourDays" type="number" min="1" max="60" placeholder="If decided"></label>
                <label>Drop location<input name="dropCity" maxlength="100" placeholder="e.g. Chandigarh"></label>
                <label>Total trip budget (₹)<input name="budget" type="number" min="0" max="50000000" step="1" placeholder="If decided"></label>
                <label>Other requirements<input name="requirements" maxlength="600" placeholder="Places, room, vehicle, etc."></label>
              </div>
            </details>
            <details class="hoe-lead-more"><summary>Save money with a shared departure (optional)</summary><div class="hoe-lead-grid"><label>Open to sharing a vehicle?<select name="groupSharing"><option value="">Not decided</option><option value="Yes">Yes — shared or private</option><option value="No">No — private only</option></select></label><label>Can you shift your travel date?<select name="groupFlex"><option value="">Not decided</option><option value="0">Exact date only</option><option value="1">±1 day</option><option value="3">±3 days</option><option value="5">±5 days</option><option value="7">±7 days</option></select></label><label>Target budget per person (₹)<input name="groupBudget" type="number" min="1" max="1000000" step="1" placeholder="Optional"></label></div><p class="hoe-lead-optional">Sharing preferences are not a confirmed booking. Final date, cost and availability must be agreed separately.</p></details>
            <label class="hoe-lead-consent"><input name="consent" type="checkbox" required><span class="hoe-consent-checkmark" aria-hidden="true"><svg viewBox="0 0 12 10" width="12" height="10" focusable="false"><polyline points="1.5 6 4.5 9 10.5 1"></polyline></svg></span><span>I agree that Himalayan Odyssey Expedition may contact me about this travel enquiry.</span></label>
            <label class="hoe-lead-honeypot" aria-hidden="true">Leave this field empty<input name="website" type="text" tabindex="-1" autocomplete="off"></label>
            <button type="submit" class="hoe-lead-submit">Submit enquiry & continue to WhatsApp</button>
            <p class="hoe-lead-status" role="status" aria-live="polite">No payment is required to send an enquiry.</p>
          </form>
        </div>
      </section>`;
  }
  // Shared presentation only: do not change consent, pricing, availability or CRM submission.
  const hoeBrandWA='<svg class="hoe-enquiry-wa" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.65 15.02L2 22l5.12-1.33A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 0 1 0 16.4 8.14 8.14 0 0 1-4.3-1.22l-.32-.2-2.83.74.75-2.75-.22-.35A8.2 8.2 0 0 1 12 3.8Zm-3.54 3.4c-.2-.45-.4-.46-.62-.46h-.52c-.18 0-.46.07-.7.33-.24.26-.92.9-.92 2.2s.95 2.57 1.08 2.75c.13.18 1.85 2.97 4.57 4.05 2.26.9 2.72.72 3.21.68.49-.05 1.58-.65 1.8-1.28.22-.63.22-1.17.15-1.28-.07-.11-.25-.18-.52-.32-.26-.13-1.55-.76-1.8-.85-.24-.09-.42-.13-.6.14-.17.27-.68.85-.83 1.03-.15.18-.3.2-.56.07-.26-.02-1.1-.41-2.09-1.3-.78-.7-1.31-1.55-1.47-1.81-.15-.26-.01-.4.12-.53.12-.12.26-.31.4-.46.13-.15.17-.26.26-.44.09-.18.04-.33-.02-.46Z"/></svg>';
  const hoeDefaultEnquiryPhoto="/responsive-media/spiti-enquiry-default-720.webp";
  const hoeSafeImage=raw=>{try{if(!raw)return "";const u=new URL(raw,location.href);return u.protocol==="https:"||u.origin===location.origin?u.href:"";}catch(_){return "";}};
  const hoeImageOf=node=>{const img=node?.querySelector?.("img:not(.hoe-enquiry-hero-img)");return hoeSafeImage(img?.currentSrc||img?.getAttribute("src"));};
  const hoeImageCache=new Map();
  function hoeCataloguePhoto(kind,id){
    if(!/^(?:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}|\d{1,12})$/i.test(id||""))return Promise.resolve("");
    const tables={package:"packages",itinerary:"itineraries",destination:"site_destination_promotions",promo:"site_hero_promotions",hotel:"hotel_photos"};
    if(!tables[kind])return Promise.resolve("");
    const cacheKey=kind+":"+id;if(hoeImageCache.has(cacheKey))return hoeImageCache.get(cacheKey);
    const q=kind==="hotel"?"select=photo_url&hotel_id=eq."+encodeURIComponent(id)+"&limit=1":"select=*&id=eq."+encodeURIComponent(id)+(kind==="promo"||kind==="destination"?"&is_active=eq.true":kind==="itinerary"?"&published=eq.true":"")+"&limit=1";
    const promise=fetch(SUPABASE_URL+"/rest/v1/"+tables[kind]+"?"+q,{headers:{apikey:SUPABASE_PUBLISHABLE_KEY}}).then(async r=>{
      if(!r.ok)return "";const rows=await r.json(),row=rows?.[0];if(!row)return "";
      const gallery=Array.isArray(row.gallery_images)?row.gallery_images[0]:null;
      return hoeSafeImage(row.image_url||row.cover_image||row.photo_url||row.background_image_url||row.background_image||row.image||gallery?.url||(typeof gallery==="string"?gallery:""));
    }).catch(()=>"");hoeImageCache.set(cacheKey,promise);return promise;
  }
  function hoeEnquiryDesign(form,options={}){
    if(!form?.closest||!document.createElement)return;
    const card=form.closest(".hoe-lead-card"),copy=card?.querySelector(".hoe-lead-copy");
    if(!copy)return;
    card.classList.add("hoe-enquiry-modern");
    let heading=copy.querySelector(".hoe-enquiry-heading");
    if(!heading){heading=document.createElement("div");heading.className="hoe-enquiry-heading";for(const node of [...copy.children])if(!node.classList.contains("hoe-enquiry-hero-img"))heading.append(node);copy.append(heading);const eyebrow=heading.querySelector(".hoe-lead-eyebrow");if(eyebrow){const icon=document.createElementNS("http://www.w3.org/2000/svg","svg");icon.setAttribute("viewBox","0 0 24 24");icon.setAttribute("aria-hidden","true");icon.innerHTML='<path d="m2 19 7-12 4 7 3-5 6 10H2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>';eyebrow.prepend(icon);}}
    // Keep spacing on the actual text wrapper, even when page-specific themes reset the hero padding.
    copy.style.setProperty("padding","0","important");
    heading.style.setProperty("box-sizing","border-box","important");
    heading.style.setProperty("padding","var(--hoe-enquiry-heading-padding, 20px)","important");
    let hero=copy.querySelector(".hoe-enquiry-hero-img");
    if(!hero){
      hero=document.createElement("img");hero.className="hoe-enquiry-hero-img";hero.alt="";hero.decoding="async";hero.hidden=true;copy.prepend(hero);
      hero.addEventListener("load",()=>{hero.hidden=false;});hero.addEventListener("error",()=>{const fallback=hoeSafeImage(hoeDefaultEnquiryPhoto);if(hero.src!==fallback){hero.src=fallback;return;}hero.hidden=true;});
      const grid=form.querySelector(".hoe-lead-grid");
      if(grid){const head=document.createElement("div");head.className="hoe-enquiry-section-title";head.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg> Contact details';grid.prepend(head);
        const trip=document.createElement("div");trip.className="hoe-enquiry-section-title hoe-enquiry-trip";trip.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg> Trip details';const dest=form.elements.destination?.closest("label");if(dest&&dest.parentNode===grid)dest.before(trip);}
      const progress=document.createElement("div");progress.className="hoe-enquiry-progress";progress.innerHTML='<span>Enquiry details</span><span data-hoe-progress-label></span><div class="hoe-enquiry-track" role="progressbar" aria-label="Required details completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>';form.prepend(progress);
      const button=form.querySelector(".hoe-lead-submit");if(button){const logo=document.createElement("span");logo.className="hoe-enquiry-wa-wrap";logo.innerHTML=hoeBrandWA;button.before(logo);button.parentElement.classList.add("hoe-enquiry-has-wa");}
      const progressLabel=progress.querySelector("[data-hoe-progress-label]"),track=progress.querySelector(".hoe-enquiry-track"),bar=progress.querySelector("i");
      let progressFrame=0,lastPercent=-1,requiredFields=null;
      const update=()=>{
        progressFrame=0;if(!form.isConnected)return;
        if(!requiredFields)requiredFields=[...form.querySelectorAll("[required]")];
        const fields=requiredFields.filter(f=>!f.disabled&&f.type!=="hidden"&&!f.closest("[hidden]"));
        const complete=fields.filter(f=>f.validity.valid&&(f.type==="checkbox"?f.checked:!!f.value.trim())).length;
        const n=fields.length?Math.round(100*complete/fields.length):0;
        if(n===lastPercent)return;lastPercent=n;
        progressLabel.textContent=n+"% complete";track.setAttribute("aria-valuenow",String(n));bar.style.width=n+"%";
      };
      const schedule=()=>{if(!progressFrame)progressFrame=requestAnimationFrame(update)};
      form.addEventListener("input",schedule);form.addEventListener("change",schedule);form.addEventListener("reset",schedule);
      if(typeof MutationObserver!=="undefined")new MutationObserver(records=>{
        // Progress rendering itself and decorative glass-select updates must not trigger another scan.
        if(records.some(r=>!progress.contains(r.target)&&!r.target.closest?.("hoe-glass-select"))){
          requiredFields=null;schedule();
        }
      }).observe(form,{subtree:true,childList:true,attributes:true,attributeFilter:["disabled","required","hidden"]});
      form._hoeRefreshProgress=schedule;update();
    }
    // The homepage inline form sits well below the first screen. Keep its
    // controls ready, but load the decorative photo only near the viewport.
    // Modal and non-homepage forms retain immediate image loading.
    const deferredHomePhoto=(location.pathname==="/"||location.pathname==="/index.html")&&form.id==="hoeWebsiteLeadForm"&&typeof IntersectionObserver==="function";
    function requestPhoto(url){
      if(!url)return;
      if(!deferredHomePhoto||hero._hoePhotoReady){
        if(hero.getAttribute("src")!==url){hero.hidden=true;hero.src=url;}
        return;
      }
      hero._hoePendingPhoto=url;
      if(hero._hoePhotoObserver)return;
      const reveal=()=>{
        hero._hoePhotoReady=true;
        hero._hoePhotoObserver?.disconnect();
        hero._hoePhotoObserver=null;
        form.removeEventListener("focusin",reveal);
        const pending=hero._hoePendingPhoto;
        if(pending&&hero.getAttribute("src")!==pending){hero.hidden=true;hero.fetchPriority="low";hero.src=pending;}
      };
      hero._hoePhotoObserver=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting))reveal();
      },{rootMargin:"600px 0px"});
      hero._hoePhotoObserver.observe(copy);
      form.addEventListener("focusin",reveal,{once:true});
    }
    const trigger=options.trigger;
    const cardSource=trigger?.closest?.(".cab-card,.hotel-card,.itinerary-slide,.package-slide,.promotion-card,.hoe-inventory-row,article.card");
    const triggerImage=hoeSafeImage(options.image)||hoeImageOf(cardSource);
    const triggerTitle=cardSource?.querySelector?.("h3,h2")?.textContent?.trim()||"";
    const params=new URLSearchParams(location.search);
    const destination=form.elements.destination,service=form.elements.service;
    const apply=(changed=false)=>{
      const label=destination?.selectedOptions?.[0]?.textContent?.trim()||destination?.value||"";
      const name=service?.value||"";
      const selected=reviewState.get(form)?.find(p=>p.id===destination?.value)||allQuoteState.get(form)?.items?.find(p=>p.id===destination?.value)||quoteState.get(form)?.find(p=>p.id===destination?.value);
      const title=selected?.title||label;
      const specific=selected?.image||"";
      const selection=String(destination?.value||"");
      const typed=selection.match(/^(package|itinerary|destination):(.+)$/);
      let kind=typed?.[1]||"",id=typed?.[2]||"";
      if(!kind&&selected&&selected.kind==="fixed"&&!selection.startsWith("departure:")){kind="promo";id=selection;}
      if(!kind&&currentPromo){kind="promo";id=selection||currentPromo.id;}
      if(!kind&&currentRegular){kind="package";id=selection||currentRegular.id;if(!/^[a-f0-9-]{36}$/i.test(id))id=regularPackages.find(p=>p.label===selection)?.id||currentRegular.id;}
      if(!kind&&!changed){for(const k of ["package","itinerary","hotel"]){if(params.get(k)){kind=k;id=params.get(k);break;}}}
      const generation=(form._hoeImageGeneration||0)+1;form._hoeImageGeneration=generation;
      const generic=/^(?:select|choose|checking|loading|custom himachal)/i.test(title);
      const src=(!changed?triggerImage:"")||hoeSafeImage(specific)||hoeSafeImage(hoeDefaultEnquiryPhoto);
      requestPhoto(src);
      if(kind&&id&&(changed||!triggerImage))hoeCataloguePhoto(kind,id).then(url=>{if(url&&form._hoeImageGeneration===generation)requestPhoto(url);});
      let detail=copy.querySelector(".hoe-enquiry-context");if(!detail){detail=document.createElement("strong");detail.className="hoe-enquiry-context";heading.append(detail);}
      detail.textContent=(!changed&&triggerTitle)||(!changed&&params.get("topic")?String(params.get("topic")).replace(/^(?:Package|Itinerary|Property) enquiry:\s*/i,"").slice(0,140):"")||(!generic?title:"")||(name&&name!=="Not decided"?name:"Himalayan travel enquiry");
      for(const [selector,color] of [[".hoe-lead-eyebrow","#ffb27f"],["h2","#f5ecdc"],["p","#f5ecdc"],[".hoe-enquiry-context","#ffe8c9"]]){const el=heading.querySelector(selector);if(el){el.style.setProperty("color",color,"important");el.style.setProperty("-webkit-text-fill-color",color,"important");}}
    };
    if(form._hoeHeroListener)form.removeEventListener("change",form._hoeHeroListener);
    form._hoeHeroListener=e=>{if(["destination","service"].includes(e.target?.name))apply(true);};
    form.addEventListener("change",form._hoeHeroListener);apply();form._hoeRefreshProgress?.();
    // Pickup and drop are limited to the three supported private-tour stations.
    for(const field of [form.elements.startCity,form.elements.dropCity]){
      if(!field||field.tagName!=="INPUT"||field.type==="hidden")continue;
      const select=document.createElement("select");select.name=field.name;select.required=field.required;select.id=field.id;const value=field.value;
      select.add(new Option(field.name==="startCity"?"Select pickup":"Select drop",""));
      const places=["Shimla","Chandigarh","Delhi"];
      for(const place of places)select.add(new Option(place,place));select.value=places.includes(value)?value:"";field.replaceWith(select);
    }
  }
  function addStyles() {
    if (document.getElementById("hoe-lead-form-styles")) return;
    const style = document.createElement("style");
    style.id = "hoe-lead-form-styles";
    style.textContent = `
      .hoe-lead-section{margin:28px 0 30px;scroll-margin-top:24px}
      .hoe-lead-card{display:grid;grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr);gap:28px;padding:clamp(22px,4vw,38px);background:#fff;border:1px solid #dce3e8;border-radius:16px;box-shadow:0 18px 50px rgba(16,36,59,.08);color:#172536}
      .hoe-lead-copy{align-self:start}.hoe-lead-eyebrow{font-size:10px;font-weight:800;letter-spacing:1.7px;color:#367ba5}
      .hoe-lead-copy h2{font:500 clamp(28px,3.4vw,38px)/1.12 Georgia,serif;margin:12px 0;color:#172536}
      .hoe-lead-copy p{font-size:14px;line-height:1.7;color:#586777}
      .hoe-promo-package-field{grid-column:1/-1}.hoe-promo-package-field select{max-width:100%}
      .hoe-lead-form[data-all-quote] [hidden]{display:none!important}
      .hoe-lead-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}
      .hoe-lead-form label{display:block;margin:0 0 12px;font-size:12px;font-weight:700;color:#344556}
      .hoe-lead-form input:not([type=checkbox]),.hoe-lead-form select{display:block;width:100%;min-height:46px;margin:6px 0 0;padding:11px 12px;border:1px solid #cfd9e1;border-radius:7px;background:#fbfcfd;color:#172536;font:14px Inter,Arial,sans-serif}
      .hoe-lead-form input:not([type=checkbox]):focus,.hoe-lead-form select:focus{outline:2px solid rgba(54,123,165,.25);border-color:#367ba5}
      .hoe-lead-more{margin:0 0 14px;border:1px solid #dcd5ec;border-radius:8px;padding:10px 12px}.hoe-lead-more summary{cursor:pointer;font-size:13px;font-weight:700;line-height:1.5}.hoe-lead-more[open] summary{margin-bottom:12px}.hoe-lead-optional{font-weight:400;color:#758391}.hoe-lead-consent{display:flex!important;align-items:flex-start;gap:9px;font-weight:500!important;line-height:1.5}
      .hoe-lead-consent input{width:17px;height:17px;flex:0 0 17px;margin:1px 0 0;accent-color:#173c36}
      .hoe-lead-submit{width:100%;min-height:49px;padding:12px 16px;border:0;border-radius:7px;background:#6536c7;color:#fff;font:800 12px Inter,Arial,sans-serif;letter-spacing:.35px;cursor:pointer}
      .hoe-lead-submit:disabled{opacity:.65;cursor:wait}.hoe-lead-status{margin:10px 0 0;font-size:11px;line-height:1.5;color:#64736b}
      .hoe-lead-status[data-state="error"]{color:#a13b32}.hoe-lead-status[data-state="success"]{color:#24634a}
      .hoe-lead-dialog{width:min(95vw,650px);max-height:90dvh;overflow:auto;border:1px solid #e4e0ea;border-radius:16px;padding:12px;background:white;color:#17111f}
      .hoe-lead-dialog:has([data-promo-form]){background:#000!important;color:#fff!important;border:1px solid #8b5cf6}.hoe-lead-dialog:has([data-promo-form]) .hoe-lead-card{background:#000!important;color:#fff!important}.hoe-lead-dialog [data-promo-form] label,.hoe-lead-dialog:has([data-promo-form]) .hoe-lead-copy h2,.hoe-lead-dialog:has([data-promo-form]) .hoe-lead-copy p,.hoe-lead-dialog [data-promo-form] .hoe-lead-status{color:#fff!important}.hoe-lead-dialog [data-promo-form] :is(input:not([type=checkbox]),select){background:#fff!important;color:#111!important;border:1px solid #8b5cf6}.hoe-checkout-quote{display:grid;gap:10px;padding:14px;background:#170d29;border:1px solid #8b5cf6;border-radius:10px;color:#fff}.hoe-quote-title{font-size:14px;font-weight:800;color:#d2b8ff}.hoe-quote-line{display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:13px}.hoe-quote-line strong{color:#fff!important;font-size:16px}.hoe-quote-save{color:#d2b8ff;font-weight:800}.hoe-checkout-quote small{color:#fff}.hoe-checkout-quote:empty{display:none}
      .hoe-lead-dialog::backdrop{background:#100d16b3}.hoe-lead-dialog .hoe-lead-section{margin:0}.hoe-lead-dialog .hoe-lead-card{display:block;box-shadow:none;padding:16px;border:0}.hoe-lead-dialog .hoe-lead-copy h2{font:700 24px system-ui,sans-serif}.hoe-lead-dialog .hoe-lead-copy p{margin:8px 0 16px}.hoe-lead-dialog .hoe-lead-close{display:block;margin-left:auto;border:0;background:#17111f;color:white;border-radius:8px;padding:8px 14px;cursor:pointer}.hoe-lead-dialog .hoe-lead-grid{grid-template-columns:repeat(2,minmax(0,1fr))}@media(max-width:480px){.hoe-lead-dialog .hoe-lead-grid{grid-template-columns:1fr}}
      .hoe-person-stepper{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px;align-items:center}.hoe-person-stepper input{margin:0!important;text-align:center;min-width:0;font-weight:800!important}.hoe-person-stepper button{min-height:46px;border:1px solid #a78bfa;border-radius:7px;background:#5b21b6;color:#fff;font-size:23px;font-weight:700;cursor:pointer}.hoe-person-stepper button:disabled{opacity:.4;cursor:default}.hoe-quote-retry{background:#5b21b6;color:#fff;border:0;border-radius:6px;padding:8px 12px;margin-top:8px}.hoe-lead-form[data-personal-promo] select:disabled{opacity:.7}.hoe-lead-form[data-personal-promo] .hoe-lead-grid{gap:0 12px}
      .hoe-lead-honeypot{position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important}
      @media(max-width:720px){.hoe-lead-card{grid-template-columns:1fr;gap:15px;padding:22px 18px}.hoe-lead-grid{grid-template-columns:1fr;gap:0}.hoe-lead-section{margin:22px 0}}
      @media(prefers-reduced-motion:reduce){.hoe-lead-submit{transition:none!important}}
      /* Mobile homepage enquiry: white typography on the existing royal-purple card. */
      @media(max-width:760px){
        html body #contact#contact#contact .hoe-lead-section .hoe-lead-card,
        html body #contact#contact#contact .hoe-lead-section .hoe-lead-card :is(.hoe-lead-copy h2,.hoe-lead-copy p,.hoe-lead-eyebrow,label,.hoe-lead-optional,.hoe-lead-consent span,.hoe-lead-status,.hoe-lead-submit,.hoe-lead-fallback){
          color:#fff!important;-webkit-text-fill-color:#fff!important;
        }
        html body #contact#contact#contact .hoe-lead-section .hoe-lead-card :is(input:not([type=checkbox]),select,textarea){
          color:#171717!important;-webkit-text-fill-color:#171717!important;
        }
        html body #contact#contact#contact .hoe-lead-section .hoe-lead-card :is(input,textarea)::placeholder{
          color:#666!important;-webkit-text-fill-color:#666!important;opacity:1!important;
        }
      }
    `;
    style.textContent += `
      html body .hoe-lead-section .hoe-lead-card.hoe-enquiry-modern,html body #contact#contact#contact .hoe-lead-section .hoe-lead-card.hoe-enquiry-modern{display:block!important;padding:0!important;gap:0!important;border:1px solid #d8cbb5!important;border-radius:18px!important;background:#fffdf9!important;color:#14283e!important;overflow:hidden!important;box-shadow:0 14px 40px #14283e16!important}
      html body .hoe-enquiry-modern .hoe-lead-copy{isolation:isolate!important;position:relative!important;overflow:hidden!important;min-height:145px;padding:17px 24px!important;background:#14283e!important;color:white!important}
      html body .hoe-enquiry-modern .hoe-lead-copy::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#14283ef5,#14283eba 42%,#14283e44),linear-gradient(0deg,#14283e90,transparent 70%);pointer-events:none}
      html body .hoe-enquiry-modern .hoe-enquiry-hero-img[hidden]{display:none!important}
      html body .hoe-enquiry-modern .hoe-enquiry-hero-img:not([hidden]){position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-height:none!important;object-fit:cover!important;object-position:65% 50%;margin:0!important;border:0!important;border-radius:0!important;z-index:-2;animation:hoeEnquiryFade .45s ease both}
      html body .hoe-enquiry-modern .hoe-lead-copy :is(h2,p,.hoe-lead-eyebrow,.hoe-enquiry-context){color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 1px 8px #14283e}
      html body .hoe-enquiry-modern .hoe-lead-copy h2{font:800 clamp(22px,5vw,30px)/1.15 system-ui!important;margin:7px 0!important}
      html body .hoe-enquiry-modern .hoe-lead-copy p{font-size:12px!important;line-height:1.45!important;margin:4px 0!important;max-width:45ch}
      html body .hoe-enquiry-context{display:block;font-size:17px;line-height:1.3;margin-top:7px;overflow-wrap:anywhere}
      html body .hoe-enquiry-modern .hoe-lead-form{display:block!important;position:relative!important;padding:0 16px 15px!important;margin:0!important;min-width:0;background:#fffdf9!important}
      html body .hoe-enquiry-modern .hoe-lead-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0 10px!important}
      html body .hoe-enquiry-modern .hoe-lead-form :is(label,.hoe-lead-consent span,.hoe-lead-status,.hoe-lead-optional,.hoe-lead-more summary),html body #contact#contact#contact .hoe-lead-section .hoe-lead-card.hoe-enquiry-modern :is(label,.hoe-lead-consent span,.hoe-lead-status,.hoe-lead-optional,.hoe-lead-fallback){min-width:0;color:#14283e!important;-webkit-text-fill-color:#14283e!important}
      html body .hoe-enquiry-modern .hoe-lead-form :is(input:not([type=checkbox]),select,textarea),html body #contact#contact#contact .hoe-lead-section .hoe-lead-card.hoe-enquiry-modern :is(input:not([type=checkbox]),select,textarea){box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;min-height:44px!important;margin:4px 0 0!important;padding:8px 9px!important;border:1px solid #d8cbb5!important;border-radius:10px!important;background:#fff!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;font:16px/1.25 system-ui!important;transition:box-shadow .18s,border-color .18s}
      html body .hoe-enquiry-modern .hoe-lead-form :is(input:not([type=checkbox]),select,textarea):focus{outline:2px solid #b85222!important;outline-offset:1px;box-shadow:0 0 0 3px #f28b4526!important}
      html body .hoe-enquiry-modern .hoe-lead-more{border:1px solid #d8cbb5!important;border-radius:10px!important;background:#fcf7ee!important}
      html body .hoe-enquiry-modern .hoe-lead-consent{padding:10px!important;background:#f5ecdc!important;border-radius:10px!important;align-items:center!important}
      
      html body .hoe-enquiry-modern .hoe-lead-submit,html body #contact#contact#contact .hoe-lead-section .hoe-lead-card.hoe-enquiry-modern .hoe-lead-submit{background:linear-gradient(150deg,#e97c32,#b4490e)!important;color:white!important;-webkit-text-fill-color:white!important;border:0!important;border-radius:14px!important;box-shadow:0 5px 13px #bb5a2533!important;min-height:48px!important;font:750 13px/1.3 system-ui!important;padding:11px 12px 11px 36px!important;transition:transform .16s}
      html body .hoe-enquiry-modern .hoe-lead-submit:active:not(:disabled){transform:scale(.98)}
      .hoe-enquiry-modern .hoe-enquiry-wa-wrap{display:none}
      .hoe-enquiry-modern .hoe-lead-submit::before{content:"";display:inline-block;vertical-align:-4px;width:19px;height:19px;margin:0 7px 0 -20px;background:currentColor;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2a10 10 0 0 0-8.65 15.02L2 22l5.12-1.33A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 0 1 0 16.4 8.14 8.14 0 0 1-4.3-1.22l-.32-.2-2.83.74.75-2.75-.22-.35A8.2 8.2 0 0 1 12 3.8Zm-3.54 3.4c-.2-.45-.4-.46-.62-.46h-.52c-.18 0-.46.07-.7.33-.24.26-.92.9-.92 2.2s.95 2.57 1.08 2.75c.13.18 1.85 2.97 4.57 4.05 2.26.9 2.72.72 3.21.68.49-.05 1.58-.65 1.8-1.28.22-.63.22-1.17.15-1.28-.07-.11-.25-.18-.52-.32-.26-.13-1.55-.76-1.8-.85-.24-.09-.42-.13-.6.14-.17.27-.68.85-.83 1.03-.15.18-.3.2-.56.07-.26-.02-1.1-.41-2.09-1.3-.78-.7-1.31-1.55-1.47-1.81-.15-.26-.01-.4.12-.53.12-.12.26-.31.4-.46.13-.15.17-.26.26-.44.09-.18.04-.33-.02-.46Z'/%3E%3C/svg%3E") center/contain no-repeat}
      .hoe-enquiry-progress{display:grid;grid-template-columns:1fr auto;gap:6px;font:650 12px system-ui;color:#14283e;padding:10px 16px;margin:0 -16px 12px;background:#f3ead9}
      .hoe-enquiry-track{grid-column:1/-1;background:#ded3c3;border-radius:12px;height:5px;overflow:hidden}.hoe-enquiry-track i{display:block;height:100%;background:#bd541a;transition:width .22s ease}
      .hoe-enquiry-section-title{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin:3px 0 10px;font:750 11px system-ui;letter-spacing:.08em;text-transform:uppercase;color:#14283e}
      .hoe-enquiry-section-title svg{width:28px;height:28px;padding:4px;border-radius:9px;box-sizing:border-box;fill:none;stroke:#14283e;stroke-width:2.25;stroke-linecap:round;stroke-linejoin:round;background:#f2ebdc;flex-shrink:0;opacity:1}.hoe-enquiry-trip svg{background:#f2ebdc;stroke:#14283e}
      html body .hoe-enquiry-modern .hoe-checkout-quote{background:#f5ecdc!important;color:#14283e!important;border-color:#d8cbb5!important}.hoe-enquiry-modern .hoe-checkout-quote :is(strong,small,.hoe-quote-title,.hoe-quote-save){color:#14283e!important}
      html body .hoe-enquiry-modern :is(.hoe-person-stepper button,.hoe-quote-retry){background:#14283e!important;color:#fff!important;border-color:#14283e!important;border-radius:9px!important}
      html body #hoeWhatsAppLeadDialog#hoeWhatsAppLeadDialog{width:min(calc(100% - 24px),480px)!important;max-height:calc(100dvh - 24px)!important;box-sizing:border-box!important;padding:0!important;margin:auto!important;border:1px solid #d8cbb5!important;border-radius:18px!important;background:#fffdf9!important;color:#14283e!important;overflow:auto!important}
      html body #hoeWhatsAppLeadDialog .hoe-lead-section{padding:0!important;margin:0!important;border:0!important;background:none!important}
      html body #hoeWhatsAppLeadDialog .hoe-lead-close{position:absolute!important;top:10px!important;right:10px!important;z-index:5!important;width:44px!important;height:44px!important;padding:0!important;border-radius:50%!important;background:#fffdf9!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;font:750 22px system-ui!important}
      html body #hoeWhatsAppLeadDialog .hoe-lead-copy{padding-right:58px!important}
      html body #hoeWhatsAppLeadDialog[open]{animation:hoeEnquiryOpen .25s ease-out both}

      /* Full-width enquiry hero: preserve explicit catalogue photography, with a readable navy fade. */
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-lead-copy{position:relative!important;isolation:isolate!important;box-sizing:border-box!important;min-height:210px!important;padding:0!important;background:#14283e!important;text-align:left!important;overflow:hidden!important;display:flex!important;align-items:center!important;width:100%!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-lead-copy::after{z-index:1!important;inset:0!important;background:linear-gradient(90deg,#14283ef5 0%,#14283edb 32%,#14283e9e 52%,#14283e33 75%,#14283e00 100%)!important;pointer-events:none}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-hero-img:not([hidden]){inset:0!important;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover!important;object-position:center 65%!important;z-index:0!important;filter:none!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-heading{position:relative!important;z-index:2!important;--hoe-enquiry-heading-padding:24px 28px;display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:9px!important;width:76%!important;max-width:580px!important;min-width:0!important;margin:0!important;text-align:left!important;overflow-wrap:break-word!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-heading :is(h2,p,.hoe-lead-eyebrow,.hoe-enquiry-context){opacity:1!important;visibility:visible!important;text-shadow:0 1px 5px #14283e!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-heading .hoe-lead-eyebrow{display:flex!important;align-items:center!important;gap:5px!important;color:#ffb27f!important;-webkit-text-fill-color:#ffb27f!important;font:750 10px/1.4 system-ui!important;letter-spacing:.06em!important;margin:0!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-lead-eyebrow svg{width:16px!important;height:16px!important;flex:none!important;color:#ffb27f!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-heading h2{color:#f5ecdc!important;-webkit-text-fill-color:#f5ecdc!important;font:800 clamp(21px,4.8vw,30px)/1.16 system-ui!important;margin:0!important;max-width:100%!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-heading p{color:#f5ecdc!important;-webkit-text-fill-color:#f5ecdc!important;font:500 13px/1.55 system-ui!important;margin:0!important;max-width:42ch!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-context{color:#ffe8c9!important;-webkit-text-fill-color:#ffe8c9!important;font:750 clamp(14px,3.8vw,19px)/1.3 system-ui!important;border-left:3px solid #f28b45!important;padding:2px 0 2px 10px!important;margin:3px 0 0!important;max-width:100%!important;overflow-wrap:anywhere!important}
      html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-section-title{color:#14283e!important;-webkit-text-fill-color:#14283e!important;opacity:1!important;visibility:visible!important;text-shadow:none!important}
      html body #hoeWhatsAppLeadDialog .hoe-enquiry-heading{--hoe-enquiry-heading-padding:20px 48px 20px 20px;width:100%!important;max-width:580px!important}
      @media(max-width:760px){html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-lead-copy{min-height:0!important}html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-heading{--hoe-enquiry-heading-padding:20px 18px;width:100%!important;max-width:100%!important;gap:9px!important}html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-lead-copy::after{background:linear-gradient(90deg,#14283ef5 0%,#14283edb 45%,#14283e88 100%)!important}html body #hoeWhatsAppLeadDialog .hoe-enquiry-heading{--hoe-enquiry-heading-padding:18px 48px 18px 18px}}
      @media(max-width:350px){html body .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-enquiry-heading{--hoe-enquiry-heading-padding:16px 14px}html body #hoeWhatsAppLeadDialog .hoe-enquiry-heading{--hoe-enquiry-heading-padding:16px 44px 16px 14px}}
      @media(max-height:480px){html body #hoeWhatsAppLeadDialog .hoe-lead-card.hoe-enquiry-modern.hoe-enquiry-modern .hoe-lead-copy{min-height:0!important}html body #hoeWhatsAppLeadDialog .hoe-enquiry-heading{--hoe-enquiry-heading-padding:12px 48px 12px 18px}}

      @keyframes hoeEnquiryOpen{from{opacity:0;transform:translateY(8px) scale(.99)}to{opacity:1;transform:none}}
      @keyframes hoeEnquiryFade{from{opacity:0}to{opacity:1}}
      @media(prefers-reduced-motion:reduce){#hoeWhatsAppLeadDialog,.hoe-enquiry-modern *{animation:none!important;transition:none!important}}
`;

    // From Uiverse.io by vishnupprajapat - https://uiverse.io/vishnupprajapat/wicked-catfish-29
    // MIT License, Copyright (c) vishnupprajapat
    const consentCheckboxCSS = `
@layer hoeUiverseCheckbox {
html:root body .hoe-lead-form label.hoe-lead-consent{position:relative!important;display:flex!important;align-items:center!important;gap:9px!important;cursor:pointer;outline:none!important}
html:root body .hoe-lead-form label.hoe-lead-consent>input[type="checkbox"]{position:absolute!important;left:10px!important;top:50%!important;margin:0!important;padding:0!important;width:18px!important;height:18px!important;min-height:0!important;max-height:18px!important;opacity:0!important;clip-path:inset(50%)!important;outline:none!important;box-shadow:none!important;transform:translateY(-50%)!important;animation:none!important}
html:root body .hoe-lead-form label.hoe-lead-consent>.hoe-consent-checkmark{display:inline-grid!important;place-items:center!important;position:relative!important;box-sizing:border-box!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;flex:0 0 18px!important;margin:0!important;padding:0!important;border:1px solid #9098a9!important;border-radius:3px!important;background:#fff!important;box-shadow:none!important;outline:none!important;transition:border-color .2s ease,background-color .2s ease!important}
html:root body .hoe-lead-form label.hoe-lead-consent>.hoe-consent-checkmark>svg{position:relative!important;display:block!important;width:12px!important;height:10px!important;overflow:visible!important;fill:none!important;stroke:#fff!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important;stroke-dasharray:16px!important;stroke-dashoffset:16px;transition:stroke-dashoffset .3s ease .1s}
html:root body .hoe-lead-form label.hoe-lead-consent>.hoe-consent-checkmark::before{content:"";position:absolute;inset:0;border-radius:50%;background:#506eec;transform:scale(0);opacity:1;pointer-events:none}
html:root body .hoe-lead-form label.hoe-lead-consent>input:checked+.hoe-consent-checkmark{background:#506eec!important;border-color:#506eec!important;animation:hoe-consent-wave-46 .4s ease!important}
html:root body .hoe-lead-form label.hoe-lead-consent>input:checked+.hoe-consent-checkmark>svg{stroke-dashoffset:0}
html:root body .hoe-lead-form label.hoe-lead-consent>input:checked+.hoe-consent-checkmark::before{transform:scale(3.5);opacity:0;transition:transform .6s ease,opacity .6s ease}
html:root body .hoe-lead-form label.hoe-lead-consent>input:focus-visible+.hoe-consent-checkmark{box-shadow:inset 0 0 0 2px #14283e!important}
html:root body .hoe-lead-form label.hoe-lead-consent>input:disabled+.hoe-consent-checkmark{opacity:.5!important;animation:none!important}
@media(hover:hover){html:root body .hoe-lead-form label.hoe-lead-consent:hover>.hoe-consent-checkmark{border-color:#506eec!important}}
html:root body .hoe-lead-form :is(button,a[role="button"]):focus:not(:focus-visible){outline:none!important;outline-offset:0!important}
@keyframes hoe-consent-wave-46{50%{transform:scale(.9)}}
@media(prefers-reduced-motion:reduce){html:root body .hoe-lead-form label.hoe-lead-consent .hoe-consent-checkmark,html:root body .hoe-lead-form label.hoe-lead-consent .hoe-consent-checkmark::before,html:root body .hoe-lead-form label.hoe-lead-consent .hoe-consent-checkmark svg{animation:none!important;transition:none!important}}
@media(forced-colors:active){html:root body .hoe-lead-form label.hoe-lead-consent>input[type="checkbox"]{position:static!important;opacity:1!important;clip-path:none!important;transform:none!important;appearance:auto!important}html:root body .hoe-lead-form label.hoe-lead-consent>.hoe-consent-checkmark{display:none!important}}
}
`;
    style.textContent += consentCheckboxCSS;
    document.head.appendChild(style);
    // Insert the scoped important layer before legacy sitewide themes.
    const glassStyle=document.createElement("style");
    glassStyle.id="hoe-enquiry-glass-20261216";
    glassStyle.textContent=`
@layer hoeEnquiryGlass {
  /* One backdrop-filter per surface; nested controls use lightweight translucent highlights. */
  #hoeWhatsAppLeadDialog, .hoe-lead-card.hoe-enquiry-modern {
    color-scheme:light!important;
    background:linear-gradient(145deg,rgba(255,255,255,.89),rgba(242,234,217,.76))!important;
    border:1px solid rgba(255,255,255,.86)!important;
    border-radius:24px!important;
    box-shadow:0 22px 64px rgba(20,40,62,.25),inset 0 1px 0 rgba(255,255,255,.94)!important;
  }
  #hoeWhatsAppLeadDialog {--hoe-select-trigger-filter:none;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:linear-gradient(145deg,#fffdf8,#eee6d7)!important;overflow:auto!important;overscroll-behavior:contain;max-height:calc(100dvh - 24px)!important;-webkit-overflow-scrolling:touch;scroll-behavior:auto!important}
  #hoeWhatsAppLeadDialog::backdrop {background:rgba(20,40,62,.56)!important;backdrop-filter:blur(4px)!important;-webkit-backdrop-filter:blur(4px)!important}
  #hoeWhatsAppLeadDialog[open],#hoeWhatsAppLeadDialog .hoe-enquiry-hero-img{animation:none!important;transition:none!important}
  #hoeWhatsAppLeadDialog :is(input,select,textarea,.hoe-lead-submit,.hoe-enquiry-track i){transition:none!important}
  @media (pointer:coarse),(max-width:760px){
    #hoeWhatsAppLeadDialog::backdrop{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(20,40,62,.62)!important}
    #hoeWhatsAppLeadDialog :is(.hoe-enquiry-progress,.hoe-lead-grid,.hoe-lead-more,.hoe-lead-consent,.hoe-checkout-quote){box-shadow:inset 0 1px 0 #ffffffd9!important}
    #hoeWhatsAppLeadDialog .hoe-lead-submit{box-shadow:inset 0 1px 0 #ffffffd9!important}
  }
  #hoeWhatsAppLeadDialog .hoe-lead-card.hoe-enquiry-modern {background:transparent!important;border:0!important;box-shadow:none!important;border-radius:inherit!important}
  .hoe-enquiry-modern .hoe-lead-form {background:transparent!important;padding:12px 14px 16px!important}
  .hoe-enquiry-modern .hoe-enquiry-progress {margin:0 0 12px!important;padding:11px 12px!important}
  .hoe-enquiry-modern :is(.hoe-enquiry-progress,.hoe-lead-grid,.hoe-lead-more,.hoe-lead-consent,.hoe-checkout-quote) {
    background:linear-gradient(145deg,rgba(255,255,255,.77),rgba(245,236,220,.46))!important;
    border:1px solid rgba(255,255,255,.92)!important;border-radius:16px!important;
    box-shadow:0 4px 14px rgba(20,40,62,.08),inset 0 1px 0 rgba(255,255,255,.85)!important;
  }
  .hoe-enquiry-modern .hoe-lead-grid {padding:12px!important;gap:5px 10px!important;margin:0 0 12px!important}
  .hoe-enquiry-modern .hoe-lead-more .hoe-lead-grid {background:transparent!important;border:0!important;box-shadow:none!important;padding:8px 0 0!important;margin:0!important}
  .hoe-enquiry-modern .hoe-lead-more {padding:12px!important;margin:0 0 10px!important}
  .hoe-enquiry-modern .hoe-lead-consent {margin:10px 0!important;padding:12px!important}
  .hoe-enquiry-modern .hoe-enquiry-section-title svg {background:linear-gradient(145deg,rgba(255,255,255,.88),rgba(242,234,217,.52))!important;border:1px solid rgba(255,255,255,.88)!important;box-shadow:0 2px 7px rgba(20,40,62,.10)!important;border-radius:10px!important}
  .hoe-enquiry-modern .hoe-lead-form :is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea) {
    background:linear-gradient(155deg,rgba(255,255,255,.92),rgba(255,250,240,.55))!important;
    border:1px solid rgba(20,40,62,.20)!important;border-radius:12px!important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.97),0 3px 8px rgba(20,40,62,.07)!important;
    color:#14283e!important;-webkit-text-fill-color:#14283e!important;min-height:44px!important;
  }
  .hoe-enquiry-modern .hoe-lead-form :is(input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea):focus {border-color:#b85222!important;box-shadow:inset 0 0 0 1px #b85222!important;outline:none!important}
  .hoe-enquiry-modern .hoe-lead-form select option {background:#fcf9f2;color:#14283e}
  .hoe-enquiry-modern .hoe-lead-form :is(input,textarea)::placeholder {color:#536477!important;-webkit-text-fill-color:#536477!important;opacity:1!important}
  .hoe-enquiry-modern .hoe-enquiry-track {background:rgba(20,40,62,.12)!important;border-radius:99px!important;box-shadow:inset 0 1px 3px rgba(20,40,62,.12)!important;height:6px!important}
  .hoe-enquiry-modern .hoe-enquiry-track i {background:linear-gradient(90deg,#b85222,#f28b45)!important;border-radius:99px!important}
  #hoeWhatsAppLeadDialog .hoe-lead-close,.hoe-enquiry-modern :is(.hoe-person-stepper button,.hoe-quote-retry) {background:linear-gradient(145deg,rgba(255,255,255,.96),rgba(245,236,220,.78))!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border:1px solid rgba(255,255,255,.94)!important;box-shadow:0 4px 12px rgba(20,40,62,.16),inset 0 1px 0 #fff!important}
  .hoe-enquiry-modern .hoe-lead-submit {background:linear-gradient(155deg,#ffd1ad 0%,#f28b45 52%,#e77c39 100%)!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border:1px solid rgba(255,255,255,.75)!important;border-radius:14px!important;box-shadow:0 7px 16px rgba(154,66,21,.19),inset 0 1px 0 rgba(255,255,255,.84)!important;transform:none!important}
  .hoe-enquiry-modern .hoe-lead-submit::before {background:currentColor!important}
  .hoe-enquiry-modern :is(.hoe-lead-submit,.hoe-person-stepper button,.hoe-quote-retry):active:not(:disabled) {box-shadow:inset 0 2px 5px rgba(20,40,62,.19)!important;transform:none!important}
  .hoe-enquiry-modern :is(button,summary):focus-visible,#hoeWhatsAppLeadDialog .hoe-lead-close:focus-visible {outline:2px solid #9a4215!important;outline-offset:2px!important}
  .hoe-enquiry-modern label.hoe-lead-consent>input:not(:checked)+.hoe-consent-checkmark {background:linear-gradient(145deg,#fff,rgba(245,236,220,.6))!important}
  .hoe-enquiry-modern label.hoe-lead-consent>input:checked+.hoe-consent-checkmark {background:#14283e!important;border-color:#14283e!important}
  @media(max-width:480px){.hoe-enquiry-modern .hoe-lead-form{padding:10px 10px 14px!important}.hoe-enquiry-modern .hoe-lead-grid{padding:10px!important;gap:4px 8px!important}}
  @media(prefers-reduced-transparency:reduce),(forced-colors:active){#hoeWhatsAppLeadDialog,.hoe-lead-card.hoe-enquiry-modern{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#fcf9f2!important}#hoeWhatsAppLeadDialog::backdrop{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.hoe-enquiry-modern :is(.hoe-lead-grid,.hoe-lead-more,.hoe-lead-consent,.hoe-enquiry-progress){background:#fcf9f2!important}}
}
`;
    document.head.prepend(glassStyle);
  }
  function mount() {
    if (document.getElementById("hoeWebsiteLeadForm")) return;
    // The dedicated planner uses its context-aware CTA and the existing consent-based modal.
    if (/^\/build-your-trip\/?$/.test(location.pathname)) return;
    // The cab landing page already opens its transport enquiry from the quote buttons.
    if (/^\/spiti-valley-taxi-service\/(?:index\.html)?$/.test(location.pathname)) return;
    const form = formMarkup();
    if (location.pathname === "/" || location.pathname === "/index.html") {
      const contact = document.getElementById("contact");
      const intro = contact?.querySelector("p");
      if (!contact || !intro) return;
      intro.insertAdjacentHTML("afterend", form);
    } else {
      const cta = document.querySelector(".article .cta");
      if (!cta) return;
      cta.insertAdjacentHTML("beforebegin", form);
    }
    addStyles();
    bind(document.getElementById("hoeWebsiteLeadForm"));
    hoeEnquiryDesign(document.getElementById("hoeWebsiteLeadForm"));
  }
  // Optional analytics must never interrupt a confirmed CRM save or WhatsApp continuation.
  function trackEnquiry(event, parameters) {
    try { window.HOEAnalytics?.track(event, parameters); } catch (_) {}
  }
  function enquiryAcquisition() {
    const unknown={channel:"unknown",landing:"/"};
    try {
      const a=window.HOEAnalytics?.getAcquisition?.();
      if(!a)return unknown;
      const known=/^(google_business_profile|google_search|bing_search|instagram|facebook|chatgpt|gemini|perplexity|claude|copilot|grok|deepseek|you_ai|tripoto|whatsapp|travel_referral|pinterest|quora|paid_campaign|other_campaign|referral|unknown)$/;
      return {channel:typeof a.channel==="string"&&known.test(a.channel)?a.channel:"unknown",
        landing:typeof a.landing==="string"&&/^\/[a-z0-9/_.-]{0,99}$/i.test(a.landing)&&!/\d{7,}/.test(a.landing)?a.landing:"/"};
    } catch (_) { return unknown; }
  }
  function groupPreferenceLines(values){
 const sharing=String(values.get("groupSharing")||"");
 const flex=String(values.get("groupFlex")??"");
 const budget=String(values.get("groupBudget")||"");
 const lines=[];
 if(sharing==="Yes"||sharing==="No")lines.push("Group sharing: "+sharing);
 if(sharing==="Yes"&&["0","1","3","5","7"].includes(flex))lines.push("Date flexibility days: "+flex);
 if(/^[1-9]\d{0,6}$/.test(budget)&&Number(budget)<=1000000)lines.push("Group budget per person: "+budget);
 return lines;
}
  function bind(formElement) {
    if(!formElement || formElement.dataset.bound)return;
    formElement.dataset.bound="1";
    // Measure enquiry intent without reading, storing or transmitting contact fields.
    let intentTracked=false;
    formElement.addEventListener("change", event => {
      if(intentTracked||formElement.dataset.submitting==="true"||!["destination","departureId","persons","travelDate","startCity","sharing","service"].includes(event.target?.name))return;
      intentTracked=true;
      const a=enquiryAcquisition();
      const path=/^\/[a-z0-9/_.-]{0,99}$/i.test(location.pathname)&&!/\d{7,}/.test(location.pathname)?location.pathname:"/";
      trackEnquiry("enquiry_form_start",{form_name:"website_enquiry",page_path:path,acquisition_channel:a.channel,acquisition_landing:a.landing});
    });
    if(formElement.dataset.promoForm==="true"){formElement.elements.destination.addEventListener("change",()=>renderReviewDates(formElement));formElement.elements.departureId.addEventListener("change",()=>updatePromoSelection(formElement));formElement.elements.sharing.addEventListener("change",()=>updatePromoSelection(formElement));formElement.elements.startCity.addEventListener("change",()=>updatePromoSelection(formElement));formElement.elements.persons.addEventListener("input",()=>updatePromoSelection(formElement));formElement.querySelectorAll("[data-person-step]").forEach(b=>b.addEventListener("click",()=>{if(formElement.dataset.submitting==="true")return;const input=formElement.elements.persons;const current=Number(input.value);input.value=String(Math.min(100,Math.max(1,(Number.isInteger(current)&&current>=1?current:1)+Number(b.dataset.personStep))));updatePromoSelection(formElement);}));formElement.elements.travelDate.readOnly=true;formElement.elements.tourDays.readOnly=true;formElement.querySelector(".hoe-quote-retry")?.addEventListener("click",()=>populatePromoPackages(formElement));if(formElement.dataset.inlineQuote==="true")populatePromoPackages(formElement,"","");}
    const isAllQuote=formElement.dataset.allQuote==="true";
    if(isAllQuote){
      const e=formElement.elements;
      e.destination.addEventListener("change",()=>updateAllQuote(formElement,true));
      for(const field of [e.departureId,e.startCity,e.dropCity,e.sharing,e.travelDate])field.addEventListener("change",()=>updateAllQuote(formElement));
      e.persons.addEventListener("input",()=>updateAllQuote(formElement));
      formElement.querySelectorAll("[data-person-step]").forEach(b=>b.addEventListener("click",()=>{if(formElement.dataset.submitting==="true")return;e.persons.value=String(Math.min(100,Math.max(1,(Number(e.persons.value)||1)+Number(b.dataset.personStep))));updateAllQuote(formElement);}));
      formElement.querySelector(".hoe-quote-retry").addEventListener("click",()=>initAllQuote(formElement));
      initAllQuote(formElement).then(()=>hoeEnquiryDesign(formElement));
    }
    const isPersonal=formElement.dataset.personalPromo==="true";
    if(isPersonal){formElement.elements.destination.addEventListener("change",()=>renderQuoteDates(formElement));formElement.elements.departureId.addEventListener("change",()=>updatePersonalQuote(formElement));formElement.elements.persons.addEventListener("input",()=>updatePersonalQuote(formElement));formElement.querySelector(".hoe-quote-retry").addEventListener("click",()=>initPersonalQuote(formElement));initPersonalQuote(formElement);}
    const dateInput = formElement.querySelector('[name="travelDate"]');
    dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
    formElement.addEventListener("submit", async event => {
      event.preventDefault();
      const status = formElement.querySelector(".hoe-lead-status");
      const button = formElement.querySelector(".hoe-lead-submit");
      if (button.disabled || !formElement.reportValidity()) return;
      formElement.querySelector(".hoe-lead-fallback")?.remove();
      const values = new FormData(formElement);
      const name = String(values.get("name") || "").trim();
      const phone = String(values.get("phone") || "").replace(/\D/g,"");
      let destination = String(values.get("destination") || "").trim();
      let allSelected=null;
      if(isAllQuote){
        const {pack,departure}=allQuoteSelection(formElement),count=Number(values.get("persons"));
        if(!pack||!Number.isInteger(count)||count<1||count>100||!values.get("startCity")||!values.get("dropCity")||!values.get("sharing")||(pack.kind==="fixed"&&(!departure?.start||departure.seats<count||values.get("startCity")!==values.get("dropCity")))){status.textContent="Choose valid tour options before submitting.";return;}
        allSelected={pack,departure};destination=pack.title;
      }
      let personal=null;
      if(isPersonal){
        const {pack,departure}=personalSelection(formElement),count=Number(values.get("persons"));
        if(!pack||!departure||!Number.isInteger(count)||count<1||count>departure.seats||!departure.start){status.textContent="Choose a currently available departure and valid traveller count.";return;}
        personal={pack,departure};destination=pack.title;
      }
      const isPromo=formElement.dataset.promoForm==="true";
      const reviewPack=isPromo?reviewState.get(formElement)?.find(p=>p.id===formElement.elements.destination.value):null;
      const selectedPromo=reviewPack?.choices.find(d=>d.id===formElement.elements.departureId.value)||null;
      if(isPromo&&reviewPack)destination=reviewPack.title;
      if(isPromo&&(!selectedPromo||!selectedPromo.start||!Number.isInteger(Number(values.get("persons")))||Number(values.get("persons"))<1||Number(values.get("persons"))>100||selectedPromo.seats<Number(values.get("persons")))){status.textContent="Please choose an available departure and valid group size.";return;}
      const persons = Number(values.get("persons"));
      const travelDate = String(allSelected?.departure?allSelected.departure.start:personal?personal.departure.start:isPromo?selectedPromo.start:values.get("travelDate") || "");
      const startCity = String(values.get("startCity") || "").trim() || "Not decided";
      const budget = isPromo?(17000+(values.get("sharing")==="Double"?1000:0)+(startCity==="Delhi"?2000:0))*persons:Number(values.get("budget") || 0);
      if(!Number.isFinite(budget)||budget<0||budget>50000000)return;
      const homeCity = String(values.get("homeCity") || "").replace(/[\r\n]+/g," ").trim().slice(0,80);
      const tourDays = personal&&personal.departure.end?String(Math.round((Date.parse(personal.departure.end+"T00:00:00Z")-Date.parse(personal.departure.start+"T00:00:00Z"))/86400000)+1):String(values.get("tourDays") || "").trim();
      const service = String(values.get("service") || "Not decided");
      const dropCity = isPromo?startCity:String(values.get("dropCity") || "").trim();
      const requirements = String(values.get("requirements") || "").trim();
      const context = allSelected?("Tour package: "+allSelected.pack.title+" | Catalogue ID: "+allSelected.pack.id+(allSelected.departure?" | Departure ID: "+allSelected.departure.id+" | Dates: "+allSelected.departure.label:"")+" | Room sharing: "+values.get("sharing")+" | Quotation on request").slice(0,1500):personal?("Promotional package: "+personal.pack.title+" | Package ID: "+personal.pack.id+" | Departure ID: "+personal.departure.id+" | Dates: "+personal.departure.label):String(formElement.dataset.regularForm==="true"?"Travel package: "+destination:formElement.dataset.enquiryContext || "").slice(0,1500);
      const acquisition = enquiryAcquisition();
      const enquiryPath = /^\/[a-z0-9/_.-]{0,99}$/i.test(location.pathname) && !/\d{7,}/.test(location.pathname) ? location.pathname : "/";
      const sourceDetails = "Website lead form · Channel: " + acquisition.channel + " · Landing: " + acquisition.landing + " · Enquiry: " + enquiryPath;
      const groupPreferences=groupPreferenceLines(values);
      const notes = ["Home city: "+(homeCity||"Not provided"),"Starting city: "+startCity, "Tour days: "+(tourDays||"Flexible"),"Service: "+service,"Budget: "+(budget ? "INR "+budget : "Not decided"),"Drop: "+(dropCity||"Not decided"),"Requirements: "+(requirements||"Not specified"),"Enquiry page: "+enquiryPath,"Selected enquiry: "+(context||"General website enquiry"),...groupPreferences].join("\n");
      const message = [
        "Hello Himalayan Odyssey Expedition,",
        "I have submitted a trip enquiry through your website.",
        "Name: " + name,
        "WhatsApp: +91 " + phone,
        "Destination / package: " + destination,
        "Travel date: " + (travelDate || "Flexible"),
        ...(personal?[ "Departure dates: "+personal.departure.label ]:isPromo&&selectedPromo?[ "Departure dates: "+reviewDateLabel(selectedPromo.start,selectedPromo.end||isoOffset(selectedPromo.start,7)) ]:[]),
        "Travellers: " + persons,
        "Home city: " + (homeCity || "Not provided"),
        "Starting city: " + startCity,
        "Tour duration: " + (tourDays ? tourDays + " days" : "Flexible"),
         "Service: " + service,
        "Total budget: " + (budget ? "INR "+budget : "Not decided"),
        "Drop: " + (dropCity || "Not decided"),
        "Requirements: " + (requirements || "Not specified"),
        ...(context ? ["Selected enquiry: " + context] : []),
        ...groupPreferences,
        "Please share the suitable itinerary and quotation."
      ].join("\n");
      const whatsappUrl = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(message);

      button.disabled = true;
      formElement.dataset.submitting="true";
      button.textContent = "Submitting enquiry…";
      if(isPersonal||isPromo){formElement.elements.destination.disabled=true;formElement.elements.departureId.disabled=true;formElement.elements.persons.disabled=true;if(isPromo){formElement.elements.startCity.disabled=true;formElement.elements.sharing.disabled=true;}}
      status.dataset.state = "";
      status.textContent = "Saving your enquiry securely…";
      let saved = false;
      let availabilityChecked = !personal && !isPromo && !allSelected;
      const controller = new AbortController();
      let timeout;
      try {
        if(allSelected){
          const fresh=await fetchAllQuoteCatalogue(),pack=fresh.items.find(p=>p.id===allSelected.pack.id);
          const departure=pack?.choices.find(d=>d.id===allSelected.departure?.id);
          if(!pack||(pack.kind==="fixed"&&(!departure||departure.start!==allSelected.departure.start||departure.end!==allSelected.departure.end||departure.seats<persons)))throw Error("Catalogue changed");
        }
        if(personal){const fresh=await fetchQuoteCatalogue();const match=fresh.find(p=>p.id===personal.pack.id)?.choices.find(d=>d.id===personal.departure.id);if(!match||match.start!==personal.departure.start||match.end!==personal.departure.end||match.seats<persons){quoteState.set(formElement,fresh);formElement.dataset.submitting="false";formElement.elements.destination.disabled=false;formElement.elements.persons.disabled=false;renderQuoteDates(formElement);button.textContent="Submit enquiry & continue to WhatsApp";status.dataset.state="error";status.textContent="Availability has changed. Please select another departure or reduce travellers.";return;}}
        if(isPromo){const fresh=await loadPromoCatalogue(reviewPack.id);const match=fresh?.choices.find(d=>d.id===selectedPromo.id);if(!match||match.start!==selectedPromo.start||match.end!==selectedPromo.end||match.seats<persons){formElement.dataset.submitting="false";formElement.elements.persons.disabled=false;formElement.elements.startCity.disabled=false;formElement.elements.sharing.disabled=false;button.textContent="Submit enquiry & continue to WhatsApp";await populatePromoPackages(formElement,selectedPromo.id,reviewPack.id);status.dataset.state="error";status.textContent="Availability has changed. Please choose a valid departure again.";return;}}
        availabilityChecked = true;
        // Availability revalidation has its own network checks; budget the CRM save separately.
        timeout = window.setTimeout(() => controller.abort(), 10000);
        const response = await fetch(SUPABASE_URL + "/functions/v1/submit-website-enquiry", {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY },
          body: JSON.stringify({
            name, phone, destination, persons, travelDate,
            budget, sourceDetails,
            notes, website: String(values.get("website") || "")
          })
        });
        const result = await response.json().catch(() => ({}));
        saved = response.ok && result.saved === true;
      } catch (_) {
        saved = false;
      } finally {
        if(timeout!==undefined)window.clearTimeout(timeout);
      }
      if (!availabilityChecked && isAllQuote) {formElement.dataset.submitting="false";button.textContent="Submit enquiry & continue to WhatsApp";await initAllQuote(formElement);status.dataset.state="error";status.textContent="Could not verify the selected package or departure. Please select again.";return;}
      if (!availabilityChecked) {
        formElement.dataset.submitting="false";
        formElement.elements.destination.disabled=false;
        formElement.elements.persons.disabled=false;
        if(isPromo){formElement.elements.startCity.disabled=false;formElement.elements.sharing.disabled=false;await populatePromoPackages(formElement,selectedPromo.id,reviewPack.id);}
        else {await initPersonalQuote(formElement);}
        button.textContent="Submit enquiry & continue to WhatsApp";
        status.dataset.state="error";
        status.textContent="Could not verify current seats. Check availability and select your departure again before submitting.";
        trackEnquiry("promo_availability_check_failed",{page_path:enquiryPath});
        return;
      }
      if (saved && !String(values.get("website") || "").trim()) trackEnquiry("generate_lead", { form_name: "website_enquiry", page_path: enquiryPath, acquisition_channel: acquisition.channel, acquisition_landing: acquisition.landing });
      else if (!saved) trackEnquiry("enquiry_whatsapp_fallback", { page_path: location.pathname });
      status.dataset.state = saved ? "success" : "error";
      status.textContent = saved ? "Enquiry saved. Continue to WhatsApp and tap Send to share your enquiry." : formElement.dataset.cabEnquiry==="true" ? "Could not confirm your enquiry was saved. Please retry." : "We could not confirm your enquiry was saved. Please retry, or contact us directly on WhatsApp.";
      button.textContent = saved ? "Enquiry submitted" : "Retry enquiry";
      if (!saved) {
        formElement.dataset.submitting="false";
        button.disabled = false;
        if(isPersonal||isPromo){formElement.elements.destination.disabled=false;formElement.elements.departureId.disabled=false;formElement.elements.persons.disabled=false;if(isPromo){formElement.elements.startCity.disabled=false;formElement.elements.sharing.disabled=false;}}
      }
      if(!saved&&formElement.dataset.cabEnquiry==="true")return;
      // A real link also works when an automatic app handoff is blocked or the visitor returns.
      const continuation=document.createElement("a");
      continuation.className="hoe-lead-fallback";
      continuation.dataset.hoeDirect="1";
      continuation.textContent=saved?"Continue to WhatsApp (enquiry saved)":"Open WhatsApp without confirmed save";
      continuation.href=saved?whatsappUrl:"https://wa.me/"+PHONE+"?text="+encodeURIComponent(message.replace("I have submitted a trip enquiry through your website.","I would like to enquire about a trip through your website."));
      status.after(continuation);
      if(!saved)return;
      trackEnquiry("whatsapp_click", { form_name: "website_enquiry", page_path: enquiryPath });
      try { location.href=whatsappUrl; } catch (_) { /* The manual continuation remains available. */ }
    });
  }
  // Homepage: a swipe, cancelled touch, or synthetic click is not an enquiry.
  const guardHomeTouch = location.pathname === "/" || location.pathname === "/index.html";
  let touchGesture = null;
  let enquiryClick = null;
  if (guardHomeTouch) {
    window.addEventListener("pointerdown", event => {
      if (event.pointerType === "touch" && !event.isPrimary) {
        if (touchGesture) touchGesture.moved = true;
        return;
      }
      touchGesture = event.pointerType === "touch" && event.isPrimary
        ? { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, active: true }
        : null;
    }, {capture:true, passive:true});
    window.addEventListener("pointermove", event => {
      const g = touchGesture;
      if (g && g.active && event.pointerId === g.id &&
          Math.hypot(event.clientX - g.x, event.clientY - g.y) > 10) g.moved = true;
    }, {capture:true, passive:true});
    window.addEventListener("pointercancel", event => {
      if (touchGesture && event.pointerId === touchGesture.id) {
        touchGesture.moved = true;
        touchGesture.active = false;
        touchGesture.endedAt = performance.now();
      }
    }, {capture:true, passive:true});
    window.addEventListener("pointerup", event => {
      const g = touchGesture;
      if (g && event.pointerId === g.id) {
        if (Math.hypot(event.clientX - g.x, event.clientY - g.y) > 10) g.moved = true;
        g.active = false;
        g.endedAt = performance.now();
      }
    }, {capture:true, passive:true});
    window.addEventListener("scroll", () => {
      if (touchGesture && touchGesture.active) touchGesture.moved = true;
    }, {capture:true, passive:true});
  }
  function intentionalEnquiryClick(event) {
    const gesture = touchGesture;
    touchGesture = null;
    return event.isTrusted && (event.detail === 0 || !gesture || !gesture.moved || (!gesture.active && performance.now() - (gesture.endedAt || 0) > 1200));
  }
  function openEnquiry(rawUrl, options = {}) {
    let url;
    try{url=new URL(rawUrl,location.href)}catch(_){return false}
    if(!((url.hostname==="wa.me"&&url.pathname.replace(/\D/g,"")===PHONE)|| (url.hostname==="api.whatsapp.com"&&url.searchParams.get("phone")?.replace(/\D/g,"")===PHONE)))return false;
    if (guardHomeTouch && (!enquiryClick || enquiryClick.eventPhase === 0)) return true; // handled without redirect
    addStyles();
    let dialog=document.getElementById("hoeWhatsAppLeadDialog");
    if(dialog?.open)return true;
    // A completed enquiry must not disable future enquiries on this page.
    if(dialog?.querySelector(".hoe-lead-status")?.dataset.state==="success"){dialog.remove();dialog=null;}
    if(dialog&&!options.cabLabel&&dialog.querySelector("form")?.dataset.cabEnquiry==="true"){const prior=dialog.querySelector("form");if(prior.dataset.submitting==="true"&&prior.querySelector(".hoe-lead-status")?.dataset.state!=="success"){dialog.showModal();return true;}dialog.remove();dialog=null;}
    if(!dialog){dialog=document.createElement("dialog");dialog.id="hoeWhatsAppLeadDialog";dialog.className="hoe-lead-dialog";dialog.setAttribute("aria-labelledby","hoeLeadModalTitle");dialog.innerHTML='<button type="button" class="hoe-lead-close" aria-label="Close enquiry">×</button>'+formMarkup(true);document.body.appendChild(dialog);dialog.querySelector(".hoe-lead-close").onclick=()=>dialog.close();bind(dialog.querySelector("form"));}
    const f=dialog.querySelector("form");if(f.dataset.submitting==="true"){dialog.showModal();return true;}
    f.reset();const more=f.querySelector(".hoe-lead-more");if(more)more.open=false;f.querySelector(".hoe-lead-fallback")?.remove();f.querySelector(".hoe-lead-status").textContent="No payment is required to send an enquiry.";f.querySelector(".hoe-lead-status").dataset.state="";f.querySelector("button[type=submit]").textContent="Submit enquiry & continue to WhatsApp";
    const message=String(url.searchParams.get("text")||"");
    hoeEnquiryDesign(f,{...options,message,trigger:options.trigger||enquiryClick?.target?.closest?.("a,button")});
    if(options.cabLabel){
      f.dataset.cabEnquiry="true";
      dialog.querySelector("#hoeLeadModalTitle").textContent="Cab enquiry";
      dialog.querySelector(".hoe-lead-copy p").textContent=options.cabLabel+" · "+(options.cabSummary||"Confirm availability and rate");
      if(more)more.open=true;
    }

    if(currentRegular&&f.dataset.regularForm==="true"){
      const guests=Number(options.persons||message.match(/(?:travellers|guests|persons):\s*(\d{1,3})/i)?.[1]||1);if(Number.isInteger(guests)&&guests>=1&&guests<=100)f.elements.persons.value=String(guests);
      const date=message.match(/Travel date:\s*(\d{4}-\d{2}-\d{2})/i)?.[1];if(date){f.elements.travelDate.value=date;if(more)more.open=true;}
      hoeEnquiryDesign(f,{...options,message});if(!dialog.open)dialog.showModal();trackEnquiry("package_enquiry_open",{page_path:location.pathname,form_name:"regular_package_enquiry"});return true;
    }
    if(currentPromo&&f.dataset.promoForm==="true"){
      const guests=Number(options.persons||message.match(/(?:travellers|guests|persons):\s*(\d{1,3})/i)?.[1]||1);if(Number.isInteger(guests)&&guests>=1&&guests<=100)f.elements.persons.value=String(guests);
      f.elements.sharing.value=/Room sharing:\s*Double/i.test(message)?"Double":"Triple";
      f.elements.startCity.value=/^Delhi$/i.test(options.startCity||message.match(/Pickup & drop:\s*(Delhi|Chandigarh)/i)?.[1]||"")?"Delhi":"Chandigarh";
      f.elements.tourDays.value="8";
      const current=window.HOESelectedTrip?.get();
      if(!dialog.open)dialog.showModal();
      populatePromoPackages(f,current?.id||message.match(/Departure ID:\s*([a-f0-9-]{36})/i)?.[1]).then(()=>hoeEnquiryDesign(f,{...options,message}));trackEnquiry("promo_enquiry_open",{page_path:location.pathname,form_name:"promo_group_enquiry"});return true;
    }
    const text=(String(options.context||"")+" "+message+" "+location.pathname).toLowerCase();
    f.dataset.enquiryContext=message.slice(0,1500);
    const d=options.destination||[...destinations].sort((a,b)=>b.length-a.length).find(x=>x!=="Other / flexible destination"&&text.includes(x.toLowerCase()))||(text.includes("spiti")?"Spiti Valley":selectedDestination());
    if(d&&destinations.includes(d))f.elements.destination.value=d;
    if(options.service==="Group tour")f.elements.service.value="Group tour";
    else if(options.service==="Private / custom tour")f.elements.service.value="Private / custom tour";
    else if(options.service==="Cab / sightseeing")f.elements.service.value="Cab / sightseeing";
    else if(text.includes("cab")||text.includes("taxi")||text.includes("sightseeing"))f.elements.service.value="Cab / sightseeing";
    else if(text.includes("hotel")||text.includes("homestay")||text.includes("room"))f.elements.service.value="Hotel / homestay";
    else if(text.includes("private")||text.includes("custom")||options.service==="Private / custom tour")f.elements.service.value="Private / custom tour";
    else if(text.includes("group")||text.includes("winter spiti expedition"))f.elements.service.value="Group tour";
    else f.elements.service.value="Not decided";
    const days=options.days||message.match(/(?:Duration:\s*)?(\d{1,2})\s*(?:days?\b|D\b)/i)?.[1];
    if(days&&Number(days)<=60)f.elements.tourDays.value=days;
    const guests=options.persons||message.match(/(?:travellers|guests|persons|passengers):\s*(\d{1,3})/i)?.[1]||(/\b(?:one group seat|one seat|solo traveller)\b/i.test(message)?"1":/\b(?:two group seats|two seats|two travellers)\b/i.test(message)?"2":null);
    if(guests&&Number.isInteger(Number(guests))&&Number(guests)>=1&&Number(guests)<=100)f.elements.persons.value=guests;
    const date=options.travelDate||message.match(/(?:Dates?|Travel date):\s*(\d{4}-\d{2}-\d{2})/i)?.[1];
    if(date)f.elements.travelDate.value=date;
    if(options.startCity){const station=f.elements.startCity;const value=["Shimla","Chandigarh","Delhi"].find(place=>place.toLowerCase()===String(options.startCity).trim().toLowerCase());if(station&&value)station.value=value;}
    if(options.homeCity)f.elements.homeCity.value=String(options.homeCity).slice(0,80);
    if(more&&(options.cabLabel||f.elements.travelDate.value||f.elements.startCity.value||f.elements.homeCity.value||f.elements.tourDays.value))more.open=true;
    hoeEnquiryDesign(f,{...options,message,trigger:options.trigger||enquiryClick?.target?.closest?.("a,button")});
    if(!dialog.open){dialog.showModal();if(/^\/(?:kinnaur-spiti-group-tour-december-2026|new-year-winter-spiti-group-tour-2026-2027|winter-spiti-expedition-december-2026)\/$/.test(location.pathname)){try{const acq=window.HOEAnalytics?.getAcquisition?.()||{};trackEnquiry("promo_enquiry_open",{page_path:location.pathname,acquisition_channel:acq.channel||"unknown",acquisition_landing:acq.landing||"/",form_name:"website_enquiry"});}catch(_){}}}return true;
  }
  window.HOELeadCapture={open:openEnquiry};
  window.addEventListener("click",event=>{
    const a=event.target instanceof Element?event.target.closest("a[href]"):null;
    // Cab enquiry is bound directly by the public catalogue.
    if(event.target instanceof Element&&event.target.closest("button[data-hoe-cab-enquiry]"))return;
    if (guardHomeTouch) {
      enquiryClick = null;
      if (!intentionalEnquiryClick(event)) {
        if (a && !a.dataset.hoeDirect && (/^https:\/\/(?:wa\.me|api\.whatsapp\.com)\//i.test(a.href) || /enquire about this (?:package|itinerary)|^enquire now$/i.test(a.textContent.trim()))) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
        return;
      }
      enquiryClick = event;
      // Synchronous direct card handlers also use this same trusted click.
      // eventPhase becomes zero after dispatch, so asynchronous calls cannot reuse it.
    }
    if(!a||a.dataset.hoeDirect||event.defaultPrevented)return;
    if(openEnquiry(a.href,{trigger:a,context:a.textContent||"",homeCity:a.dataset.hoeHomeCity,persons:a.dataset.hoePersons,service:a.dataset.hoeService,startCity:a.dataset.hoePickup})){event.preventDefault();event.stopImmediatePropagation();}
  },true);
  function scheduleInlineMount() {
    const home = location.pathname === "/" || location.pathname === "/index.html";
    if (!home) { mount(); return; }
    const contact = document.getElementById("contact");
    if (!contact || location.hash === "#contact" || typeof IntersectionObserver !== "function") { mount(); return; }
    let observer;
    const activate = () => {
      observer?.disconnect();
      window.removeEventListener("hashchange", onHashChange);
      mount();
    };
    const onHashChange = () => { if (location.hash === "#contact") activate(); };
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) activate();
    }, { rootMargin:"600px 0px" });
    observer.observe(contact);
    window.addEventListener("hashchange", onHashChange);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scheduleInlineMount, { once:true });
  else scheduleInlineMount();
})();

/* Shared dropdown loader for pages served without the Cloudflare build transform. */
(()=>{if(!document.head?.append||typeof document.createElement!=="function"||window.HOEGlassSelectLoaded||document.querySelector('script[src*="/hoe-glass-select.js"]'))return;const script=document.createElement("script");script.src="/hoe-glass-select.js?v=20261219-v4";script.defer=true;document.head.append(script)})();
