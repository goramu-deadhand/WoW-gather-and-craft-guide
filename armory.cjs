const PROFILE_URL = 'https://worldofwarcraft.blizzard.com/en-us/forever/us/armory/character/goramu-deadhand';
function parseArmory(html) {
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
  if (!data.character || data.character.name !== 'Goramu' || data.character.surname !== 'Deadhand') throw new Error('Unexpected character returned.');
  return data.character;
}
module.exports = {parseArmory, PROFILE_URL};
