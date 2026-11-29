import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../review/booking-dashboard-candidate.txt',import.meta.url),'utf8');
const leadId='11111111-1111-4111-8111-111111111111',bookingId='22222222-2222-4222-8222-222222222222';
function harness({result={data:bookingId,error:null},prompts=['2','1500','500','fixture','100'],reject=false,refreshError=false,delay=false}={}){
 const calls=[],alerts=[],button={dataset:{confirm:leadId},disabled:false};let reloads=0,resolve;
 const db={rpc:async(name,payload)=>{calls.push({name,payload});if(reject)throw Error('network');if(delay)return new Promise(r=>{resolve=r;});return result;},from(){throw Error('Legacy write is forbidden');}};
 const context=vm.createContext({db,D:{leads:[{id:leadId,budget:1000}]},target:{closest:()=>button},button,prompt:()=>prompts.shift(),alert:x=>alerts.push(x),load:async()=>{reloads++;if(refreshError)throw Error('refresh');}});
 vm.runInContext('async function run(){'+source+'\n}',context);
 return {run:()=>context.run(),calls,alerts,button,reloads:()=>reloads,release:()=>resolve(result)};
}
test('one RPC, exact financial inputs, confirmed UUID, reload once',async()=>{const h=harness();await h.run();assert.equal(h.calls.length,1);assert.equal(h.calls[0].name,'convert_lead_once');assert.deepEqual(JSON.parse(JSON.stringify(h.calls[0].payload)),{p_lead_id:leadId,p_quantity:2,p_unit_price:1500,p_supplier_cost:500,p_supplier_details:'fixture',p_advance:100});assert.equal(h.reloads(),1);assert.match(h.alerts[0],/successfully/);assert.equal(h.button.disabled,false);});
test('same button repeat during request is blocked',async()=>{const h=harness({delay:true});const first=h.run();assert.equal(h.button.disabled,true);await h.run();assert.equal(h.calls.length,1);h.release();await first;assert.equal(h.reloads(),1);});
test('missing RPC or denied request never falls back to legacy writes',async()=>{const h=harness({result:{data:null,error:{code:'PGRST202'}}});await h.run();assert.equal(h.calls.length,1);assert.equal(h.reloads(),0);assert.match(h.alerts[0],/unavailable/);assert.equal(h.button.disabled,false);});
test('malformed or empty booking ID does not report success',async()=>{for(const data of [null,{},'not-a-uuid']){const h=harness({result:{data,error:null}});await h.run();assert.equal(h.reloads(),0);assert.match(h.alerts[0],/unavailable/);}});
test('network uncertainty leaves retry and reconciliation guidance',async()=>{const h=harness({reject:true});await h.run();assert.equal(h.reloads(),0);assert.match(h.alerts[0],/reconcile/);assert.equal(h.button.disabled,false);});
test('confirmed booking with failed refresh remains confirmed, not a failed write',async()=>{const h=harness({refreshError:true});await h.run();assert.equal(h.calls.length,1);assert.match(h.alerts[0],/Booking confirmed/);});
test('invalid quantity, invalid amounts and cancellation do not call RPC',async()=>{for(const prompts of [[null],['0'],['2147483648'],['2','-5'],['2','1e308'],['2','1000','-2'],['2','1000','','', '-1']]){const h=harness({prompts});await h.run();assert.equal(h.calls.length,0);}});
test('unknown supplier cost stays null',async()=>{const h=harness({prompts:['1','1000','','','0']});await h.run();assert.equal(h.calls[0].payload.p_supplier_cost,null);assert.equal(h.calls[0].payload.p_supplier_details,null);});
