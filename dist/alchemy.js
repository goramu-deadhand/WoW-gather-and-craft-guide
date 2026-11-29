/* Forever recipe materials/colors: wowfdb.com/professions/alchemy/recipes/
   Leveling baseline: wow-professions.com/forever/alchemy-leveling-guide
   Market commentary is a use-based inference, not observed AH sales. */
const alchemyRoutes=[
  {lo:1,hi:10,name:'Elixir of Minor Force',mats:[['Silverleaf',1],['Empty Vial',1]],yellow:10,green:12,gray:15,learn:'Learned with Alchemy',why:'Simple opening recipe; stop at 10.',market:'Leveling stock. Low-level buff with a narrow audience; compare selling Silverleaf instead.'},
  {lo:10,hi:55,name:'Elixir of Minor Defense',mats:[['Silverleaf',1],['Peacebloom',1],['Empty Vial',1]],yellow:55,green:75,gray:95,learn:'Learned with Alchemy',why:'Uses plentiful starter herbs.',market:'Leveling stock. Try a small listing for new characters; do not expect every leveling craft to sell.'},
  {lo:55,hi:65,name:'Minor Mana Potion',mats:[['Mageroyal',1],['Peacebloom',1],['Empty Vial',1]],yellow:65,green:85,gray:105,learn:'Check your Alchemy trainer',why:'Short bridge before Fortitude.',market:'Consumable candidate. Low-level mana users are a possible audience; test a small batch.'},
  {lo:65,hi:90,name:'Elixir of Minor Fortitude',mats:[['Earthroot',2],['Peacebloom',1],['Empty Vial',1]],yellow:80,green:100,gray:120,learn:'Check your Alchemy trainer',why:'Yellow from 80; budget extra crafts.',market:'Leveling stock. Basic buff; herb sales may be easier. Swiftness is a market alternative if you know its recipe.'},
  {lo:90,hi:120,name:'Elixir of Wisdom',mats:[['Mageroyal',1],['Briarthorn',2],['Empty Vial',1]],yellow:120,green:140,gray:160,learn:'Check your Alchemy trainer',why:'Steady leveling until 120.',market:'Crafting niche. Used in Gloves of Meditation; check demand from tailors as well as low-level casters.'},
  {lo:120,hi:165,name:'Lesser Mana Potion',mats:[['Mageroyal',1],['Stranglekelp',1],['Empty Vial',1]],yellow:145,green:165,gray:185,learn:'Check your Alchemy trainer',why:'Herb-only path. Yellow from 145; Fire Oil into Fire Power is an alternative if fish are cheaper.',market:'Consumable candidate. Useful to leveling mana users. Compare ingredient value with finished potions.'},
  {lo:165,hi:195,name:'Mana Potion',mats:[['Stranglekelp',1],['Kingsblood',1],['Leaded Vial',1]],yellow:180,green:200,gray:220,learn:'Check your Alchemy trainer',why:'Yellow from 180; allow more than one craft per point.',market:'Consumable candidate. Leveling casters and healers may buy. Free Action or Lesser Invisibility can be worth testing in their skill windows.'},
  {lo:195,hi:235,name:'Nature Protection Potion',mats:[['Liferoot',1],['Stranglekelp',1],['Leaded Vial',1]],yellow:210,green:230,gray:250,learn:'Vendor recipe; e.g. Glyx Brewright (Booty Bay). Check stock in game.',why:'Yellow from 210, green from 230. The last five points can be expensive.',market:'Encounter-dependent niche. Demand depends on nature-damage content. Test sales before committing your whole batch.'},
  {lo:235,hi:265,name:'Elixir of Greater Intellect',mats:[['Blindweed',1],['Khadgar’s Whisker',1],['Crystal Vial',1]],yellow:250,green:270,gray:290,learn:'Check your Alchemy trainer',why:'Herb-only route; yellow from 250. Stonescale Oil is another path if preparing defense elixirs.',market:'Caster-buff candidate. Check competing buff options and current listings. Farmed herbs still have a resale value.'},
  {lo:265,hi:300,name:'Superior Mana Potion',mats:[['Sungrass',2],['Blindweed',2],['Crystal Vial',1]],yellow:275,green:295,gray:315,learn:'Vendor recipe: Algernon (Undercity); check stock in game.',why:'Herb-only finish; yellow from 275, green from 295. Compare with the defense-elixir option below.',market:'Consumable candidate. Higher-level mana users are a plausible repeat audience; that is not a guarantee of profit.'}
];
const alchemyMarketOptions=[
  {lo:60,hi:90,name:'Swiftness Potion',mats:[['Swiftthistle',1],['Briarthorn',1],['Empty Vial',1]],note:'Recipe item required. Mobility use makes it a PvP/travel candidate. Yellow from 90; test prices before paying for the recipe.'},
  {lo:130,hi:150,name:'Fire Oil',mats:[['Firefin Snapper',2],['Empty Vial',1]],yield:2,note:'Reagent path. Keep 30 oils if making Fire Power at 150; compare fish cost with the herb-only mana route.'},
  {lo:150,hi:165,name:'Elixir of Fire Power',mats:[['Fire Oil',2],['Kingsblood',1],['Leaded Vial',1]],note:'Fire-caster niche. Uses the oils from 130–150. A specialization-dependent market; price a small lot first.'},
  {lo:150,hi:175,name:'Free Action Potion',mats:[['Blackmouth Oil',2],['Stranglekelp',1],['Leaded Vial',1]],note:'Recipe item required. PvP/control-immunity candidate. Include oil production or purchase cost; yellow from 175.'},
  {lo:165,hi:185,name:'Lesser Invisibility Potion',mats:[['Fadeleaf',1],['Wild Steelbloom',1],['Leaded Vial',1]],note:'Trainer recipe to check. Skip/escape utility may attract buyers. Yellow from 185; compare against Mana Potion.'},
  {lo:250,hi:260,name:'Stonescale Oil',mats:[['Stonescale Eel',1],['Leaded Vial',1]],yield:2,note:'Reagent path. Keep oils for the defense recipe at 265. Check fish prices; do not count retained oils as AH revenue.'},
  {lo:265,hi:300,name:'Elixir of Greater Defense',mats:[['Stonescale Oil',2],['Sungrass',1],['Crystal Vial',1]],note:'Tank-buff candidate. The teaching item is named Recipe: Elixir of Superior Defense (Kor’geld, Orgrimmar). Compare oil costs with Superior Mana Potion.'}
];
const alchemyUiState={recipeIndex:null,sales:{},prices:{},cut:'5',optionsOpen:false};

function alchemyBracket(skill){return alchemyRoutes.find(r=>skill>=r.lo&&(skill<r.hi||r.hi===300));}
function matchesAlchemyRoute(r,q){
  if(!q)return true;
  const text=[`${r.lo}-${r.hi}`,`${r.lo}–${r.hi}`,r.name,r.learn,r.why,r.market,...r.mats.map(([name])=>name)].join(' ').toLowerCase();
  return text.includes(q);
}
function matchesAlchemyOption(r,q){
  if(!q)return true;
  const text=[`${r.lo}-${r.hi}`,`${r.lo}–${r.hi}`,r.name,r.note,...r.mats.map(([name])=>name)].join(' ').toLowerCase();
  return text.includes(q);
}
function setChartContext(){
  const tabMeta={
    herb:{id:'herbTab',placeholder:'Search herbs or zones…',foot:'Numbers beside herbs are the minimum gathering skill. Brackets refer to profession skill, not character level. Herbs listed across a bracket may require different zones.'},
    alchemy:{id:'alchemyTab',placeholder:'Search crafts or ingredients…',foot:'Alchemy skill brackets. Materials include vials; outputs are one item unless noted. Check recipe availability and skill colors in game.'},
    fishing:{id:'fishingTab',placeholder:'Search waters or fish…',foot:'Fishing water brackets follow the Classic baseline. If a fish gets away you gain no skill-up — use lures when pushing into higher waters.'},
    cooking:{id:'cookingTab',placeholder:'Search dishes or ingredients…',foot:'Cooking brackets pair naturally with Fishing. Verify Forever recipe tweaks, bonus XP food buffs, and Camping perks in game.'},
    firstAid:{id:'firstAidTab',placeholder:'Search bandages or cloth…',foot:'First Aid bandage brackets follow the Classic baseline. In WoW Forever, check your trainer for integrated healing potions and remedies.'}
  };
  const active=tabMeta[tab]||tabMeta.herb;
  for(const [key,meta]of Object.entries(tabMeta)){const btn=$('#'+meta.id);if(btn)btn.setAttribute('aria-selected',key===tab);}
  $('#chart').setAttribute('aria-labelledby',active.id);
  $('#search').placeholder=active.placeholder;
  $('.filterline > span').hidden=tab!=='herb';
  $('.guide .table-foot').textContent=active.foot;
}
function renderAlchemyGuide(){
  const q=$('#search').value.trim().toLowerCase(),skill=state.alchemy;
  const current=alchemyBracket(skill);
  const rows=alchemyRoutes.filter(r=>(!$('#currentOnly').checked||r===current)&&matchesAlchemyRoute(r,q));
  const marketRows=alchemyMarketOptions.filter(r=>matchesAlchemyOption(r,q));
  const materials=r=>r.mats.map(([name,count])=>`${count} × ${name}`).join(' · ');
  $('#chart').innerHTML=`<div class="alchemy-intro"><h3>${skill===300?'Alchemy mastered':`Your next craft: ${current.name}`}</h3><p>${skill===300?'Use the market notes to choose what to produce next.':`Alchemy ${skill} · Suggested bracket ${current.lo}–${current.hi}. ${current.why}`}</p><p>Default choices favor accessible ingredients and your Herbalism pairing. They are not proven cheapest on your AH. Make a few at a time; yellow and green recipes can fail to give a skill point.</p></div>
  ${rows.length?`<div class="table-scroll"><table class="alchemy-table"><thead><tr><th>ALCHEMY SKILL</th><th>LEVELING CRAFT</th><th>MATERIALS PER CRAFT</th><th>AH POTENTIAL · ESTIMATED</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r===current?'current':''}"><td><span class="skill">${r.lo}–${r.hi}</span><span class="row-label">${r===current?'◆ YOUR BRACKET':skill>=r.hi?'PAST BRACKET':'UPCOMING'}</span></td><td class="zone">${r.name}<small>${r.learn}</small><small>${r.why}</small><small class="skill-colors">Yellow ${r.yellow} · Green ${r.green} · Gray ${r.gray}</small></td><td><div class="herbs">${r.mats.map(([name,n])=>`<span class="herb-chip">${name}<b>×${n}</b></span>`).join('')}</div></td><td class="alchemy-market">${r.market}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No matching crafts. Try a recipe or ingredient, or turn off the current-bracket filter.</div>'}
  <details class="alchemy-options"${alchemyUiState.optionsOpen?' open':''}><summary>Market candidates &amp; alternative leveling paths</summary><p>These are optional substitutions in the listed skill windows, not a continuous leveling route. Recipe ownership and prices can change the best choice.</p>${marketRows.length?marketRows.map(r=>`<article><strong>${r.lo}–${r.hi} · ${r.name}${r.yield?' · makes '+r.yield:''}</strong><p>${materials(r)}</p><p>${r.note}</p></article>`).join(''):'<p>No optional recipes match your search.</p>'}</details>
  <div class="craft-pricing"><h3>Is this craft worth listing?</h3><p>Enter your AH prices in gold per item (0.25 = 25 silver). Include the resale value of herbs you gathered. This estimates margin per craft, not sales speed or cost per skill point.</p><label>Craft<select id="priceRecipe"></select></label><div id="priceMaterials"></div><div class="price-controls"><label>Sale price per crafted item (gold)<input id="priceSale" type="number" min="0" step="0.0001" placeholder="Enter price"></label><label>AH cut assumption (%)<input id="priceCut" type="number" min="0" max="100" step="0.1" value="5"></label></div><p id="priceResult" role="status">Enter every material price and the sale price to compare.</p><small>The 5% cut is an editable assumption. Excludes deposits, failed listings, and recipe purchase costs. Oils use their listed output quantity.</small></div>
  <div class="alchemy-sources"><a href="https://www.wow-professions.com/forever/alchemy-leveling-guide" target="_blank" rel="noopener">Forever leveling baseline ↗</a><a href="https://wowfdb.com/professions/alchemy/recipes/" target="_blank" rel="noopener">Forever recipe materials &amp; skill colors ↗</a><p>Checked November 16, 2026. The leveling guide is beta-based; confirm recipes with your trainer. AH commentary is inferred from item uses, with no live price or sales feed. “Current bracket” uses your Alchemy skill.</p></div>`;

  const details=$('.alchemy-options');
  if(details?.addEventListener)details.addEventListener('toggle',()=>{alchemyUiState.optionsOpen=!!details.open;});

  const options=[...alchemyRoutes,...alchemyMarketOptions],select=$('#priceRecipe');
  options.forEach((r,i)=>{const option=document.createElement('option');option.value=String(i);option.textContent=r.name;select.append(option);});
  const selectedIndex=alchemyUiState.recipeIndex!==null&&options[alchemyUiState.recipeIndex]?alchemyUiState.recipeIndex:alchemyRoutes.indexOf(current);
  select.value=String(selectedIndex);
  const saleInput=$('#priceSale'),cutInput=$('#priceCut');
  cutInput.value=alchemyUiState.cut;

  function activeRecipe(){return options[Number(select.value)]||options[0];}
  function calculate(){
    const r=activeRecipe();
    const prices=r.mats.map(([name],i)=>{const v=$('#materialPrice'+i).value;alchemyUiState.prices[name]=v;return v;});
    const sale=saleInput.value,cut=cutInput.value;
    alchemyUiState.sales[r.name]=sale;
    alchemyUiState.cut=cut;
    if([...prices,sale,cut].some(v=>v==='')){$('#priceResult').textContent='Enter every material price and the sale price to compare.';return;}
    const result=craftMargin(r,prices.map(Number),Number(sale),Number(cut));
    if(!result){$('#priceResult').textContent='Use nonnegative prices and an AH cut between 0 and 100%.';return;}
    $('#priceResult').textContent=`Materials ${result.cost.toFixed(4)}g · Net sale ${result.net.toFixed(4)}g · ${result.margin>=0?'Estimated margin':'Estimated loss'} ${result.margin.toFixed(4)}g per craft. ${result.margin>0?'Test a small batch before scaling up.':'Consider selling ingredients instead.'}`;
  }
  function priceInputs(){
    const r=activeRecipe();
    $('#priceMaterials').innerHTML=r.mats.map(([name,n],i)=>`<label>${name} ×${n}<input class="material-price" id="materialPrice${i}" type="number" min="0" step="0.0001" placeholder="Gold per item" aria-label="${name} price in gold"></label>`).join('');
    saleInput.value=alchemyUiState.sales[r.name]??'';
    for(let i=0;i<r.mats.length;i++){
      const input=$('#materialPrice'+i);
      input.value=alchemyUiState.prices[r.mats[i][0]]??'';
      input.addEventListener('input',calculate);
    }
    calculate();
  }
  select.addEventListener('change',()=>{alchemyUiState.recipeIndex=Number(select.value);priceInputs();});
  saleInput.addEventListener('input',calculate);
  cutInput.addEventListener('input',calculate);
  priceInputs();
}
function craftMargin(recipe,prices,sale,cut){if(prices.length!==recipe.mats.length||[...prices,sale,cut].some(n=>!Number.isFinite(n)||n<0)||cut>100)return null;const cost=recipe.mats.reduce((sum,[,n],i)=>sum+n*prices[i],0),net=sale*(recipe.yield||1)*(1-cut/100);return{cost,net,margin:net-cost};}
