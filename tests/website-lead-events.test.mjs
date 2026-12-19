import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
const source=fs.readFileSync(new URL('../website-lead-form.js',import.meta.url),'utf8');
test('default enquiry photo is a tracked compact WebP asset',()=>{
 const match=source.match(/const hoeDefaultEnquiryPhoto="([^"]+)";/);
 assert.ok(match);
 assert.equal(match[1],'/responsive-media/spiti-enquiry-default-720.webp');
 const optimized=new URL('..'+match[1],import.meta.url);
 assert.ok(fs.existsSync(optimized));
 assert.ok(fs.statSync(optimized).size<100_000);
});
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
 const begin=source.indexOf('  function formMarkup('),end=source.indexOf('  // Shared presentation only:',begin);
 assert.ok(begin>=0&&end>begin);
 const location={pathname:'/'};
 const ctx=vm.createContext({location,allQuoteMarkup:()=> 'all-catalogue',promoFormMarkup:inline=>inline?'fixed-inline':'fixed-modal',currentPromo:null,currentRegular:null,selectedDestination:()=> 'Spiti Valley',destinations:['Spiti Valley','Narkanda'],esc:String});
 vm.runInContext(source.slice(begin,end)+'\n globalThis.render=formMarkup;',ctx);
 for(const path of ['/','/index.html']){location.pathname=path;assert.equal(ctx.render(false),'all-catalogue');}
 for(const path of ['/spiti-valley-tours/','/narkanda-tours/','/packages/','/narkanda-tours/index.html']){
  location.pathname=path;const markup=ctx.render(false);assert.match(markup,/id="hoeWebsiteLeadForm"/);assert.match(markup,/name="groupSharing"/);assert.match(markup,/name="consent"/);assert.doesNotMatch(markup,/name="departureId"/);
 }
 location.pathname='/winter-spiti-tours/';assert.equal(ctx.render(false),'fixed-inline');
 ctx.currentPromo={};assert.equal(ctx.render(true),'fixed-modal');
 assert.match(source,/if\(modal&&currentPromo\)return promoFormMarkup\(\)/);
 assert.match(source,/if\(allSelected\)\{\s*const fresh=await fetchAllQuoteCatalogue\(\)/);
 assert.match(source,/allSelected\?\.departure\?allSelected.departure.start/);
 assert.match(source,/submit-website-enquiry/);
});

test('homepage defers the heavy inline quote until contact is near while direct enquiry capture stays ready',()=>{
 let callback,observed,formLookups=0;
 const contact={querySelector(){return null;}};
 class Observer { constructor(fn,options){callback=fn;this.options=options;} observe(node){observed=node;} disconnect(){} }
 const document={readyState:'complete',head:null,querySelector(){return null;},addEventListener(){},
  getElementById(id){if(id==='contact')return contact;if(id==='hoeWebsiteLeadForm')formLookups++;return null;}};
 const window={addEventListener(){},removeEventListener(){}};
 const location=new URL('https://example.invalid/');
 vm.runInNewContext(source,{window,document,location,URL,URLSearchParams,IntersectionObserver:Observer});
 assert.equal(observed,contact);assert.equal(formLookups,0);assert.equal(typeof window.HOELeadCapture.open,'function');
 callback([{isIntersecting:false}]);assert.equal(formLookups,0);
 callback([{isIntersecting:true}]);assert.equal(formLookups,1);
});

test('free shared departure qualification is saved in notes and WhatsApp but not analytics',async()=>{const h=harness({preferences:{groupSharing:'Yes',groupFlex:'3',groupBudget:'16000'}});await h.submit();const n=h.requests[0].body.notes;assert.match(n,/Group sharing: Yes\nDate flexibility days: 3\nGroup budget per person: 16000/);assert.match(decodeURIComponent(h.location.href),/Group sharing: Yes/);assert.ok(!JSON.stringify(h.events).includes('16000'));});
test('private preference does not advertise date flexibility and invalid values are ignored',async()=>{const h=harness({preferences:{groupSharing:'No',groupFlex:'7',groupBudget:'1000001'}});await h.submit();assert.match(h.requests[0].body.notes,/Group sharing: No/);assert.doesNotMatch(h.requests[0].body.notes,/Date flexibility days:|Group budget per person:/);});

test('public shared matcher uses exact route, bounded dates, valid interest only',()=>{const code=fs.readFileSync(new URL('../live-departures.js',import.meta.url),'utf8');const fn=vm.runInNewContext(code.slice(code.indexOf('function matchSharedRows('),code.indexOf('function mountSharedMatcher('))+'\nmatchSharedRows');const p={"date":"2027-01-04","flex":3,"persons":2,"destination":"Spiti Valley","pickup":"Chandigarh","drop":"Chandigarh"},rows=[{"travel_date":"2027-01-05","destination":"Spiti Valley","pickup":"Chandigarh","drop_point":"Chandigarh","traveller_count":4,"enquiry_count":1},{"travel_date":"2027-01-04","destination":"Spiti Valley","pickup":"Chandigarh","drop_point":"Chandigarh","traveller_count":2,"enquiry_count":1},{"travel_date":"2027-01-08","destination":"Spiti Valley","pickup":"Chandigarh","drop_point":"Chandigarh","traveller_count":20,"enquiry_count":1},{"travel_date":"2027-01-03","destination":"Spiti Valley","pickup":"Delhi","drop_point":"Chandigarh","traveller_count":10,"enquiry_count":1},{"travel_date":"2027-01-03","destination":"Spiti Valley","pickup":"Chandigarh","drop_point":"Flexible","traveller_count":12,"enquiry_count":1},{"travel_date":"2027-01-05","destination":"Kinnaur","pickup":"Chandigarh","drop_point":"Chandigarh","traveller_count":11,"enquiry_count":1}];assert.equal(fn(rows,p,'2026-12-10').length,2);assert.equal(fn(rows,p,'2026-12-10')[0].travel_date,'2027-01-05');assert.equal(fn(rows,{...p,flex:0},'2026-12-10').length,1);assert.equal(fn(rows,{...p,persons:0},'2026-12-10').length,0);assert.equal(fn(rows,{...p,date:'2027-02-30'},'2026-12-10').length,0);assert.equal(fn(rows,p,'2027-01-05').length,0);});

test('shared join blocks overlapping requests and stale dates',()=>{const code=fs.readFileSync(new URL('../live-departures.js',import.meta.url),'utf8');assert.match(code,/if\(d\?\.open\|\|d\?\.dataset\.pending==="true"\)return/);assert.match(code,/!f\.reportValidity\(\)\|\|chosen<today\(\)/);assert.match(code,/finally\{delete d\.dataset\.pending;\}/);});

test('cab quote entry and incomplete package enquiries work on small and large screens', async t => {
  const pagePath = '/spiti-valley-taxi-service/';
  const html = fs.readFileSync(new URL('..' + pagePath + 'index.html', import.meta.url), 'utf8');
  const packagePath = '/kinnaur-valley-tour-package/';
  const packagePage = fs.readFileSync(new URL('..' + packagePath + 'index.html', import.meta.url), 'utf8');
  const packageScript = fs.readFileSync(new URL('../destination-package-parity.js', import.meta.url), 'utf8');
  const probe = `<script>window.addEventListener('load', () => {
    const quote = document.querySelector('#published-cab-options a[href*="wa.me"]');
    if (!quote || document.getElementById('hoeWebsiteLeadForm')) return;
    window.addEventListener("click", event => event.preventDefault(), {once:true});
    quote.click();
    const dialog = document.querySelector('dialog[open]');
    const bounds = dialog?.getBoundingClientRect();
    if (dialog?.querySelector('[name="service"]')?.value === 'Cab / sightseeing' &&
        dialog.querySelector('input[type="checkbox"]:not(:checked)') &&
        bounds.width > 0 && bounds.left >= -1 && bounds.right <= innerWidth + 1) {
      document.documentElement.dataset.cabQuoteVerified = 'yes';
    }
  });</script>`;
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0];
    if (path === pagePath) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none'");
      res.end(html.replace('</body>', probe + '</body>'));
    } else if (path === packagePath) {
      res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; form-action 'none'");
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(packagePage);
    } else if (path === '/destination-package-parity.js') {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(packageScript);
    } else if (path === '/website-lead-form.js') {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(source);
    } else {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const driver = spawn('chromedriver', ['--port=0'], {stdio:['ignore','pipe','pipe']});
  t.after(() => driver.kill());
  let log = '';
  const port = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('ChromeDriver startup timed out')), 10000);
    driver.stdout.on('data', chunk => {
      log += chunk;
      const match = log.match(/started successfully on port (\d+)/);
      if (match) { clearTimeout(timer); resolve(match[1]); }
    });
    driver.once('error', err => { clearTimeout(timer); reject(err); });
  });
  const command = async (path, body, method='POST') => {
    const response = await fetch('http://127.0.0.1:' + port + path, {
      method, headers:{'Content-Type':'application/json'}, body:body && JSON.stringify(body)
    });
    const {value} = await response.json();
    assert.ok(response.ok, value?.message);
    return value;
  };
  const session = await command('/session', {capabilities:{alwaysMatch:{
    browserName:'chrome', 'goog:chromeOptions':{args:['--headless','--no-sandbox','--disable-background-networking','--host-resolver-rules=EXCLUDE 127.0.0.1, EXCLUDE localhost, MAP * ~NOTFOUND']}
  }}});
  const prefix = '/session/' + session.sessionId;
  try {
    for (const [width,height] of [[390,844],[1440,900]]) {
      await command(prefix + '/goog/cdp/execute', {cmd:'Emulation.setDeviceMetricsOverride',params:{width,height,deviceScaleFactor:1,mobile:false}});
      await command(prefix + '/url', {url:'http://127.0.0.1:' + server.address().port + pagePath});
      const actual = await command(prefix + '/execute/sync', {script:'return [innerWidth, document.documentElement.dataset.cabQuoteVerified]',args:[]});
      assert.deepEqual(actual,[width,'yes']);
      await command(prefix + '/url', {url:'http://127.0.0.1:' + server.address().port + packagePath});
      const result = await command(prefix + '/execute/sync', {args:[], script:`
        let requests = 0, reveal = null;
        window.fetch = () => { requests++; return Promise.reject(Error('fixture')); };
        window.scrollTo = options => { reveal = options.top; };
        document.querySelector('[data-choose-action]').click();
        const form = document.getElementById('destination-options');
        const first = form.querySelector('[aria-invalid="true"]');
        const target = first.closest('label') || first.parentElement;
        const header = document.querySelector('body > #winter-pilot-header,body > header');
        const tabs = document.querySelector('#tour .hoe-selected-trip-sticky') || document.querySelector('#tour .tabs');
        const offset = Math.max(0,header?.getBoundingClientRect().bottom || 0) + Math.max(0,tabs?.getBoundingClientRect().height || 0) + 18;
        const expected = Math.max(0,scrollY + target.getBoundingClientRect().top - offset);
        const indicator = document.getElementById('hoe-quote-error-' + first.name);
        return [requests, location.pathname, !!document.querySelector('dialog[open]'),
          reveal !== null && Math.abs(expected-reveal)<1, indicator?.textContent, indicator?.hidden];
      `});
      assert.deepEqual(result,[0,packagePath,false,true,'Required',false]);
    }
  } finally {
    await command(prefix, undefined, 'DELETE');
  }
});

test('GA4 filters unsafe paths in config, queued and immediate events while preserving commercial URLs', async () => {
  const analytics = fs.readFileSync(new URL('../analytics.js', import.meta.url), 'utf8');
  for (const [path, expected] of [
    ['/guest/1234567890/', '/'],
    ['/guest%40example.invalid/', '/'],
    ['/spiti-valley-taxi-service/', '/spiti-valley-taxi-service/']
  ]) {
    const location = new URL('https://example.invalid' + path + '?utm_source=google&private=discard#secret');
    const window = {location};
    const document = {addEventListener(){}, createElement:()=>({}), head:{appendChild(){}}};
    vm.runInNewContext(analytics, {window, document, location, URL, URLSearchParams,
      fetch: async () => ({ok:true, json:async () => ({measurementId:'G-FIXTURE'})})});
    window.HOEAnalytics.track('enquiry_whatsapp_fallback', {page_path:path});
    await new Promise(resolve => setImmediate(resolve));
    window.HOEAnalytics.track('whatsapp_click', {page_path:path});
    const [, config, fallback, click] = window.dataLayer;
    assert.equal(config[2].page_location, location.origin + expected);
    assert.equal(fallback[2].page_path, expected);
    assert.equal(click[2].page_path, expected);
    assert.equal(click[2].acquisition_channel, 'google_search');
    assert.equal(click[2].acquisition_landing, expected);
    assert.equal(window.dataLayer.slice(2).map(args => args[1]).join(','), 'enquiry_whatsapp_fallback,whatsapp_click');
  }
});

test('public lower-cost matcher panel is removed while the live calendar remains',()=>{const page=fs.readFileSync(new URL('../live-departures/index.html',import.meta.url),'utf8');assert.doesNotMatch(page,/id="hoe-shared-match"|Find a lower-cost shared trip/);assert.match(page,/id="live-departures"[^>]*data-live-departures="all"/);assert.match(page,/src="\/live-departures\.js\?/);});

test('custom quotes tolerate unavailable acquisition and only hand off after confirmed save', async () => {
  const js = fs.readFileSync(new URL('../destination-package-parity.js', import.meta.url), 'utf8');
  const start = js.indexOf('form.addEventListener("submit",async ev=>');
  const end = js.indexOf('\nsync();', start);
  assert.ok(start >= 0 && end > start);
  const unavailable = () => { throw Error('storage unavailable'); };
  const path = '/kinnaur-valley-tour-package/';
  for (const [getAcquisition, channel, landing, confirmed] of [
    [unavailable, 'unknown', '/', true],
    [() => ({channel:'chatgpt', landing:'/spiti-valley-tours/'}), 'chatgpt', '/spiti-valley-tours/', true],
    [() => ({channel:'guest-1234567890', landing:'/1234567890/'}), 'unknown', '/', true],
    [unavailable, 'unknown', '/', false]
  ]) {
    const requests = [], events = [], location = {pathname:path, href:path};
    let submitQuote;
    const form = {elements:{name:{value:'Fixture'}, phone:{value:'9999999999'}},
      addEventListener(_, handler){ submitQuote = handler; }};
    const submit = {};
    vm.runInNewContext(js.slice(start, end), {
      form, submit, location, saved:false, validationStarted:false, status:{}, a:{},
      root:{dataset:{destination:'Kinnaur'}}, persons:{value:'2'}, details:()=>[],
      checkQuoteFields:()=>true, requestedDate:()=>'', AbortController, setTimeout, clearTimeout,
      window:{HOEAnalytics:{getAcquisition}}, trackPackageEvent:name=>events.push(name),
      fetch:async (_, options)=>{
        requests.push(JSON.parse(options.body));
        return {ok:true, json:async()=>({saved:confirmed})};
      }
    });
    await submitQuote({preventDefault(){}});
    assert.equal(requests.length, 1);
    assert.equal(requests[0].sourceDetails,
      'Website lead form · Channel: '+channel+' · Landing: '+landing+' · Enquiry: '+path+' · Custom package quote enquiry');
    assert.deepEqual(events, confirmed ? ['generate_lead','whatsapp_click'] : []);
    assert.equal(location.href.startsWith('https://wa.me/'), confirmed);
    assert.equal(submit.disabled, confirmed);
  }
});

test('live calendar reads and join requests work without AbortSignal.timeout and still time out', async () => {
  const js = fs.readFileSync(new URL('../live-departures.js', import.meta.url), 'utf8');
  const start = js.indexOf('async function get(');
  const end = js.indexOf('function matches(', start);
  assert.ok(start >= 0 && end > start);
  const calls = [];
  let expire, active = false;
  const get = vm.runInNewContext(js.slice(start, end) + '\nget', {
    AbortSignal: {}, AbortController,
    setTimeout(fn, ms) {
      assert.equal(ms, 8000);
      expire = fn;
      active = true;
      return 1;
    },
    clearTimeout(id) { assert.equal(id, 1); active = false; },
    fetch: async (url, opts) => {
      calls.push(opts);
      assert.equal(opts.cache, 'no-store');
      if (url === '/offline') throw Error('offline');
      return {ok:true, json:async () => {
        assert.equal(active, true);
        if (url === '/slow') {
          expire();
          opts.signal.throwIfAborted();
        }
        return url === '/join' ? {saved:true} : [];
      }};
    }
  });
  assert.deepEqual(await get('/calendar'), []);
  assert.equal(active, false);
  assert.deepEqual(await get('/join', {method:'POST', body:'{}'}), {saved:true});
  assert.equal(calls[1].method, 'POST');
  assert.equal(calls[1].body, '{}');
  assert.equal(active, false);
  await assert.rejects(get('/slow'), {name:'AbortError'});
  assert.equal(active, false);
  assert.equal(calls[1].signal.aborted, false);
  await assert.rejects(get('/offline'), /offline/);
  assert.equal(active, false);
  assert.equal(calls.length, 4);
});


test('calling desk prioritizes untouched leads at least 24 hours old without exposing archived or contacted leads',()=>{
 const html=fs.readFileSync(new URL('../calling-staff.html',import.meta.url),'utf8');
 const a=html.indexOf('function staleNewLead('),b=html.indexOf('function due(',a);
 assert.ok(a>=0&&b>a);
 const classify=vm.runInNewContext(html.slice(a,b)+'\nstaleNewLead',{statusOf:l=>l.lead_status||'New',Date,Number});
 const now=Date.parse('2026-12-14T12:00:00Z');
 assert.equal(classify({created_at:'2026-12-13T12:00:00Z',lead_status:'New'},now),true);
 assert.equal(classify({created_at:'2026-12-13T12:00:01Z',lead_status:'New'},now),false);
 assert.equal(classify({created_at:'2026-12-12T12:00:00Z',lead_status:'Contacted'},now),false);
 assert.equal(classify({created_at:'2026-12-12T12:00:00Z',archived_at:'2026-12-13T12:00:00Z'},now),false);
 assert.equal(classify({created_at:'not-a-date'},now),false);
 assert.ok(html.includes('id="staleLeadShortcut"'));
 assert.ok(html.includes('value="stale-new"'));
 assert.ok(html.includes("mode!=='stale-new'||staleNewLead(l)"));
});


test('4x4 expedition lead view identifies campaign without counting general Spiti leads as bookings',()=>{
 const html=fs.readFileSync(new URL('../calling-staff.html',import.meta.url),'utf8');
 const a=html.indexOf('function spiti4x4Lead('),b=html.indexOf('function render(){',a);
 assert.ok(a>=0&&b>a);
 const classify=vm.runInNewContext(html.slice(a,b)+'\\nspiti4x4Lead'.replace('\\n','\n'));
 assert.equal(classify({source_details:'Website lead form · Channel: google · Landing: / · Enquiry: /winter-spiti-4x4-expedition/'}),true);
 assert.equal(classify({trip_details:'Winter Spiti 4×4 Expedition 2027'}),true);
 assert.equal(classify({destination:'Spiti Valley'}),false);
 assert.equal(classify({destination:'Winter Spiti 4x4'}),false);
 assert.ok(html.includes("mode==='spiti4x4'?leads.filter(spiti4x4Lead)"));
 assert.ok(html.includes('id="spiti4x4Shortcut"'));
});

test('admin daily website lead graph counts unique website enquiries in IST without new data access',()=>{
 const html=fs.readFileSync(new URL('../calling-staff.html',import.meta.url),'utf8');
 const a=html.indexOf('function dailyWebsiteSeries('),b=html.indexOf('function clearDailyWebsiteLeads(',a);
 assert.ok(a>=0&&b>a);
 const followupDay=value=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
 const series=vm.runInNewContext(html.slice(a,b)+'\ndailyWebsiteSeries',{followupDay,Date,Map,Set,String});
 const rows=series([
  {id:'web-today',source:'website',created_at:'2026-12-18T20:00:00Z'},
  {id:'web-today',source:'website',created_at:'2026-12-18T20:00:00Z'},
  {id:'web-yesterday',source:'Website',created_at:'2026-12-18T10:00:00Z'},
  {id:'manual',source:'manual',created_at:'2026-12-18T20:00:00Z'},
  {id:'old',source:'website',created_at:'2026-12-01T10:00:00Z'}
 ],Date.parse('2026-12-19T06:30:00Z'),7);
 assert.equal(rows.length,7);
 assert.equal(JSON.stringify(rows.slice(-2)),JSON.stringify([
  {date:'2026-12-18',count:1},
  {date:'2026-12-19',count:1}
 ]));
 assert.match(html,/if\(!user\|\|!admin\)\{clearDailyWebsiteLeads\(\);return;\}/);
 assert.match(html,/dailyWebsiteSeries\(\[\.\.\.leads,\.\.\.archivedLeads\]/);
 assert.match(html,/Uses the already-authorised admin lead snapshot; no extra database reads or writes\./);
});
