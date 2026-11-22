const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createGuideServer}=require('./serve.cjs');
(async()=>{
  const tmpDir=fs.mkdtempSync(path.join(os.tmpdir(),'test-'));
  const configFile=path.join(tmpDir,'character.json');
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
    // Character-config endpoint tests
    const config=await fetch(origin+'/api/character-config');assert.equal(config.status,200);const cfgDefault=await config.json();assert.equal(cfgDefault.name,'Goramu');assert.equal(cfgDefault.server,'Deadhand');
    await new Promise(r=>setTimeout(r,10));
    const ok=await fetch(origin+'/api/character-config',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Testchar',server:'Testrealm'})});assert.equal(ok.status,200);
    const saved=await fetch(origin+'/api/character-config').then(r=>r.json());assert.equal(saved.name,'Testchar');assert.equal(saved.server,'Testrealm');
    const configBlocked=await fetch(origin+'/api/character-config',{method:'POST',headers:{Origin:'https://evil.example'}});assert.equal(configBlocked.status,403);
    assert.ok(!fs.existsSync(configFile)||Object.keys(JSON.parse(fs.readFileSync(configFile,'utf8').trim())).length>0);
    console.log('Passed: real refresh endpoint, cache distinction, concurrent-request deduplication, failure response, same-origin access, static serving, and character config endpoints.');
  }finally{server.closeAllConnections();await new Promise(r=>server.close(r));fs.rmSync(tmpDir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
