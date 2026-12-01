const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');

async function setup({manual = false, age = 0, live = true, protocol = null, hostname = '', omitIlvl = false} = {}) {
  const nodes = new Map(), scripts = [], requests = [];
  let fail = false, changed = false, navigation = '', panelInserted = false;
  const effectiveProtocol = protocol ?? (live ? 'http:' : 'file:');
  const isLive = effectiveProtocol === 'http:' && (!hostname || hostname === '127.0.0.1' || hostname === 'localhost');
  const makeNode = () => ({
    textContent: '', value: 1, checked: false, hidden: false, disabled: false,
    listeners: {},
    setAttribute() {},
    before() { panelInserted = true; },
    querySelector(sel) { return get(sel); },
    addEventListener(k, fn) { this.listeners[k] = fn; },
    dispatchEvent() { this.changes = (this.changes || 0) + 1; },
    remove() {},
    focus() {}
  });
  const get = s => {
    // Outside live local mode, live-only elements do not exist in the DOM
    if (!isLive && ['#armoryAuto', '#editCharacter', '#characterForm', '#charName', '#charSurname', '#charCancel', '#formError'].includes(s)) {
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
    professions: [
      {id: 182, name: 'Herbalism', skill: 103, cap: 150},
      {id: 171, name: 'Alchemy', skill: 103, cap: 150},
      {id: 356, name: 'Fishing', skill: 62, cap: 150},
      {id: 185, name: 'Cooking', skill: 75, cap: 75}
    ]
  };

  let configState = {name: 'Goramu', surname: 'Deadhand'};
  const context = vm.createContext({
    window: {
      hordeCharacterSnapshot: isLive ? snapshot : undefined,
      location: {protocol: effectiveProtocol, hostname, assign: url => { navigation = url; }}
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
  if (isLive) {
    await new Promise(setImmediate);
  } else if (effectiveProtocol === 'file:') {
    context.window.hordeCharacterSnapshot = snapshot;
    scripts.at(-1).onload();
  }
  return {
    get, requests, scripts,
    panelInserted: () => panelInserted,
    setFail: () => { fail = true; },
    setChanged: () => { changed = true; },
    navigation: () => navigation
  };
}

(async () => {
  const live = await setup();
  assert.equal(live.get('#herbSkill').value, 103);
  assert.equal(live.get('#alchemySkill').value, 103);
  assert.equal(live.get('#fishingSkill').value, 62);
  assert.equal(live.get('#cookingSkill').value, 75);
  assert.equal(live.get('#herbSkill').disabled, true);
  assert.equal(live.get('#fishingSkill').disabled, true);
  assert.equal(live.get('#cookingSkill').disabled, true);
  assert.equal(live.get('#firstAidSkill').disabled, false);
  assert.match(live.get('#characterSummary').textContent, /Item level 35/);
  assert.match(live.get('#characterSummary').textContent, /Fishing 62\/150/);
  assert.match(live.get('#characterSummary').textContent, /Cooking 75\/75/);
  assert.doesNotMatch(live.get('#characterSummary').textContent, /First Aid/);
  assert.match(live.get('#suggestion').textContent, /Secondary cap reached for Cooking/);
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

  // Hosted static HTTPS view (e.g. GitHub Pages) omits local Armory panel and avoids 404 fetches
  const hosted = await setup({protocol: 'https:', hostname: 'goramu-deadhand.github.io'});
  assert.equal(hosted.panelInserted(), false);
  assert.equal(hosted.requests.length, 0);
  assert.equal(hosted.scripts.length, 0);
  assert.equal(hosted.get('#herbSkill').disabled, false);

  // Verify HTML markup starts with #characterForm hidden
  assert.match(fs.readFileSync('dist/sync-ui.js', 'utf8'), /<form id="characterForm"[^>]*\bhidden\b/);

  console.log('Passed: refresh POST, character form open/validate/reset, missing ilvl handling, same/new data feedback, busy state, failure retention, manual override, file-view snapshot loading, and static hosted mode.');
})().catch(e => { console.error(e); process.exitCode = 1; });
