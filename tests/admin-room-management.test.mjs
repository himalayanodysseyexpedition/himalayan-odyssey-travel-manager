import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../admin-room-management.js',import.meta.url),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
class Element {
 constructor(id=''){this.id=id;this.children=[];this.handlers={};this.value='';this.checked=false;this.hidden=false;this.disabled=false;this.textContent='';}
 append(x){this.children.push(x);if(['roomHotel','inventoryRoom'].includes(this.id)&&!this.value)this.value=x.value;}
 replaceChildren(){this.children=[];if(['roomHotel','inventoryRoom'].includes(this.id))this.value='';}
 addEventListener(type,fn){this.handlers[type]=fn;}
 reset(){}
}
async function harness(){
 const nodes=new Map(),el=id=>{if(!nodes.has(id))nodes.set(id,new Element(id));return nodes.get(id);};
 const hotel={id:'fixture-hotel',name:'Test property',location:'Fixture'};
 const room={id:'fixture-room',hotel_id:hotel.id,name:'Double',nightly_rate_inr:1000,guest_capacity:2,meal_plan:'room_only',active:false};
 const writes=[];let wait;
 const db={from(table){let op='read',row;const chain={select(){return chain;},eq(){return chain;},gte(){return chain;},order(){return chain;},limit(){return chain;},insert(x){op='insert';row=x;return chain;},update(x){op='update';row=x;return chain;},upsert(x){op='upsert';row=x;return chain;},single(){return chain;},then(resolve,reject){const result=op==='read'?{data:table==='hotels'?[hotel]:table==='hotel_room_categories'?[room]:[]}:{data:{id:room.id}};if(op!=='read'){writes.push({table,op,row});if(wait){wait.then(()=>resolve(result),reject);return;}}resolve(result);}};return chain;}};
 vm.runInNewContext(source,{document:{getElementById:el,createElement:()=>new Element()},db,Intl,Date,Set,Number,Math,Array});
 const fire=async(id,event)=>{el(id).handlers[event]({preventDefault(){}});await flush();};
 await fire('openRoomManagement','click');
 function validRoom(){el('roomHotel').value=hotel.id;el('roomName').value='Double';el('roomRate').value='1000.50';el('roomCapacity').value='2';el('roomMeal').value='breakfast';}
 function validInventory(){el('inventoryRoom').value=room.id;el('inventoryFrom').value='2099-01-01';el('inventoryTo').value='2099-01-03';el('inventoryCount').value='0';}
 return {el,fire,writes,validRoom,validInventory,hold:p=>{wait=p;}};
}
test('invalid room rates, capacity and meal plan never write',async()=>{
 const h=await harness();
 for(const [field,value] of [['roomRate',''],['roomRate','-1'],['roomRate','10.001'],['roomRate','1000001'],['roomCapacity','0'],['roomCapacity','1.5'],['roomCapacity','21'],['roomMeal','unsupported']]){h.validRoom();h.el(field).value=value;await h.fire('roomCategoryForm','submit');}
 assert.equal(h.writes.length,0);
});
test('valid category payload saves exactly once',async()=>{
 const h=await harness();h.validRoom();await h.fire('roomCategoryForm','submit');assert.equal(h.writes.length,1);assert.equal(h.writes[0].table,'hotel_room_categories');assert.equal(h.writes[0].row.nightly_rate_inr,1000.5);assert.equal(h.writes[0].row.guest_capacity,2);
});
test('invalid dates, unverified room, empty stock and excessive ranges never write',async()=>{
 const h=await harness();
 for(const [field,value] of [['inventoryFrom','2099-02-30'],['inventoryFrom','2000-01-01'],['inventoryTo','2099-04-01'],['inventoryTo','2098-12-31'],['inventoryRoom','foreign-room'],['inventoryCount',''],['inventoryCount','-1'],['inventoryCount','1.5'],['inventoryCount','1001']]){h.validInventory();h.el(field).value=value;await h.fire('roomInventoryForm','submit');}
 assert.equal(h.writes.length,0);
});
test('explicit zero inventory writes each inclusive date, not checkout',async()=>{
 const h=await harness();h.validInventory();await h.fire('roomInventoryForm','submit');assert.equal(h.writes.length,1);assert.equal(h.writes[0].table,'hotel_room_inventory');assert.equal(h.writes[0].row.length,3);assert.equal(h.writes[0].row[2].stay_date,'2099-01-03');assert.ok(h.writes[0].row.every(x=>x.available_rooms===0));
});
test('duplicate submit while save is pending does not write twice',async()=>{
 const h=await harness();h.validRoom();let release;h.hold(new Promise(r=>release=r));await h.fire('roomCategoryForm','submit');assert.equal(h.el('roomCategorySave').disabled,true);await h.fire('roomCategoryForm','submit');assert.equal(h.writes.length,1);release();await flush();assert.equal(h.el('roomCategorySave').disabled,false);
});
test('hidden dashboard does not submit',async()=>{
 const h=await harness();h.validRoom();h.el('app').hidden=true;await h.fire('roomCategoryForm','submit');assert.equal(h.writes.length,0);
});
