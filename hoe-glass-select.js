/* Shared glassmorphism select: preserve original native controls, form data and validation. */
(()=>{
"use strict";
if(window.HOEGlassSelectLoaded)return;
window.HOEGlassSelectLoaded=true;
const controls=new Map();
let opened=null,frame=0,invalidFocus=false;
const css=`
:host{display:inline-block;vertical-align:middle;min-width:0;max-width:100%;font:inherit;color:#14283e;-webkit-text-fill-color:#14283e;letter-spacing:normal;text-transform:none}
:host([hidden]){display:none!important}
*,*::before,*::after{box-sizing:border-box}
.trigger{width:100%;min-width:0;min-height:var(--hoe-select-control-height,44px);height:var(--hoe-select-control-height,auto);padding:9px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #b9b6ad;border-radius:12px;background:linear-gradient(135deg,#ffffffbe,#f3ead97a);box-shadow:inset 0 1px 0 #fff,0 3px 10px #14283e0c;backdrop-filter:var(--hoe-select-trigger-filter,blur(16px));-webkit-backdrop-filter:var(--hoe-select-trigger-filter,blur(16px));color:#14283e;-webkit-text-fill-color:#14283e;font:inherit;font-size:16px;font-weight:650;cursor:pointer;text-align:left;line-height:1.3}
.trigger .value{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.trigger svg{width:18px;height:18px;flex:none;transition:transform .18s ease;stroke:#14283e;fill:none}
.trigger[aria-expanded=true] svg{transform:rotate(180deg)}
.trigger:disabled{opacity:.55;cursor:not-allowed}
.trigger:focus-visible,.option:focus-visible{outline:2px solid #14283e;outline-offset:-3px}
.trigger[aria-invalid=true]{border-color:#a43b30}
.error{display:block;font:inherit;font-size:.75rem;color:#a43b30;-webkit-text-fill-color:#a43b30;margin-top:4px}.error[hidden]{display:none}
.menu{position:fixed;inset:auto;margin:0;padding:6px;min-width:0;overflow:auto;overscroll-behavior:contain;border:1px solid #ffffffb3;border-radius:18px;background:linear-gradient(145deg,#fffdf3b8,#e9eff0a8 65%,#f4e3cdbb);box-shadow:0 16px 42px #14283e40,inset 0 1px 0 #fff,inset 0 -1px 0 #fff8;backdrop-filter:blur(24px) saturate(155%);-webkit-backdrop-filter:blur(24px) saturate(155%);color:#14283e;-webkit-text-fill-color:#14283e;scrollbar-width:thin;max-width:calc(100vw - 16px)}
.menu[hidden]{display:none!important}
.option{width:100%;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;margin:0;border:1px solid transparent;border-radius:11px;background:transparent;color:#14283e;-webkit-text-fill-color:#14283e;font:inherit;font-size:15px;font-weight:600;text-align:left;cursor:pointer;line-height:1.3;overflow-wrap:anywhere}
.option[aria-disabled=true]{opacity:.45;cursor:not-allowed}.option:not([aria-disabled=true]):hover{background:#ffffffa8}
.option[aria-selected=true]{background:#f28b4545;border-color:#f28b4580;font-weight:750}
.mark{font-size:16px;font-weight:800;color:#994719;visibility:hidden;flex:none}.option[aria-selected=true] .mark{visibility:visible}
.group-section{--category-accent:#52677c;--category-tint:#e5ebf0;--category-ink:#263d54;margin:8px 2px;padding:4px;border:1px solid #14283e26;border-left:3px solid var(--category-accent);border-radius:12px;background:#ffffff65}
.group-section[data-category="featured"]{--category-accent:#b6531d;--category-tint:#f8e1ca;--category-ink:#79380e}
.group-section[data-category="fixed"]{--category-accent:#32618b;--category-tint:#dceaf6;--category-ink:#214b70}
.group-section[data-category="kinnaur"]{--category-accent:#38806e;--category-tint:#dcefe7;--category-ink:#245a4c}
.group-section[data-category="spiti"]{--category-accent:#477b9a;--category-tint:#dceef5;--category-ink:#26506a}
.group-section[data-category="manali"]{--category-accent:#697f46;--category-tint:#e8efd9;--category-ink:#405723}
.group-section[data-category="shimla"]{--category-accent:#8d658e;--category-tint:#eee4f0;--category-ink:#634564}
.group-section[data-category="narkanda"]{--category-accent:#9a7438;--category-tint:#f3e8cf;--category-ink:#6b4e20}
.group-section[data-category="regular"]{--category-accent:#52677c;--category-tint:#e3ebf3;--category-ink:#30485d}
.group-section[data-category="itinerary"]{--category-accent:#7265a1;--category-tint:#eae4f5;--category-ink:#514478}
.group-section[data-category="personal"]{--category-accent:#9d6a39;--category-tint:#f5e8d7;--category-ink:#71451e}
.group{display:flex;align-items:center;gap:7px;padding:8px 10px;margin:0 0 4px;border-radius:8px;background:var(--category-tint);color:var(--category-ink);-webkit-text-fill-color:var(--category-ink);font-size:.75rem;line-height:1.35;font-weight:800;letter-spacing:.035em}
.group::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--category-accent);flex:none}
.group-section .option{padding:10px 9px;min-height:44px;border-radius:8px;font-weight:600}
.group-section .option+.option{border-top-color:#14283e14}
.group-section .option[aria-selected=true]{background:#f28b4545;border:1px solid #f28b4580;font-weight:750}
.menu:has(.group-section) .option>span:first-child{min-width:0;white-space:normal;overflow-wrap:anywhere}
@media(forced-colors:active){.group-section,.group{border:1px solid ButtonText}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.menu{background:#f8f4e9}}
@media(prefers-reduced-motion:reduce){.trigger svg{transition:none}}
@media(forced-colors:active){.trigger,.option{border:1px solid ButtonText}.option[aria-selected=true]{outline:2px solid Highlight}}
`;
const nativeCss=`
@layer hoeGlassNative {
select[data-hoe-glass-native]{position:absolute!important;width:1px!important;height:1px!important;min-width:0!important;min-height:0!important;max-width:1px!important;max-height:1px!important;padding:0!important;margin:0!important;border:0!important;clip-path:inset(50%)!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;flex:none!important}
select:not([data-hoe-glass-native]){border-radius:12px!important;background-color:#fcf7ee!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
}
`;
const style=document.createElement("style");style.id="hoe-glass-select-native";style.textContent=nativeCss;document.head.append(style);
if(!Element.prototype.attachShadow)return;
const hasPopover=typeof HTMLElement.prototype.showPopover==="function";
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const eligible=s=>s instanceof HTMLSelectElement&&!s.multiple&&s.size<=1&&!s.hasAttribute("data-hoe-native-select");
function accessibleName(s){
 const direct=s.getAttribute("aria-label");if(direct)return direct;
 const ids=(s.getAttribute("aria-labelledby")||"").trim().split(/\s+/).filter(Boolean);
 if(ids.length){const text=ids.map(id=>document.getElementById(id)?.textContent.trim()||"").join(" ").trim();if(text)return text}
 for(const label of s.labels||[]){const copy=label.cloneNode(true);copy.querySelectorAll("select,hoe-glass-select,input,button").forEach(n=>n.remove());const text=copy.textContent.replace(/\s+/g," ").trim();if(text)return text}
 return (s.name||s.id||"Select option").replace(/[_-]/g," ");
}
function categoryTheme(label){
 const name=String(label||"").toLowerCase();
 if(name.includes("featured"))return "featured";
 if(name.includes("fixed"))return "fixed";
 if(name.includes("kinnaur"))return "kinnaur";
 if(name.includes("spiti"))return "spiti";
 if(name.includes("manali"))return "manali";
 if(name.includes("shimla"))return "shimla";
 if(name.includes("narkanda"))return "narkanda";
 if(name.includes("regular"))return "regular";
 if(name.includes("itinerar"))return "itinerary";
 if(name.includes("personal"))return "personal";
 return "other";
}
function closeOpened(restore=false){if(opened)opened.close(restore)}
function schedulePosition(){if(!opened||frame)return;frame=requestAnimationFrame(()=>{frame=0;opened?.position()})}
function readLayout(s){
 const name=accessibleName(s),computed=getComputedStyle(s),parent=s.parentElement,originalStyle=s.getAttribute("style")||"";
 let fill=parent?.matches("label")||computed.display==="block"||/width\s*:\s*100%/.test(originalStyle);
 if(!fill&&parent)fill=computed.width===getComputedStyle(parent).width;
 return {name,width:s.style.width||(fill?"100%":"auto"),flex:computed.flex,alignSelf:computed.alignSelf,gridArea:computed.gridArea,margin:computed.margin,hidden:s.hidden||computed.display==="none"||computed.visibility==="hidden"};
}
function readHidden(s){const nativeStyle=getComputedStyle(s);return s.hidden||nativeStyle.display==="none"||nativeStyle.visibility==="hidden"}
function enhance(s,layout=readLayout(s)){
 if(controls.has(s)||!eligible(s)||!s.isConnected)return;
 const {name}=layout;
 const host=make("hoe-glass-select"),root=host.attachShadow({mode:"open"});
 root.innerHTML='<style>'+css+'</style><button class="trigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="menu"><span class="value"></span><svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button><div id="menu" class="menu" role="listbox" popover="manual" hidden></div><span class="error" id="error" aria-live="polite" hidden></span>';
 const trigger=root.querySelector(".trigger"),menu=root.querySelector(".menu"),value=root.querySelector(".value"),error=root.querySelector(".error");
 menu.setAttribute("aria-label",name);
 const originalTab=s.getAttribute("tabindex"),originalAria=s.getAttribute("aria-hidden");
 host.style.width=layout.width;
 host.style.flex=layout.flex;host.style.alignSelf=layout.alignSelf;host.style.gridArea=layout.gridArea;host.style.margin=layout.margin;
 let options=[],active=-1,open=false,lastText=null,lastDisabled=null,optionSignature="",portal=null,usingPopover=false;
 if(!hasPopover)menu.removeAttribute("popover");
 const disabled=o=>o.disabled||o.parentElement?.matches("optgroup:disabled");
 function sync(valueOnly=false,measuredHidden){
  if(!s.isConnected)return;
  if(!eligible(s)){destroy();return}
  if(host.previousElementSibling!==s)s.after(host);
  const text=s.options[s.selectedIndex]?.label||"Select option",off=s.matches(":disabled");
  const hidden=valueOnly===true?host.hidden:(measuredHidden===undefined?readHidden(s):measuredHidden);
  if(host.hidden!==hidden)host.hidden=hidden;
  if(text!==lastText){value.textContent=text;trigger.setAttribute("aria-label",name+": "+text);lastText=text}
  if(off!==lastDisabled){trigger.disabled=off;lastDisabled=off}
  if((off||hidden)&&open)close();
  if(s.validity.valid&&trigger.hasAttribute("aria-invalid")){trigger.removeAttribute("aria-invalid");trigger.removeAttribute("aria-describedby");error.hidden=true}
  if(open){
   const signature=Array.from(s.options,o=>[o.index,o.label,o.hidden,disabled(o),o.parentElement?.label||""]).map(x=>JSON.stringify(x)).join("|");
   if(signature!==optionSignature)build();
   options.forEach(o=>{const selected=String(o.index===s.selectedIndex);if(o.node.getAttribute("aria-selected")!==selected)o.node.setAttribute("aria-selected",selected)});
  }
 }
 function build(){
  menu.replaceChildren();options=[];let group=null,section=null;const sig=[];
  for(const item of s.options){
   sig.push(JSON.stringify([item.index,item.label,item.hidden,disabled(item),item.parentElement?.label||""]));
   if(item.hidden||item.parentElement?.hidden)continue;
   const g=item.parentElement?.matches("optgroup")?item.parentElement:null;
   if(g!==group){
    section=null;
    if(g){
     section=make("div","group-section");section.dataset.category=categoryTheme(g.label);section.setAttribute("role","group");section.setAttribute("aria-label",g.label);
     const heading=make("div","group",g.label);heading.setAttribute("aria-hidden","true");section.append(heading);menu.append(section);
    }
    group=g;
   }
   const node=make("div","option");node.id="option-"+item.index;node.setAttribute("role","option");node.tabIndex=-1;node.setAttribute("aria-selected",String(item.index===s.selectedIndex));node.setAttribute("aria-disabled",String(!!disabled(item)));
   const mark=make("span","mark","✓");mark.setAttribute("aria-hidden","true");node.append(make("span","",item.label),mark);
   const index=item.index;node.addEventListener("click",e=>{e.preventDefault();choose(index)});(section||menu).append(node);options.push({node,index,disabled:!!disabled(item)});
  }
  optionSignature=sig.join("|");
 }
 function position(){
  const r=trigger.getBoundingClientRect(),v=window.visualViewport,h=v?.height||innerHeight,w=v?.width||innerWidth,ox=v?.offsetLeft||0,oy=v?.offsetTop||0;
  const below=oy+h-r.bottom-12,above=r.top-oy-12,up=below<180&&above>below;
  const width=Math.min(Math.max(r.width,160),w-16);
  menu.style.width=width+"px";menu.style.left=Math.max(ox+8,Math.min(r.left,ox+w-width-8))+"px";menu.style.maxHeight=Math.max(44,Math.min(360,up?above:below))+"px";
  menu.style.top=up?"auto":r.bottom+6+"px";menu.style.bottom=up?innerHeight-r.top+6+"px":"auto";
 }
 function focusAt(i,direction=1){
  if(!options.length)return;
  for(let n=0;n<options.length;n++){const j=(i+n*direction+options.length*2)%options.length;if(options[j].disabled)continue;active=j;const o=options[j].node;o.focus({preventScroll:true});const r=o.getBoundingClientRect(),m=menu.getBoundingClientRect();if(r.top<m.top)menu.scrollTop-=m.top-r.top;else if(r.bottom>m.bottom)menu.scrollTop+=r.bottom-m.bottom;return}
 }
 function show(){
  sync();if(open||trigger.disabled||!s.options.length)return;
  closeOpened();build();if(!options.length)return;
  menu.hidden=false;position();
  usingPopover=false;
  if(hasPopover){try{menu.showPopover();usingPopover=true}catch(_){menu.removeAttribute("popover")}}
  if(!usingPopover){
   menu.removeAttribute("popover");portal=make("hoe-glass-popup");portal.style.cssText="position:fixed;inset:0;z-index:2147483000;pointer-events:none";
   const overlay=portal.attachShadow({mode:"open"});const sheet=make("style");sheet.textContent=css+"\n:host{position:fixed;inset:0;pointer-events:none;z-index:2147483000}.menu{pointer-events:auto;z-index:2147483000}";
   overlay.append(sheet,menu);const parentDialog=s.closest("dialog[open]");(parentDialog||document.body).append(portal);
  }
  open=true;opened=state;trigger.setAttribute("aria-expanded","true");position();const selected=options.findIndex(o=>o.index===s.selectedIndex&&!o.disabled);focusAt(selected<0?0:selected);
 }
 function close(restore=false){
  if(!open)return;open=false;if(opened===state)opened=null;
  if(usingPopover){try{menu.hidePopover()}catch(_){}}menu.hidden=true;if(portal){root.append(menu);portal.remove();portal=null}usingPopover=false;trigger.setAttribute("aria-expanded","false");if(restore&&host.isConnected&&!trigger.disabled)trigger.focus({preventScroll:true});
 }
 function choose(index){
  const item=s.options[index];if(!item||disabled(item)||item.hidden||s.matches(":disabled"))return;
  if(s.selectedIndex!==index){s.selectedIndex=index;s.dispatchEvent(new Event("input",{bubbles:true}));s.dispatchEvent(new Event("change",{bubbles:true}))}sync();close(true);
 }
 function onFocus(){if(!trigger.disabled&&!host.hidden)trigger.focus({preventScroll:true})}
 function onInvalid(e){
  if(host.hidden||trigger.disabled)return;e.preventDefault();trigger.setAttribute("aria-invalid","true");trigger.setAttribute("aria-describedby","error");error.textContent=s.validationMessage||"Select an option.";error.hidden=false;
  if(!invalidFocus){invalidFocus=true;trigger.focus();queueMicrotask(()=>{invalidFocus=false})}
 }
 function destroy(){
  close();controls.delete(s);host.remove();s.removeAttribute("data-hoe-glass-native");
  if(originalTab===null)s.removeAttribute("tabindex");else s.setAttribute("tabindex",originalTab);
  if(originalAria===null)s.removeAttribute("aria-hidden");else s.setAttribute("aria-hidden",originalAria);
  s.removeEventListener("focus",onFocus);s.removeEventListener("invalid",onInvalid);s.removeEventListener("input",sync);s.removeEventListener("change",sync);
 }
 const state={host,sync,close,position,destroy,contains:path=>path.includes(host)||(portal&&path.includes(portal))};
 trigger.addEventListener("click",e=>{e.preventDefault();open?close(true):show()});
 trigger.addEventListener("keydown",e=>{if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();show()}else if(e.key==="Escape"&&open){e.preventDefault();e.stopPropagation();close(true)}});
 menu.addEventListener("keydown",e=>{
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const dir=e.key==="ArrowDown"?1:-1;focusAt(active+dir,dir)}
  else if(e.key==="Home"||e.key==="End"){e.preventDefault();focusAt(e.key==="Home"?0:options.length-1,e.key==="Home"?1:-1)}
  else if(e.key==="Enter"||e.key===" "){e.preventDefault();if(active>=0)choose(options[active].index)}
  else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close(true)}
  else if(e.key==="Tab"){close(true)}
  else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const i=options.findIndex(o=>!o.disabled&&o.node.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));if(i>=0){e.preventDefault();focusAt(i)}}
 });
 menu.addEventListener("toggle",e=>{if(e.newState==="closed"&&open)close()});
 s.addEventListener("focus",onFocus);s.addEventListener("invalid",onInvalid);s.addEventListener("input",sync);s.addEventListener("change",sync);
 s.after(host);controls.set(s,state);s.setAttribute("data-hoe-glass-native","");s.tabIndex=-1;s.setAttribute("aria-hidden","true");sync(false,layout.hidden);
}
function enhanceBatch(items){
 const candidates=[...new Set(items)].filter(s=>!controls.has(s)&&eligible(s)&&s.isConnected);
 const prepared=candidates.map(s=>[s,readLayout(s)]);
 prepared.forEach(([s,layout])=>enhance(s,layout));
}
function scan(n){
 const items=[];if(n instanceof HTMLSelectElement)items.push(n);
 if(n instanceof Element||n instanceof Document)items.push(...n.querySelectorAll("select"));
 enhanceBatch(items);
}
function update(valueOnly=false){
 const modal=valueOnly===true?document.querySelector("#hoeWhatsAppLeadDialog[open]"):null,dead=[],live=[];
 for(const [s,state] of controls){if(!s.isConnected)dead.push(state);else if(!modal||modal.contains(s))live.push([s,state])}
 const prepared=valueOnly===true?live:live.map(([s,state])=>[s,state,readHidden(s)]);
 dead.forEach(state=>state.destroy());
 prepared.forEach(([,state,hidden])=>state.sync(valueOnly,hidden));
}
let pending=false;function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;update()})}
function start(){
 scan(document);
 document.documentElement.dataset.hoeGlassSelect="v2";
 const observer=new MutationObserver(records=>{
  let relevant=false;const added=new Set();
  for(const r of records){
   if(r.type==="childList"){
    if(r.target instanceof HTMLSelectElement||r.target.parentElement?.closest("select"))relevant=true;
    for(const n of r.addedNodes)if(n instanceof Element){if(n.matches("select"))added.add(n);n.querySelectorAll("select").forEach(s=>added.add(s));if(added.size)relevant=true}
    for(const n of r.removedNodes)if(n instanceof Element&&(n.matches("select")||n.querySelector("select"))){relevant=true;break}
   }else if(r.target instanceof HTMLSelectElement||r.target instanceof HTMLOptionElement||r.target instanceof HTMLOptGroupElement||r.target instanceof HTMLFieldSetElement){if(r.target instanceof HTMLSelectElement)added.add(r.target);relevant=true}
  }
  if(added.size)enhanceBatch(added);
  if(relevant)schedule();
 });
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["disabled","selected","label","value","hidden","style","class","multiple","size","required"]});
 document.addEventListener("pointerdown",e=>{if(opened&&!opened.contains(e.composedPath()))closeOpened()},{capture:true,passive:true});
 document.addEventListener("focusin",e=>{if(opened&&!opened.contains(e.composedPath()))closeOpened()});
 document.addEventListener("reset",()=>setTimeout(update,0),true);
 document.addEventListener("close",()=>{closeOpened();schedule()},true);
 window.addEventListener("scroll",schedulePosition,{capture:true,passive:true});window.addEventListener("resize",schedulePosition);
 window.visualViewport?.addEventListener("resize",schedulePosition);window.visualViewport?.addEventListener("scroll",schedulePosition);
 // Native value assignments do not emit change. Keep the mirror current without patching native setters.
 setInterval(()=>{if(!document.hidden&&controls.size)update(true)},750);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
