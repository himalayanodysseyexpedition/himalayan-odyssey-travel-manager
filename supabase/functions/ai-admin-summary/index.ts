// Owner-scoped, read-only summary. No service-role key, writes or model calls.
const origins = new Set(["https://himalayanexpedition.co.in","https://www.himalayanexpedition.co.in"]);
const tables = ["leads","bookings","transactions"] as const;
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  const headers: Record<string,string> = {
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"private, no-store",
    "Vary":"Origin",
    "X-Content-Type-Options":"nosniff"
  };
  if (origins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Headers"] = "authorization, apikey, content-type, x-client-info";
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
  }
  const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
  if(origin && !origins.has(origin)) return json({error:"Origin not allowed"},403);
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers});
  if(req.method!=="POST") return json({error:"Method not allowed"},405);
  const authorization=req.headers.get("Authorization")||"";
  if(!/^Bearer [^\s]+$/.test(authorization)) return json({error:"Authentication required"},401);
  const url=Deno.env.get("SUPABASE_URL"), key=Deno.env.get("SUPABASE_ANON_KEY");
  if(!url||!key) return json({error:"Service not configured"},503);
  const authHeaders={apikey:key,Authorization:authorization};
  try{
    const auth=await fetch(url+"/auth/v1/user",{headers:authHeaders,signal:AbortSignal.timeout(8000)});
    if(!auth.ok) return json({error:"Invalid session"},401);
    const user=await auth.json();
    if(user.is_anonymous===true||typeof user.id!=="string"||!/^[-0-9a-f]{36}$/i.test(user.id)) return json({error:"Owner session required"},403);
    const now=new Date();
    const since=new Date(now.getTime()-7*86400000).toISOString();
    const results=await Promise.all(tables.map(async table=>{
      const q=new URL(url+"/rest/v1/"+table);
      q.searchParams.set("select","id");
      q.searchParams.set("owner_id","eq."+user.id);
      q.searchParams.set("created_at","gte."+since);
      q.searchParams.append("created_at","lte."+now.toISOString());
      try{
        const response=await fetch(q,{method:"HEAD",headers:{...authHeaders,Prefer:"count=exact",Range:"0-0"},signal:AbortSignal.timeout(8000)});
        const range=response.headers.get("content-range")||"";
        const count=range.match(/\/(\d+)$/);
        return [table,response.ok&&count?Number(count[1]):null] as const;
      }catch{return [table,null] as const;}
    }));
    return json({scope:"authenticated owner rows only",from:since,to:now.toISOString(),counts:Object.fromEntries(results),note:"Rolling seven days; booking records are not confirmed bookings; transactions are record counts, not revenue. Null means unavailable."});
  }catch{return json({error:"Summary temporarily unavailable"},503);}
});
