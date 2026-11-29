const routes = [
  {lo: 1, hi: 70, zone: 'Durotar / Tirisfal Glades', alt: 'Also: Mulgore · starter-zone loops', herbs: [['Peacebloom', 1], ['Silverleaf', 1], ['Earthroot', 15], ['Mageroyal', 50]], priority: ['Peacebloom', 'Silverleaf'], other: ['Earthroot', 'Mageroyal']},
  {lo: 70, hi: 115, zone: 'The Barrens', alt: 'Also: Silverpine Forest · coast for kelp', herbs: [['Mageroyal', 50], ['Briarthorn', 70], ['Stranglekelp', 85], ['Bruiseweed', 100]], priority: ['Briarthorn', 'Stranglekelp', 'Bruiseweed'], other: ['Mageroyal']},
  {lo: 115, hi: 170, zone: 'Hillsbrad / Stonetalon', alt: 'Rivers for Liferoot · graves for Grave Moss', herbs: [['Wild Steelbloom', 115], ['Grave Moss', 120], ['Kingsblood', 125], ['Liferoot', 150]], priority: ['Kingsblood', 'Liferoot'], other: ['Wild Steelbloom', 'Grave Moss']},
  {lo: 170, hi: 205, zone: 'Stranglethorn Vale', alt: 'Also: Arathi Highlands / Swamp of Sorrows', herbs: [['Fadeleaf', 160], ['Goldthorn', 170], ["Khadgar’s Whisker", 185]], priority: ['Goldthorn', "Khadgar’s Whisker"], other: ['Fadeleaf']},
  {lo: 205, hi: 230, zone: 'Tanaris / Searing Gorge', alt: 'Purple Lotus around ruins; Arthas’ Tears in Felwood', herbs: [['Firebloom', 205], ['Purple Lotus', 210], ['Arthas’ Tears', 220]], priority: [], other: ['Firebloom', 'Purple Lotus', 'Arthas’ Tears']},
  {lo: 230, hi: 270, zone: 'The Hinterlands / Feralas', alt: 'Blindweed: Swamp of Sorrows · Gromsblood: Felwood', herbs: [['Sungrass', 230], ['Blindweed', 235], ['Ghost Mushroom', 245], ['Gromsblood', 250], ['Golden Sansam', 260]], priority: ['Sungrass', 'Blindweed', 'Golden Sansam'], other: ['Ghost Mushroom', 'Gromsblood']},
  {lo: 270, hi: 300, zone: 'Felwood / Winterspring', alt: 'Also: Western & Eastern Plaguelands', herbs: [['Dreamfoil', 270], ['Mountain Silversage', 280], ['Plaguebloom', 285], ['Icecap', 290]], priority: ['Mountain Silversage'], other: ['Dreamfoil', 'Plaguebloom', 'Icecap']}
];
const $ = s => document.querySelector(s);
let state = {herb: 1, alchemy: 1, fishing: 0, cooking: 0, firstAid: 0}, tab = 'herb';
let storageOK = true;
try {
  const saved = JSON.parse(localStorage.getItem('horde-field-guide-v1') || 'null');
  if (saved) {
    state = {
      herb: saved.herb ?? state.herb,
      alchemy: saved.alchemy ?? state.alchemy,
      fishing: saved.fishing ?? state.fishing,
      cooking: saved.cooking ?? state.cooking,
      firstAid: saved.firstAid ?? state.firstAid
    };
  }
} catch {
  storageOK = false;
}
const clamp = v => Math.max(1, Math.min(300, Math.round(Number(v) || 1)));
const clampSecondary = v => Math.max(0, Math.min(300, Math.round(Number(v) || 0)));
state.herb = clamp(state.herb);
state.alchemy = clamp(state.alchemy);
state.fishing = clampSecondary(state.fishing);
state.cooking = clampSecondary(state.cooking);
state.firstAid = clampSecondary(state.firstAid);

const current = r => state.herb >= r.lo && (state.herb < r.hi || r.hi === 300);
const rank = v => v < 75 ? 'Apprentice' : v < 150 ? 'Journeyman' : v < 225 ? 'Expert' : 'Artisan';
const rankSummary = (v, allowZero) => allowZero && v === 0
  ? 'Not learned · Visit a trainer to start'
  : rank(v) + ' · ' + (300 - v) + ' skill points to mastery';

function matchesHerbRoute(r, q) {
  if (!q) return true;
  const text = [
    `${r.lo}-${r.hi}`,
    `${r.lo}–${r.hi}`,
    r.zone,
    r.alt,
    ...r.herbs.flatMap(([n, v]) => [n, String(v)]),
    ...r.priority,
    ...r.other
  ].join(' ').toLowerCase();
  return text.includes(q);
}

function save() {
  try {
    localStorage.setItem('horde-field-guide-v1', JSON.stringify(state));
    $('#saveStatus').textContent = '✓ Progress saved in this browser';
  } catch {
    $('#saveStatus').textContent = 'Storage unavailable — progress lasts this visit';
  }
}

function render() {
  const r = routes.find(current);
  $('#herbBar').style.width = state.herb / 3 + '%';
  $('#alchemyBar').style.width = state.alchemy / 3 + '%';
  $('#herbRank').textContent = rankSummary(state.herb, false);
  $('#alchemyRank').textContent = rankSummary(state.alchemy, false);

  for (const [key, barSel, rankSel] of [
    ['fishing', '#fishingBar', '#fishingRank'],
    ['cooking', '#cookingBar', '#cookingRank'],
    ['firstAid', '#firstAidBar', '#firstAidRank']
  ]) {
    const bar = $(barSel), rankEl = $(rankSel);
    if (bar) bar.style.width = state[key] / 3 + '%';
    if (rankEl) rankEl.textContent = rankSummary(state[key], true);
  }

  $('#nextZone').textContent = state.herb === 300 ? 'The gathering continues' : r.zone;
  $('#nextHerbs').textContent = state.herb === 300
    ? 'Keep farming endgame herbs; Black Lotus unlocks at 300.'
    : r.herbs.filter(h => h[1] <= state.herb).map(h => h[0]).join(' · ');

  $('#checkpoints').innerHTML = [[50, 'Journeyman', 150], [125, 'Expert', 225], [200, 'Artisan', 300]].map(([n, name, cap]) => {
    const herbDone = state.herb >= n, alchDone = state.alchemy >= n, bothDone = herbDone && alchDone;
    const status = `Herbalism ${herbDone ? '✓' : '—'} · Alchemy ${alchDone ? '✓' : '—'}`;
    return `<article class="checkpoint ${bothDone ? 'passed' : ''}"><strong>${n}</strong><div><h3>${name} training</h3><p>Train at ${n} · next cap ${cap}</p><small class="checkpoint-status">${status}</small></div></article>`;
  }).join('');

  const secBox = $('#secondaryUnlocks');
  if (secBox && typeof secondaryRankUnlocks !== 'undefined') {
    secBox.innerHTML = `<div class="secondary-unlocks-head"><span class="eyebrow">HORDE SECONDARY RANK UNLOCKS</span></div><div class="checkpoint-grid">${secondaryRankUnlocks.map(item => {
      const skill = state[item.key] || 0;
      const expDone = skill >= 125, artDone = skill >= 225;
      return `<article class="checkpoint secondary-unlock ${artDone ? 'passed' : ''}"><div><h3>${item.name}</h3><p><b>125 · Expert ${expDone ? '✓' : ''}</b> — ${item.expert}</p><p><b>225 · Artisan ${artDone ? '✓' : ''}</b> — ${item.artisan}</p></div></article>`;
    }).join('')}</div>`;
  }

  renderChart();
}

function renderChart() {
  setChartContext();
  if (tab === 'alchemy') return renderAlchemyGuide();
  if ((tab === 'fishing' || tab === 'cooking' || tab === 'firstAid') && typeof renderSecondaryGuide === 'function') {
    return renderSecondaryGuide(tab);
  }
  const q = $('#search').value.trim().toLowerCase();
  const filtered = routes.filter(r => (!$('#currentOnly').checked || current(r)) && matchesHerbRoute(r, q));
  $('#chart').innerHTML = filtered.length
    ? `<div class="table-scroll"><table><thead><tr><th>HERBALISM SKILL</th><th>WHERE TO GO</th><th>HERBS TO LOOK FOR</th><th>ALCHEMY PRIORITY</th></tr></thead><tbody>${filtered.map(r => `<tr class="${current(r) ? 'current' : ''}"><td><span class="skill">${r.lo}–${r.hi}</span><span class="row-label">${current(r) ? '◆ YOUR BRACKET' : state.herb >= r.hi ? 'PAST BRACKET' : 'UPCOMING'}</span></td><td class="zone">${r.zone}<small>${r.alt}</small></td><td><div class="herbs">${r.herbs.map(([n, v]) => `<span class="herb-chip">${n}<b>${v}</b></span>`).join('')}</div></td><td class="keep">${r.priority.length ? '<strong>★ ' + r.priority.join(', ') + '</strong>' : '✓ ' + r.other.join(', ')}</td></tr>`).join('')}</tbody></table></div>`
    : '<div class="empty">No matching brackets. Try another herb or zone, or turn off the current-bracket filter.</div>';
}

const skillInputs = [
  ['#herbSkill', 'herb', clamp],
  ['#alchemySkill', 'alchemy', clamp],
  ['#fishingSkill', 'fishing', clampSecondary],
  ['#cookingSkill', 'cooking', clampSecondary],
  ['#firstAidSkill', 'firstAid', clampSecondary]
];
for (const [selector, key, clampFn] of skillInputs) {
  const input = $(selector);
  if (!input) continue;
  input.value = state[key];
  input.addEventListener('change', e => {
    state[key] = clampFn(e.target.value);
    e.target.value = state[key];
    save();
    render();
  });
}

$('#search').addEventListener('input', renderChart);
$('#currentOnly').addEventListener('change', renderChart);

const tabOrder = [
  ['herb', '#herbTab'],
  ['alchemy', '#alchemyTab'],
  ['fishing', '#fishingTab'],
  ['cooking', '#cookingTab'],
  ['firstAid', '#firstAidTab']
];
for (const [key, sel] of tabOrder) {
  const btn = $(sel);
  if (btn) btn.onclick = () => { tab = key; renderChart(); };
}
document.querySelectorAll('[role=tab]').forEach(b => b.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    const idx = tabOrder.findIndex(([key]) => key === tab);
    const next = (idx + (e.key === 'ArrowRight' ? 1 : tabOrder.length - 1)) % tabOrder.length;
    tab = tabOrder[next][0];
    renderChart();
    $(tabOrder[next][1])?.focus?.();
  }
}));

const navLinks = [...document.querySelectorAll('.nav')];
function setActiveNav(hash) {
  const target = hash || '#professions';
  for (const link of navLinks) {
    link.classList?.toggle('active', link.getAttribute?.('href') === target);
  }
}
for (const link of navLinks) {
  link.addEventListener?.('click', () => setActiveNav(link.getAttribute?.('href')));
}
if (typeof window !== 'undefined' && window.addEventListener && navLinks.length) {
  window.addEventListener('hashchange', () => setActiveNav(window.location.hash));
  window.addEventListener('scroll', () => {
    const sections = ['#milestones', '#route-maps', '#secondary', '#professions'];
    const y = window.scrollY + 140;
    for (const id of sections) {
      const el = $(id);
      if (el && el.offsetTop <= y) { setActiveNav(id); break; }
    }
  }, {passive: true});
}

render();
if (!storageOK) $('#saveStatus').textContent = 'Storage unavailable — progress lasts this visit';
