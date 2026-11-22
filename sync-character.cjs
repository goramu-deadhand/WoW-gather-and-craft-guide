const fs = require('node:fs');
const path = require('node:path');
const {parseArmory, profileUrl, readConfig, writeConfig} = require('./armory.cjs');
const output = path.join(__dirname, 'dist', 'character-data.js');
function makeSnapshot(character, source) {
  const professions = [...(character.professions?.primaries || []), ...(character.professions?.secondaries || [])].map(p => {
    const t = p.tiers?.[0];
    if (!t || !Number.isFinite(t.skillPoints) || !Number.isFinite(t.maxSkillPoints)) throw new Error('Missing profession skill data.');
    return {id:p.id, name:p.name, skill:t.skillPoints, cap:t.maxSkillPoints};
  });
  return {name:`${character.name} ${character.surname}`, region:'US', level:character.level, race:character.race?.name, class:character.class?.name, averageItemLevel:character.averageItemLevel, professions, stats:(character.stats?.overview || []).map(s=>({name:s.enum, value:s.value?.value})), armoryUpdatedAt:character.lastUpdatedTimestamp, fetchedAt:new Date().toISOString(), source};
}
function write(snapshot) {
  const temp = output + '.tmp';
  fs.writeFileSync(temp, 'window.hordeCharacterSnapshot = '+JSON.stringify(snapshot).replace(/</g,'\\u003c')+';\n');
  fs.renameSync(temp, output);
}
async function sync(target) {
  const t = target ? writeConfig(target) : readConfig();
  const source = profileUrl(t.name, t.server);
  const response = await fetch(source, {signal:AbortSignal.timeout(20000), headers:{'Accept':'text/html'}});
  if (!response.ok) throw new Error(`Blizzard Armory returned HTTP ${response.status}.`);
  const html = await response.text();
  if (html.length > 5_000_000) throw new Error('Unexpected profile size.');
  const snapshot = makeSnapshot(parseArmory(html, t), source);
  write(snapshot);
  console.log(`${snapshot.fetchedAt}: Updated ${snapshot.name}.`);
  return snapshot;
}
if (require.main === module) {
  const run = () => sync().catch(error => {console.error(error.message); if (!process.argv.includes('--watch')) process.exitCode=1;});
  run();
  if (process.argv.includes('--watch')) setInterval(run, 30*60*1000);
}
module.exports={makeSnapshot,write,sync,readConfig,writeConfig};
