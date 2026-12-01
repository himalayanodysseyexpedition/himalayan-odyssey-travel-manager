import webpush from "npm:web-push@3.6.7";
import {createClient} from "npm:@supabase/supabase-js@2.49.4";
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const messages:Record<string,string>={new:"A new guest lead is available. Open Calling Desk to view it.",updated:"A lead has been updated. Open Calling Desk for the latest details.",assigned:"Lead assignment has changed. Open Calling Desk.",released:"A lead has returned to the available queue.",removed:"The lead queue has changed. Open Calling Desk.",followup:"Guest follow-up is due. Open Calling Desk to review your reminders.",test:"Background notifications are working on this device."};
function response(status:number,body:Record<string,unknown>){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})}
function validEndpoint(value:unknown){if(typeof value!=="string"||value.length>2048)return false;try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&!u.hash&&(/^(fcm\.googleapis\.com|(?:[a-z0-9-]+\.)*push\.services\.mozilla\.com|(?:[a-z0-9-]+\.)*push\.apple\.com|(?:[a-z0-9-]+\.)*notify\.windows\.com)$/i.test(u.hostname))}catch{return false}}
Deno.serve(async req=>{
 if(req.method!=="POST")return response(405,{error:"Method not allowed"});
 try{
  const raw=await req.text();
  if(raw.length>1024)return response(413,{error:"Request too large"});
  const {event_id,token}=JSON.parse(raw);
  if(typeof event_id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(event_id)||typeof token!=="string"||!/^[0-9a-f]{64}$/.test(token))return response(401,{error:"Invalid event"});
  const keys=webpush.generateVAPIDKeys();
  const {data,error}=await db.rpc("calling_push_take",{p_event:event_id,p_token:token,p_public:keys.publicKey,p_private:keys.privateKey});
  if(error)return response(500,{error:"Dispatch lookup failed"});
  if(!data)return response(401,{error:"Invalid or previously dispatched event"});
  const payload=JSON.stringify({title:"Himalayan Odyssey • Calling Desk",body:messages[data.kind]||"Calling Desk has an update.",tag:"calling-"+event_id});
  let sent=0,failed=0;const expired:{id:string,updated_at:string}[]=[];
  const devices=Array.isArray(data.devices)?data.devices:[];
  for(let i=0;i<devices.length;i+=10){
   await Promise.all(devices.slice(i,i+10).map(async(d:any)=>{
    if(!validEndpoint(d.endpoint)){failed++;return}
    try{
     await webpush.sendNotification({endpoint:d.endpoint,keys:{p256dh:d.p256dh,auth:d.auth}},payload,{vapidDetails:{subject:"https://himalayanexpedition.co.in",publicKey:data.public_key,privateKey:data.private_key},TTL:1800,urgency:"high",timeout:6500});
     sent++;
    }catch(e:any){if(e?.statusCode===404||e?.statusCode===410){expired.push({id:d.id,updated_at:d.updated_at})}else{failed++}}
   }));
  }
  const done=await db.rpc("calling_push_finish",{p_event:event_id,p_sent:sent,p_failed:failed,p_expired:expired});
  if(done.error)return response(500,{error:"Dispatch bookkeeping failed"});
  return response(200,{sent,failed,expired:expired.length});
 }catch{return response(400,{error:"Dispatch unavailable"})}
});