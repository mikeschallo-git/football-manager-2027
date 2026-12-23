const E=require("../web/engine"),assert=require("node:assert/strict");
const s=E.newGame(0),t=s.teams[0],r=s.teams[1],p=t.squad.find(p=>s.lineup.includes(p.id)),cash=t.budget;
const sale=E.transferQuote(s,p,1);E.trade(s,p.id,1);assert.equal(t.budget,cash+sale.fee);assert(E.validateLineup(s));
const buy=E.transferQuote(s,p,1,1);E.trade(s,p.id,1,1);const after=cash+sale.fee-buy.fee;assert.equal(t.budget,after);E.renew(s,p.id);assert.equal(p.until,3);
r.budget=0;assert.throws(()=>E.trade(s,p.id,1));assert.equal(t.budget,after);
for(let i=0;i<34;i++)E.playRound(s);
E.nextSeason(s);assert(t.squad.includes(p));assert(E.isSave(s));
for(const f of Object.keys(E.FORMATIONS)){s.formation=f;s.lineup=E.autoLineup(t.squad,f);assert(E.validateLineup(s));}
console.log("Transfers, Budget, Vertrag und Saisonwechsel OK");
