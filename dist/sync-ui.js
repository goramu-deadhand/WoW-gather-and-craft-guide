(() => {
  const proto = window.location?.protocol;
  const host = window.location?.hostname || '';
  const live = proto === 'http:' && (!host || host === '127.0.0.1' || host === 'localhost');
  const fileView = proto === 'file:';
  if (!live && !fileView) return;
  let refreshing = false, refreshStatus = '';
  let characterTarget = {name: 'Goramu', surname: 'Deadhand'};

  const panel = document.createElement('section');
  panel.className = 'character-sync';
  panel.setAttribute('aria-label', 'Blizzard character sync');
  if (live) {
    panel.innerHTML = '<div><span class="eyebrow">YOUR CHARACTER · NA</span><h2 id="characterName">—</h2><p id="characterSummary">Loading local Armory snapshot…</p><small id="syncTime"></small></div><div class="sync-controls"><label><input id="armoryAuto" type="checkbox" checked> Use Armory profession skills</label><div class="sync-actions"><button id="refreshArmory" type="button">Refresh from Blizzard ↻</button><button id="editCharacter" type="button" class="edit-link">Change character…</button></div><span id="syncHint" role="status">Local updater checks Blizzard every 30 minutes while running.</span></div>'
      + '<form id="characterForm" class="character-form" hidden><label>Character name <input id="charName" type="text" maxlength="40" autocomplete="off"></label><label>Surname <input id="charSurname" type="text" maxlength="40" autocomplete="off"></label><div class="form-buttons"><button type="submit">Save &amp; fetch</button><button type="button" id="charCancel">Cancel</button></div><small id="formError" role="alert"></small></form>';
  } else {
    panel.innerHTML = '<div><span class="eyebrow">YOUR CHARACTER · NA</span><h2 id="characterName">Your character</h2><p id="characterSummary">Loading local Armory snapshot…</p><small id="syncTime"></small></div><div class="sync-controls"><button id="refreshArmory" type="button">Open live local guide ↗</button><span id="syncHint" role="status">Saved-file view. Open the live local guide to fetch from Blizzard on demand.</span></div>';
  }
  panel.innerHTML += '<p id="suggestion" class="suggestion"></p>';
  document.querySelector('.stats').before(panel);

  const refreshButton = document.querySelector('#refreshArmory');
  refreshButton.textContent = live ? 'Refresh from Blizzard ↻' : 'Open live local guide ↗';
  let useArmory = true;
  try { useArmory = localStorage.getItem('horde-armory-auto') !== 'false'; } catch {}
  const toggle = document.querySelector('#armoryAuto');
  if (toggle) toggle.checked = useArmory;

  function targetFullName() {
    return (characterTarget.name || '') + (characterTarget.surname ? ' ' + characterTarget.surname : '');
  }

  function showName() {
    const el = document.querySelector('#characterName');
    if (!el) return;
    const c = window.hordeCharacterSnapshot;
    if (c?.name) {
      el.textContent = c.name;
    } else if (live) {
      el.textContent = targetFullName() || 'Your character';
    } else {
      el.textContent = 'Your character';
    }
  }

  async function loadConfig() {
    try {
      const resp = await fetch('/api/character-config', {method: 'GET', cache: 'no-store'});
      if (!resp.ok) return;
      const data = await resp.json();
      if (data?.name && typeof data.name === 'string') {
        characterTarget = {name: data.name, surname: data.surname ?? data.server ?? ''};
        const n = document.querySelector('#charName'), s = document.querySelector('#charSurname');
        if (n) n.value = characterTarget.name;
        if (s) s.value = characterTarget.surname;
        showName();
      }
    } catch {}
  }

  let lastApplied = '';
  function apply() {
    const c = window.hordeCharacterSnapshot;
    showName();
    if (!c) {
      document.querySelector('#characterSummary').textContent = 'No snapshot yet. Run the local updater to connect.';
      return;
    }
    const find = id => c.professions.find(p => p.id === id);
    const herb = find(182), alchemy = find(171), fishing = find(356), cooking = find(185), firstAid = find(129);
    const summaryParts = [
      `Level ${c.level} ${c.race} ${c.class}`,
      ...(Number.isFinite(c.averageItemLevel) ? [`Item level ${c.averageItemLevel}`] : []),
      `Herbalism ${herb?.skill ?? '—'}/${herb?.cap ?? '—'}`,
      `Alchemy ${alchemy?.skill ?? '—'}/${alchemy?.cap ?? '—'}`,
      ...(fishing ? [`Fishing ${fishing.skill}/${fishing.cap}`] : []),
      ...(cooking ? [`Cooking ${cooking.skill}/${cooking.cap}`] : []),
      ...(firstAid ? [`First Aid ${firstAid.skill}/${firstAid.cap}`] : [])
    ];
    document.querySelector('#characterSummary').textContent = summaryParts.join(' · ');

    const fetched = new Date(c.fetchedAt), age = Date.now() - fetched.getTime();
    const updatedValue = c.armoryUpdatedAt?.iso8601 ?? c.armoryUpdatedAt?.epoch ?? c.armoryUpdatedAt;
    const updated = updatedValue ? new Date(updatedValue) : null;
    const validUpdated = updated && Number.isFinite(updated.getTime());
    document.querySelector('#syncTime').textContent = `Last fetched from Blizzard: ${fetched.toLocaleString()}. Character saved by Blizzard: ${validUpdated ? updated.toLocaleString() : 'time unavailable'}.`;
    const targetName = targetFullName();
    const targetMismatch = live && targetName && c.name && c.name.toLowerCase() !== targetName.toLowerCase();
    document.querySelector('#syncHint').textContent = refreshStatus || (!live
      ? 'Saved-file view. Open the live local guide to fetch from Blizzard on demand. If it is not running, use Start Field Guide.cmd.'
      : targetMismatch
        ? `Showing saved snapshot for ${c.name} while waiting for ${targetName}. Click Refresh from Blizzard to retry.`
        : age > 65 * 60 * 1000
          ? 'Updates are overdue. Click Refresh from Blizzard to request fresh data.'
          : 'Automatically checks Blizzard every 30 minutes while the local guide is running. Refresh from Blizzard requests a new check now.');
    if (validUpdated && Date.now() - updated.getTime() > 2 * 60 * 60 * 1000) {
      document.querySelector('#syncTime').textContent += ' Blizzard\'s character save is over 2 hours old; in-game skills may be newer. Log out of your character to allow Blizzard to update it.';
    }
    const syncedInputs = [
      ['#herbSkill', herb],
      ['#alchemySkill', alchemy],
      ['#fishingSkill', fishing],
      ['#cookingSkill', cooking],
      ['#firstAidSkill', firstAid]
    ];
    if (useArmory && lastApplied !== c.fetchedAt) {
      for (const [selector, p] of syncedInputs) {
        const input = document.querySelector(selector);
        if (p && input) {
          input.value = p.skill;
          input.dispatchEvent(new Event('change', {bubbles: true}));
        }
      }
      lastApplied = c.fetchedAt;
    }
    for (const [selector, p] of syncedInputs) {
      const input = document.querySelector(selector);
      if (input) input.disabled = useArmory && !!p;
    }
    const activeSkill = useArmory && herb ? herb.skill : Number(document.querySelector('#herbSkill').value);
    const zone = document.querySelector('#nextZone').textContent;
    let suggestion = activeSkill >= 300
      ? 'Herbalism mastered. Gather endgame materials and check your learned Alchemy recipes.'
      : `Next: gather in ${zone}. ${document.querySelector('#nextHerbs').textContent}.`;
    if (useArmory && herb && herb.skill >= herb.cap && herb.cap < 300) {
      suggestion = 'Next: visit your Herbalism trainer. You have reached your current skill cap.';
    } else if (useArmory && herb && herb.cap === 75 && herb.skill >= 50) {
      suggestion += ' Train Journeyman before reaching 75.';
    } else if (useArmory && herb && herb.cap === 150 && herb.skill >= 125) {
      suggestion += ' Train Expert before reaching 150.';
    } else if (useArmory && herb && herb.cap === 225 && herb.skill >= 200) {
      suggestion += ' Train Artisan before reaching 225.';
    }
    if (useArmory && alchemy && alchemy.skill === 1) {
      suggestion += ' Your Alchemy is just starting: check your Forever trainer for available recipes before using saved herbs.';
    }
    if (useArmory) {
      const cappedSec = [fishing, cooking, firstAid].filter(p => p && p.skill >= p.cap && p.cap < 300);
      if (cappedSec.length) {
        suggestion += ` Secondary cap reached for ${cappedSec.map(p => p.name).join(', ')} — check Milestones for the next rank unlock.`;
      }
    }
    document.querySelector('#suggestion').textContent = suggestion;
  }

  async function load(refresh = false) {
    if (refreshing) return;
    if (live) {
      refreshing = true;
      if (refresh) {
        refreshButton.disabled = true;
        refreshButton.textContent = 'Checking Blizzard…';
        document.querySelector('#syncHint').textContent = 'Requesting a fresh profile from Blizzard…';
      }
      try {
        const previous = window.hordeCharacterSnapshot;
        const response = await fetch('/api/character', {method: refresh ? 'POST' : 'GET', cache: 'no-store'});
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Blizzard refresh failed.');
        if (!result.snapshot) throw new Error('No profile saved yet. Click Refresh from Blizzard.');
        window.hordeCharacterSnapshot = result.snapshot;
        if (refresh) {
          const summary = c => JSON.stringify([c?.name, c?.level, c?.averageItemLevel, c?.professions, c?.stats]);
          refreshStatus = summary(previous) === summary(result.snapshot)
            ? 'Checked Blizzard successfully. It returned the same character data. If your in-game skills are higher, log out and allow Blizzard time to update.'
            : 'Fetched fresh data from Blizzard and updated the guide.';
        }
        apply();
      } catch (error) {
        refreshStatus = error.message + ' Your previous values have been kept.';
        document.querySelector('#syncHint').textContent = refreshStatus;
      } finally {
        refreshing = false;
        refreshButton.disabled = false;
        refreshButton.textContent = 'Refresh from Blizzard ↻';
      }
    } else {
      const script = document.createElement('script');
      script.src = 'character-data.js?t=' + Date.now();
      script.onload = () => { apply(); script.remove(); };
      script.onerror = () => {
        document.querySelector('#syncHint').textContent = 'Could not read the local snapshot. Run Start Field Guide.cmd to open the live guide.';
        script.remove();
      };
      document.body.append(script);
    }
  }

  const editBtn = document.querySelector('#editCharacter');
  const charForm = document.querySelector('#characterForm');
  if (editBtn && charForm && live) {
    const nameInput = document.querySelector('#charName');
    const surnameInput = document.querySelector('#charSurname');
    const formErr = document.querySelector('#formError');
    const submitBtn = charForm.querySelector?.('button[type="submit"]');
    const cancelBtn = document.querySelector('#charCancel');

    editBtn.onclick = () => {
      if (nameInput) nameInput.value = characterTarget.name;
      if (surnameInput) surnameInput.value = characterTarget.surname;
      if (formErr) formErr.textContent = '';
      if (submitBtn) submitBtn.disabled = false;
      charForm.hidden = false;
      editBtn.hidden = true;
      nameInput?.focus?.();
    };
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        charForm.hidden = true;
        editBtn.hidden = false;
        if (formErr) formErr.textContent = '';
        if (submitBtn) submitBtn.disabled = false;
        editBtn.focus?.();
      };
    }
    charForm.addEventListener('submit', async e => {
      e.preventDefault();
      const name = (nameInput?.value || '').trim();
      const surname = (surnameInput?.value || '').trim();
      if (!name || !surname) {
        if (formErr) formErr.textContent = 'Please enter both character name and surname.';
        return;
      }
      if (submitBtn) submitBtn.disabled = true;
      if (formErr) formErr.textContent = 'Saving…';
      try {
        const resp = await fetch('/api/character-config', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({name, surname}),
          cache: 'no-store'
        });
        const result = await resp.json().catch(() => ({}));
        if (!resp.ok) throw new Error(result.error || 'Could not save character settings.');
        characterTarget = {name: result.name, surname: result.surname ?? result.server ?? ''};
        if (formErr) formErr.textContent = '';
        if (submitBtn) submitBtn.disabled = false;
        charForm.hidden = true;
        editBtn.hidden = false;
        refreshStatus = '';
        document.querySelector('#syncHint').textContent = 'Fetching ' + targetFullName() + ' from Blizzard…';
        await load(true);
      } catch (err) {
        if (formErr) formErr.textContent = err.message + ' Your previous character is still in use.';
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  if (toggle) {
    toggle.addEventListener('change', () => {
      useArmory = toggle.checked;
      lastApplied = '';
      try { localStorage.setItem('horde-armory-auto', String(useArmory)); } catch {}
      apply();
    });
  }
  refreshButton.onclick = () => live ? load(true) : window.location.assign('http://127.0.0.1:8031');
  document.querySelector('#herbSkill').addEventListener('change', () => { if (!useArmory) apply(); });

  async function init() {
    if (live) await loadConfig();
    else showName();
    await load();
  }
  init();
  setInterval(() => { if (live) load(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
