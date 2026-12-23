const E=require("../web/engine"),assert=require("node:assert/strict");
const seed=n=>Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const clubs=[0,8,17,20,37,44],results={};
for(const level of ["classic","hard","expert"]){
  let wins=0,draws=0,losses=0,budget=0;
  for(let i=0;i<clubs.length;i++){
    seed(2534+i*23);
    const s=E.newGame(clubs[i],level),t=s.teams[s.clubId],start=t.budget;
    for(let j=0;j<34;j++){s.lineup=E.autoLineup(t.squad,s.formation,s.difficulty);E.confirmLineup(s);E.train(s,"regeneration");E.playRound(s);}
    wins+=t.w;draws+=t.d;losses+=t.l;budget+=t.budget-start;assert(E.isSave(s));
  }
  results[level]={wins,draws,losses,games:clubs.length*34,meanBudgetGain:Math.round(budget/clubs.length)};
}
assert(results.classic.wins>results.hard.wins&&results.hard.wins>results.expert.wins);
assert(results.classic.meanBudgetGain>results.hard.meanBudgetGain&&results.hard.meanBudgetGain>results.expert.meanBudgetGain);
console.log("Reproduzierbarer Test: sechs Vereine, je 34 Spiele je Schwierigkeitsstufe. Ohne Transfers, Autoaufstellung und Regeneration.");
console.table(results);
