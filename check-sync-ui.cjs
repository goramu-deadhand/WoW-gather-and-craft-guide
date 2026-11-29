const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');

async function setup({manual = false, age = 0, live = true, omitIlvl = false} = {}) {
  const nodes = new Map(), scripts = [], requests = [];
  let fail = false, changed = false, navigation = '';
  const makeNode = () => ({
    textContent: '', value: 1, checked: false, hidden: false, disabled: false,
    listeners: {},
    setAttribute() {},
    before() {},
    querySelector(sel) { return get(sel); },
    addEventListener(k, fn) { this.listeners[k] = fn; },
    dispatchEvent() { this.changes = (this.changes || 0) + 1; },
    remove() {},
    focus() {}
  });
  const get = s => {
    // In file:// mode, live-only elements do not exist in the DOM
    if (!live && ['#armoryAuto', '#editCharacter', '#characterForm', '#charName', '#charSurname', '#charCancel', '#formError'].includes(s)) {
      return null;
    }
    if (!nodes.has(s)) nodes.set(s, makeNode());
    return nodes.get(s);
  };
  get('#nextZone').textContent = 'The Barrens';
  get('#nextHerbs').textContent = 'Briarthorn';

  const snapshot = {
    name: 'Goramu Deadhand',
    level: 40,
    race: 'Orc',
    class: 'Warlock',
    ...(omitIlvl ? {} : {averageItemLevel: 35}),
    fetchedAt: new Date(Date.now() - age).toISOString(),
    armoryUpdatedAt: {iso8601: new Date(Date.now() - 3 * 3600000).toISOString()},
    professions: [{id: 182, skill: 103, cap: 150}, {id: 171, skill: 103, cap: 150}]
  };

  let configState = {name: 'Goramu', surname: 'Deadhand'};
  const context = vm.createContext({
    window: {
      hordeCharacterSnapshot: live ? snapshot : undefined,
      location: {protocol: live ? 'http:' : 'file:', assign: url => { navigation = url; }}
    },
    fetch: async (url, options) => {
      requests.push(options.method);
      if (url === '/api/character-config') {
        if (options.method === 'POST') {
          configState = JSON.parse(options.body);
        }
        return {ok: true, json: async () => configState};
      }
      if (fail) return {ok: false, json: async () => ({error: 'Blizzard unavailable.'})};
      const result = structuredClone(snapshot);
      if (changed) {
        result.professions[0].skill = 125;
        result.fetchedAt = new Date(Date.now() + 1000).toISOString();
      }
      return {ok: true, json: async () => ({snapshot: result})};
    },
    document: {
      createElement: () => get('element' + nodes.size),
      querySelector: get,
      body: {append: s => scripts.push(s)},
      addEventListener() {}
    },
    localStorage: {getItem: () => manual ? 'false' : null, setItem() {}},
    Event: class {},
    setInterval() {}
  });

  vm.runInContext(fs.readFileSync('dist/sync-ui.js', 'utf8'), context);
  if (live) {
    await new Promise(setImmediate);
  } else {
    context.window.hordeCharacterSnapshot = snapshot;
    scripts.at(-1).onload();
  }
  return {
    get, requests,
    setFail: () => { fail = true; },
    setChanged: () => { changed = true; },
    navigation: () => navigation
  };
}

(async () => {
  const live = await setup();
  assert.equal(live.get('#herbSkill').value, 103);
  assert.equal(live.get('#alchemySkill').value, 103);
  assert.equal(live.get('#herbSkill').disabled, true);
  assert.match(live.get('#characterSummary').textContent, /Item level 35/);
  assert.match(live.get('#syncTime').textContent, /Character saved by Blizzard/);
  assert.match(live.get('#syncTime').textContent, /over 2 hours old/);

  // Form opens, validates empty fields, saves, and resets submit button
  live.get('#editCharacter').onclick();
  assert.equal(live.get('#characterForm').hidden, false);
  live.get('#charName').value = '';
  live.get('#charSurname').value = '';
  await live.get('#characterForm').listeners.submit({preventDefault() {}});
  assert.match(live.get('#formError').textContent, /enter both/i);
  live.get('#charName').value = 'Goramu';
  live.get('#charSurname').value = 'Deadhand';
  await live.get('#characterForm').listeners.submit({preventDefault() {}});
  assert.equal(live.get('#characterForm').hidden, true);
  assert.equal(live.get('button[type="submit"]').disabled, false);
  assert.equal(live.get('#formError').textContent, '');

  const live2 = await setup();
  await live2.get('#refreshArmory').onclick();
  assert.deepEqual(live2.requests, ['GET', 'GET', 'POST']);
  assert.match(live2.get('#syncHint').textContent, /same character data/);

  live2.setChanged();
  const pending = live2.get('#refreshArmory').onclick();
  assert.equal(live2.get('#refreshArmory').disabled, true);
  await pending;
  assert.equal(live2.get('#herbSkill').value, 125);
  assert.match(live2.get('#suggestion').textContent, /Train Expert/);
  assert.equal(live2.get('#refreshArmory').disabled, false);

  live2.setFail();
  await live2.get('#refreshArmory').onclick();
  assert.equal(live2.get('#herbSkill').value, 125);
  assert.match(live2.get('#syncHint').textContent, /previous values have been kept/);

  // Missing averageItemLevel must not render "undefined"
  const noIlvl = await setup({omitIlvl: true});
  assert.doesNotMatch(noIlvl.get('#characterSummary').textContent, /undefined/i);
  assert.doesNotMatch(noIlvl.get('#characterSummary').textContent, /Item level/);

  const manual = await setup({manual: true});
  assert.equal(manual.get('#herbSkill').value, 1);
  assert.equal(manual.get('#herbSkill').disabled, false);

  const stale = await setup({age: 70 * 60000});
  assert.match(stale.get('#syncHint').textContent, /Updates are overdue/);

  // File view works without #armoryAuto and displays loaded character name
  const file = await setup({live: false});
  assert.equal(file.get('#characterName').textContent, 'Goramu Deadhand');
  file.get('#refreshArmory').onclick();
  assert.equal(file.navigation(), 'http://127.0.0.1:8031');
  assert.equal(file.requests.length, 0);

  // Verify HTML markup starts with #characterForm hidden
  assert.match(fs.readFileSync('dist/sync-ui.js', 'utf8'), /<form id="characterForm"[^>]*\bhidden\b/);

  console.log('Passed: refresh POST, character form open/validate/reset, missing ilvl handling, same/new data feedback, busy state, failure retention, manual override, and file-view snapshot loading.');
})().catch(e => { console.error(e); process.exitCode = 1; });
