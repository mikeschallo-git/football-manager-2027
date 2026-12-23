const assert=require("node:assert/strict"), E=require("../web/engine");
const s=E.newGame(9), t=s.teams[s.clubId], target=s.teams[0].squad[4];
assert.equal(Object.keys(E.FORMATIONS).length,12);
for(const [f,limits] of Object.entries(E.FORMATIONS)){
  assert(limits,f);
  assert.equal(Object.values(limits).reduce((a,b)=>a+b,0),11);
  const rows=E.formationRows(f);
  assert.equal(rows.reduce((a,b)=>a+b.count,0),11);
  E.setFormation(s,f);assert(E.validateLineup(s));assert(E.isSave(s));
}
// Nicht als Vorlage hinterlegt, aber als eigene Formation gültig.
const custom="3-1-2-2-2";assert(!E.FORMATIONS[custom]);assert(E.formationLimits(custom));
E.setFormation(s,custom);
assert.equal(s.formation,custom);assert(E.validateLineup(s));assert(E.isSave(JSON.parse(JSON.stringify(s))));
assert.deepEqual(E.formationRows(custom).map(row=>row.count),[2,2,2,1,3,1]);
const prior=JSON.stringify(s);
for(const invalid of ["4-4-3","5-5-0","3-6-1","2-5-3","3-4-4","4-1-0-4-1","__proto__","4-3-3-1"]){
  assert.equal(E.formationLimits(invalid),null);
  assert.throws(()=>E.setFormation(s,invalid));assert.equal(JSON.stringify(s),prior);
}
// Bereits manuell ausgewählte Spieler bleiben in passender Anzahl erhalten.
E.setFormation(s,"4-4-2");
const previouslySelected=t.squad.find(p=>p.pos==="TW"&&s.lineup.includes(p.id));
E.setFormation(s,"4-2-3-1");assert(s.lineup.includes(previouslySelected.id));
assert(E.validateLineup(s));
const before=t.budget;
const own=t.squad.find(p=>p.pos===target.pos);
const cmp=E.comparePlayers(target,own);
assert.equal(cmp.find(r=>r.label==="Stärke").delta,target.rating-own.rating);
assert.equal(cmp.find(r=>r.label==="Marktwert").left,E.value(target));
assert.equal(cmp.find(r=>r.label==="Gehalt / Spieltag").left,E.wage(target));
assert.equal(cmp.find(r=>r.label==="Gehalt / Spieltag").right,own.wage);
assert.equal(t.budget,before);
// Alle Formationen funktionieren in der Simulation und nach einem Saisonwechsel.
E.setFormation(s,custom);
for(let i=0;i<34;i++)E.playRound(s);
assert(E.nextSeason(s));assert.equal(s.formation,custom);assert(E.validateLineup(s));
assert(E.isSave(JSON.parse(JSON.stringify(s))));
// Gleich starke Spieler: offensive und defensive Grundordnungen unterscheiden sich.
const fixed={squad:t.squad.map(p=>({...p,rating:70,fitness:100,morale:75,attributes:Object.fromEntries(Object.keys(E.ATTRIBUTES).map(key=>[key,70])),injury:null,suspension:0,emergency:false}))};
const attack=E.lineupStats(fixed,E.autoLineup(fixed.squad,"4-3-3"),"Ausgewogen","4-3-3");
const defense=E.lineupStats(fixed,E.autoLineup(fixed.squad,"5-4-1"),"Ausgewogen","5-4-1");
assert(attack.att>defense.att);assert(attack.def<defense.def);
console.log("12 Vorlagen, individuelle Formationen, Spielberechnung, Marktvergleich und Saisonwechsel geprüft.");
