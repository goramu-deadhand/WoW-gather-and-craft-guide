const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
async function setup({manual=false,age=0,live=true}={}){
  const nodes=new Map(),scripts=[],requests=[];let fail=false,changed=false,navigation='';
  const get=s=>{if(!nodes.has(s))nodes.set(s,{textContent:'',value:1,checked:false,listeners:{},setAttribute(){},before(){},addEventListener(k,fn){this.listeners[k]=fn},dispatchEvent(){this.changes=(this.changes||0)+1},remove(){}});return nodes.get(s)};
  get('#nextZone').textContent='The Barrens';get('#nextHerbs').textContent='Briarthorn';
  const snapshot={level:40,race:'Orc',class:'Warlock',averageItemLevel:35,fetchedAt:new Date(Date.now()-age).toISOString(),armoryUpdatedAt:{iso8601:new Date(Date.now()-3*3600000).toISOString()},professions:[{id:182,skill:103,cap:150},{id:171,skill:103,cap:150}]};
  const context=vm.createContext({window:{hordeCharacterSnapshot:snapshot,location:{protocol:live?'http:':'file:',assign:url=>{navigation=url}}},fetch:async(url,options)=>{requests.push(options.method);if(fail)return {ok:false,json:async()=>({error:'Blizzard unavailable.'})};const result=structuredClone(snapshot);if(changed){result.professions[0].skill=125;result.fetchedAt=new Date(Date.now()+1000).toISOString();}return{ok:true,json:async()=>({snapshot:result})};},document:{createElement:()=>get('element'+nodes.size),querySelector:get,body:{append:s=>scripts.push(s)},addEventListener(){}},localStorage:{getItem:()=>manual?'false':null,setItem(){}},Event:class{},setInterval(){}});
  vm.runInContext(fs.readFileSync('dist/sync-ui.js','utf8'),context);if(live)await new Promise(setImmediate);else scripts.at(-1).onload();return {get,requests,setFail:()=>{fail=true},setChanged:()=>{changed=true},navigation:()=>navigation};
}
(async()=>{
const live=await setup();assert.equal(live.get('#herbSkill').value,103);assert.equal(live.get('#alchemySkill').value,103);assert.equal(live.get('#herbSkill').disabled,true);assert.match(live.get('#syncTime').textContent,/Character saved by Blizzard/);assert.match(live.get('#syncTime').textContent,/over 2 hours old/);
await live.get('#refreshArmory').onclick();assert.deepEqual(live.requests,['GET','GET','POST']);assert.match(live.get('#syncHint').textContent,/same character data/);
live.setChanged();const pending=live.get('#refreshArmory').onclick();assert.equal(live.get('#refreshArmory').disabled,true);await pending;assert.equal(live.get('#herbSkill').value,125);assert.match(live.get('#suggestion').textContent,/Train Expert/);assert.equal(live.get('#refreshArmory').disabled,false);
live.setFail();await live.get('#refreshArmory').onclick();assert.equal(live.get('#herbSkill').value,125);assert.match(live.get('#syncHint').textContent,/previous values have been kept/);
const manual=await setup({manual:true});assert.equal(manual.get('#herbSkill').value,1);assert.equal(manual.get('#herbSkill').disabled,false);
const stale=await setup({age:70*60000});assert.match(stale.get('#syncHint').textContent,/Updates are overdue/);
const file=await setup({live:false});file.get('#refreshArmory').onclick();assert.equal(file.navigation(),'http://127.0.0.1:8031');assert.equal(file.requests.length,0);
console.log('Passed: button sends POST to refresh, same/new data feedback, busy state, retained values on failure, manual override, and file-view migration.');
})().catch(e=>{console.error(e);process.exitCode=1;});
