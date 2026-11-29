const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const nodes = new Map();
function node(s) {
  if (!nodes.has(s)) {
    nodes.set(s, {
      value: '', checked: false, style: {}, textContent: '', innerHTML: '', open: false,
      attrs: {}, listeners: {},
      setAttribute(k, v) { this.attrs[k] = v; },
      addEventListener(k, v) { this.listeners[k] = v; },
      append() {}, focus() {}
    });
  }
  return nodes.get(s);
}
const localStorage = {getItem() { return null; }, setItem() {}};
const context = vm.createContext({
  document: {querySelector: node, querySelectorAll: () => [], createElement: () => node('option')},
  localStorage
});
vm.runInContext(fs.readFileSync('dist/alchemy.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('dist/secondary.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('dist/app.js', 'utf8'), context);

assert.equal((node('#chart').innerHTML.match(/<tr class=/g) || []).length, 7);
node('#herbSkill').listeners.change({target: {value: '170'}});
assert.equal(node('#nextZone').textContent, 'Stranglethorn Vale');
assert.match(node('#checkpoints').innerHTML, /Herbalism ✓ · Alchemy —/);
assert.doesNotMatch(node('#checkpoints').innerHTML, /↗/);

node('#currentOnly').checked = true;
node('#currentOnly').listeners.change();
assert.equal((node('#chart').innerHTML.match(/<tr class=/g) || []).length, 1);

node('#search').value = 'not-an-herb';
node('#search').listeners.input();
assert.match(node('#chart').innerHTML, /No matching/);

// Search must not match internal JSON keys like "alt" or "zone"
node('#currentOnly').checked = false;
node('#search').value = 'priority';
node('#search').listeners.input();
assert.match(node('#chart').innerHTML, /No matching/);

node('#search').value = '';
node('#alchemyTab').onclick();
assert.match(node('#chart').innerHTML, /MATERIALS PER CRAFT/);

node('#currentOnly').checked = true;
node('#alchemySkill').listeners.change({target: {value: '103'}});
assert.match(node('#chart').innerHTML, /Your next craft: Elixir of Wisdom/);
assert.equal((node('#chart').innerHTML.match(/<tr class=/g) || []).length, 1);
assert.doesNotMatch(node('#chart').innerHTML, /<td class="zone">Goldthorn/);

// Calculator state persists across search/filter re-renders
node('#materialPrice0').value = '0.1';
node('#materialPrice1').value = '0.2';
node('#materialPrice2').value = '0.01';
node('#priceSale').value = '1';
node('#priceSale').listeners.input();
assert.match(node('#priceResult').textContent, /Estimated margin 0\.4400g/);
node('#search').value = 'Wisdom';
node('#search').listeners.input();
assert.equal(node('#priceSale').value, '1');
assert.match(node('#priceResult').textContent, /Estimated margin 0\.4400g/);

// Alchemy search must not match internal JSON keys like "mats"
node('#currentOnly').checked = false;
node('#search').value = 'mats';
node('#search').listeners.input();
assert.match(node('#chart').innerHTML, /No matching crafts/);

node('#search').value = '';
node('#currentOnly').checked = true;
node('#alchemySkill').listeners.change({target: {value: '120'}});
assert.match(node('#chart').innerHTML, /Your next craft: Lesser Mana Potion/);

node('#search').value = 'Blindweed';
node('#search').listeners.input();
assert.match(node('#chart').innerHTML, /No matching crafts/);
node('#currentOnly').checked = false;
node('#currentOnly').listeners.change();
assert.match(node('#chart').innerHTML, /Elixir of Greater Intellect/);

node('#search').value = '';
node('#herbTab').onclick();
assert.equal((node('#chart').innerHTML.match(/<tr class=/g) || []).length, 7);

node('#herbSkill').listeners.change({target: {value: '999'}});
assert.equal(vm.runInContext('state.herb', context), 300);
assert.match(node('#nextHerbs').textContent, /Black Lotus/);
assert.equal(vm.runInContext('alchemyBracket(300).name', context), 'Superior Mana Potion');

const margin = vm.runInContext('craftMargin(alchemyRoutes[4],[0.1,0.2,0.01],1,5)', context);
assert.equal(margin.cost, 0.51);
assert.ok(Math.abs(margin.margin - 0.44) < 1e-8);
const oil = vm.runInContext('craftMargin(alchemyMarketOptions[1],[0.2,0.01],0.3,5)', context);
assert.ok(Math.abs(oil.net - 0.57) < 1e-8);
assert.equal(vm.runInContext('craftMargin(alchemyRoutes[0],[1,1],1,101)', context), null);

// Secondary professions: Fishing, Cooking, First Aid
assert.match(node('#fishingRank').textContent, /Not learned/);
assert.match(node('#secondaryUnlocks').innerHTML, /Old Man Heming/);
assert.match(node('#secondaryUnlocks').innerHTML, /Wulan/);
assert.match(node('#secondaryUnlocks').innerHTML, /Doctor Gregory Victor/);

node('#fishingSkill').listeners.change({target: {value: '160'}});
node('#fishingTab').onclick();
assert.match(node('#chart').innerHTML, /FISHING SKILL/);
assert.match(node('#chart').innerHTML, /Next fishing waters: Dustwallow Marsh/);
node('#currentOnly').checked = true;
node('#currentOnly').listeners.change();
assert.equal((node('#chart').innerHTML.match(/<tr class=/g) || []).length, 1);
node('#currentOnly').checked = false;
node('#search').value = 'synergy';
node('#search').listeners.input();
assert.match(node('#chart').innerHTML, /No matching fishing/);

node('#search').value = '';
node('#cookingSkill').listeners.change({target: {value: '130'}});
node('#cookingTab').onclick();
assert.match(node('#chart').innerHTML, /COOKING SKILL/);
assert.match(node('#chart').innerHTML, /Curiously Tasty Omelet/);

node('#firstAidSkill').listeners.change({target: {value: '230'}});
node('#firstAidTab').onclick();
assert.match(node('#chart').innerHTML, /FIRST AID SKILL/);
assert.match(node('#chart').innerHTML, /Runecloth Bandage/);
assert.match(node('#chart').innerHTML, /Estimated cloth shopping list/);
assert.match(node('#secondaryUnlocks').innerHTML, /225 · Artisan ✓/);

console.log('Passed: herbalism, alchemy, fishing, cooking, and first aid filtering, bracket boundaries, search without JSON key leaks, calculator persistence, checkpoints, rank unlocks, margins, and skill limits.');
