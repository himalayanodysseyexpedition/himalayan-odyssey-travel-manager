import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const routes={
"1d2b887f-e4dd-4216-a38f-e858e5a07201":"kinnaur-spiti-group-tour-december-2026",
"e24fe087-b29a-461a-868a-852c2651ed67":"winter-spiti-expedition-december-2026",
"77a1d9fc-b6a7-4cb9-a34d-566bfd710264":"new-year-winter-spiti-group-tour-2026-2027"};
test('all seasonal pages have indexable content, canonical, matching price schema and exact promotion identity',()=>{
 const titles=new Set();
 for(const [id,slug] of Object.entries(routes)){
  const h=read(slug+'/index.html'),url='https://himalayanexpedition.co.in/'+slug+'/';
  assert.ok(h.includes('content="index,follow,max-image-preview:large"'),slug);
  assert.ok(h.includes('rel="canonical" href="'+url+'"'),slug);
  assert.ok(h.includes('data-destination-id="'+id+'"'),slug);
  assert.equal((h.match(/<h1\b[^>]*>/gi)||[]).length,1,slug);
  const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page=graph.find(x=>x['@type']==='WebPage'),trip=graph.find(x=>x['@type']==='TouristTrip');
  assert.equal(page.url,url);assert.ok(trip,slug);
  const price=Number(h.match(/<strong data-live-price>₹([\d,]+)<\/strong>/)?.[1]?.replaceAll(',',''));
  assert.ok(price>0,slug);assert.equal(trip.offers['@type'],'Offer');assert.equal(trip.offers.price,price);assert.equal(trip.offers.priceCurrency,'INR');assert.equal(trip.offers.url,url);assert.ok(!trip.offers.availability);
  titles.add(page.name);
  assert.ok(read('sitemap.xml').includes('<loc>'+url+'</loc>'));
  assert.ok(read('hero-promotions.js').includes('/'+slug+'/'));
  assert.ok(read('tour-reference-cards.js').includes('/'+slug+'/'));
 }
 assert.equal(titles.size,3);
});

test('legacy dynamic page stays noindex, static pages require live seat check for booking',()=>{
 assert.ok(read('tour-detail.html').includes('content="noindex,follow"'));
 const js=read('tour-detail.js');
 assert.ok(js.includes('fixedPromo||q.get("promo")'));
 assert.ok(js.includes('!full&&seats!==null'));
 assert.ok(js.includes('root.dataset.staticPromo==="true"'));
});

test('seasonal pages provide five unique booking answers in static HTML and retain FAQ during hydration',()=>{
 for(const slug of Object.values(routes)){
  const h=read(slug+'/index.html');
  const faq=h.match(/<section\b[^>]*id="faq"[^>]*>([\s\S]*?)<\/section>/i)?.[1];assert.ok(faq,slug);
  assert.match(faq,/<h2\b[^>]*>[^<]*(?:FAQs|Frequently asked questions)/i);
  const questions=[...faq.matchAll(/<summary\b[^>]*>([^<]+)<\/summary>/gi)].map(x=>x[1].trim());
  assert.ok(questions.length>=5,slug);assert.equal(new Set(questions).size,questions.length,slug);
  for(const intent of [/price/i,/pickup/i,/book/i,/included/i,/reserve/i])assert.ok(questions.some(q=>intent.test(q)),slug);
  assert.match(faq,/An enquiry does not reserve a seat/i);
 }
 const js=read('destination-package-parity.js');assert.ok(js.includes('[data-live-price]'));assert.ok(js.includes('[data-live-duration]'));assert.ok(js.includes('[data-live-pickup]'));
 assert.ok(!js.includes('root.innerHTML='),'Hydration must not replace all static content');
});

test('all custom package pages have dropdown quote controls, no fixed dates or seat inventory',()=>{
 const slugs=[...Object.values(routes),'kinnaur-valley-tour-package','kinnaur-sangla-chitkul-tour','kinnaur-kalpa-tour-package','manali-tour-package','manali-family-tour-package','manali-adventure-tour','narkanda-tour-package','narkanda-snow-tour','narkanda-weekend-getaway','shimla-tour-package','shimla-family-tour-package','shimla-weekend-tour'];
 for(const path of [...slugs.map(s=>s+'/index.html'),'travel-package.html']){
  const h=read(path);
  for(const id of ['trip-dates','destination-options','destination-quote-dialog','tour-live-status'])assert.ok(h.includes('id="'+id+'"'),path);
  const form=h.match(/<form\b[^>]*id="destination-options"[^>]*>([\s\S]*?)<\/form>/)?.[1];assert.ok(form,path);
  for(const name of ['persons','duration','month','day','vehicle','pickup','sharing'])assert.match(form,new RegExp('<select[^>]*name="'+name+'"'),path);
  const people=form.match(/<select name="persons"[^>]*>([\s\S]*?)<\/select>/)?.[1];assert.ok(people,path);
  assert.deepEqual([...people.matchAll(/<option value="(\d+)">/g)].map(m=>Number(m[1])),Array.from({length:99},(_,i)=>i+1),path);
  assert.doesNotMatch(form,/type="date"|data-seats|data-live-total|name="date"/,path);
  assert.ok(h.includes('/group-departures/'),path);
  const dialog=h.match(/<dialog\b[^>]*id="destination-quote-dialog"[^>]*>[\s\S]*?<\/dialog>/)?.[0];assert.ok(dialog,path);assert.ok(!dialog.includes('https://wa.me/'));assert.match(dialog,/data-wa hidden/);
 }
 const js=read('destination-package-parity.js');
 assert.ok(js.includes('if(!checkQuoteFields(true))return'));
 assert.ok(js.includes('Preferred vehicle: '));
 assert.ok(js.includes('Preferred travel date: '));
 assert.ok(js.includes('if(!res.ok||data.saved!==true)throw Error("save failed")'));
 assert.doesNotMatch(js,/renderDates\(|rolling\(|persons\.value=String\(r\.package_guest_count\)/);
 assert.ok(js.includes('Website save unavailable; you can still send all details on WhatsApp.'));
});
test('fixed departures are separate from homepage and have matching card actions and live seats',()=>{
 const js=read('fixed-group-departures.js'),home=read('index.html'),page=read('group-departures/index.html'),header=read('hoe-editorial-guest-v1.js');
 assert.ok(!home.includes('id="group-departures"'));
 assert.ok(!home.includes('src="/fixed-group-departures.js'));
 const nav=home.match(/<nav class="wp-dest-nav"[\s\S]*?<\/nav>/)?.[0];
 assert.ok(nav);
 assert.deepEqual([...nav.matchAll(/<span>([^<]+)<\/span>/g)].map(x=>x[1]),['Explore','Fixed Group Departures','Live Departures','Spiti Valley','Kinnaur','Shimla','Manali','Narkanda','New Year Trips','Travel Journal']);
 assert.ok(nav.includes('href="/group-departures/"'));
 assert.ok(nav.includes('href="/live-departures/"'));
 assert.ok(read('sitemap.xml').includes('https://himalayanexpedition.co.in/live-departures/'));
 assert.ok(header.includes('"Fixed Group Departures":"/group-departures/"'));
 assert.ok(page.includes('data-hoe-fixed-departures data-limit="3"'));
 assert.ok(page.includes('hoe-destination-rail'));
 for(const name of ['hoe-destination-card','hoe-destination-photo','hoe-destination-facts','hoe-destination-price','hoe-destination-details','hoe-destination-actions','hoe-destination-wa','Request Callback','Explore & Customize Trip','Number of travellers','Pickup & drop','Total guests'])assert.ok(js.includes(name),name);
 assert.ok(js.includes('r.source==="group_departures"'));
 assert.ok(js.includes('r.start_date>=today()'));
 assert.ok(js.includes('info.available_seats<n'));
 assert.ok(js.includes('/availability'));
 assert.ok(js.includes('for(let n=1;n<=Math.min(99,r.available_seats);n++)'));
 assert.ok(read('sitemap.xml').includes('https://himalayanexpedition.co.in/group-departures/'));
 const locations=['Kinnaur Valley Tour Packages','Shimla Tour Packages','Manali Tour Packages','Narkanda Tour Packages'];
 for(const h of locations)assert.ok(home.includes('>'+h+'</h2>'),h);
 assert.equal((home.match(/class="hoe-destination-description"/g)||[]).length,4);
});

test('homepage links with shared visible copy expose destination-specific accessible names',()=>{
 const reference=read('tour-reference-cards.js'),destinations=read('homepage-destination-promotions.js'),hero=read('hero-promotions.js'),home=read('index.html');
 assert.ok(reference.includes('"aria-label","View tour details for "+name'));
 assert.ok(destinations.includes("aria-label=\"Explore and customize '+esc(t)+'\""));
 assert.ok(hero.includes("aria-label=\"View tour details for '+esc(cardTitle(c))+'\""));
 assert.ok(home.includes('aria-label="Start a general trip enquiry form"'));
 assert.ok(home.includes('aria-label="Start a general trip enquiry on WhatsApp"'));
 for(const script of ['hero-promotions.js','homepage-destination-promotions.js','tour-reference-cards.js'])assert.ok(home.split('/'+script+'?v=').slice(1).some(part=>/^[a-zA-Z0-9._-]+["']/.test(part)),script);
});

test('homepage promotional callback restores keyboard focus after the modal closes',()=>{
 const home=read('index.html');
 assert.ok(home.includes('id="hoe-callback-focus-return-v1"'));
 const source=home.match(/<script id="hoe-callback-focus-return-v1">([\s\S]*?)<\/script>/)?.[1];
 assert.ok(source);
 const listeners={};
 const document={addEventListener:(type,handler)=>listeners[type]=handler};
 const trigger={isConnected:true,focused:false,closest:selector=>selector==='#heroPromoTrack .hoe-contact-row button'?trigger:null,focus(options){this.focused=options?.preventScroll===true;}};
 vm.runInNewContext(source,{document,requestAnimationFrame:callback=>callback()});
 listeners.click({target:trigger});
 listeners.close({target:{id:'hoeCallbackDialog'}});
 assert.equal(trigger.focused,true);
});

test('Winter Spiti booking controls retain explicit high-contrast text and background',()=>{
 const h=read('winter-spiti-tours/index.html');
 assert.ok(h.includes('body #booking-quote#booking-quote a{background:#fff!important;color:#0b0b0b!important;-webkit-text-fill-color:#0b0b0b!important;border-color:#fff!important}'));
 assert.ok(!h.includes('body main #booking-quote#booking-quote a{'));
 assert.ok(h.includes('>Enquire on WhatsApp ↗</a>'));
 assert.ok(h.includes('href="tel:+919816929669">+91 98169 29669</a>'));
});

test('organic guide traffic reaches the two available departure pages and retains acquisition context',()=>{
 const guides=["blog/narkanda-winter-travel-guide-2027/index.html","blog/winter-vs-summer-spiti-2027/index.html","blog/is-spiti-open-in-winter-2027/index.html","blog/winter-spiti-tour-2027/index.html","spiti-tour-from-across-india/index.html","winter-spiti-tours/index.html"];
 for(const path of guides){const h=read(path);const b=h.match(/<section class="related" id="seasonal-group-departure-links">([\s\S]*?)<\/section>/)?.[1];assert.ok(b,path);assert.ok(b.includes('/kinnaur-spiti-group-tour-december-2026/'));assert.ok(b.includes('/new-year-winter-spiti-group-tour-2026-2027/'));}
 for(const slug of Object.values(routes)){const h=read(slug+'/index.html');assert.ok(h.includes('/analytics.js?v=search-lead-20261201'));}
 const js=read('tour-detail.js');assert.ok(js.includes('a.dataset.hoeService="Group tour"'));assert.ok(js.includes('liveStart?"Travel date: "+liveStart'));assert.ok(js.includes('a.dataset.hoePickup'));assert.ok(read('analytics.js').includes('group_booking_interest'));
});

test('New Year planning links resolve to the correct package and celebrations remain date dependent',()=>{
 const main='/new-year-winter-spiti-group-tour-2026-2027/';
 for(const slug of Object.values(routes)){
  const h=read(slug+'/index.html');
  if(slug!==main.slice(1,-1))assert.ok(h.includes('href="'+main+'"'),slug);
  else {assert.match(h,/Any New Year celebration depends on the actual selected departure date and confirmed arrangements/i);assert.ok(!/guaranteed New Year celebration in Kaza/i.test(h));assert.ok(h.includes('id="destination-quote-dialog"'));}
 }
 const js=read('destination-package-parity.js');assert.ok(js.includes('subject to confirmation'));assert.ok(js.includes('Final quote requested (not a fixed departure)'));
});

test('all promotional pages contain day-wise itinerary matching current package duration and ordered schema',()=>{
 for(const slug of Object.values(routes)){
  const h=read(slug+'/index.html'),url='https://himalayanexpedition.co.in/'+slug+'/';
  const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const list=graph.find(x=>x['@type']==='TouristTrip').itinerary;
  const days=Number(h.match(/(\d+) Nights \/ (\d+) Days/)?.[2]);assert.ok(days>=2,slug);
  assert.equal(list['@type'],'ItemList');assert.equal(list.itemListElement.length,days,slug);
  assert.deepEqual(list.itemListElement.map(x=>x.position),Array.from({length:days},(_,i)=>i+1));
  for(const item of list.itemListElement){assert.ok(item.name?.trim());assert.ok(item.description?.trim());}
  assert.equal((h.match(/<details class="hoe-route-day"/g)||[]).length,days,slug);
  assert.ok(read('llms.txt').includes(url));assert.ok(read('llms-full.txt').includes(url));
 }
 const js=read('destination-package-parity.js');assert.ok(js.includes('Custom trip · '));assert.ok(js.includes('[data-live-total]'));assert.ok(js.includes('[data-seats]'));
});

test('promo funnel measures clicks, dialog openings and only genuinely saved leads',()=>{
 for(const slug of Object.values(routes))assert.match(read(slug+'/index.html'),/src="\/destination-package-parity\.js\?v=[a-z0-9-]+"/i);
 assert.match(read('index.html'),/src="\/tour-reference-cards\.js\?v=[a-z0-9-]+"/i);
 const cards=read('tour-reference-cards.js'),js=read('destination-package-parity.js'),lead=read('website-lead-form.js');
 assert.ok(cards.includes('analytics?.track("promo_package_click"'));
 assert.ok(js.includes('trackPackageEvent("promo_enquiry_open"'));assert.ok(js.includes("dialog.remove()"));assert.doesNotMatch(js,/dialog\.showModal\(/);
 assert.match(js,/if\(!res\.ok\|\|data\.saved!==true\)throw Error\("save failed"\);trackPackageEvent\("generate_lead"/);
 assert.equal((js.match(/"generate_lead"/g)||[]).length,1);
 assert.ok(lead.includes('if(!dialog.open){dialog.showModal();'));
 assert.ok(lead.includes('trackEnquiry("promo_enquiry_open"'));
 assert.ok(lead.includes('if (saved && !String(values.get("website") || "").trim()) trackEnquiry("generate_lead"'));
});

test('optional package tracking preserves enquiry continuation',()=>{
 const source=read('destination-package-parity.js');
 const start=source.indexOf('function trackPackageEvent(');
 const end=source.indexOf('// Contact details belong',start);
 assert.ok(start>=0 && end>start);
 const track=Function('window', source.slice(start,end)+';return trackPackageEvent;');
 const payload={service:'tour_package'};
 const events=[];
 track({HOEAnalytics:{track:(...args)=>events.push(args)}})('generate_lead',payload);
 assert.deepEqual(events,[['generate_lead',payload]]);
 assert.doesNotThrow(()=>track({})('generate_lead',payload));
 assert.doesNotThrow(()=>track({HOEAnalytics:{track(){throw Error('tracking unavailable');}}})('generate_lead',payload));
});

test('package overnight route preserves consecutive nights at the same base',()=>{
 const js=read('tour-detail.js');
 const start=js.indexOf('const overnightRoute=');
 const end=js.indexOf(';',start);
 assert.ok(start>=0 && end>start);
 const route=Function(js.slice(start,end+1)+';return overnightRoute;')();
 assert.deepEqual(route([
  {overnight_location:'Narkanda'},
  {overnight_location:'Kaza'},
  {overnight_location:' Kaza '},
  {overnight_location:''},
  {overnight_location:'Kalpa'}
 ]),['Narkanda','Kaza','Kaza','Kalpa']);
 assert.match(js,/const route=overnightRoute\(days\)/);
 assert.doesNotMatch(js,/const route=days\.map\(x=>x\.overnight_location\).*x!==a\[i-1\]/);
});

test('hydrated package CTAs load CRM lead capture before WhatsApp handoff',()=>{
 const js=read('tour-detail.js');
 assert.match(js,/lead\.src=fixedPromo\?[^;]+:id\?"\/website-lead-form\.js\?v=package-parity-[^"]+"/);
 assert.match(js,/function ensureLeadCapture\(\)\{if\(document\.querySelector\('script\[src\*="\/website-lead-form\.js"\]'\)\)return;/);
 assert.match(js,/if\(fixedPackage\)ensureLeadCapture\(\)/);
 assert.match(js,/if\(promo\|\|id\)ensureLeadCapture\(\)/);
 assert.doesNotMatch(js,/if\(promo\)document\.body\.append\(lead\)/);
});

test('static package fallback keeps a CRM enquiry action when catalogue hydration fails',()=>{
 const js=read('tour-detail.js');
 assert.match(js,/root\.dataset\.staticPackage==="true"&&!root\.querySelector\("a\.enquiry"\)/);
 assert.match(js,/enquiry\.className="btn enquiry";enquiry\.textContent="Send Enquiry"/);
 assert.match(js,/enquiry\.dataset\.hoePackage=title/);
 assert.match(js,/enquiry\.dataset\.hoeDirectQuote="true"/);
});

test('every sitemap entry resolves to unique indexable HTML with a self canonical and mobile viewport',()=>{
 const origin='https://himalayanexpedition.co.in';
 const sitemap=read('sitemap.xml');
 const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].trim());
 assert.ok(locs.length>0,'Sitemap must list public pages');
 assert.equal(new Set(locs).size,locs.length,'Duplicate sitemap URL');
 const errors=[],titles=new Map();
 function attrs(tag){
  return Object.fromEntries([...tag.matchAll(/\b([a-z][a-z0-9_:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/gi)].map(m=>[m[1].toLowerCase(),m[2]??m[3]??m[4]]));
 }
 for(const loc of locs){
  if(!/^https:\/\/himalayanexpedition\.co\.in\/(?:[a-z0-9-]+\/)*$/.test(loc)){errors.push(loc+': unexpected public canonical URL');continue;}
  const pathname=loc.slice(origin.length);
  if(/\/(?:admin|staff|login|dashboard|api)(?:\/|$)/i.test(pathname)){errors.push(loc+': private route in public sitemap');continue;}
  const path=pathname.slice(1)+'index.html';
  let html;
  try{html=read(path);}catch{errors.push(loc+': missing '+path);continue;}
  const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]||'';
  const links=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0]));
  const metas=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0]));
  const canonicals=links.filter(x=>x.rel?.toLowerCase().split(/\s+/).includes('canonical'));
  if(canonicals.length!==1||canonicals[0].href!==loc)errors.push(loc+': canonical mismatch');
  if(metas.some(x=>/^(robots|googlebot|bingbot)$/i.test(x.name||'')&&/(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(x.content||'')))errors.push(loc+': noindex directive');
  const title=head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  if(!title)errors.push(loc+': missing title');
  else if(titles.has(title))errors.push(loc+': duplicate title with '+titles.get(title));
  else titles.set(title,loc);
  if(!metas.some(x=>x.name?.toLowerCase()==='description'&&x.content?.trim()))errors.push(loc+': missing description');
  if(!metas.some(x=>x.name?.toLowerCase()==='viewport'&&/width\s*=\s*device-width/i.test(x.content||'')))errors.push(loc+': missing mobile viewport');
  for(const script of head.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
   if(attrs(script[1]).type?.toLowerCase()!=='application/ld+json')continue;
   try{JSON.parse(script[2]);}catch{errors.push(loc+': invalid JSON-LD');}
  }
 }
 assert.ok(read('robots.txt').split(/\r?\n/).some(line=>line.trim()===('Sitemap: '+origin+'/sitemap.xml')),'robots.txt missing sitemap reference');
 assert.deepEqual(errors,[],'Sitemap integrity regressions:\n'+errors.join('\n'));
 console.log('Verified '+locs.length+' sitemap entries against repository HTML (not a live crawl).');
});


test('GEO reference files resolve key answer anchors and refer to current catalogue',()=>{
 const origin='https://himalayanexpedition.co.in';
 const targets=[
 ['blog/is-spiti-open-in-winter-2027/','january-booking-decision'],
 ['blog/winter-vs-summer-spiti-2027/','choose-spiti-by-traveller'],
 ['about-us/','editorial-information']
 ];
 for(const file of ['llms.txt','llms-full.txt']){
  const content=read(file);
  assert.ok(content.includes(origin+'/api/v1/group-tours/catalogue'),file);
  assert.ok(!content.includes('Catalogue checked 1 December 2026:'),file+' contains superseded inventory snapshot');
  for(const [path,anchor] of targets){
   assert.ok(content.includes(origin+'/'+path+'#'+anchor),file+' missing answer reference');
   const html=read(path+'index.html');
   assert.ok(html.includes('id="'+anchor+'"'),path+' missing answer anchor');
   assert.ok(html.includes('rel="canonical" href="'+origin+'/'+path+'"'),path);
  }
 }
});

test('GEO seasonal enquiry answers never revive conflicting fixed-departure claims',()=>{
 assert.match(read('group-departures/index.html'), /\bid="departure-calendar"/, 'fixed calendar anchor');
 const slugs=['winter-spiti-valley-group-tour-12-dec-2026','january-winter-spiti-expedition-2-jan-2027','spiti-snow-season-tour-9-jan-2027','winter-spiti-valley-road-trip-16-jan-2027','kinnaur-spiti-winter-group-tour-23-jan-2027','spiti-valley-winter-expedition-30-jan-2027'];
 for(const slug of slugs){
  const h=read(slug+'/index.html');
  const note=h.match(/<p id="hoe-date-confirmation-note">([\s\S]*?)<\/p>/)?.[1];
  assert.ok(note,slug);
  assert.match(note,/not a confirmed departure/i,slug);
  const services=h.match(/<section\b[^>]*id="hoe-origin-route-services"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(services,slug);
  assert.match(services,/not a confirmed group departure/i,slug);
  assert.ok(services.includes('/group-departures/#departure-calendar'),slug);
  assert.doesNotMatch(services,/This fixed 7-night\/8-day group tour/i,slug);
 }
});

test('GEO canonical business identity agrees across homepage and About page',()=>{
 const origin='https://himalayanexpedition.co.in';
 const getAgency=path=>{
  const html=read(path);
  const nodes=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{const j=JSON.parse(m[1]);return j['@graph']??[j];});
  return nodes.find(n=>n['@type']==='TravelAgency'&&n['@id']===origin+'/#travelagency');
 };
 const a=getAgency('index.html'),b=getAgency('about-us/index.html');
 assert.ok(a&&b);
 for(const key of ['@id','name','url','telephone','hasMap'])assert.equal(a[key],b[key],key);
 assert.equal(a.hasMap,'https://maps.google.com/maps?cid=3907406288341631942');
 for(const agency of [a,b]){
  assert.ok(agency.sameAs.includes(agency.hasMap));
  assert.equal(agency.address.addressLocality,'Narkanda');
  assert.equal(agency.address.addressRegion,'Himachal Pradesh');
 }
});


test('multilingual GEO booking answers are visible, correctly language-tagged and link existing canonical pages',()=>{
 const h=read('winter-spiti-tours/index.html');
 const section=h.match(/<section id="winter-spiti-hindi-booking" lang="hi">([\s\S]*?)<\/section>/)?.[1];
 assert.ok(section);
 assert.match(section,/स्पीति वैली जाने का खर्च कितना होगा/);
 for(const path of ['spiti-tour-from-delhi','spiti-tour-from-chandigarh','spiti-valley-solo-trip','spiti-valley-couple-tour','spiti-valley-private-tour','blog/winter-spiti-stay-checklist-2027','blog/is-spiti-open-in-winter-2027','about-us']){
  assert.ok(section.includes('href="/'+path+'/"'),path);
  assert.ok(read(path+'/index.html').includes('rel="canonical" href="https://himalayanexpedition.co.in/'+path+'/"'),path);
 }
 assert.ok(!/₹[\d,]+/.test(section),'Avoid hardcoded live rates');
});

test('Spiti fixed departure page has crawlable FAQs and safe sold-out enquiry',()=>{
 const h=read('group-departures/index.html'),js=read('fixed-group-departures.js');
 assert.match(h,/<h1>Spiti Valley Fixed Group Departures 2026–27<\/h1>/);
 const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 const faqs=graph.find(x=>x['@type']==='FAQPage').mainEntity;
 assert.equal(faqs.length,12);
 assert.equal((h.match(/<details(?: open)?>/g)||[]).length,12);
 for(const q of faqs)assert.ok(h.includes(q.name.replace(/&/g,'&amp;')));
 assert.ok(js.includes('Waitlist / alternative-date enquiry (departure fully booked)'));
 assert.ok(js.includes('wa.disabled=!available&&!isFull(r)'));
 assert.ok(js.includes('info.available_seats<n'));
 assert.ok(js.includes('departure-d4e3c175-8de8-47f8-b44b-db20ea3366ef'));
 assert.ok(js.includes('/public-media/weekly-spiti-v11/winter-spiti-valley-group-tour-12-dec-2026.webp'));
 assert.ok(fs.existsSync(new URL('../public-media/weekly-spiti-v11/winter-spiti-valley-group-tour-12-dec-2026.webp',import.meta.url)));
 assert.ok(!js.includes('await Promise.all([fetch("/api/v1/group-tours"'));
 assert.ok(h.includes('CC BY-SA 4.0'));
 for(const p of ['llms.txt','llms-full.txt'])assert.ok(read(p).includes('https://himalayanexpedition.co.in/group-departures/#group-departure-faq'));
});

 test('homepage shares one crawlable Odyssey section and keeps catalogue mounts',()=>{
 const home=read('index.html');
 assert.equal((home.match(/<h2\b[^>]*id="itineraries-odyssey-title"[^>]*>Beyond the Usual: Himalayan Villages &amp; Mountain Experiences<\/h2>/g)||[]).length,1);
 for(const id of ['cabList','galleryList','itineraryList','odyssey-difference-mobile','itineraries-odyssey-title'])assert.equal(home.split('id="'+id+'"').length-1,1,id);
 assert.ok(home.includes('hoe-shared-odyssey-section'));
 assert.ok(home.includes('Cab availability and current rates'));
 assert.ok(home.includes('Current hotel and homestay listings'));
 });

test('homepage exposes one main landmark outside its header and footer',()=>{
 const home=read('index.html');
 const mainOpen=home.indexOf('<main id="main-content">');
 const mainClose=home.indexOf('</main>',mainOpen);
 assert.ok(mainOpen>home.indexOf('</header>'));
 assert.ok(mainClose>mainOpen);
 const footerOpen=home.search(/<footer\b[^>]*\bid="siteFooter"[^>]*>/i);
 assert.ok(footerOpen>mainClose);
 assert.equal((home.match(/<footer\b[^>]*\bid="siteFooter"[^>]*>/gi)||[]).length,1);
 assert.equal((home.match(/<main\b/g)||[]).length,1);
 assert.equal((home.match(/<\/main>/g)||[]).length,1);
});

test('itinerary fallbacks keep a main landmark and sequential route headings',()=>{
 const redirect=read('itineraries/index.html');
 assert.match(redirect,/<body><main><p>The itinerary directory has moved\./);
 assert.match(redirect,/<\/main><\/body>/);
 const itinerary=read('itinerary.html');
 assert.equal((itinerary.match(/<h3>/g)||[]).length,0);
 assert.ok(itinerary.includes('.day-content h2{'));
 assert.ok(itinerary.includes('<div class="day-content"><h2>Spiti Valley — 8-day route</h2>'));
 assert.ok(itinerary.includes('<div class="day-content"><h2>\'+safe(x.title||"Explore the journey")+\'</h2>'));
});


test('New Year custom tour search uses its seven-day route, not fixed batch facts',()=>{
 for(const path of ['index.html','blog/winter-spiti-tour-2027/index.html']){
  const html=read(path);
  assert.ok(html.includes('New Year Spiti Valley Tour 7 days · Sangla, Kaza, Kalpa, Shimla'),path);
  assert.ok(!html.includes('New Year Winter Spiti Group Tour 8 days · Sangla, Tabo, Kaza, Kalpa'),path);
 }
 assert.ok(read('scripts/build-cloudflare-pages.py').includes('correct_new_year_search(extend_destination_navigation'));
});
test('live matching links, anonymous analytics and quote fallback are present',()=>{
 for(const path of ['spiti-valley-solo-trip/index.html','spiti-valley-tours/index.html','chandratal-lake-trip/index.html'])assert.ok(read(path).includes('href="/live-departures/"'),path);
 for(const path of ['llms.txt','llms-full.txt'])assert.ok(read(path).includes('https://himalayanexpedition.co.in/live-departures/'),path);
 const page=read('live-departures/index.html'),js=read('live-departures.js');
 assert.match(page,/<noscript>[\s\S]*?wa\.me\/[\s\S]*?<\/noscript>/);
 assert.ok(page.includes('/analytics.js?v=live-departures-20261208'));
 assert.ok(js.indexOf('if(result.saved!==true)throw Error')<js.indexOf('track("generate_lead"'));
 assert.ok(js.includes('form_name:"live_departure_calendar",service:"group_tour"'));
 assert.ok(js.includes('data-fallback-wa'));
 assert.ok(read('spiti-valley-solo-trip/index.html').includes('₹15,999'));
 assert.ok(!read('spiti-valley-solo-trip/index.html').includes('₹19,000'));
});


test('anti-slop package copy is route-specific and retains original booking controls',()=>{
 const slugs=[...Object.values(routes),'kinnaur-valley-tour-package','kinnaur-sangla-chitkul-tour','kinnaur-kalpa-tour-package','manali-tour-package','manali-family-tour-package','manali-adventure-tour','narkanda-tour-package','narkanda-snow-tour','narkanda-weekend-getaway','shimla-tour-package','shimla-family-tour-package','shimla-weekend-tour'];
 const intros=slugs.map(slug=>{
  const html=read(slug+'/index.html');
  const intro=html.match(/<span data-live-type>Tour package<\/span> with Himalayan Odyssey Expedition, based in Narkanda, Himachal Pradesh\. ([^<]+)<\/p>/)?.[1];
  assert.ok(intro&&intro.length>30,slug);
  assert.ok(html.includes('id="destination-options"')&&html.includes('id="destination-quote-dialog"'),slug);
  return intro;
 });
 assert.equal(new Set(intros).size,slugs.length);
});
test('Odyssey ribbons move in opposite directions with accessible pause and reduced-motion fallback',()=>{
 const home=read('index.html'),live=read('live-departures/index.html');
 const ribbon=home.match(/<script id="hoe-mobile-odyssey-ribbon-v4">([\s\S]*?)<\/script>/)?.[1];
 assert.ok(ribbon);assert.match(ribbon,/cloneNode/);assert.match(ribbon,/node.inert=true/);assert.match(ribbon,/prefers-reduced-motion:reduce/);assert.match(ribbon,/if\(r.desktop!==desktop\|\|reduced.matches\)unmount\(r\)/);assert.match(ribbon,/IntersectionObserver/);assert.match(ribbon,/hoe-odyssey-paused/);assert.doesNotMatch(ribbon,/setInterval|requestAnimationFrame/);
 assert.match(home,/\.odyssey-place-grid\.hoe-odyssey-ribbon \.hoe-odyssey-motion\{animation-direction:reverse!important\}/);
 assert.match(home,/\.odyssey-experiences\.hoe-odyssey-ribbon \.hoe-odyssey-motion\{animation-direction:normal!important\}/);
 assert.doesNotMatch(home,/\.odyssey-flex-note\{border-left:3px solid #f28b45!important\}/);
 assert.ok(home.includes('scroll-snap-type:x proximity'));
 assert.ok(live.includes('data-live-departures="all"'));
 assert.ok(live.includes('border-radius:50%!important'));
 assert.ok(live.includes('id="faq"'));
});


test('pre-rendered New Year and Christmas package pages keep correct search facts and live navigation',()=>{
 for(const path of ['new-year-winter-spiti-group-tour-2026-2027/index.html','kinnaur-spiti-group-tour-december-2026/index.html']){
  const html=read(path),nav=html.match(/<nav class="wp-dest-nav"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav&&nav.includes('href="/group-departures/"')&&nav.includes('href="/live-departures/"'),path);
  assert.ok(html.includes('New Year Spiti Valley Tour 7 days · Sangla, Kaza, Kalpa, Shimla'),path);
  assert.ok(!html.includes('New Year Winter Spiti Group Tour 8 days · Sangla, Tabo, Kaza, Kalpa'),path);
 }
});


test('custom package quote uses one inline form and redirects only after CRM confirmation',()=>{
 const js=read('destination-package-parity.js');
 assert.match(js,/for\(const field of \["name","phone"\]\)/);
 assert.match(js,/form\.insertBefore\(label,/);
 assert.match(js,/dialog\.remove\(\)/);
 assert.doesNotMatch(js,/dialog\.showModal\(/);
 assert.match(js,/a\.dataset\.hoeDirect="1"/);
 assert.match(js,/if\(submit\.disabled\|\|saved\)return;\s*validationStarted=true;if\(!checkQuoteFields\(true\)\)return;/);
 assert.ok(js.indexOf('if(!res.ok||data.saved!==true)')<js.indexOf('location.href=url'));
 assert.match(js,/submit\.disabled=false;a\.textContent="Open WhatsApp without confirmed save"/);
});

test('homepage scroll progress defers page geometry reads until the first real scroll',()=>{
 const js=read('homepage-public-catalogue-20261129.js');
 const start=js.indexOf('/* SCROLL PROGRESS */');
 const end=js.indexOf('/* LOAD WEBSITE SECTIONS */',start);
 assert.ok(start>=0&&end>start,'expected the scroll progress block');
 const listeners={},frames=[];let geometryReads=0,positionReads=0,observeCalls=0;
 const scroller={
  get scrollTop(){positionReads++;return 300;},
  get scrollHeight(){geometryReads++;return 1600;},
  get clientHeight(){geometryReads++;return 400;}
 };
 const progressBar={style:{}};
 const document={
  getElementById:id=>id==='scrollProgress'?progressBar:null,
  documentElement:{classList:{contains:()=>false}},
  scrollingElement:scroller,
  body:{},
  addEventListener:()=>{}
 };
 const media={addEventListener:()=>{}};
 class ResizeObserver {
  constructor(callback){this.callback=callback;}
  observe(){observeCalls++;}
 }
 const window={
  ResizeObserver,
  addEventListener:(event,callback)=>{listeners[event]=callback;}
 };
 vm.runInNewContext(js.slice(start,end),{
  document,window,ResizeObserver,
  matchMedia:()=>media,
  requestAnimationFrame:callback=>(frames.push(callback),frames.length)
 });
 assert.equal(geometryReads,0);
 assert.equal(positionReads,0);
 assert.equal(observeCalls,0);
 assert.equal(listeners.resize,undefined);
 assert.equal(typeof listeners.scroll,'function');
 listeners.scroll();
 assert.equal(positionReads,1);
 assert.equal(geometryReads,0);
 assert.equal(observeCalls,1);
 assert.equal(typeof listeners.resize,'function');
 frames.shift()();
 assert.equal(geometryReads,2);
 frames.shift()();
 assert.equal(progressBar.style.transform,'scaleX(0.25)');
 assert.doesNotMatch(js.slice(start,end),/addEventListener\("load", measureProgress/);
});

test('catalogue hero keeps the optimized copy, falls back if broken and refreshes when identity changes',()=>{
 const js=read('destination-package-parity.js');
 const start=js.indexOf('function syncCatalogueHero('),end=js.indexOf('async function load(){',start);
 assert.ok(start>=0&&end>start);
 const sync=vm.runInNewContext(js.slice(start,end)+';syncCatalogueHero');
 const original='https://example.test/old.webp',next='https://example.test/new.webp',local='/public-media/optimized-catalogue/0123456789abcdef01234567.webp';
 function fixture(complete=false,naturalWidth=0){
   const attrs={src:local,width:'960',height:'540'};let writes=0,handler;
   const image={dataset:{hoeHeroOriginal:original},alt:'old',complete,naturalWidth,getAttribute:k=>attrs[k],removeAttribute:k=>delete attrs[k],addEventListener:(event,fn)=>{assert.equal(event,'error');handler=fn;},set src(v){writes++;attrs.src=v;},get src(){return attrs.src;}};
   return {image,attrs,writes:()=>writes,fail:()=>handler?.()};
 }
 let f=fixture();sync(f.image,original,'new alt');assert.equal(f.image.src,local);assert.equal(f.writes(),0);assert.equal(f.image.alt,'new alt');f.fail();assert.equal(f.image.src,original);
 f=fixture(true,0);sync(f.image,original,'alt');assert.equal(f.image.src,original);
 f=fixture(true,960);sync(f.image,original,'alt');assert.equal(f.image.src,local);
 f=fixture();sync(f.image,original,'alt');sync(f.image,next,'alt');assert.equal(f.image.src,next);assert.equal(f.image.dataset.hoeHeroOriginal,undefined);assert.equal(f.attrs.width,undefined);f.fail();assert.equal(f.image.src,next);
 const build=read('scripts/optimize-public-photos.py');
 assert.match(build,/data-hoe-hero-original/);assert.match(build,/width, height = optimized.size/);
});


test('catalogue reads have bounded deadlines and safe fallback without changing inventory',async()=>{
 const fixed=read('fixed-group-departures.js'),custom=read('destination-package-parity.js');
 const a=fixed.indexOf('async function fetchCatalogueJson('),b=fixed.indexOf('async function enquire(',a);
 const x=vm.runInNewContext(fixed.slice(a,b)+'\nfetchCatalogueJson',{AbortController,setTimeout,clearTimeout,fetch:async()=>({ok:true,json:async()=>({data:[{id:'fixture'}]})})});
 assert.equal((await x('/fixture',50)).data[0].id,'fixture');
 const hanging=vm.runInNewContext(fixed.slice(a,b)+'\nfetchCatalogueJson',{AbortController,setTimeout,clearTimeout,fetch:(_,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true}))});
 await assert.rejects(hanging('/fixture',5),/aborted/);
 const i=custom.indexOf('async function withCatalogueDeadline('),j=custom.indexOf('async function load(){',i);
 const deadline=vm.runInNewContext(custom.slice(i,j)+'\nwithCatalogueDeadline',{setTimeout,clearTimeout});
 assert.equal(await deadline(Promise.resolve(42),50),42);
 await assert.rejects(deadline(new Promise(()=>{}),5),/Catalogue timeout/);
 assert.ok(fixed.includes('Retry loading departures'));
 assert.ok(fixed.includes('Live seat verification unavailable'));
 assert.ok(custom.includes('Live rate unavailable. You may still send a custom quote enquiry.'));
});

test('Smart Travel Hub structured data describes visible planning tools and canonical publisher',()=>{
 const origin='https://himalayanexpedition.co.in',url=origin+'/smart-travel-hub/';
 const h=read('smart-travel-hub/index.html'),home=read('index.html');
 const scripts=[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 const page=scripts.find(x=>x['@type']==='WebPage'&&x['@id']===url+'#webpage');
 assert.ok(page);
 assert.equal(page.url,url);
 assert.equal(page.publisher['@id'],origin+'/#travelagency');
 assert.equal(page.isPartOf['@id'],origin+'/#website');
 assert.equal(page.description,h.match(/<meta name="description" content="([^"]+)"/)[1]);
 assert.ok(home.includes('"@id":"'+page.publisher['@id']+'"'));
 assert.ok(home.includes('"@id":"'+page.isPartOf['@id']+'"'));
 assert.equal(new Set(page.hasPart.map(x=>x['@id'])).size,7);
 for(const part of page.hasPart){
  assert.equal(part['@type'],'WebPageElement');
  assert.equal(part['@id'],part.url);
  assert.ok(part.url.startsWith(url+'#'));
  assert.ok(h.includes('id="'+part.url.slice((url+'#').length)+'"'));
  assert.ok(h.includes(part.name.replaceAll('&','&amp;')));
 }
});


test('Winter Spiti hub distinguishes published fixed departures from the request-date 4x4 convoy',()=>{
 const h=read('winter-spiti-tours/index.html');
 assert.ok(h.includes('Published January–March 2027 Spiti group departures are listed in the'));
 assert.ok(h.includes('href="/group-departures/"'));
 assert.ok(h.includes('The separate Winter Spiti 4×4 convoy remains a planned late-January/early-February enquiry with its exact date pending.'));
 assert.ok(!h.includes('No January or February group date is guaranteed.'));
});

test('winter Spiti advisory uses the latest verified 2 January district road bulletin',()=>{ const h=read('winter-spiti-tours/index.html'); assert.ok(h.includes('Latest verified district bulletin (2 January 2027, 08:30 AM)')); assert.ok(h.includes('Sumdo–Losar (NH-505) is listed open only for 4x4 vehicles fitted with snow chains')); assert.ok(h.includes('Losar–Batal and Gramphu–Batal are closed')); assert.ok(h.includes('ATR North Portal–Jispa is open only for 4x4 vehicles with chains on a single lane')); assert.ok(h.includes('does not certify the full Shimla–Kaza route or local village roads')); assert.ok(!h.includes('Latest verified district bulletin (1 January 2027, 08:30 AM)')); });


test('2 January 2027 snowfall and road updates use the dated official district bulletin without claiming Narkanda snowfall',()=>{
 const report=read('blog/himachal-snowfall-update/index.html');
 const spiti=read('spiti-valley-tours/index.html');
 const narkanda=read('narkanda-snow-tour/index.html');
 const official='https://cdn.s3waas.gov.in/s37647966b7343c29048673252e490f736/uploads/2027/01/17988672174939.pdf';
 assert.ok(report.includes('Last reviewed: <time datetime="2027-01-02">2 January 2027'));
 assert.ok(report.includes('2 January 2027, 08:30 AM'));
 assert.ok(report.includes('77% / 71%'));
 assert.ok(report.includes('80% / 45%'));
 assert.ok(report.includes('Sumdo–Losar'));
 assert.ok(report.includes(official));
 assert.ok(spiti.includes('id="spiti-snowfall-update"'));
 assert.ok(spiti.includes('2 January 2027 (08:30 AM)'));
 assert.ok(spiti.includes('Sumdo–Losar (NH-505):</strong> Listed open only for 4x4 vehicles fitted with snow chains'));
 assert.ok(spiti.includes('Losar–Batal'));
 assert.ok(spiti.includes('Darcha–Shinkula'));
 assert.ok(spiti.includes(official));
 assert.ok(narkanda.includes('id="narkanda-snowfall-update"'));
 assert.ok(narkanda.includes('2 January 2027 (IST)'));
 assert.ok(narkanda.includes('no fresh snowfall or measured snow depth in Narkanda town'));
 assert.ok(narkanda.includes('does not specifically confirm snowfall in Narkanda'));
});
