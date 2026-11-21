const assert=require('node:assert/strict');
const {createGuideServer}=require('./serve.cjs');
(async()=>{
  let calls=0,fail=false;
  const {server}=createGuideServer({refresh:async()=>{calls++;await new Promise(r=>setTimeout(r,30));if(fail)throw Error('upstream');return {name:'Goramu Deadhand',professions:[{id:182,skill:155}]};}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
  try{
    assert.equal((await fetch(origin)).status,200);
    await fetch(origin+'/api/character');assert.equal(calls,0,'Reading the cache must not masquerade as a fresh fetch');
    const [a,b]=await Promise.all([fetch(origin+'/api/character',{method:'POST'}),fetch(origin+'/api/character',{method:'POST'})]);
    assert.equal(calls,1,'Concurrent clicks should share one Blizzard request');assert.equal(a.status,200);assert.equal((await b.json()).snapshot.professions[0].skill,155);
    const blocked=await fetch(origin+'/api/character',{method:'POST',headers:{Origin:'https://example.org'}});assert.equal(blocked.status,403);assert.equal(calls,1);
    fail=true;const error=await fetch(origin+'/api/character',{method:'POST'});assert.equal(error.status,502);assert.match((await error.json()).error,/retained/);
    assert.equal((await fetch(origin+'/api/character',{method:'DELETE'})).status,405);
    console.log('Passed: real refresh endpoint, cache distinction, concurrent-request deduplication, failure response, same-origin access, and static serving.');
  }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
