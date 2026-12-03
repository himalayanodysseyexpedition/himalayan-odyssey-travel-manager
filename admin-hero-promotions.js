"use strict";
const db=window.supabase.createClient("https://ynkoiuyjevclypumnyes.supabase.co","sb_publishable_Y4JRhHCbljrd5catiUimJw_tr10Qvk-");
const ADMIN="79482db3-a3f7-4773-bb8d-5a79c9d10237",$=id=>document.getElementById(id);let cards=[],itineraryDays=[];
const sectionSelect=$("promoSection");
const selectedSection=()=>sectionSelect.value;
const promoTable=()=>selectedSection()==="spiti"?"site_hero_promotions":"site_destination_promotions";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function load(){const scope=selectedSection();let query=db.from(promoTable()).select("*");if(scope!=="spiti")query=query.eq("destination",scope);const{data,error}=await query.order("sort_order").order("created_at");if(scope!==selectedSection())return;if(error)throw error;cards=data||[];$("cardList").innerHTML=cards.length?cards.map(c=>{const pct=c.total_seats?Math.min(100,Math.round(c.booked_count/c.total_seats*100)):0;return '<article class="promo"><div><span class="pill">'+(c.is_active?"PUBLISHED":"HIDDEN")+'</span><h3>'+esc(c.title_line1+" "+c.title_emphasis+" "+c.title_line2)+'</h3><p>'+esc(c.date_label)+' · ₹'+Number(c.price_per_person).toLocaleString("en-IN")+' / person'+(Number(c.original_price_per_person)>Number(c.price_per_person)?' · Original <s>₹'+Number(c.original_price_per_person).toLocaleString("en-IN")+'</s> · Save ₹'+(Number(c.original_price_per_person)-Number(c.price_per_person)).toLocaleString("en-IN"):'')+'</p><p>'+esc(c.top_label)+' · '+(c.duration_days?esc(c.duration_days-1)+'N / '+esc(c.duration_days)+'D · ':'')+(c.package_guest_count?esc(c.package_guest_count)+' guests · ':'')+(c.top_label==="GROUP TOUR"?esc(c.booked_count)+' of '+esc(c.total_seats)+' booked · ':'')+'Order '+esc(c.sort_order)+'</p>'+(c.top_label==="GROUP TOUR"&&c.total_seats?'<div class="previewbar"><span style="width:'+pct+'%"></span></div>':'')+'</div><div><button data-edit="'+c.id+'">Edit</button><button class="secondary" data-toggle="'+c.id+'">'+(c.is_active?"Hide":"Publish")+'</button><button class="danger" data-delete="'+c.id+'">Delete</button></div></article>';}).join(""):'<p class="muted">No promotional cards yet. Use Add Promotional Card to create one.</p>';}

const PHOTO_BUCKET="marketplace-service-photos",PHOTO_LIMIT=120*1024;
let photoBlob=null,photoPath=null,photoDirty=false,photoBusy=false,photoVersion=0,previewObjectUrl=null,webpEncoderPromise=null;
function photoControls(){
 const locked=photoBusy||$("saveBtn").disabled;sectionSelect.disabled=locked;
 $("promoPhotoUpload").disabled=locked||!photoBlob;
 $("promoPhotoRemove").disabled=locked;
 $("promoPhoto").disabled=locked;
}
async function encodeWebp(canvas,ctx,quality){
 let native=null;
 try{native=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",quality));}catch{}
 if(native?.type==="image/webp")return native;
 if(!webpEncoderPromise)webpEncoderPromise=import("https://esm.sh/@jsquash/webp@1.2.0").then(m=>m.encode).catch(e=>{webpEncoderPromise=null;throw e;});
 const encode=await webpEncoderPromise;
 const bytes=await encode(ctx.getImageData(0,0,canvas.width,canvas.height),{quality:Math.round(quality*100)});
 return new Blob([bytes],{type:"image/webp"});
}
function showPhoto(src){
 if(previewObjectUrl){URL.revokeObjectURL(previewObjectUrl);previewObjectUrl=null;}
 const img=$("promoPhotoPreview");
 if(src instanceof Blob){previewObjectUrl=URL.createObjectURL(src);src=previewObjectUrl;}
 if(src){img.src=src;img.hidden=false;}else{img.removeAttribute("src");img.hidden=true;}
}
function resetPhoto(path=null){
 photoVersion++;photoBlob=null;photoPath=path;photoDirty=false;photoBusy=false;$("promoPhoto").value="";photoControls();
 showPhoto(path?db.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl:null);
 $("promoPhotoStatus").textContent=path?"Current saved WebP photo. Choose a file to replace it.":"No custom photo selected. The default image will remain.";
}

// Fixed 16:9 background composition; the cropped pixels are encoded, not the original file.
let cropState=null,cropDrag=null,cropFrame=0,cropApplying=false;
function cropBounds(w,h,zoom,x,y){
 const ratio=16/9;
 const baseW=Math.min(w,h*ratio),baseH=baseW/ratio;
 const sw=baseW/zoom,sh=baseH/zoom;
 return {sx:(w-sw)*Math.max(0,Math.min(1,x)),sy:(h-sh)*Math.max(0,Math.min(1,y)),sw,sh};
}
function cropParams(){
 const img=cropState.image;
 return cropBounds(img.naturalWidth,img.naturalHeight,Number($("promoCropZoom").value)||1,Number($("promoCropX").value)/100,Number($("promoCropY").value)/100);
}
function paintCrop(){
 cropFrame=0;if(!cropState)return;
 const canvas=$("promoCropCanvas"),ctx=canvas.getContext("2d",{alpha:false}),b=cropParams();
 ctx.fillStyle="#101010";ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(cropState.image,b.sx,b.sy,b.sw,b.sh,0,0,canvas.width,canvas.height);
}
function queueCrop(){if(!cropFrame)cropFrame=requestAnimationFrame(paintCrop);}
function closeCrop(){
 if(cropFrame)cancelAnimationFrame(cropFrame);cropFrame=0;
 if(cropState)URL.revokeObjectURL(cropState.url);
 cropState=null;cropDrag=null;cropApplying=false;$("promoCropEditor").hidden=true;
}
function cropReset(){
 $("promoCropZoom").value=1;$("promoCropX").value=50;$("promoCropY").value=50;queueCrop();
}
async function optimizeCrop(image,b){
 const canvas=document.createElement("canvas");
 let units=Math.max(1,Math.min(60,Math.floor(b.sw/16)));
 try{
  for(let attempt=0;attempt<5;attempt++){
   canvas.width=units*16;canvas.height=units*9;
   const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Image processing not supported.");
   ctx.fillStyle="#101010";ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(image,b.sx,b.sy,b.sw,b.sh,0,0,canvas.width,canvas.height);
   for(const quality of [.82,.72,.62]){
    const blob=await encodeWebp(canvas,ctx,quality);
    if(!blob||blob.type!=="image/webp")throw Error("Could not produce a valid WebP image.");
    if(blob.size<=PHOTO_LIMIT)return blob;
   }
   units=Math.max(1,Math.floor(units*.78));
  }
  throw Error("Could not compress this photo under 120 KB. Choose another photo.");
 }finally{canvas.width=1;canvas.height=1;}
}
$("promoPhoto").onchange=async()=>{
 const file=$("promoPhoto").files[0];if(!file)return;
 const version=++photoVersion;photoBusy=true;photoControls();
 $("promoPhotoStatus").textContent="Opening crop editor…";
 let url=null;
 try{
  if(file.size>25*1024*1024)throw Error("Choose a photo smaller than 25 MB.");
  if(file.type&&!file.type.startsWith("image/"))throw Error("Choose an image file.");
  url=URL.createObjectURL(file);
  const image=new Image();
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error("This image could not be opened. Try JPG or PNG."));image.src=url;});
  if(version!==photoVersion)return;
  if(!image.naturalWidth||!image.naturalHeight)throw Error("Invalid image.");
  cropState={image,url,fileSize:file.size,version};url=null;
  $("promoCropEditor").hidden=false;$("promoCropStatus").textContent="";
  $("promoCropApply").disabled=false;$("promoCropCancel").disabled=false;$("promoCropReset").disabled=false;
  cropReset();$("promoPhotoStatus").textContent="Adjust the crop, then tap Apply Crop & Optimize.";
  $("promoCropEditor").scrollIntoView({block:"nearest",behavior:"smooth"});
 }catch(error){if(version===photoVersion){$("promoPhoto").value="";$("promoPhotoStatus").textContent=error.message;photoBusy=false;photoControls();}}
 finally{if(url)URL.revokeObjectURL(url);}
};
for(const id of ["promoCropZoom","promoCropX","promoCropY"])$(id).addEventListener("input",queueCrop);
$("promoCropReset").onclick=()=>{if(!cropApplying)cropReset();};
$("promoCropCancel").onclick=()=>{
 if(cropApplying)return;closeCrop();photoBusy=false;$("promoPhoto").value="";photoControls();
 $("promoPhotoStatus").textContent=photoBlob?"Crop cancelled. Previously prepared photo retained.":photoPath?"Crop cancelled. Saved photo retained.":"Crop cancelled. Default photo retained.";
};
const cropCanvas=$("promoCropCanvas");
cropCanvas.addEventListener("pointerdown",event=>{
 if(!cropState||cropApplying||!event.isPrimary)return;
 cropDrag={id:event.pointerId,x:event.clientX,y:event.clientY,px:Number($("promoCropX").value),py:Number($("promoCropY").value)};
 cropCanvas.setPointerCapture?.(event.pointerId);event.preventDefault();
});
cropCanvas.addEventListener("pointermove",event=>{
 if(!cropDrag||cropDrag.id!==event.pointerId||!cropState||cropApplying)return;
 const rect=cropCanvas.getBoundingClientRect(),b=cropParams(),img=cropState.image;
 const clamp=v=>Math.max(0,Math.min(100,v));
 if(img.naturalWidth-b.sw>.01)$("promoCropX").value=clamp(cropDrag.px-(event.clientX-cropDrag.x)/rect.width*b.sw/(img.naturalWidth-b.sw)*100);
 if(img.naturalHeight-b.sh>.01)$("promoCropY").value=clamp(cropDrag.py-(event.clientY-cropDrag.y)/rect.height*b.sh/(img.naturalHeight-b.sh)*100);
 queueCrop();
});
for(const ev of ["pointerup","pointercancel","lostpointercapture"])cropCanvas.addEventListener(ev,()=>{cropDrag=null;});
$("promoCropApply").onclick=async()=>{
 if(!cropState||cropApplying)return;
 const state=cropState,b=cropParams();cropApplying=true;
 for(const id of ["promoCropApply","promoCropCancel","promoCropReset","promoCropZoom","promoCropX","promoCropY"])$(id).disabled=true;
 $("promoCropStatus").textContent="Optimizing cropped photo to WebP…";
 try{
  const blob=await optimizeCrop(state.image,b);if(state.version!==photoVersion)return;
  photoBlob=blob;photoDirty=true;showPhoto(blob);closeCrop();photoBusy=false;photoControls();
  $("promoPhotoStatus").textContent="Cropped WebP ready · "+Math.ceil(blob.size/1024)+" KB (original "+Math.ceil(state.fileSize/1024)+" KB). Tap Upload Photo or Save Promotional Card.";
 }catch(error){$("promoCropStatus").textContent=error.message;}
 finally{cropApplying=false;for(const id of ["promoCropApply","promoCropCancel","promoCropReset","promoCropZoom","promoCropX","promoCropY"])$(id).disabled=false;}
};
$("promoPhotoRemove").onclick=()=>{resetPhoto();photoDirty=true;$("promoPhotoStatus").textContent="Default photo selected. Save the card to apply.";};
async function uploadPromoPhoto(slug,blob){
 const token=typeof crypto.randomUUID==="function"?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
 const path="hero-promotions/"+slug+"/"+token+".webp";
 const {error}=await db.storage.from(PHOTO_BUCKET).upload(path,blob,{contentType:"image/webp",cacheControl:"31536000",upsert:false});
 if(error)throw error;return path;
}


$("promoPhotoUpload").onclick=async()=>{
 if(photoBusy||!photoBlob||$("saveBtn").disabled)return;
 const id=$("id").value;
 if(!id){$("promoPhotoStatus").textContent="For a new card, complete the required fields and tap Save Promotional Card.";return;}
 const current=cards.find(c=>c.id===id);
 if(!current){$("promoPhotoStatus").textContent="Open the existing card with Edit first.";return;}
 photoBusy=true;$("saveBtn").disabled=true;photoControls();
 let path=null;
 try{
  const {data,error}=await db.auth.getUser();if(error||data.user?.id!==ADMIN)throw Error("Admin session expired. Please sign in again.");
  $("promoPhotoStatus").textContent="Uploading optimized WebP…";
  path=await uploadPromoPhoto(current.slug,photoBlob);
  const result=await db.from(promoTable()).update({photo_path:path,updated_at:new Date().toISOString()}).eq("id",id).select("id,photo_path").single();
  if(result.error||result.data?.photo_path!==path)throw Error(result.error?.message||"Photo was not linked to the card.");
  photoPath=path;photoBlob=null;photoDirty=false;$("promoPhoto").value="";
  showPhoto(db.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl);
  $("promoPhotoStatus").textContent="Photo uploaded and saved successfully. Refresh the homepage to see it.";
  current.photo_path=path;
 }catch(error){$("promoPhotoStatus").textContent="Upload failed: "+(error.message||String(error))+". Tap Upload Photo to retry.";}
 finally{photoBusy=false;$("saveBtn").disabled=false;photoControls();}
};

function normalizeItineraryItems(items){return (Array.isArray(items)?items:[]).map((item,index)=>{if(item&&typeof item==="object"&&!Array.isArray(item)){return {day_number:Number(item.day_number)||index+1,heading:String(item.heading||""),overnight_stay:String(item.overnight_stay||""),description:String(item.description||"")};}return {day_number:index+1,heading:"",overnight_stay:"",description:String(item||"")};});}
function renderItineraryDays(){const list=$("itineraryDayList");list.innerHTML=itineraryDays.map((day,index)=>'<section class="itinerary-day-row" data-day-index="'+index+'"><div class="itinerary-day-row-head"><strong>DAY '+(index+1)+'</strong><button type="button" class="itinerary-day-remove">Delete Day</button></div><div class="day-fields"><div class="full"><label>Day heading / Route</label><input class="itinerary-day-heading" value="'+esc(day.heading)+'" placeholder="Ambala → Narkanda"></div><div class="full"><label>Overnight Stay</label><input class="itinerary-day-stay" value="'+esc(day.overnight_stay)+'" placeholder="Narkanda (1 Night)"></div><div class="full"><label>Description</label><textarea class="itinerary-day-description" placeholder="Travel, sightseeing and activities for this day...">'+esc(day.description)+'</textarea></div></div></section>').join("");}
function collectItineraryDays(includeEmpty){return Array.from($("itineraryDayList").querySelectorAll(".itinerary-day-row")).map((row,index)=>({day_number:index+1,heading:row.querySelector(".itinerary-day-heading").value.trim(),overnight_stay:row.querySelector(".itinerary-day-stay").value.trim(),description:row.querySelector(".itinerary-day-description").value.trim()})).filter(day=>includeEmpty||day.heading||day.overnight_stay||day.description);}

function clear(){ $("form").reset();window.HOECosting.reset();resetPhoto();$("id").value="";$("active").checked=true;$("topLabel").value="TOUR PACKAGE";$("kicker").value="HIMALAYAN ODYSSEY PRESENTS";$("itineraryLabel").value="VIEW ITINERARY";$("itineraryUrl").value="/itineraries/";itineraryDays=[];renderItineraryDays();$("ctaLabel").value="ENQUIRE ON WHATSAPP";$("sort").value=cards.length+1;$("booked").value=0;$("seats").value=0;$("formTitle").textContent="Add Promotional Card";$("status").textContent="";if(selectedSection()!=="spiti"){$("slug").value=selectedSection()+"-";$("topLabel").value="TOUR PACKAGE";$("date").value="Dates on request";$("price").value=0;$("ctaUrl").value="https://wa.me/919816929669";}}
function edit(id){const c=cards.find(x=>x.id===id);if(!c)return;resetPhoto(c.photo_path||null);$("id").value=c.id;$("slug").value=c.slug;$("topLabel").value=c.top_label;$("season").value=c.season_label;$("kicker").value=c.kicker;$("line1").value=c.title_line1;$("emphasis").value=c.title_emphasis;$("line2").value=c.title_line2;$("date").value=c.date_label;$("facts").value=(c.facts||[]).join("\n");$("price").value=c.price_per_person;$("booked").value=c.booked_count;$("seats").value=c.total_seats;$("itineraryLabel").value=c.itinerary_label;$("itineraryUrl").value=c.itinerary_url;itineraryDays=normalizeItineraryItems(c.itinerary_items);renderItineraryDays();$("ctaLabel").value=c.cta_label;$("ctaUrl").value=c.cta_url;$("sort").value=c.sort_order;$("active").checked=c.is_active;window.HOECosting.edit(c,db);$("formTitle").textContent="Edit Promotional Card";$("status").textContent="Editing: "+c.title_line1+" "+c.title_emphasis+" "+c.title_line2;window.scrollTo({top:$("editor").offsetTop-20,behavior:"smooth"});}
function safeUrl(v){const s=String(v||"").trim();if(!s)return "";if(s.startsWith("/")&&!s.startsWith("//"))return s;const u=new URL(s);if(!["https:","http:"].includes(u.protocol))throw Error("Only http/https URLs or local paths are allowed.");return s;}
$("loginBtn").onclick=async()=>{const{data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error||data.user?.id!==ADMIN){if(data.user)await db.auth.signOut();$("loginStatus").textContent=error?.message||"Not authorised";return;}$("login").hidden=true;$("app").hidden=false;try{await load();}catch(e){$("status").textContent=e.message;}};
$("form").onsubmit=async e=>{e.preventDefault();if(photoBusy){$("status").textContent="Wait for the photo to finish optimizing before saving.";return;}if($("saveBtn").disabled)return;$("saveBtn").disabled=true;photoControls();let uploadedPath=null;try{const{data}=await db.auth.getUser();if(data.user?.id!==ADMIN)throw Error("Admin session required.");const booked=Number($("booked").value)||0,seats=Number($("seats").value)||0;if(seats>0&&booked>seats)throw Error("Booked people cannot exceed total seats.");if(!$("id").value){$("slug").value=selectedSection()+"-"+$("line1").value+"-"+Date.now();$("date").value=$("date").value||"Dates on request";$("ctaUrl").value=$("ctaUrl").value||"https://wa.me/919816929669";}const slug=$("slug").value.trim().toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-|-$/g,"");if(!slug)throw Error("Enter a valid internal slug.");const payload={slug,top_label:$("topLabel").value.trim(),season_label:$("season").value.trim(),kicker:$("kicker").value.trim(),title_line1:$("line1").value.trim(),title_emphasis:$("emphasis").value.trim(),title_line2:$("line2").value.trim(),date_label:$("date").value.trim(),facts:$("facts").value.split("\n").map(x=>x.trim()).filter(Boolean),price_per_person:Number($("price").value),booked_count:booked,total_seats:seats,itinerary_label:$("itineraryLabel").value.trim()||"VIEW ITINERARY",itinerary_url:safeUrl($("itineraryUrl").value)||"/itineraries/",itinerary_items:collectItineraryDays(),cta_label:$("ctaLabel").value.trim(),cta_url:safeUrl($("ctaUrl").value),sort_order:Number($("sort").value)||0,is_active:$("active").checked,updated_at:new Date().toISOString()};Object.assign(payload,window.HOECosting.payload());payload.itinerary_items=window.HOECosting.itinerary(payload.itinerary_items);if(!$("id").value&&!payload.departure_anchor)throw Error("Choose the first departure date.");const costing=window.HOECosting.config();const id=$("id").value;if(selectedSection()!=="spiti")payload.destination=selectedSection();if(photoDirty){if(photoBlob){$("status").textContent="Uploading optimized WebP…";uploadedPath=await uploadPromoPhoto(slug,photoBlob);payload.photo_path=uploadedPath;}else{payload.photo_path=null;}}const result=id?await db.from(promoTable()).update(payload).eq("id",id).select("id").single():await db.from(promoTable()).insert(payload).select("id").single();if(result.error)throw result.error;uploadedPath=null;$("id").value=result.data.id;const costResult=await db.from("admin_package_costing").upsert({promo_id:result.data.id,section:selectedSection(),config:costing,updated_at:new Date().toISOString()},{onConflict:"promo_id"});if(costResult.error)throw Error("Website package saved, but private costing failed: "+costResult.error.message);clear();await load();$("status").textContent="Promotional card saved successfully.";}catch(err){$("status").textContent="Save failed: "+err.message;}finally{$("saveBtn").disabled=false;photoControls();}};
$("cardList").onclick=async e=>{if(photoBusy||$("saveBtn").disabled)return;const b=e.target.closest("button");if(!b)return;const c=cards.find(x=>x.id===(b.dataset.edit||b.dataset.toggle||b.dataset.delete));if(!c)return;if(b.dataset.edit){edit(c.id);return;}if(b.dataset.toggle){const{error}=await db.from(promoTable()).update({is_active:!c.is_active,updated_at:new Date().toISOString()}).eq("id",c.id);if(error)alert(error.message);else await load();return;}if(b.dataset.delete&&confirm("Permanently delete the promotional card '"+c.title_line1+" "+c.title_line2+"'?")){const{error}=await db.from(promoTable()).delete().eq("id",c.id);if(error)alert(error.message);else{clear();await load();}}};
$("itineraryDayList").onclick=e=>{const button=e.target.closest(".itinerary-day-remove");if(!button)return;const row=button.closest(".itinerary-day-row");const index=Number(row.dataset.dayIndex);itineraryDays=collectItineraryDays(true).filter((day,i)=>i!==index);renderItineraryDays();};
$("addItineraryDayBtn").onclick=()=>{itineraryDays=collectItineraryDays(true);itineraryDays.push({day_number:itineraryDays.length+1,heading:"",overnight_stay:"",description:""});renderItineraryDays();const rows=$("itineraryDayList").querySelectorAll(".itinerary-day-row");rows[rows.length-1]?.querySelector(".itinerary-day-heading").focus();};
sectionSelect.addEventListener("change",async()=>{sectionSelect.disabled=true;$("cardList").innerHTML='<p class="muted">Loading…</p>';cards=[];clear();try{await load();clear();}catch(e){$("status").textContent="Load failed: "+e.message;}finally{sectionSelect.disabled=false;}});
$("newBtn").onclick=()=>{if(photoBusy||$("saveBtn").disabled)return;clear();$("editor").scrollIntoView({behavior:"smooth"});};$("clearBtn").onclick=()=>{if(!photoBusy&&!$("saveBtn").disabled)clear();};
for(const el of $("form").querySelectorAll("[hidden] input"))el.required=false;
(async()=>{const{data}=await db.auth.getSession();if(data.session?.user?.id===ADMIN){$("login").hidden=true;$("app").hidden=false;try{await load();}catch(e){$("status").textContent="Load failed: "+e.message;}}})();