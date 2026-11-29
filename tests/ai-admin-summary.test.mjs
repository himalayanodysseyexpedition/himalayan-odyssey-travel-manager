import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';

const origin='https://himalayanexpedition.co.in';
const userA='11111111-1111-4111-8111-111111111111';
const userB='22222222-2222-4222-8222-222222222222';
const stubBase='https://example.invalid';
const originalFetch=globalThis.fetch;
let handler, calls=[], failTable, envEnabled=true;
const tokens=new Map([['fixture-a',{id:userA}],['fixture-b',{id:userB}],['anonymous',{id:userA,is_anonymous:true}],['malformed',{id:'not-a-uuid'}]]);
const counts={leads:8,bookings:0,transactions:2};

before(async()=>{
 globalThis.Deno={env:{get:key=>!envEnabled?undefined:key==='SUPABASE_URL'?stubBase:key==='SUPABASE_ANON_KEY'?'fixture-public-key':undefined},serve:fn=>{handler=fn;}};
 globalThis.fetch=async(input,options)=>{
  const url=new URL(input), headers=new Headers(options.headers);
  calls.push({url,method:options.method||'GET',headers});
  assert.equal(url.origin,stubBase);
  assert.equal(headers.get('apikey'),'fixture-public-key');
  if(url.pathname==='/auth/v1/user'){
   const user=tokens.get(headers.get('authorization')?.replace('Bearer ',''));
   return user?Response.json(user):Response.json({error:'invalid or expired'},{status:401});
  }
  const table=url.pathname.split('/').at(-1);
  assert.equal(options.method,'HEAD');
  if(table===failTable)return new Response(null,{status:500});
  return new Response(null,{headers:{'content-range':'*/'+counts[table]}});
 };
 await import('../supabase/functions/ai-admin-summary/index.ts');
 assert.equal(typeof handler,'function');
});
after(()=>{globalThis.fetch=originalFetch;delete globalThis.Deno;});
function req({method='POST',token,from=origin,body}={}){
 const headers=new Headers();
 if(from)headers.set('Origin',from);
 if(token!==undefined)headers.set('Authorization',token);
 if(body)headers.set('Content-Type','application/json');
 return new Request(stubBase+'/functions/v1/ai-admin-summary',{method,headers,body});
}
test('missing and malformed credentials are denied without database access',async()=>{
 calls=[];for(const token of [undefined,'Basic abc','Bearer token extra']){const r=await handler(req({token}));assert.equal(r.status,401);}
 assert.equal(calls.length,0);
});
test('untrusted origin and unsupported methods are denied',async()=>{
 calls=[];const r=await handler(req({from:'https://untrusted.invalid',token:'Bearer fixture-a'}));assert.equal(r.status,403);assert.equal(r.headers.get('access-control-allow-origin'),null);
 assert.equal((await handler(req({method:'GET'}))).status,405);
 assert.equal(calls.length,0);
});
test('allowed CORS preflight is read-only',async()=>{
 calls=[];const r=await handler(req({method:'OPTIONS'}));assert.equal(r.status,204);assert.equal(r.headers.get('access-control-allow-origin'),origin);assert.equal(calls.length,0);
});
test('invalid or expired token rejected before table requests',async()=>{
 for(const token of ['invalid-token','expired-token']){calls=[];assert.equal((await handler(req({token:'Bearer '+token}))).status,401);assert.equal(calls.length,1);assert.equal(calls[0].url.pathname,'/auth/v1/user');}
});
test('anonymous or malformed authenticated identities denied',async()=>{
 for(const token of ['anonymous','malformed']){calls=[];assert.equal((await handler(req({token:'Bearer '+token}))).status,403);assert.equal(calls.length,1);}
});
test('owner filters come exclusively from validated identity, not request body',async()=>{
 for(const [token,id,other] of [['fixture-a',userA,userB],['fixture-b',userB,userA]]){
  calls=[];const r=await handler(req({token:'Bearer '+token,body:JSON.stringify({owner_id:other,table:'customers'})}));assert.equal(r.status,200);
  assert.equal(r.headers.get('cache-control'),'private, no-store');const body=await r.json();assert.equal(body.scope,'authenticated owner rows only');assert.deepEqual(body.counts,counts);
  assert.equal(Date.parse(body.to)-Date.parse(body.from),7*86400000);
  const queries=calls.slice(1);assert.equal(queries.length,3);
  assert.deepEqual(queries.map(x=>x.url.pathname.split('/').at(-1)).sort(),['bookings','leads','transactions']);
  for(const q of queries){assert.equal(q.method,'HEAD');assert.equal(q.url.searchParams.get('owner_id'),'eq.'+id);assert.equal(q.url.searchParams.get('select'),'id');assert.equal(q.headers.get('authorization'),'Bearer '+token);assert.equal(q.url.searchParams.getAll('created_at').length,2);}
 }
});
test('failed table returns null rather than a false zero',async()=>{
 failTable='transactions';try{const r=await handler(req({token:'Bearer fixture-a'}));assert.equal(r.status,200);const body=await r.json();assert.equal(body.counts.bookings,0);assert.equal(body.counts.transactions,null);}finally{failTable=undefined;}
});
test('missing configuration fails closed',async()=>{
 envEnabled=false;calls=[];try{assert.equal((await handler(req({token:'Bearer fixture-a'}))).status,503);assert.equal(calls.length,0);}finally{envEnabled=true;}
});
