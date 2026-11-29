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
async function callTool(name,args,env){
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
 case "initialize":return ok({protocolVersion:supported.includes(msg.params?.protocolVersion)?msg.params.protocolVersion:"2025-11-25",capabilities:{tools:{listChanged:false}},serverInfo:{name:"himalayan-odyssey-travel",version:"1.0.0"},instructions:"Use current catalogue results only. Report per-person prices in INR. Availability is informational, not booking confirmation. When itinerary is missing, offer the returned enquiry URL. Group records from different sources may overlap."});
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
 const tests={initialize:init.result?.serverInfo?.name==="himalayan-odyssey-travel",tools_list:list.result?.tools?.length===5,spiti_filter:packages.length>0&&packages.every(p=>/spiti/i.test(p.name+" "+p.destination)),itinerary:!!itin?.result?.structuredContent?.days?.length,group_list:!!g.result?.structuredContent?.data?.length,fully_booked:av?.result?.structuredContent?.data?.available_seats===0,invalid_input:invalid.error?.code===-32602,missing_package:missing.result?.isError===true};
 return json({status:Object.values(tests).every(Boolean)?"pass":"partial",tests,counts:{tools:5,spiti:packages.length,days:itin?.result?.structuredContent?.days?.length??0,groups:g.result?.structuredContent?.count??0}});
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname.replace(/\/$/,"");
 if(path==="/mcp/health"&&request.method==="GET")return selfTest(env);
 if(path==="/mcp")return rpc(request,env);
 return json({error:"not_found"},404);
}};
