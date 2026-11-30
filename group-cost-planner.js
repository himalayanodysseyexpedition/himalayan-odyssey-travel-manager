(() => {
"use strict";
const root=document.getElementById("hoeGroupCostPlanner");
if(!root)return;
const el=id=>document.getElementById(id);
const select=el("hoeCostDeparture"),people=el("hoeCostPeople"),result=el("hoeCostResult"),action=el("hoeCostEnquire"),alternatives=el("hoeCostAlternatives");
const money=n=>"₹"+n.toLocaleString("en-IN");
const months=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
function parseDay(text){
 const m=/^(\d{2}) ([A-Z]{3}) (\d{4})$/.exec(String(text||"").trim().toUpperCase());
 if(!m)return null;
 const month=months.indexOf(m[2])+1;if(!month)return null;
 const iso=m[3]+"-"+String(month).padStart(2,"0")+"-"+m[1],d=new Date(iso+"T00:00:00Z");
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===iso?iso:null;
}
function offers(records,today){
 if(!Array.isArray(records))return [];
 return records.flatMap(c=>{
  if(!c||c.is_active!==true||typeof c.id!=="string")return [];
  const parts=String(c.date_label||"").split(/\s+[—–-]\s+/);
  if(parts.length!==2)return [];
  const start=parseDay(parts[0]),end=parseDay(parts[1]);
  const price=Number(c.price_per_person),capacity=Number(c.total_seats),booked=Number(c.booked_count);
  if(!start||!end||end<start||start<today||!Number.isFinite(price)||price<=0||!Number.isSafeInteger(capacity)||capacity<1||!Number.isSafeInteger(booked)||booked<0||booked>capacity)return [];
  const title=[c.title_line1,c.title_emphasis,c.title_line2].filter(Boolean).join(" ").trim();
  if(!title)return [];
  return [{id:c.id,title,start,end,dates:c.date_label,price,remaining:capacity-booked}];
 });
}
function plan(row,n,rows){
 if(!row||!Number.isInteger(n)||n<1||n>100)return null;
 return {total:Math.round(row.price*n*100)/100,waitlist:row.remaining<n,alternatives:rows.filter(c=>c.id!==row.id&&c.remaining>=n)};
}
function enquiry(row,n,waitlist){
 const message=["Hello Himalayan Odyssey Expedition,",waitlist?"WAITLIST ENQUIRY — no seat reservation or booking requested. Please contact me if seats become available, or suggest another departure.":"GROUP TOUR QUOTE — please confirm live availability, inclusions and final price.",row.title,"Travel date: "+row.start,"Departure: "+row.dates,"Travellers: "+n,"Indicative listed price: "+money(row.price)+" per person"].join("\n");
 return "https://wa.me/919816929669?text="+encodeURIComponent(message);
}
function node(tag,text){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x;}
function link(a,row,n,waitlist){
 a.href=enquiry(row,n,waitlist);
 a.dataset.hoePersons=String(n);a.dataset.hoeService="Group tour";
 a.textContent=waitlist?"Request waiting-list enquiry":"Request current quote";
}
let rows=[];
function update(){
 const row=rows.find(c=>c.id===select.value),n=Number(people.value),p=plan(row,n,rows);
 alternatives.replaceChildren();action.hidden=true;action.removeAttribute("href");
 if(!p){result.textContent=rows.length?"Choose a departure and 1–100 travellers.":"Current group tour rates are unavailable. Contact us for a personalised quote.";return;}
 result.textContent=money(p.total)+" indicative group package total for "+n+" traveller(s) • "+money(row.price)+"/person. "+(p.waitlist?"Insufficient seats for your group — waiting-list enquiry only, no booking.":row.remaining+" seats listed; reconfirm before payment.");
 link(action,row,n,p.waitlist);action.hidden=false;
 if(p.waitlist&&p.alternatives.length){
  alternatives.append(node("p","Alternative departures with sufficient listed seats:"));
  for(const alt of p.alternatives){const a=node("a");link(a,alt,n,false);a.textContent=alt.title+" · "+alt.dates+" · "+alt.remaining+" seats listed";a.className="hoe-cost-alt";alternatives.append(a);}
 }else if(p.waitlist)alternatives.append(node("p","No matching alternative listed. Ask our team for future dates or a custom tour."));
}
function hydrate(){
 const t=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const today=["year","month","day"].map(k=>t.find(p=>p.type===k).value).join("-");
 const previous=select.value;rows=offers(window.heroPromoRecords,today);select.replaceChildren();
 for(const c of rows){const o=node("option",c.title+" · "+c.dates+(c.remaining?"":" · FULL"));o.value=c.id;select.append(o);}
 if(rows.some(c=>c.id===previous))select.value=previous;else select.value=(rows.find(c=>c.remaining>0)||rows[0])?.id||"";
 select.disabled=!rows.length;update();
}
select.addEventListener("change",update);people.addEventListener("input",update);
root.addEventListener("toggle",()=>{if(root.open)hydrate();});
Promise.resolve(window.heroPromotionsReady).then(hydrate,hydrate);
document.getElementById("heroPromoTrack")?.addEventListener("hoe:promotions-refreshed",hydrate);
})();