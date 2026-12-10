import test from 'node:test';
import assert from 'node:assert/strict';
import preview from '../calling-sales-preview.js';
const p=(seats,bookedSeats,nums,review=[])=>({seats,bookedSeats,ask:nums.map((travellers,i)=>({id:String(i),travellers})),review});
test('capacity-safe alternative dates and verified-cost estimates',()=>{assert.equal(preview([{date:'2027-01-01',p:p(0,0,[3,2,2])}],4,8,6500,10300,0)[0].potential,4);assert.equal(preview([{date:'2027-01-01',p:p(1,1,[3,1])}],4,8,6500,10300,0)[0].remaining,1);assert.equal(preview([{date:'2027-01-01',p:p(0,0,[4])}],4,8,6500,10300,0)[0].priceFull,23300);assert.equal(preview([{date:'2027-01-01',p:p(0,0,[4])}],4,8,6500,0,0)[0].priceFull,null);assert.equal(preview([{date:'2027-01-01',p:p(5,0,[1])}],4,8,0,0,0)[0].overCapacity,true);assert.equal(preview([{date:'2027-01-01',p:p(0,0,[2])},{date:'2027-01-02',p:p(0,0,[4])}],4,8,0,0,0)[0].date,'2027-01-02');assert.deepEqual(preview([],0,8,6500,10300,0),[]);});
