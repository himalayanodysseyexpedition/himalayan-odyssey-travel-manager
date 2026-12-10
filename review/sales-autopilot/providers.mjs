function replyFor(s,input,now){
 if(!s||typeof input!=="string"||input.length>4000||!Number.isFinite(now))return {kind:"review"};
 const m=input.trim().normalize("NFKC").toLowerCase(),hi=/[\u0900-\u097f]/.test(m)||/\b(haan|nahi|chahiye|kitna|kya|batao|hai)\b/.test(m);
 if(/^(stop|unsubscribe|opt out|do not contact|don't message|band karo|mat bhejo|बंद करो|मैसेज मत करो)[.! ]*$/iu.test(m))return {kind:"opt_out"};
 if(s.enabled!==true||s.consent!==true||s.optedOut||s.closed||!Number.isFinite(s.lastInboundAt)||s.lastInboundAt>now||now-s.lastInboundAt>=86400000)return {kind:"blocked"};
 const say=(kind,en,h)=>({kind,text:(hi?"मैं Himalayan Odyssey Expedition का automated travel assistant हूँ। ":"I'm Himalayan Odyssey Expedition's automated travel assistant. ")+(hi?h:en)});
 if(/\b(refund|cancel|emergency|accident|complaint|medical|payment failed|chargeback)\b|रिफंड|कैंसल|इमरजेंसी/i.test(m))return say("review","Our team needs to check this. Please do not make another payment.","टीम से जाँच जरूरी है। दोबारा payment न करें।");
 if(/\b(paid|payment done|payment sent|upi done|screenshot|utr)\b|पेमेंट कर|भुगतान कर/i.test(m))return say("payment_review","Payment must be verified by the payment system. A screenshot alone cannot confirm a booking.","Booking से पहले system में payment verify होगी। सिर्फ screenshot पर्याप्त नहीं है।");
 if(!s.destination)return say("qualify","Which destination would you like to visit?","आप कहाँ जाना चाहते हैं?");
 if(!Number.isInteger(s.persons)||s.persons<1||s.persons>100)return say("qualify","How many travellers will join?","कितने travellers हैं?");
 if(!s.date)return say("qualify","What is your preferred travel date?","आपकी preferred date क्या है?");
 if(!s.pickup||!s.drop)return say("qualify","Where should we pick you up and drop you off?","Pickup और drop कहाँ रहेगा?");
 if(!["yes","no"].includes(s.sharing)||![0,1,3,5,7].includes(s.flex))return say("qualify","Would you share a vehicle? Can your date shift by 0, 1, 3, 5 or 7 days?","Shared cab पसंद करेंगे? तारीख 0, 1, 3, 5 या 7 दिन बदल सकती है?");
 const q=s.quote;
 if(!q||q.verified!==true||!q.id||!Number.isSafeInteger(q.totalPaise)||q.totalPaise<=0||!Number.isFinite(q.expiresAt)||q.expiresAt<=now||["destination","persons","date","pickup","drop","sharing"].some(k=>q[k]!==s[k]))return say("match","We can compare matching dates and shared vehicle options. Final price and seats need verification.","Matching dates और shared cab options देख सकते हैं। Final price और seats verify होंगी।");
 const price=(q.totalPaise/100).toLocaleString("en-IN",{style:"currency",currency:"INR"});
 return {...say("offer","Your verified quote total is "+price+". Please review the written itinerary, inclusions and cancellation terms. This does not reserve seats.","Verified quote total "+price+" है। लिखित itinerary, inclusions और cancellation terms देखें। Seats अभी reserve नहीं हैं।"),quoteId:q.id};
}

function sessionGate(j,c,now){
 return !!(j&&c&&c.mode==="staging"&&c.enabled===true&&c.paidBudget===0&&c.freeServiceVerified===true&&j.claimed===true&&j.consent===true&&!j.optedOut&&!j.closed&&j.status==="sending"&&j.type==="text"&&Array.isArray(c.testRecipients)&&c.testRecipients.includes(j.to)&&/^\d{8,15}$/.test(j.to)&&typeof j.text==="string"&&j.text.trim()&&j.text.length<=1500&&Number.isFinite(now)&&Number.isFinite(j.lastInboundAt)&&j.lastInboundAt<=now&&now-j.lastInboundAt<23*3600000&&Number.isSafeInteger(c.sentToday)&&c.sentToday>=0&&Number.isSafeInteger(c.dailyLimit)&&c.dailyLimit>=1&&c.dailyLimit<=20&&c.sentToday<c.dailyLimit);
}

async function sendSessionText(j,c,now,request){
 if(!sessionGate(j,c,now)||!/^v\d+\.\d+$/.test(c.graphVersion)||!/^\d+$/.test(c.phoneNumberId)||!c.token)return {status:"blocked"};
 try{const r=await request("https://graph.facebook.com/"+c.graphVersion+"/"+c.phoneNumberId+"/messages",{method:"POST",headers:{Authorization:"Bearer "+c.token,"Content-Type":"application/json"},body:JSON.stringify({messaging_product:"whatsapp",recipient_type:"individual",to:j.to,type:"text",text:{preview_url:false,body:j.text}})});if(!r.ok)return {status:"uncertain"};const id=(await r.json())?.messages?.[0]?.id;return typeof id==="string"&&id.startsWith("wamid.")?{status:"sent",providerMessageId:id}:{status:"uncertain"};}catch{return {status:"uncertain"}}
}

async function reconcileTestPayment(e,q,c,request,encodeBasic){
 if(c?.mode!=="staging"||!/^rzp_test_[A-Za-z0-9]+$/.test(c.keyId||"")||!c.secret||!e||!q||!/^pay_[A-Za-z0-9]+$/.test(e.id||"")||!/^order_[A-Za-z0-9]+$/.test(q.orderId||"")||e.orderId!==q.orderId||e.currency!=="INR"||e.amount!==q.advancePaise||!Number.isSafeInteger(q.advancePaise)||q.advancePaise<=0||q.accepted!==true||q.verified!==true)return {status:"blocked"};
 try{const r=await request("https://api.razorpay.com/v1/payments/"+e.id,{headers:{Authorization:"Basic "+encodeBasic(c.keyId+":"+c.secret)}});if(!r.ok)return {status:"review"};const p=await r.json();if(p.id!==e.id||p.order_id!==q.orderId||p.currency!=="INR"||p.amount!==q.advancePaise||p.status!=="captured"||p.captured!==true||p.amount_refunded!==0)return {status:"review"};return {status:"verified_test_payment",paymentId:p.id,orderId:p.order_id,amount:p.amount};}catch{return {status:"review"}}
}
export {replyFor,sessionGate,sendSessionText,reconcileTestPayment};
