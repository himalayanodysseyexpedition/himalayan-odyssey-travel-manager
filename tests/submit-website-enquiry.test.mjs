import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';

const origin='https://himalayanexpedition.co.in';
const stubBase='https://example.invalid';
const originalFetch=globalThis.fetch;
let handler, calls=[], envEnabled=true, rpcResult=true, rpcStatus=200;
let requestNumber=0;

before(async()=>{
 globalThis.Deno={
  env:{get:key=>!envEnabled?undefined:key==='SUPABASE_URL'?stubBase:key==='SUPABASE_SERVICE_ROLE_KEY'?'fixture-service-key':undefined},
  serve:fn=>{handler=fn;},
 };
 globalThis.fetch=async(input,options)=>{
  const url=new URL(input), headers=new Headers(options.headers);
  calls.push({url,options,headers,body:JSON.parse(options.body)});
  assert.equal(url.origin,stubBase);
  assert.equal(url.pathname,'/rest/v1/rpc/hoe_save_website_enquiry_once');
  assert.equal(options.method,'POST');
  assert.equal(headers.get('apikey'),'fixture-service-key');
  return Response.json(rpcResult,{status:rpcStatus});
 };
 await import('../supabase/functions/submit-website-enquiry/index.ts');
 assert.equal(typeof handler,'function');
});

after(()=>{globalThis.fetch=originalFetch;delete globalThis.Deno;});

function validPayload(overrides={}){
 return {
  name:'Test Traveller',phone:'9876543210',persons:2,destination:'Spiti Valley',
  travelDate:'2027-01-20',budget:30000,sourceDetails:'Website enquiry',notes:'Private tour',
  ...overrides,
 };
}

function req(options={}){
 const {method='POST',from=origin,ip}=options;
 const body=Object.hasOwn(options,'body')?options.body:validPayload();
 const headers=new Headers({'x-forwarded-for':ip||`198.51.100.${++requestNumber}`});
 if(from)headers.set('Origin',from);
 if(body!==undefined)headers.set('Content-Type','application/json');
 return new Request(stubBase+'/functions/v1/submit-website-enquiry',{
  method,headers,body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body),
 });
}

test('untrusted origins and unsupported methods are denied before database access',async()=>{
 calls=[];
 assert.equal((await handler(req({from:'https://untrusted.invalid'}))).status,403);
 assert.equal((await handler(req({method:'GET',body:undefined}))).status,405);
 assert.equal(calls.length,0);
});

test('allowed CORS preflight is read-only',async()=>{
 calls=[];
 const response=await handler(req({method:'OPTIONS',body:undefined}));
 assert.equal(response.status,200);
 assert.equal(response.headers.get('access-control-allow-origin'),origin);
 assert.equal(calls.length,0);
});

test('honeypot submissions are acknowledged without storing a lead',async()=>{
 calls=[];
 const response=await handler(req({body:validPayload({website:'https://spam.invalid'})}));
 assert.equal(response.status,200);
 assert.deepEqual(await response.json(),{saved:true});
 assert.equal(calls.length,0);
});

test('invalid enquiry fields fail closed before database access',async()=>{
 calls=[];
 for(const body of [
  validPayload({phone:'123'}),validPayload({persons:0}),validPayload({destination:''}),
  validPayload({budget:50000001}),'{not-json',
 ]){
  assert.equal((await handler(req({body}))).status,400);
 }
 assert.equal(calls.length,0);
});

test('valid enquiry uses the atomic deduplicating RPC and owner-controlled fields',async()=>{
 calls=[];rpcResult=true;rpcStatus=200;
 const response=await handler(req({body:validPayload({phone:'98765-43210',budget:30000.4,owner_id:'attacker',p_owner:'attacker'})}));
 assert.equal(response.status,200);
 assert.deepEqual(await response.json(),{saved:true});
 assert.equal(calls.length,1);
 assert.equal(calls[0].body.p_phone,'9876543210');
 assert.equal(calls[0].body.p_budget,30000);
 assert.equal(calls[0].body.p_destination,'Spiti Valley');
 assert.equal(typeof calls[0].body.p_owner,'string');
 assert.notEqual(calls[0].body.p_owner,'attacker');
 assert.equal(Object.hasOwn(calls[0].body,'owner_id'),false);
});

test('RPC rejection and missing configuration return explicit fallback responses',async()=>{
 calls=[];rpcResult=false;rpcStatus=200;
 let response=await handler(req());
 assert.equal(response.status,500);
 assert.equal((await response.json()).saved,false);
 assert.equal(calls.length,1);

 envEnabled=false;calls=[];
 try{
  response=await handler(req());
  assert.equal(response.status,503);
  assert.equal((await response.json()).saved,false);
  assert.equal(calls.length,0);
 }finally{
  envEnabled=true;rpcResult=true;rpcStatus=200;
 }
});
