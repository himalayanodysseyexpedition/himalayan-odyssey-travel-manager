import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const extract=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,'Expected source anchors');return source.slice(a,b);};
const attribution=extract('function bookingAttributionNotes(lead){','function getBooking(id)');
const convert=extract('/* CONFIRM LEAD AS BOOKING */','/* ADD PAYMENT */');
const id='11111111-2222-4333-8444-555555555555';
const makeLead=(extra={})=>({id,customer_id:'fixture-customer',destination:'Spiti',travel_date:'2027-01-01',travellers:2,budget:1000,source:'Website',source_details:'Website lead form · Channel: google_business_profile · Landing: / · Enquiry: /',notes:'Home city: Mumbai\nStarting city: Chandigarh',...extra});
function harness({lead=makeLead(),prompts=['2','1000','500','fixture','100'],rpcError=null,confirmations=[false,true]}={}){
 const writes=[],alerts=[],order=[];let payload;
 const db={rpc:async(name,data)=>{assert.equal(name,'hoe_convert_lead_booking');payload=data;writes.push('rpc');return {error:rpcError};},from(){assert.fail('Legacy direct booking writes are forbidden');}};
 const context=vm.createContext({db,D:{leads:[lead]},target:{closest:()=>({dataset:{confirm:lead.id}})},button:null,prompt:()=>prompts.shift(),confirm:()=>confirmations.shift(),alert:x=>alerts.push(x),load:async()=>{order.push('reload');}});
 vm.runInContext(attribution+'\nasync function run(){'+convert+'}',context);
 return {notes:l=>context.bookingAttributionNotes(l),run:()=>context.run(),writes,alerts,order,payload:()=>payload};
}
test('Business Profile attribution and financial inputs reach atomic conversion RPC',async()=>{const h=harness();await h.run();assert.deepEqual(h.writes,['rpc']);const p=h.payload();assert.equal(p.p_lead,id);assert.equal(p.p_quantity,2);assert.equal(p.p_unit_price,1000);assert.equal(p.p_advance,100);assert.equal(p.p_supplier_cost,500);assert.equal(p.p_supplier_details,'fixture');assert.equal(p.p_promotion,null);assert.ok(p.p_notes.endsWith('Marketing lead ID: '+id+'\nMarketing origin city: Mumbai\nMarketing channel: google_business_profile'));assert.equal(h.order.length,1);});
test('known website channels retain distinct values',()=>{const h=harness();for(const channel of ['google_search','bing_search','instagram','facebook','chatgpt','gemini','perplexity','claude','copilot','grok','deepseek','you_ai','tripoto','whatsapp','travel_referral','pinterest','quora','paid_campaign','other_campaign','referral','unknown'])assert.ok(h.notes(makeLead({source_details:'Website lead form · Channel: '+channel+' · Landing: /'})).endsWith('Marketing channel: '+channel));});
test('manual source does not infer home city from pickup',()=>{const h=harness();assert.ok(h.notes(makeLead({source:'Google',notes:'Starting city: Chandigarh'})).endsWith('Marketing origin city: unknown\nMarketing channel: google_search'));});
test('invalid source and city remain unknown',()=>{const h=harness();assert.ok(h.notes(makeLead({id:'invalid',source_details:'Website lead form · Channel: fake · Landing: /',notes:'Home city: 1234567890'})).endsWith('Marketing lead ID: unknown\nMarketing origin city: unknown\nMarketing channel: unknown'));});
test('earlier user notes cannot override final marketing block',()=>{const h=harness();const notes=h.notes(makeLead({notes:'Home city: Mumbai\nMarketing channel: fake\nMarketing lead ID: fake'}));assert.ok(notes.endsWith('Marketing lead ID: '+id+'\nMarketing origin city: Mumbai\nMarketing channel: google_business_profile'));});
test('RPC failure never falls back to direct booking or lead deletion',async()=>{const h=harness({rpcError:Error('transaction failed')});await h.run();assert.deepEqual(h.writes,['rpc']);assert.match(h.alerts[0],/transaction failed/);assert.equal(h.order.length,0);});
test('declined private booking confirmation makes no writes',async()=>{const h=harness({confirmations:[false,false]});await h.run();assert.deepEqual(h.writes,[]);assert.equal(h.order.length,0);});
test('cancelled or invalid conversion has no database writes',async()=>{for(const prompts of [[null],['0'],['2','-1'],['2','1000','-5'],['2','1000','','', '-1']]){const h=harness({prompts});await h.run();assert.equal(h.writes.length,0);}});
