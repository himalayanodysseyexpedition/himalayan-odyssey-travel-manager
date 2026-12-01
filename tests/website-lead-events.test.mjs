import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../website-lead-form.js',import.meta.url),'utf8');
function harness({saved=true,throws=false,analytics=true,honeypot='',valid=true,networkError=false}={}){
 const events=[],requests=[],handlers={};
 const status={dataset:{},textContent:'',after(){}};
 const button={disabled:false,textContent:''};
 const dateInput={};
 const fallback={dataset:{}};
 const fields={name:'Fixture Guest',phone:'9999999999',destination:'Spiti Valley',persons:'2',startCity:'Chandigarh',website:honeypot,consent:'on'};
 const form={dataset:{},querySelector(sel){return sel.includes('travelDate')?dateInput:sel.includes('status')?status:sel.includes('submit')?button:null;},addEventListener(type,fn){handlers[type]=fn;},reportValidity(){return valid;}};
 const location={pathname:'/',search:'',href:'https://example.invalid/'};
 // The general enquiry page has no package-specific metadata.
 const document={querySelector(){return null;},readyState:'complete',getElementById(id){return id==='hoeWebsiteLeadForm'?form:id==='hoe-lead-form-styles'?{}:null;},addEventListener(){},createElement(){return fallback;}};
 const window={addEventListener(){},setTimeout,clearTimeout};
 if(analytics)window.HOEAnalytics={getAcquisition:()=>({channel:'google_search',landing:'/'}),track:(name,params)=>{if(throws)throw Error('analytics unavailable');events.push({name,params});}};
 vm.runInNewContext(source,{window,document,location,URL,URLSearchParams,Date,AbortController,FormData:class{get(k){return fields[k]??null;}},fetch:async(url,options)=>{requests.push({url,body:JSON.parse(options.body)});if(networkError)throw Error('offline');return {ok:saved,json:async()=>({saved})};}});
 // The script's mount skips an existing form, so bind the isolated form by simulating insertion.
 if(!handlers.submit){
  let mounted=false;
  document.getElementById=id=>id==='hoeWebsiteLeadForm'?(mounted?form:null):id==='contact'?{querySelector:()=>({insertAdjacentHTML(){mounted=true;}})}:id==='hoe-lead-form-styles'?{}:null;
  delete window.HOELeadCapture;
  vm.runInNewContext(source,{window,document,location,URL,URLSearchParams,Date,AbortController,FormData:class{get(k){return fields[k]??null;}},fetch:async(url,options)=>{requests.push({url,body:JSON.parse(options.body)});if(networkError)throw Error('offline');return {ok:saved,json:async()=>({saved})};}});
 }
 return {events,requests,status,button,location,fallback,submit:()=>handlers.submit({preventDefault(){}})};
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
