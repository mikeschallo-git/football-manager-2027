/* Kaufketten: echte Käufe statt Vermögensgrenzen, Kommunikation und Migration. */
const assert=require("node:assert/strict"), E=require("../web/engine"), M=E.Manager, fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const copy=x=>JSON.parse(JSON.stringify(x));
const s=E.newGame(9),m=s.manager,ids=()=>M.availableAssets(m).map(a=>a.id);
assert.deepEqual(ids(),["compact","flat"]);
m.cash=1e9;M.levelUp(m);
assert.deepEqual(ids(),["compact","flat"]);assert.equal(M.pendingUnlock(m),null);
assert.throws(()=>M.buy(s,"touring"));assert.throws(()=>M.buy(s,"sports"));
M.buy(s,"compact");assert.equal(M.pendingUnlock(m),"touring");assert(!ids().includes("touring"));assert(!ids().includes("sports"));
const pending=E.upgrade(copy(s));assert(E.isSave(pending));assert.equal(M.pendingUnlock(pending.manager),"touring");
M.revealNext(s);assert(ids().includes("touring"));assert(!ids().includes("sports"));
M.sell(s,"compact");assert(ids().includes("touring"));M.buy(s,"compact");assert.equal(M.pendingUnlock(m),null);
M.buy(s,"touring");assert.equal(M.pendingUnlock(m),"sports");M.revealNext(s);
assert(ids().includes("sports"));assert(!ids().includes("supercar"));
M.buy(s,"flat");assert.deepEqual(m.assetUnlocks,["house","academy"]);
M.revealNext(s);assert(ids().includes("house"));assert(!ids().includes("academy"));M.revealNext(s);
assert(ids().includes("academy"));assert(E.isSave(copy(s)));
const invalid=copy(s);invalid.manager.assetUnlocks=["flat"];assert(!E.isSave(invalid));
const invalid2=copy(s);invalid2.manager.purchases=["sports"];assert(!E.isSave(invalid2));
const legacy=copy(s);delete legacy.manager.purchases;delete legacy.manager.assetUnlocks;
assert(E.isSave(legacy));const upgraded=E.upgrade(legacy);
assert(upgraded.manager.purchases.includes("compact"));assert(upgraded.manager.purchases.includes("touring"));assert.equal(M.pendingUnlock(upgraded.manager),null);
assert(M.availableAssets(upgraded.manager).some(a=>a.id==="sports"));
const sold=E.newGame(9);delete sold.manager.purchases;delete sold.manager.assetUnlocks;sold.manager.ledger=[{label:"Verkauf: "+M.byId("compact").name,amount:10500,season:1,round:0}];E.upgrade(sold);assert(M.availableAssets(sold.manager).some(a=>a.id==="touring"));
// Bank balance alone never triggers an announcement.
const pay=E.newGame(0);pay.manager.cash=1e9;pay.round=1;pay.lastResult={home:0,away:1,hg:0,ag:0};M.tick(pay,1,false);assert.equal(M.pendingUnlock(pay.manager),null);
assert.deepEqual(M.availableAssets(pay.manager).map(a=>a.id),["compact","flat"]);
// Verify UI states, artwork mapping and persistence after an interrupted popup.
const web=path.join(__dirname,"../web"),key="flutlicht-spielstand-v1";
function browser(initial){
  const store=new Map([[key,JSON.stringify(initial)]]),listeners={},app={innerHTML:"",addEventListener(type,fn){listeners[type]=fn}};
  const sandbox={document:{getElementById:()=>app},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},navigator:{},location:{protocol:"file:"},Intl,console,URL,Blob,confirm:()=>true,scrollTo(){}};
  sandbox.window=sandbox;const ctx=vm.createContext(sandbox);
  for(const name of ["manager.js","engine.js","app.js"])vm.runInContext(fs.readFileSync(path.join(web,name),"utf8"),ctx);
  const click=dataset=>listeners.click({target:{closest:()=>({dataset,disabled:false})}});
  return {app,click,state:()=>JSON.parse(store.get(key))};
}
function noFuture(html,visible){
  for(const a of M.CATALOG.filter(a=>!visible.includes(a.id))){
    assert(!html.includes("<h3>"+a.name+"</h3>"));
    assert(!html.includes('data-private-buy="'+a.id+'"'));
    assert(!html.includes("Illustration: "+a.name));
  }
}
const fresh=browser(E.newGame(9));fresh.click({action:"continue"});fresh.click({page:"private"});fresh.click({privateTab:"assets"});
assert(fresh.app.innerHTML.includes("Deine Entdeckungen"));assert(fresh.app.innerHTML.includes("Illustration: "+M.byId("compact").name));noFuture(fresh.app.innerHTML,["compact","flat"]);
assert(!fresh.app.innerHTML.includes('data-private-filter="Geschäft"'));
fresh.click({privateBuy:"compact"});
assert(fresh.app.innerHTML.includes('id="unlock-title">'+M.byId("touring").name));
assert(fresh.app.innerHTML.includes("Illustration: "+M.byId("touring").name));
noFuture(fresh.app.innerHTML,["compact","flat","touring"]);
assert(fresh.app.innerHTML.includes(' inert>'));fresh.click({page:"market"});assert(fresh.app.innerHTML.includes('id="unlock-title"'));
const resumed=browser(fresh.state());resumed.click({action:"continue"});assert(resumed.app.innerHTML.includes('id="unlock-title">'+M.byId("touring").name));
resumed.click({privateAction:"unlock-explore"});assert(!resumed.app.innerHTML.includes('id="unlock-title"'));
assert(resumed.app.innerHTML.includes('data-private-buy="touring"'));noFuture(resumed.app.innerHTML,["compact","flat","touring"]);
resumed.click({privateSell:"compact"});assert(resumed.app.innerHTML.includes('data-private-buy="touring"'));
assert.deepEqual(resumed.state().manager.assetUnlocks,[]);assert(E.isSave(resumed.state()));
const again=browser(resumed.state());again.click({action:"continue"});assert(!again.app.innerHTML.includes('id="unlock-title"'));
console.log("Kaufketten, geheim gehaltene Nachfolger, Bilder, Kaufdialog, Neustart, Verkäufe und Migration geprüft.");
