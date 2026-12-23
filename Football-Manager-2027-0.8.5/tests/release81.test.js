const assert=require("node:assert/strict"),E=require("../web/engine"),M=E.Manager,fs=require("fs"),vm=require("vm"),path=require("path");
const clone=o=>JSON.parse(JSON.stringify(o));
const wr=(r,fn)=>{const prev=Math.random;Math.random=r;try{return fn()}finally{Math.random=prev}};
const seeded=(initial)=>()=>((initial=(Math.imul(initial,1664525)+1013904223)>>>0)/4294967296);
// All systems are optional; previous saves are migrated without new costs.
let s=wr(seeded(27),()=>E.newGame(44,"classic"));
const old=clone(s);delete old.mentor;delete old.clubs81;delete old.pendingCup;delete old.trophies;delete old.manager.lifeEvent;
assert(E.isSave(old));const migrated=E.upgrade(old);assert(E.isSave(migrated));assert.equal(migrated.manager.cash,s.manager.cash);
const before=E.matchPlan(s,E.nextGame(s)).find(p=>p.team.id===s.clubId).stats.att;
E.chooseMentor(s,"attack");E.mentorSession(s);assert.throws(()=>E.mentorSession(s));assert.equal(s.manager.weeklyUsed,1);
for(let i=0;i<2;i++){wr(seeded(i+4),()=>E.playRound(s));E.mentorSession(s);}
assert.equal(E.mentorLevel(s,"attack"),1);
E.chooseMentor(s,"defense");assert.equal(E.mentorLevel(s,"attack"),1);
const a=clone(s);delete a.mentor.sessions.attack;
assert(Math.abs(E.matchPlan(s,E.nextGame(s)).find(p=>p.team.id===s.clubId).stats.att-E.matchPlan(a,E.nextGame(a)).find(p=>p.team.id===a.clubId).stats.att-.65)<1e-8);
assert(s.inbox.items.some(x=>x.title==="Mentoring · Stufe 1"));
console.log("Mentor, Zeitbudget, einmaliger Termin, persistenter Effekt und Meldung geprüft.");
// Payroll and academy. No separate personal wage draw for the cup.
const club=s.teams[s.clubId];club.budget=8000000;
E.hireStaff(s,"coach",2);E.hireStaff(s,"scout",2);E.hireStaff(s,"doctor",1);
assert.equal(E.scoutDuration(s),1);
const target=s.teams[0].squad[0];E.startScout(s,target.id);assert.equal(E.scoutJob(s,target.id).remaining,1);
assert.equal(E.academyUpgrade(s),1);assert.equal(E.staffData(s).youth.length,12);E.setYouthFocus(s,"ST");
let y=E.staffData(s).youth.find(p=>p.age>=16);if(!y){E.staffData(s).youth[0].age=16;y=E.staffData(s).youth[0];}
const youthId=y.id,p=E.promoteYouth(s,youthId);assert(club.squad.includes(p));assert(!E.staffData(s).youth.some(q=>q.id===youthId));
assert(E.isSave(clone(s)));
const week=s.round+1,prevPay=s.manager.elapsed;
assert(E.ownCupMatches(s).length===1);E.confirmLineup(s);E.kickOff(s,true);
wr(seeded(58),()=>{while(s.live)E.liveStep(s);});
assert(s.pendingCup);assert.equal(s.round,week-1);assert.equal(s.manager.elapsed,prevPay);
assert(s.lastResult.ticker.length);assert(E.isSave(clone(s)));s=E.upgrade(clone(s));
E.kickOff(s,true);assert.equal(s.live.cup,"national");assert.equal(E.liveGame(s),E.pendingCupGame(s));
wr(seeded(59),()=>E.liveStep(s));assert(E.isSave(clone(s)));s=E.upgrade(clone(s));
wr(seeded(60),()=>{while(s.live)E.liveStep(s);});
const cup=E.ownCupMatches(s,week)[0].g;
assert(cup.ticker.length);assert.equal(cup.goals.length,cup.hg+cup.ag);assert.notEqual(cup.winner,undefined);
assert.equal(s.round,week);assert.equal(s.manager.elapsed,prevPay+1);assert.equal(s.pendingCup,null);
assert.equal(E.staffData(s).record.w+E.staffData(s).record.d+E.staffData(s).record.l,1);
assert.equal(E.staffData(s).youth.length,12);
assert(E.scoutReport(s,target.id));assert(E.officeData(s).ledger.some(x=>x.label==="Personal & Nachwuchs"&&x.amount===-(3900+3900+1800+4500)));
assert(E.isSave(clone(s)));E.fireStaff(s,"coach");assert.equal(E.staffLevel(s,"coach"),0);
console.log("Personal, Scout, Jugendförderung, Beförderung, Live-Liga + Live-Pokal, Speicherung, genau eine Wochenabrechnung geprüft.");
// Direct stage and quick cup branch; forced scoreless cup yields penalty decision.
let c=wr(seeded(23),()=>E.newGame(44));for(let i=0;i<2;i++)wr(seeded(i+71),()=>E.playRound(c));E.confirmLineup(c);E.stageCup(c);assert(E.isSave(c));
E.kickOff(c,true);wr(()=>.01,()=>{while(c.live)E.liveStep(c);});
const cg=E.ownCupMatches(c,3)[0].g;assert.equal(cg.hg,0);assert.equal(cg.ag,0);assert(cg.penalties);assert(cg.ticker.some(x=>x.text.includes("Elfmeterschießen")));assert(E.isSave(c));
let d=E.newGame(44);E.playRound(d);E.playRound(d);E.confirmLineup(d);E.stageCup(d);E.playRound(d);assert.equal(d.round,3);assert(E.isSave(d));
let euro=wr(seeded(202),()=>E.newGame(0));
for(let i=0;i<5;i++)wr(seeded(218+i),()=>E.playRound(euro));
assert.equal(E.ownCupMatches(euro)[0].key,"continental");
E.confirmLineup(euro);E.stageCup(euro);E.kickOff(euro,true);
wr(seeded(278),()=>{while(euro.live)E.liveStep(euro);});
assert(E.ownCupMatches(euro,6)[0].g.ticker.length);assert.equal(euro.round,6);assert(E.isSave(euro));
// Custom pack is strictly validated and is only applied at startup.
const pack=E.createDatabase();assert(E.validDatabase(pack));
pack.clubs[44].name="FC Testakademie";pack.clubs[44].short="FTA";pack.clubs[44].color="#623f9a";
pack.clubs[44].players[0].name="Test Keeper";pack.clubs[44].players[0].rating=83;pack.clubs[44].players[0].potential=90;
pack.clubs[44].players[0].emergency=true; // unknown imported fields must not overwrite live state
const custom=E.newGame(44);E.applyDatabase(custom,pack);assert.equal(custom.teams[44].name,"FC Testakademie");assert.equal(custom.teams[44].squad[0].name,"Test Keeper");assert.equal(custom.teams[44].squad[0].emergency,false);assert(E.isSave(custom));
const broken=clone(pack);broken.clubs[44].players[0].role="wrong";assert(!E.validDatabase(broken));assert.throws(()=>E.applyDatabase(custom,broken));
E.playRound(custom);assert.throws(()=>E.applyDatabase(custom,pack));
console.log("Datenpakete, Eingabeprüfung, neue Karriere, Elfmeterschießen und direkter Pokalmodus geprüft.");
// Titles really earned, not fabricated by UI. Highest ranked club is guaranteed
// if all games of the classic season have a draw; otherwise check the actual champion.
const champion=wr(seeded(190),()=>E.newGame(0,"classic"));
const superpack=E.createDatabase();for(const q of superpack.clubs[0].players){q.rating=95;q.potential=99;}
E.applyDatabase(champion,superpack);
for(let i=0;i<34;i++){E.confirmLineup(champion);wr(seeded(340+i),()=>E.playRound(champion));}
assert.equal(E.standings(champion)[0].id,0);assert(champion.trophies.some(t=>t.kind==="league"));assert(champion.trophies.some(t=>t.kind==="national"));assert(E.pendingTrophy(champion));
const oldTrophies=champion.trophies.length;while(E.pendingTrophy(champion))E.dismissTrophy(champion);
assert.equal(champion.trophies.length,oldTrophies);assert(!E.pendingTrophy(E.upgrade(clone(champion))));assert(E.isSave(champion));
// Private event accepted consumes time and money.
const life=E.newGame(9);for(let i=0;i<8;i++)E.playRound(life);assert(life.manager.lifeEvent);const cash=life.manager.cash;
M.lifeEventChoice(life,true);assert.equal(life.manager.cash,cash-180);assert.equal(life.manager.weeklyUsed,1);assert(!life.manager.lifeEvent);assert(E.isSave(life));
assert(!M.availableAssets(life.manager).some(a=>["classics","resort"].includes(a.id)));
console.log("Tatsächlicher Ligatitel, Pop-up-Warteschlange, private Ereignisse und geheime Kaufketten geprüft.");
// UI path: career, mentor, personal, editor and match phase resume.
const store=new Map([["flutlicht-spielstand-v1",JSON.stringify(E.newGame(44))]]),listeners={},app={innerHTML:"",addEventListener:(k,fn)=>listeners[k]=fn};
function boot(){vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../web/app.js"),"utf8"),{window:{Engine:E,scrollTo(){}},document:{getElementById:()=>app},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},navigator:{},location:{protocol:"file:"},Intl,console,URL,Blob,confirm:()=>true});}
const click=dataset=>listeners.click({target:{closest:()=>({dataset,disabled:false})}});
const change=(id,value)=>listeners.change({target:{id,value}});
const saved=()=>JSON.parse(store.get("flutlicht-spielstand-v1"));
boot();click({action:"continue"});click({page:"career"});click({careerTab:"mentor"});assert(app.innerHTML.includes("Mentoring-Programm"));click({mentor:"attack"});click({mentorAction:"session"});assert.equal(saved().mentor.sessions.attack,1);
click({page:"personnel"});assert(app.innerHTML.includes("Jugendakademie"));click({academy:"upgrade"});assert.equal(saved().clubs81[44].academy,1);
click({action:"home"});click({db:"open"});assert(app.innerHTML.includes("Datenbank bearbeiten"));change("db-club","44");change("db-name","UI Testverein");click({db:"save"});assert.equal(JSON.parse(store.get("fm2027-datenpaket-v1")).clubs[44].name,"UI Testverein");
click({db:"close"});click({action:"new-career"});click({club:"44"});click({action:"start"});assert.equal(saved().teams[44].name,"UI Testverein");
click({page:"dashboard"});click({action:"play"});click({page:"dashboard"});click({action:"play"});click({page:"dashboard"});click({action:"check-xi"});
click({live:"cup-stage"});assert(app.innerHTML.includes("Pokal-Live-Spiel starten"));assert(saved().pendingCup);
boot();click({action:"continue"});assert(app.innerHTML.includes("Pokal-Live-Spiel starten"));click({live:"start"});assert(app.innerHTML.includes("cup-live"));assert(app.innerHTML.includes("Verbandspokal"));click({live:"finish"});assert.equal(saved().round,3);assert(app.innerHTML.includes("cup-accent"));
champion.trophies[0].seen=false;store.set("flutlicht-spielstand-v1",JSON.stringify(champion));boot();click({action:"continue"});assert(app.innerHTML.includes("trophy-title"));click({trophy:"dismiss"});assert(!app.innerHTML.includes("trophy-title"));assert(saved().trophies[0].seen);
console.log("UI: Mentoring, Akademie, eigener Verein, Datenpaket, Cup-Farbe, Reload und Titel-Popup geprüft.");
