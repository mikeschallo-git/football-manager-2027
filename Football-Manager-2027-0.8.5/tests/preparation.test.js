const E=require("../web/engine"),assert=require("node:assert/strict");
let seed=52;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const cup of [false,true])for(const home of [true,false]){
 const strong={att:83,def:83},weak={att:58,def:58};
 const o=E.matchOdds(home?strong:weak,home?weak:strong,home,true,cup);
 assert.equal(o.chance,.30);assert(o.normal>.5);
 let wins=0;
 for(let k=0;k<100000;k++){
   const r=o.draw();if(r.homeWon===home)wins++;
   if(r.i!==r.j)assert.equal(r.homeWon,r.i>r.j);
   else assert.equal(r.homeWon===null,!cup);
 }
 console.log(cup?"Pokal":"Liga",home?"Heim":"Auswärts",wins,"Siege / 100000");
 assert(Math.abs(wins-30000)<600);
}
const underdog=E.matchOdds({att:45,def:45},{att:90,def:90},true,true);
assert(underdog.chance<.30);assert.equal(underdog.normal,underdog.chance);
const s=E.newGame(0);assert(E.preparation(s).limited);assert(E.forecast(s).chance<=.3);
E.confirmLineup(s);assert(!E.preparation(s).limited);
assert(E.upgrade(JSON.parse(JSON.stringify(s))).reviewed);
E.playRound(s);assert(E.preparation(s).limited);E.train(s,"regeneration");assert(!E.preparation(s).limited);
E.playRound(s);assert(E.preparation(s).limited);E.runCamp(s,"recovery");assert(!E.preparation(s).limited);
E.playRound(s);assert(E.preparation(s).limited);E.setFormation(s,"4-3-3");assert(s.reviewed);
const id=s.lineup[0];E.selectPlayer(s,id);assert.equal(E.forecast(s),null);assert.throws(()=>E.confirmLineup(s));E.selectPlayer(s,id);assert(s.reviewed);
