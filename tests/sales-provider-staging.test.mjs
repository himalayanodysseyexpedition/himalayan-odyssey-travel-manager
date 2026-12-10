import test from 'node:test';
import {replyFor,sessionGate,sendSessionText,reconcileTestPayment} from '../review/sales-autopilot/providers.mjs';
const now=100000000;
const s={"enabled":true,"consent":true,"lastInboundAt":99999000,"destination":"Spiti Valley","persons":2,"date":"2027-01-25","pickup":"Chandigarh","drop":"Chandigarh","sharing":"yes","flex":3};
const q={"id":"q1","verified":true,"totalPaise":4000000,"expiresAt":100001000,"destination":"Spiti Valley","persons":2,"date":"2027-01-25","pickup":"Chandigarh","drop":"Chandigarh","sharing":"yes"};
const j={"claimed":true,"consent":true,"status":"sending","type":"text","to":"9999999999","text":"Fixture only","lastInboundAt":99999000};
const c={"mode":"staging","enabled":true,"paidBudget":0,"freeServiceVerified":true,"testRecipients":["9999999999"],"sentToday":0,"dailyLimit":10,"graphVersion":"v25.0","phoneNumberId":"123","token":"fixture"};
const e={"id":"pay_fixture","orderId":"order_fixture","currency":"INR","amount":10000};
const pq={"orderId":"order_fixture","advancePaise":10000,"accepted":true,"verified":true};
const pc={"mode":"staging","keyId":"rzp_test_fixture","secret":"fixture"};
async function verify(){
 const result=[];const check=(actual,expected)=>{if(actual!==expected)throw Error(actual+" != "+expected);result.push(true)};
 check(replyFor(s,"stop",now).kind,"opt_out");check(replyFor({...s,optedOut:true},"hello",now).kind,"blocked");check(replyFor(s,"paid screenshot",now).kind,"payment_review");check(replyFor({...s,date:""},"hello",now).kind,"qualify");check(replyFor(s,"price",now).kind,"match");check(replyFor({...s,quote:q},"price",now).kind,"offer");check(replyFor({...s,quote:{...q,persons:3}},"price",now).kind,"match");check(sessionGate(j,c,now),true);check(sessionGate(j,{...c,mode:"live"},now),false);check(sessionGate(j,{...c,sentToday:10},now),false);check(sessionGate({...j,lastInboundAt:now-86400000},c,now),false);check(sessionGate({...j,to:"8888888888"},c,now),false);check(sessionGate({...j,optedOut:true},c,now),false);check(sessionGate(j,{...c,paidBudget:1},now),false);
 let calls=0;const mock=async()=>{calls++;return {ok:true,json:async()=>({messages:[{id:"wamid.fixture"}]})}};check((await sendSessionText(j,c,now,mock)).status,"sent");check((await sendSessionText(j,{...c,mode:"live"},now,mock)).status,"blocked");check(calls,1);check((await sendSessionText(j,c,now,async()=>{throw Error("timeout")})).status,"uncertain");
 const payment={id:e.id,order_id:e.orderId,currency:"INR",amount:10000,status:"captured",captured:true,amount_refunded:0},pm=async()=>({ok:true,json:async()=>payment}),encode=()=>"fixture";
 check((await reconcileTestPayment(e,pq,pc,pm,encode)).status,"verified_test_payment");check((await reconcileTestPayment(e,pq,{...pc,keyId:"rzp_live_fixture"},pm,encode)).status,"blocked");check((await reconcileTestPayment({...e,amount:1},pq,pc,pm,encode)).status,"blocked");check((await reconcileTestPayment(e,pq,pc,async()=>({ok:true,json:async()=>({...payment,amount_refunded:1})}),encode)).status,"review");return result.length;
}
test('staging conversation and payment provider guards',async()=>{await verify()});
