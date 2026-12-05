const baseUrl="https://himalayanexpedition.co.in";
const idPattern="^[a-zA-Z0-9_-]{1,80}$";
const readOnly={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:true};
const schema=(properties,required=[])=>({type:"object",properties,required,additionalProperties:false});
const idField={type:"string",pattern:idPattern,description:"Exact identifier returned by the relevant list tool."};
const propertyFilters={destination:{type:"string",maxLength:80},facility:{type:"string",maxLength:80},type:{type:"string",enum:["any","hotel","homestay","resort"]},guests:{type:"integer",minimum:1,maximum:100},max_nightly_budget:{type:"number",minimum:1,maximum:1000000},check_in:{type:"string",pattern:"^[0-9]{4}-[0-9]{2}-[0-9]{2}$"},check_out:{type:"string",pattern:"^[0-9]{4}-[0-9]{2}-[0-9]{2}$"}};
const tools=[
 {name:"plan_group_trip",description:"Find dated group tour options with advertised base price, requested preferences and listed seat counts. No reservation or final quote.",inputSchema:schema({destination:{type:"string",enum:["Spiti","Kinnaur","Manali","Shimla","Narkanda"]},travellers:{type:"integer",minimum:1,maximum:30},date:{type:"string",pattern:"^[0-9]{4}-[0-9]{2}-[0-9]{2}$"},budget:{type:"number",minimum:1,maximum:1000000},pickup:{type:"string",enum:["Delhi","Chandigarh","Shimla"]},sharing:{type:"string",enum:["Triple","Double"]}}),annotations:readOnly},
 {name:"find_cab_options",description:"Compare listed active vehicles, passenger capacity and indicative base rental costs. Date-specific availability is on request.",inputSchema:schema({travellers:{type:"integer",minimum:1,maximum:30},days:{type:"integer",minimum:1,maximum:30}},["travellers","days"]),annotations:readOnly},
 {name:"get_weather_forecast",description:"Get three-day model forecast and snow chance when provider is configured. If unavailable, give official IMD link; never invent weather.",inputSchema:schema({place:{type:"string",enum:["Kaza","Tabo","Kalpa","Chitkul","Narkanda","Shimla","Manali","Sangla"]}},["place"]),annotations:readOnly},
 {name:"get_road_advisory",description:"Get official district notice listing dates and links. Not a live road opening determination.",inputSchema:schema({}),annotations:readOnly},
 {name:"get_packing_checklist",description:"Get a general seasonal Himalayan packing checklist.",inputSchema:schema({season:{type:"string",enum:["winter","summer"]}},["season"]),annotations:readOnly},
 {name:"find_hotels_and_homestays",description:"Search published company properties by destination, type or facility. Prices, guest capacity, room categories and availability require confirmation. Returns photographs and enquiry links.",inputSchema:schema(propertyFilters),annotations:readOnly},
 {name:"get_property_details",description:"Get one published property by ID. Optional travel dates, guests and budget are included in its enquiry link; no message is sent and no reservation is made.",inputSchema:schema({property_id:idField,...propertyFilters},["property_id"]),annotations:readOnly},
 {name:"find_suitable_packages",description:"Find matching public packages or group tours for solo, couple, family or group travellers. Filter by destination, total trip budget in INR, per-person budget, duration and number of guests. Computes indicative total from listed price, excludes fully booked or insufficient-seat group tours, flags missing inclusions and excludes unverified dates. Not a quote or reservation.",inputSchema:schema({destination:{type:"string",maxLength:80},travellers:{type:"integer",minimum:1,maximum:100},max_total_budget:{type:"number",minimum:0,maximum:100000000},max_per_person_budget:{type:"number",minimum:0,maximum:1000000},max_days:{type:"integer",minimum:1,maximum:60},trip_type:{type:"string",enum:["any","group","package"]}},["travellers"]),annotations:readOnly},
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
 return Object.entries(args).every(([k,v])=>{const f=p[k];if(f.type==="string")return typeof v==="string"&&(!f.maxLength||v.length<=f.maxLength)&&(!f.pattern||new RegExp(f.pattern).test(v))&&(!f.enum||f.enum.includes(v));return typeof v==="number"&&Number.isFinite(v)&&(f.type!=="integer"||Number.isInteger(v))&&v>=f.minimum&&v<=f.maximum;});
}

// Fixed departures and promotional quotes are independent inventory sources.
// Never hide a fixed departure behind an on-request promotion or merge bookings.
const normalizeDateLabel=v=>{const months=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];const a=[...String(v??"").toUpperCase().matchAll(/(\d{1,2})\s+([A-Z]{3})\s+(\d{4})/g)].map(m=>{const mo=months.indexOf(m[2])+1;return mo?m[3]+"-"+String(mo).padStart(2,"0")+"-"+m[1].padStart(2,"0"):null});return a.length===2?a:[];};
function canonicalGroups(rows){
 const out=[];const seen=new Set();
 for(const row of rows){
  if(seen.has(row.id))continue;seen.add(row.id);
  // The website uses departure_anchor and duration_days for planned promotion dates.
  // A promotion is a quotation option, not a fixed departure or seat inventory.
  if(row.source==="site_hero_promotions"&&row.departure_anchor){
   const anchor=String(row.departure_anchor),duration=Number(row.duration_days),ms=Date.parse(anchor+"T00:00:00Z");
   const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
   if(/^\d{4}-\d{2}-\d{2}$/.test(anchor)&&Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===anchor&&Number.isInteger(duration)&&duration>0&&duration<=60){
    const step=Math.max(7,duration+1),first=Math.max(0,Math.ceil((Date.parse(today+"T00:00:00Z")-ms)/(86400000*step)));
    const planned_departures=Array.from({length:12},(_,i)=>{const start=ms+(first+i)*step*86400000;return {start_date:new Date(start).toISOString().slice(0,10),end_date:new Date(start+(duration-1)*86400000).toISOString().slice(0,10)};});
    out.push({...row,aliases:[],date_label:null,start_date:null,end_date:null,duration_days:duration,planned_departures,date_validation:"planned_only",status:"on_request",booked:null,capacity:null,available_seats:null,enquiry_url:null,notice:"Planned promotional date options follow the website calendar. Confirm the final date and quotation directly; no seat availability is established."});continue;
   }
  }
  const dates=row.start_date&&row.end_date?[row.start_date,row.end_date]:normalizeDateLabel(row.date_label);
  const span=dates.length===2?(Date.parse(dates[1])-Date.parse(dates[0]))/86400000+1:NaN;
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const declared=row.duration_days??Number(String(row.duration??"").match(/(\d+)\s*days?/i)?.[1]||0);
  const valid=Number.isInteger(span)&&span>0&&span<=60&&dates[0]>=today&&(!declared||declared===span)&&(!row.departure_anchor||row.departure_anchor===dates[0]);
  if(!valid){out.push({...row,aliases:[],start_date:dates[0]??null,end_date:dates[1]??null,date_validation:"unverified",status:"on_request",available_seats:null,enquiry_url:null});continue;}
  out.push({...row,aliases:[],start_date:dates[0],end_date:dates[1],duration_days:span,date_validation:"verified_format"});
 }return out;
}
function packageMatch(p,args,isGroup){
 const price=p.price_per_person, duration=p.duration_days??Number(String(p.duration??"").match(/(\d+)\s*days?/i)?.[1]||0);
 const keyword=(args.destination||"").trim().toLowerCase();
 if(keyword&&![p.name,p.destination].some(v=>String(v??"").toLowerCase().includes(keyword)))return null;
 if(isGroup&&(p.status!=="available"||p.available_seats<args.travellers||p.date_validation!=="verified_format"))return null;
 if(typeof price!=="number"||!Number.isFinite(price)||price<0)return null;
 const total=Math.round(price*args.travellers*100)/100;
 if(args.max_total_budget!==undefined&&total>args.max_total_budget||args.max_per_person_budget!==undefined&&price>args.max_per_person_budget||args.max_days!==undefined&&(!duration||duration>args.max_days))return null;
 return {...p,travellers:args.travellers,traveller_type:args.travellers===1?"solo":args.travellers===2?"couple_or_pair":"group",estimated_total_inr:total,pricing_status:"indicative_not_confirmed",duration_days:duration||null,inclusions:p.inclusions??null,exclusions:p.exclusions??null,inclusions_status:p.inclusions?"listed":"confirm_with_operator",exclusions_status:p.exclusions?"listed":"confirm_with_operator",booking_status:isGroup?"availability_informational":"on_request",type:isGroup?"group_tour":"travel_package"};
}
async function readApi(path,env){const r=await env.TRAVEL_API.fetch(new Request(baseUrl+path));const data=await r.json();if(!r.ok)throw new Error("Catalogue unavailable");return data;}
async function searchCatalogue(args,env){const [p,g]=await Promise.all([args.trip_type==="group"?{data:[]}:readApi("/api/v1/packages",env),args.trip_type==="package"?{data:[]}:readApi("/api/v1/group-tours",env)]);const data=[...p.data.map(x=>packageMatch(x,args,false)),...canonicalGroups(g.data).map(x=>packageMatch(x,args,true))].filter(Boolean).sort((a,b)=>a.estimated_total_inr-b.estimated_total_inr);return {count:data.length,data,notice:"Listed per-person price multiplied by traveller count; final quote, room sharing, inclusions and availability must be confirmed. No seats reserved."};}
const toolResult=(data,isError=false)=>({content:[{type:"text",text:JSON.stringify(data)}],structuredContent:data,...(isError?{isError:true}:{})});

async function callTool(name,args,env){
 const t=tools.find(t=>t.name===name);
 if(!t||!validArgs(t,args))throw new Error("Invalid tool or arguments");
 const newRoutes={plan_group_trip:"trip-planner",find_cab_options:"cabs",get_weather_forecast:"weather",get_road_advisory:"road-status",get_packing_checklist:"packing-list"};
 if(Object.prototype.hasOwnProperty.call(newRoutes,name)){try{const query=new URLSearchParams(Object.entries(args).map(([k,v])=>[k,String(v)]));const res=await env.TRAVEL_API.fetch(new Request(baseUrl+"/api/v1/"+newRoutes[name]+(query.toString()?"?"+query:"")));return toolResult(await res.json(),!res.ok);}catch{return toolResult({error:"travel_tool_temporarily_unavailable"},true);}}
 if(name==="find_suitable_packages"){try{return toolResult(await searchCatalogue(args,env));}catch{return toolResult({error:"catalogue_temporarily_unavailable"},true);}}
 if(name==="list_group_tours"||name==="check_group_availability"){try{const groups=canonicalGroups((await readApi("/api/v1/group-tours",env)).data);if(name==="list_group_tours")return toolResult({count:groups.length,data:groups});const g=groups.find(x=>x.id===args.group_tour_id||x.aliases.includes(args.group_tour_id));return g?toolResult({data:g}):toolResult({error:"departure_not_found"},true);}catch{return toolResult({error:"catalogue_temporarily_unavailable"},true);}}
 if(name==="find_hotels_and_homestays"||name==="get_property_details"){
  const query=new URLSearchParams();for(const [k,v] of Object.entries(args))if(k!=="property_id")query.set(k,String(v));
  const url="/api/v1/hotels"+(args.property_id?"/"+encodeURIComponent(args.property_id):"")+(query.toString()?"?"+query.toString():"");
  try{const res=await env.TRAVEL_API.fetch(new Request(baseUrl+url));return toolResult(await res.json(),!res.ok);}catch{return toolResult({error:"property_catalogue_temporarily_unavailable"},true);}
 }
 const enc=encodeURIComponent;
 let path;
 switch(name){
 case "list_travel_packages":path="/api/v1/packages"+(args.destination?"?destination="+enc(args.destination):"");break;
 case "get_travel_package":path="/api/v1/packages/"+enc(args.package_id);break;
 case "get_daywise_itinerary":path="/api/v1/packages/"+enc(args.package_id)+"/itinerary";break;
 case "list_group_tours":path="/api/v1/group-tours";break;
 case "check_group_availability":path="/api/v1/group-tours/"+enc(args.group_tour_id)+"/availability";break;
 }
 const response=await env.TRAVEL_API.fetch(new Request(baseUrl+path));
 const data=await response.json();
 return {content:[{type:"text",text:JSON.stringify(data)}],structuredContent:data,...(!response.ok?{isError:true}:{})};
}
const supported=["2025-03-26","2025-06-18","2025-11-25"];
async function rpc(request,env){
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
 case "initialize":return ok({protocolVersion:supported.includes(msg.params?.protocolVersion)?msg.params.protocolVersion:"2025-11-25",capabilities:{tools:{listChanged:false}},serverInfo:{name:"himalayan-odyssey-travel",version:"1.3.0"},instructions:"Use current catalogue results only. Report per-person prices in INR. Availability is informational, not booking confirmation. When itinerary is missing, offer the returned enquiry URL. Group records from different sources may overlap."});
 case "ping":return ok({});
 case "tools/list":return ok({tools});
 case "tools/call":try{return ok(await callTool(msg.params?.name,msg.params?.arguments??{},env));}catch{return error(-32602,"Invalid tool or arguments");}
 default:return error(-32601,"Method not found");
 }
}
async function selfTest(env){
 async function invoke(method,params={}){const res=await rpc(new Request(baseUrl+"/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params})}),env);return res.json();}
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
 const smart=await invoke("tools/call",{name:"find_suitable_packages",arguments:{destination:"spiti",travellers:2,max_total_budget:31000,trip_type:"package"}});
 const solo=await invoke("tools/call",{name:"find_suitable_packages",arguments:{destination:"spiti",travellers:1,trip_type:"group"}});
 const huge=await invoke("tools/call",{name:"find_suitable_packages",arguments:{travellers:100,trip_type:"group"}});
 const invalidBudget=await invoke("tools/call",{name:"find_suitable_packages",arguments:{travellers:0}});
 const h=await invoke("tools/call",{name:"find_hotels_and_homestays",arguments:{}});
 const properties=h.result?.structuredContent?.data||[];
 const hs=await invoke("tools/call",{name:"find_hotels_and_homestays",arguments:{destination:"spiti",type:"homestay"}});
 const detail=properties[0]?await invoke("tools/call",{name:"get_property_details",arguments:{property_id:properties[0].id}}):null;
 const badHotel=await invoke("tools/call",{name:"find_hotels_and_homestays",arguments:{guests:0}});
 const tests={hotel_catalogue:properties.length>0,property_photos:properties.every(p=>p.photo_count>0),homestay_filter:hs.result?.structuredContent?.count>0&&hs.result.structuredContent.data.every(p=>p.region==="Spiti Valley"&&p.property_type==="homestay"),property_detail:!!properties[0]&&detail?.result?.structuredContent?.data?.id===properties[0].id,hotel_enquiry:properties.every(p=>p.enquiry_url?.startsWith("https://wa.me/")),hotel_availability_disclaimer:properties.length>0&&properties.every(p=>p.availability_status==="on_request"&&Array.isArray(p.room_categories)&&(!p.room_categories.length?p.nightly_rate_inr===null:p.room_categories.every(c=>Number.isFinite(c.nightly_rate_inr)&&c.nightly_rate_inr>0&&c.guest_capacity>0&&c.availability_status==="on_request"))),invalid_hotel_guests:badHotel.error?.code===-32602,budget_filter:smart.result?.structuredContent?.count>0&&smart.result.structuredContent.data.every(x=>x.estimated_total_inr<=31000&&x.estimated_total_inr===2*x.price_per_person),solo_filter:solo.result?.structuredContent?.data?.every(x=>x.traveller_type==="solo"&&x.available_seats>=1&&x.status==="available")===true,capacity_filter:huge.result?.structuredContent?.count===0,invalid_travellers:invalidBudget.error?.code===-32602,canonical_groups:new Set((g.result?.structuredContent?.data||[]).map(x=>x.id)).size===(g.result?.structuredContent?.data||[]).length,initialize:init.result?.serverInfo?.name==="himalayan-odyssey-travel",tools_list:list.result?.tools?.length===tools.length,spiti_filter:packages.length>0&&packages.every(p=>/spiti/i.test(p.name+" "+p.destination)),itinerary:!!itin?.result?.structuredContent?.days?.length,group_list:!!g.result?.structuredContent?.data?.length,fully_booked:av?.result?.structuredContent?.data?.available_seats===0,invalid_input:invalid.error?.code===-32602,missing_package:missing.result?.isError===true};
 return json({status:Object.values(tests).every(Boolean)?"pass":"partial",tests,counts:{tools:tools.length,properties:properties.length,property_photos:properties.reduce((sum,p)=>sum+p.photo_count,0),spiti:packages.length,days:itin?.result?.structuredContent?.days?.length??0,groups:g.result?.structuredContent?.count??0}});
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname.replace(/\/$/,"");
 if(path==="/mcp/health"&&request.method==="GET")return selfTest(env);
 if(path==="/mcp")return rpc(request,env);
 if(path==="/api/v1/smart-search"&&request.method==="GET"){
  const q=new URL(request.url).searchParams;const args={travellers:Number(q.get("travellers")??1)};
  for(const k of ["destination","trip_type"])if(q.has(k))args[k]=q.get(k);
  for(const k of ["max_total_budget","max_per_person_budget","max_days"])if(q.has(k))args[k]=Number(q.get(k));
  if(!validArgs(tools.find(x=>x.name==="find_suitable_packages"),args))return json({error:"invalid_search_parameters"},400);
  try{return json(await searchCatalogue(args,env));}catch{return json({error:"catalogue_temporarily_unavailable"},503);}
 }
 if(path==="/api/v1/group-tours/catalogue"&&request.method==="GET"){try{const data=canonicalGroups((await readApi("/api/v1/group-tours",env)).data);return json({count:data.length,data});}catch{return json({error:"catalogue_temporarily_unavailable"},503);}}
 return json({error:"not_found"},404);
}};
