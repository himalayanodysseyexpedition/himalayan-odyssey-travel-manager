import {todayIST} from "/travel-hub-core.js";
import {cabOptions} from "/travel-hub-integrations.js";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(n);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
async function json(path,headers={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(path,{signal:c.signal,headers,cache:"no-store"});if(!r.ok)throw Error("unavailable");return await r.json()}finally{clearTimeout(t)}}
function enquiry(message,service,persons){const a=el("a","Request confirmation","button");a.href="https://wa.me/919816929669?text="+encodeURIComponent(message);a.dataset.hoeService=service;a.dataset.hoePersons=String(persons);return a}
function dates(form,a,b){const start=form.elements[a];start.min=todayIST();start.value=start.min;if(b){const end=form.elements[b];const update=()=>{const d=new Date(start.value+"T00:00:00Z");if(!Number.isFinite(d.getTime()))return;d.setUTCDate(d.getUTCDate()+1);end.min=d.toISOString().slice(0,10);if(end.value<end.min)end.value=end.min};start.addEventListener("change",update);update()}}
function bind(formId,statusId,resultId,action){const f=$(formId),s=$(statusId),out=$(resultId),b=f.querySelector("button");f.addEventListener("change",()=>{out.replaceChildren();s.textContent="Selection changed. Search again."});f.addEventListener("submit",async e=>{e.preventDefault();b.disabled=true;out.replaceChildren();s.textContent="Checking catalogue…";const p=new URLSearchParams(new FormData(f));try{const result=await action(p);if(p.toString()!==new URLSearchParams(new FormData(f)).toString())return;s.textContent=result.length?result.length+" catalogue option(s). Confirm before booking.":"No matching listed option. Ask our team for a custom quote.";out.replaceChildren(...result)}catch{s.textContent="Catalogue temporarily unavailable. Use the enquiry or tour pages below."}finally{b.disabled=false}})}
dates($("hotelSearch"),"check_in","check_out");dates($("cabSearch"),"travel_date");
bind("hotelSearch","hotelStatus","hotelResults",async p=>{const data=await json("/api/v1/hotels?"+p);if(!Array.isArray(data.data))throw Error("bad catalogue");return data.data.map(x=>{const card=el("article",undefined,"card");card.append(el("h3",x.name),el("p",x.location),el("p",Number.isFinite(x.nightly_rate_inr)&&x.nightly_rate_inr>0?money(x.nightly_rate_inr)+" from / room / night":"Room rates on request","price"),el("p",x.availability_status==="available"?"Listed rooms for selected dates; confirm before booking":x.availability_status==="unavailable"?"Listed rooms unavailable for selected dates":"Room availability on request","muted"));if(Array.isArray(x.facilities)&&x.facilities.length)card.append(el("p",x.facilities.slice(0,6).join(" · ")));for(const room of (x.matching_room_categories||[]).slice(0,3)){const estimate=room.estimated_stay_total_inr;card.append(el("p",room.name+": "+(Number.isFinite(estimate)&&estimate>0?money(estimate)+" estimated stay total":"Rate on request")+" — "+room.availability_status.replace(/_/g," ")))}card.append(enquiry("Hello Himalayan Odyssey Expedition, please confirm hotel availability for "+x.name+" in "+x.location+". Travellers: "+p.get("guests")+"\nTravel date: "+p.get("check_in")+"\nCheck out: "+p.get("check_out"),"Hotel / homestay",p.get("guests")));return card})});
bind("cabSearch","cabStatus","cabResults",async p=>{let rows;try{rows=(await json("/api/v1/cabs?"+new URLSearchParams({travellers:p.get("travellers"),days:p.get("days")}))).data;if(!Array.isArray(rows))throw Error("bad catalogue")}catch{const params=new URLSearchParams({select:"id,title,destination,price,price_unit,capacity,inventory",category:"eq.cab",is_active:"eq.true",order:"sort_order.asc",limit:"100"});rows=cabOptions(await json("https://ynkoiuyjevclypumnyes.supabase.co/rest/v1/marketplace_services?"+params,{apikey:"sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-"}),Number(p.get("travellers")),Number(p.get("days")))}return rows.map(x=>{const card=el("article",undefined,"card");card.append(el("h3",x.name),el("p",x.capacity+" guests per vehicle · "+x.vehicles_required+" vehicle(s)"),el("p",money(x.listed_daily_rate_inr)+" / vehicle / day","price"),el("p",money(x.estimated_base_total_inr)+" base rental estimate"),el("p","Date-specific availability on request","muted"),enquiry("Hello Himalayan Odyssey Expedition, please confirm cab quote for "+x.name+".\nTravellers: "+p.get("travellers")+"\nTravel date: "+p.get("travel_date")+"\nDuration: "+p.get("days")+" days\nRoute: "+p.get("route")+"\nEstimated base rental: INR "+x.estimated_base_total_inr,"Cab / sightseeing",p.get("travellers")));return card})});
function weatherSymbol(day){
 const text=String(day.condition||"").toLowerCase();
 if(day.snow_signal===true||(/snow|sleet/.test(text)&&!text.includes("no snow")))return ["snow","Snow / sleet signal"];
 if(text.includes("no snow signal"))return ["neutral","No snow signal"];
 if(/thunder|rain|drizzle/.test(text))return ["rain",day.condition];
 if(/cloud|overcast|fog|mist/.test(text))return ["cloud",day.condition];
 if(/sunny|clear/.test(text))return ["sun",day.condition];
 return ["neutral","Conditions unspecified"];
}
function weatherIcon(kind){const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 32 32");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("aria-hidden","true");svg.dataset.kind=kind;
 const paths={snow:["M16 3v26M5 9l22 14M5 23 27 9M12 6l4 4 4-4M12 26l4-4 4 4M5 14l5-1-1-5M27 18l-5 1 1 5M5 18l5 1-1 5M27 14l-5-1 1-5"],rain:["M8 18a5 5 0 1 1 1-10 7 7 0 0 1 13 2 4 4 0 1 1 2 8H8M11 22l-2 4m8-4-2 4m8-4-2 4"],cloud:["M8 23a6 6 0 1 1 1-12 8 8 0 0 1 15 1 5 5 0 0 1 0 11H8"],sun:["M16 3v4m0 18v4M3 16h4m18 0h4M6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3","M16 9a7 7 0 1 0 0 14 7 7 0 0 0 0-14"],neutral:["M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24","M16 14v7m0-11h.01"]};for(const d of paths[kind]){const path=document.createElementNS(ns,"path");path.setAttribute("d",d);svg.append(path)}return svg}
// From Uiverse.io by KSAplay - https://uiverse.io/KSAplay/mean-dolphin-87
// MIT License, Copyright (c) KSAplay (Kenny)
function forecastCard(days,place,data){
 const card=el("div",undefined,"hoe-weather-display"),info=el("section",undefined,"hoe-weather-info"),bg=el("div",undefined,"hoe-weather-bg");
 bg.setAttribute("aria-hidden","true");for(let i=0;i<3;i++)bg.append(el("span",undefined,"hoe-weather-circle"));
 const left=el("div",undefined,"hoe-weather-left"),right=el("div",undefined,"hoe-weather-right"),condition=el("div",undefined,"hoe-weather-condition"),high=el("div",undefined,"hoe-weather-high"),label=el("span","Forecast high","hoe-weather-label"),range=el("div",undefined,"hoe-weather-range"),date=el("time",undefined,"hoe-weather-date"),city=el("strong",place,"hoe-weather-city"),updated=el("div",undefined,"hoe-weather-updated");
 const stamp=data.model_updated_at||data.generated_at;
 if(stamp&&Number.isFinite(Date.parse(stamp)))updated.textContent=(data.model_updated_at?"Model updated ":"Retrieved ")+new Intl.DateTimeFormat("en-IN",{hour:"2-digit",minute:"2-digit",hour12:false,timeZone:"Asia/Kolkata"}).format(new Date(stamp))+" IST";
 left.append(condition,label,high,range);right.append(date,city,updated);info.append(bg,left,right);
 const tabs=el("div",undefined,"forecast-grid hoe-weather-days");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Choose forecast day");
 const temp=n=>Number.isFinite(n)?(Math.round(n*10)/10)+"°":"—";
 const fmt=(d,options)=>new Intl.DateTimeFormat("en-GB",{...options,timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
 const buttons=days.map((day,i)=>{
  const [kind,state]=weatherSymbol(day),button=el("button",undefined,"forecast-day hoe-weather-day");button.type="button";button.dataset.kind=kind;button.setAttribute("aria-pressed","false");
  button.setAttribute("aria-label",fmt(day.date,{weekday:"long",day:"numeric",month:"short"})+": "+state+", low "+temp(day.min_c)+", high "+temp(day.max_c)+" Celsius");button.title=state;
  button.append(el("span",fmt(day.date,{weekday:"short"}).toUpperCase(),"hoe-weather-weekday"),weatherIcon(kind),el("span",temp(day.min_c)+"/"+temp(day.max_c),"hoe-weather-day-range"));
  button.addEventListener("click",()=>select(i));return button;
 });
 function select(i){
  const day=days[i],[kind,state]=weatherSymbol(day);card.dataset.kind=kind;card.dataset.day=String(i);condition.replaceChildren(weatherIcon(kind),el("span",state));high.textContent=temp(day.max_c);range.textContent="Low / High "+temp(day.min_c)+" / "+temp(day.max_c)+" C";date.dateTime=day.date;date.textContent=fmt(day.date,{weekday:"short",day:"numeric",month:"short"});
  if(Number.isFinite(day.snow_chance_percent))range.textContent+=" · Snow "+day.snow_chance_percent+"%";
  buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
 }
 tabs.append(...buttons);tabs.style.setProperty("--hoe-weather-days",String(buttons.length));card.append(info,tabs);select(0);const host=document.createElement("hoe-weather-card");const template=$("hoe-uiverse-weather-card");if(!template?.content)throw Error("weather_styles_missing");const root=host.attachShadow({mode:"open"});root.append(template.content.cloneNode(true),card);return host;
}
// Enhance the native select progressively; keep its value and change event as the forecast source of truth.
function initWeatherGlassPicker(){
 const native=$("weatherPlace"),template=$("hoe-weather-glass-picker"),label=native?.closest("label");
 if(!native||!label||!template?.content||!Element.prototype.attachShadow)return;
 const host=document.createElement("hoe-weather-picker"),root=host.attachShadow({mode:"open"});root.append(template.content.cloneNode(true));
 const trigger=root.querySelector(".trigger"),menu=root.querySelector(".menu"),value=root.querySelector("#picker-value");
 const topLayer=typeof menu.showPopover==="function";if(!topLayer){menu.removeAttribute("popover");menu.classList.add("fallback")}
 let open=false,active=0;
 const options=Array.from(native.options).map((item,index)=>{
  const button=el("div",undefined,"option");button.id="weather-option-"+index;button.setAttribute("role","option");button.setAttribute("tabindex","-1");
  const mark=el("span","✓","mark");mark.setAttribute("aria-hidden","true");button.append(el("span",item.textContent),mark);
  button.addEventListener("click",()=>choose(index));menu.append(button);return button;
 });
 function sync(){value.textContent=native.options[native.selectedIndex]?.textContent||"";options.forEach((o,i)=>o.setAttribute("aria-selected",String(i===native.selectedIndex)))}
 function position(){
  const rect=trigger.getBoundingClientRect(),viewport=window.visualViewport,screenH=viewport?.height||window.innerHeight,screenW=viewport?.width||window.innerWidth;
  const below=screenH-rect.bottom-12,above=rect.top-12,up=below<180&&above>below,space=Math.max(44,up?above:below);
  const width=Math.min(rect.width,screenW-16);
  menu.style.width=width+"px";menu.style.left=Math.max(8,Math.min(rect.left,screenW-width-8))+"px";menu.style.maxHeight=Math.min(360,space)+"px";
  menu.style.top=up?"auto":rect.bottom+6+"px";menu.style.bottom=up?screenH-rect.top+6+"px":"auto";
 }
 function focusOption(index){active=(index+options.length)%options.length;options[active].focus({preventScroll:true});options[active].scrollIntoView({block:"nearest",inline:"nearest"})}
 function show(){if(open||!options.length)return;open=true;menu.hidden=false;position();if(topLayer)menu.showPopover();trigger.setAttribute("aria-expanded","true");focusOption(Math.max(0,native.selectedIndex))}
 function close(restore=false){if(!open)return;open=false;if(topLayer&&menu.matches(":popover-open"))menu.hidePopover();menu.hidden=true;trigger.setAttribute("aria-expanded","false");if(restore)trigger.focus({preventScroll:true})}
 function choose(index){if(native.selectedIndex!==index){native.selectedIndex=index;native.dispatchEvent(new Event("change",{bubbles:true}))}sync();close(true)}
 trigger.addEventListener("click",()=>open?close(true):show());
 trigger.addEventListener("keydown",e=>{if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();show()}else if(e.key==="Escape")close(true)});
 menu.addEventListener("keydown",e=>{
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();focusOption(active+(e.key==="ArrowDown"?1:-1))}
  else if(e.key==="Home"||e.key==="End"){e.preventDefault();focusOption(e.key==="Home"?0:options.length-1)}
  else if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(active)}
  else if(e.key==="Escape"){e.preventDefault();close(true)}
  else if(e.key==="Tab"){close(true)}
  else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const index=options.findIndex(o=>o.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));if(index>=0){e.preventDefault();focusOption(index)}}
 });
 document.addEventListener("pointerdown",e=>{if(open&&!e.composedPath().includes(host))close()});
 window.addEventListener("resize",()=>{if(open)position()});window.addEventListener("scroll",()=>{if(open)position()},{passive:true});
 native.addEventListener("change",sync);sync();
 const wrapper=el("div",undefined,"hoe-weather-picker-field");wrapper.style.minWidth="0";label.replaceWith(wrapper);wrapper.append(label,host);label.style.setProperty("display","none","important");
}
initWeatherGlassPicker();
$("weatherLoad").addEventListener("click",async()=>{const b=$("weatherLoad"),out=$("weatherResult"),place=$("weatherPlace").value;b.disabled=true;out.textContent="Checking forecast…";try{const data=await json("/api/v1/weather?place="+encodeURIComponent(place));if($("weatherPlace").value!==place)return;if(!Array.isArray(data.forecast_days)||!data.forecast_days.length)throw Error("missing");const days=data.forecast_days.filter(day=>/^\d{4}-\d{2}-\d{2}$/.test(day.date)&&Number.isFinite(Date.parse(day.date))).slice(0,4);if(!days.length)throw Error("missing");const cards=forecastCard(days,place,data);const meta=el("div",undefined,"forecast-meta"),a=el("a",data.provider==="MET Norway"?"MET Norway · derived forecast":"WeatherAPI.com");a.href=data.provider==="MET Norway"?"https://api.met.no/":"https://www.weatherapi.com/";meta.append(a);if(data.provider==="MET Norway"){const license=el("a"," · CC BY 4.0");license.href="https://creativecommons.org/licenses/by/4.0/";meta.append(license)}if(data.model_updated_at&&Number.isFinite(Date.parse(data.model_updated_at)))meta.append(el("div","Model updated "+new Intl.DateTimeFormat("en-IN",{dateStyle:"short",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(data.model_updated_at))+" IST"));out.replaceChildren(el("div",place+" · Forecast · Min / Max °C","forecast-heading"),cards,meta,el("p",data.notice,"forecast-note"))}catch{out.textContent="Forecast not available. Check the official IMD link below."}finally{b.disabled=false}});
$("weatherPlace").addEventListener("change",()=>$("weatherResult").replaceChildren());
$("roadLoad").addEventListener("click",async()=>{const b=$("roadLoad"),out=$("roadResult");b.disabled=true;out.textContent="Checking official notice…";try{const data=await json("/api/v1/road-status");out.textContent=data.notice_start_date?"Official listing begins "+data.notice_start_date+". This is not a confirmed road-condition timestamp. Read the report below.":"Notice date not verified. Read official report below."}catch{out.textContent="Automatic notice check unavailable. Use the government links below."}finally{b.disabled=false}});
