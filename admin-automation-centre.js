(() => {
"use strict";
const root=document.getElementById("aiControlCentre");
if(!root||typeof db==="undefined"||!db)return;
const ADMIN="79482db3-a3f7-4773-bb8d-5a79c9d10237";
const e=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const box=e("section");box.id="hoeAutomationCentre";box.hidden=true;
box.style.cssText="margin:18px 0;padding:18px;border:1px solid #7553c6;border-radius:12px;background:#fff;color:#141414;overflow-wrap:anywhere";
const h=e("h2","Automation Centre");h.style.color="#663399";box.append(h,e("p","Server-side scheduled monitoring. Run now, pause or resume jobs and review verified results."));
const status=e("p");status.setAttribute("role","status");box.append(status);
const refresh=e("button","Refresh status");refresh.type="button";refresh.style.cssText="background:#663399;color:#fff;padding:10px 14px;border:0;border-radius:6px";box.append(refresh);
const grid=e("div");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;margin-top:14px";box.append(grid);
const hh=e("h3","Recent execution history");const history=e("div");box.append(hh,history);root.prepend(box);
let gen=0,allowed=false,expires=0,busy=false,timer;
const stamp=t=>t?new Date(t).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"}):"Not run yet";
const clear=()=>{gen++;allowed=false;expires=0;busy=false;clearTimeout(timer);box.hidden=true;grid.replaceChildren();history.replaceChildren();status.textContent="";refresh.disabled=false;};
const valid=()=>allowed&&Date.now()<expires;
const labels={active_leads:"Active leads",unassigned:"Unassigned leads",new_leads:"New leads",overdue_followups:"Overdue follow-ups",upcoming_24h:"Due next 24 hours",active_promotions:"Active promotions",full_promotions:"Fully booked",invalid_counts:"Invalid counts",booking_records:"Booking records",recorded_booking_value_inr:"Recorded booking value (INR)",recorded_payments_inr:"Recorded payments (INR)",recorded_outstanding_inr:"Recorded outstanding (INR)",error_code:"Error code"};
function results(node,data){for(const [k,v] of Object.entries(data||{})){const p=e("p",(labels[k]||k)+": "+(typeof v==="number"?v.toLocaleString("en-IN"):String(v)));p.style.margin="3px 0";node.append(p);}}
function button(text,fn){const b=e("button",text);b.type="button";b.style.cssText="background:#663399;color:white;border:0;border-radius:6px;padding:9px 12px;margin:4px 4px 4px 0";b.onclick=fn;return b;}
async function load(){
 if(!valid()||busy)return;const g=gen;busy=true;refresh.disabled=true;status.textContent="Loading automation status…";
 try{const [jobs,runs]=await Promise.all([db.from("hoe_automation_jobs").select("job_key,title,interval_minutes,enabled,last_run_at,last_status,last_result").order("job_key"),db.from("hoe_automation_runs").select("job_key,run_at,status,result").order("run_at",{ascending:false}).order("id",{ascending:false}).limit(20)]);if(g!==gen||!valid())return;if(jobs.error||runs.error)throw Error("Could not read automation records");
 grid.replaceChildren();history.replaceChildren();
 for(const j of jobs.data||[]){const card=e("article");card.style.cssText="border:1px solid #ddd;border-radius:8px;padding:12px;min-width:0";card.append(e("h3",j.title),e("p",(j.enabled?"Enabled":"Paused")+" · Every "+j.interval_minutes+" min"),e("p","Last run: "+stamp(j.last_run_at)),e("p","Status: "+(j.last_status||"Not run")));results(card,j.last_result);
 card.append(button("Run now",()=>act(j,false)),button(j.enabled?"Pause":"Resume",()=>act(j,true)));grid.append(card);}
 for(const r of runs.data||[]){const p=e("details");p.append(e("summary",r.job_key.replaceAll("_"," ")+" · "+r.status+" · "+stamp(r.run_at)));results(p,r.result);history.append(p);}
 status.textContent="Status refreshed. Times shown in IST.";
 }catch(err){if(g===gen&&valid()){grid.replaceChildren();history.replaceChildren();status.textContent="Unable to load automation data. Refresh to retry."}}finally{if(g===gen){busy=false;refresh.disabled=false;}}
}
async function act(job,toggle){if(!valid()||busy)return;const g=gen;busy=true;refresh.disabled=true;status.textContent="Processing…";let ok=false;
 try{const res=toggle?await db.from("hoe_automation_jobs").update({enabled:!job.enabled}).eq("job_key",job.job_key).select("job_key").single():await db.rpc("hoe_run_automation",{p_job:job.job_key,p_manual:true});if(res.error||(!toggle&&res.data?.status!=="success"))throw Error("Action failed");ok=true;}
 catch(err){if(g===gen&&valid())status.textContent="Action did not complete successfully. Check execution history."}
 finally{if(g===gen){busy=false;refresh.disabled=false;if(valid()){await load();if(!ok&&g===gen)status.textContent="Action failed. Review the latest history and retry if needed.";}}}
}
function session(s){clear();if(s?.user?.id!==ADMIN||s.user.is_anonymous||!Number.isFinite(s.expires_at)||s.expires_at*1000<=Date.now())return;allowed=true;expires=s.expires_at*1000;box.hidden=false;timer=setTimeout(clear,Math.min(expires-Date.now(),2147483647));setTimeout(load,0);}
refresh.onclick=load;
db.auth.onAuthStateChange((event,s)=>session(event==="SIGNED_OUT"?null:s));
db.auth.getSession().then(({data})=>{if(!allowed)session(data.session);}).catch(clear);
document.addEventListener("visibilitychange",()=>{if(allowed&&!valid())clear();else if(!document.hidden&&valid())load();});
})();