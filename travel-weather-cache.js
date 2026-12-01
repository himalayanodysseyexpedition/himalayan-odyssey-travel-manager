const pending=new Map();
export async function cachedMetForecast(url,cache,fetcher=fetch,clock=Date.now){
 const key=new Request(url),now=clock();
 let old=null;try{const response=await cache?.match(key);if(response)old=await response.json()}catch{}
 if(old&&old.expires>now){if(old.error)throw Error("forecast_backoff");return old}
 if(pending.has(url))return pending.get(url);
 const task=(async()=>{
 const save=async record=>{try{await cache?.put(key,new Response(JSON.stringify(record),{headers:{"content-type":"application/json","cache-control":"public, max-age=86400"}}))}catch{}return record};
 const headers={"User-Agent":"HimalayanOdysseyExpedition/1.0 https://himalayanexpedition.co.in/","Accept":"application/json"};
 if(old?.lastModified&&!old.error)headers["If-Modified-Since"]=old.lastModified;
 try{
 const res=await fetcher(url,{headers,signal:AbortSignal.timeout(8000),cf:{cacheEverything:true}});
 if(res.status!==200&&res.status!==304)throw Error("upstream_"+res.status);
 const raw=res.status===304?old?.raw:await res.json();
 if(!Array.isArray(raw?.properties?.timeseries)||!raw.properties.timeseries.length)throw Error("invalid_forecast");
 const expires=Date.parse(res.headers.get("Expires")||"");
 const record={raw,lastModified:res.headers.get("Last-Modified")||old?.lastModified||null,expires:Math.max(clock()+300000,Number.isFinite(expires)?expires:0)};
 return await save(record)
 }catch(error){await save({error:true,expires:clock()+900000});throw error}
 })();pending.set(url,task);try{return await task}finally{pending.delete(url)}
}
