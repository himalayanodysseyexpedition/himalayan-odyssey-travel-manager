'use strict';
function salesPreview(plans,target,days,cab,stay,markup){
 if(!Number.isInteger(target)||target<2||target>17||!Number.isInteger(days)||days<2||days>61)return [];
 const price=n=>Number.isFinite(cab)&&cab>0&&Number.isFinite(stay)&&stay>0&&Number.isFinite(markup)&&markup>=0&&markup<=100&&n>0?Math.ceil((cab*days/n+stay)*(1+markup/100)):null;
 return plans.map(({date,p})=>{
  const committed=p.seats+p.bookedSeats,room=Math.max(0,target-committed);
  const dp=Array(room+1).fill(null);dp[0]=[];
  for(const l of p.ask){const n=Number(l.travellers);if(!Number.isInteger(n)||n<1||n>room)continue;for(let j=room;j>=n;j--)if(dp[j]===null&&dp[j-n]!==null)dp[j]=[...dp[j-n],l.id];}
  let fill=room;while(fill>0&&dp[fill]===null)fill--;
  return {date,agreed:p.seats,booked:p.bookedSeats,potential:fill,inviteCount:dp[fill].length,remaining:Math.max(0,room-fill),overCapacity:committed>target,review:p.review.length,priceFull:price(target),priceCurrent:price(committed),target};
 }).filter(x=>x.agreed+x.booked+x.potential>0||x.review>0).sort((a,b)=>Number(a.overCapacity)-Number(b.overCapacity)||a.remaining-b.remaining||b.booked-a.booked||b.agreed-a.agreed||a.date.localeCompare(b.date));
}
if(typeof module==='object'&&module.exports)module.exports=salesPreview;
else window.HOESalesPreview=salesPreview;
