const assert=require("node:assert/strict"), E=require("../web/engine");
const copy=x=>JSON.parse(JSON.stringify(x));
const withRandom=(rng,fn)=>{const backup=Math.random;Math.random=rng;try{return fn();}finally{Math.random=backup;}};
let seed=2027;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const mine=s=>s.teams[s.clubId];
// Ladeformat 2: alte Verträge, Formationen, Ergebnisse, Budgets und Stärken unverändert.
const legacy=E.newGame(9);E.setFormation(legacy,"3-1-2-2-2");E.playRound(legacy);
legacy.teams=legacy.teams.slice(0,18);legacy.teams.forEach(t=>delete t.division);legacy.schedule=legacy.schedule.map(r=>r.filter(g=>g.home<18));delete legacy.cups;delete legacy.seasons;legacy.version=2;delete legacy.training;delete legacy.scouting;delete legacy.manager;
for(const t of legacy.teams)for(const p of t.squad){
  for(const key of ["attributes","injury","suspension","yellowCards","redCards","yellowProgress","trainingFocus","emergency"])delete p[key];
}
for(const games of legacy.schedule)for(const g of games)delete g.events;
delete legacy.lastResult.events;
assert(E.isSave(legacy));
const upgraded=E.upgrade(copy(legacy));
assert.equal(upgraded.version,7);assert(E.isSave(upgraded));
assert.equal(upgraded.formation,legacy.formation);assert.equal(upgraded.round,legacy.round);
assert.equal(mine(upgraded).budget,mine(legacy).budget);
for(let t=0;t<legacy.teams.length;t++)for(let i=0;i<legacy.teams[t].squad.length;i++){
  const p=upgraded.teams[t].squad[i],prior=legacy.teams[t].squad[i];
  assert.equal(p.rating,prior.rating);assert.equal(p.until,prior.until);
  assert.equal(E.weightedRating(p.attributes,p.pos),p.rating);
  assert.equal(Object.keys(p.attributes).length,Object.keys(E.ATTRIBUTES).length);
}
assert.deepEqual(E.upgrade(copy(legacy)),upgraded);
console.log("Migration, deterministische Einzelattribute und Potenzial geprüft.");

const s=withRandom(rng,()=>E.newGame(9)),t=mine(s),rival=s.teams[0];
const [a,b,c,d]=rival.squad.filter(p=>E.canSell(rival,p));
assert(E.toggleWatch(s,a.id));assert(!E.toggleWatch(s,a.id));
const budget=t.budget;E.startScout(s,a.id);E.startScout(s,b.id);E.startScout(s,c.id);
assert.equal(t.budget,budget-3*E.SCOUT_COST);
assert.throws(()=>E.startScout(s,a.id));assert.throws(()=>E.startScout(s,d.id));
assert(E.cancelScout(s,c.id));assert.equal(t.budget,budget-3*E.SCOUT_COST);
E.startScout(s,d.id);assert(!E.scoutReport(s,a.id));
assert.equal(E.comparePlayers(a,t.squad[0]).find(r=>r.label===E.ATTRIBUTES.speed).left,null);
withRandom(()=>.5,()=>E.playRound(s));assert.equal(E.scoutJob(s,a.id).remaining,1);
assert(E.isSave(copy(s)));assert.equal(E.scoutReport(s,a.id),null);
withRandom(()=>.5,()=>E.playRound(s));assert.equal(s.scouting.jobs.length,0);
const scout=E.scoutReport(s,a.id);assert.equal(scout.round,2);assert.deepEqual(scout.attributes,a.attributes);
assert.notEqual(scout.attributes,a.attributes);
assert.equal(E.comparePlayers(a,t.squad[0],scout.attributes).find(r=>r.label===E.ATTRIBUTES.speed).left,scout.attributes.speed);
t.budget+=1e7;E.trade(s,a.id,0);
assert(!E.scoutReport(s,a.id));assert(!s.scouting.watchlist.includes(a.id));assert(E.isSave(copy(s)));
console.log("Beobachtungsliste, Kosten, Aufträge, Vergleich, Berichte und Transfer geprüft.");

E.setDifficulty(s,"classic");
s.cups={}; // Medizinischer Einzeltest: nur ein Ligaspiel pro Woche (wie bei migrierten Karrieren).
const trainee=t.squad.find(p=>p.pos==="ST"),rest=t.squad.find(p=>p.pos==="MF");
trainee.potential=99;trainee.attributes.shot=Math.min(trainee.attributes.shot,98);rest.fitness=70;
E.setTrainingPlan(s,"regeneration","normal");E.setPlayerTraining(s,trainee.id,"abschluss");
const shot=trainee.attributes.shot;
withRandom(()=>.2,()=>assert(E.train(s)));assert(!E.train(s));
assert.equal(trainee.attributes.shot,shot+1);assert.equal(rest.fitness,82);
assert(s.training.lastReport.gains.some(g=>g.id===trainee.id&&g.key==="shot"));
assert.throws(()=>E.setPlayerTraining(s,rest.id,"torwart"));
const campBudget=t.budget;
E.runCamp(s,"recovery");assert.equal(t.budget,campBudget-E.CAMPS.recovery.cost);
assert.equal(rest.fitness,100);assert.equal(s.training.campSeason,s.season);
assert.throws(()=>E.runCamp(s,"recovery"));assert(E.isSave(copy(s)));
console.log("Individuelle Pläne, Training, Berichte, Trainingslager und Budget geprüft.");

for(let i=0;i<5;i++)E.recordCard(trainee,"yellow");
assert.equal(trainee.yellowCards,5);assert.equal(trainee.suspension,1);assert.equal(trainee.yellowProgress,0);
E.recordCard(rest,"red");assert.equal(rest.suspension,2);
const gk=t.squad.filter(p=>p.pos==="TW");
for(const p of gk)p.injury={type:"Muskelzerrung",remaining:2};
E.refreshLineup(s);assert(E.validateLineup(s));assert(!s.lineup.includes(trainee.id));assert(!s.lineup.includes(rest.id));
const emergency=t.squad.find(p=>p.emergency&&p.pos==="TW");
assert(emergency);assert(!E.canSell(t,emergency));assert(E.isSave(copy(s)));
const stats=gk.map(p=>p.apps);
withRandom(()=>.5,()=>E.playRound(s));assert.equal(trainee.suspension,0);assert.equal(rest.suspension,1);
assert(gk.every(p=>p.injury.remaining===1));
withRandom(()=>.5,()=>E.playRound(s));assert.equal(rest.suspension,0);
assert(gk.every(p=>p.injury===null));assert.deepEqual(gk.map(p=>p.apps),stats);
assert(!t.squad.some(p=>p.emergency));assert(E.validateLineup(s));
const other=t.squad.find(p=>p!==trainee&&p!==rest);
E.recordCard(other,"second-yellow");assert.equal(other.suspension,1);assert.equal(other.redCards,1);
console.log("Gelb, Gelb-Rot, Rot, Ausfallzeiten und Nachwuchsaushilfe geprüft.");

// Reproduzierbarer Langzeittest mit vielen Verletzungen, Karten, Trainings und Formationstausch.
const career=withRandom(rng,()=>E.newGame(9));
let matches=0,events=0,injuries=0;
withRandom(rng,()=>{
  for(let season=1;season<=5;season++){
    for(let i=0;i<34;i++){
      if(i===0&&mine(career).budget>=E.CAMPS.recovery.cost)E.runCamp(career,"recovery");
      if(i%7===0)E.setFormation(career,["4-3-3","5-4-1","3-1-2-2-2","4-2-3-1","4-4-2"][i/7]);
      E.setTrainingPlan(career,i%3===0?"regeneration":"balanced",i%2===0?"normal":"high");
      assert(E.train(career));assert(E.validateLineup(career));
      E.playRound(career);matches+=career.schedule[i].length+E.cupMatches(career,i+1).length;
      const all=career.schedule[i].flatMap(g=>g.events);
      events+=all.length;injuries+=all.filter(e=>e.type==="injury").length;
      assert(E.isSave(copy(career)),`Ungültiger Spielstand S${season} ST${i+1}`);
      assert(E.validateLineup(career));
      assert(career.teams.filter(t=>t.division>0).every(t=>t.w+t.d+t.l===i+1));
    }
    assert(E.nextSeason(career));
    assert(E.isSave(copy(career)));
    assert(career.teams.every(t=>t.squad.every(p=>p.suspension===0&&p.yellowCards===0&&p.injury===null)));
    for(let w=0;w<E.SUMMER_WEEKS;w++)E.advanceSummer(career);
    assert(E.isSave(copy(career)));
  }
});
assert(events>100&&injuries>10);
console.log(`5 Saisons, ${matches} Spiele, ${events} Karten-/Verletzungsereignisse (${injuries} Verletzungen) simuliert.`);
