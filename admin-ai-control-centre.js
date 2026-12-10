(() => {
"use strict";
const el = id => document.getElementById(id);
const root = el("aiControlCentre");
if (!root) return;
const base = "https://himalayanexpedition.co.in/";
const modules = [
["seo","SEO / AEO / GEO","Search demand, citations, ranking, technical SEO and qualified enquiries.","Run the Himalayan Growth Agent implementation cycle using verified data, deep root-cause analysis, scoped PRs, tests and live verification. Prioritize Spiti commercial intent; preserve free-tier and design constraints.",null],
["health","Website health","Check crawlability, metadata, performance and enquiry regressions.","Audit live public URLs and current main for website health, Core Web Vitals and enquiry regressions. Fix only verified high-priority issues within authorization, test and verify deployment.",null],
["competitors","Keyword & competitor intelligence","Commercial intent, CTR, content gaps and evidence.","Analyze actual Search Console data and current competitor results for Spiti, Kinnaur, cabs, stays, solo and group tours. Map intent to canonical URLs and prioritize real leads; report unavailable sources.",null],
["leads","Lead & conversion intelligence","Source-wise enquiries, assignment and conversion.","Use authorized aggregate CRM and analytics data to diagnose lead source, funnel conversion and follow-up priorities. Separate clicks from saved leads and bookings; never include customer records in public output.","leads"],
["itinerary","Smart itinerary builder","Draft routes using published packages and confirmed facts.","Prepare a day-wise itinerary using published catalog data, confirmed dates, travelers and route conditions. Ask for missing essentials; do not invent price, availability or bookings.","itineraries"],
["rooms","Room & hotel management","Existing property and room inventory controls.","Review confirmed property inventory and room categories for the requested dates. Flag gaps and avoid changing stock or creating reservations without explicit approval.","hotels"],
["cabs","Cab management","Published fleet, rate and availability review.","Find suitable published vehicles for the requested route and dates; flag unconfirmed driver, availability and rate details. Do not reserve a vehicle.","cabs"],
["bookings","Booking & quotation","Prepare drafts and review booking status.","Prepare a quotation from confirmed catalog rates, inventory, route and guests. Separate costs, assumptions and margin; never create a booking or send a quote without explicit instruction.","bookings"],
["finance","Finance & profit","Existing finance tools and aggregate reporting.","Review authorized aggregate income, expenses, outstanding payments and margin. Distinguish received cash from booked revenue; do not modify financial records.","finance"],
["staff","Calling staff","Lead assignment and follow-up performance.","Review authorized aggregate calling staff performance and lead follow-up priorities. Respect individual access and do not disclose customer PII.","leads"],
["marketing","Marketing intelligence","Organic, referral and existing channel performance.","Compare verified organic, referral, AI and social traffic and confirmed lead outcomes. Recommend evidence-based free improvements; no paid tools, new registration or external publication without approval.",null],
["business","Business intelligence","Cross-module daily performance and priorities.","Summarize authorized aggregate business KPIs, booking pipeline, revenue and operational risks. Distinguish verified facts from missing data and rank next actions.","dashboard"]
];
const select=el("aiModuleSelect"), command=el("aiCommand"), status=el("aiControlStatus"), grid=el("aiModuleGrid");
function usable(){return !el("app").hidden && !!db && !!ownerId && (sessionExpiresAt===null||Date.now()<sessionExpiresAt);}
function refreshCommand(){
 const item=modules.find(m=>m[0]===select.value)||modules[0];
 command.value="For Himalayan Odyssey Expedition ("+base+"): "+item[3]+" Use only authorized free tools. Report actual evidence, completed actions, tests and blockers in Hinglish. Do not claim unverified completion.";
}
for(const m of modules){
 const option=document.createElement("option");option.value=m[0];option.textContent=m[1];select.append(option);
 const card=document.createElement("div");card.className="ai-module";
 const h=document.createElement("h3");h.textContent=m[1];card.append(h);
 const p=document.createElement("p");p.textContent=m[2];card.append(p);
 const tag=document.createElement("small");tag.textContent=m[4]?"Existing admin module + AI request":"AI request via ChatGPT";card.append(tag);
 const row=document.createElement("div");row.className="ai-actions";
 const b=document.createElement("button");b.type="button";b.textContent="Prepare AI request";b.onclick=()=>{if(!usable())return;select.value=m[0];refreshCommand();command.focus();};row.append(b);
 if(m[4]){const link=document.createElement("button");link.type="button";link.textContent="Open admin module";link.onclick=()=>{if(usable())document.querySelector('nav [data-tab="'+m[4]+'"]')?.click();};row.append(link);}
 card.append(row);grid.append(card);
}
select.addEventListener("change",refreshCommand);refreshCommand();
el("aiCopyCommand").addEventListener("click",async()=>{
 if(!usable())return;
 try{await navigator.clipboard.writeText(command.value);status.textContent="Request copied. Paste it into ChatGPT to execute.";}
 catch{command.focus();command.select();status.textContent="Select and copy the request manually.";}
});
let generation=0;
let ownerId;
let sessionExpiresAt=null;
let sessionExpiryTimer;
let priorityFindings=[];
function resetPrivateState(){
 generation++;refreshCommand();status.textContent="";
 for(const id of ["aiHealthResults","aiHealthHistory","aiSummaryResults","aiBusinessResults","aiSearchResults","aiLeadGrowthResults","aiPriorityResults","aiRunHistoryResults"])el(id)?.replaceChildren();
 el("aiSummaryStatus").textContent="";el("aiBusinessStatus").textContent="";el("aiSearchStatus").textContent="";el("aiLeadGrowthStatus").textContent="";el("aiPriorityStatus").textContent="";el("aiRunHistoryStatus").textContent="";priorityFindings=[];el("aiPrepareRepair").disabled=true;
 for(const id of ["aiPrivateSummary","aiRunHealth","aiBusinessRefresh","aiSearchRefresh","aiLeadGrowthRefresh","aiPriorityAudit","aiRunHistoryRefresh"])el(id).disabled=false;
}
function clearPrivateState(){if(el("app").hidden)resetPrivateState();}
// Do not retain private results once the last known session expires.
function checkSessionExpiry(){
 clearTimeout(sessionExpiryTimer);
 if(!ownerId||sessionExpiresAt===null)return;
 const remaining=sessionExpiresAt-Date.now();
 if(remaining<=0){
   ownerId=null;sessionExpiresAt=null;resetPrivateState();
 }else{
   sessionExpiryTimer=setTimeout(checkSessionExpiry,Math.min(remaining,2147483647));
 }
}
if(db?.auth?.onAuthStateChange){
 db.auth.onAuthStateChange((event,session)=>{
   clearTimeout(sessionExpiryTimer);
   const expiry=typeof session?.expires_at==="number"&&Number.isFinite(session.expires_at)?session.expires_at*1000:null;
   const next=event==="SIGNED_OUT"||session?.user?.is_anonymous===true||(expiry!==null&&expiry<=Date.now())?null:session?.user?.id||null;
   if(event==="SIGNED_OUT"||(ownerId!==undefined&&ownerId!==next))resetPrivateState();
   ownerId=next;
   sessionExpiresAt=next?expiry:null;
   checkSessionExpiry();
 });
}
document.addEventListener?.("visibilitychange",checkSessionExpiry);
function bounded(promise,ms){
 let timer;
 return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Request timed out")),ms);})]).finally(()=>clearTimeout(timer));
}
el("aiPrivateSummary").addEventListener("click",async()=>{
 if(!usable() || !ownerId)return;
 const run=generation, button=el("aiPrivateSummary"), output=el("aiSummaryResults"), note=el("aiSummaryStatus");
 button.disabled=true;output.replaceChildren();note.textContent="Loading owner-scoped counts…";
 try{
 const {data,error}=await bounded(db.functions.invoke("ai-admin-summary",{body:{}}),20000);
 if(run!==generation||!usable())return;
 if(error||!data||data.error||!data.counts||data.scope!=="authenticated owner rows only"||!Number.isFinite(Date.parse(data.from))||!Number.isFinite(Date.parse(data.to)))throw Error("Private summary endpoint unavailable");
 for(const [key,label] of [["leads","Lead records"],["bookings","Booking records"],["transactions","Transaction records"]]){
 const li=document.createElement("li");const count=data.counts[key];li.textContent=label+": "+(Number.isSafeInteger(count)&&count>=0?String(count):"Unavailable");output.append(li);
 }
 note.textContent="Rolling seven days through "+new Date(data.to).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST. Booking records are not confirmed bookings.";
 }catch{if(run===generation&&usable())note.textContent="Summary unavailable. Check endpoint deployment and your login; no data was changed.";}
 finally{if(run===generation)button.disabled=false;}
});
// Bounded, read-only counts via the authenticated user's existing RLS.
el("aiBusinessRefresh").addEventListener("click",async()=>{
 if(!usable()||!ownerId)return;
 const run=generation, user=ownerId, button=el("aiBusinessRefresh"), output=el("aiBusinessResults"), note=el("aiBusinessStatus");
 button.disabled=true;output.replaceChildren();note.textContent="Reading owner-scoped business counts…";
 const end=new Date(), split=new Date(end.getTime()-7*86400000), begin=new Date(end.getTime()-14*86400000);
 const iso=d=>d.toISOString();
 const dateParts=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(end).map(p=>[p.type,p.value]));
 const today=dateParts.year+"-"+dateParts.month+"-"+dateParts.day;
 const count=async(table,filter)=>{
   try{const q=filter(db.from(table).select("id",{count:"exact",head:true}));const r=await bounded(q,12000);
   return !r.error&&Number.isSafeInteger(r.count)&&r.count>=0?r.count:null;}catch{return null;}
 };
 const windowFilter=(q,from,to)=>q.eq("owner_id",user).gte("created_at",iso(from)).lt("created_at",iso(to));
 const jobs=[
 ["Lead records · latest 7 days",()=>count("leads",q=>windowFilter(q,split,end))],
 ["Lead records · previous 7 days",()=>count("leads",q=>windowFilter(q,begin,split))],
 ["Confirmed bookings · latest 7 days",()=>count("bookings",q=>windowFilter(q,split,end).ilike("status","confirmed"))],
 ["Confirmed bookings · previous 7 days",()=>count("bookings",q=>windowFilter(q,begin,split).ilike("status","confirmed"))],
 ["Owned package records",()=>count("packages",q=>q.eq("owner_id",user))],
 ["Owned published itineraries",()=>count("itineraries",q=>q.eq("owner_id",user).eq("published",true))],
 ["Published hotels visible to this login",()=>count("hotels",q=>q.eq("published",true))],
 ["Published cabs visible to this login",()=>count("cabs",q=>q.eq("published",true))],
 ["Upcoming listed departures (including full)",()=>count("group_departures",q=>q.in("status",["published","full"]).gte("start_date",today))],
 ["Active room categories visible to this login",()=>count("hotel_room_categories",q=>q.eq("active",true))]
 ];
 let unavailable=0;
 try{
   for(let i=0;i<jobs.length;i+=3){
     if(run!==generation||!usable()||ownerId!==user)return;
     const batch=jobs.slice(i,i+3), counts=await Promise.all(batch.map(job=>job[1]()));
     if(run!==generation||!usable()||ownerId!==user)return;
     for(let k=0;k<batch.length;k++){
       const value=counts[k];if(value===null)unavailable++;
       const li=document.createElement("li");li.textContent=batch[k][0]+": "+(value===null?"Unavailable":String(value));output.append(li);
     }
   }
   note.textContent="Checked "+end.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST. "+(unavailable?unavailable+" count(s) unavailable.":"All requested counts returned.")+" Read-only; no records modified.";
 }catch{if(run===generation&&usable())note.textContent="Unable to complete all counts. Retry after checking the connection.";}
 finally{if(run===generation)button.disabled=false;}
});
// Read-only source counts; never retrieve customer rows or infer conversion from separate cohorts.
async function loadLeadGrowth(){
 if(!usable()||!ownerId)return;
 const run=generation,user=ownerId,button=el("aiLeadGrowthRefresh"),output=el("aiLeadGrowthResults"),note=el("aiLeadGrowthStatus");
 if(button.disabled)return;
 button.disabled=true;output.replaceChildren();note.textContent="Reading owner-scoped lead counts…";
 const end=new Date(),begin=new Date(end.getTime()-7*86400000);
 const active=()=>run===generation&&usable()&&ownerId===user;
 const count=async(table,filter)=>{
  try{const q=db.from(table).select("id",{count:"exact",head:true}).eq("owner_id",user).gte("created_at",begin.toISOString()).lt("created_at",end.toISOString());const r=await bounded(filter(q),12000);return !r.error&&Number.isSafeInteger(r.count)&&r.count>=0?r.count:null;}catch{return null;}
 };
 const jobs=[["Retained CRM leads created in period",()=>count("leads",q=>q)],["Website leads retained",()=>count("leads",q=>q.ilike("source","Website"))],["Manual-source leads retained",()=>count("leads",q=>q.ilike("source","Manual"))],["Google-source leads retained",()=>count("leads",q=>q.ilike("source","Google"))],["Confirmed bookings created in period",()=>count("bookings",q=>q.ilike("status","Confirmed"))]];
 const channels=[["Google search","google_search"],["Google Business Profile","google_business_profile"],["Instagram","instagram"],["Facebook","facebook"],["ChatGPT","chatgpt"],["Claude","claude"],["Gemini","gemini"],["Perplexity","perplexity"],["Copilot","copilot"],["Grok","grok"],["DeepSeek","deepseek"],["You.com","you_ai"],["Bing","bing_search"],["WhatsApp","whatsapp"],["Travel referrals","travel_referral"]];
 for(const [label,key] of channels)jobs.push(["Website · "+label,()=>count("leads",q=>q.ilike("source","Website").like("source_details","Website lead form · Channel: "+key.replaceAll("_","\\_")+" · Landing: %"))]);
 for(const [label,key] of channels.filter(([,key])=>["chatgpt","claude","gemini","perplexity","copilot","grok","deepseek","you_ai"].includes(key)))jobs.push(["Confirmed booking · "+label,()=>count("bookings",q=>q.ilike("status","Confirmed").like("notes","%\nMarketing channel: "+key.replaceAll("_","\\_")))]);
 let unavailable=0;
 try{
  for(let i=0;i<jobs.length;i+=3){if(!active())return;const batch=jobs.slice(i,i+3);const values=await Promise.all(batch.map(j=>j[1]()));if(!active())return;for(let j=0;j<batch.length;j++){const n=values[j];if(n===null)unavailable++;const li=document.createElement("li");li.textContent=batch[j][0]+": "+(n===null?"Unavailable":n);output.append(li);}}
  if(active())note.textContent="Rolling 7 days through "+end.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST. "+(unavailable?unavailable+" counts unavailable.":"Counts returned.")+" Retained leads exclude deleted or converted records; channel rows are subsets, not additive to total. Booking count is a separate cohort, not a conversion rate.";
 }catch{if(active())note.textContent="Lead reporting unavailable; retry after checking login.";}finally{if(run===generation)button.disabled=false;}
}
el("aiLeadGrowthRefresh").addEventListener("click",loadLeadGrowth);
document.querySelector('nav [data-tab="aiControlCentre"]')?.addEventListener("click",()=>{if(!el("aiLeadGrowthResults").children.length)loadLeadGrowth();});
// Search snapshot is a private report in the existing Research Centre.
async function loadSearchReport(){
 if(!usable()||!ownerId)return;
 const run=generation,user=ownerId,button=el("aiSearchRefresh"),output=el("aiSearchResults"),note=el("aiSearchStatus");
 if(button.disabled)return;
 button.disabled=true;output.replaceChildren();note.textContent="Reading saved Search Console report…";
 const dateValid=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 const validWindow=w=>w&&dateValid(w.from)&&dateValid(w.to)&&Date.parse(w.to)-Date.parse(w.from)===6*86400000&&Number.isSafeInteger(w.clicks)&&w.clicks>=0&&Number.isSafeInteger(w.impressions)&&w.impressions>=w.clicks&&(w.position===null||(typeof w.position==="number"&&Number.isFinite(w.position)&&w.position>=1));
 try{
 const {data,error}=await bounded(db.from("research_projects").select("report,updated_at").eq("owner_id",user).eq("research_type","seo").eq("topic","HOE_GSC_SNAPSHOT_V1").eq("status","ready").order("updated_at",{ascending:false}).limit(1),12000);
 if(run!==generation||!usable()||ownerId!==user)return;
 if(error)throw Error("Report unavailable");
 if(!data?.length){note.textContent="No saved Search Console report yet.";return;}
 const report=JSON.parse(data[0].report);
 if(report.version!==1||report.source!=="Google Search Console via OpenSEO"||report.site!==base||report.state!=="final"||!validWindow(report.current)||!validWindow(report.previous)||Date.parse(report.current.from)-Date.parse(report.previous.to)!==86400000||Date.parse(report.current.to)>Date.now())throw Error("Invalid report");
 const list=document.createElement("ul");
 const format=(w)=>w.clicks+" clicks · "+w.impressions+" impressions · CTR "+(w.impressions?(100*w.clicks/w.impressions).toFixed(2)+"%":"N/A")+" · Avg position "+(w.position===null?"N/A":w.position.toFixed(1));
 for(const [label,w] of [["Latest complete period",report.current],["Previous period",report.previous]]){
 const li=document.createElement("li");li.textContent=label+" ("+w.from+" – "+w.to+"): "+format(w);list.append(li);
 }
 output.append(list);
 const age=(Date.now()-Date.parse(report.current.to))/86400000;
 note.textContent="Source: Google Search Console via OpenSEO · final data. Saved "+new Date(data[0].updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST."+(age>5?" Report may be stale; check the sync task.":"");
 }catch{if(run===generation&&usable())note.textContent="Saved report unavailable or invalid. Check Search Console and the sync task.";}
 finally{if(run===generation)button.disabled=false;}
}
el("aiSearchRefresh").addEventListener("click",loadSearchReport);
document.querySelector('nav [data-tab="aiControlCentre"]')?.addEventListener("click",()=>{if(!el("aiSearchResults").children.length)loadSearchReport();});

const priorityPaths=["/spiti-valley-tours/","/winter-spiti-tours/","/spiti-valley-solo-trip/","/spiti-valley-taxi-service/","/spiti-valley-hotels-homestays/","/himachal-b2b-tour-operator/"];
el("aiPrepareRepair").disabled=true;
el("aiPriorityAudit").addEventListener("click",async()=>{
 if(!usable()||!ownerId)return;
 const run=generation,user=ownerId,button=el("aiPriorityAudit"),out=el("aiPriorityResults"),note=el("aiPriorityStatus");
 if(button.disabled)return;
 const active=()=>run===generation&&usable()&&ownerId===user;
 button.disabled=true;el("aiPrepareRepair").disabled=true;priorityFindings=[];out.replaceChildren();note.textContent="Checking six priority URLs…";
 let verified=0,review=0,unverified=0;
 try{
 for(let i=0;i<priorityPaths.length;i+=2){
   if(!active())return;
   const batch=priorityPaths.slice(i,i+2);
   const responses=await Promise.allSettled(batch.map(path=>get(path)));
   if(!active())return;
   for(let k=0;k<batch.length;k++){
     const path=batch[k],expected=new URL(path,base).href,r=responses[k],issues=[];
     let state;
     if(r.status!=="fulfilled"||!r.value.ok||r.value.url!==expected||!/text\/html/i.test(r.value.contentType)){
       state="UNVERIFIED";unverified++;issues.push(r.status==="fulfilled"?"HTTP "+r.value.status+" / redirect or content-type review":"Request unavailable");
     }else{
       const doc=new DOMParser().parseFromString(r.value.body,"text/html");
       const canonical=doc.querySelector('link[rel="canonical"]')?.getAttribute("href")||"";
       if(canonical!==expected)issues.push("Canonical does not match expected URL");
       if(!doc.title.trim())issues.push("Title missing");
       if(!doc.querySelector('meta[name="description"]')?.content?.trim())issues.push("Meta description missing");
       if(doc.querySelectorAll("h1").length!==1)issues.push("Expected one H1");
       if([...doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')].some(m=>/\bnoindex\b/i.test(m.content)))issues.push("Noindex meta directive detected");
       state=issues.length?"REVIEW":"PASS";if(issues.length)review++;else verified++;
     }
     const li=document.createElement("li");li.textContent=state+" — "+path+(issues.length?" — "+issues.join("; "):" — basic checks passed");out.append(li);
     if(issues.length)priorityFindings.push({path,state,issues});
   }
 }
 if(active()){
   note.textContent=verified+" passed · "+review+" need review · "+unverified+" unverified. Checked "+new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST.";
   el("aiPrepareRepair").disabled=!priorityFindings.length;
 }
 }catch{if(active())note.textContent="Audit incomplete. No website changes were made.";}
 finally{if(run===generation)button.disabled=false;}
});
el("aiPrepareRepair").addEventListener("click",()=>{
 if(!usable()||!ownerId||!priorityFindings.length)return;
 select.value="health";refreshCommand();
 command.value+="\nPriority page audit findings (browser observation, independently recheck before changing anything):\n"+priorityFindings.map(f=>f.state+" "+f.path+": "+f.issues.join("; ")).join("\n")+"\nInvestigate cause, confirm canonical/indexing intent against current main, prepare narrowly scoped PR and run required checks. Do not treat timeouts, redirects or stale caches alone as defects. No changes to public design, bookings, database, hosting or index policy without authorization. Verify live after merge; use documented supervised rollback only for confirmed regression.";
 status.textContent="Repair request prepared above; copy it into ChatGPT. No repair has run yet.";
 command.focus();
});

// Private scheduler observations; never synthesize a result or live task state.
async function loadRunHistory(){
 if(!usable()||!ownerId)return;
 const run=generation,user=ownerId,button=el("aiRunHistoryRefresh"),out=el("aiRunHistoryResults"),note=el("aiRunHistoryStatus");
 if(button.disabled)return;
 button.disabled=true;out.replaceChildren();note.textContent="Reading saved execution records…";
 const labels={daily:"Daily keyword and lead intelligence",implementation:"SEO / AEO / GEO implementation and plugin completion"};
 const terminal=new Set(["completed","failed","canceled","cancelled","skipped","timed_out"]);
 const stamp=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(s)&&Number.isFinite(Date.parse(s));
 const fmt=s=>new Date(s).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST";
 const valid=r=>r&&r.version===1&&r.source==="ChatGPT scheduled task metadata"&&Object.hasOwn(labels,r.agent)&&typeof r.runId==="string"&&/^[0-9a-f-]{36}$/i.test(r.runId)&&terminal.has(r.status)&&stamp(r.startedAt)&&stamp(r.completedAt)&&stamp(r.observedAt)&&Date.parse(r.startedAt)<=Date.parse(r.completedAt)&&Date.parse(r.completedAt)<=Date.parse(r.observedAt)&&Date.parse(r.observedAt)<=Date.now()+300000;
 try{
 const {data,error}=await bounded(db.from("research_projects").select("report,updated_at").eq("owner_id",user).eq("research_type","seo").eq("topic","HOE_AI_RUN_HISTORY_V1").eq("status","ready").order("updated_at",{ascending:false}).limit(20),12000);
 if(run!==generation||!usable()||ownerId!==user)return;
 if(error)throw Error("History unavailable");
 const records=[],seen=new Set();let rejected=0;
 for(const row of data||[]){try{const r=JSON.parse(row.report);if(!valid(r))throw Error("Invalid record");const key=r.agent+":"+r.runId;if(!seen.has(key)){seen.add(key);records.push(r);}}catch{rejected++;}}
 records.sort((a,b)=>Date.parse(b.completedAt)-Date.parse(a.completedAt));
 for(const r of records){const li=document.createElement("li");const duration=Math.floor((Date.parse(r.completedAt)-Date.parse(r.startedAt))/1000);li.textContent=labels[r.agent]+" — scheduler: "+r.status+" · Started "+fmt(r.startedAt)+" · Ended "+fmt(r.completedAt)+" · "+Math.floor(duration/60)+"m "+duration%60+"s";out.append(li);}
 const latest=records.length?Math.max(...records.map(r=>Date.parse(r.observedAt))):null;
 note.textContent=records.length?records.length+" saved run(s). Latest observation "+fmt(latest)+"."+(Date.now()-latest>36*3600000?" History may be stale.":"")+(rejected?" "+rejected+" invalid record(s) ignored.":""):(rejected?"No valid saved records.":"No saved run records yet.");
 }catch{if(run===generation&&usable())note.textContent="Execution history unavailable. Check the saved reports and task access.";}
 finally{if(run===generation)button.disabled=false;}
}
el("aiRunHistoryRefresh").addEventListener("click",loadRunHistory);
document.querySelector('nav [data-tab="aiControlCentre"]')?.addEventListener("click",()=>{if(!el("aiRunHistoryResults").children.length)loadRunHistory();});

new MutationObserver(clearPrivateState).observe(el("app"),{attributes:true,attributeFilter:["hidden"]});
async function get(path){
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
 try{const response=await fetch(path,{signal:controller.signal,cache:"no-store",credentials:"omit"});return {ok:response.ok,status:response.status,body:response.ok?await response.text():"",url:response.url,contentType:response.headers.get("content-type")||""};}
 finally{clearTimeout(timeout);}
}
el("aiRunHealth").addEventListener("click",async()=>{
 if(!usable())return;
 const run=generation, button=el("aiRunHealth"), output=el("aiHealthResults");button.disabled=true;output.replaceChildren();
 const add=(label,value)=>{if(run!==generation||!usable())return;const li=document.createElement("li");li.textContent=label+": "+value;output.append(li);};
 try{
 const checks=await Promise.allSettled([get("/"),get("/robots.txt"),get("/sitemap.xml")]);
 const [home,robots,sitemap]=checks;
 let issues=0;
 const check=(label,pass,detail)=>{if(!pass)issues++;add(label,(pass?"PASS — ":"CHECK — ")+detail);};
 for(const [i,label] of ["Homepage","robots.txt","sitemap.xml"].entries()){
 const r=checks[i];const ok=r.status==="fulfilled"&&r.value.ok&&new URL(r.value.url,location.href).origin===location.origin;check(label,ok,r.status==="fulfilled"?"HTTP "+r.value.status:"Unavailable / timed out");
 }
 if(home.status==="fulfilled"&&home.value.ok){
 const doc=new DOMParser().parseFromString(home.value.body,"text/html");
 check("Homepage content type",/text\/html/i.test(home.value.contentType),home.value.contentType||"Missing");
 check("Title",!!doc.title.trim(),doc.title.trim()||"Missing");
 check("Meta description",!!doc.querySelector('meta[name="description"]')?.content?.trim(),doc.querySelector('meta[name="description"]')?.content?.trim()?"Present":"Missing");
 const canonical=doc.querySelector('link[rel="canonical"]')?.getAttribute("href")||"";
 check("Canonical",canonical===base,canonical||"Missing");
 const h1=doc.querySelectorAll("h1").length;check("H1 count",h1===1,String(h1));
 const noindex=[...doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')].some(m=>/\bnoindex\b/i.test(m.content));check("Homepage indexing directive",!noindex,noindex?"noindex found":"No noindex meta tag");
 }
 if(robots.status==="fulfilled"&&robots.value.ok){const listed=robots.value.body.split(/\r?\n/).some(line=>/^\s*Sitemap:\s*https:\/\/himalayanexpedition\.co\.in\/sitemap\.xml\s*$/i.test(line));check("Sitemap declaration",listed,listed?"Expected sitemap listed":"Expected sitemap not found");}
 if(sitemap.status==="fulfilled"&&sitemap.value.ok){const doc=new DOMParser().parseFromString(sitemap.value.body,"application/xml");const valid=!doc.querySelector("parsererror")&&["urlset","sitemapindex"].includes(doc.documentElement.localName)&&doc.documentElement.namespaceURI==="http://www.sitemaps.org/schemas/sitemap/0.9";const count=doc.getElementsByTagNameNS("http://www.sitemaps.org/schemas/sitemap/0.9","loc").length;check("Sitemap XML",valid&&count>0,valid?count+" listed URLs or child sitemaps":"Invalid or unexpected XML");}
 add("Basic check result",issues?issues+" item(s) need review":"All executed basic checks passed");
 add("Checked at",new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST");
 add("Scope","Basic public URL checks only; not a ranking, PageSpeed, indexing or deployment verification.");
 if(run===generation&&usable()){const entry=document.createElement("li");entry.textContent=new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST — "+checks.map((r,i)=>["Homepage","Robots","Sitemap"][i]+": "+(r.status==="fulfilled"?"HTTP "+r.value.status:"unavailable")).join(" | ");const history=el("aiHealthHistory");history.prepend(entry);while(history.children.length>10)history.lastElementChild.remove();}
 }catch{add("Health check","Unable to complete; retry after checking the connection.");}finally{if(run===generation)button.disabled=false;}
});
})();
