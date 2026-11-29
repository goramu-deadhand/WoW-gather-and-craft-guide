const assert = require('node:assert/strict');
const {parseArmory, profileUrl, validateTarget} = require('./armory.cjs');
const {makeSnapshot} = require('./sync-character.cjs');

const character = {
  name: 'Goramu',
  surname: 'Deadhand',
  level: 40,
  race: {name: 'Orc'},
  class: {name: 'Warlock'},
  professions: {primaries: [{id: 182, name: 'Herbalism', tiers: [{skillPoints: 31, maxSkillPoints: 75}]}]}
};
const html = '<script>characterProfileInitialState = ' + JSON.stringify({character, note: 'braces { } and a quote " are data'}) + '; otherState = {};</script>';

assert.equal(parseArmory(html).professions.primaries[0].tiers[0].skillPoints, 31);
assert.equal(parseArmory(html, {name: 'Goramu', surname: 'Deadhand'}).name, 'Goramu');
assert.equal(parseArmory(html, {name: 'Goramu', server: 'Deadhand'}).name, 'Goramu');
assert.throws(() => parseArmory('<html>Unavailable</html>'), /format/);
assert.throws(() => parseArmory(html.replace('Goramu', 'Wrong'), {name: 'Goramu', surname: 'Deadhand'}), /Unexpected character/);
assert.throws(() => parseArmory(html, {name: 'OtherName', surname: 'OtherRealm'}), /Unexpected character/);

const snapshot = makeSnapshot(parseArmory(html));
assert.equal(snapshot.professions[0].cap, 75);
assert.equal(snapshot.name, 'Goramu Deadhand');
assert.equal('averageItemLevel' in snapshot, false);
const snapshotWithIlvl = makeSnapshot({...character, averageItemLevel: 41});
assert.equal(snapshotWithIlvl.averageItemLevel, 41);
assert.throws(() => makeSnapshot({...character, professions: {primaries: [{id: 182, tiers: []}]}}), /Missing/);

// profileUrl tests
assert.equal(profileUrl('Goramu', 'Deadhand'), 'https://worldofwarcraft.blizzard.com/en-us/forever/us/armory/character/goramu-deadhand');
assert.equal(profileUrl('Goramu ', 'Dead Hand'), 'https://worldofwarcraft.blizzard.com/en-us/forever/us/armory/character/goramu-dead-hand');
assert.equal(profileUrl("Kael'thas", "Sun'strider"), 'https://worldofwarcraft.blizzard.com/en-us/forever/us/armory/character/kaelthas-sunstrider');

// validateTarget tests (surname + legacy server key)
assert.deepEqual(validateTarget({name: 'Goramu', surname: 'Deadhand'}), {name: 'Goramu', surname: 'Deadhand'});
assert.deepEqual(validateTarget({name: 'Goramu', server: 'Deadhand'}), {name: 'Goramu', surname: 'Deadhand'});
assert.throws(() => validateTarget({name: '', surname: 'X'}));
assert.throws(() => validateTarget({name: 'a b', surname: 123}));
assert.throws(() => validateTarget({name: 'a b c', surname: ''}));
assert.throws(() => validateTarget('not an object'));

console.log('Passed: Armory JSON extraction, character validation, malformed-page handling, skill/cap/ilvl mapping, profileUrl, and validateTarget.');
