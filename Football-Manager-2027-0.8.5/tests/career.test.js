const assert=require("node:assert/strict"),E=require("../web/engine"),M=E.Manager;
const copy=x=>JSON.parse(JSON.stringify(x));
let seed=2027051;const backup=Math.random;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
try{
  const s=E.newGame(40),c=s.career,m=s.manager;
  assert.equal(s.version,7);assert(E.isSave(s));assert.equal(c.tenure.clubId,40);
  assert.throws(()=>E.appointNational(s,0));assert.throws(()=>E.applyJob(s,41));
  assert(E.boardStatus(s).ready);assert(E.talkBoard(s));assert(!E.boardStatus(s).ready);assert.throws(()=>E.talkBoard(s));
  M.buy(s,"compact");M.revealNext(s);M.meet(s,"alex");M.setRoutine(s,"partner");
  for(let i=0;i<4;i++)E.playRound(s);
  m.reputation=0;assert.equal(E.applyJob(s,0),false);assert.throws(()=>E.applyJob(s,41));
  for(let i=4;i<8;i++)E.playRound(s);
  m.reputation=80;assert(E.applyJob(s,0));const offer=copy(c.offers.find(o=>o.clubId===0));
  E.appointNational(s,2);assert.equal(c.national.country,2);assert.equal(c.national.lineup.length,11);
  const old=copy(s.teams[40]),newClub=copy(s.teams[0]),privateBefore=copy(s.manager),oldFormation=s.formation,oldSchedule=copy(s.schedule),oldRound=s.round;
  E.acceptJob(s,0);assert(E.isSave(copy(s)));
  assert.equal(s.clubId,0);assert.equal(m.annual,offer.annual);assert.equal(m.contractUntil,offer.until);
  assert.deepEqual(m.owned,privateBefore.owned);assert.deepEqual(m.purchases,privateBefore.purchases);assert.deepEqual(m.relationship,privateBefore.relationship);
  assert.equal(m.cash,privateBefore.cash);assert.equal(m.reputation,privateBefore.reputation);
  assert.equal(s.teams[40].budget,old.budget);assert.equal(s.teams[0].budget,newClub.budget);
  assert.deepEqual(s.teams[40].squad.filter(p=>!p.emergency),old.squad.filter(p=>!p.emergency));
  assert.deepEqual(s.schedule,oldSchedule);assert.equal(s.round,oldRound);assert.equal(s.formation,oldFormation);assert(E.validateLineup(s));
  assert.equal(c.stations.length,1);assert.equal(c.stations[0].clubId,40);assert.equal(c.stations[0].w+c.stations[0].d+c.stations[0].l,8);
  assert.equal(c.tenure.w+c.tenure.d+c.tenure.l,0);assert.equal(c.national.country,2);
  assert.equal(s.scouting.jobs.length,0);assert.equal(c.offers.length,0);assert.throws(()=>E.acceptJob(s,0));
  E.setNationalFormation(s,"3-5-2");assert.equal(c.national.lineup.length,11);
  const pool=E.nationalCandidates(s),candidate=pool.find(p=>p.pos==="ST"&&!c.national.lineup.includes(p.id));E.selectNationalPlayer(s,candidate.id);assert(c.national.lineup.includes(candidate.id));
  const elapsed=m.elapsed;
  for(let i=s.round;i<34;i++){
    E.playRound(s);assert(E.isSave(copy(s)), "ST "+s.round);
    if(s.round===10){assert.equal(c.national.tournament.finals.length,2);assert.throws(()=>E.resignNational(s));}
  }
  assert.equal(m.elapsed,elapsed+26);assert.equal(c.national.history.length,1);assert.equal(c.national.tournament.winner,c.national.history[0].winner);
  assert.equal(c.tenure.w+c.tenure.d+c.tenure.l,26);assert.equal(c.achievements.filter(a=>a.kind==="league").length,1);
  assert(E.nextSeason(s));assert(E.isSave(copy(s)));assert.equal(c.national.tournament.season,2);
  E.resignNational(s);assert.equal(c.national.country,null);assert.equal(c.national.history.length,1);assert(E.isSave(s));
  console.log("Vorstand, Bewerbungsanforderungen, Wechsel, Vertragsübernahme, alte/neue Vereinsbudgets, private Kontinuität, Nationalelf und Turnier geprüft.");

  const expire=E.newGame(40);expire.manager.reputation=100;
  for(let i=0;i<8;i++)E.playRound(expire);
  assert(expire.career.offers.length>0);const oid=expire.career.offers[0].clubId;
  assert.equal(expire.career.offers[0].expires,12);
  for(let i=0;i<4;i++)E.playRound(expire);
  assert(!expire.career.offers.some(o=>o.clubId===oid));assert.throws(()=>E.acceptJob(expire,oid));
  assert(E.isSave(expire));
  const bad=copy(expire);bad.career.tenure.clubId=0;assert(!E.isSave(bad));
  console.log("Angebotsablauf, Sperrfrist, fehlerhafte Karriere-Daten geprüft.");

  const prior=copy(s);prior.version=6;delete prior.career;
  assert(E.isSave(prior));const migrated=E.upgrade(prior);assert(E.isSave(migrated));
  assert.deepEqual(migrated.manager,s.manager);assert.deepEqual(migrated.teams,s.teams);assert.deepEqual(migrated.cups,s.cups);
  assert.equal(migrated.career.tenure.started,E.careerClock(s));assert.equal(migrated.career.stations.length,0);
  console.log("0.5-Spielstandmigration: keine fiktive Rückdatierung der persönlichen Karriere.");
}finally{Math.random=backup;}
