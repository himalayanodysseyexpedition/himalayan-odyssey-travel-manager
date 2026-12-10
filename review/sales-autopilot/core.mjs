function nextAction(s,now){
 if(!s||!Number.isFinite(now))return {type:'review',reason:'invalid input'};
 if(s.optedOut||s.closed)return {type:'stop'};
 if(s.paused!==false)return {type:'pause'};
 if(!s.consent)return {type:'review',reason:'contact consent missing'};
 if(s.paymentCaptured){
  const p=s.paymentCaptured,q=s.quote;
  if(!q||!q.id||!q.orderId||p.orderId!==q.orderId||!p.id||p.currency!=='INR'||!Number.isSafeInteger(q.advancePaise)||q.advancePaise<=0||p.amount!==q.advancePaise)return {type:'review',reason:'payment mismatch'};
  if(s.bookingId)return {type:'done'};
  if(!s.availabilityVerified||!s.seatHold||s.seatHold.quoteId!==q.id||!Number.isFinite(s.seatHold.expiresAt)||s.seatHold.expiresAt<=now||s.agreedQuoteId!==q.id)return {type:'review',reason:'paid but hold or agreement unavailable'};
  return {type:'atomic_booking_required',quoteId:q.id,paymentId:p.id};
 }
 if(!s.preferencesComplete)return {type:'qualify'};
 if(!s.quote)return {type:'find_departure'};
 const q=s.quote;
 if(!q.id||!Number.isSafeInteger(q.totalPaise)||!Number.isSafeInteger(q.costPaise)||q.costPaise<=0||q.totalPaise<q.costPaise||!Number.isSafeInteger(q.advancePaise)||q.advancePaise<=0||q.advancePaise>q.totalPaise||!s.ratesVerified)return {type:'review',reason:'quote not verified'};
 if(s.agreedQuoteId!==q.id)return {type:'offer',quoteId:q.id};
 if(!s.availabilityVerified||!s.seatHold||s.seatHold.quoteId!==q.id||!Number.isFinite(s.seatHold.expiresAt)||s.seatHold.expiresAt<=now)return {type:'reserve_seats'};
 if(!q.orderId)return {type:'create_order'};
 if(!Number.isFinite(s.followupAt)||s.followupAt>now)return {type:'wait'};
 if((s.followupCount??0)>=2)return {type:'review',reason:'follow-up limit'};
 return {type:'follow_up',quoteId:q.id};
}

function paymentEvent(e){
 const p=e?.payload?.payment?.entity;
 if(e?.event!=='payment.captured'||!p||p.status!=='captured'||p.captured!==true||p.currency!=='INR'||typeof p.id!=='string'||!p.id.startsWith('pay_')||typeof p.order_id!=='string'||!p.order_id.startsWith('order_')||!Number.isSafeInteger(p.amount)||p.amount<=0)return null;
 return {id:p.id,orderId:p.order_id,currency:p.currency,amount:p.amount};
}

function contactDecision({consent,optedOut,lastInboundAt,templateApproved},now){
 if(!consent||optedOut||!Number.isFinite(now))return 'blocked';
 if(Number.isFinite(lastInboundAt)&&lastInboundAt<=now&&now-lastInboundAt<86400000)return 'session';
 return templateApproved===true?'template':'blocked';
}
export {nextAction,paymentEvent,contactDecision};
