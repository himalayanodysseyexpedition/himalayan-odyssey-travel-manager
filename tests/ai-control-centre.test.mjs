import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../admin-ai-control-centre.js',import.meta.url),'utf8');
const base='https://himalayanexpedition.co.in/';
class Node {
 constructor(){this.children=[];this.handlers={};this.hidden=false;this.disabled=false;this.textContent='';this.value='';}
 append(...children){this.children.push(...children);}
 prepend(child){this.children.unshift(child);}
 replaceChildren(){this.children=[];}
 addEventListener(type,callback){this.handlers[type]=callback;}
 focus(){}
 select(){}
}
function harness(initialOwner = 'owner-a'){
 const nodes=new Map();const el=id=>{if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id);};
 let clock=Date.now(),visibility=()=>{};class ClockDate extends Date{static now(){return clock;}}
 let auth,observe,invoke=async()=>({data:{scope:'authenticated owner rows only',from:'2026-11-22T00:00:00Z',to:'2026-11-29T00:00:00Z',counts:{leads:0,bookings:2,transactions:null}}}),calls=0,fetches=0,failed=false,historyReads=0,historyResult={data:[]};
 const context={document:{getElementById:el,createElement:()=>new Node(),querySelector:()=>null,addEventListener:(type,fn)=>{if(type==='visibilitychange')visibility=fn;}},db:{from:()=>{const q={select:()=>q,eq:()=>q,order:()=>q,limit:()=>{historyReads++;return Promise.resolve(historyResult);}};return q;},auth:{onAuthStateChange:fn=>{auth=fn;}},functions:{invoke:(...args)=>{calls++;return invoke(...args);}}},MutationObserver:class{constructor(fn){observe=fn;}observe(){}},Date:ClockDate,AbortController,URL,location:{href:base+'admin.html',origin:new URL(base).origin},setTimeout,clearTimeout,navigator:{clipboard:{writeText:async()=>{}}},fetch:async path=>{fetches++;return {ok:!failed,status:failed?503:200,url:new URL(path,base).href,headers:{get:()=>path==='/'?'text/html':'text/plain'},text:async()=>path==='/robots.txt'?'Sitemap: '+base+'sitemap.xml':'fixture'};},DOMParser:class{parseFromString(body,type){return type==='text/html'?{title:'Travel',querySelector:sel=>sel.includes('canonical')?{getAttribute:()=>base}:{content:'Travel description'},querySelectorAll:sel=>sel==='h1'?[{}]:[]}:{querySelector:()=>null,documentElement:{localName:'urlset',namespaceURI:'http://www.sitemaps.org/schemas/sitemap/0.9'},getElementsByTagNameNS:()=>[{}]};}}};
 vm.runInNewContext(source,context);
 if(initialOwner) auth('INITIAL_SESSION',{user:{id:initialOwner}});
 return {el,auth,observe,now:()=>clock,advance:ms=>{clock+=ms;},visibility:()=>visibility(),historyReads:()=>historyReads,setHistory:r=>{historyResult=r;},setInvoke:fn=>{invoke=fn;},calls:()=>calls,fetches:()=>fetches,fail:()=>{failed=true;}};
}
test('12 capabilities and hidden dashboard does not call API',async()=>{const h=harness();assert.equal(h.el('aiModuleGrid').children.length,12);h.el('app').hidden=true;await h.el('aiPrivateSummary').handlers.click();await h.el('aiRunHealth').handlers.click();assert.equal(h.calls(),0);assert.equal(h.fetches(),0);});
test('summary distinguishes zero, real counts, missing values',async()=>{const h=harness();await h.el('aiPrivateSummary').handlers.click();assert.deepEqual(h.el('aiSummaryResults').children.map(x=>x.textContent),['Lead records: 0','Booking records: 2','Transaction records: Unavailable']);});
test('wrong summary scope is rejected',async()=>{const h=harness();h.setInvoke(async()=>({data:{scope:'all rows',counts:{leads:5}}}));await h.el('aiPrivateSummary').handlers.click();assert.equal(h.el('aiSummaryResults').children.length,0);assert.match(h.el('aiSummaryStatus').textContent,/unavailable/i);});
test('logout or account switch suppresses pending private data',async()=>{const h=harness();let resolve;h.setInvoke(()=>new Promise(r=>{resolve=r;}));const pending=h.el('aiPrivateSummary').handlers.click();h.auth('SIGNED_IN',{user:{id:'owner-b'}});resolve({data:{scope:'authenticated owner rows only',from:'2026-11-22T00:00:00Z',to:'2026-11-29T00:00:00Z',counts:{leads:99}}});await pending;assert.equal(h.el('aiSummaryResults').children.length,0);assert.equal(h.el('aiPrivateSummary').disabled,false);h.auth('SIGNED_OUT',null);assert.equal(h.el('aiSummaryStatus').textContent,'');});
test('public checks detect healthy and unavailable responses',async()=>{const h=harness();await h.el('aiRunHealth').handlers.click();assert.equal(h.fetches(),3);assert.ok(h.el('aiHealthResults').children.some(x=>x.textContent.includes('All executed basic checks passed')));h.fail();await h.el('aiRunHealth').handlers.click();assert.ok(h.el('aiHealthResults').children.some(x=>x.textContent.includes('3 item(s) need review')));assert.equal(h.el('aiHealthHistory').children.length,2);});

test('summary waits for an identified session and stays closed after sign-out',async()=>{
 const h=harness(null);
 const request=()=>h.el('aiPrivateSummary').handlers.click();
 await request();
 assert.equal(h.calls(),0);
 h.auth('SIGNED_IN',{user:{id:'owner-a'}});
 await request();
 assert.equal(h.calls(),1);
 h.auth('SIGNED_OUT',null);
 await request();
 assert.equal(h.calls(),1);
 assert.equal(h.el('aiSummaryResults').children.length,0);
});

test('priority audit requires owner session, bounds requests and prepares non-executing repair handoff',async()=>{
 const h=harness(null);
 await h.el('aiPriorityAudit').handlers.click();
 assert.equal(h.fetches(),0);
 h.auth('SIGNED_IN',{user:{id:'owner-a'}});
 await h.el('aiPriorityAudit').handlers.click();
 assert.equal(h.fetches(),6);
 assert.equal(h.el('aiPriorityResults').children.length,6);
 assert.match(h.el('aiPriorityStatus').textContent,/6 unverified/);
 assert.equal(h.el('aiPrepareRepair').disabled,false);
 h.el('aiPrepareRepair').handlers.click();
 assert.match(h.el('aiCommand').value,/independently recheck/);
 assert.equal(h.fetches(),6);
 h.auth('SIGNED_OUT',null);
 assert.equal(h.el('aiPriorityResults').children.length,0);
 assert.equal(h.el('aiPrepareRepair').disabled,true);
 assert.doesNotMatch(h.el('aiCommand').value,/Priority page audit findings/);
});

test('execution history is owner-gated, rejects invalid records and clears on sign-out',async()=>{
 const h=harness(null);
 const load=()=>h.el('aiRunHistoryRefresh').handlers.click();
 await load();assert.equal(h.historyReads(),0);
 h.auth('SIGNED_IN',{user:{id:'owner-a'}});
 const now=new Date(),started=new Date(now.getTime()-120000),ended=new Date(now.getTime()-60000);
 const row={version:1,source:'ChatGPT scheduled task metadata',agent:'daily',runId:'60bd8f85-4c94-832a-b246-3eb9ea7bf050',status:'completed',startedAt:started.toISOString(),completedAt:ended.toISOString(),observedAt:now.toISOString()};
 h.setHistory({data:[{report:JSON.stringify(row)},{report:JSON.stringify(row)},{report:'{}'}]});
 await load();assert.equal(h.historyReads(),1);
 assert.equal(h.el('aiRunHistoryResults').children.length,1);
 assert.match(h.el('aiRunHistoryResults').children[0].textContent,/scheduler: completed/);
 assert.match(h.el('aiRunHistoryStatus').textContent,/1 invalid record/);
 h.auth('SIGNED_OUT',null);assert.equal(h.el('aiRunHistoryResults').children.length,0);
 await load();assert.equal(h.historyReads(),1);
});

test('expired and anonymous session cannot expose or request private data',async()=>{
 const h=harness(null);
 h.auth('INITIAL_SESSION',{user:{id:'owner-a'},expires_at:(h.now()-1000)/1000});
 await h.el('aiPrivateSummary').handlers.click();
 await h.el('aiRunHealth').handlers.click();
 assert.equal(h.calls(),0);assert.equal(h.fetches(),0);
 h.auth('SIGNED_IN',{user:{id:'anonymous',is_anonymous:true}});
 await h.el('aiPrivateSummary').handlers.click();
 assert.equal(h.calls(),0);
});
test('known expiry clears rendered results and blocks outstanding response',async(t)=>{
 const h=harness(null);t.after(()=>h.auth('SIGNED_OUT',null));
 h.auth('SIGNED_IN',{user:{id:'owner-a'},expires_at:(h.now()+60000)/1000});
 await h.el('aiPrivateSummary').handlers.click();
 assert.equal(h.el('aiSummaryResults').children.length,3);
 let resolve;h.setInvoke(()=>new Promise(r=>{resolve=r;}));
 const pending=h.el('aiPrivateSummary').handlers.click();
 h.advance(61000);h.visibility();
 resolve({data:{scope:'authenticated owner rows only',from:'2026-11-22T00:00:00Z',to:'2026-11-29T00:00:00Z',counts:{leads:99}}});
 await pending;
 assert.equal(h.el('aiSummaryResults').children.length,0);
 assert.equal(h.el('aiSummaryStatus').textContent,'');
 await h.el('aiPrivateSummary').handlers.click();assert.equal(h.calls(),2);
});
test('token refresh extends the known expiry and recovers after expiry',async(t)=>{
 const h=harness(null);t.after(()=>h.auth('SIGNED_OUT',null));
 h.auth('SIGNED_IN',{user:{id:'owner-a'},expires_at:(h.now()+60000)/1000});
 h.advance(30000);
 h.auth('TOKEN_REFRESHED',{user:{id:'owner-a'},expires_at:(h.now()+60000)/1000});
 h.advance(35000);h.visibility();
 await h.el('aiPrivateSummary').handlers.click();assert.equal(h.calls(),1);
 h.advance(26000);h.visibility();
 assert.equal(h.el('aiSummaryResults').children.length,0);
 await h.el('aiPrivateSummary').handlers.click();assert.equal(h.calls(),1);
 h.auth('TOKEN_REFRESHED',{user:{id:'owner-a'},expires_at:(h.now()+60000)/1000});
 await h.el('aiPrivateSummary').handlers.click();assert.equal(h.calls(),2);
});
