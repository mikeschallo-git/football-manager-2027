const E=require("../web/engine"),assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm"),path=require("path");
let s=E.newGame(17);const orig=s.teams[17].budget,c=E.officeData(s);
assert.throws(()=>E.kickOff(s));E.clubAction(s,"expand");E.clubAction(s,"price",32);E.clubAction(s,"fans");assert.throws(()=>E.clubAction(s,"fans"));
E.clubAction(s,"negotiate",0);E.clubAction(s,"partner",0);E.clubAction(s,"press","win");
assert.throws(()=>E.clubAction(s,"partner",1));E.confirmLineup(s);E.kickOff(s);
let out=s.lineup[0],sub=s.teams[17].squad.find(p=>p.pos==="TW"&&!s.lineup.includes(p.id));E.liveStep(s);E.sub(s,out,sub.id);assert.throws(()=>E.sub(s,sub.id,out));assert.throws(()=>E.playRound(s));
s=E.upgrade(JSON.parse(JSON.stringify(s)));assert(E.isSave(s));while(s.live)E.liveStep(s);
assert.equal(s.round,1);assert.equal(s.manager.elapsed,1);assert.equal(s.lastResult.goals.length,s.lastResult.hg+s.lastResult.ag);
assert.equal(s.teams[17].budget,orig+E.officeData(s).ledger.reduce((a,x)=>a+x.amount,0));assert(s.lastResult.crowd>0);assert(E.isSave(s));
for(let i=1;i<34;i++){E.confirmLineup(s);E.kickOff(s);while(s.live)E.liveStep(s);assert(E.isSave(s));}
assert(E.nextSeason(s));assert.equal(E.officeData(s).partner,null);
const listeners={},app={innerHTML:"",addEventListener:(k,f)=>listeners[k]=f};let raw=null;
const ctx=vm.createContext({window:{Engine:E,scrollTo(){}},document:{getElementById:()=>app},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v},navigator:{},location:{protocol:"file:"},Intl,console,URL,Blob,confirm:()=>true});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../web/app.js"),"utf8"),ctx);
const click=dataset=>listeners.click({target:{closest:()=>({dataset})}});
click({action:"new-career"});click({action:"start"});click({page:"business"});assert(app.innerHTML.includes("Verhandeln"));click({biz:"partner",val:"1"});assert.equal(JSON.parse(raw).clubs71[0].partner.id,1);
click({page:"fans"});click({biz:"press",val:"win"});assert(app.innerHTML.includes("Deine Aussage"));click({page:"tactics"});assert(app.innerHTML.includes("Einzelanweisungen"));click({action:"check-xi"});click({live:"start"});assert(app.innerHTML.includes("Live-Ticker"));click({live:"step"});assert.equal(JSON.parse(raw).live.min,5);click({live:"tactic",choice:"Offensiv"});click({live:"finish"});assert.equal(JSON.parse(raw).round,1);assert(app.innerHTML.includes("Spielverlauf"));console.log("Live-Saison, Wechsel, Einnahmen und neue Ansichten OK");
