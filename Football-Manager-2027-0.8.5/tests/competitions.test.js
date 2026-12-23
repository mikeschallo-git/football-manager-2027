const assert=require("node:assert/strict"),E=require("../web/engine"),M=E.Manager;
const copy=x=>JSON.parse(JSON.stringify(x));
let seed=519;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const oldRandom=Math.random;Math.random=random;
function checkSchedule(s){
  for(const d of [1,2,3]){
    const pairs=new Set();
    for(let i=0;i<34;i++){
      const r=E.divisionGames(s,i,d);
      assert.equal(r.length,9);
      assert.equal(new Set(r.flatMap(g=>[g.home,g.away])).size,18);
      for(const g of r){assert.equal(s.teams[g.home].division,d);const key=g.home+":"+g.away;assert(!pairs.has(key));pairs.add(key);}
    }
    assert.equal(pairs.size,306);
  }
}
try {
  assert.throws(()=>E.newGame(54));assert.throws(()=>E.newGame(1.2));
  const s=E.newGame(38);assert.equal(s.teams[s.clubId].division,3);assert.equal(s.manager.annual,M.initialSalary(E.CLUBS[38][3],3));assert(s.manager.annual<250000);
  let total=0;
  for(let season=1;season<=4;season++){
    checkSchedule(s);
    let elapsed=s.manager.elapsed;
    for(let week=1;week<=34;week++){
      const before=s.manager.elapsed;const own=E.ownCupMatches(s,week);
      E.playRound(s);assert.equal(s.manager.elapsed,before+1);
      assert.equal(s.round,week);assert(E.isSave(copy(s)), "S"+season+" ST"+week);
      assert.equal(s.teams[s.clubId].w+s.teams[s.clubId].d+s.teams[s.clubId].l,week);
      total+=s.schedule[week-1].length+E.cupMatches(s,week).length;
      for(const {g} of own)assert([g.home,g.away].includes(g.winner));
    }
    assert.equal(s.manager.elapsed,elapsed+34);
    const summary=s.seasons.at(-1),qual=summary.tables[0].slice(0,4).map(t=>t.id);
    assert.equal(s.seasons.length,season);assert.equal(summary.moved.length,8);
    assert.equal(s.cups.national.rounds.flatMap(r=>r.games).length,53);
    assert.equal(s.cups.continental.rounds.flatMap(r=>r.games).length,7);
    for(const [key,c] of Object.entries(s.cups)){
      assert.equal(c.champion,c.rounds.at(-1).games[0].winner);
      for(const r of c.rounds)for(const g of r.games){
        assert([g.home,g.away].includes(g.winner));
        if(g.hg===g.ag)assert.notEqual(g.penalties[0],g.penalties[1]);
      }
    }
    const before=copy(s.teams.map(t=>t.division));
    const cash=s.manager.cash;E.nextSeason(s);assert.equal(s.manager.cash,cash);
    for(const m of summary.moved)assert.equal(s.teams[m.id].division,m.to);
    for(const t of s.teams.filter(t=>!summary.moved.some(m=>m.id===t.id)))assert.equal(t.division,before[t.id]);
    assert.deepEqual(s.cups.continental.entrants.filter(id=>id<54).sort((a,b)=>a-b),qual.sort((a,b)=>a-b));
    assert(E.isSave(copy(s)));assert.equal(E.standings(s).length,18);
    for(let w=0;w<E.SUMMER_WEEKS;w++)E.advanceSummer(s);
    assert(E.isSave(copy(s)));
  }
  console.log("4 Saisons, "+total+" Liga- und Pokalpartien, Auf-/Abstieg, Qualifikation, Historie, Tore und Gehaltsrhythmus geprüft.");
  const broken=copy(s);broken.schedule[0][9].home=broken.schedule[0][0].home;assert(!E.isSave(broken));
  const wrong=copy(s);wrong.cups.national.entrants[0]=wrong.cups.national.entrants[1];assert(!E.isSave(wrong));
  const migrated=E.newGame(9);E.playRound(migrated);M.buy(migrated,"compact");M.revealNext(migrated);M.meet(migrated,"alex");
  const prior=copy(migrated);prior.teams=prior.teams.slice(0,18);prior.teams.forEach(t=>delete t.division);prior.schedule=prior.schedule.map(r=>r.filter(g=>g.home<18));delete prior.cups;delete prior.seasons;prior.version=5;
  assert(E.isSave(prior));const fresh=E.upgrade(copy(prior));assert(E.isSave(fresh));assert.deepEqual(fresh.manager,prior.manager);assert.equal(fresh.round,prior.round);
  assert.deepEqual(fresh.teams.slice(0,18).map(({division,...t})=>t),prior.teams);
  assert.deepEqual(fresh.schedule.map(r=>r.filter(g=>g.home<18)),prior.schedule);
  assert.deepEqual(fresh.cups,{});assert.deepEqual(E.upgrade(copy(prior)),fresh);
  for(let i=fresh.round;i<34;i++)E.playRound(fresh);
  assert(E.isSave(fresh));assert.equal(fresh.seasons[0].cups.national,null);
  E.nextSeason(fresh);assert(E.isSave(fresh));assert.equal(fresh.cups.national.entrants.length,54);
  console.log("Alte laufende Karriere: Originalvereine, Resultate, Privatleben, reproduzierbare fehlende Ligen und Pokalbeginn ab Folgesaison geprüft.");
}finally{Math.random=oldRandom;}
