const assert = require("node:assert/strict");
const E = require("../web/engine.js");
const s = E.newGame(9);
assert(E.isSave(s));
assert.equal(s.teams.length,58);
assert.equal(s.teams[9].squad.length,22);
assert.equal(s.schedule.length,34);
const pairs=new Set();
for(const round of s.schedule){
  assert.equal(round.length,27);
  assert.equal(new Set(round.flatMap(g=>[g.home,g.away])).size,54);
  for(const g of round){const key=g.home+":"+g.away;assert(!pairs.has(key));pairs.add(key);}
}
assert.equal(pairs.size,918);
for(const f of Object.keys(E.FORMATIONS)){
  s.formation=f;s.lineup=E.autoLineup(s.teams[s.clubId].squad,f);assert(E.validateLineup(s));
}
const id=s.lineup[0];E.selectPlayer(s,id);assert(!E.validateLineup(s));assert.throws(()=>E.playRound(s));E.selectPlayer(s,id);assert(E.validateLineup(s));
assert(E.train(s,"technik"));assert(!E.train(s,"regeneration"));
for(let i=0;i<34;i++){E.playRound(s);assert.equal(s.round,i+1);assert(E.isSave(s));}
assert(s.teams.filter(t=>t.division>0).every(t=>t.w+t.d+t.l===34));
assert.equal(s.teams.reduce((x,t)=>x+t.gf,0),s.teams.reduce((x,t)=>x+t.ga,0));
assert.equal(s.teams.reduce((x,t)=>x+t.w,0),s.teams.reduce((x,t)=>x+t.l,0));
assert.equal(E.standings(s).length,18);
assert.throws(()=>E.playRound(s));
assert(E.nextSeason(s));assert.equal(s.season,2);assert.equal(s.round,0);assert(E.validateLineup(s));assert(s.teams.every(t=>t.w+t.d+t.l===0));
assert(E.isSave(JSON.parse(JSON.stringify(s))));
assert(!E.isSave({version:1}));
console.log("Alle Tests bestanden: Spielplan, Aufstellung, Training, Saison, Tabelle, Spielstand.");
