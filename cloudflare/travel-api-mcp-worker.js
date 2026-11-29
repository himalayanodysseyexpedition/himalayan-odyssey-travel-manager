// Public read-only catalogue. Uses the existing public publishable key and RLS.
function availability(booked,total,full=false){const b=Number(booked),t=Number(total);const valid=booked!=null&&total!=null&&Number.isFinite(b)&&Number.isFinite(t)&&b>=0&&t>0;return {booked:valid?b:null,capacity:valid?t:null,available_seats:full?0:valid?Math.max(0,t-b):null,status:full||valid&&b>=t?"fully_booked":valid?"available":"on_request"};}
function parseDays(raw){const clean=v=>/^(not specified|none|n\/a|-|—)$/i.test(String(v??"").trim())?"":String(v??"").trim();return String(raw??"").replace(/\r\n?/g,"\n").trim().split(/\n\s*(?=Day\s*\d+\b)/i).filter(Boolean).map((block,i)=>{const lines=block.split("\n");const first=lines[0].trim();const header=/^Day\s*\d+\b/i.test(first);if(header)lines.shift();const si=lines.findIndex(l=>/^\s*Stay:/i.test(l));const di=lines.findIndex(l=>/^\s*Description:/i.test(l));return {day:header?Number(first.match(/\d+/)[0]):i+1,title:header?first:"Day "+(i+1),overnight_stay:si<0?"":clean(lines[si].replace(/^\s*Stay:\s*/i,"")),description:clean(di<0?lines.filter((_,j)=>j!==si).join("\n"):[lines[di].replace(/^\s*Description:\s*/i,""),...lines.slice(di+1)].join("\n"))};}).filter(d=>d.overnight_stay||d.description);}
function makeHandler(base,key){
 const routes=["/api/v1/packages","/api/v1/packages/{id}","/api/v1/packages/{id}/itinerary","/api/v1/group-tours","/api/v1/group-tours/{source-id}/availability"];
 const send=(data,status=200,cache=false)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":cache?"public, max-age=0, s-maxage=30":"no-store","access-control-allow-origin":"*","access-control-allow-methods":"GET, OPTIONS","x-content-type-options":"nosniff","allow":"GET, OPTIONS"}});
 const get=async(table,params)=>{const u=new URL(base+"/rest/v1/"+table);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);const res=await fetch(u,{headers:{apikey:key,accept:"application/json"},signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error("catalogue unavailable");const rows=await res.json();if(!Array.isArray(rows))throw Error("invalid catalogue");return rows;};
 const idOk=s=>/^[a-zA-Z0-9_-]{1,80}$/.test(s);
 const price=v=>v==null||v===""||!Number.isFinite(Number(v))?null:Number(v);
 const enquiry=name=>"https://wa.me/919816929669?text="+encodeURIComponent("Hello Himalayan Odyssey Expedition, please share details for "+name+".");
 const pkg=p=>({id:p.id,name:p.name,destination:p.destination,duration:p.duration,price_per_person:price(p.price_per_person),currency:"INR",departure_dates:p.departure_dates,inclusions:p.inclusions,exclusions:p.exclusions,image_url:p.image_url,itinerary_url:"/api/v1/packages/"+encodeURIComponent(p.id)+"/itinerary",enquiry_url:enquiry(p.name)});
 const group=async()=>{const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const part=k=>today.find(x=>x.type===k).value;const date=part("year")+"-"+part("month")+"-"+part("day");const [a,b]=await Promise.all([get("group_departures",{select:"id,title,destination,start_date,end_date,duration,price_per_person,joined_count,max_travellers,status",status:"in.(published,full)",start_date:"gte."+date,order:"start_date.asc",limit:"100"}),get("site_hero_promotions",{select:"id,title_line1,title_emphasis,title_line2,date_label,price_per_person,booked_count,total_seats",is_active:"eq.true",order:"sort_order.asc",limit:"100"})]);return [...a.map(x=>({id:"departure-"+x.id,source:"group_departures",name:x.title,destination:x.destination,start_date:x.start_date,end_date:x.end_date,duration:x.duration,price_per_person:price(x.price_per_person),currency:"INR",...availability(x.joined_count,x.max_travellers,x.status==="full")})),...b.map(x=>({id:"promotion-"+x.id,source:"site_hero_promotions",name:[x.title_line1,x.title_emphasis,x.title_line2].filter(Boolean).join(" "),date_label:x.date_label,price_per_person:price(x.price_per_person),currency:"INR",...availability(x.booked_count,x.total_seats)}))].map(x=>({...x,availability_url:"/api/v1/group-tours/"+x.id+"/availability",enquiry_url:x.status==="fully_booked"?null:enquiry(x.name)}));};
 const cols="id,name,destination,duration,price_per_person,departure_dates,inclusions,exclusions,image_url";
 return async request=>{const u=new URL(request.url);const path=u.pathname.replace(/\/+$/,"").split("/").slice(3);if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET, OPTIONS"}});if(request.method!=="GET")return send({error:"method_not_allowed"},405);try{
 if(!path[0])return send({provider:"Himalayan Odyssey Expedition",version:"1",routes,filters:"/api/v1/packages?destination=spiti",booking:"Enquiry only; availability is not a reservation."});
 if(path[0]==="packages"){
 if(path.length===1){const filter=(u.searchParams.get("destination")||"").trim().toLowerCase();if(filter.length>80)return send({error:"invalid_destination"},400);const rows=await get("packages",{select:cols,order:"created_at.desc",limit:"100"});const data=rows.filter(p=>!filter||[p.name,p.destination].some(v=>String(v??"").toLowerCase().includes(filter))).map(pkg);return send({count:data.length,data},200,true);}
 if(path.length===3&&path[2]==="itinerary"&&idOk(path[1])){const p=(await get("packages",{select:cols+",itinerary",id:"eq."+path[1],limit:"1"}))[0];if(!p)return send({error:"package_not_found"},404);let days=parseDays(p.itinerary);if(!days.length){const row=(await get("itineraries",{select:"id",package_id:"eq."+p.id,published:"eq.true",order:"created_at.desc",limit:"1"}))[0];if(row)days=(await get("itinerary_days",{select:"day_number,title,description,overnight_location",itinerary_id:"eq."+row.id,order:"day_number.asc",limit:"100"})).filter(x=>x.title||x.description||x.overnight_location).map(x=>({day:x.day_number,title:x.title,description:x.description,overnight_stay:x.overnight_location}));}return send({data:pkg(p),itinerary_status:days.length?"available":"on_request",days},200,true);}
 if(path.length===2&&idOk(path[1])){const p=(await get("packages",{select:cols,id:"eq."+path[1],limit:"1"}))[0];return p?send({data:pkg(p)},200,true):send({error:"package_not_found"},404);}
 }
 if(path[0]==="group-tours"){if(path.length===1){const data=await group();return send({count:data.length,data});}if(path.length===3&&path[2]==="availability"&&idOk(path[1])){const found=(await group()).find(x=>x.id===path[1]);return found?send({data:found}):send({error:"departure_not_found"},404);}}
 return send({error:"not_found"},404);
 }catch(e){return send({error:"catalogue_temporarily_unavailable"},503);}};
}
const handler=makeHandler("https://ynkoiuyjevclypumnyes.supabase.co","sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-");

const baseUrl="https://himalayanexpedition.co.in";
const idPattern="^[a-zA-Z0-9_-]{1,80}$";
const readOnly={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:true};
const schema=(properties,required=[])=>({type:"object",properties,required,additionalProperties:false});
const idField={type:"string",pattern:idPattern,description:"Exact identifier returned by the relevant list tool."};
const tools=[
 {name:"list_travel_packages",description:"List publicly offered Himalayan Odyssey Expedition packages and INR per-person prices. Filter by destination such as Spiti or Kinnaur. Use returned IDs for details; prices are not confirmed quotes.",inputSchema:schema({destination:{type:"string",maxLength:80,description:"Optional destination keyword"}}),annotations:readOnly},
 {name:"get_travel_package",description:"Get a specific travel package by its exact package ID, including price, duration and enquiry link.",inputSchema:schema({package_id:idField},["package_id"]),annotations:readOnly},
 {name:"get_daywise_itinerary",description:"Get the saved day-by-day itinerary of one exact package. When itinerary_status is on_request, use its enquiry link; never invent days.",inputSchema:schema({package_id:idField},["package_id"]),annotations:readOnly},
 {name:"list_group_tours",description:"Read publicly listed group departures and promotional tours, dates, per-person INR prices and seats. Sources may overlap; do not add seats across records. Check exact availability before recommending; no reservation is made.",inputSchema:schema({}),annotations:readOnly},
 {name:"check_group_availability",description:"Check seat availability and fully booked status for an exact group-tour ID including its departure- or promotion- prefix. Does not reserve seats.",inputSchema:schema({group_tour_id:idField},["group_tour_id"]),annotations:readOnly}
];
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
function validArgs(tool,args){
 if(!args||typeof args!=="object"||Array.isArray(args))return false;
 const p=tool.inputSchema.properties;
 if(Object.keys(args).some(k=>!(k in p)))return false;
 if(tool.inputSchema.required.some(k=>!(k in args)))return false;
 return Object.entries(args).every(([k,v])=>typeof v==="string"&&(!p[k].maxLength||v.length<=p[k].maxLength)&&(!p[k].pattern||new RegExp(p[k].pattern).test(v)));
}
async function callTool(name,args){
 const t=tools.find(t=>t.name===name);
 if(!t||!validArgs(t,args))throw new Error("Invalid tool or arguments");
 const enc=encodeURIComponent;
 let path;
 switch(name){
 case "list_travel_packages":path="/api/v1/packages"+(args.destination?"?destination="+enc(args.destination):"");break;
 case "get_travel_package":path="/api/v1/packages/"+enc(args.package_id);break;
 case "get_daywise_itinerary":path="/api/v1/packages/"+enc(args.package_id)+"/itinerary";break;
 case "list_group_tours":path="/api/v1/group-tours";break;
 case "check_group_availability":path="/api/v1/group-tours/"+enc(args.group_tour_id)+"/availability";break;
 }
 const response=await handler(new Request(baseUrl+path));
 const data=await response.json();
 return {content:[{type:"text",text:JSON.stringify(data)}],structuredContent:data,...(!response.ok?{isError:true}:{})};
}
const supported=["2025-03-26","2025-06-18","2025-11-25"];
async function rpc(request){
 if(request.method!=="POST")return new Response(null,{status:405,headers:{allow:"POST","cache-control":"no-store"}});
 const origin=request.headers.get("origin");
 if(origin&&!["https://chatgpt.com","https://chat.openai.com","https://platform.openai.com",baseUrl,"http://localhost:6274","http://127.0.0.1:6274"].includes(origin))return json({error:"origin_not_allowed"},403);
 const len=Number(request.headers.get("content-length")||0);
 if(len>16384)return json({error:"request_too_large"},413);
 let msg;try{const body=await request.text();if(body.length>16384)return json({error:"request_too_large"},413);msg=JSON.parse(body);}catch{return json({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Parse error"}},400);}
 const id=msg?.id??null;
 const error=(code,message)=>json({jsonrpc:"2.0",id,error:{code,message}});
 const ok=result=>json({jsonrpc:"2.0",id,result});
 if(!msg||Array.isArray(msg)||msg.jsonrpc!=="2.0"||typeof msg.method!=="string")return error(-32600,"Invalid Request");
 if(!Object.prototype.hasOwnProperty.call(msg,"id"))return new Response(null,{status:202});
 switch(msg.method){
 case "initialize":return ok({protocolVersion:supported.includes(msg.params?.protocolVersion)?msg.params.protocolVersion:"2025-11-25",capabilities:{tools:{listChanged:false}},serverInfo:{name:"himalayan-odyssey-travel",version:"1.0.0"},instructions:"Use current catalogue results only. Report per-person prices in INR. Availability is informational, not booking confirmation. When itinerary is missing, offer the returned enquiry URL. Group records from different sources may overlap."});
 case "ping":return ok({});
 case "tools/list":return ok({tools});
 case "tools/call":try{return ok(await callTool(msg.params?.name,msg.params?.arguments??{}));}catch{return error(-32602,"Invalid tool or arguments");}
 default:return error(-32601,"Method not found");
 }
}
async function selfTest(){
 async function invoke(method,params={}){const res=await rpc(new Request(baseUrl+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params})}));return res.json();}
 const init=await invoke("initialize",{protocolVersion:"2025-11-25"});
 const list=await invoke("tools/list");
 const a=await invoke("tools/call",{name:"list_travel_packages",arguments:{destination:"spiti"}});
 const packages=a.result?.structuredContent?.data||[];
 const winter=packages.find(p=>/winter/i.test(p.name))||packages[0];
 const itin=winter?await invoke("tools/call",{name:"get_daywise_itinerary",arguments:{package_id:winter.id}}):null;
 const g=await invoke("tools/call",{name:"list_group_tours",arguments:{}});
 const full=g.result?.structuredContent?.data?.find(p=>p.status==="fully_booked");
 const av=full?await invoke("tools/call",{name:"check_group_availability",arguments:{group_tour_id:full.id}}):null;
 const invalid=await invoke("tools/call",{name:"get_travel_package",arguments:{package_id:"../bad"}});
 const missing=await invoke("tools/call",{name:"get_travel_package",arguments:{package_id:"00000000-0000-0000-0000-000000000000"}});
 const tests={initialize:init.result?.serverInfo?.name==="himalayan-odyssey-travel",tools_list:list.result?.tools?.length===5,spiti_filter:packages.length>0&&packages.every(p=>/spiti/i.test(p.name+" "+p.destination)),itinerary:!!itin?.result?.structuredContent?.days?.length,group_list:!!g.result?.structuredContent?.data?.length,fully_booked:av?.result?.structuredContent?.data?.available_seats===0,invalid_input:invalid.error?.code===-32602,missing_package:missing.result?.isError===true};
 return json({status:Object.values(tests).every(Boolean)?"pass":"partial",tests,counts:{tools:5,spiti:packages.length,days:itin?.result?.structuredContent?.days?.length??0,groups:g.result?.structuredContent?.count??0}});
}
export default {async fetch(request){
 const path=new URL(request.url).pathname.replace(/\/$/,"");
 if(path==="/mcp/health"&&request.method==="GET")return selfTest();
 if(path==="/mcp")return rpc(request);
 return handler(request);
}};
