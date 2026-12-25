/* Privatleben – ausschließlich eine fiktive Ökonomie im Spiel. */
(function(root){
  "use strict";
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const STEP=34, MAX_SALARY=7000000, TIME=2, START_CASH=25000, TAX=.42;
  const TIERS=[
    {name:"Einstieg",threshold:0},{name:"Komfort",threshold:100000},
    {name:"Wohlstand",threshold:500000},{name:"Luxus",threshold:2000000},
    {name:"Elite",threshold:10000000},{name:"Unternehmer",threshold:100000000},
    {name:"Sportimperium",threshold:1000000000}
  ];
  // Preise, Kosten und Projektüberschüsse sind frei erfundene Spielwerte.
  const CATALOG=[
    {id:"compact",name:"Gebrauchter Kleinwagen",category:"Auto",tier:0,price:15000,upkeep:2400,retention:.7,desc:"Ein zuverlässiger Alltagsbegleiter."},
    {id:"flat",name:"Eigentumswohnung",category:"Wohnen",tier:1,price:180000,upkeep:3600,retention:.9,desc:"Deine erste eigene Immobilie."},
    {id:"touring",name:"Premium-Kombi",category:"Auto",tier:1,price:60000,upkeep:5400,retention:.7,desc:"Komfort auf langen Fahrten."},
    {id:"house",name:"Einfamilienhaus",category:"Wohnen",tier:2,price:550000,upkeep:10000,retention:.9,desc:"Platz für Familie und Garten."},
    {id:"sports",name:"Sportwagen",category:"Auto",tier:2,price:180000,upkeep:12000,retention:.7,desc:"Ein sportliches Wochenendauto."},
    {id:"academy",name:"Private Fußballschule",category:"Geschäft",tier:2,price:800000,upkeep:0,income:135000,retention:.85,desc:"Fiktives Projekt mit jährlich festem Nettoüberschuss."},
    {id:"villa",name:"Villa mit Pool",category:"Wohnen",tier:3,price:1750000,upkeep:35000,retention:.9,desc:"Großzügiges Anwesen mit Rückzugsorten."},
    {id:"supercar",name:"Supersportwagen",category:"Auto",tier:3,price:420000,upkeep:25000,retention:.65,desc:"Ein exklusives Sammlerstück."},
    {id:"yacht",name:"Motoryacht",category:"Freizeit",tier:3,price:2500000,upkeep:160000,retention:.75,desc:"Urlaub auf dem Wasser."},
    {id:"agency",name:"Sportmarketing-Agentur",category:"Geschäft",tier:3,price:5000000,upkeep:0,income:950000,retention:.85,desc:"Fiktives Unternehmen mit dauerhaftem Spielüberschuss."},
    {id:"island",name:"Privatinsel",category:"Wohnen",tier:4,price:10000000,upkeep:220000,retention:.9,desc:"Eine eigene Insel als langfristiges Lebensziel."},
    {id:"jet",name:"Privatjet",category:"Freizeit",tier:4,price:24000000,upkeep:1200000,retention:.7,desc:"Privatreisen mit hohen laufenden Kosten."},
    {id:"media",name:"Sportmedien-Gruppe",category:"Geschäft",tier:4,price:30000000,upkeep:0,income:4500000,retention:.85,desc:"Fiktiver Medienkonzern als Geschäftsziel."},
    {id:"events",name:"Sport & Event-Gruppe",category:"Geschäft",tier:5,price:120000000,upkeep:0,income:18000000,retention:.85,desc:"Fiktive internationale Veranstaltungsgruppe."},
    {id:"holding",name:"Sport-Holding",category:"Geschäft",tier:5,price:350000000,upkeep:0,income:48000000,retention:.85,desc:"Fiktiver Sportkonzern für das Endgame."},
    {id:"football",name:"American-Football-Team",category:"Sport",tier:6,price:1000000000,upkeep:9000000,retention:.9,desc:"Ein fiktives Franchise als höchstes Besitz-Ziel (kein reales NFL-Team)."},
    {id:"classics",name:"Exklusive Oldtimer-Sammlung",category:"Auto",tier:4,price:7500000,upkeep:120000,retention:.8,desc:"Ein privates Museum für seltene Klassiker.",art:4},
    {id:"resort",name:"Privates Luxus-Ferienresort",category:"Freizeit",tier:5,price:45000000,upkeep:400000,retention:.85,desc:"Ein exklusiver Rückzugsort für die Familie.",art:10}
  ];
  // Kaufketten: die Vorgänger werden nur im Programm geführt, nicht im Shop.
  // Einstiegsauto und Einstiegswohnung sind sofort sichtbar. Weitere Bereiche
  // werden an passenden Besitz-Meilensteinen entdeckt.
  const PREDECESSOR={compact:null,flat:null,touring:"compact",house:"flat",sports:"touring",academy:"flat",villa:"house",supercar:"sports",yacht:"villa",agency:"academy",island:"villa",jet:"yacht",media:"agency",events:"media",holding:"events",football:"holding",classics:"supercar",resort:"island"};
  const byId=id=>CATALOG.find(x=>x.id===id);
  const CONTACTS=[
    {id:"lara",name:"Lara",gender:"weiblich",age:31,trait:"Kultur & Reisen"},
    {id:"mina",name:"Mina",gender:"weiblich",age:30,trait:"Sport & Natur"},
    {id:"sophie",name:"Sophie",gender:"weiblich",age:33,trait:"Kochen & Musik"},
    {id:"alex",name:"Alex",gender:"männlich",age:32,trait:"Reisen & Sport"},
    {id:"julian",name:"Julian",gender:"männlich",age:34,trait:"Kultur & Kochen"},
    {id:"noah",name:"Noah",gender:"männlich",age:30,trait:"Natur & Musik"}
  ];
  const RELATIONS={dating:"Kennenlernphase",partner:"Partnerschaft",married:"Verheiratet"};
  const ROUTINES={none:"Keine feste Routine",partner:"Zeit zu zweit",family:"Familienzeit",both:"Beides"};
  const ACTIVITIES={
    talk:{name:"In Ruhe reden",cost:0,time:1,bond:6,partner:true,desc:"Einander zuhören und über den Alltag sprechen."},
    walk:{name:"Gemeinsame Zeit",cost:0,time:1,bond:9,partner:true,desc:"Zeit abseits der Fußballarbeit verbringen."},
    date:{name:"Abend zu zweit",cost:120,time:1,bond:12,partner:true,desc:"Gemeinsam ausgehen und abschalten."},
    trip:{name:"Kurzurlaub",cost:1400,time:2,bond:20,partner:true,desc:"Eine Auszeit vom Fußball nehmen."},
    family:{name:"Familientag",cost:0,time:1,bond:4,family:true,desc:"Spielzeit, Ausflüge und gemeinsame Erlebnisse mit den Kindern."}
  };
  const CHILD_NAMES=["Mika","Emilia","Sam"];
  function initialSalary(strength,division=1){
    if(division===3)return Math.round((70000+clamp(strength-49,0,20)*9000)/10000)*10000;
    if(division===2)return Math.round((150000+clamp(strength-56,0,20)*25000)/10000)*10000;
    // 2026/27-Schätzungen für deutsche Cheftrainer: vom unteren sechsstelligen
    // Bereich bis zu mehreren Mio. Euro. Fiktive Einsteiger starten niedriger.
    return Math.round((600000+clamp(strength-63,0,17)*60000)/10000)*10000;
  }
  function create(s,strength,division=1){
    return {name:"Manager",cash:START_CASH,annual:initialSalary(strength,division),initial:initialSalary(strength,division),
      contractUntil:s.season+1,reputation:25,championships:0,elapsed:0,nextNegotiation:4,offer:null,
      owned:[],level:0,unlocks:[],purchases:[],assetUnlocks:[],totalGross:0,totalNet:0,totalBusiness:0,totalSpending:0,
      lastPay:null,ledger:[],weeklyUsed:0,partnerCare:false,familyCare:false,routine:"none",
      preference:"alle",relationship:null,children:[],lastChildAt:null,events:[]};
  }
  const assetValue=m=>m.owned.reduce((sum,id)=>{const a=byId(id);return sum+Math.floor(a.price*a.retention);},0);
  const wealth=m=>m.cash+assetValue(m);
  const businessIncome=m=>m.owned.reduce((sum,id)=>sum+(byId(id).income||0),0);
  const childAge=(m,c)=>Math.floor((m.elapsed-c.joinedAt)/STEP);
  const livingCosts=m=>24000+(m.relationship?8000:0)+m.children.filter(c=>childAge(m,c)<18).length*10000+m.owned.reduce((sum,id)=>sum+byId(id).upkeep,0);
  const netSalary=m=>Math.floor(m.annual*(1-TAX));
  const timeLeft=m=>TIME-m.weeklyUsed;
  // Alte Spiele kennen nur Vermögensstufen und die letzten Buchungen.
  // Bewahre Besitz und erkennbare frühere Käufe; bei vorhandenen höheren
  // Objekten gelten ihre Vorgänger als erreicht, ohne Geld oder Besitz zu ändern.
  function legacyPurchases(m){
    const ids=new Set();
    function include(id){if(!byId(id)||ids.has(id))return;const previous=PREDECESSOR[id];if(previous)include(previous);ids.add(id);}
    for(const id of m.owned)include(id);
    for(const e of m.ledger??[]){
      if(e&&typeof e.label==="string"){
        const name=e.label.match(/^(?:Kauf|Verkauf): (.+)$/)?.[1];
        const obj=CATALOG.find(a=>a.name===name);if(obj)include(obj.id);
      }
    }
    for(const e of m.events??[]){if(e?.title==="Neuer Besitz"){const obj=CATALOG.find(a=>e.body===a.name+" gehört dir jetzt.");if(obj)include(obj.id);}}
    return [...ids];
  }
  function upgrade(m){
    if(m.purchases===undefined){
      m.purchases=legacyPurchases(m);m.assetUnlocks=[];
      m.unlocks=[]; // Vermögens-Popups entfallen zugunsten tatsächlicher Käufe.
    }
    m.assetUnlocks??=[];m.unlocks??=[];m.lifeEvent??=null;return m;
  }
  const pendingUnlock=m=>m.assetUnlocks?.[0]??null;
  const purchaseHistory=m=>m.purchases??legacyPurchases(m);
  const discoveredAssets=m=>CATALOG.filter(a=>!PREDECESSOR[a.id]||purchaseHistory(m).includes(PREDECESSOR[a.id])||m.owned.includes(a.id));
  const availableAssets=m=>discoveredAssets(m).filter(a=>!m.assetUnlocks?.includes(a.id));
  // Vermögensrang bleibt ein unsichtbarer Alt-Spielstandswert, kein Kaufkriterium.
  function levelUp(m){
    upgrade(m);const value=wealth(m);
    for(let i=m.level+1;i<TIERS.length;i++){if(value<TIERS[i].threshold)break;m.level=i;}
  }
  function revealNext(s){
    const m=s.manager,id=pendingUnlock(m);if(id===null)return null;
    m.assetUnlocks.shift();
    event(s,"Neue Kaufmöglichkeit entdeckt",byId(id).name+" steht dir jetzt zur Verfügung.");
    return id;
  }
  function ensureInbox(s){s.inbox??={nextId:1,items:[]};return s.inbox;}
  function notify(s,category,title,body,options={}){
    const inbox=ensureInbox(s),key=options.key??null;
    if(key&&inbox.items.some(x=>x.key===key))return null;
    const message={id:inbox.nextId++,category,title,body,season:s.season,round:options.round??s.round,clubId:s.clubId,read:false,page:options.page??"dashboard",playerId:options.playerId??null,key};
    inbox.items.unshift(message);
    if(inbox.items.length>180)inbox.items.length=180;
    return message;
  }
  function event(s,title,body){
    const m=s.manager;m.events.unshift({title,body,season:s.season,round:s.round});m.events=m.events.slice(0,20);
    if(["Beziehungswarnung","Familie","Trennung","Familienzuwachs"].includes(title))notify(s,"privat",title,body,{page:"private"});
    else if(["Vertragsangebot","Verhandlung abgelehnt","Angebot abgelaufen","Vertrag automatisch verlängert"].includes(title))notify(s,"vorstand",title,body,{page:"private"});
  }
  function entry(s,label,amount){
    if(!Number.isSafeInteger(amount)||!Number.isSafeInteger(s.manager.cash+amount))throw Error("Ungültiger Privatbetrag.");
    const m=s.manager;m.cash+=amount;if(amount<0)m.totalSpending-=amount;
    m.ledger.unshift({label,amount,season:s.season,round:s.round});m.ledger=m.ledger.slice(0,36);
  }
  function active(s){if(s.round>=STEP)throw Error("Beginne zuerst die neue Saison.");}
  function setName(s,name){name=String(name).trim();if(!name||name.length>60)throw Error("Bitte einen Namen mit 1–60 Zeichen angeben.");s.manager.name=name;}
  const salaryCap=s=>Math.max(s.manager.annual,s.teams[s.clubId].division===3?350000:s.teams[s.clubId].division===2?1000000:MAX_SALARY);
  function salaryMarket(s){
    const m=s.manager;
    return Math.min(salaryCap(s),Math.max(m.initial,Math.round((m.initial*(.55+m.reputation/36)+m.championships*180000)/10000)*10000));
  }
  function negotiationReady(s){const m=s.manager;return s.round<STEP&&m.elapsed>=m.nextNegotiation&&!m.offer&&m.annual<salaryCap(s);}
  function negotiate(s,percent){
    active(s);const m=s.manager;
    if(![5,10,20,30].includes(percent)||!negotiationReady(s))throw Error("Aktuell ist keine Gehaltsverhandlung möglich.");
    m.nextNegotiation=m.elapsed+8;
    const demand=Math.min(salaryCap(s),Math.round(m.annual*(1+percent/100)/10000)*10000);
    const max=Math.min(salaryMarket(s),Math.round(m.annual*1.30/10000)*10000);
    const annual=Math.min(demand,max);
    if(annual<=m.annual){event(s,"Verhandlung abgelehnt","Der Vorstand sieht derzeit keinen Spielraum. Verbessere deine sportliche Bilanz.");return {status:"rejected"};}
    m.offer={annual,requested:demand,until:s.season+1,expires:m.elapsed+3};
    event(s,"Vertragsangebot",annual===demand?"Deine Forderung wurde akzeptiert. Bestätige das Angebot.":"Der Vorstand hat dir ein Gegenangebot gemacht.");
    return {status:annual===demand?"accepted":"counter",offer:{...m.offer}};
  }
  function acceptOffer(s){
    const m=s.manager;active(s);
    if(!m.offer||m.offer.expires<=m.elapsed)throw Error("Kein gültiges Vertragsangebot.");
    m.annual=m.offer.annual;m.contractUntil=m.offer.until;m.offer=null;
    event(s,"Vertrag unterschrieben","Das neue Gehalt gilt ab dem nächsten Spieltag.");
    return true;
  }
  function declineOffer(s){if(!s.manager.offer)throw Error("Kein Angebot vorhanden.");s.manager.offer=null;event(s,"Vertrag abgelehnt","Dein bisheriges Gehalt bleibt unverändert.");}
  function buy(s,id){
    const m=upgrade(s.manager),a=byId(id);
    if(!a||m.owned.includes(id))throw Error("Dieses Objekt kannst du nicht kaufen.");
    if(!availableAssets(m).some(x=>x.id===id))throw Error("Dieses Objekt ist noch nicht entdeckt.");
    if(m.cash<a.price)throw Error("Dein Privatkonto reicht dafür nicht aus.");
    const before=new Set(discoveredAssets(m).map(x=>x.id));
    m.owned.push(id);entry(s,"Kauf: "+a.name,-a.price);
    if(!m.purchases.includes(id))m.purchases.push(id);
    for(const x of discoveredAssets(m))if(!before.has(x.id)&&!m.assetUnlocks.includes(x.id))m.assetUnlocks.push(x.id);
    event(s,"Neuer Besitz",a.name+" gehört dir jetzt.");
    return a;
  }
  function sell(s,id){
    const m=s.manager,a=byId(id);
    if(!a||!m.owned.includes(id))throw Error("Dieses Objekt gehört dir nicht.");
    m.owned=m.owned.filter(v=>v!==id);
    entry(s,"Verkauf: "+a.name,Math.floor(a.price*a.retention));
    levelUp(m);return a;
  }
  function setPreference(s,value){if(!["alle","weiblich","männlich"].includes(value))throw Error("Ungültige Auswahl.");s.manager.preference=value;}
  function useTime(s,n){active(s);if(timeLeft(s.manager)<n)throw Error("Deine freie Zeit für diesen Spieltag ist bereits verplant.");s.manager.weeklyUsed+=n;}
  function meet(s,id){
    const m=s.manager,c=CONTACTS.find(c=>c.id===id);
    if(m.relationship||!c||(m.preference!=="alle"&&m.preference!==c.gender))throw Error("Dieser Kontakt ist nicht verfügbar.");
    useTime(s,1);m.relationship={contactId:id,stage:"dating",bond:35,since:m.elapsed,stageSince:m.elapsed,neglect:0};
    m.partnerCare=true;event(s,"Neue Bekanntschaft","Du hast "+c.name+" kennengelernt.");
  }
  function contact(m){return m.relationship?CONTACTS.find(c=>c.id===m.relationship.contactId):null;}
  function relationshipGate(s){
    const m=s.manager,r=m.relationship;if(!r)return null;
    if(r.stage==="dating")return {next:"partner",label:"Feste Beziehung eingehen",bond:65,wait:3,ready:r.bond>=65&&m.elapsed-r.stageSince>=3};
    if(r.stage==="partner")return {next:"married",label:"Gemeinsam heiraten",bond:85,wait:10,ready:r.bond>=85&&m.elapsed-r.stageSince>=10};
    return null;
  }
  function advance(s){
    const m=s.manager,g=relationshipGate(s);if(!g?.ready)throw Error("Ihr braucht noch mehr gemeinsame Zeit und Vertrauen.");
    useTime(s,1);m.relationship.stage=g.next;m.relationship.stageSince=m.elapsed;m.partnerCare=true;
    event(s,"Beziehung",g.next==="married"?"Ihr habt gemeinsam geheiratet.":"Ihr seid jetzt in einer festen Beziehung.");
  }
  function childReady(s){
    const m=s.manager,r=m.relationship;
    return !!r&&r.stage!=="dating"&&r.bond>=80&&m.elapsed-r.stageSince>=8&&m.children.length<3&&(m.lastChildAt===null||m.elapsed-m.lastChildAt>=8)&&s.round<STEP&&timeLeft(m)>0;
  }
  function addChild(s){
    const m=s.manager;if(!childReady(s))throw Error("Für den gemeinsamen Familienwunsch braucht ihr mehr Stabilität und Zeit.");
    useTime(s,1);m.children.push({name:CHILD_NAMES[m.children.length],joinedAt:m.elapsed,wellbeing:85});m.lastChildAt=m.elapsed;m.familyCare=true;m.partnerCare=true;
    event(s,"Familienzuwachs","Eure Familie freut sich über "+m.children.at(-1).name+".");
  }
  function endRelationship(s,automatic=false){
    const m=s.manager;if(!m.relationship)throw Error("Du bist derzeit Single.");
    const name=contact(m).name;m.relationship=null;m.partnerCare=false;
    event(s,"Trennung",automatic?name+" beendet die Beziehung nach längerer Vernachlässigung.": "Du hast die Beziehung mit "+name+" beendet.");
  }
  function canActivity(s,id){
    const a=ACTIVITIES[id],m=s.manager;
    return !!a&&s.round<STEP&&timeLeft(m)>=a.time&&(a.cost===0||m.cash>=a.cost)&&(a.family?m.children.length>0:!!m.relationship);
  }
  function activity(s,id){
    const m=s.manager,a=ACTIVITIES[id];
    if(!canActivity(s,id))throw Error("Diese Aktivität ist im Moment nicht möglich.");
    useTime(s,a.time);if(a.cost)entry(s,a.name,-a.cost);
    if(m.relationship){m.relationship.bond=clamp(m.relationship.bond+a.bond,0,100);m.partnerCare=true;}
    if(a.family){m.familyCare=true;for(const c of m.children)c.wellbeing=clamp(c.wellbeing+12,0,100);}
    return true;
  }
  function setRoutine(s,routine){if(!Object.hasOwn(ROUTINES,routine))throw Error("Ungültige Routine.");s.manager.routine=routine;}
  function routine(s){
    const m=s.manager,r=m.routine;
    // Routine reserviert echte freie Zeit; sie ersetzt keine bewussten Meilensteine.
    if((r==="family"||r==="both")&&m.children.length&&!m.familyCare&&timeLeft(m)>0){
      m.weeklyUsed++;m.familyCare=true;
      for(const c of m.children)c.wellbeing=clamp(c.wellbeing+3,0,100);
      if(m.relationship){m.partnerCare=true;m.relationship.bond=clamp(m.relationship.bond+1,0,100);}
    }
    if((r==="partner"||r==="both")&&m.relationship&&!m.partnerCare&&timeLeft(m)>0){
      m.weeklyUsed++;m.partnerCare=true;m.relationship.bond=clamp(m.relationship.bond+2,0,100);
    }
  }
  const LIFE_EVENTS={
    family:{title:"Familienausflug",desc:"Deine Familie möchte einen gemeinsamen Ausflug unternehmen.",cost:300,time:1},
    partner:{title:"Zeit zu zweit",desc:"Dein Partner oder deine Partnerin überrascht dich mit einem Wochenendplan.",cost:550,time:1},
    charity:{title:"Benefizabend",desc:"Du bist zu einem lokalen Benefizabend eingeladen.",cost:800,time:1},
    rest:{title:"Kleine Auszeit",desc:"Ein freier Tag bietet Gelegenheit, Abstand vom Fußball zu gewinnen.",cost:180,time:1}
  };
  function lifeEventChoice(s,accept){
    const m=s.manager,ev=m.lifeEvent,a=ev&&LIFE_EVENTS[ev.kind];if(!a)throw Error("Kein offenes Lebensereignis.");
    if(accept){
      if(m.cash<a.cost||timeLeft(m)<a.time||s.round>=STEP)throw Error("Nicht genügend Zeit oder Privatbudget.");
      useTime(s,a.time);entry(s,a.title,-a.cost);
      if(ev.kind==="family"){m.familyCare=true;for(const c of m.children)c.wellbeing=clamp(c.wellbeing+15,0,100);}
      if(m.relationship&&(ev.kind==="partner"||ev.kind==="family")){m.partnerCare=true;m.relationship.bond=clamp(m.relationship.bond+10,0,100);}
      if(ev.kind==="charity")m.reputation=clamp(m.reputation+2,0,100);
      if(ev.kind==="rest")m.reputation=clamp(m.reputation+1,0,100);
      event(s,"Lebensereignis",a.title+" eingeplant.");
    }else event(s,"Lebensereignis",a.title+" abgesagt.");
    m.lifeEvent=null;
  }
  function tick(s,position,champion){
    // Aufgerufen genau einmal nach einem absolvierten Ligaspieltag.
    const m=s.manager,g=s.lastResult;if(!g)return;
    const win=g.home===s.clubId?g.hg>g.ag:g.ag>g.hg,draw=g.hg===g.ag;
    const r=s.round;
    const part=annual=>Math.floor(annual*r/STEP)-Math.floor(annual*(r-1)/STEP);
    let bonus=win?Math.min(45000,Math.floor(m.annual*.008)):0;
    m.reputation=clamp(m.reputation+(win?1:draw?0:-1),0,100);
    if(r===STEP){
      if(champion){m.championships++;bonus+=Math.floor(m.annual*.15);m.reputation=clamp(m.reputation+8,0,100);event(s,"Meisterprämie","Du erhältst 15 % deines Jahresgrundgehalts als Titelprämie.");}
      else if(position<=3){bonus+=Math.floor(m.annual*.05);m.reputation=clamp(m.reputation+4,0,100);}
      else if(position<=9)m.reputation=clamp(m.reputation+1,0,100);
    }
    const gross=part(m.annual)+bonus,net=Math.floor(gross*(1-TAX)),projects=part(businessIncome(m)),costs=part(livingCosts(m));
    m.totalGross+=gross;m.totalNet+=net;m.totalBusiness+=projects;
    entry(s,"Gehalt und Prämien (netto)",net);
    if(projects)entry(s,"Geschäftsüberschüsse",projects);
    entry(s,"Lebenshaltung und Unterhalt",-costs);
    m.lastPay={season:s.season,round:r,gross,bonus,net,projects,costs};
    routine(s);
    if(m.relationship){
      const rel=m.relationship;
      if(m.partnerCare){rel.neglect=0;}
      else {const previous=rel.bond;rel.neglect++;rel.bond=clamp(rel.bond-5,0,100);if(previous>50&&rel.bond<=50||rel.neglect===3||rel.bond<=35&&rel.neglect%5===0)event(s,"Beziehungswarnung",contact(m).name+" vermisst gemeinsame Zeit.");}
      if(rel.bond===0&&rel.neglect>=3)endRelationship(s,true);
    }
    if(m.children.length&&!m.familyCare){const reduction=c=>childAge(m,c)<18?4:1;const warning=m.children.some(c=>c.wellbeing>55&&c.wellbeing-reduction(c)<=55||c.wellbeing<=40&&m.elapsed%5===0);for(const c of m.children)c.wellbeing=clamp(c.wellbeing-reduction(c),0,100);
      if(warning)event(s,"Familie","Deine Kinder wünschen sich mehr Zeit mit dir.");
    }
    m.elapsed++;m.weeklyUsed=0;m.partnerCare=false;m.familyCare=false;
    if(m.lifeEvent&&m.elapsed>=m.lifeEvent.expires)m.lifeEvent=null;
    if(m.elapsed%8===0&&!m.lifeEvent&&s.round<STEP){
      const kind=m.children.length?"family":m.relationship?"partner":m.elapsed%16===0?"charity":"rest";
      m.lifeEvent={kind,expires:m.elapsed+3};notify(s,"privat","Lebensereignis",LIFE_EVENTS[kind].desc,{page:"private"});
    }
    if(m.offer&&m.offer.expires<=m.elapsed){m.offer=null;event(s,"Angebot abgelaufen","Das Vertragsangebot ist verfallen.");}
    levelUp(m);
  }
  function newSeason(s){
    const m=s.manager;
    if(m.contractUntil<s.season){m.contractUntil=s.season+1;event(s,"Vertrag automatisch verlängert","Dein bisheriger Vertrag wurde im Spiel zu gleichen Konditionen verlängert.");}
    if(m.offer){m.offer=null;event(s,"Angebot abgelaufen","Beginne in der neuen Saison eine neue Gehaltsverhandlung.");}
  }
  function valid(m,s){
    const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
    const str=v=>typeof v==="string";
    const money=n=>int(n,-Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER);
    const nonnegative=n=>int(n,0,Number.MAX_SAFE_INTEGER);
    if(!m||!str(m.name)||!m.name.trim()||m.name.length>60||!money(m.cash)||!int(m.annual,1,MAX_SALARY)||!int(m.initial,70000,1620000)||!int(m.contractUntil,s.season,s.season+2)||!int(m.reputation,0,100)||!nonnegative(m.championships)||!nonnegative(m.elapsed)||!nonnegative(m.nextNegotiation)||!int(m.level,0,TIERS.length-1))return false;
    // 0.4.1 hatte noch keine Warteschlange: ältere Spielstände bleiben gültig.
    if(m.unlocks!==undefined&&(!Array.isArray(m.unlocks)||m.unlocks.some((n,i)=>!int(n,1,m.level)||i>0&&n!==m.unlocks[i-1]+1)||m.unlocks.length>0&&m.unlocks.at(-1)!==m.level))return false;
    if(!Array.isArray(m.owned)||new Set(m.owned).size!==m.owned.length||!m.owned.every(id=>byId(id))||![m.totalGross,m.totalNet,m.totalBusiness,m.totalSpending].every(nonnegative))return false;
    if(m.purchases!==undefined||m.assetUnlocks!==undefined){
      const idsOk=xs=>Array.isArray(xs)&&new Set(xs).size===xs.length&&xs.every(id=>!!byId(id));
      if(!idsOk(m.purchases)||!idsOk(m.assetUnlocks)||!m.owned.every(id=>m.purchases.includes(id)))return false;
      if(!m.purchases.every(id=>!PREDECESSOR[id]||m.purchases.includes(PREDECESSOR[id])))return false;
      if(!m.assetUnlocks.every(id=>PREDECESSOR[id]&&m.purchases.includes(PREDECESSOR[id])&&!m.purchases.includes(id)))return false;
      if(m.unlocks?.length)return false;
    }
    if(!int(m.weeklyUsed,0,TIME)||typeof m.partnerCare!=="boolean"||typeof m.familyCare!=="boolean"||!Object.hasOwn(ROUTINES,m.routine)||!["alle","weiblich","männlich"].includes(m.preference))return false;
    const r=m.relationship;
    if(r!==null&&(!r||!CONTACTS.some(c=>c.id===r.contactId)||!Object.hasOwn(RELATIONS,r.stage)||!int(r.bond,0,100)||!int(r.since,0,m.elapsed)||!int(r.stageSince,r.since,m.elapsed)||!nonnegative(r.neglect)))return false;
    if(!Array.isArray(m.children)||m.children.length>3||!m.children.every(c=>c&&str(c.name)&&c.name.length<=60&&int(c.joinedAt,0,m.elapsed)&&int(c.wellbeing,0,100))||!(m.lastChildAt===null||int(m.lastChildAt,0,m.elapsed)))return false;
    if(m.offer!==null&&(!m.offer||!int(m.offer.annual,m.annual+1,MAX_SALARY)||!int(m.offer.requested,m.offer.annual,MAX_SALARY)||!int(m.offer.until,s.season,s.season+1)||!int(m.offer.expires,m.elapsed+1,m.elapsed+3)))return false;
    if(m.lifeEvent!=null&&(!Object.hasOwn(LIFE_EVENTS,m.lifeEvent.kind)||!int(m.lifeEvent.expires,m.elapsed+1,m.elapsed+3)))return false;
    const stamp=x=>x&&int(x.season,1,s.season)&&int(x.round,0,STEP);
    if(m.lastPay!==null&&(!stamp(m.lastPay)||![m.lastPay.gross,m.lastPay.bonus,m.lastPay.net,m.lastPay.projects,m.lastPay.costs].every(nonnegative)))return false;
    return Array.isArray(m.ledger)&&m.ledger.length<=36&&m.ledger.every(x=>stamp(x)&&str(x.label)&&money(x.amount))&&Array.isArray(m.events)&&m.events.length<=20&&m.events.every(x=>stamp(x)&&str(x.title)&&str(x.body));
  }
  const M={entry,LIFE_EVENTS,lifeEventChoice,ensureInbox,notify,TIERS,CATALOG,CONTACTS,RELATIONS,ROUTINES,ACTIVITIES,TIME,MAX_SALARY,TAX,START_CASH,byId,create,initialSalary,assetValue,wealth,businessIncome,childAge,livingCosts,netSalary,timeLeft,upgrade,pendingUnlock,purchaseHistory,discoveredAssets,availableAssets,levelUp,revealNext,setName,salaryCap,salaryMarket,negotiationReady,negotiate,acceptOffer,declineOffer,buy,sell,setPreference,meet,contact,relationshipGate,advance,childReady,addChild,endRelationship,canActivity,activity,setRoutine,tick,newSeason,valid};
  if(typeof module!=="undefined"&&module.exports)module.exports=M;else root.ManagerLife=M;
})(typeof globalThis!=="undefined"?globalThis:this);
