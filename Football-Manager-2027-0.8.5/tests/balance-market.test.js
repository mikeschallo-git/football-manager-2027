const assert=require("node:assert/strict"),E=require("../web/engine"),fs=require("fs"),path=require("path"),vm=require("vm");
const clone=x=>JSON.parse(JSON.stringify(x));
const seed=n=>Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
seed(13579);
const s=E.newGame(9),mine=s.teams[s.clubId];
assert.equal(s.difficulty,"hard");
assert(E.isSave(s));assert.throws(()=>E.setDifficulty(s,"unknown"));
const legacy=clone(s);delete legacy.difficulty;assert(E.isSave(legacy));assert.equal(E.upgrade(legacy).difficulty,"hard");
assert.deepEqual(legacy.teams,s.teams);
const broken=clone(s);broken.difficulty="unknown";assert(!E.isSave(broken));
E.confirmLineup(s);
const odds={};
for(const level of ["classic","hard","expert"]){E.setDifficulty(s,level);odds[level]=E.forecast(s).chance;}
assert(odds.classic>odds.hard&&odds.hard>odds.expert,JSON.stringify(odds));
E.setDifficulty(s,"hard");const best=E.forecast(s).chance;
for(const p of mine.squad.filter(p=>s.lineup.includes(p.id)))p.fitness=55;
assert(E.forecast(s).chance<best);
s.reviewed=false;assert(E.forecast(s).chance<=.30);
for(const p of mine.squad)p.fitness=100;
E.confirmLineup(s);
const opponentPlan=E.matchPlan(s,E.nextGame(s));assert.equal(opponentPlan.length,2);
assert(opponentPlan.every(p=>p.ids.length===11));
E.kickOff(s);assert.throws(()=>E.setDifficulty(s,"expert"));E.liveStep(s);assert(E.isSave(clone(s)));
while(s.live)E.liveStep(s);
assert(E.officeData(s).ledger.some(x=>x.label==="Personal und Vereinsbetrieb"&&x.amount===-E.clubCosts(s)));
assert(E.isSave(s));
console.log("Schwierigkeit, konsistente Prognose, Fitness, 30%-Grenze, Live-Spiel und Betriebskosten geprüft.");

const market=E.newGame(9),club=market.teams[market.clubId];
club.budget=20e6;
const all=E.marketPlayers(market,{sort:"potential-desc"});
assert(all.length>300&&all.every((x,i)=>i===0||x.p.potential<=all[i-1].p.potential));
const filtered=E.marketPlayers(market,{position:"MF",division:"1",minRating:70,minPotential:75,maxAge:25,maxFee:2500000,maxWage:4000,minFitness:90,fitOnly:true,affordable:true,sort:"age-asc"});
assert(filtered.length>0, "test fixture should contain matching players");
assert(filtered.every(({p,t,quote},i)=>p.pos==="MF"&&t.division===1&&p.rating>=70&&p.potential>=75&&p.age<=25&&quote.fee<=2500000&&quote.wage<=4000&&p.fitness>=90&&E.isAvailable(p)&&quote.allowed&&(i===0||p.age>=filtered[i-1].p.age)));
const high=all.find(x=>x.t.division===1&&x.quote.allowed&&x.p.age<35),p=high.p,t=high.t;
const first=high.quote;assert(first.fee>E.value(p));assert(first.wage>E.wage(p));
const compare=E.comparePlayers(p,club.squad[0],null,first.wage);assert.equal(compare.find(x=>x.label==="Gehalt / Spieltag").left,first.wage);
E.toggleWatch(market,p.id);assert(E.marketPlayers(market,{watchedOnly:true}).every(r=>r.p.id===p.id));
market.career.confidence=10;club.budget=first.fee*2;const veto=E.transferQuote(market,p,t.id,3);assert(!veto.allowed&&veto.reason.includes("Vorstand"));
assert.throws(()=>E.trade(market,p.id,t.id,3));assert.equal(club.budget,first.fee*2);
market.career.confidence=70;club.budget=20e6;
const cash=club.budget;E.trade(market,p.id,t.id,3);assert.equal(club.budget,cash-first.fee);assert.equal(p.wage,first.wage);
assert(E.isSave(market));
const offer=E.transferQuote(market,p,t.id,3);assert(offer.allowed);assert(offer.fee<E.value(p));
E.trade(market,p.id,t.id);assert.equal(club.budget,cash-first.fee+offer.fee);
assert(E.isSave(market));assert(!club.squad.some(x=>x.id===p.id));
console.log("Kombinierte Filter, Sortierungen, tatsächliche Angebote, Transferverlust und Vorstands-Veto geprüft.");

// Browser-independent UI interaction regression, using the same click/change handlers.
let raw=null,listeners={},app={innerHTML:"",addEventListener:(k,f)=>listeners[k]=f};
function load(){
  listeners={};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../web/app.js"),"utf8"),{
    window:{Engine:E,scrollTo(){}},document:{getElementById:()=>app},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v},navigator:{},location:{protocol:"file:"},Intl,console,URL,Blob,confirm:()=>true});
}
load();const click=dataset=>listeners.click({target:{closest:()=>({dataset})}}),change=(id,value)=>listeners.change({target:{id,value}}),saved=()=>JSON.parse(raw);
click({action:"new-career"});assert(app.innerHTML.includes("Anspruchsvoll"));change("new-difficulty","expert");click({club:"9"});click({action:"start"});assert.equal(saved().difficulty,"expert");
click({page:"office"});change("game-difficulty","hard");assert.equal(saved().difficulty,"hard");load();click({action:"continue"});assert(app.innerHTML.includes("Anspruchsvoll"));
click({page:"market"});assert(app.innerHTML.includes("Min. Potenzial"));
change("mf-sort","potential-desc");change("mf-minRating","70");change("mf-minPotential","75");change("mf-maxAge","25");change("posFilter","MF");click({marketToggle:"fitOnly"});
assert(app.innerHTML.includes('value="potential-desc" selected'));assert(app.innerHTML.includes('value="75" selected'));
const expected=E.marketPlayers(saved(),{sort:"potential-desc",position:"MF",minRating:70,minPotential:75,maxAge:25,fitOnly:true});
assert(app.innerHTML.includes("von "+expected.length+" passenden Spielern"));
if(expected.length){assert(app.innerHTML.includes(expected[0].p.name));}
click({action:"market-reset"});assert(app.innerHTML.includes('value="rating-desc" selected'));assert(!app.innerHTML.includes('value="75" selected'));
console.log("UI: Schwierigkeitswahl bei neuer und laufender Karriere, Neuladen, kombinierte Filter und Reset geprüft.");
