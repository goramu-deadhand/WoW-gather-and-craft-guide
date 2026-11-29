/* Map artwork and route overlays: WoW-Professions. See assets/maps/SOURCES.md. */
const herbMapCatalog = {
  durotar:{name:'Durotar',herbs:['Peacebloom','Silverleaf','Earthroot'],tested:true},
  'silverpine-forest':{name:'Silverpine Forest',herbs:['Mageroyal','Briarthorn','Stranglekelp'],tested:true},
  'hillsbrad-foothills':{name:'Hillsbrad Foothills',herbs:['Bruiseweed','Wild Steelbloom','Stranglekelp','Kingsblood','Liferoot'],tested:true},
  'stonetalon-mountains':{name:'Stonetalon Mountains',herbs:['Bruiseweed','Wild Steelbloom','Stranglekelp','Kingsblood','Liferoot'],tested:true},
  'stranglethorn-vale':{name:'Stranglethorn Vale',herbs:['Kingsblood','Liferoot','Fadeleaf','Goldthorn','Khadgar’s Whisker'],tested:false},
  'arathi-highlands':{name:'Arathi Highlands',herbs:['Kingsblood','Liferoot','Fadeleaf','Goldthorn','Khadgar’s Whisker'],tested:false},
  tanaris:{name:'Tanaris',herbs:['Purple Lotus','Firebloom'],tested:false},
  'searing-gorge':{name:'Searing Gorge',herbs:['Purple Lotus','Firebloom'],tested:false},
  'the-hinterlands':{name:'The Hinterlands',herbs:['Sungrass','Purple Lotus','Ghost Mushroom','Golden Sansam'],tested:false},
  felwood:{name:'Felwood',herbs:['Sungrass','Gromsblood','Golden Sansam','Dreamfoil','Mountain Silversage','Plaguebloom'],tested:false}
};
function mapsForHerb(name){return Object.entries(herbMapCatalog).filter(([,map])=>map.herbs.includes(name));}
(() => {
  const allHerbs=[...new Map(routes.flatMap(r=>r.herbs).map(h=>[h[0],h])).values()].sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0]));
  const section=document.createElement('section');section.id='route-maps';section.className='route-maps';
  section.innerHTML=`<div class="section-heading"><div><div class="eyebrow">SCOUT YOUR GATHERING RUN</div><h2>Herb route maps</h2></div><span class="edition">HORDE &amp; CONTESTED ZONES</span></div>
  <p class="map-intro">Choose an herb, then a zone to see a suggested gathering circuit. These mixed-herb routes pass through areas where the selected herb can grow; nodes are not guaranteed.</p>
  <div class="map-controls"><label for="mapHerb">HERB<select id="mapHerb"></select></label><label for="mapZone">FARMING ZONE<select id="mapZone"></select></label><button type="button" id="mapMySkill">Choose for my skill</button></div>
  <div class="map-heading"><div><h3 id="mapTitle"></h3><p id="mapSkill" role="status"></p></div><button type="button" id="expandMap">View full-size map ↗</button></div>
  <figure class="route-figure"><img id="routeMapImage" alt="" width="1002" height="668" loading="lazy"><p id="mapImageError" hidden>Map unavailable. Use the source guide linked below.</p><figcaption id="mapCaption"></figcaption></figure>
  <div class="map-source"><span id="mapConfidence"></span><a href="https://www.wow-professions.com/forever/herbalism-leveling-guide" target="_blank" rel="noopener">Maps &amp; route guide: WoW-Professions ↗</a></div>
  <p class="map-caveat">A route’s efficiency depends on other gatherers, your movement speed, and respawns. High-level routes use the Classic baseline and are not verified on Forever by the source author. Cartography © Blizzard Entertainment; route annotations by WoW-Professions.</p>
  <p class="map-caveat">No verified route map from this source yet for Grave Moss, Arthas’ Tears, Blindweed, or Icecap. They remain listed in your profession chart.</p>
  <dialog id="mapDialog" aria-labelledby="mapDialogTitle"><div class="map-dialog-bar"><h3 id="mapDialogTitle"></h3><button type="button" id="closeMap">Close map ✕</button></div><img id="largeRouteMap" alt=""></dialog>`;
  document.querySelector('#milestones').before(section);
  const herbSelect=document.querySelector('#mapHerb'),zoneSelect=document.querySelector('#mapZone');
  const available=allHerbs.filter(([name])=>mapsForHerb(name).length);
  for(const [name,skill]of available){const option=document.createElement('option');option.value=name;option.textContent=`${name} · skill ${skill}`;herbSelect.append(option);}
  let saved={};try{saved=JSON.parse(localStorage.getItem('horde-route-map')||'{}')||{};}catch{}
  if(available.some(([name])=>name===saved.herb))herbSelect.value=saved.herb;
  function saveChoice(){try{localStorage.setItem('horde-route-map',JSON.stringify({herb:herbSelect.value,zone:zoneSelect.value}));}catch{}}
  function updateImage(){
    const map=herbMapCatalog[zoneSelect.value],herb=herbSelect.value,minimum=allHerbs.find(([name])=>name===herb)[1];
    const skill=Number(document.querySelector('#herbSkill').value),title=`${herb} — ${map.name}`;
    document.querySelector('#mapTitle').textContent=title;
    document.querySelector('#mapSkill').textContent=`Requires Herbalism ${minimum} · Your skill: ${skill}${skill<minimum?' · Not gatherable yet':''}`;
    const image=document.querySelector('#routeMapImage');image.hidden=false;document.querySelector('#mapImageError').hidden=true;image.src=`assets/maps/${zoneSelect.value}.webp`;image.alt=`${map.name} map with a suggested herbalism route for ${herb}`;
    document.querySelector('#mapCaption').textContent=`Also shown along this zone’s mixed-herb circuit: ${map.herbs.filter(n=>n!==herb).join(', ')}.`;
    document.querySelector('#mapConfidence').textContent=map.tested?'Early route · source author tested in Forever beta':'High-level route · Classic baseline';
    saveChoice();
  }
  function updateZones(preferred){zoneSelect.replaceChildren();for(const [key,map]of mapsForHerb(herbSelect.value)){const option=document.createElement('option');option.value=key;option.textContent=map.name;zoneSelect.append(option);}if(mapsForHerb(herbSelect.value).some(([key])=>key===preferred))zoneSelect.value=preferred;updateImage();}
  herbSelect.addEventListener('change',()=>updateZones());zoneSelect.addEventListener('change',updateImage);
  document.querySelector('#mapMySkill').addEventListener('click',()=>{const skill=Number(document.querySelector('#herbSkill').value);herbSelect.value=available.filter(([,min])=>min<=skill).at(-1)?.[0]||available[0][0];updateZones();});
  document.querySelector('#herbSkill').addEventListener('change',updateImage);
  const dialog=document.querySelector('#mapDialog');document.querySelector('#expandMap').addEventListener('click',()=>{const source=document.querySelector('#routeMapImage'),large=document.querySelector('#largeRouteMap');large.src=source.src;large.alt=source.alt;document.querySelector('#mapDialogTitle').textContent=document.querySelector('#mapTitle').textContent;dialog.showModal();});document.querySelector('#closeMap').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  document.querySelector('#routeMapImage').addEventListener('error',e=>{e.target.hidden=true;document.querySelector('#mapImageError').hidden=false;});
  updateZones(saved.zone);
})();
