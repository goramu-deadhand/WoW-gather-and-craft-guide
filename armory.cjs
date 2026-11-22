const DEFAULT_CHARACTER = {name:'Goramu', server:'Deadhand'};
const path = require('path');
const CONFIG_FILE = path.join(__dirname, 'character.json');

function profileUrl(name, server) {
  const slug = s => s.toLowerCase().trim().replace(/\s+/g, '-');
  return `https://worldofwarcraft.blizzard.com/en-us/forever/us/armory/character/${slug(name)}-${slug(server)}`;
}
function parseArmory(html, target) {
  const marker = 'characterProfileInitialState = ';
  const start = html.indexOf(marker);
  if (start < 0) throw new Error('Blizzard changed the profile page format.');
  let depth = 0, quoted = false, escaped = false, end = -1;
  const offset = start + marker.length;
  for (let i = offset; i < html.length; i++) {
    const c = html[i];
    if (quoted) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === '"') quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { if (--depth === 0) { end = i + 1; break; } }
  }
  if (end < 0) throw new Error('Incomplete Blizzard profile response.');
  const data = JSON.parse(html.slice(offset, end));
  if (!data.character || !data.character.name) throw new Error('Unexpected character returned.');
  const nameMatch = target && data.character.name?.toLowerCase() === target.name.toLowerCase();
  const serverMatch = target?.server ? data.character.surname?.toLowerCase() === target.server.toLowerCase() : true;
  if (target && (!nameMatch || !serverMatch)) throw new Error('Unexpected character returned.');
  return data.character;
}
function validateTarget(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Settings must be an object with name and server.');
  const name = String(value.name).trim();
  const server = String(value.server).trim();
  if (typeof value.name !== 'string' || !/^[A-Za-z0-9' -]{1,40}$/.test(name)) throw new Error('Name must be 1–40 letters, numbers, spaces, or apostrophes.');
  if (typeof value.server !== 'string' || !/^[A-Za-z0-9' -]{1,40}$/.test(server)) throw new Error('Server must be 1–40 letters, numbers, spaces, or hyphens.');
  return {name, server};
}
function readConfig(file) {
  const f = typeof file === 'string' ? file : CONFIG_FILE;
  try {
    const text = require('fs').readFileSync(f, 'utf8');
    if (text.length > 4096) throw new Error('Settings file is too large.');
    return validateTarget(JSON.parse(text));
  } catch (err) {
    if (err.code !== 'ENOENT') console.error(`Character settings unreadable (${err.message}); using the default character.`);
    return {...DEFAULT_CHARACTER};
  }
}
function writeConfig(target, file) {
  const f = typeof file === 'string' ? file : CONFIG_FILE;
  const validated = validateTarget(target);
  const tmp = f + '.tmp';
  require('fs').writeFileSync(tmp, JSON.stringify(validated) + '\n');
  require('fs').renameSync(tmp, f);
  return validated;
}
module.exports = {parseArmory, profileUrl, DEFAULT_CHARACTER, CONFIG_FILE, readConfig, writeConfig, validateTarget};
