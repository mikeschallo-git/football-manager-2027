const assert=require("node:assert/strict"), E=require("../web/engine"), M=E.Manager;
const copy=x=>JSON.parse(JSON.stringify(x));
const rnd=(value,fn)=>{const backup=Math.random;Math.random=()=>value;try{return fn();}finally{Math.random=backup;}};
const s=rnd(.5,()=>E.newGame(9)),m=s.manager,t=s.teams[s.clubId];
assert.equal(s.version,7);assert.equal(m.cash,25000);assert.equal(m.annual,M.initialSalary(E.CLUBS[9][3]));
assert(M.initialSalary(63)<M.initialSalary(80));assert(E.isSave(copy(s)));
const before=t.budget;M.setName(s,"M. Schallo");assert.equal(m.name,"M. Schallo");
M.buy(s,"compact");assert(m.owned.includes("compact"));assert.equal(m.cash,10000);assert.equal(t.budget,before);
assert.throws(()=>M.buy(s,"compact"));assert.throws(()=>M.buy(s,"island"));
M.revealNext(s);M.sell(s,"compact");assert.equal(m.cash,20500);assert.equal(t.budget,before);
assert.throws(()=>M.sell(s,"compact"));assert(!M.negotiationReady(s));
const startingAnnual=m.annual,startingPrivate=m.cash;let observedGross=0;
// Abrechnung realer Spieltage, nicht bloß ein direkter Aufruf des Privatmoduls.
for(let i=0;i<4;i++){const cash=m.cash;rnd(.5,()=>E.playRound(s));const p=m.lastPay;
  observedGross+=p.gross;assert.equal(p.round,i+1);assert.equal(p.net,Math.floor(p.gross*(1-M.TAX)));assert.equal(m.cash-cash,p.net+p.projects-p.costs);
  assert(E.isSave(copy(s)));
}
assert.equal(m.elapsed,4);assert(m.cash>startingPrivate);assert.equal(m.totalGross,observedGross);
assert.equal(m.totalNet,m.ledger.filter(x=>x.label.includes("Gehalt")).reduce((n,x)=>n+x.amount,0));
assert(M.negotiationReady(s));
const oldWage=m.annual;const offer=M.negotiate(s,10);assert.notEqual(offer.status,"rejected");assert(m.offer);assert.equal(m.annual,oldWage);assert(!M.negotiationReady(s));M.acceptOffer(s);assert(m.annual>oldWage);
assert.equal(m.nextNegotiation,12);assert(E.isSave(copy(s)));
console.log("Privatkonto, Kauf/Verkauf, exakte Abrechnung, Angebot und Vertragsannahme geprüft.");

// Verhandlung abgelehnt, Gegenangebot, Ablauf und Sperrfrist.
const n=E.newGame(0),nm=n.manager;
nm.elapsed=4;nm.reputation=0;assert.equal(M.negotiate(n,30).status,"rejected");assert.equal(nm.nextNegotiation,12);
nm.elapsed=12;nm.reputation=25;const counter=M.negotiate(n,30);assert.equal(counter.status,"counter");assert(nm.offer.annual<nm.offer.requested);
M.declineOffer(n);assert.equal(nm.offer,null);
nm.elapsed=20;nm.reputation=100;assert.equal(M.negotiate(n,20).status,"accepted");
for(let i=0;i<3;i++)rnd(.5,()=>E.playRound(n));assert.equal(nm.offer,null);
console.log("Ablehnung, Gegenangebot und Angebotsablauf geprüft.");

// Allein, Partner/Partnerin, gemeinsame Zeit und Familie.
const f=E.newGame(9),fm=f.manager;
M.setPreference(f,"männlich");assert.throws(()=>M.meet(f,"lara"));M.meet(f,"alex");
assert.equal(M.contact(fm).name,"Alex");assert.equal(fm.relationship.stage,"dating");assert.equal(M.timeLeft(fm),1);
M.activity(f,"walk");assert(!M.canActivity(f,"talk"));assert.throws(()=>M.activity(f,"walk"));
assert.throws(()=>M.advance(f));
for(let i=0;i<3;i++){rnd(.5,()=>E.playRound(f));M.activity(f,"walk");}
assert(M.relationshipGate(f).ready);M.advance(f);assert.equal(fm.relationship.stage,"partner");
assert(!M.childReady(f));
for(let i=0;i<8;i++){rnd(.5,()=>E.playRound(f));M.activity(f,"walk");}
assert(M.childReady(f));M.addChild(f);assert.equal(fm.children.length,1);assert(fm.familyCare);
assert(!M.childReady(f));assert(E.isSave(copy(f)));
rnd(.5,()=>E.playRound(f));
const bond=fm.relationship.bond,well=fm.children[0].wellbeing;
rnd(.5,()=>E.playRound(f));assert.equal(fm.relationship.bond,bond-5);assert.equal(fm.children[0].wellbeing,well-4);
M.setRoutine(f,"both");for(let i=0;i<6;i++)rnd(.5,()=>E.playRound(f));assert(fm.relationship.bond>=bond-5);assert(fm.children[0].wellbeing>well-4);
M.setRoutine(f,"none");fm.relationship.bond=10;
for(let i=0;i<3;i++)rnd(.5,()=>E.playRound(f));
assert.equal(fm.relationship,null);assert.equal(fm.children.length,1);
fm.cash=-5000;assert(M.canActivity(f,"family"));M.activity(f,"family");assert(fm.children[0].wellbeing>0);
assert(E.isSave(copy(f)));console.log("Inklusive Partnersuche, gemeinsame Zeit, Familiengründung, Routinen und Trennung geprüft.");

// Erreichbarkeit des Endgames: die fiktive Privatökonomie mit bewusst
// erfolgreichem sportlichen Verlauf und Kauf aller Geschäftsprojekte separat testen.
const long=E.newGame(0),lm=long.manager;let islandYear=null,teamYear=null,years=0;
for(let season=1;season<=65&&!teamYear;season++){
  long.season=season;long.round=0;M.newSeason(long);
  for(let round=1;round<=34;round++){
    long.round=round;
    long.lastResult={home:long.clubId,away:1,hg:2,ag:0};
    M.tick(long,1,true);while(M.pendingUnlock(lm)!==null)M.revealNext(long);
    if(round<34&&M.negotiationReady(long)){M.negotiate(long,30);if(lm.offer)M.acceptOffer(long);}
    for(const a of M.availableAssets(lm).filter(a=>a.category==="Geschäft"||a.category==="Wohnen"||a.id==="football")){
      if(lm.owned.includes(a.id)||lm.cash<a.price+1000000)continue;
      M.buy(long,a.id);while(M.pendingUnlock(lm)!==null)M.revealNext(long);if(a.id==="island")islandYear=season;if(a.id==="football")teamYear=season;
    }
  }
  assert(M.valid(lm,long));years=season;
}
assert(islandYear&&teamYear,"Endgame muss ohne Cheat erreichbar sein.");
console.log("Idealisiertes Endgame mit Kaufketten erreichbar.");
assert(lm.owned.includes("football"));assert(lm.annual<=M.MAX_SALARY);assert(lm.totalBusiness>0);
// Alte Version 4: neue Felder ergänzt, kein rückwirkendes Gehalt.
const prior=copy(s);prior.teams=prior.teams.slice(0,18);prior.teams.forEach(t=>delete t.division);prior.schedule=prior.schedule.map(r=>r.filter(g=>g.home<18));delete prior.cups;delete prior.seasons;prior.version=4;delete prior.manager;
assert(E.isSave(prior));const migrated=E.upgrade(prior);assert.equal(migrated.version,7);
assert.equal(migrated.manager.cash,M.START_CASH);assert.equal(migrated.manager.totalGross,0);assert(E.isSave(migrated));
const broken=copy(migrated);broken.manager.owned=["invalid"];assert(!E.isSave(broken));
console.log("Migration und Spielstandvalidierung geprüft.");
