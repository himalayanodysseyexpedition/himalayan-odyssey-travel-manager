// Staging review only. Copy with core.mjs to a dedicated Edge Function after schema and secrets review.
import {paymentEvent} from './core.mjs';
const env=(k:string)=>Deno.env.get(k)||'';
const reply=(status:number,body='')=>new Response(body,{status});
async function valid(raw:Uint8Array,header:string,secret:string){
 if(!secret||!/^[a-f0-9]{64}$/i.test(header))return false;
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const bytes=Uint8Array.from(header.match(/../g)!,x=>parseInt(x,16));
 return await crypto.subtle.verify('HMAC',key,bytes,raw);
}
async function save(rows:unknown[]){
 if(!rows.length)return true;
 const url=env('SUPABASE_URL'),key=env('SUPABASE_SERVICE_ROLE_KEY');
 if(!url||!key)return false;
 const r=await fetch(url+'/rest/v1/hoe_sales_agent_inbox?on_conflict=provider,event_id',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(rows)});
 return r.ok;
}
Deno.serve(async req=>{
 if(env('HOE_SALES_WEBHOOK_INTAKE')!=='staging')return reply(503);
 const url=new URL(req.url),provider=url.searchParams.get('provider');
 if(provider!=='whatsapp'&&provider!=='razorpay')return reply(404);
 if(req.method==='GET'&&provider==='whatsapp'){
  const token=env('HOE_WHATSAPP_VERIFY_TOKEN'),challenge=url.searchParams.get('hub.challenge');
  return token&&challenge&&url.searchParams.get('hub.mode')==='subscribe'&&url.searchParams.get('hub.verify_token')===token?reply(200,challenge):reply(403);
 }
 if(req.method!=='POST')return reply(405);
 try{
  const raw=new Uint8Array(await req.arrayBuffer());if(raw.byteLength>262144)return reply(413);
  const sig=provider==='whatsapp'?(req.headers.get('x-hub-signature-256')||'').replace(/^sha256=/,''):(req.headers.get('x-razorpay-signature')||'');
  if(!await valid(raw,sig,env(provider==='whatsapp'?'HOE_WHATSAPP_APP_SECRET':'HOE_RAZORPAY_WEBHOOK_SECRET')))return reply(401);
  const e=JSON.parse(new TextDecoder().decode(raw)),rows=[];
  if(provider==='razorpay'){
   const p=paymentEvent(e);if(p)rows.push({provider,event_id:p.id,payload:p});
  }else{
   const expected=env('HOE_WHATSAPP_PHONE_NUMBER_ID');if(!expected)return reply(503);
   for(const entry of e.entry||[])for(const change of entry.changes||[]){
    const v=change.value;if(v?.metadata?.phone_number_id!==expected)continue;
    for(const m of v.messages||[])if(typeof m.id==='string'&&typeof m.from==='string'&&m.type==='text'&&typeof m.text?.body==='string')rows.push({provider,event_id:m.id,payload:{from:m.from,text:m.text.body.slice(0,4000),timestamp:m.timestamp}});
   }
  }
  return await save(rows)?reply(200,'ok'):reply(503);
 }catch{return reply(400)}
});
