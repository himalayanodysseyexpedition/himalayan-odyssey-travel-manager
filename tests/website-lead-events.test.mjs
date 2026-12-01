import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../website-lead-form.js',import.meta.url),'utf8');
function harness({saved=true,throws=false,analytics=true,honeypot='',valid=true,networkError=false,acquisitionError=false,acquisitionValue={channel:'google_search',landing:'/'},navigationError=false}={}){
 const events=[],requests=[],handlers={};
 let activeLink=null;
 const status={dataset:{},textContent:'',after(link){activeLink=link;}};
 const button={disabled:false,textContent:''};
 const dateInput={};
 const fallback={dataset:{},remove(){activeLink=null;}};
 const fields={name:'Fixture Guest',phone:'9999999999',destination:'Spiti Valley',persons:'2',startCity:'Chandigarh',website:honeypot,consent:'on'};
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
