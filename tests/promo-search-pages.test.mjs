import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const routes={
"1d2b887f-e4dd-4216-a38f-e858e5a07201":"kinnaur-spiti-group-tour-december-2026",
"e24fe087-b29a-461a-868a-852c2651ed67":"winter-spiti-expedition-december-2026",
"77a1d9fc-b6a7-4cb9-a34d-566bfd710264":"new-year-winter-spiti-group-tour-2026-2027"};
test('all seasonal pages have server-delivered indexable content, unique canonical, valid JSON-LD and exact promotion identity',()=>{
 const titles=new Set();
 for(const [id,slug] of Object.entries(routes)){
 const h=read(slug+'/index.html'),url='https://himalayanexpedition.co.in/'+slug+'/';
 assert.ok(h.includes('content="index,follow,max-image-preview:large"'));
 assert.ok(h.includes('rel="canonical" href="'+url+'"'));
 assert.ok(h.includes('name="hoe-promo-id" content="'+id+'"'));
 assert.equal((h.match(/<h1\b[^>]*>/gi)||[]).length,1);
 const faq=h.match(/<section\b[^>]*id="faq"[^>]*>([\s\S]*?)<\/section>/i)?.[1];assert.ok(faq,slug);assert.match(faq,/<h2\b[^>]*>[^<]*(?:FAQs|Frequently asked questions)/i);assert.ok((faq.match(/<summary\b[^>]*>/gi)||[]).length>=5,slug);
 assert.ok(h.includes('data-destination-id="'+id+'"'));
 assert.ok(!h.includes('https://wa.me/'));
 const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 assert.equal(graph[0].url,url);assert.equal(graph[1]['@type'],'TouristTrip');
 const offers=[graph[1].offers].flat();assert.ok(offers.length,slug);for(const offer of offers){assert.ok(Number.isFinite(offer.price)&&offer.price>0);assert.ok(h.includes('data-live-price>₹'+offer.price.toLocaleString('en-IN')+'</'));assert.equal(offer['@type'],'Offer');assert.equal(offer.priceCurrency,'INR');assert.equal(offer.url,url+'#trip-dates');assert.ok(!offer.availability,'Static offer must not promise live availability');assert.match(offer.description,/subject to selected departure and confirmation/i);}titles.add(graph[0].name);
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

test('seasonal pages expose five distinct intent questions and retain content during hydration',()=>{
 for(const slug of Object.values(routes)){
 const h=read(slug+'/index.html');
 const content=h.match(/<section class="section" id="seasonal-planning">([\s\S]*?)<\/section>/)?.[1];
 assert.ok(content);assert.equal((content.match(/<summary>/g)||[]).length,5);
 assert.ok(h.includes('id="seasonal-planning"'));
 }
 const js=read('destination-package-parity.js');assert.ok(!/root\.innerHTML\s*=/.test(js));assert.ok(js.includes('destination-itinerary-list'));
});

test('commercial booking information is present without JS and quote CTA requires live availability',()=>{
 for(const slug of Object.values(routes)){
 const h=read(slug+'/index.html');assert.ok(h.includes('id="commercial-booking"'));assert.ok(h.includes('id="trip-dates"'));assert.ok(h.includes('href="#trip-dates"'));assert.match(h,/An enquiry does not reserve a seat/i);assert.ok(h.includes('id="destination-options"'));assert.match(h,/<a\b[^>]*href="\/spiti-tour-from-across-india\/"[^>]*>[^<]+<\/a>/i);assert.ok(!h.includes('https://wa.me/'));
 }
 const js=read('destination-package-parity.js');assert.ok(js.includes('if(!available||!live)return;'));assert.ok(js.includes('if(error)throw error'));assert.ok(js.includes('if(!r||!r.is_active){available=false;'));assert.ok(js.includes('publishedDates.length&&!publishedDates.includes(date.value)'));
});

test('organic guide traffic reaches the two available departure pages and retains acquisition context',()=>{
 const guides=["blog/narkanda-winter-travel-guide-2027/index.html","blog/winter-vs-summer-spiti-2027/index.html","blog/is-spiti-open-in-winter-2027/index.html","blog/winter-spiti-tour-2027/index.html","spiti-tour-from-across-india/index.html","winter-spiti-tours/index.html"];
 for(const path of guides){const h=read(path);const b=h.match(/<section class="related" id="seasonal-group-departure-links">([\s\S]*?)<\/section>/)?.[1];assert.ok(b,path);assert.ok(b.includes('/kinnaur-spiti-group-tour-december-2026/'));assert.ok(b.includes('/new-year-winter-spiti-group-tour-2026-2027/'));}
 for(const slug of Object.values(routes)){const h=read(slug+'/index.html');assert.ok(h.includes('/analytics.js?v=search-lead-20261201'));}
 const js=read('tour-detail.js');assert.ok(js.includes('a.dataset.hoeService="Group tour"'));assert.ok(js.includes('liveStart?"Travel date: "+liveStart'));assert.ok(js.includes('a.dataset.hoePickup'));assert.ok(read('analytics.js').includes('group_booking_interest'));
});

test('New Year purchase intent leads to correct available batch, without promising Kaza on 31 December',()=>{
 const main='/new-year-winter-spiti-group-tour-2026-2027/';
 for(const slug of Object.values(routes)){const h=read(slug+'/index.html');const block=h.match(/<section class="section" id="new-year-booking-intent">([\s\S]*?)<\/section>/)?.[1];assert.ok(block);assert.ok(block.includes('href="#trip-dates"'));if(slug!==main.slice(1,-1))assert.ok(block.includes(main));else{assert.ok(block.includes('a celebration in Kaza is not guaranteed'));assert.ok(block.includes('selected departure'));}}
 const js=read('destination-package-parity.js');assert.ok(js.includes('renderDates(rolling(r.departure_anchor,durationDays))'));assert.ok(js.includes('subject to confirmation'));
});

test('all promotional pages contain direct booking answers and ordered itinerary schema',()=>{
 for(const slug of Object.values(routes)){
 const h=read(slug+'/index.html');const section=h.match(/<section class="section" id="trip-answers">([\s\S]*?)<\/section>/)?.[1];assert.ok(section);assert.ok((section.match(/<h3>/g)||[]).length>=5);assert.ok(section.includes('data-live-price'));assert.ok(section.includes('data-live-duration'));assert.ok(section.includes('data-seats'));assert.ok(section.includes('href="#trip-dates"'));
 const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];const list=graph[1].itinerary;assert.equal(list['@type'],'ItemList');const days=slug.startsWith('new-year-')?7:8;assert.equal(list.numberOfItems,days);assert.equal(list.itemListElement.length,days);assert.deepEqual(list.itemListElement.map(x=>x.position),Array.from({length:days},(_,i)=>i+1));assert.equal((h.match(/<details class="hoe-route-day"/g)||[]).length,days);for(const day of list.itemListElement){assert.ok(day.item.name);assert.ok(day.item.description);}
 assert.ok(read('llms.txt').includes('https://himalayanexpedition.co.in/'+slug+'/'));assert.ok(read('llms-full.txt').includes('https://himalayanexpedition.co.in/'+slug+'/'));
 }
 const js=read('destination-package-parity.js');assert.ok(js.includes('money(price*count)'));assert.ok(js.includes('data-seats'));assert.ok(js.includes('data-live-duration'));
});

test('promo funnel measures card clicks and genuine dialog openings without counting them as saved leads',()=>{
 for(const slug of Object.values(routes)){assert.match(read(slug+'/index.html'),/src="\/destination-package-parity\.js\?v=[a-z0-9-]+"/i);}
 assert.match(read('index.html'),/src="\/tour-reference-cards\.js\?v=[a-z0-9-]+"/i);
 const parity=read('destination-package-parity.js');assert.ok(parity.includes('if(!dialog.open){dialog.showModal();trackPromo("promo_enquiry_open");}'));assert.ok(parity.includes('if(!res.ok||data.saved!==true)throw Error("save failed");trackPromo("generate_lead");'));
 const cards=read('tour-reference-cards.js'),lead=read('website-lead-form.js');
 assert.ok(cards.includes('analytics?.track("promo_package_click"'));
 assert.ok(lead.includes('if(!dialog.open){dialog.showModal();'));
 assert.ok(lead.includes('trackEnquiry("promo_enquiry_open"'));
 assert.ok(lead.includes('if (saved && !String(values.get("website") || "").trim()) trackEnquiry("generate_lead"'));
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
