const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_CHARACTER = {name: 'Goramu', surname: 'Deadhand'};
const CONFIG_FILE = path.join(__dirname, 'character.json');

function profileUrl(name, surname) {
  const slug = s => encodeURIComponent(String(s).toLowerCase().trim().replace(/'/g, '').replace(/\s+/g, '-'));
  return `https://worldofwarcraft.blizzard.com/en-us/forever/us/armory/character/${slug(name)}-${slug(surname)}`;
}

function parseArmory(html, target) {
  const marker = 'characterProfileInitialState = ';
  const start = html.indexOf(marker);
  if (start < 0) throw new Error('Blizzard changed the profile page format.');
  let depth = 0, quoted = false, escaped = false, end = -1;
  const offset = start + marker.length;
  for (let i = offset; i < html.length; i++) {
    const c = html[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === '"') quoted = false;
    } else if (c === '"') {
      quoted = true;
    } else if (c === '{' || c === '[') {
      depth++;
    } else if (c === '}' || c === ']') {
      if (--depth === 0) { end = i + 1; break; }
    }
  }
  if (end < 0) throw new Error('Incomplete Blizzard profile response.');
  const data = JSON.parse(html.slice(offset, end));
  if (!data.character || !data.character.name) throw new Error('Unexpected character returned.');
  const targetSurname = target?.surname ?? target?.server;
  const nameMatch = target && data.character.name?.toLowerCase() === target.name.toLowerCase();
  const surnameMatch = targetSurname ? data.character.surname?.toLowerCase() === targetSurname.toLowerCase() : true;
  if (target && (!nameMatch || !surnameMatch)) throw new Error('Unexpected character returned.');
  return data.character;
}

function validateTarget(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Settings must be an object with name and surname.');
  }
  const rawSurname = value.surname !== undefined ? value.surname : value.server;
  if (typeof value.name !== 'string') {
    throw new Error('Name must be 1–40 letters, numbers, spaces, or apostrophes.');
  }
  if (typeof rawSurname !== 'string') {
    throw new Error('Surname must be 1–40 letters, numbers, spaces, or hyphens.');
  }
  const name = value.name.trim();
  const surname = rawSurname.trim();
  if (!/^[A-Za-z0-9' -]{1,40}$/.test(name)) {
    throw new Error('Name must be 1–40 letters, numbers, spaces, or apostrophes.');
  }
  if (!/^[A-Za-z0-9' -]{1,40}$/.test(surname)) {
    throw new Error('Surname must be 1–40 letters, numbers, spaces, or hyphens.');
  }
  return {name, surname};
}

function readConfig(file) {
  const f = typeof file === 'string' ? file : CONFIG_FILE;
  try {
    const text = fs.readFileSync(f, 'utf8');
    if (text.length > 4096) throw new Error('Settings file is too large.');
    return validateTarget(JSON.parse(text));
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`Character settings unreadable (${err.message}); using the default character.`);
    }
    return {...DEFAULT_CHARACTER};
  }
}

function writeConfig(target, file) {
  const f = typeof file === 'string' ? file : CONFIG_FILE;
  const validated = validateTarget(target);
  const tmp = f + '.tmp';
  try {
    fs.writeFileSync(tmp, JSON.stringify(validated) + '\n');
    fs.renameSync(tmp, f);
  } catch (err) {
    try { fs.rmSync(tmp, {force: true}); } catch {}
    throw err;
  }
  return validated;
}

module.exports = {parseArmory, profileUrl, DEFAULT_CHARACTER, CONFIG_FILE, readConfig, writeConfig, validateTarget};
