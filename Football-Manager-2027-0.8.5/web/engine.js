/* Flutlicht: reine Spielregeln ohne Browser-Abhängigkeiten. */
(function (root) {
  "use strict";
  const M=typeof module!=="undefined"&&module.exports?require("./manager.js"):root.ManagerLife;
  const CLUBS = [
    ["Nordhafen FC","NH","#39a7d4",80],["SC Auenstadt","AU","#f0bb53",77],
    ["Rasenfreunde Linden","RL","#b9e278",76],["Union Westbrück","UW","#eb7078",75],
    ["FC Bergtal","BT","#a7a5ed",74],["Eichenwald 09","EW","#d29a6d",73],
    ["Viktoria Falkenau","VF","#d9e3ed",72],["SV Küstenwind","KW","#72d9c8",71],
    ["Blauweiß Rosenfeld","BR","#75a9f7",71],["Grünstadt 1912","GS","#8cc392",70],
    ["Stern Rotfurt","SR","#f18162",69],["Sportfreunde Moorheim","SM","#d0adeb",68],
    ["ASV Hochberg","AH","#e8bd79",68],["FC Silberbach","SB","#a4d5e0",67],
    ["Fortuna Tannheim","FT","#94d4ab",66],["VfR Steinau","VS","#e4a599",65],
    ["Athletik Südpark","AS","#d8d27b",64],["SV Morgenau","MO","#b3b8f2",63],
    ["FC Goldbrück","GB","#e0b955",66],["Eintracht Buchenau","EB","#b88ad6",65],
    ["SV Havelstrand","HS","#6eb1df",64],["Löwen Felsheim","LF","#dd8e58",64],
    ["TSV Weidenfurt","TW","#80c495",63],["Rotweiß Emsfeld","RE","#e9767e",63],
    ["VfB Sonnenried","VS","#e5cc7b",62],["FC Wiesental","FW","#73a9a0",62],
    ["Sportclub Altenhafen","SA","#a1a7ec",61],["SV Kronental","SK","#baa377",61],
    ["Fortuna Dornbach","FD","#edaa91",60],["Union Heideblick","UH","#a5cf78",60],
    ["Viktoria Falkensee","VK","#8ccad6",59],["ASV Lerchenau","AL","#b497cb",59],
    ["FC Kieselburg","FK","#a8c0d0",58],["TSV Nordwiese","TN","#69c5aa",58],
    ["Eintracht Bachgrund","EG","#e6919e",57],["SV Birkenfels","BF","#c2be9a",56],
    ["FC Kranichstal","FK","#bc8ee2",59],["TSV Eulengrund","TE","#85c8b3",58],
    ["SC Eisenquell","SE","#bac7d6",57],["SV Hohenried","SH","#9ecf81",57],
    ["Fortuna Nebelwald","FN","#a1b3df",56],["VfR Apfelhain","VA","#eb9677",56],
    ["Union Talblick","UT","#edc56b",55],["FC Blaustein","FB","#76a5ea",55],
    ["Grünweiß Kieselau","GK","#8ac98e",54],["TSV Lichtenmoor","TL","#daa1cf",54],
    ["SV Waldbach","SW","#a4c7a6",53],["Sportfreunde Sternberg","SS","#e5ca8e",53],
    ["FC Wiesenbrück","WB","#b2b9e8",52],["Viktoria Rosenau","VR","#df8fa0",52],
    ["ASV Fichtenhain","AF","#9cc0bc",51],["SV Flusswacht","SF","#7db6cb",51],
    ["Eintracht Lerchenfeld","EL","#bca0da",50],["SC Eichental","SC","#cec58a",49],
    ["Atlético Maravento","AM","#f0a164",81],["Olympique Valmont","OV","#91b7ec",78],
    ["AC Montefiore","MC","#cf7e93",82],["Racing Newhaven","RN","#9cdbbc",76]
  ];
  const LEAGUES={1:"1. Liga",2:"2. Liga",3:"3. Liga"};
  let DOMESTIC=54;
  const original=CLUBS.slice();
  function configure(n){
    DOMESTIC=n===60?56:54;
    CLUBS.splice(0,CLUBS.length,...original.slice(0,54));
    if(DOMESTIC===56)CLUBS.push(["SV Silberhain","SI","#7bd3a6",49],["FC Morgenfels","MF","#d3a75d",48]);
    CLUBS.push(...original.slice(-4));
  }
  const CUP_RULES={
    national:{name:"Verbandspokal",weeks:[3,8,13,18,24,31],labels:["Vorrunde","Runde der 32","Achtelfinale","Viertelfinale","Halbfinale","Finale"],prizes:[40000,65000,95000,150000,240000,500000]},
    continental:{name:"Kontinentalpokal",weeks:[6,16,27],labels:["Viertelfinale","Halbfinale","Finale"],prizes:[120000,240000,650000]}
  };
  const initialDivision=id=>id<DOMESTIC?Math.min(3,Math.floor(id/18)+1):0;
  const leagueName=division=>LEAGUES[division]||"International";
  const FIRST = ["Jonas","Emil","Elias","Luca","Noah","Mika","Nico","Tom","Finn","Lennard","David","Oskar","Samuel","Luis","Yusuf","Leon","Paul","Timo","Ben","Jannis","Anton","Kian","Erik","Jan","Marlon","Lukas"];
  const LAST = ["Sommer","Bergmann","Winter","Reuter","Klein","Koch","Neumann","Wolf","Hansen","Fischer","Kaya","Weber","Brandt","Schuster","König","Baum","Schmidt","Meier","Krause","Richter","Engel","Lorenz","Becker","Falk","Stern","Schulz"];
  const PRESETS = ["4-4-2","4-3-3","4-2-3-1","4-1-4-1","4-3-2-1","4-1-2-1-2","4-2-2-2","4-5-1","3-5-2","3-4-3","5-3-2","5-4-1"];
  // Ein Torwart und zehn Feldspieler. 1–3 Mittelfeldreihen sind möglich.
  // Die Grenzwerte passen zur Mindestbesetzung, die der Transfermarkt garantiert.
  function formationParts(formation){
    if(typeof formation!=="string"||!/^\d(?:-\d){2,4}$/.test(formation))return null;
    const nums=formation.split("-").map(Number),def=nums[0],st=nums.at(-1),mid=nums.slice(1,-1);
    const mf=mid.reduce((a,b)=>a+b,0);
    if(def<3||def>5||st<1||st>3||mf<2||mf>5||mid.some(n=>n<1||n>5)||def+mf+st!==10)return null;
    return {def,mid,st};
  }
  function formationLimits(formation){
    const p=formationParts(formation);
    return p?{TW:1,ABW:p.def,MF:p.mid.reduce((a,b)=>a+b,0),ST:p.st}:null;
  }
  function formationRows(formation){
    const p=formationParts(formation);if(!p)throw Error("Ungültige Formation.");
    const names=p.mid.length===1?["Mittelfeld"]:p.mid.length===2?["Defensives Mittelfeld","Offensives Mittelfeld"]:["Defensives Mittelfeld","Zentrales Mittelfeld","Offensives Mittelfeld"];
    const row=(pos,roles,label)=>({pos,count:roles.length,roles,label});
    const mids=p.mid.map((n,i)=>{
      const deeper=p.mid.length>1&&i===0,higher=p.mid.length>1&&i===p.mid.length-1,central=deeper?"DM":higher?"OM":"ZM";
      if(n===1)return [central];
      if(n===2)return [central,central];
      if(n===3)return deeper?["ZM","DM","ZM"]:higher?["LM","OM","RM"]:p.st===3?["ZM","DM","ZM"]:["LM","ZM","RM"];
      if(n===4)return ["LM",central,central,"RM"];
      return ["LM","ZM",central,"ZM","RM"];
    });
    const backs=p.def===3?["IV","IV","IV"]:p.def===4?["LV","IV","IV","RV"]:["LAV","IV","IV","IV","RAV"];
    const fronts=p.st===1?["MS"]:p.st===2?["MS","HS"]:["LA","MS","RA"];
    return [row("ST",fronts,"Sturm"),...mids.map((roles,i)=>row("MF",roles,names[i])).reverse(),row("ABW",backs,"Abwehr"),row("TW",["TW"],"Tor")];
  }
  const FORMATIONS=Object.fromEntries(PRESETS.map(f=>[f,formationLimits(f)]));
  const POSITIONS = ["TW","ABW","MF","ST"];
  const TACTICS = ["Ausgewogen","Offensiv","Defensiv"];
  const clamp = (x, a, b) => Math.max(a, Math.min(b,x));
  const DIFFICULTIES={
    classic:{name:"Klassisch",description:"Das bisherige Spielgefühl.",ai:0,fatigue:0,load:0,training:1,risk:1,cost:[0,0,0,0],buy:1,sell:1,salary:1},
    hard:{name:"Anspruchsvoll",description:"Flexiblere Gegner, wichtige Fitness und höhere Transfer- und Betriebskosten.",ai:4.7,recovery:7,fatigue:.15,load:4,training:.72,risk:1.55,cost:[0,195000,100000,50000],buy:1.12,sell:.88,salary:1.3},
    expert:{name:"Profi",description:"Noch besser vorbereitete Gegner, härtere Belastung, teurere Verpflichtungen und geringere finanzielle Spielräume.",ai:7.7,recovery:10,fatigue:.23,load:6,training:.56,risk:1.9,cost:[0,265000,135000,70000],buy:1.25,sell:.78,salary:1.55}
  };
  const difficultyOf=s=>DIFFICULTIES[s.difficulty]||DIFFICULTIES.hard;
  function setDifficulty(s,key){
    if(!Object.hasOwn(DIFFICULTIES,key)||s.live)throw Error("Schwierigkeit kann während eines Live-Spiels nicht geändert werden.");
    s.difficulty=key;
  }
  const clubCosts=s=>difficultyOf(s).cost[s.teams[s.clubId].division];
  const randomInt = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
  const avg = a => a.length ? a.reduce((s,n)=>s+n,0)/a.length : 0;
  // Individuelle Fähigkeiten; Werte 1–99. Gewichte richten sich nach der Position.
  const BASE_ATTRIBUTES={speed:"Schnelligkeit",shot:"Abschluss",pass:"Passspiel",technique:"Technik",tackling:"Zweikampf",heading:"Kopfball",stamina:"Ausdauer",reflex:"Reflexe",handling:"Fangsicherheit",positioning:"Stellungsspiel",kicking:"Abspiel"};
  const EXTRA_ATTRIBUTES={acceleration:"Antritt",crossing:"Flanken",dribbling:"Dribbling",vision:"Spielübersicht",marking:"Manndeckung",anticipation:"Antizipation",strength:"Körperkraft",composure:"Nervenstärke"};
  const ATTRIBUTES={...BASE_ATTRIBUTES,...EXTRA_ATTRIBUTES};
  const FIELD_ATTRS=["speed","shot","pass","technique","tackling","heading","stamina",...Object.keys(EXTRA_ATTRIBUTES)];
  const ROLE_DEFS={
    TW:{group:"TW",name:"Torwart",keys:["reflex","handling","positioning","kicking","anticipation","composure"]},
    LV:{group:"ABW",name:"Linksverteidiger",keys:["tackling","marking","speed","crossing","stamina"]},
    IV:{group:"ABW",name:"Innenverteidiger",keys:["tackling","marking","heading","strength","anticipation"]},
    RV:{group:"ABW",name:"Rechtsverteidiger",keys:["tackling","marking","speed","crossing","stamina"]},
    LAV:{group:"ABW",name:"Linker Wingback",keys:["speed","stamina","crossing","dribbling","tackling"]},
    RAV:{group:"ABW",name:"Rechter Wingback",keys:["speed","stamina","crossing","dribbling","tackling"]},
    DM:{group:"MF",name:"Defensives Mittelfeld",keys:["tackling","anticipation","pass","marking","stamina"]},
    ZM:{group:"MF",name:"Zentrales Mittelfeld",keys:["pass","vision","technique","stamina","composure"]},
    OM:{group:"MF",name:"Offensives Mittelfeld",keys:["vision","pass","dribbling","shot","technique"]},
    LM:{group:"MF",name:"Linkes Mittelfeld",keys:["crossing","speed","dribbling","pass","stamina"]},
    RM:{group:"MF",name:"Rechtes Mittelfeld",keys:["crossing","speed","dribbling","pass","stamina"]},
    LA:{group:"ST",name:"Linksaußen",keys:["speed","acceleration","dribbling","crossing","shot"]},
    RA:{group:"ST",name:"Rechtsaußen",keys:["speed","acceleration","dribbling","crossing","shot"]},
    MS:{group:"ST",name:"Mittelstürmer",keys:["shot","heading","strength","composure","anticipation"]},
    HS:{group:"ST",name:"Hängende Spitze",keys:["technique","vision","shot","pass","dribbling"]}
  };
  const ROLE_CODES=Object.keys(ROLE_DEFS);
  const ROLE_PATTERNS={TW:["TW"],ABW:["LV","IV","IV","RV","LAV","RAV","IV"],MF:["LM","DM","ZM","OM","RM","ZM","DM","OM"],ST:["LA","MS","RA","HS","MS"]};
  function primaryRole(p){return p.role??ROLE_PATTERNS[p.pos][hash(p.id)%ROLE_PATTERNS[p.pos].length];}
  function initialAffinity(p,role){
    const native=primaryRole(p),g=ROLE_DEFS[role]?.group;
    if(role===native)return 100;
    if(!g||g!==p.pos)return 0;
    const close=[["LV","LAV"],["RV","RAV"],["DM","ZM","OM"],["MS","HS"]];
    if(close.some(group=>group.includes(role)&&group.includes(native)))return 76;
    return 58+hash(p.id+"|role|"+role)%11;
  }
  function positionFamiliarity(p,role){return p.affinity?.[role]??initialAffinity(p,role);}
  function initRole(p,index){
    if(!p.role||ROLE_DEFS[p.role]?.group!==p.pos){
      const pattern=ROLE_PATTERNS[p.pos],offset={TW:0,ABW:2,MF:9,ST:17}[p.pos];
      let n=index;
      if(n===undefined){const tail=String(p.id).split("-").at(-1);n=/^\d+$/.test(tail)?Number(tail):hash(p.id);}
      p.role=pattern[((n-offset)%pattern.length+pattern.length)%pattern.length];
      p.affinity={};p.retraining=null;
    }
    p.affinity??={};
    for(const role of ROLE_CODES)if(ROLE_DEFS[role].group===p.pos&&p.affinity[role]===undefined)p.affinity[role]=initialAffinity(p,role);
    p.affinity[p.role]=100;p.retraining??=null;
  }
  function roleOptions(p){return ROLE_CODES.filter(r=>(p.pos==="TW")===(r==="TW")&&r!==primaryRole(p));}
  function roleStrength(p,role){
    if(!ROLE_DEFS[role])return p.rating;
    const attrs=attrsOf(p),specific=avg(ROLE_DEFS[role].keys.map(k=>attrs[k]??p.rating));
    return clamp(Math.round(.66*p.rating+.34*specific-(100-positionFamiliarity(p,role))*.20),1,99);
  }
  function expandAttributes(attrs,p){
    const pairs={acceleration:["speed","stamina"],crossing:["pass","technique"],dribbling:["technique","speed"],vision:["pass","positioning"],marking:["tackling","positioning"],anticipation:["positioning","technique"],strength:["heading","stamina"],composure:["technique","shot"]};
    for(const [key,related] of Object.entries(pairs))if(attrs[key]===undefined){
      let values=related.map(k=>attrs[k]??p.rating);
      if(p.pos!=="TW"&&related.includes("positioning"))values=values.map((v,i)=>related[i]==="positioning"?p.rating:v);
      if(p.pos==="TW"&&key==="composure")values=[attrs.handling,attrs.reflex];
      attrs[key]=clamp(Math.round(avg(values)+(hash(p.id+"|extra|"+key)%13)-6),1,99);
    }
    return attrs;
  }
  const GK_ATTRS=["reflex","handling","positioning","kicking"];
  const WEIGHTS={
    TW:{reflex:3,handling:2,positioning:2,kicking:1,stamina:.5,speed:.5},
    ABW:{tackling:3,heading:2,speed:1,stamina:1,pass:1,technique:1,shot:.3},
    MF:{pass:3,technique:2,stamina:1.5,speed:1,tackling:1,shot:1,heading:.5},
    ST:{shot:3,speed:2,technique:1.7,heading:1.5,stamina:1,pass:.8,tackling:.2}
  };
  const BIAS={
    TW:{speed:-9,shot:-29,pass:-8,technique:-12,tackling:-21,heading:-17,stamina:-7},
    ABW:{tackling:9,heading:6,shot:-15,technique:-3,pass:-2},
    MF:{pass:9,technique:6,stamina:4,heading:-8,tackling:-3,shot:-3},
    ST:{shot:10,speed:5,heading:4,pass:-5,tackling:-17,stamina:-2}
  };
  function hash(text){
    let h=2166136261;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;
  }
  function weightedRating(attrs,pos){
    const entries=Object.entries(WEIGHTS[pos]);
    return Math.round(entries.reduce((sum,[key,w])=>sum+attrs[key]*w,0)/entries.reduce((sum,[,w])=>sum+w,0));
  }
  function generateAttributes(p){
    const attrs={};
    for(const key of Object.keys(BASE_ATTRIBUTES)){
      const bias=GK_ATTRS.includes(key)&&p.pos!=="TW"?-40:BIAS[p.pos][key]||0;
      attrs[key]=clamp(Math.round(p.rating+bias+(hash(p.id+"|"+key)%23)-11),1,99);
    }
    // Kalibrierung erhält die bisherige Gesamtstärke bei der Spielstandmigration.
    const keys=Object.keys(WEIGHTS[p.pos]);
    for(let i=0;i<80;i++){
      const delta=p.rating-weightedRating(attrs,p.pos);
      if(!delta)break;
      for(const key of keys)attrs[key]=clamp(attrs[key]+Math.sign(delta),1,99);
    }
    return expandAttributes(attrs,p);
  }
  const attrsOf=p=>p.attributes??generateAttributes(p);
  function initPlayer(p,index){
    p.attributes??=generateAttributes(p);expandAttributes(p.attributes,p);initRole(p,index);p.injury??=null;p.suspension??=0;
    p.yellowCards??=0;p.redCards??=0;p.yellowProgress??=0;p.trainingFocus??="team";
    p.emergency??=false;
    return p;
  }
  function talent(p){return p.potential>=87?"Ausnahmetalent":p.potential>=80?"Großes Talent":p.potential>=72?"Gutes Potenzial":"Solider Kaderspieler";}
  function attributeKeys(p){return p.pos==="TW"?[...GK_ATTRS,"speed","stamina","pass","anticipation","composure","strength"]:[...FIELD_ATTRS];}
  function isAvailable(p){return !!p&&!(p.injury?.remaining>0)&&!(p.suspension>0);}
  function availability(p){
    const reasons=[];
    if(p.injury?.remaining>0)reasons.push(p.injury.type+" · "+p.injury.remaining+" Spieltag(e)");
    if(p.suspension>0)reasons.push("Gesperrt · "+p.suspension+" Spieltag(e)");
    return reasons.length?reasons.join(" / "):p.emergency?"Aushilfe · einsatzbereit":"Einsatzbereit";
  }
  const regularSquad=t=>t.squad.filter(p=>!p.emergency);
  function findPlayer(s,id){
    for(const t of s.teams){const p=t.squad.find(q=>q.id===id);if(p)return {p,t};}
    return null;
  }

  // Verletzungen und Sperren dürfen eine Karriere niemals blockieren.
  // Nur bei Positionsengpässen wird eine schwächere, nicht handelbare Aushilfe
  // aus dem Nachwuchs für die benötigte Zeit in den Spieltagskader aufgenommen.
  function ensureCoverage(s,t,formation,announce=false){
    const limits=formationLimits(formation);
    if(!limits)throw Error("Ungültige Formation.");
    const regular=regularSquad(t),old=t.squad.filter(p=>p.emergency),needed=[];
    for(const pos of POSITIONS){
      let count=Math.max(0,limits[pos]-regular.filter(p=>p.pos===pos&&isAvailable(p)).length);
      const keep=old.filter(p=>p.pos===pos&&isAvailable(p)).slice(0,count);
      needed.push(...keep);count-=keep.length;
      while(count-->0){
        let n=1,id;
        do{id="E-"+s.season+"-"+s.round+"-"+t.id+"-"+pos+"-"+n++;}while(t.squad.some(p=>p.id===id)||needed.some(p=>p.id===id));
        const rating=clamp(Math.round(t.strength-22),35,56);
        const p=initPlayer({id,name:"Aushilfe "+pos+" "+(n-1),pos,age:19,rating,potential:rating+5,fitness:100,morale:72,goals:0,apps:0,wage:0,until:s.season,emergency:true});
        needed.push(p);
        if(announce&&t.id===s.clubId)addNews(s,"Nachwuchsaushilfe",p.name+" ergänzt deinen Spieltagskader wegen fehlender einsatzbereiter Spieler.");
      }
    }
    t.squad=[...regular,...needed];
    // Referenzen aus einer manuell angepassten Elf dürfen nicht auf entfernte Aushilfen zeigen.
    if(t.id===s.clubId)s.lineup=s.lineup.filter(id=>t.squad.some(p=>p.id===id));
  }
  function refreshLineup(s,announce=true){
    const t=s.teams[s.clubId];
    const before=s.lineup.join("|");
    ensureCoverage(s,t,s.formation,announce);
    s.lineup=fitLineup(t.squad,s.formation,s.lineup);
    if(before!==s.lineup.join("|"))s.reviewed=false;
    return s.lineup;
  }
  const INJURIES=[["Prellung",1,1],["Muskelzerrung",2,3],["Bänderverletzung",4,6],["Muskelverletzung",3,5]];
  function injure(p,roll=Math.random()){
    const item=roll<.48?INJURIES[0]:roll<.8?INJURIES[1]:roll<.92?INJURIES[3]:INJURIES[2];
    p.injury={type:item[0],remaining:randomInt(item[1],item[2])};
    p.fitness=clamp(p.fitness-12,35,100);
    return p.injury;
  }
  function recordCard(p,type){
    initPlayer(p);
    let yellow=type==="yellow"?1:type==="second-yellow"?2:0;
    p.yellowCards+=yellow;p.yellowProgress+=yellow;
    let accumulation=false;
    if(p.yellowProgress>=5){p.yellowProgress-=5;p.suspension=Math.max(p.suspension,1);accumulation=true;}
    if(type==="red"||type==="second-yellow"){
      p.redCards++;p.suspension=Math.max(p.suspension,type==="red"?2:1);
    }
    return accumulation;
  }
  function matchEvents(s,t,ids,tactic,strictness=1){
    const events=[];
    for(const p of t.squad.filter(p=>ids.includes(p.id))){
      const attrs=attrsOf(p);
      const injuryRisk=clamp(.014+(100-p.fitness)*(.00055+difficultyOf(s).fatigue*.0018)+(70-attrs.stamina)*.00016,.005,.075);
      if(Math.random()<injuryRisk*(t.id===s.clubId?injuryMultiplier(s):1)){
        const injury=injure(p);
        events.push({teamId:t.id,playerId:p.id,name:p.name,type:"injury",detail:injury.type+" · "+injury.remaining+" Spieltag(e)"});
      }
      const aggression=t.id===s.clubId?(s.live?(s.live.work?.[p.id]?.risk??0):s.coach.plan.risk-1):0;
      const aggressive=tactic==="Defensiv"?.015:tactic==="Offensiv"?.006:0;
      const yellowRisk=(p.pos==="TW"?.024:p.pos==="ABW"?.17:p.pos==="MF"?.13:.09)+aggressive;
      const r=Math.random()/((1+aggression*.48)*strictness);
      const card=r<(p.pos==="TW"?.001:.005)?"red":r<yellowRisk?(Math.random()<.028?"second-yellow":"yellow"):null;
      if(card){
        const accumulation=recordCard(p,card);
        events.push({teamId:t.id,playerId:p.id,name:p.name,type:card,detail:card==="red"?"Rot · 2 Spiele Sperre":card==="second-yellow"?"Gelb-Rot · 1 Spiel Sperre":accumulation?"5. Gelbe Karte · 1 Spiel Sperre":"Gelbe Karte"});
      }
    }
    return events;
  }
  function tickHealth(s,t,blocked){
    for(const p of t.squad){
      if(!blocked.has(p.id))continue;
      if(p.injury?.remaining>0){
        p.injury.remaining--;
        if(p.injury.remaining===0){
          p.injury=null;
          if(t.id===s.clubId&&!p.emergency)addNews(s,"Wieder fit",p.name+" ist nach seiner Verletzung wieder einsatzfähig.",{category:"medizin",page:"training",playerId:p.id});
        }
      }
      if(p.suspension>0){
        p.suspension--;
        if(p.suspension===0&&t.id===s.clubId&&!p.emergency)addNews(s,"Sperre abgelaufen",p.name+" darf wieder eingesetzt werden.",{category:"medizin",page:"training",playerId:p.id});
      }
    }
  }

  // Scouting: maximal drei Aufträge; Berichte werden nach zwei Ligaspielen erstellt.
  const SCOUT_COST=12000,SCOUT_DAYS=2,SCOUT_SLOTS=3;
  function cleanScouting(s){
    const external=new Set(s.teams.filter(t=>t.id!==s.clubId).flatMap(t=>regularSquad(t).map(p=>p.id)));
    s.scouting.watchlist=s.scouting.watchlist.filter(id=>external.has(id));
    s.scouting.jobs=s.scouting.jobs.filter(j=>external.has(j.id));
    s.scouting.reports=s.scouting.reports.filter(r=>external.has(r.id));
  }
  function toggleWatch(s,id){
    const found=findPlayer(s,id);
    if(!found||found.t.id===s.clubId||found.p.emergency)throw Error("Nur externe reguläre Spieler können beobachtet werden.");
    const list=s.scouting.watchlist;
    if(list.includes(id)){s.scouting.watchlist=list.filter(x=>x!==id);return false;}
    list.push(id);return true;
  }
  const scoutReport=(s,id)=>s.scouting.reports.find(r=>r.id===id)||null;
  const scoutJob=(s,id)=>s.scouting.jobs.find(j=>j.id===id)||null;
  function startScout(s,id){
    const found=findPlayer(s,id),mine=s.teams[s.clubId];
    if(!found||found.t.id===s.clubId||found.p.emergency)throw Error("Dieser Spieler kann nicht gescoutet werden.");
    if(s.round===s.schedule.length)throw Error("Beginne zuerst die neue Saison.");
    if(scoutJob(s,id))throw Error("Für diesen Spieler läuft bereits ein Auftrag.");
    if(s.scouting.jobs.length>=SCOUT_SLOTS)throw Error("Alle drei Scouting-Aufträge sind belegt.");
    const cost=scoutCost(s);if(mine.budget<cost)throw Error("Nicht genügend Budget für das Scouting.");
    mine.budget-=cost;
    if(!s.scouting.watchlist.includes(id))s.scouting.watchlist.push(id);
    s.scouting.jobs.push({id,remaining:scoutDuration(s)});
    addNews(s,"Scouting beauftragt",found.p.name+" wird für "+cost.toLocaleString("de-DE")+" € beobachtet. Bericht nach "+scoutDuration(s)+" Spieltag(en) oder Vorbereitungswochen.");
    return true;
  }
  function cancelScout(s,id){
    if(!scoutJob(s,id))return false;
    s.scouting.jobs=s.scouting.jobs.filter(j=>j.id!==id);
    return true;
  }
  function tickScouting(s){
    cleanScouting(s);
    for(const job of s.scouting.jobs){
      job.remaining--;
      if(job.remaining>0)continue;
      const found=findPlayer(s,job.id);
      if(!found)continue;
      const p=found.p;
      const report={id:p.id,season:s.season,round:Math.max(1,s.round),...(s.summer?.phase==="prep"?{summerWeek:s.summer.week}:{}),pos:p.pos,age:p.age,rating:p.rating,potential:p.potential,attributes:{...attrsOf(p)},talent:talent(p)};
      s.scouting.reports=s.scouting.reports.filter(r=>r.id!==p.id);
      s.scouting.reports.unshift(report);
      addNews(s,"Scoutingbericht verfügbar",p.name+" · Stärke "+report.rating+" · Potenzial "+report.potential+". Vollständige Fähigkeiten sind im Profil sichtbar.");
    }
    s.scouting.jobs=s.scouting.jobs.filter(j=>j.remaining>0);
  }

  // Trainingsplan: ein Training pro Ligaspieltag, individuelle Schwerpunkte.
  const TRAINING_FOCI={balanced:"Ausgewogen",regeneration:"Regeneration",technik:"Technik",abschluss:"Abschluss",passspiel:"Passspiel",zweikampf:"Zweikampf",kopfball:"Kopfball",tempo:"Schnelligkeit",ausdauer:"Ausdauer",torwart:"Torwarttraining"};
  const INTENSITIES={light:"Leicht",normal:"Normal",high:"Intensiv"};
  const FOCUS_ATTRS={technik:["technique","dribbling"],abschluss:["shot","composure"],passspiel:["pass","technique","vision","crossing"],zweikampf:["tackling","heading","marking","strength"],kopfball:["heading","strength"],tempo:["speed","acceleration"],ausdauer:["stamina"],torwart:[...GK_ATTRS,"anticipation"]};
  const CAMPS={
    recovery:{name:"Regenerationslager",cost:85000,description:"Mehr Frische und Moral, kaum Belastung.",focus:"regeneration"},
    technique:{name:"Techniklager",cost:125000,description:"Positionsgerechte technische Fähigkeiten, leichte Belastung.",focus:"technik"},
    conditioning:{name:"Konditionslager",cost:150000,description:"Ausdauer und Schnelligkeit, spürbare Belastung.",focus:"ausdauer"}
  };
  function setTrainingPlan(s,focus,intensity){
    if(!Object.hasOwn(TRAINING_FOCI,focus)||!Object.hasOwn(INTENSITIES,intensity))throw Error("Ungültiger Trainingsplan.");
    s.training.focus=focus;s.training.intensity=intensity;
  }
  function setPlayerTraining(s,id,focus){
    const p=s.teams[s.clubId].squad.find(q=>q.id===id);
    if(!p||p.emergency||!(focus==="team"||Object.hasOwn(TRAINING_FOCI,focus)))throw Error("Ungültiges Individualtraining.");
    if(focus==="torwart"&&p.pos!=="TW")throw Error("Torwarttraining ist für Torhüter vorgesehen.");
    p.trainingFocus=focus;
  }
  function playerForRole(s,id){
    const p=s.teams[s.clubId].squad.find(q=>q.id===id&&!q.emergency);
    if(!p||s.live)throw Error("Der Spieler ist nicht für diese Maßnahme verfügbar.");
    return p;
  }
  function startRetraining(s,id,role){
    const p=playerForRole(s,id);
    if(!roleOptions(p).includes(role)||positionFamiliarity(p,role)>=100)throw Error("Diese Position kann nicht neu erlernt werden.");
    p.affinity[role]=Math.max(positionFamiliarity(p,role),ROLE_DEFS[role].group===p.pos?55:30);
    p.retraining=role;return p.affinity[role];
  }
  function cancelRetraining(s,id){playerForRole(s,id).retraining=null;}
  function changePrimaryRole(s,id,role){
    const p=playerForRole(s,id),target=ROLE_DEFS[role];
    if(!target||positionFamiliarity(p,role)<100||(p.pos==="TW")!==(role==="TW"))throw Error("Die neue Position muss vollständig erlernt sein.");
    if(target.group!==p.pos){
      if(regularSquad(s.teams[s.clubId]).filter(q=>q.pos===p.pos).length<=minDepth7[p.pos])throw Error("Der bisherige Mannschaftsteil benötigt noch Ersatz. Verstärke zuerst den Kader.");
      p.pos=target.group;p.rating=clamp(weightedRating(attrsOf(p),p.pos),1,p.potential);
    }
    p.role=role;initRole(p);p.retraining=null;s.reviewed=false;refreshLineup(s,true);
    addNews(s,"Neue Hauptposition",p.name+" spielt nun als "+target.name+".",{category:"kader",page:"squad",playerId:p.id});return true;
  }
  function practiceRole(s,p,report){
    const role=p.retraining;if(!role||p.injury)return;
    const same=ROLE_DEFS[role].group===p.pos,step=Math.max(2,(same?8:6)+(p.age<=23?2:p.age>=30?-2:0)-(p.fitness<65?2:0)+staffLevel(s,"coach")),before=positionFamiliarity(p,role);
    p.affinity[role]=Math.min(100,before+step);p.fitness=clamp(p.fitness-2,35,100);
    report.retraining??=[];report.retraining.push({id:p.id,name:p.name,role,progress:p.affinity[role]});
    if(p.affinity[role]===100){p.retraining=null;addNews(s,"Position erlernt",p.name+" beherrscht jetzt "+ROLE_DEFS[role].name+". Du kannst die Hauptposition im Profil ändern.",{category:"kader",page:"squad",playerId:p.id});}
  }
  function trainingKeys(p,focus){
    if(focus==="regeneration")return [];
    if(focus==="balanced")return [...new Set([...Object.keys(WEIGHTS[p.pos]),...ROLE_DEFS[primaryRole(p)].keys])];
    if(p.pos==="TW"&&focus==="technik")return ["kicking","handling"];
    if(focus==="torwart"&&p.pos!=="TW")return Object.keys(WEIGHTS[p.pos]);
    return FOCUS_ATTRS[focus]||Object.keys(WEIGHTS[p.pos]);
  }
  function increaseAttribute(p,key,amount=1){
    if(p.rating>=p.potential||p.attributes[key]>=99)return 0;
    const previous=p.attributes[key];
    p.attributes[key]=clamp(previous+amount,1,99);
    while(p.attributes[key]>previous&&weightedRating(p.attributes,p.pos)>p.potential)p.attributes[key]--;
    if(p.attributes[key]!==previous)p.rating=clamp(weightedRating(p.attributes,p.pos),1,p.potential);
    return p.attributes[key]-previous;
  }
  function shiftRating(p,delta){
    const old=p.rating,target=clamp(old+delta,1,Math.max(old,p.potential));
    if(target===old)return;
    const keys=Object.keys(WEIGHTS[p.pos]);
    for(const key of keys)p.attributes[key]=clamp(p.attributes[key]+Math.sign(delta),1,99);
    p.rating=clamp(weightedRating(p.attributes,p.pos),1,p.potential);
  }
  function runTraining(s,legacyFocus){
    if(s.trained||s.round===s.schedule.length)return false;
    if(legacyFocus!==undefined){
      if(!Object.hasOwn(TRAINING_FOCI,legacyFocus))return false;
      setTrainingPlan(s,legacyFocus,s.training.intensity);
    }
    const rules=difficultyOf(s),mine=s.teams[s.clubId],plan=s.training,players=regularSquad(mine),report={season:s.season,round:s.round+1,kind:"training",...(s.summer?.phase==="prep"?{summerWeek:s.summer.week}:{}),gains:[],injuries:[],rehab:0,participants:players.length,fitnessBefore:Math.round(avg(players.map(p=>p.fitness))),fitnessAfter:0};
    for(const p of players){
      if(p.injury){p.fitness=clamp(p.fitness+5,35,100);report.rehab++;continue;}
      practiceRole(s,p,report);
      const focus=p.trainingFocus==="team"?plan.focus:p.trainingFocus;
      if(focus==="regeneration"){p.fitness=clamp(p.fitness+(rules.ai?(plan.intensity==="light"?10:8):(plan.intensity==="light"?14:12)),35,100);p.morale=clamp(p.morale+(rules.ai?0:1),25,100);continue;}
      p.fitness=clamp(p.fitness-(plan.intensity==="high"?9+rules.load:plan.intensity==="normal"?5+Math.round(rules.load/2):1),35,100);
      const chance=(plan.intensity==="high"?.68:plan.intensity==="normal"?.48:.29)*(p.age<25?1.12:p.age>31?.6:1)*rules.training*(rules.ai&&p.fitness<65?.65:1);
      const keys=trainingKeys(p,focus);
      if(keys.length&&Math.random()<Math.min(.95,chance*(1+.07*staffLevel(s,"coach")+.06*mentorLevel(s,"development")))){
        const key=keys[randomInt(0,keys.length-1)],gain=increaseAttribute(p,key,plan.intensity==="high"&&Math.random()<.25?2:1);
        if(gain>0)report.gains.push({id:p.id,name:p.name,key,gain});
      }
      const risk=clamp(((plan.intensity==="high"?.012:plan.intensity==="normal"?.003:.0005)+(100-p.fitness)*.00017)*rules.risk,0,.065);
      if(Math.random()<risk*injuryMultiplier(s)){
        const injury=injure(p,Math.random()*.8);
        report.injuries.push({id:p.id,name:p.name,detail:injury.type+" · "+injury.remaining+" Spieltag(e)"});
        M.notify(s,"medizin","Trainingsverletzung",p.name+" · "+injury.type+" · "+injury.remaining+" Pflichtspiel(e) Ausfall",{page:"training",playerId:p.id});
      }
    }
    report.fitnessAfter=Math.round(avg(players.map(p=>p.fitness)));
    plan.lastReport=report;s.trained=true;
    if(report.injuries.length)refreshLineup(s,true);
    addNews(s,"Training abgeschlossen",report.gains.length+" Fähigkeitsverbesserungen, "+report.injuries.length+" Trainingsverletzungen. Ø Fitness "+report.fitnessAfter+" %.");
    return true;
  }
  function runCamp(s,kind){
    const camp=CAMPS[kind],plan=s.training,mine=s.teams[s.clubId];
    if(!camp)throw Error("Unbekanntes Trainingslager.");
    if(s.round===s.schedule.length)throw Error("Beginne zuerst die neue Saison.");
    if(plan.campSeason===s.season)throw Error("Ein Trainingslager pro Saison ist möglich.");
    if(mine.budget<camp.cost)throw Error("Nicht genügend Budget für das Trainingslager.");
    const players=regularSquad(mine);
    const report={season:s.season,round:s.round+1,kind:"camp",camp:kind,...(s.summer?.phase==="prep"?{summerWeek:s.summer.week}:{}),gains:[],injuries:[],rehab:0,participants:players.length,fitnessBefore:Math.round(avg(players.map(p=>p.fitness))),fitnessAfter:0};
    mine.budget-=camp.cost;plan.campSeason=s.season;
    for(const p of players){
      p.morale=clamp(p.morale+5,25,100);
      if(p.injury){p.fitness=clamp(p.fitness+6,35,100);report.rehab++;continue;}
      if(kind==="recovery"){p.fitness=clamp(p.fitness+20,35,100);continue;}
      const keys=kind==="conditioning"?["stamina","speed"]:p.pos==="TW"?["handling","kicking","reflex"]:p.pos==="ABW"?["tackling","heading","pass"]:p.pos==="MF"?["pass","technique"]:["shot","technique","heading"];
      for(const key of keys){
        const gain=increaseAttribute(p,key,1);
        if(gain>0)report.gains.push({id:p.id,name:p.name,key,gain});
      }
      p.fitness=clamp(p.fitness-(kind==="conditioning"?8:4),35,100);
    }
    report.fitnessAfter=Math.round(avg(players.map(p=>p.fitness)));plan.lastCamp=report;
    addNews(s,camp.name+" abgeschlossen",camp.cost.toLocaleString("de-DE")+" € · "+report.gains.length+" Fähigkeitsverbesserungen · Ø Fitness "+report.fitnessAfter+" %.");
    return report;
  }

  function makeSquad(team, rng=Math.random) {
    const roll=(a,b)=>Math.floor(rng()*(b-a+1))+a;
    const positions = ["TW","TW",...Array(7).fill("ABW"),...Array(8).fill("MF"),...Array(5).fill("ST")];
    return positions.map((pos,i) => {
      const age = roll(18,34);
      const rating = clamp(team.strength + roll(-11,9),42,90);
      return {id:team.id+"-"+i,name:FIRST[(i*7+team.id*5)%FIRST.length]+" "+LAST[(i*3+team.id*11)%LAST.length],pos,age,rating,fitness:100,morale:75,potential:clamp(rating+roll(0,age<24?12:4),rating,96),goals:0,apps:0};
    });
  }
  function schedule(n) {
    if(n%2) throw Error("Gerade Mannschaftszahl benötigt");
    const ring = Array.from({length:n},(_,i)=>i), rounds=[];
    for(let round=0;round<n-1;round++){
      const games=[];
      for(let i=0;i<n/2;i++){
        const a=ring[i], b=ring[n-1-i];
        games.push({home:(round+i)%2?a:b,away:(round+i)%2?b:a,hg:null,ag:null});
      }
      rounds.push(games);
      ring.splice(1,0,ring.pop());
    }
    return rounds.concat(rounds.map(games=>games.map(g=>({home:g.away,away:g.home,hg:null,ag:null}))));
  }
  const lineupScore=p=>p.rating+p.fitness*.16+p.morale*.06;
  function allocatePositions(candidates,slots,previous=[],fatigueWeight=.16){
    const count=slots.length,full=(1<<count)-1,states=Array(full+1).fill(null),preferred=new Set(previous);
    states[0]={score:0,players:Array(count).fill(null),n:0};
    for(const p of candidates){
      const base=p.fitness*fatigueWeight+p.morale*.06+(preferred.has(p.id)?1000:0)-(p.emergency?10000:0),scores=slots.map(role=>roleStrength(p,role)+base);
      for(let mask=full-1;mask>=0;mask--){
      const current=states[mask];if(!current)continue;
      for(let j=0;j<count;j++)if(!(mask&(1<<j))){
        const next=mask|(1<<j),score=current.score+scores[j];
        if(!states[next]||score>states[next].score){const players=current.players.slice();players[j]=p;states[next]={score,players,n:current.n+1};}
      }
      }
    }
    return (states[full]??states.filter(Boolean).sort((a,b)=>b.n-a.n||b.score-a.score)[0]).players;
  }
  function assignedSlots(squad,ids,formation){
    const rows=formationRows(formation),chosen=new Set(ids),assignments={};
    for(const pos of POSITIONS){
      const slots=rows.filter(r=>r.pos===pos).flatMap(r=>r.roles);
      assignments[pos]=allocatePositions(squad.filter(p=>chosen.has(p.id)&&p.pos===pos),slots).map((player,i)=>({player,role:slots[i]}));
    }
    const cursor={TW:0,ABW:0,MF:0,ST:0};
    return rows.map(row=>{const start=cursor[row.pos];cursor[row.pos]+=row.count;return {...row,slots:assignments[row.pos].slice(start,start+row.count)};});
  }
  function fitLineup(squad,formation,previous=[],fatigueWeight=.16){
    const rows=formationRows(formation);
    return POSITIONS.flatMap(pos=>{
      const slots=rows.filter(r=>r.pos===pos).flatMap(r=>r.roles);
      return allocatePositions(squad.filter(p=>p.pos===pos&&isAvailable(p)),slots,previous,fatigueWeight).filter(Boolean).map(p=>p.id);
    });
  }
  function autoLineup(squad,formation,mode="classic"){return fitLineup(squad,formation,[],.16+(DIFFICULTIES[mode]?.fatigue||0)*1.6);}
  function setFormation(s,formation){
    if(!formationLimits(formation))throw Error("Eine Formation benötigt einen Torwart und zehn passend verteilte Feldspieler.");
    ensureCoverage(s,s.teams[s.clubId],formation,true);
    const lineup=fitLineup(s.teams[s.clubId].squad,formation,s.lineup);
    if(lineup.length!==11)throw Error("Für diese Formation sind nicht genügend passende Spieler im Kader.");
    if(s.plus&&s.formation!==formation)s.plus.layout={};s.formation=formation;s.lineup=lineup;s.reviewed=true;
    return lineup;
  }
  function makeTeam(id,season,rng=Math.random){
    const [name,short,color,strength]=CLUBS[id],division=initialDivision(id);
    const t={id,name,short,color,strength,division,squad:makeSquad({id,strength},rng),budget:Math.round((strength-45)*180000),w:0,d:0,l:0,gf:0,ga:0};
    t.squad.forEach((p,i)=>{p.until=season+i%3;p.wage=wage(p);initPlayer(p,i);});
    return t;
  }
  function leagueSchedule(teams,division){
    const ids=teams.filter(t=>t.division===division).map(t=>t.id);
    return schedule(ids.length).map(round=>round.map(g=>({...g,home:ids[g.home],away:ids[g.away]})));
  }
  function worldSchedule(teams){const leagues=[1,2,3].map(d=>leagueSchedule(teams,d));return leagues[0].map((r,i)=>[...r,...leagues[1][i],...leagues[2][i]]);}
  function newGame(clubId,difficulty="hard") {
    if(!Number.isInteger(clubId)||clubId<0||clubId>=DOMESTIC) throw Error("Ungültiger Verein");
    const teams=CLUBS.map((_,id)=>makeTeam(id,1));
    const s={extra:leagueSchedule(teams,3).slice(34),version:6,clubId,difficulty:Object.hasOwn(DIFFICULTIES,difficulty)?difficulty:"hard",season:1,round:0,teams,schedule:worldSchedule(teams),formation:"4-4-2",tactic:"Ausgewogen",lineup:autoLineup(teams[clubId].squad,"4-4-2"),trained:false,news:[{title:"Willkommen beim "+teams[clubId].name,body:"Dein Vorstand erwartet eine solide erste Saison. Stelle deine Mannschaft auf und starte den ersten Spieltag."}],lastResult:null,seasons:[],cups:newCups(teams,teams.filter(t=>t.division===1).slice(0,4).map(t=>t.id))};
    s.manager=M.create(s,teams[clubId].strength,teams[clubId].division);
    return upgrade(s);
  }
  function standings(s,division=s.teams[s.clubId].division??1) {
    return s.teams.filter(t=>(t.division??1)===division).map(t=>({...t,played:t.w+t.d+t.l,pts:t.w*3+t.d,gd:t.gf-t.ga})).sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf||a.id-b.id);
  }
  function shuffle(ids){const a=[...ids];for(let i=a.length-1;i>0;i--){const j=randomInt(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
  function drawGames(ids){const order=shuffle(ids);return Array.from({length:order.length/2},(_,i)=>({home:order[2*i],away:order[2*i+1],hg:null,ag:null}));}
  function newCups(teams,qualified){
    const make=(key,entrants,byes=[])=>({entrants:[...entrants,...byes],byes,champion:null,rounds:CUP_RULES[key].weeks.map((week,i)=>({week,games:i===0?drawGames(entrants):[]}))});
    const top=shuffle(teams.filter(t=>t.division===1).map(t=>t.id)),byes=top.slice(0,64-DOMESTIC),domestic=teams.filter(t=>t.division>0&&!byes.includes(t.id)).map(t=>t.id);
    return {national:make("national",domestic,byes),continental:make("continental",[...qualified,...teams.filter(t=>t.division===0).map(t=>t.id)])};
  }
  function cupMatches(s,week=s.round+1){
    return Object.entries(s.cups??{}).flatMap(([key,cup])=>cup.rounds.filter(r=>r.week===week).flatMap(r=>r.games.map(g=>({key,g}))));
  }
  function ownCupMatches(s,week=s.round+1){return cupMatches(s,week).filter(({g})=>g.home===s.clubId||g.away===s.clubId);}
  function divisionGames(s,index,division=s.teams[s.clubId].division){return s.schedule[index].filter(g=>s.teams[g.home].division===division);}
  function seasonSummary(s){
    const tables=[1,2,3].map(d=>standings(s,d).map(t=>({id:t.id,pts:t.pts,w:t.w,d:t.d,l:t.l,gf:t.gf,ga:t.ga})));
    const moved=[];
    for(let d=1;d<=3;d++){
      if(d<3)for(const t of tables[d-1].slice(-2))moved.push({id:t.id,from:d,to:d+1});
      if(d>1)for(const t of tables[d-1].slice(0,2))moved.push({id:t.id,from:d,to:d-1});
    }
    return {season:s.season,tables,moved,cups:Object.fromEntries(Object.keys(CUP_RULES).map(key=>[key,s.cups[key]?.champion??null]))};
  }
  function recordSeason(s){
    if(s.seasons.some(x=>x.season===s.season))return s.seasons.find(x=>x.season===s.season);
    const report=seasonSummary(s);s.seasons.push(report);return report;
  }
  function migrateWorld(s){
    // Bestehende Ligapartien und Mannschaften bleiben bytegenau erhalten.
    // Fehlende Ligen werden mit reproduzierbaren Ergebnissen bis zum aktuellen Spieltag ergänzt.
    const rng=(()=>{let seed=hash("world|"+s.season+"|"+s.clubId);return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};})();
    for(const t of s.teams)t.division=1;
    for(let id=s.teams.length;id<CLUBS.length;id++)s.teams.push(makeTeam(id,s.season,rng));
    const extras=[2,3].map(d=>leagueSchedule(s.teams,d));
    for(let i=0;i<34;i++){
      const games=[...extras[0][i],...extras[1][i]];
      if(i<s.round)for(const g of games){
        const h=s.teams[g.home],a=s.teams[g.away];
        g.hg=clamp(Math.floor(rng()*4+(h.strength-a.strength)*.055),0,5);
        g.ag=clamp(Math.floor(rng()*3+(a.strength-h.strength)*.055),0,5);
        addStats(h,g.hg,g.ag);addStats(a,g.ag,g.hg);
      }
      s.schedule[i].push(...games);
    }
    // Bei einer laufenden alten Saison keine nachträglichen Pokalspiele oder Belastungen.
    s.cups={};
    // Die Auslosung für eine migrierte Saison ist reproduzierbar.
    if(s.round===0){
      const domestic=s.teams.slice(10,DOMESTIC).map(t=>t.id),international=[0,1,2,3,54,55,56,57];
      const make=(key,ids,byes=[])=>({entrants:[...ids,...byes],byes,champion:null,rounds:CUP_RULES[key].weeks.map((week,i)=>({week,games:i===0?Array.from({length:ids.length/2},(_,j)=>({home:ids[2*j],away:ids[2*j+1],hg:null,ag:null})):[]}))});
      s.cups={national:make("national",domestic,[0,1,2,3,4,5,6,7,8,9]),continental:make("continental",international)};
    }
    s.seasons=[];
    if(s.round===34)recordSeason(s);
  }
  function validateLineup(s) {
    const team=s.teams[s.clubId],limits=formationLimits(s.formation);
    return !!limits && new Set(s.lineup).size===11 && s.lineup.length===11 && POSITIONS.every(pos=>s.lineup.filter(id=>team.squad.some(p=>p.id===id&&p.pos===pos&&isAvailable(p))).length===limits[pos]);
  }
  function selectPlayer(s,id) {
    const p=s.teams[s.clubId].squad.find(p=>p.id===id);
    if(!p||!isAvailable(p)) return;
    if(s.lineup.includes(id)){s.reviewed=false;s.lineup=s.lineup.filter(x=>x!==id);return;}
    const same=s.lineup.map(x=>s.teams[s.clubId].squad.find(p=>p.id===x)).filter(x=>x&&x.pos===p.pos);
    if(same.length>=formationLimits(s.formation)[p.pos]){
      const slots=formationRows(s.formation).filter(r=>r.pos===p.pos).flatMap(r=>r.roles);
      const scores=same.map(q=>{
        const chosen=allocatePositions([...same.filter(x=>x!==q),p],slots);
        return {q,score:chosen.reduce((n,x,i)=>n+(x?roleStrength(x,slots[i])+x.fitness*.16:0),0)};
      }).sort((a,b)=>b.score-a.score||a.q.rating-b.q.rating);
      s.lineup=s.lineup.filter(x=>x!==scores[0].q.id);
    }
    s.lineup.push(id);s.reviewed=validateLineup(s);
  }
  function lineupStats(team, ids, tactic, formation="4-4-2") {
    const ps=team.squad.filter(p=>ids.includes(p.id));
    const slots=new Map(assignedSlots(team.squad,ids,formation).flatMap(r=>r.slots).filter(x=>x.player).map(x=>[x.player.id,x.role]));
    const eff=(p,keys)=>{
      const attrs=attrsOf(p),specific=avg(keys.map(k=>attrs[k]));
      return p.rating*.65+specific*.35-(100-p.fitness)*.18+(p.morale-75)*.07+(roleStrength(p,slots.get(p.id)??primaryRole(p))-p.rating)*.70;
    };
    const att=avg(ps.filter(p=>p.pos==="ST"||p.pos==="MF").map(p=>eff(p,p.pos==="ST"?["shot","speed","technique","heading"]:["pass","technique","speed","shot"])));
    const def=avg(ps.filter(p=>p.pos==="TW"||p.pos==="ABW").map(p=>eff(p,p.pos==="TW"?["reflex","handling","positioning"]:["tackling","heading","speed","stamina"])));
    const mod=tactic==="Offensiv"?[4,-3]:tactic==="Defensiv"?[-3,4]:[0,0];
    const parts=formationParts(formation)||formationParts("4-4-2");
    const midfield=parts.mid.reduce((a,b)=>a+b,0);
    const orientation=parts.mid.length>1?(parts.mid.at(-1)-parts.mid[0])*.45:0;
    // Moderate taktische Auswirkungen: zusätzliche Stürmer erhöhen die Offensive,
    // zusätzliche Verteidiger stärken die Defensive. Geteilte Mittelfeldreihen
    // verleihen eine kleine offensive oder defensive Tendenz.
    return {att:att+mod[0]+(parts.st-2)*1.5+(midfield-4)*.35+orientation,
            def:def+mod[1]+(parts.def-4)*1.5+(2-parts.st)*.55+(midfield-4)*.25-orientation};
  }
  function poisson(rate) {
    const threshold=Math.exp(-rate);let product=1,n=0;
    do {n++;product*=Math.random();} while(product>threshold && n<12);
    return n-1;
  }
  function addStats(t,gf,ga) {
    t.gf+=gf;t.ga+=ga;
    if(gf>ga)t.w++;else if(gf===ga)t.d++;else t.l++;
  }
  const INBOX_CATEGORIES={medizin:"Verletzungen & Sperren",vorstand:"Vorstand & Karriere",privat:"Privatleben",fans:"Fans",kader:"Kader & Transfers",scouting:"Scouting",verein:"Vereinsnachrichten"};
  function addNews(s,title,body,meta=null){
    s.news.unshift({title,body});s.news=s.news.slice(0,16);
    const auto={
      "Nachwuchsaushilfe":["medizin","training"],"Verletzung":["medizin","training"],"Spielsperre":["medizin","training"],
      "Wieder fit":["medizin","training"],"Sperre abgelaufen":["medizin","training"],
      "Scoutingbericht verfügbar":["scouting","scouting"],"Neue Trainerangebote":["vorstand","career"],
      "Bewerbung abgelehnt":["vorstand","career"],"Bewerbung erfolgreich":["vorstand","career"],
      "Vertrauen zurückgewonnen":["vorstand","career"],"Transfer abgeschlossen":["kader","market"],
      "Vertrag verlängert":["kader","squad"],"Abgang":["kader","squad"],"Saison beendet":["verein","summer"],
      "Saisonvorbereitung eröffnet":["verein","summer"],"Saisonstart":["verein","dashboard"]
    }[title];
    if(meta||auto)M.notify(s,meta?.category??auto[0],title,body,{page:meta?.page??auto?.[1]??"dashboard",playerId:meta?.playerId??null,key:meta?.key??null,round:meta?.round??s.round});
  }
  const unreadCount=s=>M.ensureInbox(s).items.filter(x=>!x.read).length;
  function readMessage(s,id){const item=M.ensureInbox(s).items.find(x=>x.id===id);if(!item)return null;item.read=true;return item;}
  function readAllMessages(s){for(const x of M.ensureInbox(s).items)x.read=true;}
  function checkInboxWarnings(s){
    const clock=careerClock(s),window=Math.floor(clock/6),c=s.career,t=s.teams[s.clubId],office=officeData(s);
    if(c.confidence<45&&clock>=c.nextTalkAt)
      M.notify(s,"vorstand","Der Vorstand bittet zum Gespräch","Das Vertrauen liegt bei "+c.confidence+" %. Besprich mit dem Vorstand die sportliche Lage.",{page:"career",key:"board:"+s.clubId+":"+window});
    if(office.fans<40)
      M.notify(s,"fans","Unzufriedenheit bei den Fans","Nur "+office.fans+" % der Fans unterstützen deinen Kurs. Prüfe Fanlaune, Ticketpreise und sportliche Ergebnisse.",{page:"fans",key:"fans:"+s.clubId+":"+window});
    if(t.budget<0)
      M.notify(s,"verein","Vereinsbudget im Minus","Der Verein hat ein Defizit. Achte auf laufende Ausgaben und mögliche Verkäufe.",{page:"business",key:"budget:"+s.clubId+":"+window});
  }
  function setupInbox(s){
    if(s.inbox===undefined){
      M.ensureInbox(s);
      for(const p of regularSquad(s.teams[s.clubId])){
        if(p.injury)M.notify(s,"medizin","Verletzung",p.name+" · "+p.injury.type+" · "+p.injury.remaining+" Pflichtspiel(e) Ausfall",{page:"training",playerId:p.id});
        if(p.suspension)M.notify(s,"medizin","Spielsperre",p.name+" · "+p.suspension+" Pflichtspiel(e) gesperrt",{page:"training",playerId:p.id});
      }
      if(s.manager.relationship?.bond<=50)M.notify(s,"privat","Beziehungswarnung","Deine Beziehung braucht mehr gemeinsame Zeit.",{page:"private"});
      if(s.manager.children.some(c=>c.wellbeing<=55))M.notify(s,"privat","Familie","Deine Kinder wünschen sich mehr Zeit mit dir.",{page:"private"});
      checkInboxWarnings(s);
    }
  }
  function train(s,focus){return runTraining(s,focus);}
  function confirmLineup(s){
    if(s.round>=34||!validateLineup(s))throw Error("Bitte zuerst eine gültige Startelf aufstellen.");
    s.reviewed=true;
  }
  function preparation(s){
    const checked=s.reviewed===true&&validateLineup(s);
    const trained=s.trained||!!(s.training.lastCamp?.season===s.season&&s.training.lastCamp.round===s.round+1);
    return {checked,trained,limited:!checked&&!trained};
  }
  // Wie poisson(): ab 11 Treffern geht die restliche Masse in das letzte Feld.
  function goalWeights(rate){
    const p=[Math.exp(-rate)];
    for(let i=1;i<=10;i++)p.push(p[i-1]*rate/i);
    p.push(Math.max(0,1-p.reduce((a,b)=>a+b,0)));
    return p;
  }
  function matchRates(hv,av){
    return [clamp(1.43+(hv.att-av.def)*.048,.25,3.8),clamp(1.12+(av.att-hv.def)*.048,.2,3.5)];
  }
  function matchOdds(hv,av,home,limited,cup=false){
    const rates=matchRates(hv,av),h=goalWeights(rates[0]),a=goalWeights(rates[1]);
    const pen=clamp(.5+(hv.att-av.att)*.007,.3,.7);
    const wins=[],others=[];
    function add(i,j,p,homeWon){
      const win=homeWon!==null&&homeWon===home;
      (win?wins:others).push({i,j,p,homeWon});
    }
    h.forEach((x,i)=>a.forEach((y,j)=>{
      if(i===j&&cup){add(i,j,x*y*pen,true);add(i,j,x*y*(1-pen),false);}
      else add(i,j,x*y,i===j?null:i>j);
    }));
    const normal=wins.reduce((v,r)=>v+r.p,0),chance=limited?Math.min(.30,normal):normal;
    return {normal,chance,draw(){
      const win=Math.random()<chance,rows=win?wins:others;
      let pick=Math.random()*(win?normal:1-normal);
      return rows.find(r=>(pick-=r.p)<0)??rows.at(-1);
    }};
  }
  const partners=[["Hafenbank",26000,0],["Sprintwerk",13000,36000],["Kurvenfunk",5000,59000]];
  const roles={captain:"Kapitän",maker:"Spielmacher",free:"Freistöße",corner:"Ecken",pen:"Elfmeter"};
  const instructions=["Normal","Vorstoßen","Absichern"];
  function officeData(s){
    s.clubs71??={};
    const t=s.teams[s.clubId],d=t.division;
    const c=s.clubs71[t.id]??={capacity:[0,23000,12500,6500][d],price:[0,29,21,15][d],fans:60,partner:null,press:null,ledger:[],media:[],roles:{},orders:{},rival:t.id^1};
    if(c.partner?.season!==s.season)c.partner=null;
    if(c.bid?.season!==s.season)c.bid=null;
    return c;
  }
  function book(s,label,amount){
    const c=officeData(s);s.teams[s.clubId].budget+=amount;
    c.ledger.unshift({label,amount,season:s.season,round:s.round});c.ledger.length=Math.min(300,c.ledger.length);
  }
  function attendance(s,other){
    const c=officeData(s),d=s.teams[s.clubId].division;
    return Math.min(c.capacity,Math.round([0,27500,14600,7600][d]*(.46+c.fans/100)*(other===c.rival?1.32:1)*Math.pow([0,29,21,15][d]/c.price,.76)));
  }
  function clubAction(s,key,value){
    const c=officeData(s),t=s.teams[s.clubId],now=careerClock(s);
    if(s.live||s.round>=34)throw Error("Erst zum nächsten Spieltag möglich.");
    if(key==="price"&&Number.isInteger(value)&&value>=8&&value<=65)c.price=value;
    else if(key==="expand"&&c.capacity<80000&&t.budget>=500000){book(s,"Tribünenausbau",-500000);c.capacity=Math.min(80000,c.capacity+2000);}
    else if(key==="fans"&&c.day!==now&&t.budget>=35000){book(s,"Fantag",-35000);c.day=now;c.fans=Math.min(100,c.fans+5);}
    else if(key==="negotiate"&&!c.partner&&Number.isInteger(value)&&partners[value]&&c.bid?.season!==s.season){
      c.bid={season:s.season,id:value,extra:Math.random()<(c.fans+s.manager.reputation)/200?5000:0};
    }
    else if(key==="partner"&&!c.partner&&Number.isInteger(value)&&partners[value])c.partner={id:value,season:s.season,extra:c.bid?.season===s.season&&c.bid.id===value?c.bid.extra:0};
    else if(key==="press"&&!c.press&&["win","calm","fans"].includes(value)){
      c.press=value;if(value==="fans")c.fans=Math.min(100,c.fans+1);
    }else throw Error("Aktion derzeit nicht möglich. Prüfe Budget und Laufzeit.");
  }
  function settle(s,g,cup){
    const t=s.teams[s.clubId],c=officeData(s),home=g.home===t.id,other=home?g.away:g.home;
    const diff=home?g.hg-g.ag:g.ag-g.hg,win=cup?g.winner===t.id:diff>0,draw=!cup&&diff===0;
    const derby=c.rival===other,before=c.fans;
    if(home){
      g.crowd=attendance(s,other);
      book(s,"Eintritt · "+g.crowd+" Gäste",g.crowd*c.price);
      book(s,"Fanshop",Math.round(g.crowd*(1+c.fans/26)));
      book(s,"Stadionbetrieb",-Math.round(c.capacity*5+g.crowd*4));
    }
    let change=(win?2:draw?0:-2)*(derby?3:1);
    if(home&&c.price>[0,39,30,22][t.division])change-=3;
    if(!cup){
      if(c.partner){const [name,base,bonus]=partners[c.partner.id];book(s,name,base+(c.partner.extra||0)+(win?bonus:0));}
      if(c.press==="win")change+=win?4:-4;
      if(c.press==="calm"&&!win)change+=1;
      if(c.press==="fans"&&win)change+=1;
    }
    c.fans=clamp(c.fans+change,0,100);
    const title=(derby?"Derby · ":"")+(win?"Jubel bei "+t.name:draw?"Punkte geteilt":t.name+" unterliegt "+s.teams[other].name);
    const body=s.teams[g.home].name+" "+g.hg+":"+g.ag+" "+s.teams[g.away].name+(g.penalties?" i. E. "+g.penalties.join(":"):"")+(home?" · "+g.crowd+" Zuschauer":"")+" · Fanlaune "+(c.fans-before>=0?"+":"")+(c.fans-before)+(!cup&&c.press==="win"?(win?" · Versprechen gehalten":" · Siegversprechen gebrochen"):"");
    c.media.unshift({title,body,season:s.season,round:s.round+1});c.media.length=Math.min(16,c.media.length);
    if(!cup)c.press=null;
    if(derby)addNews(s,title,body);
  }
  function clubStats(s,t,ids,tactic,f){
    const rules=difficultyOf(s),v=lineupStats(t,ids,tactic,f);
    if(rules.ai){
      const ps=t.squad.filter(p=>ids.includes(p.id)),fitness=avg(ps.map(p=>p.fitness)),moral=avg(ps.map(p=>p.morale));
      const effect=-(100-fitness)*rules.fatigue+(moral-75)*.035;
      v.att+=effect;v.def+=effect;
      if(t.id!==s.clubId){v.att+=rules.ai;v.def+=rules.ai;}
      else if(preparation(s).checked&&preparation(s).trained){v.att+=.8;v.def+=.8;}
    }
    if(t.id!==s.clubId)return v;
    const c=officeData(s);
    v.att+=.65*mentorLevel(s,"attack");v.def+=.65*mentorLevel(s,"defense");
    for(const p of t.squad.filter(p=>ids.includes(p.id))){
      const a=attrsOf(p),r=c.roles;
      if(p.id===r.captain)v.def+=p.morale/90;
      if(p.id===r.maker)v.att+=a.pass/65;
      if(p.id===r.free)v.att+=a.shot/160;
      if(p.id===r.corner)v.att+=a.pass/160;
      if(p.id===r.pen)v.att+=a.shot/200;
      const sign=c.orders[p.id]==="Vorstoßen"?1:c.orders[p.id]==="Absichern"?-1:0;
      v.att+=sign*.46;v.def-=sign*.46;
    }
    return v;
  }
  function matchPlan(s,g){
    const rules=difficultyOf(s),teams=[s.teams[g.home],s.teams[g.away]];
    const plans=teams.map(t=>{
      const own=t.id===s.clubId,formation=own?s.formation:"4-4-2";
      return {team:t,formation,ids:own?s.lineup:s.live?.cpuXI&&[g.home,g.away].includes(s.clubId)?s.live.cpuXI:autoLineup(t.squad,formation,s.difficulty),tactic:own?s.tactic:"Ausgewogen"};
    });
    const strengths=plans.map(p=>avg(p.team.squad.filter(q=>p.ids.includes(q.id)).map(q=>q.rating-(100-q.fitness)*(.18+rules.fatigue))));
    if(rules.ai)for(let i=0;i<2;i++){
      const p=plans[i];if(p.team.id===s.clubId)continue;
      const delta=strengths[i]-strengths[1-i];
      // Smaller clubs protect space; strong teams press for goals. Similar clubs
      // choose according to venue. A live match uses the same principles.
      p.tactic=s.plus?.coach[p.team.id]?.tactic || (delta<-3?"Defensiv":delta>4?"Offensiv":i===0&&delta>1?"Offensiv":"Ausgewogen");
    }
    for(const p of plans){
      const active=p.ids.filter(id=>!off85(s,id));
      p.stats=clubStats(s,p.team,active,p.tactic,p.formation);
      const short=p.ids.length-active.length;
      if(short){p.stats.att-=short*4;p.stats.def-=short*4+(p.team.squad.some(q=>q.pos==="TW"&&p.ids.includes(q.id)&&off85(s,q.id))?6:0);}
      if(p.team.id===s.clubId&&s.coach){
        const e=tacticalEffect(s,teams.find(t=>t!==p.team));p.stats.att+=e.att;p.stats.def+=e.def;
      }
    }
    return plans;
  }
  function scorer(s,t,ids,kind){
    const pool=t.squad.filter(p=>ids.includes(p.id)&&p.pos!=="TW");
    const role=t.id===s.clubId&&kind?officeData(s).roles[kind]:null;
    const weighted=pool.flatMap(p=>Array(Math.max(1,Math.round((p.pos==="ST"?4:p.pos==="MF"?2:1)*attrsOf(p).shot/70))).fill(p));
    return pool.find(p=>p.id===role)||weighted[randomInt(0,weighted.length-1)];
  }
  function pendingCupGame(s){return s.pendingCup?ownCupMatches(s).find(x=>x.key===s.pendingCup.key)?.g??null:null;}
  function liveGame(s){return s.live?.cup?pendingCupGame(s):nextGame(s);}
  function cupLabel(s,key){const rule=CUP_RULES[key],round=s.cups[key]?.rounds.find(r=>r.week===s.round+1);return rule.name+(round?" · "+rule.labels[s.cups[key].rounds.indexOf(round)]:"");}
  function stageCup(s){
    if(s.pendingCup||s.live||s.summer||!ownCupMatches(s).length||!validateLineup(s))throw Error("Kein Pokalspiel an diesem Spieltag verfügbar.");
    const checked=s.reviewed;
    for(const g of s.schedule[s.round])simulateMatch(s,g);
    s.pendingCup={key:ownCupMatches(s)[0].key};refreshLineup(s,true);s.reviewed=checked;return s.pendingCup;
  }
  function kickOff(s,interactive=false){
    if(s.summer)throw Error("Schließe zuerst die Saisonvorbereitung ab.");
    if(s.live||!(s.pendingCup?pendingCupGame(s):nextGame(s))||!validateLineup(s)||preparation(s).limited)throw Error("Bitte zuerst die Startelf bestätigen oder trainieren.");
    const fixture=s.pendingCup?pendingCupGame(s):nextGame(s);
    ensureCoverage(s,s.teams[fixture.home===s.clubId?fixture.away:fixture.home],"4-4-2");
    s.live={min:0,hg:0,ag:0,out:[],log:[{min:0,text:"Anpfiff"}],goals:[],side:0,cup:s.pendingCup?.key??null,interactive:!!interactive};
  }
  function sub(s,out,id){
    const l=s.live,t=s.teams[s.clubId],p=t.squad.find(x=>x.id===id),q=t.squad.find(x=>x.id===out);
    if(!l||sent85(s,out)||l.out.length>=5||!q||!s.lineup.includes(out)||!isAvailable(p)||p.pos!==q.pos||s.lineup.includes(id)||l.out.includes(id))throw Error("Wechsel nicht möglich.");
    l.out.push(out);s.lineup[s.lineup.indexOf(out)]=id;
    l.log.unshift({min:l.min,text:"Wechsel · "+q.name+" → "+p.name});
  }
  function liveStep(s){
    const l=s.live,g=liveGame(s);if(!l||!g||l.min>=90)throw Error("Kein laufendes Spiel.");
    if(s.plus)rulesPlus(s,g);
    const plans=matchPlan(s,g),teams=plans.map(p=>p.team),ids=plans.map(p=>p.ids.filter(id=>!off85(s,id)));
    const rates=matchRates(plans[0].stats,plans[1].stats);
    const e=tacticalEffect(s);l.work??={};
    for(const id of s.lineup){
      if(off85(s,id))continue;
      if(!Object.hasOwn(l.work,id))Object.defineProperty(l.work,id,{value:{load:0,risk:0},enumerable:true});
      const w=l.work[id];w.load+=e.cost/18;w.risk+=e.cards/18;
    }
    if(s.plus)sequence(s,plans,rates,ids);else for(let i=0;i<5;i++){
      l.min++;
      for(let k=0;k<2;k++){
        const count=poisson(rates[k]/90);
        for(let n=0;n<count;n++){
          const t=teams[k],kind=Math.random()<.10?"pen":Math.random()<.13?"free":null,p=scorer(s,t,ids[k],kind);
          l[k?"ag":"hg"]++;l.side=k;
          l.goals.push({min:l.min,id:p.id,name:p.name,team:t.id});
          l.log.unshift({min:l.min,text:"Tor für "+t.name+" · "+p.name+(kind?" ("+roles[kind]+")":"")+" · "+l.hg+":"+l.ag});
        }
      }
    }
    liveIncidents(s,plans);
    if(l.min===90){if(s.plus)s.plus.replay=l.film;
      l.log.unshift({min:90,text:"Abpfiff"});
      if(!l.cup&&l.interactive&&ownCupMatches(s).length){
        const checked=s.reviewed;for(const game of s.schedule[s.round])simulateMatch(s,game);
        s.live=null;s.pendingCup={key:ownCupMatches(s)[0].key};refreshLineup(s,true);s.reviewed=checked;return s.lastResult;
      }
      return playRound(s);
    }
    if(l.min===45)l.log.unshift({min:45,text:"Halbzeit"});
    else if(!s.plus&&l.log[0].min<=l.min-5){l.side=Math.random()<rates[0]/(rates[0]+rates[1])?0:1;l.log.unshift({min:l.min,text:teams[l.side].name+" · "+["Flanke abgefangen","Schuss knapp vorbei","Aufbau über die Mitte","Eckball geklärt"][randomInt(0,3)]});}
  }
  function forecast(s){
    const g=nextGame(s);if(!g||!validateLineup(s))return null;
    const plans=matchPlan(s,g);
    const {normal,chance}=matchOdds(plans[0].stats,plans[1].stats,g.home===s.clubId,preparation(s).limited);
    return {normal,chance,opponentTactic:plans.find(p=>p.team.id!==s.clubId).tactic};
  }
  function simulateMatch(s,g,cupKey=null){
      if(cupKey&&[g.home,g.away].includes(s.clubId)&&s.live?.cup!==cupKey){const checked=s.reviewed;refreshLineup(s,true);s.reviewed=checked;}
      const h=s.teams[g.home],a=s.teams[g.away],hf=g.home===s.clubId?s.formation:"4-4-2",af=g.away===s.clubId?s.formation:"4-4-2";
      if(h.id!==s.clubId)ensureCoverage(s,h,hf);if(a.id!==s.clubId)ensureCoverage(s,a,af);
      const plans=matchPlan(s,g),rules=difficultyOf(s);
      const [{ids:hs,tactic:ht,stats:hv},{ids:as,tactic:at,stats:av}]=plans;
      const own=[h.id,a.id].includes(s.clubId);
      const limited=own&&preparation(s).limited;
      const live=own&&s.live&&(s.live.cup??null)===cupKey?s.live:null;
      let outcome;
      if(live){g.hg=live.hg;g.ag=live.ag;g.ticker=live.log;g.goals=live.goals;}
      else if(limited){
        outcome=matchOdds(hv,av,h.id===s.clubId,true,!!cupKey).draw();
        g.hg=outcome.i;g.ag=outcome.j;
      }else{
        const rates=matchRates(hv,av);
        g.hg=poisson(rates[0]);g.ag=poisson(rates[1]);
      }
      if(!cupKey){addStats(h,g.hg,g.ag);addStats(a,g.ag,g.hg);}
      else {
        if(g.hg===g.ag){const homeWins=outcome?outcome.homeWon:Math.random()<clamp(.5+(hv.att-av.att)*.007,.3,.7);
          const losing=3+randomInt(0,1);g.penalties=homeWins?[5,losing]:[losing,5];}
        g.winner=g.hg===g.ag?(g.penalties[0]>g.penalties[1]?h.id:a.id):g.hg>g.ag?h.id:a.id;
        if(live&&g.penalties)g.ticker.unshift({min:90,text:"Elfmeterschießen · "+g.penalties.join(":")+" · "+s.teams[g.winner].name+" gewinnt"});
      }
      g.events=[];g.goals??=[];
      // Save only compact, what-was-actually-simulated statistics per fixture.
      // No synthetic shot or possession statistics for quick simulation.
      g.report8={mode:live?"live":"quick",formation:plans.map(p=>p.formation),tactic:plans.map(p=>p.tactic)};
      if(live?.film?.stat?.length===2)g.report8.stats=live.film.stat.map(({ball,passes,ok,shots,xg})=>({ball,passes,ok,shots,xg}));
      if(own){g.referee=referee(s,g);settle(s,g,cupKey);}
      [[h,hs,g.hg,g.ag,ht],[a,as,g.ag,g.hg,at]].forEach(([t,ids,gf,ga,tactic])=>{
        const blocked=new Set(t.squad.filter(p=>!isAvailable(p)).map(p=>p.id));
        t.squad.forEach(p=>{
          if(ids.includes(p.id)||live?.out.includes(p.id)||live?.cpuOut?.includes(p.id)){
            p.apps++;
            const stamina=attrsOf(p).stamina,load=(t.id===s.clubId?(live?(live.work?.[p.id]?.load??0):tacticalEffect(s).cost):0)+randomInt(5,12)+(p.pos==="TW"?-3:0)+(70-stamina)*.07+rules.load+(rules.ai&&tactic==="Offensiv"?2:0);
            p.fitness=clamp(Math.round(p.fitness-load+5),35,100);
            p.morale=clamp(p.morale+(cupKey?(g.winner===t.id?3:-2):gf>ga?3:gf<ga?-2:1),25,100);
          }else p.fitness=clamp(p.fitness+(p.injury?3:9+(rules.ai?3:0)),35,100);
          if(t.id===s.clubId&&!p.injury)p.fitness=clamp(p.fitness+mentorLevel(s,"fitness"),35,100);
        });
        if(live){for(const goal of live.goals.filter(x=>x.team===t.id))t.squad.find(p=>p.id===goal.id).goals++;}
        else for(let i=0;i<gf;i++){
          const p=scorer(s,t,ids,Math.random()<.1?"pen":Math.random()<.13?"free":null);p.goals++;
          // NPC goals already have a simulated scorer; assign a deterministic match minute
          // without changing the existing sequence of gameplay random draws.
          const min=own?randomInt(1,90):1+((s.season*23+(s.round+1)*37+g.home*13+g.away*17+t.id*29+i*41)%90);
          g.goals.push({min,name:p.name,team:t.id,id:p.id});
        }
        g.events.push(...(live?commit85(t,live):matchEvents(s,t,ids,tactic,g.referee?.factor??1)));
        tickHealth(s,t,blocked);
        if(!cupKey){

          const scale=t.division===1?1:t.division===2?.65:.4;
          const prize=Math.round((90000+(gf>ga?85000:gf===ga?45000:15000))*scale);
          if(t.id===s.clubId){
            book(s,"Spielergehälter",-payroll(t));book(s,"Liga und Prämien",prize);
            if(rules.ai)book(s,"Personal und Vereinsbetrieb",-rules.cost[t.division]);
          }else{
            // NPCs have their own basic matchday proceeds and operating costs.
            const home=t.id===g.home;
            const netGate=rules.ai&&home?[0,280000,155000,75000][t.division]:0;
            t.budget+=prize-payroll(t)+netGate-rules.cost[t.division];
          }
        }
      });
      if([g.home,g.away].includes(s.clubId)){
        const home=g.home===s.clubId,gf=home?g.hg:g.ag,ga=home?g.ag:g.hg,other=home?a:h;
        if(live)g.events.sort((a,b)=>a.min-b.min);
        if(!cupKey)s.lastResult={...g,round:s.round+1};
        const headline=cupKey?CUP_RULES[cupKey].name+" · "+(g.winner===s.clubId?"Weiter!":"Ausgeschieden"):gf>ga?"Drei Punkte!":gf===ga?"Punkteteilung":"Niederlage";
        addNews(s,headline,s.teams[s.clubId].name+" "+gf+":"+ga+" "+other.name+(g.penalties?" (Elfmeterschießen "+g.penalties.join(":")+")":"")+".");
        for(const e of g.events.filter(e=>e.teamId===s.clubId&&(e.type!=="yellow"||e.detail.startsWith("5.")))){
          addNews(s,e.type==="injury"?"Verletzung":"Spielsperre",e.name+" · "+e.detail+".",{category:"medizin",page:"training",playerId:e.playerId,round:s.round+1});
        }
      }
  }
  function playCups(s,week){
    for(const [key,cup] of Object.entries(s.cups)){
      const index=cup.rounds.findIndex(r=>r.week===week);if(index===-1)continue;
      const round=cup.rounds[index],winners=[];
      for(const g of round.games){
        simulateMatch(s,g,key);
        const prize=CUP_RULES[key].prizes[index];
        for(const id of [g.home,g.away]){
          const amount=id===g.winner?prize:Math.round(prize*.25);
          if(id===s.clubId)book(s,"Pokalprämie",amount);else s.teams[id].budget+=amount;
        }
        winners.push(g.winner);
      }
      if(index===0)winners.push(...cup.byes);
      if(index+1<cup.rounds.length)cup.rounds[index+1].games=drawGames(winners);
      else {cup.champion=winners[0];addNews(s,CUP_RULES[key].name+" · Sieger",s.teams[cup.champion].name+" gewinnt den Pokal.");}
    }
  }
  function playRound(s) {
    if(s.summer)throw Error("Schließe zuerst die Saisonvorbereitung ab.");
    if(s.live&&s.live.min!==90)throw Error("Bitte zuerst das Live-Spiel beenden.");
    if(s.round>=s.schedule.length) throw Error("Saison beendet.");
    if(!validateLineup(s)) throw Error("Bitte stelle elf einsatzbereite Spieler passend zur Formation auf.");
    if(!s.pendingCup){for(const g of s.schedule[s.round])simulateMatch(s,g);s.live=null;}
    if(s.extra?.length){    const extraIndex=[4,12,21,29].indexOf(s.round+1);
    if(extraIndex>=0)for(const g of s.extra[extraIndex]){
      const h=s.teams[g.home],a=s.teams[g.away],edge=clamp((h.strength-a.strength)*.045,-.8,.8);
      g.hg=poisson(1.46+edge);g.ag=poisson(1.18-edge);
      addStats(h,g.hg,g.ag);addStats(a,g.ag,g.hg);
      if([g.home,g.away].includes(s.clubId))addNews(s,"Englische Woche",h.name+" "+g.hg+" : "+g.ag+" "+a.name+" · automatisch berechnet");
    }
}
    playCups(s,s.round+1);s.live=null;s.pendingCup=null;
    s.round++;s.coach.talks=[];s.coach.speech=null;s.trained=false;s.reviewed=false;
    const ranks=standings(s),position=ranks.findIndex(t=>t.id===s.clubId)+1;M.tick(s,position,position===1);
    for(const t of s.teams)if(t.id!==s.clubId){
      const rules=difficultyOf(s);
      // NPC manager recovery sessions between competitive matchdays.
      // Healthy young players sometimes improve a positional skill.
      if(rules.ai)for(const p of regularSquad(t)){
        p.fitness=clamp(p.fitness+(p.injury?3:rules.recovery),35,100);
        if(!p.injury&&p.age<28&&Math.random()<.19){
          const keys=Object.keys(WEIGHTS[p.pos]);increaseAttribute(p,keys[randomInt(0,keys.length-1)]);
        }
      }
      ensureCoverage(s,t,"4-4-2");
    }
    refreshLineup(s,true);tickScouting(s);
    if(s.round===34){
      s.summer={phase:"review",season:s.season,week:0};
      const summary=recordSeason(s),move=summary.moved.find(m=>m.id===s.clubId);
      addNews(s,"Saison beendet",ranks[0].name+" ist Meister der "+leagueName(s.teams[s.clubId].division)+". Dein Verein belegt Platz "+position+(move?(move.to<move.from?" und steigt auf!":" und steigt ab.") :"."));
    }
    careerTick(s);tickClub81(s);checkInboxWarnings(s);if(s.plus)week(s);
    return s.lastResult;
  }
  function nextSeason(s) {
    if(s.round!==s.schedule.length) return false;
    const summary=recordSeason(s),qualified=summary.tables[0].slice(0,4).map(t=>t.id);
    if(difficultyOf(s).ai)for(const t of s.teams.filter(t=>t.id!==s.clubId)){
      const players=regularSquad(t);
      const core=new Set(autoLineup(players.map(p=>({...p,fitness:100,injury:null,suspension:0})),"4-4-2",s.difficulty));
      for(const p of players)if(p.until===s.season&&p.age<34&&t.budget>0&&(core.has(p.id)||p.age<24&&p.potential-p.rating>=5)){
        p.until+=2;p.wage=Math.max(p.wage,wage(p));
      }
    }
    for(const m of summary.moved)s.teams[m.id].division=m.to;
    s.season++;s.round=0;if(s.plus){s.plus.wrap=false;s.plus.layout={};s.plus.offer=null;s.plus.promises=[];}s.coach.talks=[];s.coach.speech=null;seasonClub81(s);M.newSeason(s);s.schedule=worldSchedule(s.teams);s.extra=leagueSchedule(s.teams,3).slice(34);s.cups=newCups(s.teams,qualified);s.lastResult=null;s.trained=false;s.reviewed=false;
    s.teams.forEach(t=>{
      t.w=t.d=t.l=t.gf=t.ga=0;
      t.squad=regularSquad(t);
      t.squad.forEach(p=>{
        p.age++;p.apps=p.goals=0;p.fitness=100;p.morale=75;p.injury=null;p.suspension=p.yellowCards=p.redCards=p.yellowProgress=0;
        if(p.age>36 || p.until<s.season){if(t.id===s.clubId)addNews(s,"Abgang",p.name+" verlässt den Verein. Ein Nachwuchsspieler rückt nach.");delete p.trend;delete p.lastChat;delete p.reply;delete p.trust;p.id="J"+s.season+"-"+t.id+"-"+t.squad.indexOf(p);p.age=randomInt(18,21);p.name=FIRST[randomInt(0,FIRST.length-1)]+" "+LAST[randomInt(0,LAST.length-1)];p.rating=clamp(t.strength+randomInt(-10,1),42,85);p.potential=clamp(p.rating+randomInt(5,15),p.rating,96);p.until=s.season+2;p.wage=wage(p);p.attributes=generateAttributes(p);p.role=null;p.affinity={};p.retraining=null;initRole(p,t.squad.indexOf(p));p.trainingFocus="team";}
        else if(p.age<26&&p.rating<p.potential){const keys=Object.keys(WEIGHTS[p.pos]);for(const key of keys)if(Math.random()<.55)increaseAttribute(p,key);}
        else if(p.age>32&&p.rating>42)shiftRating(p,-1);
      });
      t.strength=Math.round(avg(t.squad.map(p=>p.rating)));
    });
    s.training.lastReport=null;s.training.lastCamp=null;cleanScouting(s);
    s.summer={phase:"prep",season:s.season,week:1};
    s.lineup=autoLineup(s.teams[s.clubId].squad,s.formation);
    careerNewSeason(s);
    addNews(s,"Saisonvorbereitung eröffnet","Drei Wochen bleiben für Transfers, Training und Kaderplanung vor dem ersten Pflichtspiel.");
    return true;
  }
  // Sommerpause: Vertragsprüfung in der alten Saison, drei Wochen im neuen Kader.
  const SUMMER_WEEKS=3;
  function summerPlan(s){
    const t=s.teams[s.clubId],players=regularSquad(t),review=s.summer?.phase==="review"||s.round===34;
    const retiring=review?players.filter(p=>p.age>=36):[];
    const expiring=review?players.filter(p=>p.until===s.season&&p.age<36):[];
    const remaining=players.filter(p=>!retiring.includes(p)&&!expiring.includes(p));
    const needed=formationLimits(s.formation);
    const depth=POSITIONS.map(pos=>{
      const all=players.filter(p=>p.pos===pos),retained=remaining.filter(p=>p.pos===pos),target=Math.max(({TW:2,ABW:6,MF:6,ST:4})[pos],needed[pos]*2);
      return {pos,current:all.length,retained:retained.length,target,missing:Math.max(0,target-retained.length),best:retained.slice().sort((a,b)=>b.rating-a.rating)[0]??null};
    });
    return {players,retiring,expiring,depth,remaining:remaining.length,averageAge:Math.round(avg(players.map(p=>p.age))*10)/10,fitness:Math.round(avg(players.map(p=>p.fitness))),salary:payroll(t)};
  }
  function advanceSummer(s){
    const summer=s.summer;
    if(!summer||summer.phase!=="prep"||s.round!==0||s.live)throw Error("Keine laufende Saisonvorbereitung.");
    const final=summer.week===SUMMER_WEEKS;
    if(final&&!validateLineup(s))throw Error("Bitte zuerst eine gültige Startelf aufstellen.");
    const players=regularSquad(s.teams[s.clubId]);
    for(const p of players){
      p.fitness=clamp(p.fitness+5,35,100);
      if(p.injury&&--p.injury.remaining===0){p.injury=null;addNews(s,"Wieder fit",p.name+" ist wieder einsatzfähig.",{category:"medizin",page:"training",playerId:p.id});}
    }
    refreshLineup(s,true);
    tickScouting(s);
    if(final){
      s.summer=null;
      addNews(s,"Saisonstart","Die Vorbereitung ist beendet. Der erste Pflichtspieltag steht an.");
    }else{
      summer.week++;
      s.trained=false;
      addNews(s,"Vorbereitungswoche "+summer.week,"Neue Trainingseinheit verfügbar; Scouting und Erholung sind vorangeschritten.");
    }
    return final;
  }
  function nextGame(s){return s.schedule[s.round]?.find(g=>g.home===s.clubId||g.away===s.clubId)||null;}
  // Managerkarriere: Vereinsverträge und persönliche Erfolge werden vom
  // Vereins-Spielstand getrennt geführt. Ein Wechsel bewegt keine Vereinsgelder.
  const careerClock=s=>(s.season-1)*34+s.round;
  const jobMax=division=>division===3?350000:division===2?1000000:M.MAX_SALARY;
  function jobRequirement(t){
    if(!t||!t.division)return 100;
    return t.division===3?clamp(Math.round(5+(t.strength-49)*1.4),5,27):t.division===2?clamp(Math.round(24+(t.strength-56)*1.7),24,49):clamp(Math.round(44+(t.strength-63)*2.1),44,85);
  }
  function boardGoal(s,id=s.clubId){
    const t=s.teams[id],rank=s.teams.filter(x=>x.division===t.division).sort((a,b)=>b.strength-a.strength||a.id-b.id).findIndex(x=>x.id===id)+1;
    return rank<=3?3:rank<=7?8:rank<=13?12:16;
  }
  function startTenure(s,id=s.clubId){
    return {clubId:id,started:careerClock(s),startDivision:s.teams[id].division,w:0,d:0,l:0,gf:0,ga:0,cupWins:0};
  }
  function createCareer(s){
    const now=careerClock(s);
    return {tenure:startTenure(s),stations:[],goal:boardGoal(s),confidence:65,lastTalk:null,nextTalkAt:now,
      offers:[],nextOfferAt:now+8,nextApplicationAt:now+(s.manager.elapsed>=4?0:4),
      achievements:[],national:{country:null,appointedAt:null,formation:"4-4-2",tactic:"Ausgewogen",lineup:[],tournament:null,history:[]}};
  }
  function jobOffer(s,id,source){
    const t=s.teams[id],base=M.initialSalary(t.strength,t.division),now=careerClock(s);
    return {clubId:id,annual:Math.min(jobMax(t.division),Math.round(base*(.85+s.manager.reputation/90)/10000)*10000),until:s.season+1,expires:now+4,source,goal:boardGoal(s,id)};
  }
  function eligibleJobs(s){
    return s.teams.filter(t=>t.division>0&&t.id!==s.clubId&&s.manager.reputation>=jobRequirement(t));
  }
  function expireJobs(s){s.career.offers=s.career.offers.filter(o=>o.expires>careerClock(s)&&o.clubId!==s.clubId);}
  function refreshJobOffers(s,force=false){
    const c=s.career,now=careerClock(s);expireJobs(s);
    if(!force&&now<c.nextOfferAt)return;
    c.nextOfferAt=now+8;
    const available=eligibleJobs(s).filter(t=>!c.offers.some(o=>o.clubId===t.id)).sort((a,b)=>jobRequirement(b)-jobRequirement(a)||a.id-b.id);
    // Ein sportlich ambitioniertes Angebot, ein weiterer passender Verein
    // und ggf. ein Verein aus einer anderen Spielklasse.
    const options=[];
    if(available.length)options.push(available[0]);
    const different=available.find(t=>t.division!==s.teams[s.clubId].division&&!options.includes(t));
    if(different)options.push(different);
    const rest=available.filter(t=>!options.includes(t));
    if(rest.length)options.push(rest[randomInt(0,rest.length-1)]);
    const added=options.slice(0,Math.max(0,3-c.offers.length));
    for(const t of added)c.offers.push(jobOffer(s,t.id,"Anfrage des Vereins"));
    if(added.length)addNews(s,"Neue Trainerangebote",added.length+" Verein(e) haben Interesse an dir. Unter Karriere kannst du die Verträge ansehen.");
  }
  function applyJob(s,id){
    const c=s.career,t=s.teams[id],now=careerClock(s);expireJobs(s);
    if(!Number.isInteger(id)||!t||!t.division||id===s.clubId)throw Error("Dieser Verein ist nicht verfügbar.");
    if(c.offers.some(o=>o.clubId===id))throw Error("Für diesen Verein liegt bereits ein Angebot vor.");
    if(now<c.nextApplicationAt)throw Error("Du kannst dich erst in "+(c.nextApplicationAt-now)+" Spieltag(en) erneut bewerben.");
    if(c.offers.length>=4)throw Error("Beantworte zuerst eines deiner vier Angebote.");
    c.nextApplicationAt=now+4;
    if(s.manager.reputation<jobRequirement(t)){
      addNews(s,"Bewerbung abgelehnt",t.name+" erwartet eine Reputation von mindestens "+jobRequirement(t)+".");
      return false;
    }
    c.offers.push(jobOffer(s,id,"Eigene Bewerbung"));
    addNews(s,"Bewerbung erfolgreich",t.name+" bietet dir einen Trainervertrag an.");
    return true;
  }
  function declineJob(s,id){
    expireJobs(s);if(!s.career.offers.some(o=>o.clubId===id))throw Error("Kein gültiges Vereinsangebot.");
    s.career.offers=s.career.offers.filter(o=>o.clubId!==id);
    addNews(s,"Vereinsangebot abgelehnt",s.teams[id].name+" wurde abgesagt.");
  }
  function acceptJob(s,id){
    const c=s.career,m=s.manager,now=careerClock(s);expireJobs(s);
    const offer=c.offers.find(x=>x.clubId===id);
    if(!offer)throw Error("Kein gültiges Vereinsangebot.");
    const old=s.teams[s.clubId],next=s.teams[id];
    c.stations.push({...c.tenure,ended:now,endDivision:old.division,reason:"Vereinswechsel"});
    officeData(s).press=null;s.coach={...newCoach(),saved:s.coach.saved};s.clubId=id;if(s.plus){Object.assign(s.plus,{layout:{},promises:[],fanBet:false,offer:null});delete s.plus.coach[id]}officeData(s);
    // Das Privatvermögen, Beziehungen und Nationaltraineramt bleiben erhalten.
    m.annual=offer.annual;m.initial=M.initialSalary(next.strength,next.division);m.contractUntil=offer.until;m.offer=null;m.nextNegotiation=m.elapsed+4;
    s.scouting={watchlist:[],jobs:[],reports:[]};s.training={focus:"balanced",intensity:"normal",campSeason:0,lastReport:null,lastCamp:null};
    s.trained=false;s.reviewed=false;s.lineup=[];s.lastResult=null;
    ensureCoverage(s,old,"4-4-2");refreshLineup(s,true);
    c.tenure=startTenure(s);c.goal=offer.goal;c.confidence=65;c.lastTalk=null;c.nextTalkAt=now;c.offers=[];c.nextApplicationAt=now+4;c.nextOfferAt=now+8;
    addNews(s,"Neuer Trainervertrag",old.name+" → "+next.name+". Jahresgehalt "+offer.annual.toLocaleString("de-DE")+" €.");
    return true;
  }
  function boardStatus(s){
    const c=s.career,position=standings(s).findIndex(t=>t.id===s.clubId)+1;
    const label=c.confidence>=80?"Sehr zufrieden":c.confidence>=55?"Rückhalt":c.confidence>=30?"Unter Beobachtung":"Unter Druck";
    return {position,goal:c.goal,confidence:c.confidence,label,ready:careerClock(s)>=c.nextTalkAt};
  }
  function talkBoard(s){
    const c=s.career,b=boardStatus(s);
    if(!b.ready)throw Error("Das nächste Vorstandsgespräch ist in "+(c.nextTalkAt-careerClock(s))+" Spieltag(en) möglich.");
    c.nextTalkAt=careerClock(s)+6;
    const text=b.confidence<30?"Der Vorstand fordert eine Ergebniswende. Dein Vertrag bleibt vorerst bestehen.":b.position<=b.goal&&s.round>0?"Der Vorstand sieht das Saisonziel auf Kurs und unterstützt deinen sportlichen Plan.":s.round===0?"Der Vorstand hat Platz "+b.goal+" oder besser als Saisonziel festgelegt.":"Der Vorstand erwartet eine Verbesserung auf Platz "+b.goal+" oder besser.";
    c.lastTalk={at:careerClock(s),text};addNews(s,"Vorstandsgespräch",text);return text;
  }
  function careerTick(s){
    const c=s.career,t=c.tenure,g=s.lastResult,home=g.home===s.clubId,gf=home?g.hg:g.ag,ga=home?g.ag:g.hg;
    t.gf+=gf;t.ga+=ga;if(gf>ga)t.w++;else if(gf===ga)t.d++;else t.l++;
    const b=boardStatus(s),old=c.confidence;
    c.confidence=clamp(old+(gf>ga?3:gf<ga?-3:0)+(s.round>=5?(b.position<=b.goal?1:b.position>b.goal+3?-2:-1):0),0,100);
    if(old>=30&&c.confidence<30)addNews(s,"Vorstand unzufrieden","Deine sportliche Bilanz liegt unter den Erwartungen. Ein Vorstandsgespräch kann dir die Lage verdeutlichen.");
    if(old<55&&c.confidence>=55)addNews(s,"Vertrauen zurückgewonnen","Der Vorstand unterstützt deinen sportlichen Kurs wieder.");
    for(const [key,cup] of Object.entries(s.cups))if(cup.rounds.at(-1).week===s.round&&cup.champion===s.clubId){
      awardTrophy(s,key,CUP_RULES[key].name,s.teams[s.clubId].name);t.cupWins++;c.achievements.push({season:s.season,round:s.round,clubId:s.clubId,kind:key});s.manager.reputation=clamp(s.manager.reputation+5,0,100);c.confidence=clamp(c.confidence+12,0,100);
    }
    if(s.round===34){
      const summary=s.seasons.at(-1),move=summary.moved.find(m=>m.id===s.clubId);
      if(b.position===1)awardTrophy(s,"league","Meister der "+leagueName(s.teams[s.clubId].division),s.teams[s.clubId].name);
      else if(move&&move.to<move.from)awardTrophy(s,"promotion","Aufstieg in die "+leagueName(move.to),s.teams[s.clubId].name);
      c.achievements.push({season:s.season,round:34,clubId:s.clubId,kind:"league",division:s.teams[s.clubId].division,position:b.position,goal:b.goal,movement:move?move.to-move.from:0});
      c.confidence=clamp(c.confidence+(b.position<=b.goal?12:-12),0,100);
    }
    nationalTick(s);refreshJobOffers(s,s.round===34);
  }
  function careerNewSeason(s){
    const c=s.career;s.manager.initial=M.initialSalary(s.teams[s.clubId].strength,s.teams[s.clubId].division);c.goal=boardGoal(s);c.confidence=clamp(Math.round((c.confidence+65)/2),0,100);
    c.offers=[];c.lastTalk=null;c.nextTalkAt=careerClock(s);
    refreshJobOffers(s,true);nationalNewSeason(s);
  }

  // Optionales Nationaltraineramt. Vier fiktive Landesverbände; die Spieler-
  // zuordnung ist aus der stabilen Spieler-ID abgeleitet und wechselt bei Transfer nicht.
  const NATIONS=["Nordmark","Westland","Südreich","Osttal"],NATIONAL_REP=65;
  const countryOf=p=>hash(p.id+"|nationality")%NATIONS.length;
  function nationalCandidates(s,country=s.career.national.country){
    return s.teams.flatMap(t=>regularSquad(t)).filter(p=>countryOf(p)===country&&isAvailable(p)).sort((a,b)=>lineupScore(b)-lineupScore(a)||a.id.localeCompare(b.id));
  }
  function makeNationalTournament(s){
    const ids=shuffle([0,1,2,3]);return {season:s.season,semis:[{home:ids[0],away:ids[1],hg:null,ag:null},{home:ids[2],away:ids[3],hg:null,ag:null}],finals:[],winner:null};
  }
  function nationalRefresh(s,auto=false){
    const n=s.career.national;if(n.country===null)return;
    const pool=nationalCandidates(s);
    n.lineup=fitLineup(pool,n.formation,auto?[]:n.lineup);
  }
  function nationalReady(s){return s.career.national.country===null&&s.manager.reputation>=NATIONAL_REP;}
  function appointNational(s,country){
    if(!nationalReady(s)||!Number.isInteger(country)||country<0||country>=NATIONS.length)throw Error("Dieses Nationaltraineramt ist noch nicht verfügbar.");
    const n=s.career.national;n.country=country;n.appointedAt=careerClock(s);n.formation="4-4-2";n.tactic="Ausgewogen";n.lineup=[];
    n.tournament=s.round<10?makeNationalTournament(s):null;
    nationalRefresh(s,true);addNews(s,"Nationaltrainer",NATIONS[country]+" hat dich zum Nationaltrainer berufen. Dein Vereinsvertrag läuft weiter.");
  }
  function resignNational(s){
    const n=s.career.national;
    if(n.country===null)throw Error("Du hast kein Nationaltraineramt.");
    if(n.tournament&&n.tournament.semis[0].hg!==null&&n.tournament.winner===null)throw Error("Beende zuerst das laufende Nationalturnier.");
    addNews(s,"Nationaltraineramt beendet","Du konzentrierst dich wieder ausschließlich auf deinen Verein.");
    n.country=null;n.appointedAt=null;n.lineup=[];n.tournament=null;
  }
  function setNationalFormation(s,formation){
    const n=s.career.national;if(n.country===null||!formationLimits(formation))throw Error("Ungültige Nationalteam-Formation.");
    n.formation=formation;nationalRefresh(s);
  }
  function selectNationalPlayer(s,id){
    const n=s.career.national;if(n.country===null)throw Error("Kein Nationaltraineramt.");
    const pool=nationalCandidates(s),p=pool.find(x=>x.id===id);
    if(!p)throw Error("Der Spieler ist derzeit nicht verfügbar.");
    nationalRefresh(s);if(n.lineup.includes(id))return;
    const same=pool.filter(x=>x.pos===p.pos&&n.lineup.includes(x.id)).sort((a,b)=>lineupScore(a)-lineupScore(b));
    if(same.length>=formationLimits(n.formation)[p.pos])n.lineup=n.lineup.filter(x=>x!==same[0].id);
    n.lineup.push(id);
  }
  function nationalNewSeason(s){
    const n=s.career.national;n.tournament=n.country!==null?makeNationalTournament(s):null;
    nationalRefresh(s);
  }
  function simulateNationalMatch(s,g){
    const n=s.career.national;
    const stats=id=>{
      const pool=nationalCandidates(s,id),own=id===n.country,formation=own?n.formation:"4-4-2";
      const lineup=own?fitLineup(pool,formation,n.lineup):autoLineup(pool,formation);
      return lineupStats({squad:pool},lineup,own?n.tactic:"Ausgewogen",formation);
    };
    const h=stats(g.home),a=stats(g.away);
    g.hg=poisson(clamp(1.38+(h.att-a.def)*.048,.25,3.8));
    g.ag=poisson(clamp(1.27+(a.att-h.def)*.048,.2,3.5));
    if(g.hg===g.ag){const home=Math.random()<clamp(.5+(h.att-a.att)*.007,.3,.7),loser=3+randomInt(0,1);g.penalties=home?[5,loser]:[loser,5];}
    g.winner=g.hg===g.ag?(g.penalties[0]>g.penalties[1]?g.home:g.away):g.hg>g.ag?g.home:g.away;
  }
  function nationalTick(s){
    const n=s.career.national,t=n.tournament;if(n.country===null)return;
    nationalRefresh(s);
    if(!t||t.season!==s.season)return;
    if(s.round===10){
      for(const g of t.semis)simulateNationalMatch(s,g);
      const losers=t.semis.map(g=>g.winner===g.home?g.away:g.home);
      t.finals=[{home:t.semis[0].winner,away:t.semis[1].winner,hg:null,ag:null},{home:losers[0],away:losers[1],hg:null,ag:null}];
      const match=t.semis.find(g=>[g.home,g.away].includes(n.country));
      addNews(s,"Nationalmannschaft · Halbfinale",NATIONS[match.home]+" "+match.hg+":"+match.ag+" "+NATIONS[match.away]+(match.penalties?" (i. E. "+match.penalties.join(":")+")":"")+".");
    }
    if(s.round===23){
      for(const g of t.finals)simulateNationalMatch(s,g);
      t.winner=t.finals[0].winner;
      const match=t.finals.find(g=>[g.home,g.away].includes(n.country)),position=match===t.finals[0]?(match.winner===n.country?1:2):(match.winner===n.country?3:4);
      n.history.push({season:s.season,country:n.country,position,winner:t.winner});
      if(position===1){awardTrophy(s,"international","Nationalturnier",NATIONS[n.country]);s.manager.reputation=clamp(s.manager.reputation+6,0,100);}
      else if(position===2)s.manager.reputation=clamp(s.manager.reputation+2,0,100);
      addNews(s,"Nationalmannschaft · Abschluss",NATIONS[n.country]+" erreicht Platz "+position+". Turniersieger: "+NATIONS[t.winner]+".");
    }
  }
  function validCareer(s,int){
    const c=s.career,now=careerClock(s),dom=id=>int(id,0,DOMESTIC-1),stamp=x=>int(x,0,now),count=x=>int(x,0,Number.MAX_SAFE_INTEGER);
    if(!c||!int(c.goal,1,20)||!int(c.confidence,0,100)||!int(c.nextTalkAt,0,now+6)||!int(c.nextOfferAt,0,now+8)||!int(c.nextApplicationAt,0,now+4))return false;
    if(c.lastTalk!==null&&(!c.lastTalk||!stamp(c.lastTalk.at)||typeof c.lastTalk.text!=="string"))return false;
    const tenure=t=>t&&dom(t.clubId)&&stamp(t.started)&&int(t.startDivision,1,3)&&["w","d","l","gf","ga","cupWins"].every(k=>count(t[k]))&&t.w+t.d+t.l<=now-t.started;
    if(!tenure(c.tenure)||c.tenure.clubId!==s.clubId||!Array.isArray(c.stations)||!c.stations.every(t=>tenure(t)&&int(t.ended,t.started,now)&&int(t.endDivision,1,3)&&t.w+t.d+t.l<=t.ended-t.started&&t.reason==="Vereinswechsel"))return false;
    if(!Array.isArray(c.offers)||c.offers.length>4||new Set(c.offers.map(o=>o?.clubId)).size!==c.offers.length||!c.offers.every(o=>o&&dom(o.clubId)&&o.clubId!==s.clubId&&int(o.annual,1,M.MAX_SALARY)&&int(o.until,s.season,s.season+1)&&int(o.expires,now+1,now+4)&&int(o.goal,1,20)&&["Eigene Bewerbung","Anfrage des Vereins"].includes(o.source)))return false;
    if(!Array.isArray(c.achievements)||!c.achievements.every(a=>a&&int(a.season,1,s.season)&&int(a.round,1,34)&&dom(a.clubId)&&(["national","continental"].includes(a.kind)||a.kind==="league"&&int(a.division,1,3)&&int(a.position,1,20)&&int(a.goal,1,20)&&int(a.movement,-1,1))))return false;
    const n=c.national,country=id=>int(id,0,NATIONS.length-1),ids=n?.lineup;
    if(!n||(n.country!==null&&!country(n.country))||!(n.country===null?n.appointedAt===null:stamp(n.appointedAt))||!formationLimits(n.formation)||!TACTICS.includes(n.tactic)||!Array.isArray(ids)||ids.length>11||new Set(ids).size!==ids.length||!ids.every(id=>typeof id==="string")||!Array.isArray(n.history)||new Set(n.history.map(x=>x?.season)).size!==n.history.length||!n.history.every(x=>x&&int(x.season,1,s.season)&&country(x.country)&&country(x.winner)&&int(x.position,1,4)))return false;
    if(n.country===null&&(ids.length||n.tournament!==null))return false;
    const t=n.tournament;if(t===null)return true;
    const game=g=>g&&country(g.home)&&country(g.away)&&g.home!==g.away&&((g.hg===null&&g.ag===null&&g.winner===undefined)||(int(g.hg,0,20)&&int(g.ag,0,20)&&[g.home,g.away].includes(g.winner)&&(g.hg===g.ag?Array.isArray(g.penalties)&&g.penalties.length===2&&g.penalties.every(x=>int(x,0,20))&&g.penalties[0]!==g.penalties[1]&&g.winner===(g.penalties[0]>g.penalties[1]?g.home:g.away):g.winner===(g.hg>g.ag?g.home:g.away))));
    return t&&t.season===s.season&&Array.isArray(t.semis)&&t.semis.length===2&&t.semis.every(game)&&Array.isArray(t.finals)&&t.finals.length===(s.round>=10?2:0)&&t.finals.every(game)&&t.semis.every(g=>(g.hg!==null)===(s.round>=10))&&t.finals.every(g=>(g.hg!==null)===(s.round>=23))&&(s.round>=23?t.winner===t.finals[0].winner:t.winner===null);
  }
  function valid71(s){
    const num=Number.isSafeInteger,str=x=>typeof x==="string",list=Array.isArray;
    if(s.clubs71!==undefined){
      if(!s.clubs71||typeof s.clubs71!=="object"||list(s.clubs71))return false;
      for(const [id,c] of Object.entries(s.clubs71)){
        if(!c||!s.teams[id]?.division||c.rival!==(Number(id)^1)||!num(c.capacity)||c.capacity<1||c.capacity>80000||!num(c.fans)||c.fans<0||c.fans>100||!num(c.price)||c.price<8||c.price>65)return false;
        if(![null,"win","fans","calm"].includes(c.press)||!c.roles||!c.orders||typeof c.roles!=="object"||typeof c.orders!=="object")return false;
        if(c.bid!=null&&(!num(c.bid.id)||!partners[c.bid.id]||![0,5000].includes(c.bid.extra)||!num(c.bid.season)))return false;
        if(c.partner&&! [0,5000].includes(c.partner.extra))return false;
        if(c.partner!==null&&(!c.partner||!num(c.partner.id)||!partners[c.partner.id]||!num(c.partner.season)))return false;
        if(!list(c.ledger)||!c.ledger.every(x=>x&&str(x.label)&&num(x.amount)&&num(x.round)&&num(x.season))||!list(c.media)||!c.media.every(x=>x&&str(x.body)&&str(x.title)&&num(x.round)&&num(x.season)))return false;
      }
    }
    const summer=s.summer;
    if(summer!=null&&(!summer||summer.season!==s.season||s.live||!(summer.phase==="review"&&summer.week===0&&s.round===34||summer.phase==="prep"&&num(summer.week)&&summer.week>=1&&summer.week<=SUMMER_WEEKS&&s.round===0)))return false;
    const pending=s.pendingCup;
    if(pending!=null&&(!pending||!Object.hasOwn(CUP_RULES,pending.key)||!pendingCupGame(s)||s.summer||s.round>=34||!s.lastResult||s.lastResult.round!==s.round+1||!nextGame(s)||s.lastResult.home!==nextGame(s).home||s.lastResult.away!==nextGame(s).away||s.lastResult.hg!==nextGame(s).hg||s.lastResult.ag!==nextGame(s).ag))return false;
    const l=s.live;if(l==null)return true;
    if(l.work!==undefined&&(!l.work||typeof l.work!=="object"||Array.isArray(l.work)||!Object.entries(l.work).every(([id,w])=>w&&s.teams[s.clubId].squad.some(p=>p.id===id)&&Number.isFinite(w.load)&&Math.abs(w.load)<=5.01&&Number.isFinite(w.risk)&&Math.abs(w.risk)<=1.01)))return false;
    if((l.cup??null)!==(pending?.key??null)||l.interactive!==undefined&&typeof l.interactive!=="boolean")return false;
    const g=liveGame(s);if(!g||!validLive85(s,g,l)||!num(l.min)||l.min<0||l.min>=90||l.min%5||!validateLineup(s)||!list(l.out)||l.out.length>5||new Set(l.out).size!==l.out.length||!l.out.every(id=>!s.lineup.includes(id)&&s.teams[s.clubId].squad.some(p=>p.id===id)))return false;
    return list(l.log)&&l.log.every(x=>x&&num(x.min)&&str(x.text))&&list(l.goals)&&l.goals.every(x=>x&&num(x.min)&&str(x.name)&&[g.home,g.away].includes(x.team)&&s.teams[x.team].squad.some(p=>p.id===x.id))&&l.hg===l.goals.filter(x=>x.team===g.home).length&&l.ag===l.goals.length-l.hg;
  }
  function isSave(s){
    const was=CLUBS.length;
    try{configure(s?.teams?.length);return validateSave(s)&&(!s.limit||[30,44].includes(s.limit))&&(!s.plus||validPlus(s.plus))&&validFilm(s.live?.film)}catch{return false}finally{configure(was)}
  }
  function validateSave(s){
    if(!s||![1,2,4,5,6,7].includes(s.version)||!Number.isInteger(s.clubId)||s.clubId<0||s.clubId>=(s.version>=6?DOMESTIC:18)||!Number.isInteger(s.round)||s.round<0||s.round>34||!Number.isInteger(s.season)||s.season<1||!Array.isArray(s.teams)||s.teams.length!==(s.version>=6?CLUBS.length:18)||!Array.isArray(s.schedule)||s.schedule.length!==34||!formationLimits(s.formation)||!TACTICS.includes(s.tactic)||!Array.isArray(s.lineup)||!Array.isArray(s.news)||typeof s.trained!=="boolean")return false;
    const expanded=s.version>=6,modern=s.version>=4,num=x=>typeof x==="number"&&Number.isFinite(x),int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
    const str=x=>typeof x==="string";
    const attrs=(a,full=false)=>a&&typeof a==="object"&&Object.keys(BASE_ATTRIBUTES).every(key=>int(a[key],1,99))&&Object.keys(EXTRA_ATTRIBUTES).every(key=>full?int(a[key],1,99):a[key]===undefined||int(a[key],1,99));
    const validRoles=p=>p.role===undefined&&!s.positionSchema||Object.hasOwn(ROLE_DEFS,p.role)&&ROLE_DEFS[p.role].group===p.pos&&p.affinity&&typeof p.affinity==="object"&&!Array.isArray(p.affinity)&&p.affinity[p.role]===100&&Object.entries(p.affinity).every(([r,v])=>Object.hasOwn(ROLE_DEFS,r)&&int(v,0,100))&&(p.retraining===null||Object.hasOwn(ROLE_DEFS,p.retraining)&&p.retraining!==p.role&&(p.affinity[p.retraining]??0)<100&&(p.pos==="TW")===(p.retraining==="TW"));
    if(!validCoach(s.coach)||s.live?.halfTalk&&!Object.hasOwn(SPEECH,s.live.halfTalk))return false;
    if(s.positionSchema!==undefined&&s.positionSchema!==1)return false;
    const inbox=s.inbox;
    if(inbox!==undefined&&(!inbox||!Number.isSafeInteger(inbox.nextId)||inbox.nextId<1||!Array.isArray(inbox.items)||inbox.items.length>180||new Set(inbox.items.map(x=>x?.id)).size!==inbox.items.length||!inbox.items.every(x=>x&&int(x.id,1,inbox.nextId-1)&&Object.hasOwn(INBOX_CATEGORIES,x.category)&&str(x.title)&&str(x.body)&&int(x.season,1,s.season)&&int(x.round,0,34)&&int(x.clubId,0,s.teams.length-1)&&typeof x.read==="boolean"&&["dashboard","training","career","private","fans","squad","scouting","market","summer","business"].includes(x.page)&&(x.playerId===null||str(x.playerId))&&(x.key===null||str(x.key)))))return false;
    const validPlayer=p=>p&&str(p.id)&&str(p.name)&&POSITIONS.includes(p.pos)&&[p.age,p.rating,p.fitness,p.morale,p.potential,p.goals,p.apps].every(num)&&(s.version===1||(Number.isInteger(p.until)&&p.until>=s.season&&num(p.wage)&&p.wage>=0))&&(!modern||(attrs(p.attributes,!!s.positionSchema)&&validRoles(p)&&typeof p.emergency==="boolean"&&(p.injury===null||(p.injury&&str(p.injury.type)&&int(p.injury.remaining,1,100)))&&int(p.suspension,0,100)&&int(p.yellowProgress,0,4)&&int(p.yellowCards,0,1000)&&int(p.redCards,0,1000)&&(p.trainingFocus==="team"||Object.hasOwn(TRAINING_FOCI,p.trainingFocus))));
    const validTeams=s.teams.every((t,i)=>{
      if(!t||t.id!==i||!str(t.name)||!str(t.short)||!/^#[a-fA-F0-9]{6}$/.test(t.color)||![t.strength,t.budget,t.w,t.d,t.l,t.gf,t.ga].every(num)||!Array.isArray(t.squad)||!t.squad.every(validPlayer))return false;
      const regular=modern?regularSquad(t):t.squad;
      return regular.length>=16&&regular.length<=(s.limit||(s.teams.length===60?44:30))&&t.squad.length<=(s.limit||(s.teams.length===60?44:30))+11&&POSITIONS.every(pos=>regular.filter(p=>p.pos===pos).length>=({TW:1,ABW:5,MF:5,ST:3})[pos]);
    });
    if(!validTeams)return false;
    const ids=s.teams.flatMap(t=>t.squad.map(p=>p.id));if(new Set(ids).size!==ids.length)return false;
    const validEvent=e=>e&&int(e.teamId,0,s.teams.length-1)&&str(e.playerId)&&str(e.name)&&["injury","yellow","red","second-yellow"].includes(e.type)&&str(e.detail);
    const validGame=g=>g&&int(g.home,0,s.teams.length-1)&&int(g.away,0,s.teams.length-1)&&g.home!==g.away&&((g.hg===null&&g.ag===null)||(int(g.hg,0,100)&&int(g.ag,0,100)))&&(g.events===undefined||(Array.isArray(g.events)&&g.events.every(validEvent)));
    if(!(s.history===undefined||Array.isArray(s.history)&&s.history.every(str))||!s.schedule.every(r=>Array.isArray(r)&&r.length===(expanded?DOMESTIC/2:9)&&r.every(validGame))||!s.news.every(n=>n&&str(n.title)&&str(n.body))||!s.lineup.every(id=>str(id)&&s.teams[s.clubId].squad.some(p=>p.id===id))||s.lastResult&&(!validGame(s.lastResult)||!Number.isInteger(s.lastResult.round)))return false;
    if(!modern)return true;
    if(s.version>=5&&!M.valid(s.manager,s))return false;
    if(expanded&&!validWorld(s,validGame,int))return false;
    if(s.difficulty!==undefined&&!Object.hasOwn(DIFFICULTIES,s.difficulty))return false;
    if(s.version===7&&(!validCareer(s,int)||!valid71(s)||!valid81(s,int)))return false;
    const sc=s.scouting,tr=s.training;
    const report=r=>r===null||r&&int(r.season,1,s.season)&&int(r.round,1,34)&&["training","camp"].includes(r.kind)&&Array.isArray(r.gains)&&r.gains.every(g=>g&&str(g.id)&&str(g.name)&&Object.hasOwn(ATTRIBUTES,g.key)&&int(g.gain,1,10))&&Array.isArray(r.injuries)&&r.injuries.every(e=>e&&str(e.id)&&str(e.name)&&str(e.detail))&&[r.participants,r.rehab,r.fitnessBefore,r.fitnessAfter].every(num);
    if(!tr||!Object.hasOwn(TRAINING_FOCI,tr.focus)||!Object.hasOwn(INTENSITIES,tr.intensity)||!int(tr.campSeason,0,s.season)||!report(tr.lastReport)||!report(tr.lastCamp))return false;
    return !!sc&&Array.isArray(sc.watchlist)&&sc.watchlist.every(str)&&Array.isArray(sc.jobs)&&sc.jobs.length<=SCOUT_SLOTS&&sc.jobs.every(j=>j&&str(j.id)&&int(j.remaining,1,SCOUT_DAYS))&&Array.isArray(sc.reports)&&sc.reports.every(r=>r&&str(r.id)&&int(r.season,1,s.season)&&int(r.round,1,34)&&POSITIONS.includes(r.pos)&&[r.age,r.rating,r.potential].every(num)&&attrs(r.attributes)&&str(r.talent));
  }
  function validWorld(s,validGame,int){
    const distinct=ids=>new Set(ids).size===ids.length,clubId=id=>int(id,0,CLUBS.length-1),domestic=id=>int(id,0,DOMESTIC-1);
    if(!s.teams.every(t=>t.id<DOMESTIC?int(t.division,1,3):t.division===0)||[1,2,3].some(d=>s.teams.filter(t=>t.division===d).length!==(d===3?DOMESTIC-36:18)))return false;
    const pairs=new Set();
    if(!s.schedule.every((r,i)=>{
      const ids=r.flatMap(g=>[g.home,g.away]);
      return ids.length===DOMESTIC&&distinct(ids)&&ids.every(domestic)&&r.every(g=>{
        const pair=g.home+"-"+g.away;if(pairs.has(pair))return false;pairs.add(pair);
        return s.teams[g.home].division===s.teams[g.away].division&&(i<s.round+(s.pendingCup?1:0)?g.hg!==null:g.hg===null);
      });
    }))return false;
    const extraRounds=DOMESTIC===54?0:[4,12,21,29].filter(w=>w<=s.round).length;
    if(DOMESTIC===56&&(!Array.isArray(s.extra)||s.extra.length!==4||!s.extra.every((r,i)=>Array.isArray(r)&&r.length===10&&r.every(g=>validGame(g)&&s.teams[g.home]?.division===3&&s.teams[g.away]?.division===3&&((g.hg!==null)===(i<extraRounds)))&&distinct(r.flatMap(g=>[g.home,g.away])))))return false;
    if(!s.teams.every(t=>t.division>0?t.w+t.d+t.l===s.round+(s.pendingCup?1:0)+(t.division===3?extraRounds:0):t.w+t.d+t.l===0))return false;
    if(!s.cups||typeof s.cups!=="object"||Array.isArray(s.cups))return false;
    const keys=Object.keys(s.cups);if(keys.length!==0&&(keys.length!==2||!keys.every(k=>Object.hasOwn(CUP_RULES,k))))return false;
    for(const key of keys){
      const c=s.cups[key],rule=CUP_RULES[key],n=key==="national"?DOMESTIC:8;
      if(!c||!Array.isArray(c.entrants)||c.entrants.length!==n||!distinct(c.entrants)||!c.entrants.every(clubId)||!Array.isArray(c.byes)||!distinct(c.byes)||c.byes.length!==(key==="national"?64-DOMESTIC:0)||!c.byes.every(id=>c.entrants.includes(id))||!Array.isArray(c.rounds)||c.rounds.length!==rule.weeks.length)return false;
      if(key==="national"&&!c.entrants.every(domestic)||key==="continental"&&c.entrants.filter(domestic).length!==4)return false;
      let expected=c.entrants.filter(id=>!c.byes.includes(id)),champion=null;
      for(let i=0;i<c.rounds.length;i++){
        const r=c.rounds[i],played=rule.weeks[i]<=s.round;
        if(!r||r.week!==rule.weeks[i]||!Array.isArray(r.games)||r.games.length!==expected.length/2||!r.games.every(validGame))return false;
        const ids=r.games.flatMap(g=>[g.home,g.away]);if(!distinct(ids)||!ids.every(id=>expected.includes(id)))return false;
        if(played){
          if(!r.games.every(g=>g.hg!==null&&[g.home,g.away].includes(g.winner)&&(g.hg===g.ag?Array.isArray(g.penalties)&&g.penalties.length===2&&g.penalties.every(n=>int(n,0,20))&&g.penalties[0]!==g.penalties[1]&&g.winner===(g.penalties[0]>g.penalties[1]?g.home:g.away):g.winner===(g.hg>g.ag?g.home:g.away))))return false;
          expected=r.games.map(g=>g.winner);if(i===0)expected.push(...c.byes);
          if(i===c.rounds.length-1)champion=expected[0];
        }else {if(r.games.some(g=>g.hg!==null||g.winner!==undefined))return false;expected=[];}
      }
      if(c.champion!==champion)return false;
    }
    if(!Array.isArray(s.seasons)||!distinct(s.seasons.map(x=>x?.season)))return false;
    return s.seasons.every(x=>x&&int(x.season,1,s.season)&&Array.isArray(x.tables)&&x.tables.length===3&&x.tables.every((tab,i)=>Array.isArray(tab)&&tab.length===(i===2?DOMESTIC-36:18)&&tab.every(t=>t&&domestic(t.id)&&["pts","w","d","l","gf","ga"].every(k=>int(t[k],0,5000))))&&distinct(x.tables.flat().map(t=>t.id))&&Array.isArray(x.moved)&&x.moved.length===8&&distinct(x.moved.map(m=>m?.id))&&x.moved.every(m=>m&&domestic(m.id)&&int(m.from,1,3)&&int(m.to,1,3)&&Math.abs(m.from-m.to)===1)&&x.cups&&Object.keys(CUP_RULES).every(key=>x.cups[key]===null||clubId(x.cups[key])));
  }
  // Geldbeträge in Euro. Vertragsende ist einschließlich der angegebenen Saison.
  const value=p=>p.emergency?0:Math.round(250000*Math.pow(1.09,p.rating-60)*clamp(1.4-(p.age-18)*.052,.42,1.4)/10000)*10000;
  const wage=p=>Math.max(300,Math.round(value(p)/90000)*100);
  const payroll=t=>t.squad.reduce((n,p)=>n+p.wage,0);
  function upgrade(s){configure(s.teams.length);if(s.teams.length===60&&s.limit===undefined)s.limit=44;
    for(const t of s.teams)t.squad.forEach((p,i)=>{
      p.until??=s.season+i%3;
      p.wage??=wage(p);
      initPlayer(p,i);
    });
    s.history??=[];
    s.scouting??={watchlist:[],jobs:[],reports:[]};
    s.training??={focus:"balanced",intensity:"normal",campSeason:0,lastReport:null,lastCamp:null};
    if(s.version<5)s.manager=M.create(s,CLUBS[s.clubId][3]);
    M.upgrade(s.manager);
    if(s.version<6)migrateWorld(s);
    if(s.version<7)s.career=createCareer(s);
    s.reviewed=s.reviewed===true;
    s.difficulty??="hard";s.live??=null;s.summer??=s.round===34?{phase:"review",season:s.season,week:0}:null;officeData(s);s.version=7;s.positionSchema=1;s.pendingCup??=null;s.coach??=newCoach();setup81(s);setupInbox(s);
    return s;
  }
  const minDepth7={TW:1,ABW:5,MF:5,ST:3};
  function canSell(t,p){
    return !p.emergency&&regularSquad(t).length>16 && regularSquad(t).filter(q=>q.pos===p.pos).length>minDepth7[p.pos];
  }
  // Only for one list build. Individual offers are always checked against the live squad.
  function marketClub7(t){
    const squad=regularSquad(t),groups={TW:[],ABW:[],MF:[],ST:[]},core=new Set();
    for(const p of squad)groups[p.pos].push(p);
    for(const pos of POSITIONS){
      const ranked=groups[pos].sort((a,b)=>b.rating-a.rating||a.id.localeCompare(b.id));
      for(const q of ranked.slice(0,({TW:1,ABW:4,MF:4,ST:2})[pos]))core.add(q.id);
    }
    return {squad,groups,core,mean:avg(squad.map(q=>q.rating))};
  }
  function transferQuote(s,p,other,years=3){return calculateQuote7(s,p,other,years)}
  function calculateQuote7(s,p,other,years,listing){
    const mine=s.teams[s.clubId],rival=s.teams[other],selling=!listing&&mine.squad.some(q=>q.id===p?.id),from=selling?mine:rival,to=selling?rival:mine,rules=difficultyOf(s);
    if(!p||!rival||rival===mine||(!listing&&!from.squad.some(q=>q.id===p.id))||![1,2,3,4].includes(years))return {fee:0,wage:0,allowed:false,reason:"Ungültiges Angebot."};
    const market=value(p);
    const core=listing?listing.source.core.has(p.id):regularSquad(from).filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating||a.id.localeCompare(b.id)).slice(0,({TW:1,ABW:4,MF:4,ST:2})[p.pos]).some(q=>q.id===p.id);
    let factor=selling?rules.sell:rules.buy;
    if(rules.ai&&!selling)factor+= (core?.12:0)+(p.age<=23&&p.potential-p.rating>=6?.09:0)+(p.until>s.season+1?.06:0);
    const fee=rules.ai?Math.round(market*factor/1000)*1000:market;
    const pay=rules.ai?Math.max(300,Math.round(wage(p)*rules.salary*(years===1?1.12:1)/50)*50):wage(p);
    // Demanding signings are refused if the destination is far below the player's level.
    const destStrength=listing?listing.dest.mean:avg(regularSquad(to).map(q=>q.rating));
    const gap=p.rating-destStrength,drop=Math.max(0,to.division-(from.division||1));
    let reason="";
    if(!listing&&!canSell(from,p))reason="Der abgebende Verein benötigt den Spieler für seinen Kader.";
    else if((listing?listing.dest.squad:regularSquad(to)).length>=(s.limit||30))reason="Der aufnehmende Verein hat die Kadergrenze erreicht.";
    else if(rules.ai&&drop>0&&gap> (s.difficulty==="expert"?10:14)&& (selling||s.manager.reputation<65))reason="Der Spieler möchte in einer höheren Spielklasse bleiben.";
    else if(to.budget<fee)reason="Das Budget des Käufers reicht nicht aus.";
    else if(rules.ai&&!selling&&s.career.confidence<30&&fee>to.budget*.35)reason="Der Vorstand genehmigt bei geringem Vertrauen keine so hohe Ablöse.";
    const offer=s.plus?.offer;
    if(!selling&&offer?.id===p.id&&offer.at===careerClock(s)&&offer.status==="out")reason="Gespräche abgebrochen. Nächste Woche erneut versuchen.";
    if(!selling&&offer?.id===p.id&&offer.other===other&&offer.status==="deal"&&offer.at===careerClock(s)&&offer.term===years)
      return {fee:offer.price,wage:pay,allowed:!reason,reason,core,market};
    return {fee,wage:pay,allowed:!reason,reason,core,market};
  }
  function renewalWage(s,p){return difficultyOf(s).ai?Math.max(p.wage,Math.round(wage(p)*difficultyOf(s).salary/50)*50):wage(p);}
  function marketPlayers(s,options={}){
    const buy=options.buy!==false,order=options.sort||"rating-desc",position=options.position||"Alle",division=options.division??"Alle",text=String(options.search||"").trim().toLowerCase();
    const [field,direction]=order.split(":").length===2?order.split(":"):order.split("-"),asc=direction==="asc";
    const qs=options.years||3,mine=s.teams[s.clubId];
    const list=[];
    const dest=buy?marketClub7(mine):null;
    for(const t of buy?s.teams.filter(t=>t!==mine):[mine]){
      if(division!=="Alle"&&Number(division)!==t.division)continue;
      const source=marketClub7(t);
      for(const p of source.squad){
      if(options.role&&options.role!=="Alle"&&(ROLE_DEFS[options.role]?.group!==p.pos||positionFamiliarity(p,options.role)<80)||position!=="Alle"&&p.pos!==position||text&&!(p.name+" "+t.name).toLowerCase().includes(text))continue;
      if(buy&&(source.squad.length<=16||source.groups[p.pos].length<=minDepth7[p.pos]))continue;
      if(p.rating<(options.minRating||0)||p.potential<(options.minPotential||0)||p.age>(options.maxAge||99)||p.fitness<(options.minFitness||0))continue;
      if(options.fitOnly&&!isAvailable(p)||options.watchedOnly&&!s.scouting.watchlist.includes(p.id))continue;
      const quote=buy?calculateQuote7(s,p,t.id,qs,{source,dest}):null,fee=quote?.fee??value(p),pay=quote?.wage??p.wage;
      if(fee>(options.maxFee||Infinity)||pay>(options.maxWage||Infinity)||buy&&options.affordable&&!quote.allowed)continue;
      const metrics={role:field==="role"&&roleStrength(p,options.role&&options.role!=="Alle"?options.role:primaryRole(p)),rating:p.rating,potential:p.potential,growth:p.potential-p.rating,age:p.age,fee,market:quote?.market??value(p),wage:pay,fitness:p.fitness,morale:p.morale,contract:p.until,goals:p.goals,apps:p.apps,name:p.name};
      list.push({p,t,quote,sortValue:metrics[field]??p.rating});
      }
    }
    return list.sort((a,b)=>{
      const d=typeof a.sortValue==="string"?a.sortValue.localeCompare(b.sortValue,"de"):a.sortValue-b.sortValue;
      return (asc?d:-d)||b.p.rating-a.p.rating||a.p.id.localeCompare(b.p.id);
    });
  }
  function trade(s,id,other,years=3){
    const mine=s.teams[s.clubId], rival=s.teams[other];
    if(!rival||mine===rival||![1,2,3,4].includes(years))throw Error("Ungültiges Angebot.");
    const selling=mine.squad.some(p=>p.id===id);
    const [from,to]=selling?[mine,rival]:[rival,mine];
    const p=from.squad.find(p=>p.id===id);
    if(!p||!canSell(from,p))throw Error("Der abgebende Verein benötigt den Spieler für seinen Kader.");
    if(regularSquad(to).length>=(s.limit||30))throw Error("Der aufnehmende Verein hat die Kadergrenze erreicht.");
    const quote=transferQuote(s,p,other,years);
    if(!quote.allowed)throw Error(quote.reason);
    const fee=quote.fee;if(s.plus?.offer?.id===id)s.plus.offer=null;
    from.budget+=fee;to.budget-=fee;
    from.squad.splice(from.squad.indexOf(p),1);to.squad.push(p);
    p.until=s.season+years-1+Number(s.round===s.schedule.length);p.wage=quote.wage;p.trainingFocus="team";p.retraining=null;
    ensureCoverage(s,rival,"4-4-2");refreshLineup(s,true);cleanScouting(s);
    const line=p.name+" · "+from.name+" → "+to.name+" · "+fee.toLocaleString("de-DE")+" €";
    s.history.unshift("S"+s.season+" / "+s.round+" · "+line);
    addNews(s,"Transfer abgeschlossen",line);
  }
  function renew(s,id){
    const p=s.teams[s.clubId].squad.find(p=>p.id===id);
    if(!p||p.emergency||p.until>s.season+1)throw Error("Verlängerung erst in den letzten zwei Vertragsjahren möglich.");
    p.until+=2;p.wage=renewalWage(s,p);
    addNews(s,"Vertrag verlängert",p.name+" bleibt bis Ende Saison "+p.until+".");
  }
  function comparePlayers(candidate,own,reportedAttrs=null,offerWage=null){
    if(!candidate||!own)throw Error("Bitte zwei Spieler auswählen.");
    const fields=[
      ["Position",primaryRole(candidate),primaryRole(own),"text","neutral"],
      ["Eignung Hauptposition",roleStrength(candidate,primaryRole(candidate)),roleStrength(own,primaryRole(own)),"number","higher"],
      ["Alter",candidate.age,own.age,"number","neutral"],
      ["Stärke",candidate.rating,own.rating,"number","higher"],
      ["Potenzial",candidate.potential,own.potential,"number","higher"],
      ["Fitness",candidate.fitness,own.fitness,"percent","higher"],
      ["Moral",candidate.morale,own.morale,"percent","higher"],
      ["Einsätze",candidate.apps,own.apps,"number","neutral"],
      ["Saisontore",candidate.goals,own.goals,"number","neutral"],
      ["Marktwert",value(candidate),value(own),"money","neutral"],
      ["Gehalt / Spieltag",offerWage??wage(candidate),own.wage??wage(own),"money","neutral"],
      ["Vertrag bis Saison",candidate.until,own.until,"number","neutral"]
    ];
    fields.push(["Verfügbarkeit",availability(candidate),availability(own),"text","neutral"]);
    const rightAttrs=attrsOf(own);
    const allKeys=[...new Set([...attributeKeys(candidate),...attributeKeys(own)])];
    for(const key of allKeys)fields.push([ATTRIBUTES[key],reportedAttrs?.[key]??null,rightAttrs[key],"number","higher"]);
    return fields.map(([label,left,right,format,preference])=>({label,left,right,format,preference,delta:typeof left==="number"&&typeof right==="number"?left-right:null}));
  }
  // 0.8.1: zusätzliche Systeme sind freiwillig und werden ohne Kosten migriert.
  const MENTORS={
    attack:{name:"Matthias Brandner",title:"Offensivphilosophie",desc:"Je Stufe +0,65 Angriffsstärke.",rep:0},
    defense:{name:"Helena Vogt",title:"Defensive Ordnung",desc:"Je Stufe +0,65 Verteidigungsstärke.",rep:0},
    development:{name:"Samir Keller",title:"Talententwicklung",desc:"Je Stufe +6 % relative Chance auf Attributzuwachs beim Training.",rep:15},
    fitness:{name:"Leonie Hartmann",title:"Belastungssteuerung",desc:"Je Stufe +1 Fitness nach jedem Pflichtspiel.",rep:25}
  };
  const STAFF={coach:{name:"Co-Trainer",desc:"Mehr Attributfortschritt und schnellere Umschulung",candidates:["David Heller","Mara Jansen","Robert Falk"]},scout:{name:"Scout",desc:"Je Stufe 12 % günstigere Berichte; ab Stufe 2 nach einer statt zwei Wochen",candidates:["Nora Winter","Tarek Wolf","Sven Reuter"]},doctor:{name:"Mannschaftsarzt",desc:"Je Stufe 10 % weniger Verletzungsrisiko im Training und Spiel",candidates:["Dr. Emil Weber","Dr. Fatima Koch","Dr. Sarah Brandt"]}};
  const staffWage=level=>[0,1800,3900,7500][level];
  function setup81(s){
    s.mentor??={active:null,sessions:{},lastAt:-1};s.clubs81??={};s.trophies??=[];
  }
  function mutable81(s){if(s.live||s.pendingCup)throw Error("Schließe zuerst den Spieltag ab.");}
  function mentorLevel(s,k){const n=s.mentor?.sessions[k]??0;return n>=12?3:n>=7?2:n>=3?1:0;}
  function chooseMentor(s,k){
    mutable81(s);if(k!==null&&(!Object.hasOwn(MENTORS,k)||s.manager.reputation<MENTORS[k].rep))throw Error("Dieser Mentor ist noch nicht verfügbar.");
    s.mentor.active=k;
  }
  function mentorReady(s){return !!s.mentor?.active&&!s.live&&!s.pendingCup&&!s.summer&&s.round<34&&s.mentor.lastAt!==careerClock(s)&&M.timeLeft(s.manager)>0&&(s.mentor.sessions[s.mentor.active]??0)<12;}
  function mentorSession(s){
    if(!mentorReady(s))throw Error("Kein Mentoring-Termin verfügbar. Du benötigst einen freien Zeitblock.");
    const k=s.mentor.active,old=mentorLevel(s,k);s.manager.weeklyUsed++;s.mentor.lastAt=careerClock(s);
    s.mentor.sessions[k]=(s.mentor.sessions[k]??0)+1;
    const level=mentorLevel(s,k);if(level>old)addNews(s,"Mentoring · Stufe "+level,MENTORS[k].title+" freigeschaltet: "+MENTORS[k].desc,{category:"vorstand",page:"career"});
    return level;
  }
  function staffData(s,id=s.clubId){return s.clubs81[id]??={staff:{coach:0,scout:0,doctor:0},academy:0,youth:[],serial:0,focus:"balanced",record:{w:0,d:0,l:0,gf:0,ga:0,last:null}};}
  function staffLevel(s,k){return s.clubs81?.[s.clubId]?.staff[k]??0;}
  const scoutDuration=s=>staffLevel(s,"scout")>=2?1:SCOUT_DAYS;
  const scoutCost=s=>Math.round(SCOUT_COST*(1-.12*staffLevel(s,"scout")));
  const injuryMultiplier=s=>1-.10*staffLevel(s,"doctor");
  function hireStaff(s,k,level){
    mutable81(s);if(!Object.hasOwn(STAFF,k)||![1,2,3].includes(level))throw Error("Ungültiges Personalangebot.");
    const d=staffData(s),t=s.teams[s.clubId],fee=staffWage(level)*5+staffWage(d.staff[k])*3;
    if(d.staff[k]===level||t.budget<fee)throw Error("Vertrag nicht verfügbar oder Budget zu niedrig.");
    d.staff[k]=level;book(s,"Personal · Vertragsprämie "+STAFF[k].name,-fee);return fee;
  }
  function fireStaff(s,k){
    mutable81(s);const d=staffData(s);if(!Object.hasOwn(STAFF,k)||!d.staff[k])throw Error("Kein Mitarbeiter angestellt.");
    const fee=staffWage(d.staff[k])*3;if(s.teams[s.clubId].budget<fee)throw Error("Budget reicht nicht für Abfindung.");
    book(s,"Personal · Abfindung "+STAFF[k].name,-fee);d.staff[k]=0;
  }
  const youthRoles=["TW","LV","IV","IV","RV","DM","ZM","LM","RM","MS","HS","OM","LA","RA","TW"];
  function recruitYouth(s,id,d){
    const t=s.teams[id],serial=d.serial++,role=youthRoles[serial%youthRoles.length],rating=clamp(t.strength-20+randomInt(-5,5)+d.academy*2,35,76);
    return {id:"Y"+id+"-"+serial,name:FIRST[(serial*7+id)%FIRST.length]+" "+LAST[(serial*11+id*3)%LAST.length],age:randomInt(15,17),rating,potential:clamp(rating+randomInt(8,21)+d.academy*2,rating,94),role};
  }
  function replenishYouth(s,id,d){while(d.youth.length<10+d.academy*2)d.youth.push(recruitYouth(s,id,d));}
  function academyUpgrade(s){
    mutable81(s);const d=staffData(s),t=s.teams[s.clubId],fee=[180000,420000,850000][d.academy];
    if(!fee||t.budget<fee)throw Error("Ausbau nicht verfügbar oder Budget zu niedrig.");
    book(s,"Nachwuchsakademie · Ausbau",-fee);d.academy++;replenishYouth(s,s.clubId,d);return d.academy;
  }
  function setYouthFocus(s,k){mutable81(s);if(!["balanced","ABW","MF","ST","TW"].includes(k))throw Error("Ungültiger Schwerpunkt.");staffData(s).focus=k;}
  function promoteYouth(s,id){
    mutable81(s);const d=staffData(s),t=s.teams[s.clubId],q=d.youth.find(p=>p.id===id);
    if(!q||q.age<16||regularSquad(t).length>=(s.limit||30)||t.budget<10000)throw Error("Spieler nicht verfügbar, Kader voll oder Budget zu niedrig.");
    const p=initPlayer({...q,pos:ROLE_DEFS[q.role].group,fitness:100,morale:80,goals:0,apps:0,until:s.season+2,affinity:{},retraining:null});
    p.wage=wage(p);book(s,"Nachwuchs · Profivertrag",-10000);t.squad.push(p);d.youth=d.youth.filter(x=>x!==q);
    addNews(s,"Jugendspieler befördert",p.name+" erhält einen Profivertrag.",{category:"kader",page:"squad",playerId:p.id});s.reviewed=false;return p;
  }
  function releaseYouth(s,id){mutable81(s);const d=staffData(s),n=d.youth.length;d.youth=d.youth.filter(p=>p.id!==id);if(d.youth.length===n)throw Error("Spieler nicht gefunden.");}
  function tickClub81(s){
    for(const [id,d] of Object.entries(s.clubs81??{})){
      const team=s.teams[id],cost=Object.values(d.staff).reduce((a,l)=>a+staffWage(l),0)+d.academy*4500;
      if(cost){if(Number(id)===s.clubId)book(s,"Personal & Nachwuchs",-cost);else team.budget-=cost;}
      if(!d.academy)continue;
      replenishYouth(s,Number(id),d);
      for(const q of d.youth)if(q.rating<q.potential&&Math.random()<.14+d.academy*.045+(d.focus===ROLE_DEFS[q.role].group?.13:0)+d.staff.coach*.025)q.rating++;
      const h=poisson(clamp(1.05+(avg(d.youth.map(p=>p.rating))-52)*.055,.3,2.7)),a=poisson(1.35);
      const r=d.record;r.gf+=h;r.ga+=a;r[h>a?"w":h<a?"l":"d"]++;r.last={hg:h,ag:a,round:s.round};
    }
  }
  function seasonClub81(s){
    for(const [id,d] of Object.entries(s.clubs81??{})){
      for(const q of d.youth)q.age++;d.youth=d.youth.filter(q=>q.age<=19);if(d.academy)replenishYouth(s,Number(id),d);
      d.record={w:0,d:0,l:0,gf:0,ga:0,last:null};
    }
  }
  function awardTrophy(s,kind,title,winner){
    const id=s.season+"-"+kind+"-"+s.clubId;
    if(s.trophies.some(t=>t.id===id))return;
    s.trophies.push({id,kind,title,winner,season:s.season,round:s.round,seen:false});
    M.notify(s,"verein","Titelgewinn",winner+" · "+title,{page:"career"});
  }
  const pendingTrophy=s=>s.trophies?.find(t=>!t.seen)??null;
  function dismissTrophy(s){const t=pendingTrophy(s);if(t)t.seen=true;return t;}
  function valid81(s,int){
    const m=s.mentor;
    if(m!==undefined&&(!m||m.active!==null&&!Object.hasOwn(MENTORS,m.active)||!m.sessions||typeof m.sessions!=="object"||Array.isArray(m.sessions)||!Object.entries(m.sessions).every(([k,n])=>Object.hasOwn(MENTORS,k)&&int(n,0,12))||!int(m.lastAt,-1,careerClock(s))))return false;
    const clubs=s.clubs81;
    if(clubs!==undefined&&(!clubs||typeof clubs!=="object"||Array.isArray(clubs)||!Object.entries(clubs).every(([id,d])=>s.teams[id]?.division&&d&&d.staff&&Object.keys(d.staff).length===3&&Object.keys(STAFF).every(k=>int(d.staff[k],0,3))&&int(d.academy,0,3)&&int(d.serial,0,1e7)&&["balanced","ABW","MF","ST","TW"].includes(d.focus)&&Array.isArray(d.youth)&&d.youth.length<=(d.academy?10+d.academy*2:0)&&new Set(d.youth.map(q=>q?.id)).size===d.youth.length&&d.youth.every(q=>q&&typeof q.id==="string"&&q.id.startsWith("Y"+id+"-")&&typeof q.name==="string"&&int(q.age,15,19)&&int(q.rating,1,99)&&int(q.potential,q.rating,99)&&Object.hasOwn(ROLE_DEFS,q.role)&&!s.teams.some(t=>t.squad.some(p=>p.id===q.id)))&&d.record&&["w","d","l","gf","ga"].every(k=>int(d.record[k],0,10000))&&(d.record.last===null||d.record.last&&int(d.record.last.round,1,s.round)&&int(d.record.last.hg,0,100)&&int(d.record.last.ag,0,100)))))return false;
    const tr=s.trophies;if(tr!==undefined&&(!Array.isArray(tr)||new Set(tr.map(t=>t?.id)).size!==tr.length||!tr.every(t=>t&&typeof t.id==="string"&&["league","promotion","national","continental","international"].includes(t.kind)&&typeof t.title==="string"&&typeof t.winner==="string"&&int(t.season,1,s.season)&&int(t.round,1,34)&&typeof t.seen==="boolean")))return false;
    return true;
  }
  // Datenpaket: stabile Vereins-/Spielerplätze bleiben erhalten, keine laufende Karriere wird verändert.
  function createDatabase(){
    const rng=(()=>{let n=2027;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);})();
    return {format:DOMESTIC===56?"DE27-56":"FM2027-DATEN-1",clubs:CLUBS.map((_,id)=>{const t=makeTeam(id,1,rng);return {name:t.name,short:t.short,color:t.color,players:t.squad.map(p=>({name:p.name,age:p.age,rating:p.rating,potential:p.potential,role:p.role}))};})};
  }
  function validDatabase(pack){
    const text=(x,max)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
    const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
    return ["DE27-56","FM2027-DATEN-56","FM2027-DATEN-1"].includes(pack?.format)&&Array.isArray(pack.clubs)&&pack.clubs.length===(pack.format==="FM2027-DATEN-1"?58:60)&&pack.clubs.every(t=>t&&text(t.name,60)&&text(t.short,5)&&typeof t.color==="string"&&/^#[0-9a-f]{6}$/i.test(t.color)&&Array.isArray(t.players)&&t.players.length>=16&&t.players.length<=44&&t.players.every(p=>p&&text(p.name,60)&&int(p.age,16,45)&&int(p.rating,25,95)&&int(p.potential,p.rating,99)&&Object.hasOwn(ROLE_DEFS,p.role))&&POSITIONS.every(pos=>t.players.filter(p=>ROLE_DEFS[p.role].group===pos).length>=({TW:1,ABW:5,MF:5,ST:3})[pos]));
  }
  function applyDatabase(s,pack){
    if(!validDatabase(pack)||s.teams.length!==pack.clubs.length||s.round!==0||s.season!==1||s.manager.elapsed!==0)throw Error("Ungültiges Datenpaket oder laufende Karriere.");
    s.limit=pack.clubs.some(t=>t.players.length>30)?44:30;
    for(let i=0;i<s.teams.length;i++){
      const t=s.teams[i],x=pack.clubs[i];Object.assign(t,{name:x.name.trim(),short:x.short.trim(),color:x.color});
      t.squad=x.players.map((q,j)=>({...t.squad[j%22],id:i+"-"+j,until:1+j%3}));t.squad.forEach((p,j)=>{const q=x.players[j];Object.assign(p,{name:q.name.trim(),age:q.age,rating:q.rating,potential:q.potential,role:q.role,pos:ROLE_DEFS[q.role].group,attributes:null,affinity:{},retraining:null});initPlayer(p,j);p.wage=wage(p);});
      t.strength=Math.round(avg(t.squad.map(p=>p.rating)));
    }
    const t=s.teams[s.clubId];s.lineup=autoLineup(t.squad,s.formation,s.difficulty);s.manager=M.create(s,t.strength,t.division);s.career=createCareer(s);
    s.news=[{title:"Willkommen beim "+t.name,body:"Deine Karriere mit eigenem Datenpaket beginnt."}];return s;
  }
  const PLAN={
    press:["Pressing","Abwarten","Mittelfeldpressing","Früh stören"],
    line:["Abwehrlinie","Tief","Mittel","Hoch"],
    width:["Spielbreite","Eng","Normal","Breit"],
    tempo:["Tempo","Ruhig","Normal","Hoch"],
    route:["Aufbau","Kurzpass","Variabel","Direktspiel"],
    risk:["Zweikämpfe","Vorsichtig","Normal","Robust"]
  };
  const TALKS={support:"Rückhalt geben",praise:"Leistung loben",challenge:"Mehr fordern"};
  const SPEECH={calm:"Druck nehmen",push:"Sieg fordern",trust:"Vertrauen zeigen"};
  function newCoach(){return {plan:Object.fromEntries(Object.keys(PLAN).map(k=>[k,1])),talks:[],speech:null,history:[]};}
  function validCoach(c){
    if(c?.saved!==undefined&&(!Array.isArray(c.saved)||c.saved.length!==3||!c.saved.every(x=>x===null||x&&typeof x.name==="string"&&x.name.length<=32&&TACTICS.includes(x.tactic)&&x.plan&&Object.keys(PLAN).every(k=>[0,1,2].includes(x.plan[k])))))return false;
    return c===undefined||!!(c&&c.plan&&Object.keys(PLAN).every(k=>[0,1,2].includes(c.plan[k]))&&Array.isArray(c.talks)&&c.talks.length<=3&&c.talks.every(x=>typeof x==="string")&&(c.speech===null||Object.hasOwn(SPEECH,c.speech))&&Array.isArray(c.history)&&c.history.length<=10&&c.history.every(x=>typeof x==="string"));
  }
  function changePlan(s,key,value){
    if(!Object.hasOwn(PLAN,key)||![0,1,2].includes(value))throw Error("Unbekannte Anweisung.");
    s.coach.plan[key]=value;
    if(s.live)s.live.log.unshift({min:s.live.min,text:PLAN[key][0]+" · "+PLAN[key][value+1]});
  }
  function tacticalEffect(s,opponent){
    const p=s.coach.plan,[press,line,width,tempo,route,risk]=Object.keys(PLAN).map(k=>p[k]-1);
    const xi=s.teams[s.clubId].squad.filter(q=>s.lineup.includes(q.id)&&!off85(s,q.id));
    const skill=(key,filter=()=>true)=>clamp((avg(xi.filter(filter).map(q=>q.attributes[key]))-68)/10,-1,1);
    const tired=clamp((78-avg(xi.map(q=>q.fitness)))/20,0,1);
    const flank=skill("crossing",q=>q.pos!=="TW"),pass=skill("pass",q=>q.pos==="MF"),speed=skill("speed",q=>q.pos==="ABW");
    const opp=opponent?.squad.filter(q=>q.pos==="ST"&&isAvailable(q))??[];
    const pace=opp.length?clamp((avg(opp.map(q=>q.attributes.speed))-68)/10,-1,1):0;
    let att=press*1.35+line*1.1+tempo*2+width*1.1+route*.85;
    let def=-press*.55-line*1.35-tempo*1.25-width*1.15-route*1.2+risk*1.25;
    if(press>0){att+=skill("stamina")-tired*3;def-=tired*2;if(line<0)def-=1.5;}
    if(line>0)def+=1.4*(speed-pace);
    if(width>0)att+=flank*1.6;
    if(width<0)att+=pass;
    if(tempo>0)att+=pass-tired*2;
    if(route<0)def+=pass*1.5;
    if(route>0)att+=skill("heading",q=>q.pos==="ST")*1.5;
    if(s.plus){att+=s.plus.skill[0]*.45;def+=s.plus.skill[0]*.35;for(const [id,xy] of Object.entries(s.plus.layout)){if(s.lineup.includes(id)){att+=(xy[0]-50)*.009;def-=(xy[0]-50)*.011;}}}
    return {att,def,cost:2*press+2*tempo+(line>0?1:0),cards:risk};
  }
  function coachLog(s,text){
    const h=s.coach.history;h.unshift("S"+s.season+" · "+(s.summer?"Sommer":"ST "+(s.round+1))+" · "+text);h.length=Math.min(10,h.length);return text;
  }
  function motivate(s,id,kind){
    const c=s.coach,p=s.teams[s.clubId].squad.find(q=>q.id===id&&!q.emergency);
    if(!p||s.live||s.pendingCup||s.round>=34||!Object.hasOwn(TALKS,kind)||c.talks.length>=3||c.talks.includes(id))throw Error("Kein Gespräch mehr verfügbar.");
    const before=p.morale;
    const boost=kind==="support"?(before<60||p.injury||p.suspension?9:before<80?4:1):kind==="praise"?(p.apps&&s.lineup.includes(id)?6:p.apps?3:-3):(before>=70&&p.fitness>=75&&!p.injury?5:-7);
    const {captain,leaders}=hierarchy(s),leader=captain===p||leaders.includes(p);
    p.morale=clamp(before+response85(p,kind,boost),25,100);
    const echo=leader?Math.sign(p.morale-before):0;
    if(echo)for(const peer of regularSquad(s.teams[s.clubId]))if(peer!==p&&(captain===p||peer.pos===p.pos))peer.morale=clamp(peer.morale+echo,25,100);c.talks.push(id);
    return coachLog(s,p.name+" · "+TALKS[kind]+" · Moral "+before+" → "+p.morale+(echo?" · "+(captain===p?"Team":"Positionsgruppe")+(echo>0?" +1":" −1"):""));
  }
  function teamTalk(s,kind){
    const l=s.live,c=s.coach;
    if(!Object.hasOwn(SPEECH,kind)||s.round>=34||(l?l.min!==45||l.halfTalk:c.speech||s.pendingCup||s.summer))throw Error("Ansprache derzeit nicht verfügbar.");
    const g=l?liveGame(s):nextGame(s),behind=l&&(l.hg-l.ag)*(g.home===s.clubId?1:-1)<0;
    let up=0,down=0;
    for(const q of regularSquad(s.teams[s.clubId])){
      if(l&&(!s.lineup.includes(q.id)||off85(s,q.id)))continue;
      const before=q.morale;
      const change=kind==="calm"?(before<65||behind?6:before>=85?-2:1):kind==="push"?(before>=70&&q.fitness>=70?5:-5):(s.lineup.includes(q.id)?3:1);
      q.morale=clamp(before+response85(q,kind,change),25,100);if(q.morale>before)up++;if(q.morale<before)down++;
    }
    const text=coachLog(s,SPEECH[kind]+" · Moral gestiegen bei "+up+", gesunken bei "+down);
    if(l){l.halfTalk=kind;l.log.unshift({min:45,text});}else c.speech=kind;
    return text;
  }
  function liveFormation(s,f,commit=false){
    const l=s.live;if(!l||!formationLimits(f))throw Error("Formation nicht verfügbar.");
    const squad=s.teams[s.clubId].squad.filter(p=>!l.out.includes(p.id));
    if(s.lineup.some(id=>off85(s,id)==="injury"))throw Error("Wechsle zuerst den verletzten Spieler aus.");
    const ids=fitLineup(squad,f,s.lineup),out=s.lineup.filter(id=>!ids.includes(id)),enter=ids.filter(id=>!s.lineup.includes(id));
    if(out.some(id=>sent85(s,id)))throw Error("Diese Formation würde einen Platzverweis aufheben. Wähle eine andere.");
    if(ids.length!==11||l.out.length+out.length>5)throw Error("Zu wenig passende Ersatzspieler oder Wechsel übrig.");
    const names=a=>a.map(id=>squad.find(p=>p.id===id).name).join(", ");
    const text=f+(out.length?" · Raus: "+names(out)+" · Rein: "+names(enter):" · ohne Wechsel");
    if(commit){if(s.plus)s.plus.layout={};l.out.push(...out);s.lineup=ids;s.formation=f;l.log.unshift({min:l.min,text});}
    return text;
  }
  const TYPES85=[
    ["Ehrgeizig","Reagiert gut auf Herausforderungen und Siegforderungen."],
    ["Sensibel","Braucht Rückhalt. Druck kann besonders stark verunsichern."],
    ["Teamorientiert","Reagiert auf Vertrauen und trägt Stimmung in die Gruppe."],
    ["Besonnen","Bleibt auch bei kritischen Gesprächen vergleichsweise ruhig."],
    ["Anerkennungsorientiert","Verdientes Lob wirkt besonders stark."]
  ];
  const personality=p=>TYPES85[hash("typ/"+p.id)%TYPES85.length];
  const influence=p=>Math.round(clamp((p.age-16)*2+p.apps*1.3+p.morale*.25+(personality(p)===TYPES85[2]?14:0)+10,1,100));
  function hierarchy(s){
    const t=s.teams[s.clubId],order=regularSquad(t).slice().sort((a,b)=>influence(b)-influence(a)||a.id.localeCompare(b.id));
    const eligible=order.filter(q=>s.lineup.includes(q.id)&&!off85(s,q.id));
    const captain=eligible.find(p=>p.id===officeData(s).roles.captain)??eligible[0];
    return {captain,leaders:order.filter(p=>p!==captain).slice(0,3),order};
  }
  function response85(p,k,n){
    const i=TYPES85.indexOf(personality(p));
    if(i===0&&["challenge","push"].includes(k))return n+2;
    if(i===1)return ["challenge","push"].includes(k)?n-6:["support","calm"].includes(k)?n+3:n;
    if(i===2&&k==="trust")return n+2;
    if(i===3&&n<0)return Math.ceil(n/2);
    return i===4&&k==="praise"&&n>0?n+4:n;
  }
  const STRATEGIES={
    counter:["Konter","Tief stehen und schnell in die Spitze spielen.",[0,0,1,2,2,1]],
    control:["Ballkontrolle","Kurze Pässe und ruhiger Aufbau durch die Mitte.",[1,1,0,0,0,1]],
    wings:["Flügelspiel","Breit aufbauen und die Außen früh einsetzen.",[1,1,2,2,1,1]],
    hunt:["Gegenpressing","Vorne anlaufen und die Abwehr nachrücken lassen.",[2,2,1,2,1,1]],
    protect:["Führung sichern","Tief und eng stehen, Zweikämpfe vorsichtig führen.",[0,0,0,0,0,0]]
  };
  function useStrategy(s,k){
    if(!Object.hasOwn(STRATEGIES,k))throw Error("Unbekannter Matchplan.");
    const [label,,values]=STRATEGIES[k];
    Object.keys(PLAN).forEach((key,i)=>s.coach.plan[key]=values[i]);
    if(s.live)s.live.log.unshift({min:s.live.min,text:"Matchplan · "+label});
  }
  function referee(s,g){
    const i=hash([s.season,s.round,g.home,g.away].join("/"))%3;
    return {name:["Kim Scherer","Jan Tiedemann","Ria Seidel"][i],style:["Großzügig","Ausgewogen","Streng"][i],factor:[.76,1,1.3][i]};
  }
  function analysis85(s){
    const g=s.live?liveGame(s):s.pendingCup?pendingCupGame(s):nextGame(s);if(!g)return null;
    const plans=matchPlan(s,g),rival=plans.find(p=>p.team.id!==s.clubId),own=plans.find(p=>p.team.id===s.clubId);
    const xi=rival.team.squad.filter(q=>rival.ids.includes(q.id)&&!off85(s,q.id));
    const stat=(group,key)=>Math.round(avg(xi.filter(p=>p.pos===group).map(p=>p.attributes[key])));
    const speed=stat("ST","speed"),passing=stat("MF","pass"),air=stat("ABW","heading"),defSpeed=stat("ABW","speed");
    const back=avg(own.team.squad.filter(p=>own.ids.includes(p.id)&&p.pos==="ABW").map(p=>p.attributes.speed));
    const advice=speed>back+2?["counter","Der Sturm ist schneller als deine Abwehr. Lass weniger Raum hinter der letzten Linie."]:
      air<passing-3?["wings","Die Innenverteidigung ist in der Luft vergleichsweise schwach. Nutze die Außenbahnen."]:
      defSpeed<speed-3?["counter","Die gegnerische Abwehr ist langsamer als ihr Sturm. Suche schnelle Vorstöße."]:
      passing<65?["hunt","Das Passspiel im Mittelfeld ist anfällig. Frühes Anlaufen kann sich lohnen, kostet aber Kraft."]:
      ["control","Der Gegner ist im Mittelfeld passsicher. Halte den Ball mit kurzen Pässen in den eigenen Reihen."];
    const form=s.schedule.slice(Math.max(0,s.round-5),s.round).map(r=>r.find(x=>[x.home,x.away].includes(rival.team.id))).filter(Boolean).map(x=>{const diff=(x.hg-x.ag)*(x.home===rival.team.id?1:-1);return diff>0?"S":diff<0?"N":"U"});
    return {name:rival.team.name,form,speed,passing,air,defSpeed,advice,tactic:rival.tactic,ref:referee(s,g),danger:xi.filter(p=>p.pos!=="TW").sort((a,b)=>b.attributes.shot-a.attributes.shot)[0]?.name};
  }
  function off85(s,id){return s.live?.incidents?.find(x=>x.playerId===id&&x.type!=="yellow")?.type??null;}
  const sent85=(s,id)=>["red","second-yellow"].includes(off85(s,id));
  function liveIncidents(s,plans){
    const l=s.live,ref=referee(s,liveGame(s));l.incidents??=[];l.interrupt=false;
    for(const {team:t,ids,tactic} of plans){
      const own=t.id===s.clubId,aggression=own?s.coach.plan.risk-1:0;
      const active=t.squad.filter(p=>ids.includes(p.id)&&!off85(s,p.id));
      for(const p of active){
        if(active.length-l.incidents.filter(x=>x.teamId===t.id&&x.min===l.min&&x.type!=="yellow").length<=7)break;
        const warned=l.incidents.some(x=>x.playerId===p.id&&x.type==="yellow");
        const r=Math.random(),injury=(.014+(100-p.fitness)*.00072+Math.max(0,70-p.attributes.stamina)*.00016)*(own?injuryMultiplier(s):1)/18;
        const card=(p.pos==="TW"?.024:p.pos==="ABW"?.17:p.pos==="MF"?.13:.09)*ref.factor*(1+aggression*.48)*(tactic==="Defensiv"?1.1:1)/18;
        if(r>=injury+card)continue;
        const type=r<injury?"injury":r<injury+card*.035?"red":warned?"second-yellow":"yellow";
        const damage=type==="injury"?injure({...p}):null;
        const detail=damage?damage.type+" · "+damage.remaining+" Pflichtspiel(e) Ausfall":type==="red"?"Rot · 2 Spiele Sperre":type==="second-yellow"?"Gelb-Rot · 1 Spiel Sperre":p.yellowProgress===4?"5. Gelbe Karte · 1 Spiel Sperre":"Gelbe Karte";
        l.incidents.push({type,teamId:t.id,playerId:p.id,name:p.name,min:l.min,detail,damage});
        l.log.unshift({min:l.min,text:t.name+" · "+p.name+" · "+detail});
        if(type!=="yellow"&&l.min<90)l.interrupt=true;
        if(!own&&damage&&l.min<90&&(l.cpuOut??[]).length<5){
          const sub=t.squad.find(q=>q.pos===p.pos&&isAvailable(q)&&!ids.includes(q.id)&&!off85(s,q.id));
          if(sub){l.cpuOut??=[];l.cpuOut.push(p.id);l.cpuXI=ids;ids[ids.indexOf(p.id)]=sub.id;l.log.unshift({min:l.min,text:t.name+" wechselt "+sub.name+" ein."});}
        }
      }
    }
  }
  function commit85(t,l){
    const events=(l.incidents??[]).filter(e=>e.teamId===t.id);
    for(const e of events){
      const p=t.squad.find(p=>p.id===e.playerId);
      if(e.type==="injury"){p.injury={...e.damage};p.fitness=clamp(p.fitness-12,35,100);}
      else if(e.type==="second-yellow"){recordCard(p,"yellow");p.redCards++;p.suspension=Math.max(1,p.suspension);}
      else recordCard(p,e.type);
    }
    return events;
  }
  function validLive85(s,g,l){
    const a=l.incidents??[],cpu=s.teams[g.home===s.clubId?g.away:g.home];
    if(!cpu||!Array.isArray(a)||a.length>80||!Array.isArray(l.cpuOut??[])||(l.cpuOut??[]).length>5)return false;
    if(l.cpuXI!==undefined&&(!Array.isArray(l.cpuXI)||l.cpuXI.length!==11||new Set(l.cpuXI).size!==11||!l.cpuXI.every(id=>cpu.squad.some(p=>p.id===id))))return false;
    if(!(l.cpuOut??[]).every(id=>cpu.squad.some(p=>p.id===id)&&!l.cpuXI?.includes(id)))return false;
    const blocked=new Set(),yellow=new Set();
    for(const e of a){
      if(!e||![g.home,g.away].includes(e.teamId)||!s.teams[e.teamId].squad.some(q=>q.id===e.playerId)||!Number.isInteger(e.min)||e.min<1||e.min>l.min||typeof e.name!=="string"||typeof e.detail!=="string"||!["injury","yellow","second-yellow","red"].includes(e.type)||blocked.has(e.playerId))return false;
      if(e.type==="injury"&&(!e.damage||typeof e.damage.type!=="string"||!Number.isInteger(e.damage.remaining)||e.damage.remaining<1||e.damage.remaining>6))return false;
      if(e.type==="second-yellow"&&!yellow.has(e.playerId))return false;
      if(e.type==="yellow"){if(yellow.has(e.playerId))return false;yellow.add(e.playerId);}else blocked.add(e.playerId);
    }
    return true;
  }
  function chatLine(s,p,text,mine=false,read=true){
    const x=plus(s);x.chats??=[];
    x.chats.push({club:s.clubId,id:p.id,season:s.season,round:s.round,text,mine,read});
    x.chats=x.chats.slice(-240);
  }
  function plus(s){
    return s.plus??={xp:0,skill:[0,0,0],layout:{},rules:[true,false],goals:[],feed:[],bookmarks:[],responses:[],form:[],records:[],hold:[0,0,0],challenge:0,likes:[],promises:[],widgets:[true,true,true],history:[],prices:[25000,120000,1000000],alarms:[],notes:[],coach:{},journal:[],family:[],filters:[]};
  }
  function validFilm(f){
    if(f==null)return true;
    const point=p=>Array.isArray(p)&&[p[0],p[1]].every(n=>Number.isFinite(n)&&n>=0&&n<=100);
    const clip=c=>c&&[0,1].includes(c.k)&&Array.isArray(c.lines)&&c.lines.length===2&&c.lines.every(row=>Array.isArray(row)&&row.length<=11&&row.every(point))&&Array.isArray(c.path)&&c.path.length>=2&&c.path.length<=8&&c.path.every(point);
    return Array.isArray(f.stat)&&f.stat.length===2&&f.stat.every(a=>a&&["ok","passes","ball","shots","xg"].every(k=>Number.isFinite(a[k])))&&Array.isArray(f.names)&&clip(f.last)&&Array.isArray(f.clips)&&f.clips.length<=90&&f.clips.every(clip);
  }
  function validPlus(x){
    const c=x.options11;
    if(c!==undefined&&(!c||!["relax","classic","full","legacy"].includes(c.style)||typeof c.tips!=="boolean"||
      ![c.cards,c.tiles,c.hidden,c.duties,c.log,c.done??[]].every(a=>Array.isArray(a)&&a.length<=50&&a.every(v=>Number.isInteger(v)||typeof v==="string"&&v.length<5000))||
      c.key!==undefined&&(typeof c.key!=="string"||!Array.isArray(c.done))||!c.duties.every(k=>Object.hasOwn(duties11,k))))return false;
    if(x.chats!==undefined&&(!Array.isArray(x.chats)||x.chats.length>240||!x.chats.every(m=>m&&typeof m.id==="string"&&typeof m.text==="string"&&m.text.length<=500&&typeof m.mine==="boolean"&&typeof m.read==="boolean"&&[m.club,m.season,m.round].every(Number.isInteger))))return false;
    if(!validFilm(x.replay)||!x.coach||!Object.values(x.coach).every(c=>c&&TACTICS.includes(c.tactic))||![0,1,2,3].includes(x.challenge))return false;
    if(x.offer&&(!Number.isSafeInteger(x.offer.price)||x.offer.price<0||![1,2,3,4].includes(x.offer.term)))return false;
    if(!["feed","form","promises","records","history","filters"].every(k=>Array.isArray(x[k])&&x[k].every(a=>a&&typeof a==="object")))return false;
    if(!x.filters.every(f=>f.opts&&typeof f.marketSearch==="string"&&typeof f.opts.sort==="string"&&[1,2,3,4].includes(f.term)))return false;
    
    return Number.isSafeInteger(x.xp)&&x.xp>=0&&x.skill?.length===3&&x.skill.every(v=>Number.isInteger(v)&&v>=0&&v<=5)&&x.layout&&Object.values(x.layout).every(a=>a.length===2&&a.every(v=>Number.isFinite(v)&&v>=0&&v<=100))&&["rules","feed","bookmarks","responses","form","records","hold","likes","promises","widgets","history","prices","alarms","notes","journal","family","filters"].every(k=>Array.isArray(x[k]))&&x.prices.length===3&&x.hold.length===3&&x.hold.every(n=>Number.isInteger(n)&&n>=0)&&x.prices.every(n=>Number.isSafeInteger(n)&&n>0);
  }
  function pushStory(s,author,text){
    const x=plus(s);
    x.feed.unshift({author,text,at:careerClock(s),id:++x.serial|| (x.serial=1)});x.feed.length=Math.min(40,x.feed.length);
  }
  function week(s){
    const x=plus(s),t=s.teams[s.clubId],g=s.lastResult,now=careerClock(s),home=g.home===t.id,
      gf=home?g.hg:g.ag,ga=home?g.ag:g.hg,pts=gf>ga?3:gf===ga?1:0;
    if(x.fanBet){const o=officeData(s);o.fans=clamp(o.fans+(pts===3?5:-5),0,100);x.fanBet=false;}
    x.xp+=8+pts*4;x.form.push({gf,ga,pts,id:t.id,at:now});x.form=x.form.slice(-34);
    x.history.push({cash:s.manager.cash,budget:t.budget,at:now,id:t.id});x.history=x.history.slice(-34);
    for(const p of t.squad){p.trend=[...(p.trend||[]),[p.rating,p.fitness,p.morale,p.apps]].slice(-12);if(x.skill[1]&&Math.random()<x.skill[1]*.15)p.morale=Math.min(100,p.morale+1);}
    const rival=s.teams[home?g.away:g.home];
    pushStory(s,"Flutlicht Sport",t.name+" "+gf+" : "+ga+" "+rival.name+" · "+(pts===3?"Drei Punkte für "+s.manager.name:pts?"Punkteteilung":"Rückschlag im Kampf um das Saisonziel"));
    pushStory(s,"Kurvenfunk",ga>=3?"Drei oder mehr Gegentore. Wer sichert unsere Abwehr?":gf===0?"Kein Treffer. Wir brauchen neue Ideen im Angriff!":pts===3?"So wollen wir euch sehen!":"Die nächste Partie zählt.");
    for(const a of x.promises){
      const p=t.squad.find(p=>p.id===a.id);if(!p)continue;
      const ok=p.apps>a.apps;p.morale=clamp(p.morale+(ok?8:-12),0,100);
      const response=ok?"Danke für meinen Einsatz.":"Du hattest mir Spielzeit versprochen.";
      pushStory(s,p.name,response);chatLine(s,p,response,false,false);
      p.trust=clamp((p.trust??50)+(ok?10:-20),0,100);
      if(ok)x.xp+=10;
      M.notify(s,"kader",p.name+" · "+(ok?"Zusage gehalten":"Enttäuschung"),"Vertrauen "+p.trust+" % · Moral "+p.morale,{page:"squad",playerId:p.id});
    }
    x.promises=[];x.offer=null;
    for(const filter of x.filters){
      if(!filter.alert||s.round===34)continue;
      const best=marketPlayers(s,{...filter.opts,buy:true,position:filter.position,division:filter.marketDivision,search:filter.marketSearch,years:filter.term,affordable:filter.affordable})[0];
      if(best&&best.p.id!==filter.last)M.notify(s,"scouting","Suchauftrag · "+filter.label,best.p.name+" bei "+best.t.name+" steht an erster Stelle. Stärke "+best.p.rating+" · Potenzial "+best.p.potential,{page:"market",playerId:best.p.id});
      filter.last=best?.p.id;
    }
    const star=t.squad.filter(p=>p.apps>0).sort((a,b)=>b.goals-a.goals)[0];
    if(star&&s.round%5===0)pushStory(s,"Sportredaktion",star.name+" steht bei "+star.goals+" Toren in "+star.apps+" Einsätzen. "+t.name+" belegt Platz "+(standings(s).findIndex(a=>a.id===t.id)+1)+".");
    x.likes=x.likes.filter(id=>x.feed.some(n=>n.id===id));
    if(s.round%3===0){
      const pool=shuffle(s.teams.filter(a=>a.id!==s.clubId).map(a=>a.id));
      for(const id of pool.slice(0,8)){
        const buyer=s.teams[id];if(regularSquad(buyer).length>=(s.limit||30))continue;
        const pos=POSITIONS.slice().sort((a,b)=>avg(buyer.squad.filter(p=>p.pos===a).map(p=>p.rating))-avg(buyer.squad.filter(p=>p.pos===b).map(p=>p.rating)))[0];
        const src=pool.filter(n=>n!==id).flatMap(n=>s.teams[n].squad.filter(p=>p.pos===pos&&!p.emergency&&p.rating>=buyer.strength-5&&value(p)<=buyer.budget*.65&&canSell(s.teams[n],p)).map(p=>[p,s.teams[n]])).sort(([a],[b])=>b.rating-a.rating)[0];
        if(!src)continue;
        const [p,seller]=src,fee=value(p);seller.squad.splice(seller.squad.indexOf(p),1);buyer.squad.push(p);seller.budget+=fee;buyer.budget-=fee;p.until=s.season+2;ensureCoverage(s,seller,'4-4-2');ensureCoverage(s,buyer,'4-4-2');cleanScouting(s);
        pushStory(s,"Transferfunk",p.name+" wechselt von "+seller.name+" zu "+buyer.name+" für "+fee.toLocaleString("de-DE")+" €.");
        break;
      }
    }
    if(s.round%8===0){
      const bottom=standings(s,1+now%3).reverse().find(a=>a.id!==t.id);
      const coach=FIRST[randomInt(0,FIRST.length-1)]+" "+LAST[randomInt(0,LAST.length-1)];
      x.coach[bottom.id]={name:coach,tactic:Math.random()<.5?"Offensiv":"Defensiv"};
      pushStory(s,"Trainerwechsel",bottom.name+" setzt nach Platz "+standings(s,bottom.division).findIndex(a=>a.id===bottom.id).valueOf().toString().replace(/^\d+$/,n=>Number(n)+1)+" auf "+coach+".");
    }
    x.prices=x.prices.map((v,i)=>Math.max(5000,Math.round(v*(1+randomInt(-5,6)/100))));
    x.hold.forEach((v,i)=>{if(v&&s.round%4===0)M.entry(s,"Beteiligung · Ertrag",Math.round(v*x.prices[i]*.008));});
    for(const c of s.manager.children)if(M.childAge(s.manager,c)>=15&&!x.family.includes(c.joinedAt)){
      const d=staffData(s);if(!d.academy)continue;const q=recruitYouth(s,t.id,d);q.name=c.name+" "+s.manager.name.split(" ").at(-1);d.youth.unshift(q);d.youth=d.youth.slice(0,10+d.academy*2);x.family.push(c.joinedAt);pushStory(s,"Akademie",q.name+" steigt in den Nachwuchs ein.");
    }
    if(s.round===34){
      const rank=standings(s).findIndex(a=>a.id===t.id)+1,best=[...t.squad].sort((a,b)=>b.goals-a.goals)[0];
      const win=[rank<=5,t.gf>=55,t.ga<=35,t.budget>=3000000][x.challenge];
      if(win)x.xp+=100;
      x.records.unshift({season:s.season,club:t.name,rank,pts:3*t.w+t.d,gf:t.gf,ga:t.ga,best:best.name,goals:best.goals,win,challenge:x.challenge,wealth:M.wealth(s.manager),tactic:s.formation});
      x.records=x.records.slice(0,60);x.wrap=true;
    }
  }
  function invest(s,i,sign){
    const x=plus(s),price=x.prices[i];
    if(!price||![1,-1].includes(sign)||sign===1&&s.manager.cash<price||sign===-1&&!x.hold[i])throw Error("Kontostand oder Bestand reicht nicht aus.");
    M.entry(s,sign===1?"Anteil gekauft":"Anteil verkauft",-price*sign);x.hold[i]+=sign;
  }
  function proposal(s,id,other,term,percent){
    const x=plus(s),p=s.teams[other]?.squad.find(p=>p.id===id);
    if(!p||![85,95,100].includes(percent))throw Error("Angebot ungültig");
    const old=x.offer;if(old?.id===id&&old.at===careerClock(s)&&old.status!=="counter")throw Error("Verhandlung bereits beendet.");
    const q=transferQuote(s,p,other,term);if(!q.allowed)throw Error(q.reason);
    const price=Math.round(q.fee*percent/100),limit=88+hash(id+"-"+s.round)%12-x.skill[2]*2;
    const status=percent>=limit?"deal":old?.id===id?"out":"counter";
    x.offer={at:careerClock(s),term,id,other,price,status,name:p.name,percent};
  }
  function rulesPlus(s,g){
    const l=s.live,us=g.home===s.clubId,delta=(l.hg-l.ag)*(us?1:-1);
    if(l.min>=75&&delta>0&&s.plus.rules[0]&&!l.closed){useStrategy(s,"protect");l.closed=true;}
    if(l.min>=60&&delta<0&&s.plus.rules[1]&&!l.chasing){useStrategy(s,"hunt");l.chasing=true;}
  }
  function field(s,p){
    const rows=assignedSlots(p.team.squad,p.ids,p.formation).reverse();
    return rows.flatMap((row,r)=>row.slots.flatMap(({player:q},j)=>{
      if(!q||off85(s,q.id))return [];
      const own=p.team.id===s.clubId,plan=s.coach.plan;
      let [x,y]=(own&&s.plus?.layout[q.id])||[r===0?6:15+58*r/(rows.length-1),100*(j+1)/(row.count+1)];
      if(own&&r){x+=(plan.line-1)*6+(plan.press-1)*4;y=50+(y-50)*(1+.18*(plan.width-1));}
      return [{id:q.id,name:q.name,x:clamp(x,4,91),y:clamp(y,5,95),skill:q.attributes.pass}];
    }));
  }
  function sequence(s,plans,rates,ids){
    const l=s.live,f=l.film??={stat:[0,1].map(()=>({passes:0,ok:0,shots:0,xg:0,ball:0})),names:plans.map(p=>p.team.short),clips:[]};
    const lines=plans.map(p=>field(s,p)),positions=lines.map(row=>row.map(a=>[a.x,a.y]));
    for(let i=0;i<5;i++){
      l.min++;
      const k=Math.random()<.5+(rates[0]-rates[1])*.035?0:1,side=lines[k],stat=f.stat[k],own=plans[k].team.id===s.clubId;
      stat.ball++;l.side=k;
      let carrier=side[0],path=[],complete=true;
      const flank=own&&s.coach.plan.width===2;
      for(let j=0;j<4;j++){
        const targets=side.filter(a=>a.id!==carrier.id);
        const aim=(j+1)*20,wing=flank?(i%2?10:90):50;
        const distance=a=>Math.abs(a.x-aim)+Math.abs(a.y-wing)*.36+Math.random()*12;
        let next=carrier,best=Infinity;
        for(const target of targets){const cost=distance(target);if(cost<best){best=cost;next=target}}
        path.push([carrier.x,carrier.y,carrier.name]);stat.passes++;
        const blocked=lines[1-k].some(a=>Math.hypot(100-a.x-next.x,a.y-next.y)<10);
        if(Math.random()>(.85+carrier.skill*.0016-(blocked?.09:0))){complete=false;break}
        stat.ok++;carrier=next;
      }
      path.push([carrier.x,carrier.y,carrier.name]);
      let goal=false,shot=complete&&Math.random()<.42;
      if(shot){
        const penaltyShare=.014;
        const setPiece=Math.random()<penaltyShare?"pen":Math.random()<.1?"free":null;
        if(setPiece&&own){
          const taker=side.find(a=>a.id===officeData(s).roles[setPiece]);
          if(taker){carrier=taker;path.push([setPiece==="pen"?88:75,50,taker.name]);}
        }
        // Match rates already include penalties. Budget their xG once across ~11 shots per team.
        const openPlay=(rates[k]/10.9-penaltyShare*.75)/(1-penaltyShare);
        const xg=setPiece==="pen"?.75:clamp(openPlay*(.6+carrier.x/180),.012,.48);stat.xg+=xg;stat.shots++;
        goal=Math.random()<xg;path.push([98,goal?50:randomInt(24,74),goal?"Tor":"Abschluss"]);
        if(goal){
          l[k?"ag":"hg"]++;
          l.goals.push({min:l.min,id:carrier.id,name:carrier.name,team:plans[k].team.id});
          l.log.unshift({min:l.min,text:"Tor · "+carrier.name+" · "+l.hg+" : "+l.ag});
        }else l.log.unshift({min:l.min,text:carrier.name+" · Abschluss ohne Tor"});
      }
      const clip={min:l.min,k,path,goal,shot,lines:positions};
      if(i===0||shot||!f.last.shot)f.last=clip;if(shot)f.clips.push(clip);
    }
  }

  // RC10 · Aufgaben werden nur auf ausdrücklichen Aufruf und einmal pro Ligawoche ausgeführt.
  const duties11={
    individual:"Einzelpläne nach Fitness",training:"Teamtraining",lineup:"Startelf aufstellen",
    morale:"Mannschaft motivieren",press:"Presse übernehmen",tactics:"Matchplan nach Gegneranalyse",
    finance:"Ticketpreis an Fanlaune anpassen",youth:"Nachwuchs beobachten",
    scout:"Scouting beauftragen",contracts:"Stammverträge verlängern",transfer:"Transferziele vorschlagen"
  };
  function settings11(style="classic"){
    const presets={relax:["training","lineup","individual","morale","press","finance","youth","tactics","transfer"],classic:["individual"],full:[],legacy:[]};
    return {style,duties:presets[style].slice(),cards:[],tiles:["table","budget","trust"],tips:true,hidden:[],log:[]};
  }
  function delegate11(s){
    if(s.live||s.summer||s.pendingCup||s.round>=34)throw Error("Nur vor dem Ligaspiel möglich.");
    const x=plus(s),cfg=x.options11??=settings11("legacy"),key=[s.clubId,s.season,s.round].join("/");
    if(cfg.key!==key){cfg.key=key;cfg.done=[];cfg.log=[];cfg.target=""}
    const t=s.teams[s.clubId],office=officeData(s),ps=regularSquad(t),level=staffLevel(s,"coach");
    const run=(id,fn)=>{
      if(!cfg.duties.includes(id)||cfg.done.includes(id))return;
      try{const msg=fn();cfg.done.push(id);if(msg)cfg.log.push(msg)}
      catch(err){cfg.log.push(duties11[id]+" · "+err.message)}
    };
    run("individual",()=>{
      if(s.trained)return;
      for(const p of ps)setPlayerTraining(s,p.id,p.fitness<78?"regeneration":p.pos==="TW"?"torwart":p.pos==="ST"?"abschluss":p.pos==="ABW"?"zweikampf":"passspiel");
      return "Einzelpläne für "+ps.length+" Spieler gesetzt.";
    });
    run("training",()=>{
      if(s.trained)return;
      const tired=avg(ps.filter(p=>s.lineup.includes(p.id)).map(p=>p.fitness))<79+level;
      const focus=tired?"regeneration":"balanced";
      setTrainingPlan(s,focus,tired?"light":"normal");
      const prev=s.lineup.slice();train(s);
      return "Training · "+TRAINING_FOCI[focus]+". "+changes11(s,prev);
    });
    run("lineup",()=>{
      if(preparation(s).checked)return;
      const prev=s.lineup.slice();ensureCoverage(s,t,s.formation,true);
      s.lineup=fitLineup(t.squad,s.formation,[],.12+.09*level);
      confirmLineup(s);
      return "Startelf bestätigt. "+changes11(s,prev);
    });
    run("morale",()=>!s.coach.speech&&teamTalk(s,avg(ps.map(p=>p.morale))<68?"calm":"trust"));
    run("press",()=>{if(!office.press){clubAction(s,"press",office.fans<55?"fans":"calm");return "Pressegespräch geführt."}});
    run("finance",()=>{const price=[0,39,30,22][t.division]-(office.fans<55?6:2);clubAction(s,"price",price);return "Tickets · "+price+" €"});
    run("tactics",()=>{const a=analysis85(s);if(a){useStrategy(s,a.advice[0]);return "Matchplan · "+STRATEGIES[a.advice[0]][0]}});
    run("youth",()=>{
      const q=staffData(s).youth.filter(p=>p.age>=16).sort((a,b)=>b.rating-a.rating)[0];
      return q?"Nachwuchs · "+q.name+" für den Profikader prüfen.":"Keine neuen Kandidaten ab 16 Jahren.";
    });
    run("contracts",()=>{
      const q=ps.filter(p=>s.lineup.includes(p.id)&&p.until===s.season&&p.age<33&&renewalWage(s,p)<=1.15*p.wage).sort((a,b)=>b.rating-a.rating)[0];
      if(!q||t.budget<=0)return "Keine passende Verlängerung.";
      renew(s,q.id);return q.name+" verlängert bis Saison "+q.until+" · "+q.wage+" €/Spieltag.";
    });
    let targets;
    const search=()=>targets??=marketPlayers(s,{sort:"potential-desc",affordable:true,maxAge:24,fitOnly:true});
    run("scout",()=>{
      const q=search().find(({p})=>!scoutJob(s,p.id)&&!scoutReport(s,p.id));
      if(!q||t.budget<10*scoutCost(s)||s.scouting.jobs.length>=SCOUT_SLOTS)return "Kein freier oder finanzierbarer Scoutingauftrag.";
      startScout(s,q.p.id);return "Scouting · "+q.p.name+" für "+scoutCost(s)+" €.";
    });
    run("transfer",()=>{
      const q=search()[0];cfg.target=q?.p.id||"";
      return q?"Transferempfehlung · "+q.p.name+" · Potenzial "+q.p.potential:"Kein bezahlbares Talent gefunden.";
    });
    cfg.log=cfg.log.slice(-14);return cfg.log;
  }
  function changes11(s,prev){
    const t=s.teams[s.clubId],names=ids=>ids.map(id=>t.squad.find(p=>p.id===id)?.name).filter(Boolean).join(", ");
    const off=names(prev.filter(id=>!s.lineup.includes(id))),on=names(s.lineup.filter(id=>!prev.includes(id)));
    return off||on?"Raus · "+(off||"–")+" / Rein · "+(on||"–")+".":"";
  }


  const engine={duties11,settings11,delegate11,changes11,chatLine,configure,plus,proposal,invest,field,personality,influence,hierarchy,STRATEGIES,useStrategy,referee,analysis85,off85,sent85,PLAN,TALKS,SPEECH,changePlan,tacticalEffect,motivate,teamTalk,liveFormation,MENTORS,mentorLevel,chooseMentor,mentorSession,mentorReady,STAFF,staffLevel,staffData,hireStaff,fireStaff,scoutDuration,scoutCost,academyUpgrade,promoteYouth,releaseYouth,setYouthFocus,pendingTrophy,dismissTrophy,createDatabase,validDatabase,applyDatabase,stageCup,pendingCupGame,liveGame,cupLabel,INBOX_CATEGORIES,unreadCount,readMessage,readAllMessages,checkInboxWarnings,ROLE_DEFS,ROLE_CODES,primaryRole,positionFamiliarity,roleStrength,roleOptions,startRetraining,cancelRetraining,changePrimaryRole,assignedSlots,DIFFICULTIES,setDifficulty,difficultyOf,clubCosts,transferQuote,renewalWage,marketPlayers,matchPlan,matchRates,SUMMER_WEEKS,summerPlan,advanceSummer,Manager:M,officeData,partners,roles,instructions,clubAction,attendance,kickOff,sub,liveStep,confirmLineup,preparation,matchOdds,forecast,careerClock,jobMax,jobRequirement,boardGoal,eligibleJobs,boardStatus,talkBoard,applyJob,declineJob,acceptJob,NATIONS,NATIONAL_REP,countryOf,nationalCandidates,nationalReady,appointNational,resignNational,setNationalFormation,selectNationalPlayer,nationalRefresh,LEAGUES,get DOMESTIC(){return DOMESTIC},CUP_RULES,initialDivision,leagueName,divisionGames,cupMatches,ownCupMatches,seasonSummary,ATTRIBUTES,FIELD_ATTRS,GK_ATTRS,attributeKeys,attrsOf,weightedRating,talent,isAvailable,availability,regularSquad,findPlayer,ensureCoverage,refreshLineup,injure,recordCard,SCOUT_COST,SCOUT_DAYS,SCOUT_SLOTS,scoutReport,scoutJob,startScout,cancelScout,toggleWatch,TRAINING_FOCI,INTENSITIES,CAMPS,setTrainingPlan,setPlayerTraining,runCamp,formationParts,formationLimits,formationRows,fitLineup,setFormation,lineupStats,comparePlayers,upgrade,value,wage,payroll,trade,renew,canSell,CLUBS,FORMATIONS,POSITIONS,TACTICS,newGame,schedule,standings,autoLineup,selectPlayer,validateLineup,train,playRound,nextSeason,nextGame,isSave};
  if(typeof module!=="undefined"&&module.exports)module.exports=engine;else root.Engine=engine;
})(typeof globalThis!=="undefined"?globalThis:this);
