const assert=require('node:assert/strict');
const {parseArmory,profileUrl,DEFAULT_CHARACTER,CONFIG_FILE}=require('./armory.cjs');
const {makeSnapshot}=require('./sync-character.cjs');
const character={name:'Goramu',surname:'Deadhand',level:40,race:{name:'Orc'},class:{name:'Warlock'},professions:{primaries:[{id:182,name:'Herbalism',tiers:[{skillPoints:31,maxSkillPoints:75}]}]}};
const html='<script>characterProfileInitialState = '+JSON.stringify({character,note:'braces { } and a quote " are data'})+'; otherState = {};</script>';
assert.equal(parseArmory(html).professions.primaries[0].tiers[0].skillPoints,31);
assert.throws(()=>parseArmory('<html>Unavailable</html>'),/format/);
assert.throws(()=>parseArmory(html.replace('Goramu','Wrong'),{name:'Goramu',server:'Deadhand'}),/Unexpected character/);
assert.throws(()=>parseArmory(html,{name:'OtherName',server:'OtherRealm'}),/Unexpected character/);
const snapshot=makeSnapshot(parseArmory(html));assert.equal(snapshot.professions[0].cap,75);assert.equal(snapshot.name,'Goramu Deadhand');
assert.throws(()=>makeSnapshot({...character,professions:{primaries:[{id:182,tiers:[]}]}}),/Missing/);
// profileUrl tests
assert.equal(profileUrl('Goramu','Deadhand'),'https://worldofwarcraft.blizzard.com/en-us/forever/us/armory/character/goramu-deadhand');
assert.equal(profileUrl('Goramu ','Dead Hand'),'https://worldofwarcraft.blizzard.com/en-us/forever/us/armory/character/goramu-dead-hand');
// validateTarget tests
const {validateTarget}=require('./armory.cjs');
const valid={name:'Goramu',server:'Deadhand'};assert.deepEqual(validateTarget(valid),{name:'Goramu',server:'Deadhand'});
assert.throws(()=>validateTarget({name:'',server:'X'}));assert.throws(()=>validateTarget({name:'a b',server:123}));
assert.throws(()=>validateTarget({name:'a b c',server:''}));assert.throws(()=>validateTarget('not an object'));
console.log('Passed: Armory JSON extraction, character validation, malformed-page handling, skill and cap mapping, profileUrl, and validateTarget.');
