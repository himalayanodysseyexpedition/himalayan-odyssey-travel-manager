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
 assert.equal((h.match(/<h1>/g)||[]).length,1);
 assert.ok(h.includes('Frequently asked questions'));
 assert.ok(h.includes('data-static-promo="true"'));
 assert.ok(!h.includes('https://wa.me/'));
 const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 assert.equal(graph[0].url,url);assert.equal(graph[1]['@type'],'TouristTrip');
 assert.ok(!graph[1].offers);titles.add(graph[0].name);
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
 assert.ok(h.includes('seasonal-keywords-20261201'));
 }
 const js=read('tour-detail.js');assert.ok(js.includes('seasonalSection?.outerHTML'));assert.ok(js.includes('seasonalHTML+section("before"'));
});

test('commercial booking information is present without JS and quote CTA requires live availability',()=>{
 for(const slug of Object.values(routes)){
 const h=read(slug+'/index.html');assert.ok(h.includes('id="commercial-booking"'));assert.ok(h.includes('id="commercial-cta"'));assert.ok(h.includes('commercial-leads-20261201'));assert.ok(h.includes('Travelling from across India'));assert.ok(!h.includes('https://wa.me/'));
 }
 const js=read('tour-detail.js');assert.ok(js.includes('commercialHTML+seasonalHTML'));assert.ok(js.includes('commercialCTA.innerHTML=canEnquire?'));assert.ok(js.includes('Compare available departures'));
});

test('organic guide traffic reaches the two available departure pages and retains acquisition context',()=>{
 const guides=["blog/narkanda-winter-travel-guide-2027/index.html","blog/winter-vs-summer-spiti-2027/index.html","blog/is-spiti-open-in-winter-2027/index.html","blog/winter-spiti-tour-2027/index.html","spiti-tour-from-across-india/index.html","winter-spiti-tours/index.html"];
 for(const path of guides){const h=read(path);const b=h.match(/<section class="related" id="seasonal-group-departure-links">([\s\S]*?)<\/section>/)?.[1];assert.ok(b,path);assert.ok(b.includes('/kinnaur-spiti-group-tour-december-2026/'));assert.ok(b.includes('/new-year-winter-spiti-group-tour-2026-2027/'));}
 for(const slug of Object.values(routes)){const h=read(slug+'/index.html');assert.ok(h.includes('/analytics.js?v=search-lead-20261201'));}
 const js=read('tour-detail.js');assert.ok(js.includes('a.dataset.hoeService="Group tour"'));assert.ok(js.includes('liveStart?"Travel date: "+liveStart'));assert.ok(js.includes('a.dataset.hoePickup'));assert.ok(read('analytics.js').includes('group_booking_interest'));
});

test('New Year purchase intent leads to correct available batch, without promising Kaza on 31 December',()=>{
 const main='/new-year-winter-spiti-group-tour-2026-2027/';
 for(const slug of Object.values(routes)){const h=read(slug+'/index.html');const block=h.match(/<section class="section" id="new-year-booking-intent">([\s\S]*?)<\/section>/)?.[1];assert.ok(block);assert.ok(h.includes('new-year-leads-20261201'));if(slug!==main.slice(1,-1))assert.ok(block.includes(main));else{assert.ok(block.includes('Shimla, not Kaza'));assert.ok(block.includes('id="new-year-quick-quote"'));}}
 const js=read('tour-detail.js');assert.ok(js.includes('newYearIntentHTML'));assert.ok(js.includes('quickQuote.innerHTML=canEnquire?'));
});

test('all promotional pages contain direct booking answers and ordered itinerary schema',()=>{
 for(const slug of Object.values(routes)){
 const h=read(slug+'/index.html');const section=h.match(/<section class="section" id="trip-answers">([\s\S]*?)<\/section>/)?.[1];assert.ok(section);assert.equal((section.match(/<h3>/g)||[]).length,5);assert.ok(section.includes('₹17,000'));assert.ok(section.includes('₹34,000'));assert.ok(section.includes('2026-12-01'));
 const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];const list=graph[1].itinerary;assert.equal(list['@type'],'ItemList');assert.equal(list.numberOfItems,8);assert.deepEqual(list.itemListElement.map(x=>x.position),[1,2,3,4,5,6,7,8]);assert.deepEqual(list.itemListElement.map(x=>x.item.name),['Narkanda','Sangla','Tabo','Kaza','Kaza','Kalpa','Shimla',slug.startsWith('winter-spiti-expedition')?'Ambala':'Chandigarh']);
 assert.ok(read('llms.txt').includes('https://himalayanexpedition.co.in/'+slug+'/'));assert.ok(read('llms-full.txt').includes('https://himalayanexpedition.co.in/'+slug+'/'));
 }
 const js=read('tour-detail.js');assert.ok(js.includes('answerHTML+commercialHTML+seasonalHTML'));assert.ok(js.includes('money(Number(price)*2)'));assert.ok(js.includes('answerSeats.textContent=availability'));
});

test('promo funnel measures card clicks and genuine dialog openings without counting them as saved leads',()=>{
 for(const slug of Object.values(routes)){assert.ok(read(slug+'/index.html').includes('/tour-detail.js?v=promo-funnel-20261201'));}
 assert.ok(read('index.html').includes('/tour-reference-cards.js?v=promo-funnel-20261201'));
 assert.ok(read('tour-detail.js').includes('/website-lead-form.js?v=promo-funnel-20261201'));
 const cards=read('tour-reference-cards.js'),lead=read('website-lead-form.js');
 assert.ok(cards.includes('analytics?.track("promo_package_click"'));
 assert.ok(lead.includes('if(!dialog.open){dialog.showModal();'));
 assert.ok(lead.includes('trackEnquiry("promo_enquiry_open"'));
 assert.ok(lead.includes('if (saved && !String(values.get("website") || "").trim()) trackEnquiry("generate_lead"'));
});
