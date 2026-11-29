const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
  constructor(){this.children=[];this.listeners={};this._value='';this.textContent='';this.hidden=false;}
  set value(v){this._value=String(v)}get value(){return this._value||this.children[0]?.value||''}
  append(option){this.children.push(option)}before(){}replaceChildren(){this.children=[];this._value=''}
  addEventListener(event,fn){this.listeners[event]=fn}showModal(){this.open=true}close(){this.open=false}
}
const nodes=new Map(),get=s=>{if(!nodes.has(s))nodes.set(s,new Element());return nodes.get(s)};
get('#herbSkill').value=31;
const context=vm.createContext({document:{createElement:()=>new Element(),querySelector:get},localStorage:{getItem:()=>null,setItem(){}},console});
const app=fs.readFileSync('dist/app.js','utf8');vm.runInContext(app.slice(0,app.indexOf('const $')),context);
vm.runInContext(fs.readFileSync('dist/route-maps.js','utf8'),context);
assert.equal(get('#mapHerb').children.length,22);
assert.equal(get('#mapZone').value,'durotar');assert.match(get('#routeMapImage').src,/durotar.webp$/);
get('#mapHerb').value='Goldthorn';get('#mapHerb').listeners.change();assert.equal(get('#mapZone').children.length,2);assert.match(get('#mapSkill').textContent,/Not gatherable yet/);
get('#mapZone').value='arathi-highlands';get('#mapZone').listeners.change();assert.match(get('#routeMapImage').src,/arathi-highlands.webp$/);
get('#mapMySkill').listeners.click();assert.equal(get('#mapHerb').value,'Earthroot');assert.match(get('#routeMapImage').src,/durotar.webp$/);
get('#herbSkill').value=290;get('#mapMySkill').listeners.click();assert.equal(get('#mapHerb').value,'Plaguebloom');assert.match(get('#routeMapImage').src,/felwood.webp$/);
get('#expandMap').listeners.click();assert.equal(get('#mapDialog').open,true);assert.equal(get('#largeRouteMap').src,get('#routeMapImage').src);get('#closeMap').listeners.click();assert.equal(get('#mapDialog').open,false);
get('#expandMap').listeners.click();assert.equal(get('#mapDialog').open,true);get('#mapDialog').listeners.click({target:get('#mapDialog')});assert.equal(get('#mapDialog').open,false);
const catalog=vm.runInContext('herbMapCatalog',context);for(const key of Object.keys(catalog)){const data=fs.readFileSync('dist/assets/maps/'+key+'.webp');assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');}
console.log('Passed: 22 herb choices, zone switching, skill suggestions, locked herbs, full-size dialog, and all 10 local map files.');
