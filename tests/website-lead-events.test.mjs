import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../website-lead-form.js',import.meta.url),'utf8');
function harness({saved=true,throws=false,analytics=true,honeypot='',valid=true,networkError=false,acquisitionError=false,acquisitionValue={channel:'google_search',landing:'/'},navigationError=false,preferences={}}={}){
 const events=[],requests=[],handlers={};
 let activeLink=null;
 const status={dataset:{},textContent:'',after(link){activeLink=link;}};
 const button={disabled:false,textContent:''};
 const dateInput={};
 const fallback={dataset:{},remove(){activeLink=null;}};
 const fields={name:'Fixture Guest',phone:'9999999999',destination:'Spiti Valley',persons:'2',startCity:'Chandigarh',website:honeypot,consent:'on',...preferences};
 const form={dataset:{},querySelector(sel){return sel.includes('travelDate')?dateInput:sel.includes('status')?status:sel.includes('submit')?button:sel.includes('fallback')?activeLink:null;},addEventListener(type,fn){handlers[type]=fn;},reportValidity(){return valid;}};
 let href='https://example.invalid/';
 const location={pathname:'/',search:'',get href(){return href;},set href(value){if(navigationError)throw Error('handoff blocked');href=value;}};
 const document={readyState:'complete',querySelector(){return null;},getElementById(id){return id==='hoeWebsiteLeadForm'?form:id==='hoe-lead-form-styles'?{}:null;},addEventListener(){},createElement(){return fallback;}};
 const window={addEventListener(){},setTimeout,clearTimeout};
 if(analytics)window.HOEAnalytics={getAcquisition:()=>{if(acquisitionError)throw Error('attribution unavailable');return acquisitionValue;},track:(name,params)=>{if(throws)throw Error('analytics unavailable');events.push({name,params});}};
 vm.runInNewContext(source,{window,document,location,URL,URLSearchParams,Date,AbortController,FormData:class{get(k){return fields[k]??null;}},fetch:async(url,options)=>{requests.push({url,body:JSON.parse(options.body)});if(networkError)throw Error('offline');return {ok:saved,json:async()=>({saved})};}});
 // The script's mount skips an existing form, so bind the isolated form by simulating insertion.
 if(!handlers.submit){
  let mounted=false;
  document.getElementById=id=>id==='hoeWebsiteLeadForm'?(mounted?form:null):id==='contact'?{querySelector:()=>({insertAdjacentHTML(){mounted=true;}})}:id==='hoe-lead-form-styles'?{}:null;
  delete window.HOELeadCapture;
  vm.runInNewContext(source,{window,document,location,URL,URLSearchParams,Date,AbortController,FormData:class{get(k){return fields[k]??null;}},fetch:async(url,options)=>{requests.push({url,body:JSON.parse(options.body)});if(networkError)throw Error('offline');return {ok:saved,json:async()=>({saved})};}});
 }
 return {events,requests,status,button,location,fallback,get activeLink(){return activeLink;},change:name=>handlers.change({target:{name}}),submit:()=>handlers.submit({preventDefault(){}})};
}
test('saved enquiry tracks lead once and WhatsApp separately, with no guest PII in analytics',async()=>{
 const h=harness();await h.submit();await h.submit();
 assert.equal(h.requests.length,1);assert.deepEqual(h.events.map(e=>e.name),['generate_lead','whatsapp_click']);assert.equal(h.status.dataset.state,'success');
 assert.match(h.location.href,/^https:\/\/wa\.me\//);assert.ok(!JSON.stringify(h.events).includes('Fixture Guest'));assert.ok(!JSON.stringify(h.events).includes('9999999999'));assert.equal(h.events[0].params.acquisition_channel,'google_search');
});
test('unsaved response records fallback only and permits retry',async()=>{const h=harness({saved:false});await h.submit();assert.deepEqual(h.events.map(e=>e.name),['enquiry_whatsapp_fallback']);assert.equal(h.status.dataset.state,'error');assert.equal(h.button.disabled,false);assert.equal(h.location.href,'https://example.invalid/');assert.match(h.fallback.href,/^https:\/\/wa\.me\//);});
test('network failure records fallback not conversion',async()=>{const h=harness({networkError:true});await h.submit();assert.deepEqual(h.events.map(e=>e.name),['enquiry_whatsapp_fallback']);assert.equal(h.button.disabled,false);});
test('honeypot never emits generate_lead',async()=>{const h=harness({honeypot:'fixture'});await h.submit();assert.ok(!h.events.some(e=>e.name==='generate_lead'));});
test('invalid form never submits or emits events',async()=>{const h=harness({valid:false});await h.submit();assert.equal(h.requests.length,0);assert.equal(h.events.length,0);});
test('analytics exception cannot block saved CRM and WhatsApp continuation',async()=>{const h=harness({throws:true});await h.submit();assert.equal(h.requests.length,1);assert.equal(h.status.dataset.state,'success');assert.match(h.location.href,/^https:\/\/wa\.me\//);});
test('missing analytics cannot block successful enquiry',async()=>{const h=harness({analytics:false});await h.submit();assert.equal(h.status.dataset.state,'success');assert.match(h.location.href,/^https:\/\/wa\.me\//);});

test('attribution read failure never blocks the enquiry or WhatsApp continuation',async()=>{const h=harness({acquisitionError:true});await h.submit();assert.equal(h.requests.length,1);assert.match(h.requests[0].body.sourceDetails,/Channel: unknown · Landing: \//);assert.equal(h.events[0].params.acquisition_channel,'unknown');assert.equal(h.status.dataset.state,'success');assert.match(h.location.href,/^https:\/\/wa\.me\//);});
test('invalid attribution values are replaced by safe defaults',async()=>{const h=harness({acquisitionValue:{channel:'unknown-contact-9999999999',landing:'/guest?phone=9999999999'}});await h.submit();assert.equal(h.requests.length,1);assert.equal(h.events[0].params.acquisition_channel,'unknown');assert.equal(h.events[0].params.acquisition_landing,'/');assert.ok(!h.requests[0].body.sourceDetails.includes('9999999999'));});
test('confirmed save retains direct WhatsApp link even when automatic navigation fails',async()=>{const h=harness({navigationError:true});await h.submit();await h.submit();assert.equal(h.requests.length,1);assert.equal(h.status.dataset.state,'success');assert.equal(h.button.disabled,true);assert.equal(h.activeLink.dataset.hoeDirect,'1');assert.match(h.activeLink.href,/^https:\/\/wa\.me\//);assert.match(h.activeLink.textContent,/enquiry saved/);assert.equal(h.events.filter(e=>e.name==='generate_lead').length,1);});
test('unconfirmed save uses honest WhatsApp message and retry remains available',async()=>{const h=harness({saved:false});await h.submit();assert.equal(h.activeLink.dataset.hoeDirect,'1');assert.match(decodeURIComponent(h.activeLink.href),/I would like to enquire/);assert.ok(!decodeURIComponent(h.activeLink.href).includes('I have submitted'));assert.equal(h.button.disabled,false);assert.equal(h.events.filter(e=>e.name==='generate_lead').length,0);});

test('form intent tracks once only for trip fields, without contact data or false conversion',async()=>{
 const h=harness();h.change('phone');h.change('name');assert.equal(h.events.length,0);
 h.change('destination');h.change('persons');assert.deepEqual(h.events.map(e=>e.name),['enquiry_form_start']);
 assert.equal(h.requests.length,0);assert.ok(!JSON.stringify(h.events).includes('9999999999'));
 await h.submit();assert.deepEqual(h.events.map(e=>e.name),['enquiry_form_start','generate_lead','whatsapp_click']);
});
test('form intent tracking failures cannot block enquiry',async()=>{
 const h=harness({throws:true});h.change('destination');await h.submit();assert.equal(h.status.dataset.state,'success');
});

test('repeat package enquiry activation preserves edits and counts only actual opens', () => {
 const events=[];
 const fields={persons:{value:'1'},travelDate:{value:''}};
 const controls={disabled:false,dataset:{},remove(){}};
 const form={dataset:{regularForm:'true'},elements:fields,querySelector:()=>controls,
   reset(){fields.persons.value='1';}};
 const dialog={open:false,querySelector:()=>form,showModal(){this.open=true;}};
 const document={readyState:'loading',addEventListener(){},
   querySelector:selector=>selector.includes('hoe-package-id')?{content:'c4ac062f-8b1f-4aa0-97dc-483966f1c55a'}:null,
   getElementById:id=>id==='hoeWhatsAppLeadDialog'?dialog:id==='hoe-lead-form-styles'?{}:null};
 const window={addEventListener(){},HOEAnalytics:{track:name=>events.push(name)}};
 const location=new URL('https://example.invalid/tour-detail.html');
 vm.runInNewContext(source,{window,document,location,URL,URLSearchParams});
 const open=()=>window.HOELeadCapture.open('https://wa.me/919816929669');
 open();
 fields.persons.value='3';
 open();
 assert.equal(fields.persons.value,'3');
 assert.deepEqual(events,['package_enquiry_open']);
 dialog.open=false;
 open();
 assert.deepEqual(events,['package_enquiry_open','package_enquiry_open']);
});


test('homepage full quote catalogue includes published custom tours and actual group dates without invented seats',()=>{
 const start=source.indexOf('  function reviewDateLabel('),stop=source.indexOf('  const pageDefaults',start);
 const dateHelpers=source.slice(start,stop);
 const a=source.indexOf('  const indiaToday='),z=source.indexOf('  async function fetchQuoteCatalogue()',a);
 const helpers=source.slice(a,z);
 const begin=source.indexOf('  const allQuoteState='),end=source.indexOf('  function allQuoteMarkup()',begin);
 const ctx=vm.createContext({Date,Intl,Map,Set,WeakMap});
 vm.runInContext(dateHelpers+helpers+source.slice(begin,end)+'\n globalThis.build=buildAllQuoteCatalogue;',ctx);
 const today='2026-12-08';
 const hero=[{id:'hero',is_active:true,title_line1:'Winter Spiti',date_label:'26 DEC 2026 — 02 JAN 2027',facts:['7 Nights / 8 Days'],total_seats:12,booked_count:5},{id:'inactive',is_active:false,title_line1:'Hidden'}];
 const group=[{id:'open',title:'Spiti Group',start_date:'2026-12-19',end_date:'2026-12-26',status:'published',max_travellers:12,joined_count:4,duration:'7 Nights / 8 Days'},{id:'full',title:'Spiti Group',start_date:'2027-01-02',end_date:'2027-01-09',status:'full',max_travellers:12,joined_count:0},{id:'past',title:'Spiti Group',start_date:'2026-11-01',end_date:'2026-11-08',status:'published',max_travellers:12,joined_count:0},{id:'draft',title:'Hidden',start_date:'2026-12-19',end_date:'2026-12-26',status:'draft'}];
 const destinations=[{id:'kinnaur',is_active:true,title_line1:'Kinnaur Valley Tour',destination:'kinnaur',duration_days:6},{id:'manali',is_active:true,title_line1:'Manali Family Tour',destination:'manali',facts:['4 Nights / 5 Days']},{id:'inactive',is_active:false,title_line1:'Hidden'}];
 const regular=[{id:'regular',name:'Shimla Narkanda Jibhi',duration:'4 Nights / 5 Days'}];
 const itineraries=[{id:1,package_id:'regular',title:'Linked duplicate',published:true},{id:2,title:'Published itinerary',duration_days:4,published:true},{id:3,title:'Private draft',published:false}];
 const items=JSON.parse(JSON.stringify(ctx.build(hero,group,destinations,regular,itineraries,today)));
 assert.deepEqual(items.map(p=>p.id),['hero','departure:Spiti Group','destination:kinnaur','destination:manali','package:regular','itinerary:2','custom:himachal']);
 assert.equal(items[0].choices[0].seats,7);assert.equal(items[0].days,8);
 assert.deepEqual(items[1].choices.map(d=>[d.id,d.seats]),[['open',8],['full',0]]);
 assert.equal(items[2].kind,'custom');assert.equal(items[2].days,6);assert.deepEqual(items[2].choices,[]);
 assert.equal(items[3].days,5);assert.equal(items[4].days,5);
 assert.ok(items.every(p=>p.kind==='fixed'||p.choices.length===0));
});
test('homepage uses full catalogue quote; existing modal and save-first WhatsApp route remain available',()=>{
 assert.match(source,/if\(!modal\)return location.pathname==="\/"\|\|location.pathname==="\/index.html"\?allQuoteMarkup\(\):promoFormMarkup\(true\)/);
 assert.match(source,/if\(modal&&currentPromo\)return promoFormMarkup\(\)/);
 assert.match(source,/if\(allSelected\)\{\s*const fresh=await fetchAllQuoteCatalogue\(\)/);
 assert.match(source,/allSelected\?\.departure\?allSelected.departure.start/);
 assert.match(source,/submit-website-enquiry/);
});

test('free shared departure qualification is saved in notes and WhatsApp but not analytics',async()=>{const h=harness({preferences:{groupSharing:'Yes',groupFlex:'3',groupBudget:'16000'}});await h.submit();const n=h.requests[0].body.notes;assert.match(n,/Group sharing: Yes\nDate flexibility days: 3\nGroup budget per person: 16000/);assert.match(decodeURIComponent(h.location.href),/Group sharing: Yes/);assert.ok(!JSON.stringify(h.events).includes('16000'));});
test('private preference does not advertise date flexibility and invalid values are ignored',async()=>{const h=harness({preferences:{groupSharing:'No',groupFlex:'7',groupBudget:'1000001'}});await h.submit();assert.match(h.requests[0].body.notes,/Group sharing: No/);assert.doesNotMatch(h.requests[0].body.notes,/Date flexibility days:|Group budget per person:/);});

test('public shared matcher uses exact route, bounded dates, valid interest only',()=>{const code=fs.readFileSync(new URL('../live-departures.js',import.meta.url),'utf8');const fn=vm.runInNewContext(code.slice(code.indexOf('function matchSharedRows('),code.indexOf('function mountSharedMatcher('))+'\nmatchSharedRows');const p={"date":"2027-01-04","flex":3,"persons":2,"destination":"Spiti Valley","pickup":"Chandigarh","drop":"Chandigarh"},rows=[{"travel_date":"2027-01-05","destination":"Spiti Valley","pickup":"Chandigarh","drop_point":"Chandigarh","traveller_count":4,"enquiry_count":1},{"travel_date":"2027-01-04","destination":"Spiti Valley","pickup":"Chandigarh","drop_point":"Chandigarh","traveller_count":2,"enquiry_count":1},{"travel_date":"2027-01-08","destination":"Spiti Valley","pickup":"Chandigarh","drop_point":"Chandigarh","traveller_count":20,"enquiry_count":1},{"travel_date":"2027-01-03","destination":"Spiti Valley","pickup":"Delhi","drop_point":"Chandigarh","traveller_count":10,"enquiry_count":1},{"travel_date":"2027-01-03","destination":"Spiti Valley","pickup":"Chandigarh","drop_point":"Flexible","traveller_count":12,"enquiry_count":1},{"travel_date":"2027-01-05","destination":"Kinnaur","pickup":"Chandigarh","drop_point":"Chandigarh","traveller_count":11,"enquiry_count":1}];assert.equal(fn(rows,p,'2026-12-10').length,2);assert.equal(fn(rows,p,'2026-12-10')[0].travel_date,'2027-01-05');assert.equal(fn(rows,{...p,flex:0},'2026-12-10').length,1);assert.equal(fn(rows,{...p,persons:0},'2026-12-10').length,0);assert.equal(fn(rows,{...p,date:'2027-02-30'},'2026-12-10').length,0);assert.equal(fn(rows,p,'2027-01-05').length,0);});

test('shared join blocks overlapping requests and stale dates',()=>{const code=fs.readFileSync(new URL('../live-departures.js',import.meta.url),'utf8');assert.match(code,/if\(d\?\.open\|\|d\?\.dataset\.pending==="true"\)return/);assert.match(code,/!f\.reportValidity\(\)\|\|chosen<today\(\)/);assert.match(code,/finally\{delete d\.dataset\.pending;\}/);});

test('core regional package metadata has unique titles and matching social and page schema',()=>{const titles=new Set();const slugs=["shimla-tour-package","manali-tour-package","narkanda-tour-package","kinnaur-valley-tour-package","shimla-family-tour-package","shimla-weekend-tour","manali-family-tour-package","manali-adventure-tour","narkanda-snow-tour","narkanda-weekend-getaway","kinnaur-sangla-chitkul-tour","kinnaur-kalpa-tour-package","shimla-kinnaur-valley-5-day-tour","shimla-narkanda-jibhi-5-day-tour","spiti-kinnaur-valley-7-day-tour","winter-spiti-valley-8-day-tour"];const sitemap=fs.readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8');for(const slug of slugs){const html=fs.readFileSync(new URL('../'+slug+'/index.html',import.meta.url),'utf8');const url='https://himalayanexpedition.co.in/'+slug+'/';const title=html.match(/<title>([^<]+)<\/title>/)[1];const desc=html.match(/<meta name="description" content="([^"]+)">/)[1];assert.ok(!titles.has(title));titles.add(title);assert.match(title,/\b[3-8](?:-Day| Days)\b/i);assert.ok(html.includes('property="og:title" content="'+title+'"'));assert.ok(html.includes('property="og:description" content="'+desc+'"'));assert.ok(html.includes('rel="canonical" href="'+url+'"'));const g=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);const page=g['@graph'].find(x=>x['@type']==='WebPage');assert.equal(page.name.replace(/&/g,'&amp;'),title);assert.equal(page.description.replace(/&/g,'&amp;'),desc);assert.equal(page.url,url);assert.ok(sitemap.includes('<loc>'+url+'</loc>'));}});
