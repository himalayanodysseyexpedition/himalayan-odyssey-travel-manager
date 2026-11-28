import fs from 'node:fs';
import { chromium } from 'playwright';
import postcss from 'postcss';
import { gzipSync } from 'node:zlib';

const original='homepage-mobile-render-20261129.css';
const output='homepage-mobile-critical-20261129.css';
const source=fs.readFileSync(original,'utf8');
const root=postcss.parse(source);
const rules=[];
root.walkRules(rule=>{
  if(rule.parent?.type==='atrule' && /keyframes$/i.test(rule.parent.name))return;
  rules.push(rule);
});
const selectors=[...new Set(rules.flatMap(r=>r.selectors))];
const browser=await chromium.launch({headless:true});
const selected=new Set();
const widths=[360,390,430,760];
const geometrySelectors=['body > header','#home','#home > img.hero-ken-burns-photo','#home .hero-content','#heroPromoCarousel','#heroPromoTrack','#heroPromoTrack .hero-promo-slide:first-child','#heroPromoTrack .hero-promo-slide:first-child h2','.journey-strip'];
async function openPage(width, criticalOnly=false, js=false){
  const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,javaScriptEnabled:js});
  await page.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.hostname!=='127.0.0.1')return route.abort();
    if(criticalOnly&&u.pathname==='/'+original)return route.fulfill({status:200,contentType:'text/css',body:fs.readFileSync(output,'utf8')});
    return route.continue();
  });
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'load',timeout:30000});
  if(js)await page.waitForTimeout(400);
  return page;
}
async function geometry(page){
  return page.evaluate(selectors=>Object.fromEntries(selectors.map(s=>{
    const el=document.querySelector(s);
    if(!el)return [s,null];
    const r=el.getBoundingClientRect(),c=getComputedStyle(el);
    return [s,{x:r.x,y:r.y,width:r.width,height:r.height,display:c.display,visibility:c.visibility}];
  })),geometrySelectors);
}
try {
 for(const width of widths){
  for(const js of [false,true]){
   const page=await openPage(width,false,js);
   const matches=await page.evaluate(selectors=>{
    const initial='body > header,#home,.journey-strip,.mobile-app-dock,.hoe-mobile-dock-host,#hoe-mobile-dock-host';
    const keep=[];
    for(const s of selectors){
     // Retain pseudo-element styles for matching parent nodes and interactive states.
     const query=s.replace(/::[a-zA-Z-]+(?:\([^)]*\))?/g,'').replace(/:(before|after|first-letter|first-line)\b/g,'').replace(/:(hover|focus-visible|focus-within|focus|active|visited|target)\b/g,'');
     try{
      const elements=document.querySelectorAll(query);
      if([...elements].some(e=>e===document.documentElement||e===document.body||e.closest(initial)||e.matches(initial)||(e.getBoundingClientRect().top<innerHeight&&e.getBoundingClientRect().bottom>0&&getComputedStyle(e).display!=='none')))keep.push(s);
     }catch{keep.push(s);}
    }
    return keep;
   },selectors);
   matches.forEach(s=>selected.add(s));
   await page.close();
  }
 }
 for(const r of rules){
  // Preserve complete selector lists and original declaration order.
  if(!r.selectors.some(s=>selected.has(s)))r.remove();
 }
 function clean(parent){
  for(const n of [...(parent.nodes||[])])if(n.type==='atrule'&&n.nodes){clean(n);if(!n.nodes.some(c=>c.type!=='comment'))n.remove();}
 }
 clean(root);
 root.walkComments(c=>c.remove());
 const critical=root.toString();
 fs.writeFileSync(output,critical);
 console.log(JSON.stringify({originalBytes:Buffer.byteLength(source),criticalBytes:Buffer.byteLength(critical),originalGzip:gzipSync(source).length,criticalGzip:gzipSync(critical).length,matchedSelectors:selected.size,totalSelectors:selectors.length}));
 if(gzipSync(critical).length>=gzipSync(source).length*0.8)throw Error('Critical extraction did not reduce compressed CSS by at least 20%');
 for(const width of widths){
  const full=await openPage(width,false,false);
  const minimal=await openPage(width,true,false);
  const a=await geometry(full),b=await geometry(minimal);
  console.log(JSON.stringify({width,full:a,critical:b}));
  await full.screenshot({path:'critical-verification/full-'+width+'.png'});
  await minimal.screenshot({path:'critical-verification/critical-'+width+'.png'});
  for(const s of geometrySelectors){
   if(!a[s]||!b[s]){if(a[s]!==b[s])throw Error('Missing geometry '+s);continue;}
   for(const k of ['x','y','width','height'])if(Math.abs(a[s][k]-b[s][k])>3)throw Error('Geometry mismatch '+width+' '+s+' '+k);
   for(const k of ['display','visibility'])if(a[s][k]!==b[s][k])throw Error('Visibility mismatch '+width+' '+s);
  }
  await full.close();await minimal.close();
 }
}finally{await browser.close();}
