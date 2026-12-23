const assert=require("node:assert/strict"),E=require("../web/engine"),fs=require("fs"),path=require("path"),vm=require("vm");
const copy=x=>JSON.parse(JSON.stringify(x));
const oldSave=E.newGame(0,"classic");
for(let i=0;i<34;i++)E.playRound(oldSave);
delete oldSave.summer;delete oldSave.difficulty;
assert(E.isSave(copy(oldSave)),"0.7.1-shaped save accepted");
let s=E.upgrade(copy(oldSave));
assert.equal(s.summer.phase,"review");
const club=()=>s.teams[s.clubId],cash=s.manager.cash,elapsed=s.manager.elapsed;
assert(E.isSave(copy(s)));
const exp=E.regularSquad(club()).filter(p=>p.age<36).slice(0,2);
assert.equal(exp.length,2);
exp.forEach(p=>p.until=s.season);
const keep=exp[0].id,leave=exp[1].id;
const plan=E.summerPlan(s);assert(plan.expiring.some(p=>p.id===keep));assert(plan.expiring.some(p=>p.id===leave));
E.renew(s,keep);assert(!E.summerPlan(s).expiring.some(p=>p.id===keep));
assert.throws(()=>E.playRound(s));assert.throws(()=>E.kickOff(s));
// A one-year deal at season end must not expire during rollover.
const other=s.teams.find(t=>t.id!==s.clubId&&t.squad.some(p=>E.canSell(t,p)));
const incoming=other.squad.find(p=>E.canSell(other,p)&&p.age<36);
if(incoming){club().budget=Math.max(club().budget,E.transferQuote(s,incoming,other.id,1).fee*4);E.trade(s,incoming.id,other.id,1);assert.equal(incoming.until,2);}
assert(E.nextSeason(s));if(incoming)assert(club().squad.some(p=>p.id===incoming.id));assert.equal(s.season,2);assert.equal(s.round,0);assert.equal(s.summer.week,1);
assert(club().squad.some(p=>p.id===keep));assert(!club().squad.some(p=>p.id===leave));assert(E.validateLineup(s));
assert.equal(s.manager.cash,cash);assert.equal(s.manager.elapsed,elapsed);
assert(E.isSave(copy(s)));assert.throws(()=>E.playRound(s));assert.throws(()=>E.kickOff(s));assert(!E.nextSeason(s));
club().budget=Math.max(club().budget,2000000);
const scout=s.teams.find(t=>t.id!==s.clubId).squad.find(p=>!p.emergency);
E.startScout(s,scout.id);assert.equal(E.scoutJob(s,scout.id).remaining,2);
const budget=club().budget;E.runCamp(s,"technique");assert.equal(club().budget,budget-E.CAMPS.technique.cost);
assert.equal(s.training.lastCamp.summerWeek,1);assert.throws(()=>E.runCamp(s,"conditioning"));
E.setTrainingPlan(s,"regeneration","light");
assert(E.train(s));assert(!E.train(s));
assert.equal(s.training.lastReport.summerWeek,1);
assert.equal(E.advanceSummer(s),false);assert.equal(s.summer.week,2);assert.equal(E.scoutJob(s,scout.id).remaining,1);
s=E.upgrade(copy(s));assert.equal(s.summer.week,2);assert(E.isSave(s));assert(!s.trained);
assert(E.train(s));assert.equal(E.advanceSummer(s),false);assert.equal(s.summer.week,3);
assert.equal(E.scoutJob(s,scout.id),null);assert.equal(E.scoutReport(s,scout.id).summerWeek,2);assert(E.isSave(s));
const bad=copy(s);bad.summer.week=4;assert(!E.isSave(bad));
E.confirmLineup(s);assert(E.advanceSummer(s));assert.equal(s.summer,null);assert.equal(s.round,0);
assert.equal(s.manager.cash,cash);assert.equal(s.manager.elapsed,elapsed);assert.equal(s.training.campSeason,2);
assert(E.preparation(s).checked);assert(E.preparation(s).trained);assert(E.isSave(s));assert.throws(()=>E.advanceSummer(s));
E.playRound(s);assert.equal(s.round,1);assert.equal(s.manager.elapsed,elapsed+1);assert(E.isSave(s));

// Full UI path from an actual saved old season, including reload and navigation.
let raw=JSON.stringify(oldSave),listeners={},app={innerHTML:"",addEventListener:(k,f)=>listeners[k]=f};
function load(){
  listeners={};
  const ctx=vm.createContext({window:{Engine:E,scrollTo(){}},document:{getElementById:()=>app},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v},navigator:{},location:{protocol:"file:"},Intl,console,URL,Blob,confirm:()=>true});
  vm.runInContext(fs.readFileSync(path.join(__dirname,"../web/app.js"),"utf8"),ctx);
}
const click=dataset=>listeners.click({target:{closest:()=>({dataset})}}),saved=()=>JSON.parse(raw);
load();click({action:"continue"});
// A private-life achievement may be waiting after simulating the old season.
for(let i=0;i<30&&app.innerHTML.includes('id="unlock-confirm"');i++)click({privateAction:"unlock-dismiss"});
while(app.innerHTML.includes('id="trophy-confirm"'))click({trophy:"dismiss"});
assert(app.innerHTML.includes("Auslaufende Verträge"));
assert(app.innerHTML.includes("Vorbereitung beginnen"));
click({action:"nextseason"});assert.equal(saved().summer.week,1);assert(app.innerHTML.includes("Trainingslager"));
click({page:"fixtures"});assert(app.innerHTML.includes("Zur Saisonvorbereitung"));assert(!app.innerHTML.includes('data-action="play"'));
click({page:"summer"});click({summerMarket:"ST"});assert(app.innerHTML.includes("Transfermarkt"));assert(app.innerHTML.includes("<option selected>ST</option>"));click({page:"summer"});click({action:"summer-advance"});assert.equal(saved().summer.week,2);
load();click({action:"continue"});assert(app.innerHTML.includes("Woche 2 von 3"));
click({page:"training"});assert(app.innerHTML.includes("Vorbereitungswoche 2"));
click({page:"dashboard"});click({action:"summer-advance"});assert.equal(saved().summer.week,3);assert(app.innerHTML.includes("Saison starten"));
click({action:"summer-advance"});assert.equal(saved().summer,null);assert(app.innerHTML.includes("Spieltag simulieren"));
console.log("Sommerpause: 0.7.1-Migration, Verträge, Nachwuchs, Kaderplanung, Training, Lager, Scouts, Reload, Saisonstart, Sperren und UI geprüft.");
