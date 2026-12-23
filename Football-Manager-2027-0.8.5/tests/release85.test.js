const E=require("../web/engine"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
let seed=85;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);Math.random=random;
const copy=x=>JSON.parse(JSON.stringify(x));
let s=E.newGame(44),t=s.teams[44];
const h=E.hierarchy(s);assert.equal(h.leaders.length,3);assert.equal(new Set(h.order.map(p=>E.personality(p)[0])).size,5);
const peer=t.squad.find(p=>p!==h.captain);const before=peer.morale;E.motivate(s,h.captain.id,"support");assert.equal(peer.morale,before+1);
const a=E.analysis85(s);assert(a.name&&a.ref.factor&&a.speed>0);
E.useStrategy(s,"counter");assert.equal(s.coach.plan.line,0);
E.confirmLineup(s);E.kickOff(s,true);
const t0=s.lineup[0],bench=t.squad.find(p=>p.pos==="TW"&&p.id!==t0),first=s.lineup[1];
function force(s,id,type){
 const plans=E.matchPlan(s,E.liveGame(s)),n=plans.flatMap(pl=>pl.team.squad.filter(q=>pl.ids.includes(q.id)&&!E.off85(s,q.id))).findIndex(p=>p.id===id);
 assert(n>=0);let i=0;
 Math.random=()=>{const j=i++-10;return j===n?(type==="injury"?0:.003):.5;};
 try{E.liveStep(s);}finally{Math.random=random;}
}
force(s,first,"yellow");assert.equal(s.live.incidents[0].type,"yellow");assert(!E.off85(s,first));
force(s,first,"yellow");assert.equal(E.off85(s,first),"second-yellow");assert(s.live.interrupt);
assert.throws(()=>E.sub(s,first,bench.id));
force(s,t0,"injury");assert.equal(E.off85(s,t0),"injury");
assert(E.isSave(s));const saved=copy(s);s=E.upgrade(copy(s));E.sub(s,t0,bench.id);assert.equal(s.live.out.length,1);assert(E.isSave(s));
while(s.live)E.liveStep(s);
assert.equal(E.findPlayer(s,first).p.redCards,1);assert.equal(E.findPlayer(s,first).p.yellowCards,2);assert.equal(E.findPlayer(s,first).p.suspension,1);
assert(E.findPlayer(s,t0).p.injury);assert.equal(s.lastResult.events.filter(e=>e.playerId===first).length,2);
assert(!s.lastResult.goals.some(g=>g.id===first&&g.min>10));assert(E.isSave(s));
const bad=copy(saved);bad.live.incidents[0].playerId="unknown";assert(!E.isSave(bad));
const store=new Map([["flutlicht-spielstand-v1",JSON.stringify(saved)]]),listeners={},app={innerHTML:"",addEventListener:(k,fn)=>listeners[k]=fn};
function boot(){vm.runInNewContext(fs.readFileSync(require.resolve("../web/app.js"),"utf8"),{window:{Engine:E,scrollTo(){},prompt:()=>"Testplan"},document:{getElementById:()=>app},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},navigator:{},location:{protocol:"file:"},Intl,console,URL,Blob,confirm:()=>true});}
const click=dataset=>listeners.click({target:{closest:()=>({dataset})}}),read=()=>JSON.parse(store.get("flutlicht-spielstand-v1"));
boot();click({action:"continue"});assert(app.innerHTML.includes("Gelb-Rot"));assert(app.innerHTML.includes("Ersatz wählen"));assert(app.innerHTML.includes("9 gegen 11")||app.innerHTML.includes("11 gegen 9"));
click({preset85:"hunt"});click({save85:"0"});click({preset85:"protect"});click({load85:"0"});assert.equal(read().coach.plan.press,2);assert(E.isSave(read()));
click({live:"finish"});click({page:"squad"});assert(app.innerHTML.includes("Kabinenhierarchie"));click({page:"tactics"});assert(app.innerHTML.includes("Gegneranalyse"));assert(app.innerHTML.includes("Testplan"));
console.log("Persönlichkeit, Kabine, Analyse, Gelb-Rot, Verletzung, Wechsel, Sperre, 2D-Anzeige, Plan- und Spielstandspeicherung OK.");
