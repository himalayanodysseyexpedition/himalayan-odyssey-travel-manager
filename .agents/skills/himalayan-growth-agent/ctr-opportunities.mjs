// Read-only helpers for page-level GSC title experiments. No credentials, network, or mutations.
// Feed final page-level rows with numeric clicks/impressions/position; never publish private exports.
function analyzeRows(rows, minImpressions=30) {
  if (!Array.isArray(rows)) throw Error("Expected page-level Search Console rows");
  if (!Number.isSafeInteger(minImpressions)||minImpressions<1) throw Error("Invalid impression floor");
  const seen=new Set();
  return rows.map(row=>{
    const page=String(row.page??"");
    if(!/^https:\/\/himalayanexpedition\.co\.in\/[^?#\s]*$/.test(page)) return null;
    if(seen.has(page)) throw Error("Duplicate page; use page-only aggregated data, not query rows: "+page);
    seen.add(page);
    const {clicks,impressions,position}=row;
    if(!Number.isSafeInteger(clicks)||!Number.isSafeInteger(impressions)||clicks<0||impressions<clicks||!(position===null||Number.isFinite(position)&&position>=1))throw Error("Invalid metrics: "+page);
    const ctr=impressions?100*clicks/impressions:null;
    let priority="monitor";
    if(impressions>=minImpressions && position!==null) {
      if(position<=10 && ctr<2) priority="title-review";
      else if(position>10 && position<=20) priority="ranking-first";
      else if(position>20) priority="visibility-first";
    }
    return {page,clicks,impressions,position,ctr,priority};
  }).filter(Boolean).sort((a,b)=>b.impressions-a.impressions||a.page.localeCompare(b.page));
}

function comparePage(before,after) {
  if(before.page!==after.page) throw Error("Compare the same page");
  const [a]=analyzeRows([before]),[b]=analyzeRows([after]);
  if(!a||!b)throw Error("Invalid page");
  return {page:a.page,before:a,after:b,clickDelta:b.clicks-a.clicks,ctrPointDelta:a.ctr===null||b.ctr===null?null:b.ctr-a.ctr,positionDelta:a.position===null||b.position===null?null:b.position-a.position,interpretation:a.impressions<30||b.impressions<30?"insufficient sample":"review rank, queries, device and seasonality; not causal evidence"};
}

function checkTitle(title,keyword,brand="Himalayan Odyssey") {
  if(typeof title!=="string"||typeof keyword!=="string"||!title.trim()||!keyword.trim())throw Error("Provide title and primary keyword");
  const t=title.trim(),k=keyword.trim();
  return {characters:[...t].length,keywordFirst:t.toLowerCase().startsWith(k.toLowerCase()),withinSuggested55:[...t].length<=55,brandAtEnd:t.toLowerCase().endsWith(brand.toLowerCase()),yearPresent:/\b20\d{2}\b/.test(t),note:"Human review: benefit, truthful dates and price, natural title; 55 characters is a heuristic, not a Google limit."};
}

export {analyzeRows, comparePage, checkTitle};
