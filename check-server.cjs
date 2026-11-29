const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const http = require('node:http');
const {createGuideServer} = require('./serve.cjs');

(async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-'));
  const configFile = path.join(tmpDir, 'character.json');
  let calls = 0, fail = false;
  const {server} = createGuideServer({
    configFile,
    refresh: async () => {
      calls++;
      await new Promise(r => setTimeout(r, 30));
      if (fail) throw Error('upstream');
      return {name: 'Goramu Deadhand', professions: [{id: 182, skill: 155}]};
    }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const origin = 'http://127.0.0.1:' + port;
  try {
    assert.equal((await fetch(origin)).status, 200);
    await fetch(origin + '/api/character');
    assert.equal(calls, 0, 'Reading the cache must not masquerade as a fresh fetch');

    const [a, b] = await Promise.all([
      fetch(origin + '/api/character', {method: 'POST'}),
      fetch(origin + '/api/character', {method: 'POST'})
    ]);
    assert.equal(calls, 1, 'Concurrent clicks should share one Blizzard request');
    assert.equal(a.status, 200);
    assert.equal((await b.json()).snapshot.professions[0].skill, 155);

    const blocked = await fetch(origin + '/api/character', {method: 'POST', headers: {Origin: 'https://example.org'}});
    assert.equal(blocked.status, 403);
    assert.equal(calls, 1);

    // Reject non-loopback Host header
    const hostBlocked = await new Promise((resolve, reject) => {
      const req = http.request({host: '127.0.0.1', port, path: '/api/health', headers: {Host: 'evil.example:8031'}}, res => {
        res.resume();
        resolve(res.statusCode);
      });
      req.on('error', reject);
      req.end();
    });
    assert.equal(hostBlocked, 403);

    fail = true;
    const error = await fetch(origin + '/api/character', {method: 'POST'});
    assert.equal(error.status, 502);
    assert.match((await error.json()).error, /retained/);
    assert.equal((await fetch(origin + '/api/character', {method: 'DELETE'})).status, 405);

    // Character-config endpoint tests (isolated to temp configFile)
    fail = false;
    const config = await fetch(origin + '/api/character-config');
    assert.equal(config.status, 200);
    const cfgDefault = await config.json();
    assert.equal(cfgDefault.name, 'Goramu');
    assert.equal(cfgDefault.surname, 'Deadhand');

    const ok = await fetch(origin + '/api/character-config', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: 'Testchar', surname: 'Testname'})
    });
    assert.equal(ok.status, 200);
    const saved = await fetch(origin + '/api/character-config').then(r => r.json());
    assert.equal(saved.name, 'Testchar');
    assert.equal(saved.surname, 'Testname');

    // Legacy "server" field still accepted
    const legacy = await fetch(origin + '/api/character-config', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: 'Altchar', server: 'Oldname'})
    });
    assert.equal(legacy.status, 200);
    assert.deepEqual(await legacy.json(), {name: 'Altchar', surname: 'Oldname'});

    const bad = await fetch(origin + '/api/character-config', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: '', surname: 'Bad'})
    });
    assert.equal(bad.status, 400);

    const configBlocked = await fetch(origin + '/api/character-config', {method: 'POST', headers: {Origin: 'https://evil.example'}});
    assert.equal(configBlocked.status, 403);

    assert.deepEqual(JSON.parse(fs.readFileSync(configFile, 'utf8').trim()), {name: 'Altchar', surname: 'Oldname'});
    await new Promise(r => setTimeout(r, 50));

    console.log('Passed: real refresh endpoint, cache distinction, concurrent-request deduplication, failure response, loopback/same-origin access, static serving, and isolated character config endpoints.');
  } finally {
    server.closeAllConnections();
    await new Promise(r => server.close(r));
    fs.rmSync(tmpDir, {recursive: true, force: true});
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
