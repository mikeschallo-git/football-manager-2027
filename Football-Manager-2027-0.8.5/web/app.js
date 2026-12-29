"use strict";
const E=window.Engine, app=document.getElementById("app");
const via56=!!window.location?.pathname?.includes("/web56/");
const assetRoot=via56?"../web/":"";
const profile56=window.location?.hash==="#profil56"||(window.location?.hash!=="#profil54"&&via56);
const SAVE=profile56?"fm2027-56-karriere-v1":"flutlicht-spielstand-v1";
E.configure(profile56?60:58);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
const fmt=n=>n>0?"+"+n:String(n);
let leagueView=null,fixtureDivision=null,chooseDivision=1,cupView="national",cupStage=null,recordSeason=null;
let matchSelection8=null;
let newDifficulty="hard",inboxOpen=false,inboxFilter="focus",roleDrafts={};
let launch=true, choosing=false, formationDraft=null, compareTarget=null, compareOwn=null;
let profileId=null,profileBack="squad",scoutTab="Spielersuche",scoutPosition="Alle",scoutMaxAge=40,scoutMinRating=0,scoutMinPotential=0,scoutSearch="",scoutLimit=30;
let helpOpen=false,helpTopic="",helpQuery="",helpScroll=0;
let state=null, page="dashboard", chosen=0, sortKey="pos", shownRound=0, offlineReady=false, notice="", saveError=false;
try {const raw=localStorage.getItem(SAVE);if(raw){const parsed=JSON.parse(raw);if(E.isSave(parsed))state=E.upgrade(parsed);else notice="Der gespeicherte Spielstand ist nicht kompatibel.";}}catch(e){saveError=true;notice="Die lokale Speicherung ist nicht verfügbar.";}
const club=()=>state.teams[state.clubId], team=id=>state.teams[id];
const rank=()=>E.standings(state).findIndex(t=>t.id===state.clubId)+1;
const icon=(t,size="")=>`<span class="crest ${size}" style="--club:${esc(t.color)}" aria-hidden="true">${esc(t.short)}</span>`;
const nav=[["dashboard","Heute","⌂"],["summer","Saisonvorbereitung","☀"],["squad","Mannschaft","▦"],["tactics","Taktik","◉"],["training","Training","✚"],["league","Liga","▤"],["cups","Pokale","♜"],["fixtures","Spielplan","▣"],["market","Transfers","⇄"],["scouting","Scouting","⌕"],["business","Vereinsfinanzen","€"],["fans","Fans & Presse","◈"],["personnel","Personal & Jugend","♟"],["office","Verein & Speicher","⚙"],["career","Karriere","★"],["private","Privatleben","♙"]];
function save(){try{E.plus(state);E.checkInboxWarnings(state);localStorage.setItem(SAVE,JSON.stringify(state));backupWeekRC();saveError=false;}catch(e){saveError=true;notice="Speichern fehlgeschlagen. Exportiere deinen Spielstand als Sicherung.";} }
function newGame(id){panel11=liveTab11="";tour11=false;matchSelection8=null;planSearch6="";askIntro=!!window.FMHelp&&!!app.insertAdjacentHTML;tacTab5="Feld";chat5=chatSearch5="";ledger5="Alle";mask5=false;group4=status4="Alle";find4="";sortKey="pos";backupRC="";areaRC=0;selectedRC=null;queryRC="";inboxOpen=false;inboxFilter="focus";roleDrafts={};careerTab="board";jobDivision="Alle";applicationTarget=null;leagueView=null;fixtureDivision=null;cupStage=null;recordSeason=null;privateTab="overview";privateFilter="Alle";profileId=null;scoutTab="Spielersuche";formationDraft=null;compareTarget=null;compareOwn=null;launch=false;choosing=false;E.configure(dbPack&&dbUse?dbPack.clubs.length:(profile56?60:58));state=E.upgrade(E.newGame(id,newDifficulty));if(dbPack&&dbUse&&E.validDatabase(dbPack))E.applyDatabase(state,dbPack);marketTab="Kaufen";resetMarketFilters();page="dashboard";shownRound=0;E.plus(state);applyStyle11(prefs11(),style11);save();render();}
function gameDifficultyControls(id,key){
  return `<div class="difficulty-options"><label for="${id}">Schwierigkeit</label><select id="${id}">${selectOpts(Object.fromEntries(Object.entries(E.DIFFICULTIES).map(([k,v])=>[k,v.name])),key)}</select><p class="footnote">${esc(E.DIFFICULTIES[key].description)}</p></div>`;
}
function status(){return saveError?"Speicherfehler":offlineReady?"Offline bereit":"Lokal gespeichert";}
// RC9–11 · Bedienung und Karrierestil
let style11="classic",tour11=false,panel11="",liveTab11="";
const labels11={relax:"Entspannt",classic:"Klassisch",full:"Intensiv",legacy:"Manuell"};
const tiles11={table:"Tabellenplatz",budget:"Vereinsbudget",trust:"Vorstandsvertrauen",fitness:"Fitness und Ausfälle",news:"Neuigkeiten",form:"Formkurve",private:"Privatkonto"};
const tips11=[
 [0,"Dein erster Spieltag","Trainiere zuerst. Danach kannst du die endgültige Elf bestätigen.","training","Training"],
 [1,"Transfermarkt","Vergleiche einen Kandidaten mit deinem Kader, bevor du bietest.","market","Spieler suchen"],
 [2,"Stimmung im Team","Im Messenger kannst du Spielern Mut machen oder ihnen einen Einsatz zusagen.","chat","Messenger"],
 [3,"Scouting","Ein Bericht zeigt dir weitere Fähigkeiten vor einem Kauf.","scouting","Talente suchen"],
 [4,"Trainerstab","Ein besserer Co-Trainer berücksichtigt die Fitness stärker.","personnel","Personal"],
 [5,"Dein Privatleben","Dein Managergehalt landet auf einem eigenen Konto.","private","Privatkonto"],
 [7,"Mentoring","Eine Sitzung kostet Zeit und verbessert deine Fähigkeiten.","career","Mentor wählen"],
 [9,"Jugendakademie","Entwickle Talente und übernimm sie ab 16 in die erste Mannschaft.","personnel","Nachwuchs"],
 [16,"Verträge prüfen","Prüfe vor der Rückrunde auslaufende Verträge im Kader.","squad","Zum Kader"],
 [33,"Saisonplanung","Nach Spieltag 34 folgen Verträge und Trainingslager.","summer","Vorschau"]
];
function prefs11(){return state.plus.options11??=E.settings11("legacy")}
function stylePicker11(active){
 const text={relax:"Das Team übernimmt die Vorbereitung auf Knopfdruck. Du entscheidest über Transfers.",classic:"Du führst die Mannschaft. Der Trainerstab kann Einzelpläne erstellen.",full:"Du steuerst alle Aufgaben selbst. Ausführliche Karten und zusätzliche Kennzahlen sind aktiv."};
 return `<div class="styles11">${Object.keys(text).map(k=>`<button data-style11="${k}" aria-pressed="${active===k}">${labels11[k]}</button>`).join("")}</div><p>${text[active]||"Deine bisherigen Einstellungen bleiben erhalten."} Die Schwierigkeit bleibt unabhängig davon.</p>`;
}
function applyStyle11(cfg,k){
 cfg.style=k;cfg.duties=E.settings11(k).duties;
 cfg.cards=k==="full"?["squad","market","scouting"]:[];
 cfg.tiles=k==="full"?Object.keys(tiles11):["table","budget","trust"];
}
function options11(){
 const cfg=prefs11();
 const checks=(obj,key)=>Object.entries(obj).map(([k,label])=>`<button class="toggle11" data-toggle11="${key}" data-key="${k}" aria-pressed="${cfg[key].includes(k)}"><span>${label}</span><b>${cfg[key].includes(k)?"An":"Aus"}</b></button>`).join("");
 return `<dialog class="sheet11" id="settings11"><header><b>Mein Spiel</b><button data-close11="1">Fertig</button></header>
 <h3>Spielstil · ${labels11[cfg.style]}</h3>${stylePicker11(cfg.style)}
 <details open><summary>Aufgaben abgeben · ${cfg.duties.length}</summary><p>Mit der Schaltfläche neben „Anpassen“ startest du die gewählten Aufgaben einmal pro Ligawoche. Bestätigte Aufstellungen bleiben bestehen. Co-Trainer Stufe ${E.staffLevel(state,"coach")}/3.</p>
 ${checks(E.duties11,"duties")}
 <p>Scouting kostet bis zu ${money(E.scoutCost(state))} pro Woche. Die Vertragsautomatik verlängert höchstens einen auslaufenden Stammvertrag unter 33 Jahren um zwei Jahre mit maximal 15 % Gehaltsplus. Kauf und Verkauf bestätigst du selbst.</p></details>
 <details><summary>Heute anpassen</summary>${checks(tiles11,"tiles")}</details>
 <button class="toggle11" data-tips11="1" aria-pressed="${cfg.tips}">Tipps im Saisonverlauf <b>${cfg.tips?"An":"Aus"}</b></button>
 <button data-tour11="start">Einführung starten</button></dialog>`;
}
function urgent11(m){
 if(m.clubId!==state.clubId||m.read)return false;
 if(m.category==="medizin"){
 const p=club().squad.find(p=>p.id===m.playerId);
 return !!p&&!E.isAvailable(p)&&!/Wieder fit|abgelaufen/.test(m.title)&&state.inbox.items.find(x=>x.category==="medizin"&&x.clubId===m.clubId&&x.playerId===p.id&&/Sperre|Spielsperre/.test(x.title)===/Sperre|Spielsperre/.test(m.title))===m;
 }
 return m.season===state.season&&m.round>=state.round-1&&/Gespräch|Angebot|Warnung|Familie|vernachlässigt|Minus|Unzufriedenheit|Krise|Frist|Vertragsende/i.test(m.title);
}
function week11(){
 const list=state.inbox.items.filter(m=>m.clubId===state.clubId&&m.category==="medizin"&&!m.read&&!urgent11(m));
 const groups=new Map();
 for(const m of list){const k="S"+m.season+" · Spieltag "+m.round;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m)}
 return [...groups].map(([label,rows])=>`<details class="week11"><summary>${label} · Medizin (${rows.length})</summary>${rows.map(m=>`<button data-inbox-id="${m.id}">${esc(m.title)} · ${esc(m.body)}</button>`).join("")}<button data-week11="${rows[0].id}">Woche als gelesen markieren</button></details>`).join("");
}
function delegatePanel11(){
 const cfg=prefs11(),current=cfg.key===[state.clubId,state.season,state.round].join("/"),left=cfg.duties.filter(k=>!current||!cfg.done.includes(k));
 return `<div class="assist11"><button data-settings11="1">${labels11[cfg.style]} · Anpassen</button>${left.length?`<button data-delegate11="1">${left.length===1&&left[0]==="individual"?"Einzelpläne erstellen":"Team beauftragen ("+left.length+")"}</button>`:""}</div>${current&&cfg.log.length?`<details class="log11"><summary>Bericht des Trainerstabs</summary>${cfg.log.map(x=>`<p>${esc(x)}</p>`).join("")}${cfg.target&&E.findPlayer(state,cfg.target)?`<button data-profile="${esc(cfg.target)}">Transferziel prüfen</button>`:""}</details>`:""}`;
}
function home11(c,g,prep,odds,b){
 const cfg=prefs11(),p=state.inbox.items.find(urgent11),tip=tips11.filter(a=>a[0]<=state.round).at(-1);
 const items={table:["league",rank()+". Platz"],budget:["business",moneyShort(c.budget)],trust:["career",b.confidence+" %"],fitness:["training",c.squad.filter(q=>!E.isAvailable(q)).length+" Ausfälle"],private:["private",moneyShort(manager().cash)],form:["fixtures",state.schedule.slice(Math.max(0,state.round-5),state.round).map(r=>{let m=r.find(x=>[x.home,x.away].includes(c.id));return ["N","U","S"][1+Math.sign((m.hg-m.ag)*(m.home===c.id?1:-1))]}).join(" ")||"–"]};
 return matchday2(c,g,prep,odds)+`<div class="today11">
 ${p?`<button class="alert11" data-inbox-id="${p.id}"><small>Wichtig für dich</small><b>${esc(p.title)} →</b>${esc(p.body)}</button>`:""}
 <div class="metrics11">${cfg.tiles.filter(k=>Object.hasOwn(items,k)).map(k=>`<button data-page="${items[k][0]}"><small>${tiles11[k]}</small><b>${esc(items[k][1])}</b></button>`).join("")}</div>
 ${cfg.tiles.includes("news")?`<details><summary>Vereinsnachrichten</summary>${state.news.slice(0,4).map(n=>`<p>${esc(n.body)}</p>`).join("")}</details>`:""}
 ${cfg.tips&&!tour11&&state.season===1&&tip&&!cfg.hidden.includes(tip[0])?`<aside class="tip11"><button data-hide11="${tip[0]}" aria-label="Tipp schließen">×</button><b>${tip[1]}</b><p>${tip[2]}</p><button data-page="${tip[3]}" data-tiplink11="1">${tip[4]} →</button></aside>`:""}
 ${state.lastResult?'<button data-action="last-fixture">Letztes Ergebnis →</button>':""}
 <button data-page="chat">Messenger</button> <button data-rc="tab" data-v="4">Suche</button> <button data-rc="tab" data-v="8">Saisonarchiv</button></div>`;
}
function mode11(k){
 return `<small class="legend11">Position · Name · Stärke / Potenzial · ${k==="squad"?"Fitness":k==="market"?"Preis":"Alter"}</small><div class="mode11">${["Liste","Karten"].map((n,i)=>`<button data-mode11="${k}" data-cards11="${i}" aria-pressed="${prefs11().cards.includes(k)===!!i}">${n}</button>`).join("")}</div>`;
}
function compact11(k,p,full,last,expanded=false){
 if(prefs11().cards.includes(k))return full;
 return `<details class="compact11" ${expanded?"open":""}><summary><small>${E.primaryRole(p)}</small><b>${esc(p.name)}</b><span aria-label="Stärke ${p.rating}, Potenzial ${p.potential}" title="Stärke / Potenzial">${p.rating} / ${p.potential}</span><strong>${esc(last)}</strong></summary>${full}</details>`;
}
function guide11(){
 if(!tour11||!state||state.live||state.pendingCup||state.summer)return "";
 const p=E.preparation(state),i=state.round>tour11.round?4:!tour11.met?0:!p.trained?1:!p.checked?2:3;
 const lines=["Lerne deine Mannschaft kennen. Öffne Team und schau dir deine Spieler an.","Führe das Training durch. Erst danach weißt du, wer fit ist.","Prüfe deine Elf. Bestätige sie oder ändere sie unter Spieltag.","Simuliere die Partie oder starte das Live-Spiel.","Öffne deinen Spielbericht. Hier findest du Tore, Karten und Verletzungen."];
 const links=[["squad","Team ansehen"],["dashboard","Zum Training"],["dashboard","Zur Aufstellung"],["dashboard","Zum Anpfiff"],["fixtures","Zu den Ergebnissen"]];
 const at=page===links[i][0];
 return `<aside class="guide11"><button data-tour11="stop">${i===4&&matchSelection8?"Fertig":"Beenden"}</button><small>DEIN SPIELTAG · ${i+1}/5</small><p>${i===4&&matchSelection8?"Geschafft! Über Heute geht es zur nächsten Woche.":lines[i]}</p>${i===0&&at?'<button data-tour11="met">Weiter zum Training →</button>':!at?`<button data-page="${links[i][0]}">${links[i][1]} →</button>`:""}</aside>`;
}
function focus11(){
 if(!tour11||!app.querySelector)return;
 const p=E.preparation(state),el=app.querySelector(state.round>tour11.round?".own-report8 [data-match8]":!tour11.met?".guide11 button:last-child":!p.trained?'[data-action="run-training"]':!p.checked?'[data-action="check-xi"]':'[data-action="play"]');
 el?.classList.add("focus11");
}
function liveSheet11(l,match85,xi,q,bench){
 const modes=["Wechsel","Taktik","Motivation","Statistik"];
 return `<div class="fast11">${modes.map(k=>`<button data-fast11="${k}">${k}</button>`).join("")}</div>
 ${liveTab11?`<dialog class="sheet11" id="live11"><header><b>${liveTab11} · ${l.min}′</b><button data-close11="1">Zum Platz</button></header>${liveTab11==="Wechsel"?`<h3>Auswechslungen · ${l.out.length}/5</h3><div class="slots71"><label>Vom Platz<select id="exit71">${xi.map(p=>`<option value="${esc(p.id)}" ${p===q?"selected":""}>${E.off85(state,p.id)?"Verletzt · ":l.incidents?.some(e=>e.playerId===p.id)?"Gelb · ":""}${E.primaryRole(p)} · ${esc(p.name)} · ${p.fitness}%</option>`).join("")}</select></label><label>Einwechseln<select id="enter71">${bench.map(p=>`<option value="${esc(p.id)}">${E.primaryRole(p)} · ${esc(p.name)} · ${p.fitness}%</option>`).join("")||"<option>Kein Ersatz</option>"}</select></label></div><button class="secondary" data-live="swap" ${!bench.length||l.out.length>=5?"disabled":""}>Wechsel durchführen</button>`:liveTab11==="Taktik"?boardRC(match85)+planPanel():liveTab11==="Motivation"?speechPanel()+`<p>Die Halbzeitansprache ist in Minute 45 verfügbar. Einzelgespräche führst du zwischen den Spielen im Messenger.</p>`:`<h3>${l.hg} : ${l.ag}</h3>${(l.film?.stat||[]).map((a,i)=>`<p>${esc(l.film.names[i])} · ${a.shots} Schüsse · ${a.ok} von ${a.passes} Pässen · ${a.xg.toFixed(2)} xG</p>`).join("")||"Noch keine Spielszenen."}${ticker71(l.log)}`}</dialog>`:""}`;
}

function event11(d,b){
 if(d.style11&&choosing){style11=d.style11;render();return true}
 if(!state||launch||helpOpen)return false;
 if(d.fast11&&state.live){stop71();liveTab11=d.fast11;render();return true}
 if(d.close11){liveTab11=panel11="";render();return true}
 if(state.live||state.pendingCup)return false;
 if(d.settings11){panel11="settings";render();return true}
 if(d.style11||d.toggle11||d.tips11||d.hide11){
  const cfg=prefs11(),at=b.closest?.("dialog")?.scrollTop||0;
  if(d.style11&&d.style11!==cfg.style)applyStyle11(cfg,d.style11);
  if(d.toggle11){
    const list=cfg[d.toggle11],key=d.key;
    if(list.includes(key))list.splice(list.indexOf(key),1);else list.push(key);
  }
  if(d.tips11)cfg.tips=!cfg.tips;
  if(d.hide11)cfg.hidden.push(+d.hide11);
  save();render();const dlg=app.querySelector?.("#settings11");if(dlg)dlg.scrollTop=at;
  return true;
 }
 if(d.mode11){
  const cfg=prefs11();cfg.cards=cfg.cards.filter(k=>k!==d.mode11);
  if(+d.cards11)cfg.cards.push(d.mode11);save();render();return true;
 }
 if(d.tour11){
  panel11="";
  if(d.tour11==="stop")tour11=false;
  else{tour11={round:state.round,met:d.tour11==="met"};page="dashboard"}
  render();window.scrollTo(0,0);return true;
 }
 if(d.week11){
  const m=state.inbox.items.find(m=>m.id===+d.week11);if(m)for(const x of state.inbox.items)if(x.clubId===state.clubId&&x.category==="medizin"&&x.season===m.season&&x.round===m.round&&!urgent11(x))x.read=true;
  save();render();return true;
 }
 if(d.delegate11){
  const cfg=prefs11();
  const pending=cfg.duties.filter(k=>cfg.key!==[state.clubId,state.season,state.round].join("/")||!cfg.done.includes(k));
  if((pending.includes("contracts")||pending.includes("scout"))&&!confirm("Trainerstab beauftragen? "+(pending.includes("contracts")?"Ein Stammvertrag kann um zwei Jahre verlängert werden (maximal 15 % Gehaltsplus). ":"")+(pending.includes("scout")?"Scouting kostet bis zu "+money(E.scoutCost(state))+".":"")))return true;
  try{const log=E.delegate11(state);notice=log.find(m=>m.includes("Raus ·"))||"Aufgaben erledigt. Details im Trainerbericht.";save()}catch(err){notice=err.message}
  render();window.scrollTo(0,0);return true;
 }
 if(d.tiplink11&&d.page==="career")careerTab="mentor";
 if(d.msg11){inboxOpen=false;page="hub";areaRC=2;chatSearch5="";openChat5(d.msg11);return true}
 if(d.page==="settings"){panel11="settings";render();return true}
 if(d.next11){matchSelection8=null;page=state.summer?"summer":"dashboard";tour11=false;notice="";render();window.scrollTo(0,0);return true}
 return false;
}
function show11(id){
 const dlg=app.querySelector?.("#"+id);if(!dlg)return;
 dlg.addEventListener("cancel",e=>{e.preventDefault();liveTab11=panel11="";render()});
 dlg.showModal();
}

function sectionNav11(){
 const sections={squad:["squad","training","personnel"],training:["squad","training","personnel"],personnel:["squad","training","personnel"],tactics:["tactics","fixtures","league","cups"],fixtures:["tactics","fixtures","league","cups"],league:["tactics","fixtures","league","cups"],cups:["tactics","fixtures","league","cups"],market:["market","scouting"],scouting:["market","scouting"]};
 const list=sections[page];if(!list||matchSelection8&&page==="fixtures")return "";
 return `<nav class="tabs11">${list.map(k=>`<button data-page="${k}" aria-pressed="${page===k}">${({tactics:"Vorbereitung",squad:"Kader",personnel:"Jugend & Stab",fixtures:"Ergebnisse"})[k]||nav.find(x=>x[0]===k)[1]}</button>`).join("")}${page==="fixtures"?tabRC(1):""}</nav>`;
}

function newsBell(){
  const unread=state.inbox.items.filter(urgent11).length,items=state.inbox.items.filter(x=>inboxFilter==="focus"?urgent11(x):inboxFilter==="all"||inboxFilter==="unread"&&!x.read||x.category===inboxFilter);
  const badge=unread?`<span class="inbox-badge">${unread>99?"99+":unread}</span>`:"";
  return `<div class="inbox-shell"><button class="inbox-bell" data-inbox-action="toggle" aria-expanded="${inboxOpen}" aria-label="Nachrichten, ${unread} wichtig">${glyph90("M4 17H20L18 14V10Q18 4 12 4T6 10V14ZM10 20Q12 23 14 20M12 2V4")}${badge}</button>
    ${inboxOpen?`<section class="inbox-popover" id="inbox-panel" aria-label="Nachrichten"><div class="inbox-head"><div><h2>Nachrichten</h2><small>${unread} wichtig · ${E.unreadCount(state)} ungelesen</small></div><div class="actions"><button class="text-btn" data-inbox-action="readall" ${E.unreadCount(state)?"":"disabled"}>Alle gelesen</button><button class="secondary inbox-close" data-inbox-action="close" aria-label="Nachrichten schließen">×</button></div></div>
    ${!state.live&&!state.pendingCup?'<button data-page="chat">Alle Nachrichten im Messenger →</button>':""}<div class="inbox-filter"><label for="inbox-filter">Anzeigen</label><select id="inbox-filter">${selectOpts({focus:"Jetzt wichtig",all:"Alle Nachrichten",unread:"Nur ungelesen",...E.INBOX_CATEGORIES},inboxFilter)}</select></div>
    <div class="inbox-list">${inboxFilter==="focus"?week11():""}${items.length?items.map(x=>`<button data-inbox-id="${x.id}" class="inbox-message ${x.read?"read":"unread"}"><span class="inbox-meta"><span class="inbox-category ${x.category}">${esc(E.INBOX_CATEGORIES[x.category])}</span><small>S${x.season} · ST ${x.round}</small>${x.read?"":'<i aria-label="Ungelesen"></i>'}</span><strong>${esc(x.title)}</strong><span class="inbox-body">${esc(x.body)}</span><small class="inbox-link">${state.live||state.pendingCup?"Als gelesen markieren":"Ansehen →"}</small></button>`).join(""):'<p class="inbox-empty">Keine weiteren Nachrichten in dieser Ansicht.</p>'}</div></section>`:""}</div>`;
}
function inboxClick(d){
  if(!d.inboxAction&&!d.inboxId)return false;
  if(d.inboxId){const x=E.readMessage(state,Number(d.inboxId));if(x){save();if(!state.live&&!state.pendingCup){
    inboxOpen=false;page=x.page;
    if(x.page==="career")careerTab=x.title==="Titelgewinn"?"history":x.title.startsWith("Mentoring")?"mentor":x.title.includes("Trainerangebot")||x.title.includes("Bewerbung")?"jobs":"board";
    if(x.page==="private")privateTab=x.category==="privat"?"family":"contract";
    if(x.page==="scouting")scoutTab="Berichte";
    if(x.page==="market")marketTab="Historie";
    const found=x.playerId&&E.findPlayer(state,x.playerId);
    if(found&&found.t.id===state.clubId){profileBack=x.page;profileId=x.playerId;page="profile";}
    window.scrollTo(0,0);
  }}}else if(d.inboxAction==="toggle"){inboxOpen=!inboxOpen;}
  else if(d.inboxAction==="close")inboxOpen=false;
  else if(d.inboxAction==="readall"){E.readAllMessages(state);save();}
  render();return true;
}
function showNotice(){return notice?`<div class="notice" role="status">${esc(notice)}<button data-action="dismiss" aria-label="Meldung schließen">×</button></div>`:"";}
// RC6 · Menüs und Orientierung
const groups6=[
 ["Spielbetrieb",["fixtures","league","cups","summer"]],
 ["Mannschaft",["training","personnel","scouting"]],
 ["Verein",["chat","business","fans","office"]],
 ["Manager",["career","private"]]
];
const paths6={
 dashboard:"M3 10L12 3L21 10V21H15V14H9V21H3Z",
 fixtures:"M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7M8 14H11M14 14H17M8 17H11",
 league:"M3 20V10H9V20M9 20V4H15V20M15 20V14H21V20H3",
 cups:"M7 4H17V10Q17 16 12 16Q7 16 7 10ZM7 6H3Q3 12 7 12M17 6H21Q21 12 17 12M12 16V21M8 21H16",
 summer:"M12 7A5 5 0 1 1 12 17A5 5 0 1 1 12 7M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5",
 squad:"M9 4a4 4 0 1 1 0 8a4 4 0 1 1 0-8M2 21Q2 14 9 14Q16 14 16 21M16 5Q22 8 16 12M17 15Q22 16 22 21",
 tactics:"M3 5H21V19H3ZM12 5V19M12 9A3 3 0 1 1 12 15A3 3 0 1 1 12 9M3 10H6V14H3M21 10H18V14H21",
 training:"M2 13H6L10 4L14 20L18 11H22",
 personnel:"M2 9L12 4L22 9L12 14ZM6 12V17Q12 21 18 17V12M22 9V16",
 scouting:"M10 3A7 7 0 1 1 10 17A7 7 0 1 1 10 3M15 15L21 21M7 10H13M10 7V13",
 market:"M3 7H21L16 2M21 17H3L8 22",
 hub:"M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
 chat:"M3 4H21V17H10L4 21V17H3ZM8 9H16M8 13H13",
 business:"M3 7V19Q3 21 5 21H21V7H3L17 3V7M21 12H15V16H21",
 fans:"M3 9L18 4V19L3 15ZM6 16L7 21H11L10 17M21 9V14",
 office:"M2 9L12 3L22 9ZM5 12V18M12 12V18M19 12V18M3 21H21",
 career:"M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z",
 private:"M12 21L3 12Q-1 1 9 4L12 7L15 4Q25 1 21 12Z",
 profile:"M12 3A5 5 0 1 1 12 13A5 5 0 1 1 12 3M3 22Q3 15 12 15Q21 15 21 22"
};
const keywords6={personnel:"Jugendakademie Mitarbeiter Trainerstab",training:"Gesundheit Sperren Verletzungen Trainingslager",office:"Speichern Spielstand Schwierigkeit Offline Daten",career:"Mentor Jobs Trainer Vorstand",business:"Finanzen Sponsor Budget Geld Tickets",private:"Gehalt Konto Familie Besitz",hub:"Kalender Depot Trainer Speicher",chat:"Kabine Nachrichten",league:"Tabelle Historie",cups:"Pokalwettbewerbe",fans:"FanZone Pressekonferenz"};
function menu6(){
 const active=page==="hub"&&areaRC===2?"chat":page;
 return `<dialog id="menu90" aria-label="Alle Bereiche">
 <header><div class="panel-head"><h2>Alle Bereiche</h2><button data-menu="close" aria-label="Schließen">${glyph90("M6 6L18 18M18 6L6 18")}</button></div>
 <label>${glyph90("M10 3A7 7 0 1 1 10 17A7 7 0 1 1 10 3M15 15L21 21")}<input type="search" id="find6" placeholder="Bereich suchen" aria-label="Bereich suchen"></label></header>
 ${groups6.map(([label,ids])=>`<section><h3>${label}</h3><div class="areas90">${ids.map(id=>`<button data-page="${id}" ${active===id?'aria-current="page"':""}>${glyph90(paths6[id])}${nav.find(v=>v[0]===id)[1]}</button>`).join("")}</div></section>`).join("")}
 <p hidden>Kein Bereich gefunden.</p><button data-settings11="1">Spielstil &amp; Übersicht</button><button data-help="index-open">Tutorial &amp; Spielhilfe</button><button data-action="home">Hauptmenü & Spielstand</button></dialog>`;
}
function filterMenu6(input){
 const dialog=input.closest("dialog"),query=input.value.toLocaleLowerCase("de").trim();
 for(const btn of dialog.querySelectorAll("[data-page]"))btn.hidden=!(btn.textContent+" "+(keywords6[btn.dataset.page]||"")).toLocaleLowerCase("de").includes(query);
 for(const section of dialog.querySelectorAll("section"))section.hidden=!section.querySelector("button:not([hidden])");
 dialog.querySelector("p").hidden=!!dialog.querySelector("section:not([hidden])");
 dialog.scrollTop=0;
}
function shortcuts6(){
 const view=app.querySelector?.(".view6");
 if(!view?.querySelectorAll)return;
 const title=view.querySelector(".page-title");
 if(!title)return;
 const sections=[...view.querySelectorAll("section.panel")].filter(el=>el.querySelector("h2")&&!el.parentElement.closest("section.panel"));
 if(sections.length<2)return;
 const rail=document.createElement("nav");rail.className="jump6";rail.setAttribute("aria-label","Direkt zu");
 for(const section of sections){
  const btn=document.createElement("button"),h=section.querySelector("h2");
  btn.textContent=h.textContent.split(" · ")[0].replace("Individuelle Trainingspläne","Einzeltraining").replace("Mannschaftstraining","Team").replace("Verletzungen & Sperren","Ausfälle").replace("Dein Trainerstab","Trainerstab");
  btn.onclick=()=>{h.tabIndex=-1;h.focus({preventScroll:true});section.scrollIntoView({block:"start"})};
  rail.append(btn);
 }
 title.after(rail);
}
let detailed6=false,planSearch6="";
function filterTraining6(input){
    const rows=app.querySelectorAll(".training-table tbody tr");
    for(const row of rows)row.hidden=!row.cells[0].textContent.toLowerCase().includes(input.value.toLowerCase().trim());
    app.querySelector("#count6").textContent=Array.from(rows).filter(r=>!r.hidden).length+" / "+rows.length;
}

function screen6(views){
 const content=views[page](),extra=extrasRC();
 if(["squad","tactics","private","market"].includes(page)||page==="dashboard"&&!state.summer||page==="hub"&&areaRC===2)return extra+content;
 return `<div class="view6" data-area="${page}">${page==="profile"?content+extra:extra+content}${page==="hub"?"":'<button class="top6" data-top6="1">Nach oben ↑</button>'}</div>`;
}


function title(label,sub="",extra=""){return `<div class="page-title"><div>${!dbOpen&&paths6[page]?`<span class="section6">${glyph90(paths6[page])} ${groups6.find(g=>g[1].includes(page))?.[0]||"Mannschaft"}</span>`:""}<h1>${label}</h1>${sub?`<p>${sub}</p>`:""}</div>${extra}</div>`;}
function mainAction(){return state.summer||state.round===34?`<button class="primary" data-page="summer">Zur Saisonvorbereitung <span>→</span></button>`:`<button class="primary" data-action="play">Spieltag simulieren <span>→</span></button>`;}
function score(g){return g.hg===null?"–":g.hg+" : "+g.ag;}
function matchPenalty(g){return g.penalties?`<small class="shootout">i. E. ${g.penalties.join(":")}</small>`:"";}
function matchup(g){return `<div class="matchup"><div>${icon(team(g.home),"big")}<strong>${esc(team(g.home).name)}</strong></div><div class="match-score">${score(g)}${matchPenalty(g)}</div><div>${icon(team(g.away),"big")}<strong>${esc(team(g.away).name)}</strong></div></div>`;}
function table(rows, compact=false,division=null,offset=0){
  return `${compact?"":`<button class="details6" data-detail6="1" aria-pressed="${detailed6}">${detailed6?"Kompakte Tabelle":"Alle Spalten anzeigen"}</button>`}<div class="table-wrap"><table class="standings ${compact||detailed6?"":"brief6"}"><thead><tr><th>Pl.</th><th>Verein</th><th>Sp.</th>${compact?"":"<th>S</th><th>U</th><th>N</th><th>Tore</th>"}<th>Differenz</th><th>Pkt.</th></tr></thead><tbody>${rows.map((t,i)=>`<tr class="${t.id===state.clubId?"own":""}"><td class="position ${!compact&&division>1&&i<2?"promotion":!compact&&division&&division<3&&i>=16?"relegation":""}">${offset+i+1}</td><td><div class="teamname">${icon(t)}<span>${esc(t.name)}</span></div></td><td>${t.played}</td>${compact?"":`<td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf}:${t.ga}</td>`}<td>${fmt(t.gd)}</td><td class="points">${t.pts}</td></tr>`).join("")}</tbody></table></div>`;
}
function shield2(t){
 const color=esc(t.color),shape=t.id%3;
 const f=shape===0?"M6 7L36 3L66 7V38Q66 63 36 76Q6 63 6 38Z":shape===1?"M36 4A32 36 0 1 1 35.99 4Z":"M4 13L36 3L68 13L64 54L36 76L8 54Z";
 return `<svg class="shield2" aria-hidden="true" viewBox="0 0 72 80"><path d="${f}" fill="${color}" stroke="#fff" stroke-width="3"/><path d="${f}" fill="none" transform="translate(4 4) scale(.89)" stroke="#fff" stroke-width="1.5"/><path d="M36 9l2 5 6 .5-4.5 4 1 5-4.5-3-5 3 1-5-4-4 6-.5Z" fill="#fff"/><path d="M22 51L25 56L25 51ZM29 51V60L34 64V51ZM38 51V64L43 60V51ZM47 51V56L50 51Z" fill="white"/><rect x="7" y="26" width="58" height="22" rx="3" fill="#101e20" fill-opacity=".85"/><text x="36" y="43" fill="white" text-anchor="middle" font-size="${t.short.length>3?13:18}" font-weight="900" font-style="italic">${esc(t.short)}</text></svg>`;
}
function home2(){
 const c=club(),s=state;
 return `<header class="head2"><button data-action="home" aria-label="Hauptmenü">${shield2(c)}<span>${esc(c.name)}<small>${esc(E.leagueName(c.division))} · Saison ${s.season} · ${s.round}/34</small></span></button><button data-rc="tab" data-v="4" aria-label="Suche">${glyph90("M19 11A8 8 0 1 1 3 11A8 8 0 1 1 19 11M17 17L22 22")}</button>${helpButton()}${newsBell()}</header>`;
}
function matchday2(c,g,prep,odds){
 const s=state,x=s.plus,done=Number(prep.checked)+Number(prep.trained),fitness=Math.round(c.squad.filter(p=>s.lineup.includes(p.id)).reduce((v,p)=>v+p.fitness,0)/(s.lineup.length||1));
 const side=t=>`<div>${shield2(t)}<b>${esc(t.name)}</b></div>`;
 const task=(ok,name,info,path,page,action,label)=>`<div class="task2"><button data-page="${page}"><i>${glyph90(ok?"M4 12L9 17L20 6":path)}</i><span>${name}<small>${esc(info)}</small></span></button><button ${action?'data-action="'+action+'"':'data-page="'+page+'"'}>${label}</button></div>`;
 const chance=odds?Math.round(100*odds.chance):0;
 return `<div class="day2" aria-label="Managerzentrale">
 <article class="stadium2">
 <div class="time2"><b>${g.home===c.id?"Heimspiel":"Auswärtsspiel"}</b><button data-page="fixtures">${glyph90("M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7")} Spielplan</button></div>
 <h1>${s.round+1}. SPIELTAG</h1>
 <div class="sides2">${side(team(g.home))}<em>VS</em>${side(team(g.away))}</div>
 ${odds?`<div class="odds2" aria-label="Siegchance in der Liga"><span>Siegchance</span><i><b style="width:${chance}%"></b></i><strong>${chance} %</strong></div>`:"Startelf unvollständig"}
 </article>
 <section class="prep2">
 <div class="check2"><h2>Vorbereitung</h2><span aria-label="${done} von 2 erledigt">${done} / 2</span></div>
 ${task(prep.trained,"Training",prep.trained?"Abgeschlossen":E.TRAINING_FOCI[s.training.focus]+" · "+E.INTENSITIES[s.training.intensity],"M3 8V16M6 5V19M18 5V19M21 8V16M6 12H18","training",s.trained?"":"run-training",s.trained?"Bericht":"Trainieren")}
 ${task(prep.checked,"Aufstellung",s.formation+" · "+s.lineup.length+"/11 Spieler","M8 3L2 6L4 12L7 11V21H17V11L20 12L22 6L16 3Q12 10 8 3Z","tactics",odds&&!prep.checked?"check-xi":"",odds&&!prep.checked?"Bestätigen":"Bearbeiten")}
 ${delegatePanel11()}
 <p>${!odds?"Wähle elf einsatzbereite Spieler.":prep.limited?"Ohne Vorbereitung höchstens 30 % · regulär "+Math.round(odds.normal*100)+" %":"Gegner spielt voraussichtlich "+esc(odds.opponentTactic.toLowerCase())+". Live-Spiel freigeschaltet."}</p>
 <div class="play2">${odds?`<button data-action="play" aria-label="Spieltag simulieren">Simulieren ${glyph90("M4 6L12 12L4 18ZM12 6L20 12L12 18Z")}</button><button data-live="start" ${prep.limited?"disabled":""}>${glyph90(prep.limited?"M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10":"M6 4L20 12L6 20Z")} Live-Spiel</button>`:'<button data-page="tactics">Startelf wählen</button>'}</div>
 </section></div>
 ${cupShortcut()}`;
}

function dashboard(){
  if(state.summer||state.round===34)return summerPage();
  const c=club(),g=E.nextGame(state),prep=E.preparation(state),odds=E.forecast(state),b=E.boardStatus(state);
  return home11(c,g,prep,odds,b);
}
function summerPage(){
  const c=club(),p=E.summerPlan(state),summer=state.summer,review=summer?.phase==="review"||state.round===34,active=summer?.phase==="prep";
  if(!review&&!active)return title("Saisonvorbereitung","Nach dem 34. Spieltag")+
    `<section class="panel progress6"><h2>${34-state.round} Spieltage bis zur Sommerpause</h2><progress max="34" value="${state.round}"></progress><p>${club().squad.filter(q=>q.until===state.season&&!q.emergency).length} auslaufende Verträge im Kader</p><button data-page="squad">Kader prüfen →</button></section>`+
    `<section class="panel"><h2>Die nächste Sommerpause</h2><p>Am Saisonende kannst du auslaufende Verträge prüfen. Anschließend stehen drei Vorbereitungswochen mit Kaderplanung, Training, Scouting und Trainingslager bereit.</p><button class="secondary" data-page="dashboard">Zur Managerzentrale</button></section>`;
  const targetSeason=state.season+Number(review),week=active?summer.week:0,prepared=E.preparation(state),campDone=active&&state.training.campSeason===state.season;
  const label=i=>i===0?"Vertragsprüfung":"Woche "+i;
  const next=E.nextGame(state);
  const progress=`<div class="summer-steps" aria-label="Ablauf der Sommerpause">${Array.from({length:E.SUMMER_WEEKS+1},(_,i)=>`<div class="${i===week?"current":i<week?"complete":""}"><small>${i===week?"Aktuell":i<week?"✓ Erledigt":"Geplant"}</small><b>${label(i)}</b></div>`).join("")}</div>`;
  const playerRow=(q,retire=false)=>`<div class="summer-player"><div>${playerLink(q)}<small>${POS_LABEL[q.pos]} · ${q.age} Jahre · Stärke ${q.rating}</small></div><div>${retire?"Karriereende":money(q.wage)+" / Spieltag"}</div>${retire?"":`<button class="secondary" data-summer-renew="${esc(q.id)}">+2 Jahre verlängern</button>`}</div>`;
  const contracts=review?`<section class="panel"><div class="panel-head"><h2>Auslaufende Verträge</h2><span>${p.expiring.length} offen</span></div>${p.expiring.length?p.expiring.map(q=>playerRow(q)).join(""):"<p>Alle weiter aktiven Spieler haben einen Vertrag für die kommende Saison.</p>"}${p.retiring.length?`<h3 class="summer-subhead">Voraussichtliches Karriereende</h3>${p.retiring.map(q=>playerRow(q,true)).join("")}`:""}<p class="footnote">Nicht verlängerte Verträge enden beim Saisonwechsel. Abgänge werden wie bisher zunächst durch Nachwuchsspieler ersetzt.</p></section>`:"";
  const requirements={};for(const role of E.formationRows(state.formation).flatMap(r=>r.roles))requirements[role]=(requirements[role]||0)+1;
  const retained=p.players.filter(q=>!p.retiring.includes(q)&&!p.expiring.includes(q));
  const detailRoles=`<h3 class="summer-subhead">Positionen der Startelf</h3><p class="footnote">Spieler mit mindestens 80 % Vertrautheit auf dieser Position. Flexible Spieler können in mehreren Zeilen erscheinen.</p><div class="summer-role-depth">${Object.entries(requirements).map(([role,need])=>{const have=retained.filter(q=>q.pos===E.ROLE_DEFS[role].group&&E.positionFamiliarity(q,role)>=80).length;return `<button data-summer-market="${role}" title="Transfermarkt: ${esc(E.ROLE_DEFS[role].name)}"><b>${role}</b><span>${esc(E.ROLE_DEFS[role].name)}</span><strong class="${have<need?"summer-gap":"good-text"}">${have} / ${need}</strong></button>`}).join("")}</div>`;
  const roster=`<section class="panel"><div class="panel-head"><h2>Kaderplanung · ${esc(state.formation)}</h2><button class="text-btn" data-page="tactics">Formation ändern →</button></div><p>${review?"Prognose nach Vertragsende (ohne Nachwuchs-Ersatz)":"Empfohlene Kaderbreite für deine derzeitige Formation. Eine Orientierung, kein Muss."}</p><div class="summer-depth">${p.depth.map(d=>`<article><div><span class="position-tag ${d.pos}">${d.pos}</span><b>${d.retained} / ${d.target}</b></div><h3>${POS_LABEL[d.pos]}</h3><div class="meter"><i style="width:${Math.min(100,d.retained/d.target*100)}%"></i></div><small class="${d.missing?"summer-gap":"good-text"}">${d.missing?d.missing+" zusätzliche Spieler empfohlen":"Gut besetzt"}</small><small>${d.best?"Beste Stärke: "+d.best.rating:"Kein Spieler bleibt"}</small><button class="text-btn" data-summer-market="${d.pos}">Verstärkung suchen →</button></article>`).join("")}</div>${detailRoles}<div class="actions summer-links"><button class="primary" data-page="market">Transfermarkt →</button><button class="secondary" data-page="squad">Mannschaft</button><button class="secondary" data-page="scouting">Scouting</button></div></section>`;
  const prepPanel=active?`<section class="panel"><div class="panel-head"><h2>Trainingswoche ${week}</h2><span>Ø Fitness ${p.fitness} %</span></div><div class="prep-row"><button data-page="training"><i class="${state.trained?"done":""}">${state.trained?"✓":"○"}</i><span><b>Mannschaftstraining</b><small>${E.TRAINING_FOCI[state.training.focus]} · ${E.INTENSITIES[state.training.intensity]}</small></span></button><button class="secondary" ${state.trained?'data-page="training"':'data-action="run-training"'}>${state.trained?"Bericht":"Trainieren"}</button></div><div class="prep-row"><button data-page="tactics"><i class="${prepared.checked?"done":""}">${prepared.checked?"✓":"○"}</i><span><b>Startelf für den Saisonstart</b><small>${state.lineup.length}/11 · ${state.formation}</small></span></button><button class="secondary" data-page="tactics">Planen</button></div><div class="prep-row"><button data-page="scouting"><i>⌕</i><span><b>Scouting</b><small>${state.scouting.jobs.length} Aufträge · ${state.scouting.reports.length} Berichte</small></span></button><button class="secondary" data-page="scouting">Öffnen</button></div><p class="footnote">Mit jeder Woche erholt sich dein Kader und die laufenden Scouts arbeiten weiter. Keine Ligaspiele oder Gehaltsabrechnungen während der Sommerpause.</p></section>`:"";
  const camps=active?`<section class="panel camp-panel"><div class="panel-head"><h2>Trainingslager</h2><span>${campDone?"✓ Abgeschlossen":"Optional · 1 pro Saison"}</span></div>${campDone?reportPanel(state.training.lastCamp,"Dein Trainingslager"):`<div class="camp-grid">${Object.entries(E.CAMPS).map(([id,camp])=>`<article><h3>${esc(camp.name)}</h3><p>${esc(camp.description)}</p><strong>${money(camp.cost)}</strong><button class="secondary" data-camp="${id}" ${c.budget<camp.cost?"disabled":""}>Buchen</button></article>`).join("")}</div>`}<p class="footnote">Das Lager belastet dein Vereinsbudget und wirkt sofort auf die aktuell im Kader befindlichen Spieler. Es verbraucht das Trainingslager der neuen Saison.</p></section>`:"";
  const action=review?'<button class="primary" data-action="nextseason">Vorbereitung beginnen →</button>':`<button class="primary" data-action="summer-advance">${week===E.SUMMER_WEEKS?"Saison starten →":"Nächste Woche →"}</button>`;
  return title("Saisonvorbereitung",esc(c.name)+" · Auf dem Weg in Saison "+targetSeason)+
    `${progress}<section class="panel summer-hero"><div><h2>${review?"Zeit für deine Kaderentscheidungen":week===E.SUMMER_WEEKS?"Endspurt vor dem Saisonstart":"Sommerpause · Woche "+week+" von "+E.SUMMER_WEEKS}</h2><p>${review?"Prüfe Verträge und Kader, bevor Aufstieg, Abstieg und die neue Spielzeit verarbeitet werden.":next?"Erster Ligagegner: "+esc(team(next.home===c.id?next.away:next.home).name)+". Plane deinen Kader und die Vorbereitung in deinem Tempo.":"Plane die kommende Saison."}</p></div>${action}</section>
    <div class="hub-links summer-stats"><div><small>Vereinsbudget</small><strong>${moneyShort(c.budget)}</strong></div><div><small>Spieler ${review?"aktuell":"im Kader"}</small><strong>${p.players.length}</strong></div><div><small>Ø Alter</small><strong>${p.averageAge} Jahre</strong></div><div><small>Spielergehälter / Spieltag</small><strong>${moneyShort(p.salary)}</strong></div></div>
    ${contracts}${roster}${prepPanel}${camps}${active&&state.training.lastReport?reportPanel(state.training.lastReport,"Letzter Trainingsbericht"):""}<div class="summer-end">${action}</div>`;
}
function hierarchy85(){
  const {captain,leaders,order}=E.hierarchy(state);
  return `<section class="panel room85"><div class="panel-head"><h2>Kabinenhierarchie</h2><button class="text-btn" data-page="tactics">Kapitän festlegen →</button></div>
    <div class="roomgrid85">${[captain,...leaders].filter(Boolean).map(p=>`<article><small>${p===captain?"Kapitän":"Führungsspieler"} · ${E.influence(p)}/100</small>${playerLink(p)}<span>${E.personality(p)[0]}</span></article>`).join("")}</div>
    <p>Ein Gespräch mit dem Kapitän kann die Moral aller Mitspieler um einen Punkt verändern. Führungsspieler beeinflussen ihre Positionsgruppe. Alter, Einsätze, Persönlichkeit und Moral bestimmen den Einfluss.</p>
    <details><summary>Alle Spieler nach Einfluss</summary>${order.map(p=>`<div class="line71">${playerLink(p)}<small>${E.personality(p)[0]} · ${E.influence(p)}/100</small></div>`).join("")}</details></section>`;
}
function strategy85(){
  const a=E.analysis85(state),plans=state.coach.saved??[];
  const preset=k=>E.STRATEGIES[k][2].every((v,i)=>state.coach.plan[Object.keys(E.PLAN)[i]]===v);
  return `<div class="strategy85">${a?`<details ${state.live?"":"open"}><summary>Gegneranalyse · ${esc(a.name)}</summary>
  <div class="line71"><b>${a.tactic} · 4-4-2</b><span>Form ${a.form.join(" ")||"–"}</span></div>
  <div class="effect82">${[["Tempo Sturm",a.speed],["Passspiel MF",a.passing],["Kopfball Abwehr",a.air],["Tempo Abwehr",a.defSpeed]].map(([k,v])=>`<div><small>${k}</small><b>${v||"–"}</b></div>`).join("")}</div>
  <p>Abschlussstärkster Feldspieler · ${esc(a.danger)}<br>Schiedsrichter · ${a.ref.name} (${a.ref.style})</p>
  <div class="advice85"><p>${a.advice[1]}</p><button class="text-btn" data-preset85="${a.advice[0]}">${E.STRATEGIES[a.advice[0]][0]} übernehmen →</button></div></details>`:""}
  <div class="planbuttons85">${Object.entries(E.STRATEGIES).map(([k,[name,desc]])=>`<button class="secondary ${preset(k)?"selected":""}" title="${desc}" data-preset85="${k}">${name}</button>`).join("")}</div>
  <details><summary>Eigene Spielpläne speichern und laden</summary><p>Gespeichert werden die sechs Anweisungen und die Spielausrichtung. Formation und Startelf bleiben beim Laden erhalten.</p>
  ${[0,1,2].map(i=>`<div class="line71"><span>Plan ${i+1} · ${plans[i]?esc(plans[i].name):"frei"}</span><div class="planbuttons85"><button class="text-btn" data-save85="${i}">Speichern</button><button class="secondary" data-load85="${i}" ${plans[i]?"":"disabled"}>Laden</button></div></div>`).join("")}</details></div>`;
}
function strategyClick85(d){
  if(!d.preset85&&d.save85===undefined&&d.load85===undefined)return false;
  stop71();const c=state.coach;
  if(d.preset85){E.useStrategy(state,d.preset85);notice=E.STRATEGIES[d.preset85][1];}
  else if(d.save85!==undefined){
    const i=+d.save85;c.saved??=[null,null,null];
    const name=window.prompt("Name des Spielplans",c.saved[i]?.name??"Plan "+(i+1));
    if(name?.trim()){c.saved[i]={name:name.trim().slice(0,32),plan:{...c.plan},tactic:state.tactic};notice="Spielplan gespeichert.";}
  }else{
    const x=c.saved[+d.load85];c.plan={...x.plan};state.tactic=x.tactic;notice="Spielplan geladen · "+x.name;
    if(state.live)state.live.log.unshift({min:state.live.min,text:notice});
  }
  save();render();return true;
}
function liveStatus85(g,plans=E.matchPlan(state,g)){
  const l=state.live,ref=E.referee(state,g),ev=l.incidents??[];
  const count=id=>plans.find(x=>x.team.id===id).ids.filter(pid=>!E.off85(state,pid)).length;
  return `<div class="line71"><small>${ref.name} · ${ref.style}</small><b>${count(g.home)} gegen ${count(g.away)}</b></div>
  ${ev.filter(e=>e.teamId===state.clubId&&state.lineup.includes(e.playerId)&&e.type!=="yellow").map(e=>`<div class="urgent85">${esc(e.name)} · ${esc(e.detail)}${e.type==="injury"?`<button data-replace85="${esc(e.playerId)}" class="text-btn">Ersatz wählen →</button>`:""}</div>`).join("")}`;
}
function coachingPanel(){
  const c=state.coach,players=E.regularSquad(club()).slice().sort((a,b)=>a.morale-b.morale);
  return `<section class="panel staff82"><div class="panel-head"><h2>Stimmung im Kader</h2><span>Ø Moral ${Math.round(players.reduce((n,q)=>n+q.morale,0)/players.length)} / 100</span></div>
  <div class="staff82-list">${players.slice(0,4).map(q=>`<button data-msg11="${esc(q.id)}"><span>${esc(q.name)}</span><b>${q.morale}</b><i style="width:${q.morale}%"></i><small>${c.talks.includes(q.id)?"Gespräch geführt":"Einzelgespräch →"}</small></button>`).join("")}</div>
  <p>Die vier niedrigsten Moralwerte im Kader. Für alle anderen Spieler öffne das Profil. Noch ${3-c.talks.length} Gespräche bis zum nächsten Spieltag.</p>
  ${speechPanel()}${c.history.length?`<details><summary>Letzte Gespräche</summary>${c.history.map(h=>`<p>${esc(h)}</p>`).join("")}</details>`:""}</section>`;
}
function oneToOne(p){
  const c=state.coach,done=c.talks.includes(p.id)||p.lastChat===E.careerClock(state);
  return `<section class="panel staff82"><div class="panel-head"><h2>Einzelgespräch</h2><span>Moral ${p.morale} / 100 · Fitness ${p.fitness} %</span></div><p><b>${E.personality(p)[0]} · Einfluss ${E.influence(p)}/100</b> · ${E.personality(p)[1]}</p><p>Rückhalt hilft bei Verletzung, Sperre oder niedriger Moral. Lob wirkt bei eingesetzten Spielern glaubwürdiger. Mehr Druck kann müde oder unsichere Spieler demotivieren.</p>
    <div class="actions">${Object.entries(E.TALKS).map(([k,label])=>`<button class="secondary" data-talk82="${k}" data-person82="${esc(p.id)}" ${done||c.talks.length>=3||state.round>=34?"disabled":""}>${label}</button>`).join("")}</div>
    <small>${done?"Gespräch bereits geführt":(3-c.talks.length)+" von 3 Gesprächen übrig"} · maximal eines pro Spieler und Spieltag</small></section>`;
}
function speechPanel(){
  const live=state.live,used=live?live.halfTalk:state.coach.speech;
  if(live&&live.min!==45)return '<small>Bei 45′ kannst du in der Halbzeit eine Ansprache halten.</small>';
  if(!live&&(state.summer||state.pendingCup))return "";
  return `<div class="speech82"><h3>${live?"Halbzeitansprache":"Mannschaftsansprache"}</h3>${used?`<p>Gehalten · ${esc(E.SPEECH[used])}</p>`:`<p>Druck nehmen hilft bei niedriger Moral${live?" und bei Rückstand":""}. Eine Siegforderung braucht ein fittes, selbstbewusstes Team. Vertrauen stärkt die Startelf.</p><div class="actions">${Object.entries(E.SPEECH).map(([k,label])=>`<button class="secondary" data-speech82="${k}">${label}</button>`).join("")}</div>`}</div>`;
}
function planPanel(){
  const c=state.coach,l=state.live,g=l?E.liveGame(state):state.pendingCup?E.pendingCupGame(state):E.nextGame(state);
  const opp=g?team(g.home===state.clubId?g.away:g.home):null;
  const e=E.tacticalEffect(state,opp),num=n=>(n>0?"+":"")+n.toLocaleString("de-DE",{maximumFractionDigits:1});
  const f=Object.keys(E.FORMATIONS);if(!f.includes(state.formation))f.push(state.formation);
  const stats=E.validateLineup(state)?`<div class="effect82">${[["Angriff",num(e.att)],["Abwehr",num(e.def)],["Fitnesskosten",num(e.cost)],["Kartenrisiko",["Geringer","Normal","Höher"][c.plan.risk]]].map(([n,v])=>`<div><small>${n}</small><b>${v}</b></div>`).join("")}</div>`:"<p>Für die Einschätzung fehlen Spieler in der Startelf.</p>";
  return `<section class="panel plan82"><div class="panel-head"><h2>${l?"Anweisungen":"Matchplan"}</h2><button class="text-btn" data-reset82="yes">Standardwerte</button></div>
  ${l?`<label>Formation · ${5-l.out.length} Wechsel übrig<select id="formation82">${selectOpts(Object.fromEntries(f.map(x=>[x,x])),state.formation)}</select></label>`:""}
  ${strategy85()}<div class="plan82-grid">${Object.entries(E.PLAN).map(([k,[name,...opts]])=>`<label>${name}<select id="plan82-${k}">${selectOpts(opts,String(c.plan[k]))}</select></label>`).join("")}</div>
  ${stats}<p class="footnote">Änderung gegenüber den Standardwerten${opp?" gegen "+esc(opp.name):""}. Fitnesskosten gelten für 90 Minuten. ${l?"Live-Änderungen pausieren das Spiel und gelten ab dem nächsten Abschnitt.":"Der Matchplan bleibt bis zur nächsten Änderung aktiv."}</p>
  <details><summary>Was passt zu meinem Team?</summary><p>Frühes Pressing kostet Kraft und braucht kurze Abstände zur Abwehr. Eine hohe Linie ist riskant gegen schnelle Stürmer. Breite Angriffe profitieren von Flanken, Direktspiel von Kopfballstärke. Für Kurzpässe und hohes Tempo zählt die Passqualität im Mittelfeld. Robuste Zweikämpfe helfen defensiv und erhöhen das Kartenrisiko.</p></details>
  ${l?speechPanel():""}</section>`;
}
function coachAction(d){
  if(!d.talk82&&!d.speech82&&!d.reset82)return false;
  stop71();
  try{
    if(d.talk82){const p=E.findPlayer(state,d.person82).p;if(p.lastChat===E.careerClock(state))throw Error("Heute schon gesprochen.");const before=p.morale;notice=E.motivate(state,d.person82,d.talk82);p.lastChat=E.careerClock(state);E.chatLine(state,p,E.TALKS[d.talk82],true);E.chatLine(state,p,p.morale>before?"Danke, das hilft mir.":p.morale<before?"Damit bin ich nicht einverstanden.":"Verstanden.");}
    if(d.speech82)notice=E.teamTalk(state,d.speech82);
    if(d.reset82){for(const k in E.PLAN)if(state.coach.plan[k]!==1)E.changePlan(state,k,1);notice="Matchplan zurückgesetzt.";}
    save();
  }catch(err){notice=err.message;}
  render();return true;
}

// RC4 · Gemeinsame Karten für den Kader und die Spielerbörse
let backScroll4=0,group4="Alle",find4="",status4="Alle";
function portrait4(p,t){
 let n=7;
 for(const c of p.id+p.name)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
 const skin=["#e5a377","#ba7851","#f2bc8e","#975a3c","#73432e","#f4cba3"][n%6];
 const hair=["#302422","#231e22","#663827","#38211c","#cd904e","#493633"][(n>>4&15)%6];
 const trim=["M20 33Q12 8 33 8Q55 3 59 20L54 35L51 21Q37 27 24 20Z","M19 36Q12 23 19 18Q15 9 27 10Q32 0 42 7Q52 4 54 12Q65 15 55 35L50 22Q34 17 24 24Z","M20 34Q14 15 25 12L19 9Q32 1 43 7Q61 6 55 33L50 19L24 25Z","M20 32Q14 9 37 9T55 32L52 22Q39 15 23 22Z","M20 34L18 17Q21 5 31 9Q35 2 44 8Q61 7 55 34L52 18L47 24L44 18L39 26L35 20L26 27L23 22Z"][(n>>>9)%5];
 return `<svg class="portrait4" viewBox="0 0 76 84" aria-hidden="true">
 <rect width="76" height="84" fill="${t.color}"/><path fill="#fff" opacity=".8" d="M0 0H76V84H0Z"/><path fill="${t.color}" opacity=".21" d="M0 77L58 0H76V14L20 84H0ZM35 84L76 30V42L44 84Z"/>
 <path fill="${skin}" d="M28 43H48V62H28Z"/><path opacity=".2" d="M28 44L48 47V51L28 59Z"/>
 <path fill="${t.color}" d="M0 84L5 67Q9 61 27 56L38 64L49 56Q69 61 71 67L76 84Z"/>
 <path fill="none" stroke="#fff" stroke-width="3" d="M25 57L38 66L51 57M7 67L21 60M55 60L69 67"/><path fill="#10232f" opacity=".25" d="M8 84L14 71L15 84M68 84L62 71L61 84"/>
 <path fill="#fff" d="M49 70H56V75L52 78L49 75Z"/>
 <g fill="${skin}"><ellipse cx="20" cy="35" rx="4" ry="6"/><ellipse cx="56" cy="35" rx="4" ry="6"/><path d="M20 25Q21 12 38 12T56 25L54 42Q48 54 38 54T22 42Z"/></g>
 <path d="M39 18L55 23L54 42Q49 53 38 54L44 45L41 40L38 38Z" opacity=".08"/>
 <path fill="${hair}" d="${trim}"/>${(n>>>14)%3===1?`<path fill="${hair}" opacity=".76" d="M21 34Q29 46 32 41H44Q50 44 55 34L53 45Q39 66 23 45Z"/>`:""}
 <g stroke="#362421" stroke-linecap="round" fill="none"><path stroke-width="2.2" d="M26 30L33 31M43 31L50 30M29 34V35M47 34V35"/><path opacity=".45" d="M38 35L36 39H39"/><path stroke-width="1.6" d="M33 44q5 ${(n>>>18)%5} 10 0"/></g></svg>`;
}
function identity4(p,t,buy=false){
 const role=E.primaryRole(p),star=buy?state.scouting.watchlist.includes(p.id):state.plus.bookmarks.includes(p.id);
 return `<header class="ident4">
 <button data-profile="${esc(p.id)}" aria-label="Profil von ${esc(p.name)}">${portrait4(p,t)}
 <span><small><b class="r4${p.pos}">${role}</b> ${p.age} Jahre</small><strong>${esc(p.name)}</strong>
 <small>${esc(buy?t.name:E.ROLE_DEFS[role].name)}</small></span></button>
 <button class="star4" ${buy?'data-watch="'+esc(p.id)+'"':'data-rc="fav" data-v="'+esc(p.id)+'"'} aria-label="${buy?"Merkliste":"Favorit"} · ${esc(p.name)}" aria-pressed="${star}">${glyph90(buy?"M6 3H18V21L12 17L6 21Z":"M12 2L15 8.5L22 9.5L17 14.5L18 22L12 18L6 22L7 14.5L2 9.5L9 8.5Z")}</button></header>`;
}
function skills4(p){
 return `<div class="skills4">${[["Stärke",p.rating],["Potenzial",p.potential],["Fitness",p.fitness],["Moral",p.morale]].map(([label,v],i)=>`<div><small>${label}</small><b>${v}${i===2?" %":""}</b><i><u style="width:${Math.max(0,Math.min(100,v))}%"></u></i></div>`).join("")}</div>`;
}
function summary4(label,stats){
 return `<div class="banner4"><h1>${label}</h1><div>${stats.map(([a,b])=>`<span><small>${a}</small><strong>${b}</strong></span>`).join("")}</div></div>`;
}
function search4(id,value,hint){
 return `<label class="search4">${glyph90("M19 11A8 8 0 1 1 3 11A8 8 0 1 1 19 11M17 17L22 22")}<input type="search" id="${id}" aria-label="${hint}" placeholder="${hint}" value="${esc(value)}"></label>`;
}
function player4(p,c){
 const xi=state.lineup.includes(p.id);
 return `<article class="card4">${identity4(p,c)}${skills4(p)}
 <div class="line4"><span class="${xi?"xi4":""}">${xi?"Startelf":"Reserve"}</span>${healthTag(p)}<b>${p.emergency?"Aushilfe":moneyShort(E.value(p))}</b></div>
 <details class="more4"><summary>Statistik &amp; Vertrag</summary><p>${p.apps} Spiele · ${p.goals} Tore · ${cardsInfo(p)}</p><p>${p.emergency?"Aushilfe":money(p.wage)+" / Spieltag · bis Saison "+p.until}</p>${!E.isAvailable(p)?healthTag(p,true):""}<button data-profile="${esc(p.id)}">Zum Spielerprofil →</button></details></article>`;
}
function squad(){
 const c=club(),s=c.squad,ready=p=>E.isAvailable(p),xi=p=>state.lineup.includes(p.id);
 const options=[["pos","Position"],["rating","Stärke"],["potential","Potenzial"],["fitness","Fitness"],["morale","Moral"],["age","Alter"],["goals","Tore"],["name","Name"],["value","Marktwert"]];
 const status={"Alle":()=>true,"Startelf":xi,"Reserve":p=>!xi(p),"Ausfälle":p=>!ready(p),"Favoriten":p=>state.plus.bookmarks.includes(p.id),"Vertragsende":p=>!p.emergency&&p.until===state.season};
 const players=s.filter(p=>(group4==="Alle"||group4===p.pos)&&status[status4](p)&&(p.name+" "+E.primaryRole(p)+" "+E.ROLE_DEFS[E.primaryRole(p)].name).toLowerCase().includes(find4.trim().toLowerCase())).sort((a,b)=>sortKey==="pos"?E.POSITIONS.indexOf(a.pos)-E.POSITIONS.indexOf(b.pos)||b.rating-a.rating:sortKey==="name"?a.name.localeCompare(b.name):sortKey==="age"?a.age-b.age:sortKey==="value"?E.value(b)-E.value(a):b[sortKey]-a[sortKey]);
 return `<div class="zone4">${summary4("Mannschaft",[["Kader",s.length],["Startelf",s.filter(xi).length+"/11"],["Ausfälle",s.filter(p=>!ready(p)).length],["Ø Stärke",Math.round(s.reduce((a,p)=>a+p.rating,0)/s.length)]])}
 <div class="pair4"><button data-page="tactics">Aufstellung →</button><button data-page="training">Training →</button></div>
 <details class="fold90" ontoggle="roomOpen90=this.open" ${roomOpen90?"open":""}><summary>Moral, Ansprache &amp; Kapitän</summary>${coachingPanel()+hierarchy85()}</details>
 ${search4("squad-find",find4,"Name oder Position")}
 <div class="chips4">${["Alle",...E.POSITIONS].map(k=>`<button data-group4="${k}" aria-pressed="${k===group4}">${k}</button>`).join("")}</div>
 <div class="pair4"><label>Auswahl<select id="status4">${selectOpts(Object.fromEntries(Object.keys(status).map(k=>[k,k])),status4)}</select></label><label>Sortieren nach<select id="sort">${selectOpts(Object.fromEntries(options),sortKey)}</select></label></div>
 ${mode11("squad")}<div class="result4"><b>Spielerkader · ${players.length}</b><button data-clear4="1">Zurücksetzen</button></div>
 <div class="cards4">${players.map(p=>compact11("squad",p,player4(p,c),p.fitness+" %")).join("")||"<p>Keine Spieler für diese Auswahl.</p>"}</div></div>`+
 
`  <section class="panel training"><div><h2>Training</h2><p>Team- und Individualtraining, Intensität und Trainingslager.</p></div><div class="actions"><button class="primary" data-page="training">Trainingspläne</button><button class="secondary" data-train="regeneration" ${state.trained||state.round===34?"disabled":""}>Regeneration</button><button class="secondary" data-train="technik" ${state.trained||state.round===34?"disabled":""}>Techniktraining</button></div></section>`;
}
const POS_LABEL={TW:"Torwart",ABW:"Abwehr",MF:"Mittelfeld",ST:"Sturm"};
function draftFromFormation(f){
  const parts=E.formationParts(f);
  return {def:parts.def,mid1:parts.mid[0]||0,mid2:parts.mid[1]||0,mid3:parts.mid[2]||0,st:parts.st};
}
function draftName(d){return [d.def,...[d.mid1,d.mid2,d.mid3].filter(n=>n>0),d.st].join("-");}
function draftCount(d){return d.def+d.mid1+d.mid2+d.mid3+d.st;}
function editorSelect(key,label,min,max,d){
  return `<label class="formation-field"><span>${label}</span><select id="formation-${key}" aria-label="${label}">${Array.from({length:max-min+1},(_,i)=>min+i).map(n=>`<option value="${n}" ${d[key]===n?"selected":""}>${n}</option>`).join("")}</select></label>`;
}
function formationEditor(){
  if(!formationDraft)return "";
  const d=formationDraft, name=draftName(d), n=draftCount(d), valid=!!E.formationLimits(name);
  return `<section class="formation-editor" aria-label="Eigene Formation">
    <div class="panel-head"><h3>Eigene Formation erstellen</h3><span class="formation-count ${valid?"ready":"invalid"}">${n} / 10 Feldspieler</span></div>
    <div class="formation-fields">
      ${editorSelect("def","Abwehr",3,5,d)}
      ${editorSelect("mid1","Mittelfeld 1",1,5,d)}
      ${editorSelect("mid2","Mittelfeld 2",0,5,d)}
      ${editorSelect("mid3","Mittelfeld 3",0,5,d)}
      ${editorSelect("st","Sturm",1,3,d)}
    </div>
    <p class="footnote">Die Mittelfeldreihen werden von hinten nach vorne angeordnet. 0 blendet die zusätzliche Reihe aus. Ein Torwart ist gesetzt.</p>
    <p class="formation-feedback ${valid?"ready":"invalid"}" role="status">${valid?"Vorschau: "+name:n!==10?(n<10?"Noch "+(10-n)+" Feldspieler verteilen.":(n-10)+" Feldspieler zu viel."):"Das Mittelfeld muss insgesamt 2 bis 5 Spieler haben."}</p>
    <div class="actions"><button class="primary" data-action="apply-formation" ${valid?"":"disabled"}>Formation übernehmen</button><button class="secondary" data-action="cancel-formation">Abbrechen</button></div>
  </section>`;
}
function renderPitch(formation,lineup,isPreview){
  const c=club(),rows=E.assignedSlots(c.squad,lineup,formation);
  return `<div class="pitch-heading"><span>${isPreview?"Vorschau":"Aktive Formation"}</span><strong>${esc(formation)}</strong></div>
    <div class="pitch"><div class="pitch-inner" style="grid-template-rows:repeat(${rows.length},minmax(70px,1fr));min-height:${Math.max(385,rows.length*88)}px"><div class="halfway"></div><div class="circle"></div><div class="penalty top"></div><div class="penalty bottom"></div>
    ${rows.map(row=>`<div class="pitch-line" aria-label="${esc(row.label)}"><div class="pitch-row">${row.slots.map(({player:p,role})=>{
      const fit=p?E.positionFamiliarity(p,role):0;
      return `<div class="pitch-player role-slot" title="${esc(E.ROLE_DEFS[role].name+(p?" · "+p.name+" · Vertrautheit "+fit+" %":" · unbesetzt"))}"><small class="slot-role ${p&&fit<80?"role-mismatch":""}">${role}</small><span class="player-dot" style="--club:${c.color}">${p?E.roleStrength(p,role):"?"}</span><b>${p?esc(p.name.split(" ").slice(-1)[0]):"Frei"}</b>${p&&fit<80?`<small class="slot-familiarity">${fit}%</small>`:""}</div>`;
    }).join("")}</div>${row.pos==="MF"&&rows.filter(r=>r.pos==="MF").length>1?`<small class="pitch-line-label">${esc(row.label)}</small>`:""}</div>`).join("")}</div></div><p class="footnote pitch-footnote">Die Zahl auf dem Trikot ist die Stärke auf diesem Platz. Orange markiert eine ungewohnte Position (unter 80 % Vertrautheit). Die Spieler werden innerhalb der Mannschaftsteile möglichst passend verteilt.</p>`;
}
let tacTab5="Feld",chat5="",chatSearch5="",ledger5="Alle",mask5=false;
function switch5(keys,current,key){
 return `<div class="switch5">${keys.map(k=>`<button data-${key}="${esc(k)}" aria-pressed="${k===current}">${esc(k)}</button>`).join("")}</div>`;
}
function field5(){
 const s=state,c=club(),valid=E.validateLineup(s);
 if(!valid)return `<p>Deine Startelf ist unvollständig. Ergänze sie unter Kader oder wähle die beste Elf.</p>`;
 const slots=E.assignedSlots(c.squad,s.lineup,s.formation).flatMap(r=>r.slots);
 const pts=E.field(s,{team:c,formation:s.formation,ids:s.lineup});
 const selected=slots.find(q=>q.player?.id===selectedRC),p=selected?.player;
 const pins=pts.map(a=>{
   const slot=slots.find(q=>q.player?.id===a.id),q=slot.player,role=slot.role;
   return `<button data-rc="pin" data-v="${esc(q.id)}" aria-label="${esc(q.name)} · ${role}" aria-pressed="${p===q}" class="${p===q?"hot":""}" style="left:${Math.max(9,Math.min(91,a.y))}%;top:${Math.max(9,Math.min(91,100-a.x))}%">
   <i>${portrait4(q,c)}<strong class="${E.positionFamiliarity(q,role)<80?"warn5":""}">${E.roleStrength(q,role)}</strong></i>
   <b>${esc(q.name.split(" ").at(-1))}</b><small>${role}</small></button>`;
 }).join("");
 const choices=p?c.squad.filter(q=>q.pos===p.pos&&!s.lineup.includes(q.id)).sort((a,b)=>E.roleStrength(b,selected.role)-E.roleStrength(a,selected.role)):[];
 return `<section class="grass5">
 <div class="gamebar5"><strong>${esc(s.formation)}</strong><span>Angriff ↑</span>${buttonRC("reset","Zurücksetzen")}</div>
 <div class="boardRC field5" style="--lines:${E.formationRows(s.formation).length}"><div class="lines5" aria-label="${esc(E.formationRows(s.formation).map(r=>r.label).join(", "))}"><i></i></div>${pins}</div>
 <p>Spieler antippen zum Wechseln oder auf eine freie Stelle ziehen. Orange zeigt eine ungewohnte Rolle.</p></section>
 ${p?`<section class="subs5"><div>${portrait4(p,c)}<span>${playerLink(p)}<small>${selected.role} · Stärke ${E.roleStrength(p,selected.role)} · ${p.fitness} % fit</small></span><button data-unpin5="1" aria-label="Auswahl aufheben">×</button></div>
 <h3>Alternativen für ${selected.role}</h3>
 ${choices.map(q=>`<div>${portrait4(q,c)}<span>${playerLink(q)}<small>${E.primaryRole(q)} · Stärke ${E.roleStrength(q,selected.role)} · ${q.fitness} % fit</small></span><button data-swap5="${esc(q.id)}" ${E.isAvailable(q)?"":"disabled"}>${E.isAvailable(q)?"Wechseln":"Ausfall"}</button></div>`).join("")||"Keine weiteren Spieler in diesem Mannschaftsteil."}</section>`:""}`;
}
function swap5(id){
 const s=state,c=club(),out=c.squad.find(p=>p.id===selectedRC),q=c.squad.find(p=>p.id===id);
 if(!out||!q||!s.lineup.includes(out.id)||s.lineup.includes(id)||out.pos!==q.pos||!E.isAvailable(q))return;
 const prev=s.lineup;s.lineup=prev.map(v=>v===out.id?id:v);
 if(!E.validateLineup(s)){s.lineup=prev;return}
 const layout=s.plus.layout;
 if(layout[out.id])layout[id]=layout[out.id];else delete layout[id];
 delete layout[out.id];selectedRC=id;s.reviewed=false;
 notice=q.name+" ersetzt "+out.name+". Bitte Startelf bestätigen.";save();render();
}
function tactics(){
 const c=club(),valid=E.validateLineup(state),limits=E.formationLimits(state.formation),draft=formationDraft?draftName(formationDraft):null;
 const preview=!!(draft&&E.formationLimits(draft)),displayForm=preview?draft:state.formation;
 const displayLineup=preview?E.fitLineup(c.squad,displayForm,state.lineup):state.lineup;
 const options=Object.keys(E.FORMATIONS);if(!options.includes(state.formation))options.push(state.formation);
 const hidden=k=>tacTab5===k?"":"hidden";
 return `<div class="tactics5">
 <div class="title5"><h1>Taktik & Aufstellung</h1><span>${state.lineup.length}/11</span></div>
 ${switch5(["Feld","Kader","Matchplan","Rollen"],tacTab5,"tac5")}
 <div ${hidden("Feld")}>
 <div class="select5"><label>Formation ändern<select id="formation" aria-label="Formation">${options.map(f=>`<option value="${esc(f)}" ${f===state.formation?"selected":""}>${esc(f)}</option>`).join("")}</select></label><button data-action="edit-formation">Eigene Formation</button></div>
 ${formationEditor()}${preview?renderPitch(displayForm,displayLineup,true):field5()}
 </div>
 <div ${hidden("Kader")}><section class="panel"><div class="panel-head"><h2>Startelf wählen</h2><span>${state.lineup.length} / 11</span></div><p class="footnote">Die Elf wird bei einer übernommenen Formation automatisch passend ergänzt. Bestehende Spieler bleiben möglichst erhalten. Verletzte und gesperrte Spieler können nicht aufgestellt werden.</p>${E.POSITIONS.map(pos=>`<div class="position-group"><h3>${POS_LABEL[pos]} <span>${c.squad.filter(p=>p.pos===pos&&state.lineup.includes(p.id)).length}/${limits[pos]}</span></h3>${c.squad.filter(p=>p.pos===pos).sort((a,b)=>b.rating-a.rating).map(p=>`<button class="player-choice ${state.lineup.includes(p.id)?"active":""}" data-player="${esc(p.id)}" ${E.isAvailable(p)?"":"disabled"} title="${esc(E.availability(p))}"><span class="check-box">${state.lineup.includes(p.id)?"✓":""}</span><span><small class="choice-role">${E.primaryRole(p)}</small> ${esc(p.name)} ${E.isAvailable(p)?p.emergency?"(Aushilfe)":"":healthTag(p)}</span><span class="small-muted">${p.fitness}%</span><b>${p.rating}</b></button>`).join("")}</div>`).join("")}</section></div>
 <div ${hidden("Matchplan")}><section class="panel"><div class="tactic-options"><h3>Spielausrichtung</h3><div class="segments">${E.TACTICS.map(t=>`<button data-tactic="${t}" class="${state.tactic===t?"selected":""}">${t}</button>`).join("")}</div><p>${state.tactic==="Offensiv"?"Mehr Angriff, dafür anfälliger in der Defensive.":state.tactic==="Defensiv"?"Stabilere Abwehr, geringere Torgefahr.":"Ausgeglichene Spielweise."}</p></div></section>
 <section class="panel rc"><h2>Automatik im Live-Spiel</h2>${["Ab 75′ Führung sichern","Ab 60′ Rückstand aufholen"].map((a,i)=>buttonRC("rule",(state.plus.rules[i]?"✓ ":"")+a,i,state.plus.rules[i])).join("")}</section>
 ${planPanel()}</div>
 <div ${hidden("Rollen")}>${rolePanel()}</div>
 <div class="confirm5"><button data-action="auto">Beste Elf wählen</button><button data-action="check-xi" ${!valid||state.round===34||formationDraft?"disabled":""}>Startelf bestätigen</button></div>
 </div>`;
}
function divisionTabs(selected,key){
  return `<div class="competition-tabs" aria-label="Spielklasse">${Object.entries(E.LEAGUES).map(([id,name])=>`<button class="secondary ${Number(id)===selected?"selected":""}" data-${key}="${id}" aria-pressed="${Number(id)===selected}">${name}</button>`).join("")}</div>`;
}
function league(){
  const d=leagueView??club().division;
  return title("Ligatabelle",`Saison ${state.season} · ${state.round} von 34 Spieltagen absolviert`)+
  `${divisionTabs(d,"league-view")}<section class="panel"><div class="panel-head"><h2>${E.leagueName(d)}</h2><span>${E.standings(state,d).length} Vereine</span></div>${table(E.standings(state,d),false,d)}<div class="league-legend">${d>1?'<span class="promotion">Plätze 1–2: Aufstieg</span>':""}${d<3?'<span class="relegation">Plätze 17–18: Abstieg</span>':""}${d===1?"<span>Plätze 1–4: Kontinentalpokal (Folgesaison)</span>":""}</div></section>${seasonRecords()}`;
}
function seasonRecords(){
  if(!state.seasons.length)return `<section class="panel season-records"><h2>Saisonhistorie</h2><p>Noch keine abgeschlossene Saison. Hier erscheinen Meister, Pokalsieger, Auf- und Absteiger sowie Ligarekorde.</p></section>`;
  const report=state.seasons.find(x=>x.season===recordSeason)??state.seasons.at(-1),d=leagueView??club().division;
  const records=state.seasons.flatMap(x=>x.tables[d-1].map(t=>({...t,season:x.season})));
  const points=[...records].sort((a,b)=>b.pts-a.pts)[0],goals=[...records].sort((a,b)=>b.gf-a.gf)[0];
  const winner=(id)=>id===null?"Nicht ausgetragen":esc(team(id).name);
  return `<section class="panel season-records"><div class="panel-head"><h2>Saisonhistorie</h2><label>Jahr <select id="record-season">${[...state.seasons].reverse().map(x=>`<option value="${x.season}" ${x.season===report.season?"selected":""}>Saison ${x.season}</option>`).join("")}</select></label></div>
    <div class="trophy-grid">${report.tables.map((tab,i)=>`<article><small>Meister · ${E.leagueName(i+1)}</small><div>${icon(team(tab[0].id))}<b>${winner(tab[0].id)}</b></div><span>${tab[0].pts} Punkte</span></article>`).join("")}${Object.entries(report.cups).map(([key,id])=>`<article><small>${E.CUP_RULES[key].name}</small><div>${id===null?"":icon(team(id))}<b>${winner(id)}</b></div></article>`).join("")}</div>
    <div class="panel-head"><h3>Abschlusstabelle · ${E.leagueName(d)}</h3></div>${table(report.tables[d-1].map(t=>({...team(t.id),...t,played:t.w+t.d+t.l,gd:t.gf-t.ga})),false,d)}
    <div class="movement-list">${report.moved.map(m=>`<div><span class="${m.to<m.from?"promotion":"relegation"}">${m.to<m.from?"↑":"↓"} ${esc(team(m.id).name)}</span><small>${E.leagueName(m.from)} → ${E.leagueName(m.to)}</small></div>`).join("")}</div>
    <div class="record-box"><div><small>Punkterekord · ${E.leagueName(d)}</small><b>${points.pts} Punkte</b><span>${winner(points.id)} · S${points.season}</span></div><div><small>Torrekord · ${E.leagueName(d)}</small><b>${goals.gf} Tore</b><span>${winner(goals.id)} · S${goals.season}</span></div></div></section>`;
}
function matches8(){
 const games=[];
 state.schedule.forEach((r,i)=>r.forEach((g,j)=>games.push({key:"l:"+i+":"+j,g,round:i+1,label:E.leagueName(team(g.home).division)})));
 (state.extra||[]).forEach((r,i)=>r.forEach((g,j)=>games.push({key:"e:"+i+":"+j,g,round:[4,12,21,29][i],label:"3. Liga · Englische Woche"})));
 Object.entries(state.cups||{}).forEach(([key,cup])=>cup.rounds.forEach((r,i)=>r.games.forEach((g,j)=>games.push({key:"c:"+key+":"+i+":"+j,g,round:r.week,label:E.CUP_RULES[key].name+" · "+E.CUP_RULES[key].labels[i]}))));
 return games;
}
function result8(g){if(g.hg===null)return "offen";if(g.winner!==undefined)return g.winner===state.clubId?"Sieg":"Niederlage";const delta=(g.hg-g.ag)*(g.home===state.clubId?1:-1);return delta>0?"Sieg":delta<0?"Niederlage":"Remis";}
function resultCard8(g,key,caption){
 const own=[g.home,g.away].includes(state.clubId);
 return `<button class="matchrow8 ${own?"own8":""}" data-match8="${esc(key)}" aria-label="${esc(team(g.home).name+" "+score(g)+" "+team(g.away).name+" · Spieldetails")}">
 <span class="team8 home8">${icon(team(g.home))}<span>${esc(team(g.home).name)}</span></span><span class="result8">${g.hg===null?"–":score(g)}${matchPenalty(g)}<small>${g.hg===null?"Vorschau":own?result8(g):"Abpfiff"}</small></span><span class="team8 away8">${icon(team(g.away))}<span>${esc(team(g.away).name)}</span></span><span class="details8">${caption||"Details"} ›</span></button>`;
}
function fixtureRow(g){
 const info=matches8().find(x=>x.g===g);
 return info?resultCard8(g,info.key):`<div class="fixture"><div>${icon(team(g.home))}${esc(team(g.home).name)}</div><strong>${score(g)}</strong><div>${esc(team(g.away).name)}${icon(team(g.away))}</div></div>`;
}
function ownResult8(x){
 const g=x.g,played=g.hg!==null,own=[g.home,g.away].includes(state.clubId),result=own&&played?result8(g):"";
 return `<section class="panel own-report8 ${x.key.startsWith("c:")?"cup-accent":""}"><header><span>DEIN VEREIN · ${esc(x.label)}</span>${result?`<b class="badge8 ${result==="Sieg"?"win8":result==="Niederlage"?"loss8":"draw8"}">${result}</b>`:""}</header><div class="scoreboard8">${matchup(g)}</div><button class="primary" data-match8="${esc(x.key)}">${played?"Spielbericht ansehen":"Spielvorschau ansehen"} →</button>${played?`<details class="quick-report8"><summary>Spielverlauf & Karten kurz ansehen</summary>${matchReport(g)}</details>`:""}</section>`;
}
function matchDetail8(info){
 const {g,round,label}=info,played=g.hg!==null,home=team(g.home),away=team(g.away),report=g.report8;
 return title(played?"Spielbericht":"Spielvorschau",esc(label)+" · Saison "+state.season+" · Spieltag "+round)+
 `<button class="secondary back8" data-match-back8="1">‹ Zurück zu den Ergebnissen</button>
 <section class="panel score-detail8"><header><span>${esc(label)}</span><b>${played?"ABPFIFF":"NOCH OFFEN"}</b></header><div class="scoreboard8">${matchup(g)}</div>
 ${g.winner!==undefined?`<p class="winner8">${esc(team(g.winner).name)} gewinnt das Pokalspiel${g.penalties?" · i. E. "+g.penalties.join(":"):""}</p>`:""}
 <div class="matchfacts8">${g.crowd!==undefined?`<span><small>Zuschauer</small><b>${Number(g.crowd).toLocaleString("de-DE")}</b></span>`:""}${g.referee?`<span><small>Schiedsrichter</small><b>${esc(g.referee.name)}</b></span>`:""}${report?`<span><small>Modus</small><b>${report.mode==="live"?"Live-Spiel":"Schnellsimulation"}</b></span>`:""}</div></section>
 ${played?matchReport(g):`<section class="panel"><h2>Vorschau</h2><p>Die Begegnung ist noch nicht gespielt. Sobald sie simuliert wurde, findest du hier das Ergebnis und die erfassten Spielereignisse.</p></section>`}`;
}
function cupShortcut(){
  const upcoming=E.ownCupMatches(state);
  return upcoming.length?`<section class="panel cup-shortcut"><div><h2>Zusatzspiel an diesem Spieltag</h2>${upcoming.map(({key,g})=>`<p>${E.CUP_RULES[key].name} · ${esc(team(g.home===state.clubId?g.away:g.home).name)}</p>`).join("")}<small>Spiele Liga und Pokal nacheinander live oder simuliere das Ligaspiel direkt.</small></div><div class="actions"><button class="primary cup-button" data-live="cup-stage" ${E.preparation(state).limited?"disabled":""}>Liga simulieren · danach Pokal live →</button><button class="secondary" data-page="cups">Pokal ansehen →</button></div></section>`:"";
}
function fixtures(){
 const selected=matchSelection8&&matches8().find(x=>x.key===matchSelection8);if(selected)return matchDetail8(selected);
 const rounds=state.schedule,d=fixtureDivision??club().division;shownRound=Math.max(0,Math.min(33,shownRound));
 const all=matches8(),week=shownRound+1,games=all.filter(x=>x.round===week&&x.key.startsWith("l:")&&team(x.g.home).division===d),extra=all.filter(x=>x.round===week&&x.key.startsWith("e:")&&d===3),cupsOwn=all.filter(x=>x.round===week&&x.key.startsWith("c:")&&[x.g.home,x.g.away].includes(state.clubId));
 const own=games.find(x=>[x.g.home,x.g.away].includes(state.clubId)),played=games.filter(x=>x.g.hg!==null),goals=played.reduce((n,x)=>n+x.g.hg+x.g.ag,0),draws=played.filter(x=>x.g.hg===x.g.ag).length;
 return title(`${week}. Spieltag`,`Saison ${state.season} · ${E.leagueName(d)}`)+
 `${own?ownResult8(own):""}${cupsOwn.map(x=>ownResult8(x)).join("")}
 <div class="results11"><button data-page="league">Tabelle</button><button class="primary" data-next11="1">${state.summer?"Zur Saisonvorbereitung":state.round===34?"Saisonabschluss":week<=state.round?"Zur nächsten Woche":"Zur Vorbereitung"} →</button></div>
 ${divisionTabs(d,"fixture-division")}<section class="panel day-head8"><div class="panel-head"><div><small>${E.leagueName(d)}</small><h2>${week}. Spieltag</h2><p>${played.length===games.length?"Abgeschlossen":played.length?"Läuft":"Bevorstehend"}</p></div><div class="round-nav"><button class="secondary" data-action="prevround" aria-label="Vorheriger Spieltag" ${shownRound===0?"disabled":""}>‹</button><select id="round" aria-label="Spieltag">${rounds.map((_,i)=>`<option value="${i}" ${i===shownRound?"selected":""}>${i+1}. Spieltag</option>`).join("")}</select><button class="secondary" data-action="nextround" aria-label="Nächster Spieltag" ${shownRound===33?"disabled":""}>›</button></div></div>
 <div class="roundstats8"><span><small>Spiele</small><b>${played.length}/${games.length}</b></span><span><small>Tore</small><b>${goals}</b></span><span><small>Remis</small><b>${draws}</b></span></div></section>
 <section class="panel results8"><div class="panel-head"><h2>Begegnungen · ${E.leagueName(d)}</h2><span>${games.length} Spiele</span></div><p class="footnote">Tippe auf ein Ergebnis, um den Spielbericht zu öffnen.</p>${games.filter(x=>x!==own).map(x=>resultCard8(x.g,x.key)).join("")}</section>
 ${extra.length?`<section class="panel results8"><h2>Englische Woche · automatisch</h2>${extra.map(x=>resultCard8(x.g,x.key)).join("")}</section>`:""}
 `;
}
function cups(){
  const selected=matchSelection8&&matches8().find(x=>x.key===matchSelection8);if(selected)return matchDetail8(selected);
  const rule=E.CUP_RULES[cupView],cup=state.cups[cupView];
  const tabs=`<div class="competition-tabs">${Object.entries(E.CUP_RULES).map(([key,x])=>`<button class="secondary ${key===cupView?"selected":""}" data-cup-view="${key}">${x.name}</button>`).join("")}</div>`;
  if(!cup)return title("Pokalwettbewerbe","Saison "+state.season)+tabs+`<section class="panel"><h2>Start zur nächsten Saison</h2><p>Deine laufende Karriere wurde aus einer älteren Version übernommen. Damit deine bisherigen Ergebnisse und Spielergesundheit unverändert bleiben, beginnen die Pokale erst mit dem nächsten Saisonwechsel.</p></section>`;
  const current=cup.rounds.findIndex(r=>r.week>state.round&&r.games.length>0),i=cupStage??(current<0?cup.rounds.length-1:current),round=cup.rounds[i],own=cup.entrants.includes(state.clubId),out=cup.rounds.some(r=>r.games.some(g=>g.winner!==undefined&&g.winner!==state.clubId&&[g.home,g.away].includes(state.clubId)));
  return title("Pokalwettbewerbe",`Saison ${state.season} · K.-o.-System`,mainAction())+tabs+
  `<section class="panel cup-hero"><div><small>${rule.name}</small><h2>${cup.champion!==null?"Pokalsieger":own?out?"Dein Verein ist ausgeschieden":"Dein Verein ist im Wettbewerb":"Dein Verein ist nicht qualifiziert"}</h2><p>${cupView==="national"?E.DOMESTIC+" Vereine aus allen drei Ligen · "+(64-E.DOMESTIC)+" Freilose in der Vorrunde":"Acht Vereine · vier nationale Qualifikanten und vier internationale Gäste"}</p></div>${cup.champion!==null?`<div class="winner-mark">${icon(team(cup.champion),"big")}<b>${esc(team(cup.champion).name)}</b></div>`:""}</section>
  <div class="cup-stages">${rule.labels.map((label,j)=>`<button class="secondary ${i===j?"selected":""}" data-cup-stage="${j}"><small>ST ${rule.weeks[j]}</small><b>${label}</b><span>${rule.weeks[j]<=state.round?"Abgeschlossen":cup.rounds[j].games.length?"Ausgelost":"Offen"}</span></button>`).join("")}</div>
  <section class="panel"><div class="panel-head"><h2>${rule.labels[i]}</h2><span>Spieltag ${round.week} · Siegprämie ${money(rule.prizes[i])}</span></div>${round.games.length?round.games.map(fixtureRow).join(""):"<p>Die Begegnungen werden nach der vorigen Runde ausgelost.</p>"}${i===0&&cup.byes.length?`<details class="cup-byes"><summary>${cup.byes.length} Vereine mit Freilos</summary><p>${cup.byes.map(id=>esc(team(id).name)).join(" · ")}</p></details>`:""}<p class="footnote">Bei Gleichstand entscheidet direkt ein Elfmeterschießen. Pokalspiele werden nach dem Ligaspiel desselben Spieltags ausgetragen. Karten und Fitness wirken wettbewerbsübergreifend.</p></section>`;
}
function office(){const c=club();return title("Verein","Verwalte deinen Spielstand und die Vereinsdaten.",'<button class="secondary" data-page="business">Stadion & Finanzen →</button>')+
  `<div class="dash-grid"><section class="panel"><div class="panel-head"><h2>Finanzen</h2></div><span class="small-muted">Verfügbares Budget</span><div class="big-number">${money(c.budget)}</div><p class="footnote">Gehälter pro Ligaspieltag: ${money(E.payroll(c))}. Personal und Vereinsbetrieb: ${money(E.clubCosts(state))} pro Ligaspieltag. Einnahmen und Ausgaben werden automatisch verbucht.</p></section>
  <section class="panel"><div class="panel-head"><h2>Spielstand</h2><span>${status()}</span></div><p>Deine Karriere wird nach jeder Änderung automatisch in diesem Browser gespeichert. Erstelle zusätzlich eine Sicherung, um sie später auf ein anderes Gerät zu übertragen.</p><div class="actions"><button class="secondary" data-action="export">Exportieren</button><button class="secondary" data-action="import">Importieren</button></div><hr><button class="danger" data-action="reset">Neue Karriere beginnen</button></section>
  <section class="panel"><h2>Spielschwierigkeit</h2>${gameDifficultyControls("game-difficulty",state.difficulty)}<p class="footnote">Die Einstellung gilt ab sofort und bleibt im Spielstand gespeichert. Keine Verträge, Gegenstände oder bisherigen Ergebnisse werden zurückgesetzt.</p></section>
  <section class="panel"><h2>Offline-Modus</h2><p>${connection90()}</p><button class="secondary repair7" data-offline7="1">Offline-Dateien prüfen</button><p class="footnote">Fehlende Dateien werden bei bestehender Verbindung nachgeladen. Dein Spielstand bleibt auf diesem Gerät.</p><p class="footnote">Football Manager 2027 · Version 1.0-rc11</p></section></div>`;}
function brandMark(){return '<img class="fm-mark" src="'+assetRoot+'icon-192.png" width="48" height="48" alt="">';}
let askIntro=false;
const book3="M12 6Q8 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q16 3 12 6V21";
function introDialog(){
 return `<dialog class="intro3" aria-labelledby="question3" aria-describedby="hint3">
 <div class="introArt3">${glyph90(book3)}</div>
 <div class="introBody3"><small>WILLKOMMEN IM VEREIN</small>
 <h2 id="question3">Gemeinsam zum ersten Spiel?</h2>
 <p id="hint3">Erfahre, wie du deine Startelf aufstellst, das Training planst und deinen ersten Spieltag bestreitest.</p>
 <button class="go3" data-intro="read" autofocus>Ja, zeig mir die Schritte ${glyph90("M4 12H20M14 6L20 12L14 18")}</button>
 <button class="skip3" data-intro="skip">Nein, direkt zum Spiel</button>
 <p class="fine3">Über „Anpassen“ kannst du die Einführung später starten.</p></div></dialog>`;
}
function decideIntro(choice){
 askIntro=false;
 
 app.querySelector?.(".intro3")?.close?.();
 if(choice==="read"){
  tour11={round:state.round,met:false};
 }
 render();window.scrollTo(0,0);
 app.querySelector?.(helpOpen?".help-close":".day2 [data-action]")?.focus?.({preventScroll:true});
}
function launchScreen(){
 const arrow=glyph90("M4 12H20M14 6L20 12L14 18");
 const career=state?`<div class="career3">${shield2(club())}<div><small>AKTUELLE KARRIERE</small><strong>${esc(club().name)}</strong><span>Saison ${state.season} · ${state.live?("Live · "+state.live.min+"′"):state.pendingCup?"Pokalspiel":state.summer?"Sommerpause":"Spieltag "+(state.round+1)+" von 34"}</span></div></div>`:"";
 return `<main class="start3">
 <div class="wrap3">
 <header><span>${brandMark()} FM <b>27</b></span>${connection90()}</header>
 ${showNotice()}
 <div class="grid3">
 <section class="hero3"><div><h1>FOOTBALL<br>MANAGER<br><em>2027</em></h1></div>
 <img src="${assetRoot}cover.webp" alt="Football Manager 2027 mit M. Schallo" width="1024" height="1536"></section>
 <section class="menu3" aria-label="Hauptmenü">
 ${career||'<h2>Deine Karriere beginnt hier.</h2>'}
 ${state?`<button class="go3" data-action="continue">Karriere fortsetzen ${arrow}</button>`:""}
 <button class="${state?"new3":"go3"}" data-action="new-career">Neue Karriere ${state?glyph90("M12 4V20M4 12H20"):arrow}</button>
 <div class="tools3">
 <button data-rc="slots">${glyph90("M3 5H17L21 9V21H3ZM7 5V11H16V5M7 21V15H17V21")}Spielstände</button>
 <button data-db="open">${glyph90("M3 6C3 1 21 1 21 6S3 11 3 6M3 6V18C3 23 21 23 21 18V6M3 12C3 17 21 17 21 12")}Datenbank-Editor</button>
 </div>
 <button class="guide3" data-help="index-open">${glyph90(book3)} Tutorial &amp; Spielhilfe ${arrow}</button>
 <div class="files3"><button data-action="import">Spielstand importieren</button>${state?'<button data-action="export">Spielstand exportieren</button>':""}</div>
 </section></div>
 <footer>FOOTBALL MANAGER 2027 <span>1.0 RC11</span></footer>
 </div></main>`;
}
function welcome(){E.configure(dbPack&&dbUse?dbPack.clubs.length:(profile56?60:58));if(chosen>=E.DOMESTIC)chosen=36;
  return `<div class="welcome"><header class="welcome-header">${brandMark()}<div><strong>FOOTBALL MANAGER</strong><small>2027</small></div>${helpButton()}<button class="secondary" data-action="home">Hauptmenü</button></header>
  ${showNotice()}<main><div class="welcome-intro"><div><h1>Deinen Verein wählen</h1><p>${E.DOMESTIC} Vereine in drei Spielklassen stehen für deine Karriere zur Verfügung.</p></div><div class="welcome-stats"><strong>${E.DOMESTIC}</strong> Vereine <strong>34</strong> Spieltage</div></div>
  ${divisionTabs(chooseDivision,"choose-division")}<section class="club-grid" aria-label="Vereinsauswahl">${(dbPack&&dbUse?dbPack.clubs.map(t=>[t.name,t.short,t.color,Math.round(t.players.reduce((n,p)=>n+p.rating,0)/t.players.length)]):E.CLUBS).map(([name,short,color,strength],i)=>(i<(E.DOMESTIC)?Math.min(3,1+Math.floor(i/18)):0)===chooseDivision?`<button class="club-option ${chosen===i?"selected":""}" data-club="${i}">${icon({short,color},"big")}<span><b>${esc(name)}</b><small>Stärke ${strength}</small></span><span class="club-radio">${chosen===i?"✓":""}</span></button>`:"").join("")}</section>
  <section class="panel pick11"><h2>Wie möchtest du spielen?</h2>${stylePicker11(style11)}</section><section class="panel welcome-difficulty">${gameDifficultyControls("new-difficulty",newDifficulty)}${dbPack?`<label class="editor-use"><input type="checkbox" id="db-use" ${dbUse?"checked":""}> Eigenes Datenpaket verwenden</label>`:""}<button class="text-btn" data-db="open">Datenbank-Editor →</button></section>
  <div class="welcome-bottom"><button class="text-btn" data-action="home">Zurück</button><button class="primary" data-action="start">Karriere starten <span>→</span></button></div></main></div>`;
}
function playerLink(p){return `<button class="player-link" data-profile="${esc(p.id)}">${esc(p.name)}</button>`;}
function healthTag(p,verbose=false){
  const injured=p.injury?.remaining>0,blocked=p.suspension>0;
  if(injured||blocked)return `<span class="health-tag ${injured?"injured":"suspended"}" title="${esc(E.availability(p))}">${verbose?esc(E.availability(p)):injured&&blocked?"Verletzt + gesperrt":injured?"Verletzt · "+p.injury.remaining:"Gesperrt · "+p.suspension}</span>`;
  return `<span class="health-tag ${p.emergency?"emergency":"fit"}">${p.emergency?"Aushilfe":"Bereit"}</span>`;
}
function cardsInfo(p){return `<span class="cards-info"><i class="card-yellow"></i>${p.yellowCards}<i class="card-red"></i>${p.redCards}</span>`;}
function selectOpts(values,current){return Object.entries(values).map(([v,label])=>`<option value="${esc(v)}" ${v===current?"selected":""}>${esc(label)}</option>`).join("");}
function profileActionButtons(p,t){
  if(t.id===state.clubId||p.emergency)return "";
  const watched=state.scouting.watchlist.includes(p.id),job=E.scoutJob(state,p.id),report=E.scoutReport(state,p.id),disabled=!!job||state.scouting.jobs.length>=E.SCOUT_SLOTS||club().budget<E.scoutCost(state)||state.round===34;
  return `<div class="actions profile-actions"><button class="secondary ${watched?"selected":""}" data-watch="${esc(p.id)}">${watched?"✓ Beobachtet":"Beobachten"}</button><button class="primary" data-scout="${esc(p.id)}" ${disabled?"disabled":""}>${job?"Bericht in "+job.remaining+" Spieltag(en)":report?"Erneut scouten":"Scouting beauftragen"}</button></div>`;
}
function attributeBars(p,attrs,report){
  const keys=E.attributeKeys(p);
  return `<div class="attribute-grid">${keys.map(key=>{
    const v=attrs?.[key];
    return `<div class="attribute-row"><div><span>${esc(E.ATTRIBUTES[key])}</span><b>${v??"–"}</b></div><div class="attribute-track"><i style="width:${v??0}%"></i></div></div>`;
  }).join("")}</div>`;
}
function positionProfile(p,own){
  const native=E.primaryRole(p),available=E.ROLE_CODES.filter(r=>r===native||E.positionFamiliarity(p,r)>0).sort((a,b)=>Number(b===native)-Number(a===native)||E.positionFamiliarity(p,b)-E.positionFamiliarity(p,a));
  const options=E.roleOptions(p).filter(r=>E.positionFamiliarity(p,r)<100),target=options.includes(roleDrafts[p.id])?roleDrafts[p.id]:options[0];
  return `<section class="panel position-profile"><div class="panel-head"><h2>Positionen & Eignung</h2><span>${native} · ${esc(E.ROLE_DEFS[native].name)}</span></div>
    <div class="position-skill-list">${available.map(r=>{
      const value=E.positionFamiliarity(p,r),strength=E.roleStrength(p,r);
      return `<div class="position-skill-row"><div><b>${r} · ${esc(E.ROLE_DEFS[r].name)}</b><small>${r===native?"Hauptposition":value===100?"Vollständig erlernt":r===p.retraining?"Im Umlernen":value>=80?"Vertraut":"Wenig vertraut"}</small></div><div><div class="role-progress" role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100"><i style="width:${value}%"></i></div><small>${value}% vertraut · Stärke ${strength}</small></div>${own&&!p.emergency&&r!==native&&value===100?`<button class="secondary" data-role-primary="${r}" data-role-player="${esc(p.id)}">Hauptposition setzen</button>`:""}</div>`;
    }).join("")}</div>
    ${own&&!p.emergency&&p.pos!=="TW"?`<div class="retrain-box"><h3>Position umlernen</h3>${p.retraining?`<p>Aktives Ziel: <b>${esc(E.ROLE_DEFS[p.retraining].name)} (${p.retraining})</b> · ${E.positionFamiliarity(p,p.retraining)} %</p><button class="secondary" data-retrain-stop="${esc(p.id)}">Umlernen pausieren</button>`:target?`<label class="profile-plan">Neue Position<select id="retrain-target-${esc(p.id)}">${selectOpts(Object.fromEntries(options.map(r=>[r,r+" · "+E.ROLE_DEFS[r].name])),target)}</select></label><button class="primary" data-retrain-start="${esc(p.id)}" data-retrain-role="${target}">Umlernen beginnen</button>`:"<p>Alle Feldspielpositionen sind vollständig erlernt.</p>"}<p class="footnote">Fortschritt nur beim Mannschaftstraining, nicht bei Verletzungen. Junge Spieler lernen schneller. Für einen dauerhaften Wechsel in einen anderen Mannschaftsteil muss die Position komplett erlernt und die alte Gruppe ausreichend besetzt sein. Der Wechsel wird dann hier bestätigt.</p></div>`:""}
  </section>`;
}
function profile(){
  const found=E.findPlayer(state,profileId);
  if(!found)return title("Spielerprofil","Dieser Spieler steht nicht mehr im Kader.",'<button class="secondary" data-action="profile-back">Zurück</button>');
  const {p,t}=found,own=t.id===state.clubId,report=own?null:E.scoutReport(state,p.id),attrs=own?E.attrsOf(p):report?.attributes;
  return title("Spielerprofil",esc(t.name),'<button class="secondary" data-action="profile-back">← Zurück</button>')+
  `<section class="panel player-hero"><div class="player-hero-id">${portrait4(p,t)}<div><div class="profile-role"><span class="position-tag ${p.pos}" title="${esc(E.ROLE_DEFS[E.primaryRole(p)].name)}">${E.primaryRole(p)}</span><span>${esc(E.ROLE_DEFS[E.primaryRole(p)].name)} · ${p.age} Jahre</span></div><h2>${esc(p.name)}</h2><p>${healthTag(p,true)} ${p.emergency?"":state.lineup.includes(p.id)?"· Startelf":""}</p></div></div>
    <div class="profile-rating"><div><span>Stärke</span><strong>${p.rating}</strong></div><div><span>Potenzial</span><strong>${p.potential}</strong></div><div><span>Entwicklung</span><strong>${fmt(p.potential-p.rating)}</strong></div></div>
    <div class="talent-line"><b>${E.talent(p)}</b><span>${money(E.value(p))} Marktwert</span></div>
    ${profileActionButtons(p,t)}
  </section>
  <div class="profile-grid">
    <section class="panel"><div class="panel-head"><h2>Fähigkeiten</h2><span>1–99</span></div>
      ${attrs?`${report?`<p class="footnote">Scoutbericht · Saison ${report.season}, ${report.summerWeek?"Vorbereitungswoche "+report.summerWeek:"Spieltag "+report.round}. Werte zum Zeitpunkt des Berichts.</p>`:""}${attributeBars(p,attrs,report)}`:`<div class="locked-profile"><strong>Noch kein Scoutingbericht</strong><p>Beauftrage einen Scout für ${money(E.scoutCost(state))}. Nach ${E.scoutDuration(state)} Spieltag(en) werden die individuellen Fähigkeiten im Profil und im Vergleich sichtbar.</p>${attributeBars(p,null)}</div>`}
    </section>
    <section class="panel"><div class="panel-head"><h2>Saison & Vertrag</h2></div><div class="profile-facts">
      ${[["Fitness",p.fitness+" %"],["Moral",p.morale+" %"],["Einsätze",p.apps],["Tore",p.goals],["Gelbe Karten",p.yellowCards],["Rote Karten",p.redCards],["Gelbserie",p.yellowProgress+"/5"],["Sperre",p.suspension+" Spieltag(e)"],["Gehalt / Spieltag",money(p.wage)],["Vertragsende",p.emergency?"Spieltagsaushilfe":"Saison "+p.until]].map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>
      ${own&&!p.emergency?`<label class="profile-plan">Persönlicher Trainingsplan<select id="individual-${esc(p.id)}">${individualOptions(p)}</select></label><p class="footnote">Wird beim nächsten Mannschaftstraining berücksichtigt.</p>`:""}
    </section>
  </div>${own&&!p.emergency?`<button class="primary" data-msg11="${esc(p.id)}">Nachricht schreiben →</button>`:""}${positionProfile(p,own)}`;
}
function individualOptions(p){
  const all={team:"Teamplan",...E.TRAINING_FOCI};if(p.pos!=="TW")delete all.torwart;
  return selectOpts(all,p.trainingFocus);
}
function medicalPanel(){
  const players=club().squad, injured=players.filter(p=>p.injury), suspended=players.filter(p=>p.suspension>0), watch=E.regularSquad(club()).filter(p=>p.yellowProgress===4&&!p.suspension);
  const unavailable=players.filter(p=>!E.isAvailable(p));
  return `<section class="panel medical-panel"><div class="panel-head"><h2>Verletzungen & Sperren</h2><span>${unavailable.length} nicht einsatzbereit</span></div>
    <div class="health-summary"><article><span>Verletzte</span><b>${injured.length}</b></article><article><span>Gesperrte</span><b>${suspended.length}</b></article><article><span>Gelbgefährdet</span><b>${watch.length}</b></article></div>
    ${unavailable.length?unavailable.map(p=>`<div class="medical-row"><div>${playerLink(p)}<small>${E.ROLE_DEFS[E.primaryRole(p)].name}</small></div>${healthTag(p,true)}</div>`).join(""):"<p>Alle regulären Spieler sind einsatzbereit.</p>"}
    ${watch.length?`<div class="yellow-watch"><b>Bei der nächsten Gelben gesperrt</b><div>${watch.map(p=>playerLink(p)).join(" · ")}</div></div>`:""}
    <p class="footnote">Ausfallzeiten zählen absolvierte Pflichtspiele (Liga und Pokal). Fünf Gelbe oder Gelb-Rot ergeben ein Spiel Sperre, glatt Rot zwei. Karten und Sperren werden in der Sommerpause zurückgesetzt.</p>
  </section>`;
}
function reportPanel(report,label){
  if(!report)return "";
  return `<section class="panel training-report"><div class="panel-head"><h2>${label}</h2><span>Saison ${report.season} · ${report.summerWeek?"Vorbereitungswoche "+report.summerWeek:"Spieltag "+report.round}</span></div><div class="health-summary"><article><span>Fähigkeitszuwächse</span><b>${report.gains.length}</b></article><article><span>Ø Fitness</span><b>${report.fitnessBefore} → ${report.fitnessAfter} %</b></article><article><span>Rehabilitation</span><b>${report.rehab}</b></article></div>
   ${report.retraining?.length?`<div class="retraining-report"><h3>Positionsentwicklung</h3>${report.retraining.map(x=>`<div class="medical-row"><span>${esc(x.name)} · ${x.role}</span><b>${x.progress} %</b></div>`).join("")}</div>`:""}
   ${report.injuries.length?`<div class="yellow-watch"><b>Trainingsverletzungen</b>${report.injuries.map(e=>`<p>${esc(e.name)} · ${esc(e.detail)}</p>`).join("")}</div>`:""}
   ${report.gains.length?`<details class="report-gains"><summary>Einzelne Verbesserungen anzeigen</summary><div>${report.gains.map(g=>`<div class="medical-row"><span>${esc(g.name)} · ${esc(E.ATTRIBUTES[g.key])}</span><b class="good-text">+${g.gain}</b></div>`).join("")}</div></details>`:"<p class='footnote'>In dieser Einheit gab es keine Fähigkeitssteigerungen.</p>"}</section>`;
}
function training(){
  const plan=state.training,players=E.regularSquad(club()).slice().sort((a,b)=>E.POSITIONS.indexOf(a.pos)-E.POSITIONS.indexOf(b.pos)||b.rating-a.rating);
  const ready=!state.trained&&state.round<34, avgFitness=Math.round(players.reduce((n,p)=>n+p.fitness,0)/players.length);
  return title("Training & Gesundheit",state.round===34?"Saison abgeschlossen":`${state.summer?.phase==="prep"?"Vorbereitungswoche "+state.summer.week:state.round+1+". Spieltag"} · ${ready?"Training verfügbar":"Training absolviert"}`,`<button class="primary" data-action="run-training" ${ready?"":"disabled"}>${ready?"Training durchführen":"Training erledigt"}</button>`)+
  `<div class="training-grid"><section class="panel"><div class="panel-head"><h2>Mannschaftstraining</h2><span>Ø Fitness ${avgFitness} %</span></div><div class="plan-controls"><label>Schwerpunkt<select id="team-focus">${selectOpts(E.TRAINING_FOCI,plan.focus)}</select></label><label>Intensität<select id="team-intensity">${selectOpts(E.INTENSITIES,plan.intensity)}</select></label></div><div class="intensity-description"><b>${esc(E.INTENSITIES[plan.intensity])}</b><p>${plan.intensity==="high"?"Mehr Fortschrittschancen, höherer Fitnessverlust und höheres Verletzungsrisiko.":plan.intensity==="light"?"Niedrige Belastung und geringeres Verletzungsrisiko.":"Ausgewogenes Verhältnis zwischen Entwicklung und Fitness."}</p></div><p class="footnote">Ein Training pro Spieltag oder Vorbereitungswoche; persönliche Schwerpunkte überschreiben den Teamplan. Verletzte Spieler erhalten automatisch eine leichte Reha-Einheit.</p></section>${medicalPanel()}</div>
  ${players.some(p=>p.retraining)?`<section class="panel"><div class="panel-head"><h2>Aktive Positionsumschulungen</h2><span>${players.filter(p=>p.retraining).length}</span></div>${players.filter(p=>p.retraining).map(p=>`<div class="medical-row"><div>${playerLink(p)}<small>${E.primaryRole(p)} → ${p.retraining}</small></div><b>${E.positionFamiliarity(p,p.retraining)} %</b></div>`).join("")}</section>`:""}
  <section class="panel plan-panel"><div class="panel-head"><h2>Individuelle Trainingspläne</h2><span id="count6">${players.length} Spieler</span></div><input id="plan6" type="search" aria-label="Spieler im Training suchen" placeholder="Spieler suchen"><div class="table-wrap"><table class="training-table"><thead><tr><th>Spieler</th><th>Pos.</th><th>Stärke</th><th>Fitness</th><th>Status</th><th>Schwerpunkt</th></tr></thead><tbody>${players.map(p=>`<tr><td>${portrait4(p,club())}${playerLink(p)}</td><td><span class="position-tag ${p.pos}" title="${esc(E.ROLE_DEFS[E.primaryRole(p)].name)}">${E.primaryRole(p)}</span></td><td><b>${p.rating}</b></td><td>${p.fitness}%</td><td>${healthTag(p)}</td><td><select id="individual-${esc(p.id)}" aria-label="Trainingsplan für ${esc(p.name)}">${individualOptions(p)}</select></td></tr>`).join("")}</tbody></table></div></section>
  <section class="panel camp-panel"><div class="panel-head"><h2>Trainingslager</h2><span>${plan.campSeason===state.season?"Diese Saison genutzt":"1 pro Saison"}</span></div><div class="camp-grid">${Object.entries(E.CAMPS).map(([key,camp])=>`<article><h3>${esc(camp.name)}</h3><p>${esc(camp.description)}</p><strong>${money(camp.cost)}</strong><button class="secondary" data-camp="${key}" ${plan.campSeason===state.season||club().budget<camp.cost||state.round===34?"disabled":""}>Buchen</button></article>`).join("")}</div><p class="footnote">Das Lager verändert keine Spieltagszeit. Es ergänzt das reguläre Training und kostet Vereinsbudget.</p></section>
  ${reportPanel(plan.lastReport,"Letzter Trainingsbericht")}${reportPanel(plan.lastCamp,"Letztes Trainingslager")}`;
}
function scoutTargetRow(p,t){
  const watched=state.scouting.watchlist.includes(p.id),job=E.scoutJob(state,p.id),report=E.scoutReport(state,p.id);
  const disabled=!!job||state.scouting.jobs.length>=E.SCOUT_SLOTS||club().budget<E.scoutCost(state)||state.round===34;
  return `<div class="scout-player"><div class="scout-person">${portrait4(p,t)}<div>${playerLink(p)}<small>${esc(t.name)} · ${E.ROLE_DEFS[E.primaryRole(p)].name} · ${p.age} Jahre</small></div></div><div class="scout-stat"><span>Stärke</span><b>${p.rating}</b></div><div class="scout-stat"><span>Potenzial</span><b class="good-text">${p.potential}</b></div><div class="scout-value"><span>${report?"Bericht vorhanden":job?"In Beobachtung":"Marktwert"}</span><b>${report?"S"+report.season+" / ST "+report.round:job?job.remaining+" ST":money(E.value(p))}</b></div><div class="actions"><button class="secondary ${watched?"selected":""}" data-watch="${esc(p.id)}">${watched?"✓ Merkliste":"Merken"}</button><button class="secondary" data-scout="${esc(p.id)}" ${disabled?"disabled":""}>${job?"Läuft":report?"Neu scouten":"Scouten"}</button></div></div>`;
}
function scouting(){
  const sc=state.scouting;
  const external=state.teams.filter(t=>t.id!==state.clubId).flatMap(t=>E.regularSquad(t).map(p=>({p,t})));
  const base=scoutTab==="Beobachtungsliste"?external.filter(({p})=>sc.watchlist.includes(p.id)):scoutTab==="Berichte"?external.filter(({p})=>E.scoutReport(state,p.id)):external.filter(({p,t})=>
    (scoutPosition==="Alle"||p.pos===scoutPosition)&&p.age<=scoutMaxAge&&p.rating>=scoutMinRating&&p.potential>=scoutMinPotential&&(!scoutSearch||[p.name,t.name].some(v=>v.toLocaleLowerCase("de-DE").includes(scoutSearch.toLocaleLowerCase("de-DE")))));
  const rows=base.sort((a,b)=>b.p.potential-a.p.potential||b.p.rating-a.p.rating||a.p.age-b.p.age);
  const count=rows.length,shown=rows.slice(0,scoutLimit);
  return title("Scouting",`Aufträge: ${sc.jobs.length}/${E.SCOUT_SLOTS} · Kosten ${money(E.scoutCost(state))} je Bericht · ${E.scoutDuration(state)} Wochen/Spieltage`)+
  `<div class="scout-overview"><article><span>Beobachtungsliste</span><b>${sc.watchlist.length}</b></article><article><span>Aktive Aufträge</span><b>${sc.jobs.length}/${E.SCOUT_SLOTS}</b></article><article><span>Fertige Berichte</span><b>${sc.reports.length}</b></article></div>
  <section class="panel active-scout"><div class="panel-head"><h2>Laufende Aufträge</h2><span>Berichte nach Spieltagen / Vorbereitungswochen</span></div>${sc.jobs.length?sc.jobs.map(job=>{
    const found=E.findPlayer(state,job.id);
    return found?`<div class="scout-job"><div>${playerLink(found.p)}<small>${esc(found.t.name)}</small></div><div><span>${job.remaining} Woche(n)/Spieltag(e) verbleibend</span><div class="meter"><i style="width:${(E.SCOUT_DAYS-job.remaining)/E.SCOUT_DAYS*100}%"></i></div></div><button class="secondary" data-cancel-scout="${esc(job.id)}">Abbrechen</button></div>`:"";
  }).join(""):"<p>Keine laufenden Aufträge. Wähle einen Spieler aus, um seine Fähigkeiten zu untersuchen.</p>"}</section>
  <section class="panel scout-market"><div class="market-tools">${["Spielersuche","Beobachtungsliste","Berichte"].map(tab=>`<button class="secondary ${scoutTab===tab?"selected":""}" data-scout-tab="${tab}">${tab}</button>`).join("")}</div>
  ${scoutTab==="Spielersuche"?`<div class="scout-filters"><label class="scout-search">Name oder Verein<input id="scout-search" type="search" value="${esc(scoutSearch)}" placeholder="Spieler suchen"></label><label>Position<select id="scout-position">${selectOpts({Alle:"Alle",...POS_LABEL},scoutPosition)}</select></label><label>Max. Alter<select id="scout-age">${selectOpts({21:"21",23:"23",26:"26",30:"30",40:"Alle"},String(scoutMaxAge))}</select></label><label>Min. Stärke<select id="scout-rating">${selectOpts({0:"Alle",60:"60+",70:"70+",75:"75+",80:"80+"},String(scoutMinRating))}</select></label><label>Min. Potenzial<select id="scout-potential">${selectOpts({0:"Alle",70:"70+",80:"80+",85:"85+",90:"90+"},String(scoutMinPotential))}</select></label><button class="secondary" data-action="reset-scout-filter">Filter zurücksetzen</button></div>`:""}
  <div class="panel-head"><h2>${esc(scoutTab)}</h2><span>${count} Spieler · nach Potenzial</span></div>${mode11("scouting")}${shown.map(({p,t})=>compact11("scouting",p,scoutTargetRow(p,t),p.age+" J.")).join("")||"<p>Keine passenden Spieler.</p>"}${count>shown.length?`<button class="secondary more-scout" data-action="more-scout">Weitere Spieler anzeigen (${count-shown.length} verbleibend)</button>`:""}</section>`;
}
function matchReport(g){
 if(!g||g.hg===null)return "";
 const home=team(g.home),away=team(g.away),goals=Array.isArray(g.goals)?g.goals.filter(x=>x&&Number.isInteger(x.min)&&[g.home,g.away].includes(x.team)).sort((a,b)=>a.min-b.min):[];
 const count=t=>goals.filter(x=>x.team===t.id).length,complete=count(home)===g.hg&&count(away)===g.ag;
 const log=Array.isArray(g.ticker)?g.ticker.filter(x=>x&&Number.isInteger(x.min)&&typeof x.text==="string").slice().sort((a,b)=>a.min-b.min):[];
 const events=Array.isArray(g.events)?g.events:[],label={yellow:"Gelb",red:"Rot","second-yellow":"Gelb-Rot",injury:"Verletzung"};
 const rows=(name,h,a,hLabel=h,aLabel=a)=>{const total=h+a,ratio=total?100*h/total:0;return `<div class="stat8"><div><b>${esc(hLabel)}</b><span>${name}</span><b>${esc(aLabel)}</b></div><div class="bar8"><i style="width:${ratio}%"></i><i style="width:${total?100-ratio:0}%"></i></div></div>`};
 const stats=g.report8?.stats,valid=Array.isArray(stats)&&stats.length===2&&stats.every(x=>x&&["ball","passes","ok","shots","xg"].every(k=>Number.isFinite(x[k])&&x[k]>=0));
 const p=valid?stats[0]:null,q=valid?stats[1]:null,ball=valid?p.ball+q.ball:0;
 const tactic=g.report8&&Array.isArray(g.report8.formation)&&Array.isArray(g.report8.tactic);
 const tally=(t,types)=>events.filter(e=>e.teamId===t.id&&types.includes(e.type)).length;
 return `<section class="panel match-events detail-goals8"><h2>Spielverlauf · Torschützen</h2><div class="sides8"><b>${icon(home)} ${esc(home.name)}</b><b>${icon(away)} ${esc(away.name)}</b></div>
 ${goals.length?goals.map(x=>`<div class="goal8 ${x.team===g.home?"left8":"right8"}"><span>${x.team===g.home?"⚽ "+esc(x.name):""}</span><b>${x.min}′</b><span>${x.team===g.away?"⚽ "+esc(x.name):""}</span></div>`).join(""):g.hg+g.ag===0?"<p>Keine Tore gefallen.</p>":"<p>Torschützen wurden für dieses ältere oder automatisch berechnete Spiel nicht gespeichert.</p>"}
 ${!complete&&goals.length?"<p>Weitere Torschützen wurden nicht gespeichert.</p>":""}
 ${log.length?`<details><summary>Vollständiger Live-Ticker</summary>${ticker71(log)}</details>`:""}</section>
 <section class="panel"><h2>Spielstatistik</h2><div class="sides8"><b>${esc(home.short)}</b><b>${esc(away.short)}</b></div>
 ${rows("Tore",g.hg,g.ag)}
 ${valid?rows("Ballbesitz",p.ball,q.ball,ball?Math.round(p.ball/ball*100)+" %":"–",ball?100-Math.round(p.ball/ball*100)+" %":"–")+rows("Schüsse",p.shots,q.shots)+rows("Erwartete Tore (xG)",p.xg,q.xg,p.xg.toFixed(2),q.xg.toFixed(2))+rows("Pässe angekommen",p.ok,q.ok,p.ok+"/"+p.passes,q.ok+"/"+q.passes):'<p class="footnote">Ballbesitz, Schüsse, Passdaten und xG werden nur aus aufgezeichneten 2D-Live-Spielen angezeigt.</p>'}
 ${Array.isArray(g.events)?rows("Gelbe Karten",tally(home,["yellow"]),tally(away,["yellow"]))+rows("Platzverweise",tally(home,["red","second-yellow"]),tally(away,["red","second-yellow"]))+rows("Verletzungen",tally(home,["injury"]),tally(away,["injury"])):""}
 ${tactic?`<div class="sides8"><span>${esc(g.report8.formation[0])} · ${esc(g.report8.tactic[0])}</span><span>${esc(g.report8.formation[1])} · ${esc(g.report8.tactic[1])}</span></div><p class="footnote">Formation und Ausrichtung${g.report8.mode==="live"?" bei Abpfiff":""}</p>`:""}</section>
 <section class="panel match-events"><h2>Spielbericht · Karten & Verletzungen</h2>${events.length?events.map(e=>`<div class="event-row"><span class="event-type ${esc(e.type)}">${Number.isInteger(e.min)?e.min+"′ ":""}${esc(label[e.type])}</span><div><b>${esc(e.name)}</b><small>${esc(team(e.teamId).name)} · ${esc(e.detail)}</small></div></div>`).join(""):Array.isArray(g.events)?"<p>Keine erfassten Karten oder Verletzungen.</p>":"<p>Für dieses Spiel wurden keine Ereignisdaten gespeichert.</p>"}</section>`;
}

const M=E.Manager;
let privateTab="overview",privateFilter="Alle";
const manager=()=>state.manager;
const privateTabs=[["overview","Übersicht"],["contract","Gehalt & Vertrag"],["assets","Besitz & Ziele"],["family","Beziehung & Familie"]];
const moneyShort=n=>Math.abs(n)>=1e9?(n/1e9).toLocaleString("de-DE",{maximumFractionDigits:2})+" Mrd. €":Math.abs(n)>=1e6?(n/1e6).toLocaleString("de-DE",{maximumFractionDigits:2})+" Mio. €":money(n);
const privateMetric=(label,value,extra="")=>`<article><span>${esc(label)}</span><strong>${esc(value)}</strong>${extra?'<small>'+esc(extra)+'</small>':""}</article>`;
function privateMeter(value,warning=false){
  return `<div class="meter private-meter ${warning?"warning":""}"><i style="width:${value}%"></i></div>`;
}
function privateLink(tab,label){return `<button class="secondary" data-private-tab="${tab}">${label} →</button>`;}
function privateEvents(){
  const m=manager();
  return `<section class="panel private-events"><div class="panel-head"><h2>Privates Tagebuch</h2><span>${m.events.length} Ereignisse</span></div>${m.events.length?m.events.slice(0,8).map(e=>`<div class="life-event"><div><strong>${esc(e.title)}</strong><small>S${e.season} · ST ${e.round}</small></div><p>${esc(e.body)}</p></div>`).join(""):"<p>Noch keine privaten Ereignisse.</p>"}</section>`;
}
function privatePay(){
  const m=manager(),p=m.lastPay;
  return `<section class="panel private-pay"><div class="panel-head"><h2>Letzte Abrechnung</h2><span>${p?"S"+p.season+" · ST "+p.round:"Noch keine Zahlung"}</span></div>${p?`<div class="private-facts"><div><span>Bruttogehalt inkl. Prämie</span><b>${money(p.gross)}</b></div><div><span>Davon Leistungsprämien</span><b>${money(p.bonus)}</b></div><div><span>Nettoauszahlung</span><b class="good-text">+${money(p.net)}</b></div><div><span>Geschäftsüberschüsse</span><b class="good-text">+${money(p.projects)}</b></div><div><span>Lebenshaltung & Unterhalt</span><b>−${money(p.costs)}</b></div><div class="private-total"><span>Kontoveränderung</span><b class="${p.net+p.projects-p.costs<0?"bad-text":"good-text"}">${p.net+p.projects-p.costs>=0?"+":""}${money(p.net+p.projects-p.costs)}</b></div></div>`:"<p>Deine erste Abrechnung erhältst du nach dem nächsten Ligaspieltag.</p>"}</section>`;
}
function cash5(n){return mask5?"••••":money(n)}
function privateLedger(){
 const a=manager().ledger,visible=a.filter(e=>ledger5==="Alle"||(ledger5==="Eingänge"?e.amount>0:e.amount<0));
 const sum=sign=>a.filter(e=>e.amount*sign>0).reduce((n,e)=>n+Math.abs(e.amount),0);
 return `<section class="ledger5"><h2>Privatkonto · Buchungen</h2><p>${a.length?"Summen der letzten "+a.length+" Buchungen":"Erste Abrechnung nach dem nächsten Ligaspiel"}</p>
 <div class="totals5"><span>Eingänge<b>+${cash5(sum(1))}</b></span><span>Ausgaben<b>−${cash5(sum(-1))}</b></span></div>
 ${switch5(["Alle","Eingänge","Ausgaben"],ledger5,"ledger5")}
 ${visible.map(e=>`<div class="entry5"><i class="${e.amount<0?"debit5":""}">${e.amount<0?"↗︎":"↙︎"}</i><span>${esc(e.label)}<small>Saison ${e.season} · Spieltag ${e.round}</small></span><strong>${e.amount>0?"+":""}${cash5(e.amount)}</strong></div>`).join("")||"<p>Noch keine Buchungen in dieser Auswahl.</p>"}</section>`;
}
function privateOverview(){
  const m=manager(),r=m.relationship,c=M.contact(m);
  const balance=M.netSalary(m)+M.businessIncome(m)-M.livingCosts(m);
  return `<div class="private-overview-grid">
  <section class="panel private-profile"><div class="panel-head"><h2>Dein Managerprofil</h2><span>Privatprofil</span></div>
    <label class="private-label">Managername<input id="manager-name" type="text" maxlength="60" value="${esc(m.name)}" autocomplete="off"></label>
    <div class="private-facts"><div><span>Verein</span><b>${esc(club().name)}</b></div><div><span>Vertrag bis</span><b>Saison ${m.contractUntil}</b></div><div><span>Meistertitel seit Privat-Update</span><b>${m.championships}</b></div><div><span>Reputation</span><b>${m.reputation} / 100</b></div></div>${privateMeter(m.reputation)}
    ${privateLink("contract","Gehalt und Vertrag")}
  </section>
  <section class="panel private-goal"><div class="panel-head"><h2>Vermögensentwicklung</h2><span>${M.availableAssets(m).length} entdeckt</span></div><div class="private-wealth"><strong>${moneyShort(M.wealth(m)+state.plus.hold.reduce((a,n,i)=>a+n*state.plus.prices[i],0))}</strong><span>Privatvermögen inkl. Verkaufswert</span></div>
  ${discoverySummary(m)}
  <div class="private-facts"><div><span>Besitz (Verkaufswert)</span><b>${moneyShort(M.assetValue(m))}</b></div><div><span>Geschäftsüberschuss pro Saison</span><b>${moneyShort(M.businessIncome(m))}</b></div><div><span>Jährliche laufende Kosten</span><b>${moneyShort(M.livingCosts(m))}</b></div><div><span>Überschuss/Jahr ohne Prämien</span><b class="${balance<0?"bad-text":"good-text"}">${moneyShort(balance)}</b></div></div>${privateLink("assets","Besitz und Ziele")}</section>
  <section class="panel private-family-summary"><div class="panel-head"><h2>Beziehung & Familie</h2><span>${M.timeLeft(m)}/${M.TIME} freie Zeitblöcke</span></div>
  <div class="private-family-line"><div><strong>${r?esc(c.name):"Single"}</strong><p>${r?M.RELATIONS[r.stage]:"Neue Bekanntschaften sind möglich."}</p></div>${r?`<b>${r.bond} %</b>`:""}</div>${r?privateMeter(r.bond,r.bond<40):""}
  <p>${m.children.length?m.children.length+" Kind(er) · "+m.children.map(c=>esc(c.name)).join(", "):"Noch keine Kinder."}</p>
  ${privateLink("family","Privatleben planen")}</section>
  ${privatePay()}${privateEvents()}</div>`;
}
function privateContract(){
  const m=manager(),market=M.salaryMarket(state),cap=M.salaryCap(state),wait=Math.max(0,m.nextNegotiation-m.elapsed),o=m.offer;
  return `<div class="private-two"><section class="panel"><div class="panel-head"><h2>Dein aktueller Arbeitsvertrag</h2><span>Bis Saison ${m.contractUntil}</span></div>
    <div class="private-wealth"><strong>${moneyShort(m.annual)}</strong><span>Brutto pro Saison</span></div>
    <div class="private-facts"><div><span>Monatlich (rechnerisch)</span><b>${money(Math.round(m.annual/12))}</b></div><div><span>Brutto je Spieltag</span><b>${money(Math.round(m.annual/34))}</b></div><div><span>Netto pro Saison (Spielmodell)</span><b>${money(M.netSalary(m))}</b></div><div><span>Siegprämie brutto</span><b>${money(Math.min(45000,Math.floor(m.annual*.008)))}</b></div><div><span>Meisterprämie</span><b>15 % des Grundgehalts</b></div><div><span>Reputation</span><b>${m.reputation} / 100</b></div></div>${privateMeter(m.reputation)}
    <p class="footnote">Auszahlung nach jedem der 34 Ligaspieltage. Pauschaler Spielabzug von 42 %. Das Trainergehalt wird separat vom Transferbudget finanziert.</p>
  </section><section class="panel negotiation-panel"><div class="panel-head"><h2>Gehaltsverhandlung</h2><span>${o?"Angebot liegt vor":M.negotiationReady(state)?"Verhandlung möglich":"Wartezeit"}</span></div>
    <div class="private-facts"><div><span>Geschätzter Verhandlungsspielraum</span><b>${moneyShort(market)}</b></div><div><span>Gehaltshöchstgrenze dieser Liga</span><b>${moneyShort(cap)}</b></div></div>
    ${o?`<div class="private-offer"><span>${o.annual===o.requested?"Deine Forderung wurde angenommen":"Gegenangebot des Vorstands"}</span><strong>${moneyShort(o.annual)} / Saison</strong><p>Vertrag bis Saison ${o.until} · noch ${o.expires-m.elapsed} Spieltag(e) gültig</p><div class="actions"><button class="primary" data-private-action="accept-offer">Unterschreiben</button><button class="secondary" data-private-action="decline-offer">Ablehnen</button></div></div>`:`<p>Fordere mehr Gehalt. Sportlicher Erfolg, Reputation und Meistertitel verbessern deine Position. Nach einer Anfrage gilt eine Sperrfrist von acht Spieltagen.</p><div class="private-raise-grid">${[5,10,20,30].map(p=>`<button class="secondary" data-private-raise="${p}" ${M.negotiationReady(state)?"":"disabled"}><b>+${p} %</b><small>${moneyShort(Math.min(cap,Math.round(m.annual*(1+p/100)/10000)*10000))}</small></button>`).join("")}</div>${M.negotiationReady(state)?"":`<p class="footnote">${state.round===34?"Beginne die nächste Saison.":m.annual>=cap?"Du hast das Gehaltsmaximum erreicht.":"Noch "+wait+" Spieltag(e) bis zur nächsten Verhandlung."}</p>`}`}
    <p class="footnote">Gehaltsrahmen angelehnt an öffentlich berichtete deutsche Cheftrainergehälter 2026. Die konkrete Berechnung ist eine fiktive Spielregel.</p>
  </section>${privatePay()}${privateLedger()}</div>`;
}
// Alle Miniaturen stammen aus einem lokalen, quadratischen 4×4-Sprite.
function assetThumb(a,size=""){
  const i=a.art??M.CATALOG.indexOf(a),x=(i%4)*100/3,y=Math.floor(i/4)*100/3;
  return `<span class="asset-thumb ${size}" role="img" aria-label="Illustration: ${esc(a.name)}" style="background-position:${x}% ${y}%"></span>`;
}
function privateAssetCard(a){
  const m=manager(),owned=m.owned.includes(a.id),ready=!owned&&m.cash>=a.price;
  const purchased=M.purchaseHistory(m).includes(a.id);
  return `<article class="asset-card ${owned?"owned":""}"><div class="asset-card-head">${assetThumb(a)}<span class="asset-status ${owned?"owned":""}">${owned?"In deinem Besitz":purchased?"Bereits entdeckt":"Entdeckt"}</span></div><div><span class="asset-category">${esc(a.category)}</span><h3>${esc(a.name)}</h3><p>${esc(a.desc)}</p></div><div class="asset-price">${moneyShort(a.price)}</div><div class="asset-running">${a.income?`<span class="good-text">+${moneyShort(a.income)} / Saison</span>`:`<span>Unterhalt ${moneyShort(a.upkeep)} / Saison</span>`}</div>${owned?`<button class="secondary" data-private-sell="${a.id}">Verkaufen · ${moneyShort(Math.floor(a.price*a.retention))}</button>`:`<button class="${ready?"primary":"secondary"}" data-private-buy="${a.id}" ${ready?"":"disabled"}>${ready?"Kaufen":"Privatguthaben zu niedrig"}</button>`}</article>`;
}
function discoverySummary(m){
  const remaining=M.CATALOG.some(a=>!M.purchaseHistory(m).includes(a.id));
  return `<div class="collection-summary"><div><strong>${M.purchaseHistory(m).length}</strong><span>Erreichte Kaufmeilensteine</span></div><div><strong>${m.owned.length}</strong><span>Aktuell im Besitz</span></div>${remaining?'<p>Erst ein erstmaliger Kauf enthüllt weitere Möglichkeiten. Was danach kommt, bleibt geheim.</p>':'<p>Du hast sämtliche Kaufketten abgeschlossen.</p>'}</div>`;
}
function privateAssets(){
  const m=manager(),available=M.availableAssets(m),filters=["Alle",...new Set(available.map(a=>a.category)),"Mein Besitz"];
  if(!filters.includes(privateFilter))privateFilter="Alle";
  const list=available.filter(a=>privateFilter==="Alle"||privateFilter==="Mein Besitz"&&m.owned.includes(a.id)||a.category===privateFilter);
  return `<section class="panel wealth-stages discovery-stages"><div class="panel-head"><h2>Deine Entdeckungen</h2><span>${available.length} sichtbar</span></div>${discoverySummary(m)}<p class="footnote">Ein höheres Vermögen allein schaltet keine neuen Objekte frei. Bereits entdeckte Modelle bleiben verfügbar, auch wenn du sie verkaufst.</p></section>
  <div class="private-asset-filters">${filters.map(f=>`<button class="secondary ${privateFilter===f?"selected":""}" data-private-filter="${esc(f)}">${esc(f)}</button>`).join("")}</div>
  ${m.cash<0?'<div class="private-warning">Dein Privatkonto ist im Minus. Verkaufe bei Bedarf Besitz oder reduziere die laufenden Kosten.</div>':""}
  <div class="asset-grid">${list.length?list.map(privateAssetCard).join(""):'<section class="panel"><p>Du hast noch keinen Besitz in dieser Kategorie.</p></section>'}</div>
  <p class="footnote">Käufe erfolgen aus deinem Privatkonto. Unterhalt und Verkaufswert werden berücksichtigt.</p>`;
}
function unlockDialog(){
  const m=manager(),id=M.pendingUnlock(m);
  if(id===null)return "";
  const a=M.byId(id);
  return `<div class="unlock-overlay"><section class="unlock-dialog" role="dialog" aria-modal="true" aria-labelledby="unlock-title" aria-describedby="unlock-desc" tabindex="-1">
    <div class="unlock-burst" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><span>✦</span></div>
    <div class="unlock-intro"><p class="unlock-kicker">Neue Kaufmöglichkeit entdeckt</p><h2 id="unlock-title">${esc(a.name)}</h2><p id="unlock-desc">Glückwunsch! Dein letzter Kauf hat eine neue Überraschung enthüllt.</p></div>
    <div class="unlock-showcase">${assetThumb(a,"large")}<strong>${moneyShort(a.price)}</strong><small>${esc(a.desc)}</small></div>
    <div class="unlock-buttons"><button id="unlock-confirm" class="primary" data-private-action="unlock-explore">Entdecken →</button><button class="secondary" data-private-action="unlock-dismiss">Weiter</button></div>
  </section></div>`;
}
function privateFamily(){
  const m=manager(),r=m.relationship,c=M.contact(m),g=M.relationshipGate(state),hasTime=M.timeLeft(m)>0&&state.round<34;
  const level=r?(r.bond>=75?"Stabil":r.bond>=40?"Ausgeglichen":"Gefährdet"):"";
  return `<div class="private-two">
    <section class="panel relationship-panel"><div class="panel-head"><h2>${r?"Deine Beziehung":"Neue Bekanntschaften"}</h2><span>${r?M.RELATIONS[r.stage]:"Single"}</span></div>
      ${r?`<div class="relationship-person"><div class="person-avatar">${esc(c.name[0])}</div><div><h3>${esc(c.name)}</h3><p>${esc(c.trait)} · ${M.RELATIONS[r.stage]}</p></div></div><div class="bond-label"><span>Vertrauen & Nähe · ${level}</span><b>${r.bond}%</b></div>${privateMeter(r.bond,r.bond<40)}
      <div class="private-facts"><div><span>Gemeinsame Spieltage</span><b>${m.elapsed-r.since}</b></div><div><span>Ohne gemeinsame Zeit</span><b>${r.neglect}</b></div></div>
      ${r.bond<40?'<div class="private-warning">Eure Beziehung braucht mehr gemeinsame Zeit.</div>':""}
      ${g?`<div class="relationship-milestone"><button class="primary" data-private-action="advance-relation" ${g.ready&&hasTime?"":"disabled"}>${g.label}</button><small>Benötigt ${g.bond}% Nähe und ${g.wait} Spieltage in dieser Phase.</small></div>`:""}
      <button class="danger" data-private-action="end-relation">Beziehung beenden</button>`:`<label class="private-label">Wen möchtest du kennenlernen?<select id="manager-preference">${selectOpts({alle:"Alle",weiblich:"Frauen",männlich:"Männer"},m.preference)}</select></label><div class="contact-grid">${M.CONTACTS.filter(c=>m.preference==="alle"||c.gender===m.preference).map(c=>`<article class="contact-card"><div class="person-avatar">${esc(c.name[0])}</div><div><b>${esc(c.name)}</b><small>${c.age} Jahre · ${esc(c.trait)}</small></div><button class="secondary" data-private-meet="${c.id}" ${hasTime?"":"disabled"}>Kennenlernen</button></article>`).join("")}</div>`}
    </section>
    <section class="panel"><div class="panel-head"><h2>Familie</h2><span>${m.children.length} / 3 Kinder</span></div>
      ${m.children.length?m.children.map(c=>`<div class="child-row"><div><b>${esc(c.name)}</b><small>${M.childAge(m,c)} Jahre · Wohlbefinden</small></div><b>${c.wellbeing}%</b></div>${privateMeter(c.wellbeing,c.wellbeing<40)}`).join(""):"<p>Du kannst gemeinsam mit deinem Partner oder deiner Partnerin eine Familie gründen.</p>"}
      <div class="relationship-milestone"><button class="primary" data-private-action="add-child" ${M.childReady(state)?"":"disabled"}>${m.children.length?"Weiteres Kind aufnehmen":"Familie gründen"}</button><small>Feste Beziehung, mindestens 80% Nähe, acht gemeinsame Spieltage in der aktuellen Phase und ausreichend Zeit. Maximal drei Kinder. Die Entscheidung ist freiwillig.</small></div>
      <p class="footnote">Kinder brauchen regelmäßige Aufmerksamkeit – auch bei einer Trennung. Laufende Kosten bis zum 18. Lebensjahr: ${money(10000)} pro Kind und Saison.</p>
    </section>
    <section class="panel activity-panel"><div class="panel-head"><h2>Freizeit einplanen</h2><span>${M.timeLeft(m)} von ${M.TIME} Zeitblöcken frei</span></div><div class="free-slots">${Array.from({length:M.TIME},(_,i)=>`<i class="${i<m.weeklyUsed?"used":""}">${i<m.weeklyUsed?"Verplant":"Frei"}</i>`).join("")}</div>
      <div class="activity-grid">${Object.entries(M.ACTIVITIES).filter(([id,a])=>a.family?m.children.length>0:!!r).map(([id,a])=>`<article><h3>${esc(a.name)}</h3><p>${esc(a.desc)}</p><small>${a.time} Zeitblock/-blöcke · ${a.cost?money(a.cost):"Kostenlos"}</small><button class="secondary" data-private-activity="${id}" ${M.canActivity(state,id)?"":"disabled"}>Zeit verbringen</button></article>`).join("")||"<p>Lerne jemanden kennen, um gemeinsame Freizeit einzuplanen.</p>"}</div>
      <label class="private-label">Feste Routine<select id="manager-routine">${selectOpts(M.ROUTINES,m.routine)}</select></label><p class="footnote">Eine gewählte Routine nutzt beim Simulieren freie Zeit automatisch für Partner und/oder Kinder. Manuelle Aktivitäten stärken die Beziehung stärker. Ohne Aufmerksamkeit sinken Nähe und Wohlbefinden.</p>
    </section>${privateEvents()}</div>`;
}
function privateLife(){
 const m=manager(),x=state.plus,views={overview:privateOverview,contract:privateContract,assets:privateAssets,family:privateFamily};
 const worth=x.hold.reduce((a,n,i)=>a+n*x.prices[i],0),all=M.wealth(m)+worth;
 return `<div class="bank5"><div class="title5"><h1>Privatleben</h1><span>${M.timeLeft(m)} / ${M.TIME} Zeitblöcke</span></div>
 <div class="account5">
 <header><span>PRIVATKONTO</span><button data-mask5="1" aria-pressed="${mask5}">${mask5?"Anzeigen":"Saldo ausblenden"}</button></header>
 <strong>${cash5(m.cash)}</strong><small>${esc(m.name)} · verfügbar</small>
 <footer><span>Gesamtvermögen<b>${cash5(all)}</b></span><button data-rc="tab" data-v="7">Depot ↗︎<b>${cash5(worth)}</b></button></footer>
 </div>
 <div class="switch5">${[["overview","Konto"],["contract","Gehalt"],["assets","Besitz"],["family","Familie"]].map(([key,l])=>`<button data-private-tab="${key}" aria-pressed="${privateTab===key}">${l}</button>`).join("")}</div>
 ${lifeEventPanel()}${privateTab==="overview"?`<div class="bankGrid5"><div>${privateLedger()}</div><div class="bankInfo5">
 <section class="trend5"><h2>Kontoverlauf</h2>${mask5?"Saldo ausgeblendet":graphRC(x.history.slice(-12).map(v=>v.cash),"Bei Spieltagsende · €")}<p>Gesamtvermögen umfasst Guthaben, Verkaufswert des Besitzes und Depot. Dein Vereinsbudget bleibt getrennt.</p></section>
 <details><summary>Managerprofil, Familie & Abrechnung</summary>${privateOverview()}</details></div></div>`:views[privateTab]()}</div>`;
}
function privateClick(d){
  if(d.privateTab){privateTab=d.privateTab;page="private";render();window.scrollTo(0,0);return true;}
  if(d.privateFilter){privateFilter=d.privateFilter;render();return true;}
  if(!Object.keys(d).some(k=>k.startsWith("private")))return false;
  try{
    if(d.privateRaise){const result=M.negotiate(state,Number(d.privateRaise));notice=result.status==="rejected"?"Der Vorstand lehnt eine Gehaltserhöhung ab.":result.status==="counter"?"Du hast ein Gegenangebot erhalten.":"Der Vorstand akzeptiert deine Forderung. Unterschreibe den Vertrag.";}
    else if(d.privateBuy){const a=M.availableAssets(manager()).find(x=>x.id===d.privateBuy);if(!a)throw Error("Dieses Objekt ist noch nicht entdeckt.");if(!confirm(a.name+" für "+money(a.price)+" aus deinem Privatkonto kaufen?"))return true;M.buy(state,a.id);notice=a.name+" gehört dir jetzt.";}
    else if(d.privateSell){const a=M.byId(d.privateSell);if(!confirm(a.name+" für "+money(Math.floor(a.price*a.retention))+" verkaufen?"))return true;M.sell(state,a.id);notice=a.name+" wurde verkauft.";}
    else if(d.privateMeet){M.meet(state,d.privateMeet);notice="Ihr habt euch kennengelernt.";}
    else if(d.privateActivity){M.activity(state,d.privateActivity);notice="Gemeinsame Zeit eingeplant.";}
    else switch(d.privateAction){
      case "accept-offer":M.acceptOffer(state);notice="Dein neuer Vertrag ist unterschrieben.";break;
      case "decline-offer":M.declineOffer(state);notice="Das Angebot wurde abgelehnt.";break;
      case "advance-relation":M.advance(state);notice="Eure Beziehung hat sich weiterentwickelt.";break;
      case "add-child":if(!confirm("Möchtet ihr eure Familie vergrößern?"))return true;M.addChild(state);notice="Ein neues Familienmitglied ist da.";break;
      case "life-yes":M.lifeEventChoice(state,true);notice="Lebensereignis eingeplant.";break;
      case "life-no":M.lifeEventChoice(state,false);notice="Lebensereignis abgelehnt.";break;
      case "end-relation":if(!confirm("Diese Beziehung wirklich beenden? Kinder bleiben Teil deiner Familie."))return true;M.endRelationship(state);notice="Die Beziehung wurde beendet.";break;
      default:return false;
    }
    save();
  }catch(e){notice=e.message;}
  render();return true;
}

let careerTab="board",jobDivision="Alle",applicationTarget=null;
const careerTabs=[["board","Vorstand"],["jobs","Jobbörse"],["history","Vereinsstationen"],["national","Nationalteam"],["mentor","Mentoring"]];
const careerDate=n=>{const y=Math.floor(n/34)+1,w=n%34;return "S"+y+" · "+(w===0?"Saisonstart":"ST "+w);};
function careerShortcut(){
  const b=E.boardStatus(state),c=state.career;
  return `<button class="private-dashboard-link career-shortcut" data-page="career"><div><span>Vorstandsvertrauen</span><strong>${b.confidence} % · ${b.label}</strong></div><div><span>Saisonziel</span><strong>Platz ${b.goal} oder besser</strong></div><div><span>Offene Vereinsangebote</span><strong>${c.offers.length}</strong></div><b>Karriere →</b></button>`;
}
function careerPage(){
  const c=state.career,b=E.boardStatus(state),m=manager(),all=[...c.stations,c.tenure],totals=all.reduce((a,t)=>({w:a.w+t.w,d:a.d+t.d,l:a.l+t.l}),{w:0,d:0,l:0}),games=totals.w+totals.d+totals.l;
  const views={board:careerBoard,jobs:careerJobs,history:careerHistory,national:careerNational,mentor:mentorPage};
  return title("Managerkarriere",esc(m.name)+" · "+esc(club().name))+
  `<div class="metrics career-metrics">${privateMetric("Vorstandsvertrauen",b.confidence+" %",b.label)}${privateMetric("Reputation",m.reputation+" / 100","Ansehen auf dem Trainermarkt")}${privateMetric("Vereinsstationen",all.length,"Inklusive aktuellem Job")}${privateMetric("Siegquote",games?Math.round(totals.w/games*100)+" %":"–",games+" erfasste Ligaspiele")}</div>
  <div class="competition-tabs">${careerTabs.map(([key,label])=>`<button class="secondary ${careerTab===key?"selected":""}" data-career-tab="${key}">${label}${key==="jobs"&&c.offers.length?" ("+c.offers.length+")":""}</button>`).join("")}</div>${views[careerTab]()}${careerTab==="history"?trophyHistory():""}`;
}
function careerBoard(){
  const c=state.career,b=E.boardStatus(state),m=manager(),t=c.tenure,wait=Math.max(0,c.nextTalkAt-E.careerClock(state));
  return `<div class="dash-grid">
    <section class="panel"><div class="panel-head"><h2>Aktueller Verein</h2><span>${E.leagueName(club().division)}</span></div><div class="career-club-line">${icon(club(),"big")}<div><h3>${esc(club().name)}</h3><small>Im Amt seit ${careerDate(t.started)}</small></div></div><div class="private-facts"><div><span>Vertrag bis</span><b>Ende Saison ${m.contractUntil}</b></div><div><span>Jahresgrundgehalt</span><b>${money(m.annual)}</b></div><div><span>Ligabilanz in dieser Amtszeit</span><b>${t.w} S · ${t.d} U · ${t.l} N</b></div><div><span>Pokalsiege als Trainer</span><b>${t.cupWins}</b></div></div><button class="secondary" data-private-tab="contract">Gehalt & Vertrag →</button></section>
    <section class="panel"><div class="panel-head"><h2>Vorstand & Saisonziel</h2><span>${b.label}</span></div><div class="bond-label"><span>Vertrauen des Vorstands</span><b>${b.confidence}%</b></div>${privateMeter(b.confidence,b.confidence<30)}<div class="board-goal"><div><small>SOLL</small><strong>Platz ${b.goal}</strong></div><div><small>IST</small><strong>Platz ${b.position}</strong></div></div><p>${b.position<=b.goal?"Dein Team liegt aktuell im Zielbereich.":"Dein Team liegt aktuell hinter dem Saisonziel."} ${state.round===0?"Die Saison hat noch nicht begonnen.":""}</p><button class="primary" data-career-action="talk" ${b.ready?"":"disabled"}>${b.ready?"Vorstandsgespräch führen":"Nächstes Gespräch in "+wait+" Spieltagen"}</button>${c.lastTalk?`<blockquote class="board-quote"><small>Letztes Gespräch · ${careerDate(c.lastTalk.at)}</small><p>${esc(c.lastTalk.text)}</p></blockquote>`:""}<p class="footnote">Ergebnisse und Zielerreichung beeinflussen das Vertrauen. In dieser Version gibt es noch keine automatische Entlassung.</p></section>
    <section class="panel"><div class="panel-head"><h2>Karrierechancen</h2><span>${c.offers.length} Angebote</span></div><p>Erfolgreiche Trainer erhalten Anfragen. Du kannst dich auch selbst bewerben und in eine neue Liga wechseln.</p><button class="secondary" data-career-tab="jobs">Zur Jobbörse →</button></section>
    <section class="panel"><div class="panel-head"><h2>Nationaltraineramt</h2></div><p>${c.national.country===null?`Ab ${E.NATIONAL_REP} Reputation kannst du zusätzlich eine Nationalmannschaft übernehmen.`:`Du trainierst zusätzlich die Nationalmannschaft von ${E.NATIONS[c.national.country]}.`}</p><button class="secondary" data-career-tab="national">Nationalteam →</button></section></div>`;
}
function careerJobs(){
  const c=state.career,m=manager(),now=E.careerClock(state),wait=Math.max(0,c.nextApplicationAt-now);
  const candidates=state.teams.filter(t=>t.division>0&&t.id!==state.clubId&&(jobDivision==="Alle"||t.division===Number(jobDivision))).sort((a,b)=>a.division-b.division||b.strength-a.strength);
  if(!candidates.some(t=>t.id===applicationTarget))applicationTarget=candidates.find(t=>m.reputation>=E.jobRequirement(t)&&!c.offers.some(o=>o.clubId===t.id))?.id??candidates[0]?.id;
  const target=team(applicationTarget),required=target?E.jobRequirement(target):100,already=c.offers.some(o=>o.clubId===applicationTarget);
  return `<section class="panel"><div class="panel-head"><h2>Vertragsangebote</h2><span>${c.offers.length} offen</span></div>
    ${c.offers.length?`<div class="job-grid">${c.offers.map(o=>{const t=team(o.clubId),difference=o.annual-m.annual;return `<article class="job-card"><div class="career-club-line">${icon(t,"big")}<div><h3>${esc(t.name)}</h3><small>${E.leagueName(t.division)} · ${esc(o.source)}</small></div></div><div class="job-salary"><small>Jahresgehalt brutto</small><strong>${moneyShort(o.annual)}</strong><span class="${difference>=0?"good-text":"bad-text"}">${difference>=0?"+":""}${money(difference)} zum jetzigen Vertrag</span></div><div class="private-facts"><div><span>Budget des Vereins</span><b>${money(t.budget)}</b></div><div><span>Kaderstärke</span><b>${t.strength}</b></div><div><span>Saisonziel</span><b>Platz ${o.goal}</b></div><div><span>Vertrag bis</span><b>Saison ${o.until}</b></div></div><p class="footnote">Noch ${o.expires-now} Spieltage gültig</p><div class="actions"><button class="primary" data-job-accept="${o.clubId}">Annehmen</button><button class="secondary" data-job-decline="${o.clubId}">Ablehnen</button></div></article>`;}).join("")}</div>`:"<p>Noch kein Angebot. Alle acht Spieltage sowie am Saisonende suchen passende Vereine nach Trainern.</p>"}</section>
  <section class="panel"><div class="panel-head"><h2>Selbst bewerben</h2><span>${wait?"In "+wait+" Spieltagen wieder möglich":"Bewerbung möglich"}</span></div><p>Deine Reputation: <b>${m.reputation}</b>. Vereine mit höherem Anspruch verlangen mehr Erfahrung und Erfolg.</p><div class="job-filter"><label>Spielklasse<select id="job-division">${selectOpts({Alle:"Alle",1:"1. Liga",2:"2. Liga",3:"3. Liga"},jobDivision)}</select></label><label>Verein<select id="job-target">${candidates.map(t=>`<option value="${t.id}" ${t.id===applicationTarget?"selected":""}>${esc(t.name)} · Ruf ${E.jobRequirement(t)}+</option>`).join("")}</select></label></div>
  ${target?`<div class="job-target"><div class="career-club-line">${icon(target,"big")}<div><b>${esc(target.name)}</b><small>${E.leagueName(target.division)} · Stärke ${target.strength} · Ziel Platz ${E.boardGoal(state,target.id)}</small></div></div><div><span class="${m.reputation>=required?"good-text":"bad-text"}">Reputation ${m.reputation} / ${required}</span><small>${already?"Angebot liegt bereits vor.":m.reputation>=required?"Anforderung erfüllt":"Anforderung noch nicht erfüllt"}</small></div></div>`:""}
  <button class="primary" data-career-action="apply" ${!target||wait||already||c.offers.length>=4?"disabled":""}>Bewerbung senden</button><p class="footnote">Eine Bewerbung ist alle vier Spieltage möglich. Der Wechsel wird bei Annahme sofort wirksam: Dein neuer Verein behält seinen Kader und sein Budget. Deine Familie, dein Privatvermögen und deine entdeckten Besitztümer bleiben erhalten.</p></section>`;
}
function careerHistory(){
  const c=state.career,all=[{...c.tenure,current:true},...[...c.stations].reverse()];
  return `<section class="panel"><div class="panel-head"><h2>Vereinsstationen</h2><span>${all.length} Station(en)</span></div>${all.map(t=>`<article class="station-row"><div class="career-club-line">${icon(team(t.clubId),"big")}<div><b>${esc(team(t.clubId).name)}</b><small>${careerDate(t.started)} → ${t.current?"heute":careerDate(t.ended)} · Start: ${E.leagueName(t.startDivision)}</small></div></div><div><b>${t.w+t.d+t.l} Spiele</b><small>${t.w} S · ${t.d} U · ${t.l} N</small></div><div><b>${t.gf}:${t.ga}</b><small>Tore · ${t.cupWins} Pokalsiege</small></div><span class="${t.current?"good-text":"small-muted"}">${t.current?"Aktuell":"Beendet"}</span></article>`).join("")}<p class="footnote">Persönliche Ligabilanz ab Beginn der Karrierefunktion. Frühere Spielzeiten werden nicht rückwirkend dem Trainer zugeschrieben.</p></section>
  <section class="panel"><div class="panel-head"><h2>Sportliche Meilensteine</h2></div>${c.achievements.length?[...c.achievements].reverse().map(a=>`<div class="station-row"><div class="career-club-line">${icon(team(a.clubId))}<div><b>${esc(team(a.clubId).name)}</b><small>Saison ${a.season} · Spieltag ${a.round}</small></div></div><div><b>${a.kind==="league"?E.leagueName(a.division)+" · Platz "+a.position:E.CUP_RULES[a.kind].name+" gewonnen"}</b><small>${a.kind==="league"?(a.movement===-1?"Aufgestiegen":a.movement===1?"Abgestiegen":a.position<=a.goal?"Saisonziel erreicht":"Saisonziel verfehlt"):"Pokalsieger"}</small></div></div>`).join(""):"<p>Deine Saisonabschlüsse und Pokalsiege erscheinen hier.</p>"}</section>`;
}
function nationalFixture(g,label=""){
  return `<div class="national-fixture"><span>${esc(E.NATIONS[g.home])}</span><strong>${score(g)}${matchPenalty(g)}</strong><span>${esc(E.NATIONS[g.away])}</span>${label?`<small>${label}</small>`:""}</div>`;
}
function careerNational(){
  const n=state.career.national,m=manager(),t=n.tournament;
  if(n.country===null)return `<section class="panel"><div class="panel-head"><h2>Nationaltrainer werden</h2><span>${m.reputation}/${E.NATIONAL_REP} Reputation</span></div><p>Du kannst neben deinem Verein eine Nationalmannschaft eines der vier fiktiven Landesverbände trainieren. Nominierung, Formation und Taktik beeinflussen das Turnier.</p>${privateMeter(Math.min(100,m.reputation/E.NATIONAL_REP*100),!E.nationalReady(state))}<div class="job-grid">${E.NATIONS.map((name,i)=>`<article class="job-card"><h3>${esc(name)}</h3><small>Nationalverband · Einladungsmeisterschaft</small><button class="secondary" data-national-appoint="${i}" ${E.nationalReady(state)?"":"disabled"}>${E.nationalReady(state)?"Amt übernehmen":"Ab Reputation "+E.NATIONAL_REP}</button></article>`).join("")}</div></section>${nationalHistory()}`;
  const pool=E.nationalCandidates(state),lineup=E.fitLineup(pool,n.formation,n.lineup),nominees=E.POSITIONS.map(pos=>{const all=pool.filter(p=>p.pos===pos),visible=all.filter((p,i)=>i<10||lineup.includes(p.id));return {pos,visible};});
  const running=t&&t.semis[0].hg!==null&&t.winner===null;
  return `<section class="panel"><div class="panel-head"><h2>Nationalmannschaft ${esc(E.NATIONS[n.country])}</h2><span>Zusätzlich zum Verein</span></div><p>Einladungsturnier mit vier Nationalverbänden: Halbfinale an Spieltag 10, Finale und Spiel um Platz 3 an Spieltag 23. ${t?"":"Dein erster Wettbewerb beginnt in der nächsten Saison."}</p><div class="job-filter"><label>Formation<select id="national-formation">${Object.keys(E.FORMATIONS).map(f=>`<option value="${f}" ${f===n.formation?"selected":""}>${f}</option>`).join("")}</select></label><label>Spielausrichtung<select id="national-tactic">${E.TACTICS.map(x=>`<option ${x===n.tactic?"selected":""}>${x}</option>`).join("")}</select></label></div><div class="actions"><button class="secondary" data-career-action="national-auto">Beste Elf wählen</button><button class="danger" data-career-action="national-resign" ${running?"disabled":""}>Amt niederlegen</button></div>
    <div class="national-squad">${nominees.map(({pos,visible})=>`<section><div class="panel-head"><h3>${POS_LABEL[pos]}</h3><span>${lineup.filter(id=>pool.some(p=>p.id===id&&p.pos===pos)).length}/${E.formationLimits(n.formation)[pos]}</span></div>${visible.map(p=>`<button class="player-choice ${lineup.includes(p.id)?"active":""}" data-national-player="${esc(p.id)}"><span class="check-box">${lineup.includes(p.id)?"✓":""}</span><span>${esc(p.name)}</span><b>${p.rating}</b></button>`).join("")}</section>`).join("")}</div><p class="footnote">Klicke auf einen Spieler, um den schwächsten aufgestellten Spieler seiner Position zu ersetzen. Verletzte und gesperrte Spieler werden automatisch ersetzt. Im vereinfachten Nationalturnier verändern sich Vereinsfitness und Vereinsstatistiken nicht.</p></section>
    ${t?`<section class="panel"><div class="panel-head"><h2>Einladungsmeisterschaft · Saison ${t.season}</h2><span>${t.winner!==null?"Sieger: "+E.NATIONS[t.winner]:t.semis[0].hg!==null?"Endrunde ausgelost":"In Vorbereitung"}</span></div><h3>Halbfinale · ST 10</h3>${t.semis.map(g=>nationalFixture(g)).join("")}<h3>Endrunde · ST 23</h3>${t.finals.length?t.finals.map((g,i)=>nationalFixture(g,i===0?"Finale":"Platz 3")).join(""):"<p>Die Endrunde wird nach dem Halbfinale ermittelt.</p>"}</section>`:""}${nationalHistory()}`;
}
function nationalHistory(){
  const history=state.career.national.history;
  return `<section class="panel"><div class="panel-head"><h2>Nationaltrainer-Historie</h2></div>${history.length?[...history].reverse().map(h=>`<div class="station-row"><div><b>${esc(E.NATIONS[h.country])}</b><small>Saison ${h.season}</small></div><strong>Platz ${h.position}</strong><small>Sieger: ${esc(E.NATIONS[h.winner])}</small></div>`).join(""):"<p>Noch kein Nationalturnier abgeschlossen.</p>"}</section>`;
}
function careerClick(d){
  if(d.careerTab){careerTab=d.careerTab;page="career";render();window.scrollTo(0,0);return true;}
  if(!d.careerAction&&!d.jobAccept&&!d.jobDecline&&d.nationalAppoint===undefined&&!d.nationalPlayer)return false;
  try{
    if(d.jobAccept){const offer=state.career.offers.find(o=>o.clubId===Number(d.jobAccept));if(!offer)throw Error("Dieses Angebot ist abgelaufen.");if(!confirm("Vertrag bei "+team(offer.clubId).name+" für "+money(offer.annual)+" pro Jahr unterschreiben? Du verlässt deinen bisherigen Verein sofort."))return true;E.acceptJob(state,offer.clubId);leagueView=null;fixtureDivision=null;cupStage=null;recordSeason=null;formationDraft=null;compareTarget=null;compareOwn=null;profileId=null;applicationTarget=null;careerTab="board";notice=state.news[0].body;}
    else if(d.jobDecline){E.declineJob(state,Number(d.jobDecline));notice="Vereinsangebot abgelehnt.";}
    else if(d.nationalAppoint!==undefined){E.appointNational(state,Number(d.nationalAppoint));notice=state.news[0].body;}
    else if(d.nationalPlayer){E.selectNationalPlayer(state,d.nationalPlayer);notice="Nationalelf aktualisiert.";}
    else switch(d.careerAction){
      case "talk":notice=E.talkBoard(state);break;
      case "apply":E.applyJob(state,applicationTarget);notice=state.news[0].body;break;
      case "national-auto":E.nationalRefresh(state,true);notice="Stärkste verfügbare Nationalelf gewählt.";break;
      case "national-resign":if(!confirm("Nationaltraineramt wirklich niederlegen? Dein Vereinsvertrag bleibt erhalten."))return true;E.resignNational(state);notice="Nationaltraineramt beendet.";break;
      default:return false;
    }
    save();
  }catch(e){notice=e.message;}
  render();return true;
}

let liveTimer=null,exitPlayer=null;
function rolePanel(){
  const c=E.officeData(state),xi=club().squad.filter(p=>state.lineup.includes(p.id));
  return `<details class="panel club71"><summary>Standards, Kapitän & Einzelanweisungen</summary><div class="slots71">${Object.entries(E.roles).map(([k,label])=>`<label>${label}<select data-role71="${k}"><option value="">Automatisch</option>${xi.filter(p=>p.pos!=="TW"||k==="captain").map(p=>`<option value="${esc(p.id)}" ${c.roles[k]===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select></label>`).join("")}</div><p>Aktive Rollen stärken den Spielaufbau, Standards oder die Abwehr. Vorstoßen stärkt den Angriff auf Kosten der Defensive.</p><div class="slots71">${xi.map(p=>`<label>${esc(p.name)}<select data-order71="${esc(p.id)}">${E.instructions.map(v=>`<option ${v===c.orders[p.id]?"selected":""}>${v}</option>`).join("")}</select></label>`).join("")}</div></details>`;
}
function business(){
  const c=E.officeData(state),g=state.schedule.slice(state.round).flat().find(x=>x.home===state.clubId),open=state.round<34;
  const btn=(key,label,value="",disabled=false)=>`<button class="secondary" data-biz="${key}" data-val="${value}" ${disabled||!open?"disabled":""}>${label}</button>`;
  const costs=c.ledger.filter(x=>x.season===state.season),sum=sign=>costs.reduce((a,x)=>a+(Math.sign(x.amount)===sign?x.amount:0),0);
  return title("Stadion & Finanzen",esc(club().name),'<button class="secondary" data-page="fans">Fans & Presse →</button>')+
  `<div class="metrics">${privateMetric("Budget",moneyShort(club().budget))}${privateMetric("Einnahmen",moneyShort(sum(1)),"Laufende Saison")}${privateMetric("Ausgaben",moneyShort(-sum(-1)),"Laufende Saison")}${privateMetric("Betriebsergebnis",moneyShort(sum(1)+sum(-1)),"Ohne Transfers & Training")}</div>
  <div class="dash-grid"><section class="panel club71"><h2>Stadion · ${c.capacity.toLocaleString("de-DE")} Plätze</h2><p>${g?"Nächstes Liga-Heimspiel gegen "+esc(team(g.away).name):"Keine weiteren Liga-Heimspiele"}</p>
  ${g?`<div class="gate71"><strong>${E.attendance(state,g.away).toLocaleString("de-DE")}</strong> erwartete Zuschauer</div>${privateMeter(100*E.attendance(state,g.away)/c.capacity)}<p>Erwartete Eintrittserlöse · ${money(E.attendance(state,g.away)*c.price)}</p>`:""}
  <div class="line71">${btn("price","− 1 €",c.price-1,c.price<=8)}<b>Ticket · ${c.price} €</b>${btn("price","+ 1 €",c.price+1,c.price>=65)}</div>
  <p>Über ${[0,39,30,22][club().division]} € sinkt die Fanlaune bei Heimspielen. Der Fanshop verkauft automatisch nach Besucherzahl und Stimmung.</p>${btn("expand","2.000 Plätze ausbauen · 500.000 €","",club().budget<500000||c.capacity>=80000)}</section>
  <section class="panel club71"><h2>Hauptsponsor</h2><p>Vertrag bis Saisonende · Zahlungen je Ligaspiel. Einmal pro Saison kannst du bei einem Sponsor 5.000 € mehr verlangen. Fanlaune und Ruf verbessern deine Chancen.</p>${E.partners.map(([name,base,bonus],i)=>`<div class="line71"><div><b>${name}</b><small>${money(base+(c.bid?.id===i?c.bid.extra:0))} fest + ${money(bonus)} pro Sieg</small></div>${c.partner?c.partner.id===i?"✓ Aktiv":"":btn("partner","Abschließen",i)+(c.bid?c.bid.id===i?(c.bid.extra?"Zuschlag gewährt":"Zuschlag abgelehnt"):"":btn("negotiate","Verhandeln",i))}</div>`).join("")}</section></div>
  <section class="panel club71"><h2>Betriebsabrechnung</h2><p>Eintritt, Fanshop, Stadion, Spielergehälter, Liga, Pokal, Fans und Sponsoring. Personal und Vereinsbetrieb: ${money(E.clubCosts(state))} je Ligaspieltag.</p>${costs.map(x=>`<div class="line71"><span>ST ${x.round+1} · ${esc(x.label)}</span><b class="${x.amount<0?"bad-text":"good-text"}">${money(x.amount)}</b></div>`).join("")||"<p>Noch keine Buchungen.</p>"}</section>`;
}
function fans(){
  const c=E.officeData(state),r=team(c.rival),dates=state.schedule.map((games,i)=>({i,g:games.find(x=>[x.home,x.away].includes(r.id)&&[x.home,x.away].includes(state.clubId))})).filter(x=>x.g);
  const quotes={win:"Wir holen die drei Punkte.",calm:"Wir bleiben ruhig.",fans:"Wir spielen für die Kurve."};
  return title("Fans & Presse",esc(club().name),'<button class="secondary" data-page="business">Stadion & Finanzen →</button>')+
  `<div class="dash-grid"><section class="panel club71"><h2>Fankurve · ${c.fans} % Zustimmung</h2>${privateMeter(c.fans,c.fans<40)}<p>Die Stimmung beeinflusst Zuschauerzahl und Fanshop-Umsatz. Ein Fantag bringt bis zu fünf Punkte.</p><button class="secondary" data-biz="fans" ${c.day===E.careerClock(state)||club().budget<35000||state.round===34||c.fans===100?"disabled":""}>Fantag veranstalten · 35.000 €</button></section>
  <section class="panel club71"><h2>Rivalität</h2><div class="career-club-line">${icon(r,"big")}<b>${esc(r.name)}</b></div><p>Derbys ziehen mehr Zuschauer an. Sieg und Niederlage zählen dreifach für die Stimmung.</p>${dates.map(({i,g})=>`<div class="line71">ST ${i+1} · ${g.home===r.id?"Auswärts":"Heim"}<b>${score(g)}</b></div>`).join("")||"<p>Diese Saison kein Ligaderby.</p>"}</section></div>
  <section class="panel club71"><h2>Pressekonferenz</h2>${state.round===34?"<p>Saison beendet</p>":c.press?`<p>Deine Aussage zum nächsten Ligaspiel · „${quotes[c.press]}“</p>`:`<p>Wie geht ihr in das Ligaspiel gegen ${esc(team([E.nextGame(state).home,E.nextGame(state).away].find(id=>id!==state.clubId)).name)}?</p><div class="slots71">${Object.entries(quotes).map(([k,v],i)=>`<button class="secondary" data-biz="press" data-val="${k}">${v}<small>${["Sieg +4, sonst −4","Bei Punktverlust +1","Sofort +1, bei Sieg zusätzlich +1"][i]}</small></button>`).join("")}</div>`}</section>
  <section class="panel club71"><h2>Lokalsport</h2>${c.media.map(x=>`<div class="line71"><div><small>S${x.season} · ST ${x.round}</small><b>${esc(x.title)}</b><p>${esc(x.body)}</p></div></div>`).join("")||"<p>Die erste Ausgabe erscheint nach dem Spiel.</p>"}</section>`;
}
function ticker71(log){return log.map(x=>`<div class="tick71"><b>${x.min}′</b><span>${esc(x.text)}</span></div>`).join("");}
function liveView(){
  const l=state.live,g=E.liveGame(state),pool=club().squad,xi=state.lineup.filter(id=>!E.sent85(state,id)).map(id=>pool.find(p=>p.id===id)),q=xi.find(p=>p.id===exitPlayer)??xi[0];exitPlayer=q.id;
  const bench=pool.filter(p=>p.pos===q.pos&&E.isAvailable(p)&&!state.lineup.includes(p.id)&&!l.out.includes(p.id));
  const match85=E.matchPlan(state,g);
  const dots=l.film?"":[g.home,g.away].map((id,k)=>{
    const info=match85[k],rows=E.assignedSlots(info.team.squad,info.ids,info.formation).reverse();
    let number=0;
    return rows.map((row,i)=>Array.from({length:row.count},(_,j)=>{
      const player=row.slots[j]?.player;if(!player||E.off85(state,player.id))return "";
      const booked=l.incidents?.some(e=>e.playerId===player.id&&e.type==="yellow");
      const own=id===state.clubId,plan=state.coach.plan;
      const shift=own&&i?(plan.line-1)*(i===1?5:2)+(plan.press-1)*2+(state.tactic==="Offensiv"?2:state.tactic==="Defensiv"?-2:0):0;
      const x=Math.max(9,Math.min(49,5+40*i/(rows.length-1)+shift)),y=50+(100*(j+1)/(row.count+1)-50)*(own?1+.24*(plan.width-1):1);
      return `<i title="${esc(player.name)}" class="${booked?"booked85":""}" style="left:${k?100-x:x}%;top:${y}%;background:${k?"#ffd692":"#d4fca1"};animation-duration:${own?4-plan.tempo:3}s;animation-delay:-${++number*.37}s">${number}</i>`;
    }).join("")).join("");
  }).join("");
  return `<main class="live71 ${l.cup?"cup-live":""} ${liveTimer?"playing":""}">${showNotice()}<div class="panel-head"><h2>Live · ${l.cup?esc(E.cupLabel(state,l.cup)):"Spieltag "+(state.round+1)}</h2><div class="topbar-right"><b>${l.min}′ ${l.min===45?"Halbzeit":liveTimer?"":"Pause"}</b>${helpButton()}${newsBell()}</div></div>
  <div class="dash-grid"><section class="panel">${matchup({...g,hg:l.hg,ag:l.ag})}${liveStatus85(g,match85)}${l.film?filmRC(l.film):`<div class="field71 ${l.side?"reverse":""}">${dots}<b></b></div>`}
  <div class="line71 controls7"><button class="primary" data-live="toggle">${liveTimer?"Pause":"Weiter"}</button><button class="secondary" data-live="step">+5 Min.</button><button class="secondary" data-live="finish">Bis Abpfiff</button></div>
  <div class="segments">${E.TACTICS.map(t=>`<button data-live="tactic" data-choice="${t}" class="${t===state.tactic?"selected":""}">${t}</button>`).join("")}</div>
  ${liveSheet11(l,match85,xi,q,bench)}</section>
  <section class="panel ticker11"><h2>Live-Ticker</h2>${ticker71(l.log.slice(0,6))}</section></div></main>`;
}
app.addEventListener("focusin",e=>{if(state?.live&&liveTimer&&(e.target.id?.startsWith("plan82-")||e.target.id==="formation82")){stop71();const button=app.querySelector?.('[data-live="toggle"]');if(button)button.textContent="Weiter";app.querySelector?.(".live71")?.classList.remove("playing");}});
function stop71(){if(liveTimer)clearInterval(liveTimer);liveTimer=null;}
function action71(d){
  if(!d.biz&&!d.live)return false;
  try{
    notice="";
    if(d.biz){
      if(["expand","partner","fans"].includes(d.biz)&&!confirm("Diese Vereinsentscheidung verbindlich bestätigen?"))return true;
      E.clubAction(state,d.biz,d.biz==="press"?d.val:Number(d.val));notice="Vereinsentscheidung gespeichert.";
    }else{
      if(d.live!=="tick"&&d.live!=="toggle")stop71();
      if(d.live==="cup-stage"){E.stageCup(state);window.scrollTo(0,0);}
      if(d.live==="cup-quick"){matchSelection8=null;E.playRound(state);shownRound=state.round-1;fixtureDivision=club().division;page="fixtures";notice="Pokalspiel und Spieltag abgeschlossen.";}
      if(d.live==="start"){tour11=tour11||false;E.kickOff(state,true);exitPlayer=null;window.scrollTo(0,0);}
      if(d.live==="toggle"){if(liveTimer)stop71();else liveTimer=setInterval(()=>action71({live:"tick"}),2400);}
      if(["step","tick","finish"].includes(d.live)){
        do{E.liveStep(state);}while(d.live==="finish"&&state.live);
        if(!state.live){matchSelection8=null;stop71();shownRound=state.pendingCup?state.round:state.round-1;fixtureDivision=club().division;page="fixtures";notice=state.pendingCup?"Abpfiff · Pokalspiel steht an.":"Abpfiff · Spieltag abgeschlossen.";window.scrollTo(0,0);}
        else if(state.live.min===45||state.live.interrupt){
          stop71();const injured=state.lineup.find(id=>E.off85(state,id)==="injury");
          if(injured)exitPlayer=injured;
          if(state.live.interrupt)notice="Spiel unterbrochen · "+state.live.incidents.filter(x=>x.min===state.live.min&&x.type!=="yellow").map(x=>x.name+" · "+x.detail).join(" / ");
        }
      }
      if(d.live==="swap"){liveTab11="";E.sub(state,exitPlayer,document.getElementById("enter71").value);notice="Wechsel durchgeführt.";window.scrollTo(0,0);}
      if(d.live==="tactic"&&E.TACTICS.includes(d.choice)){state.tactic=d.choice;state.live.log.unshift({min:state.live.min,text:"Ausrichtung · "+d.choice});}
    }
    save();
  }catch(e){stop71();notice=e.message;}
  render();return true;
}
function helpButton(){return '<button class="help-trigger" data-help="open" aria-label="Spielhilfe zum aktuellen Bereich öffnen" title="Spielhilfe">?</button>';}
function helpContext(){
 if(slotOpenRC)return "save";
 if(dbOpen)return "database";
 if(choosing)return "start";
 if(launch||!state)return "";
 if(state.live)return "live";
 if(state.pendingCup)return "competitions";
 if(page==="dashboard"&&state.summer)return "summer";
 if(page==="hub")return ["hub","competitions","kabine","fans","hub","scouting","career","private","summer","save"][areaRC]||"hub";
 return ({profile:"squad",league:"competitions",fixtures:"competitions",cups:"competitions",office:"business"})[page]||page;
}
function helpAction(value){
 if(value==="close"){
  helpOpen=false;helpTopic="";helpQuery="";render();window.scrollTo(0,helpScroll);
  app.querySelector?.('[data-help="open"],[data-help="index-open"]')?.focus?.({preventScroll:true});return;
 }
 if(value==="open"||value==="index-open"){
  helpScroll=window.scrollY||0;helpOpen=true;helpTopic=value==="open"?helpContext():"";helpQuery="";
  if(state?.live)stop71();
 }else if(!helpOpen)return;
 else if(value==="index"){helpTopic="";helpQuery="";}
 else if(value.startsWith("topic:")){const id=value.slice(6);if(!window.FMHelp.find(id))return;helpTopic=id;}
 render();window.scrollTo(0,0);
 app.querySelector?.(".help-close")?.focus?.({preventScroll:true});
}
function render(){
  if(helpOpen){app.innerHTML=window.FMHelp.render(helpTopic,helpQuery);return;}
  if(state){E.configure(state.teams.length);E.plus(state);}
  if(slotOpenRC){app.innerHTML='<main class="editor81"><div class="help-extra">'+helpButton()+'</div>'+showNotice()+slotsViewRC()+'</main>';return;}
  document.title=state&&!launch?"Football Manager 2027 – "+club().name:"Football Manager 2027";
  if(dbOpen){app.innerHTML='<div class="help-extra">'+helpButton()+'</div>'+databaseEditor();return;}
  if(launch||!state){app.innerHTML=(choosing?welcome():launchScreen())+'<input id="import-file" type="file" accept=".json,application/json" hidden>';
    return;}
  if(state.live){app.innerHTML=liveView();if(liveTab11)show11("live11");return;}liveTab11="";
  if(state.pendingCup){app.innerHTML=pendingCupView();return;}
  const views={hub:hubView,personnel:personnelPage,business,fans,dashboard,summer:summerPage,squad,tactics,training,league,cups,fixtures,market,scouting,office,profile,career:careerPage,private:privateLife};
  app.innerHTML=`<div class="shell" data-view="${page}" data-day="1" ${M.pendingUnlock(manager())!==null||E.pendingTrophy(state)?"inert":""}><aside class="sidebar"><button class="brand brand-home" data-action="home" aria-label="Hauptmenü">${brandMark()}<div><strong>FM 2027</strong><small>Hauptmenü</small></div></button><div class="current-team">${icon(club(),"big")}<div><b>${esc(club().name)}</b><small>${E.leagueName(club().division)} · Saison ${state.season}</small></div></div><nav>${nav.map(([key,label,symbol])=>`<button class="${page===key?"active":""}" data-page="${key}"><span class="nav-icon">${symbol}</span><span>${label}</span></button>`).join("")}</nav><div class="sidebar-foot"><span class="online-dot"></span> ${status()}<small>Version 1.0-rc11</small></div></aside>
  <main class="content">${home2()}${showNotice()}${guide11()}${sectionNav11()}${screen6(views)}</main>${mobile90()}</div><input id="import-file" type="file" accept=".json,application/json" hidden>${unlockDialog()}${trophyDialog()}`;
  if(page!=="fixtures")shortcuts6();
  if(panel11){app.insertAdjacentHTML("beforeend",options11());show11("settings11")}
  focus11();
  const planInput6=app.querySelector?.("#plan6");
  if(planInput6&&planSearch6){planInput6.value=planSearch6;filterTraining6(planInput6)}
  if(askIntro){app.insertAdjacentHTML("beforeend",introDialog());
    const dlg=app.querySelector?.(".intro3");
    if(dlg?.showModal){dlg.addEventListener("cancel",e=>{e.preventDefault();decideIntro("skip")});dlg.showModal();}
    else if(dlg)dlg.setAttribute("open","");
  }
  const thread=app.querySelector?.(".thread5");if(thread)thread.scrollTop=thread.scrollHeight;
  if(page==="hub"){const a=app.querySelector?.(".railRC .selected");if(a?.parentElement)a.parentElement.scrollLeft=Math.max(0,a.offsetLeft-a.parentElement.offsetLeft-70);}
  if(M.pendingUnlock(manager())!==null)document.getElementById("unlock-confirm")?.focus?.();else if(E.pendingTrophy(state))document.getElementById("trophy-confirm")?.focus?.();
}
app.addEventListener("click",event=>{
  const b=event.target.closest("button");if(!b||b.disabled)return;
  const d=b.dataset;
  if(event11(d,b))return;
  if(d.offline7){check90(true);return}
  if(d.top6){window.scrollTo(0,0);return}
  if(d.detail6){detailed6=!detailed6;render();return}
  if(d.intro){decideIntro(d.intro);return}
  if(d.profileSwitch){window.location.hash=profile56?"profil54":"profil56";window.location.reload();return}
  if(d.help){
    if(d.help==="index-open")document.getElementById("menu90")?.close?.();
    helpAction(d.help);return;
  }
  if(helpOpen)return;
  if(d.page==="chat"&&!state.live&&!state.pendingCup){inboxOpen=false;notice="";page="hub";areaRC=2;chat5=chatSearch5="";render();window.scrollTo(0,0);return}
  if(d.tac5){tacTab5=d.tac5;render();return}
  if(d.swap5){swap5(d.swap5);return}
  if(d.unpin5){selectedRC=null;render();return}
  if(d.chat5!==undefined){openChat5(d.chat5);return}
  if(d.mask5){mask5=!mask5;render();return}
  if(d.ledger5){ledger5=d.ledger5;render();return}
  if(d.group4){group4=d.group4;render();return}
  if(d.clear4){group4=status4="Alle";find4="";sortKey="pos";render();return}
  if(d.young4){marketFilters.maxAge=marketFilters.maxAge<=21?99:21;compareTarget=null;marketLimit=60;render();return}
  if(d.rc){rcAction(d.rc,b);return;}
  if(d.menu){const dialog=document.getElementById("menu90");if(d.menu==="open"){dialog.showModal();dialog.scrollTop=0;}else dialog.close();return;}
  if(state&&!launch&&M.pendingUnlock(manager())!==null){
    if(d.privateAction==="unlock-explore"||d.privateAction==="unlock-dismiss"){
      M.revealNext(state);save();
      if(d.privateAction==="unlock-explore"){privateTab="assets";privateFilter="Alle";page="private";}
      render();if(d.privateAction==="unlock-explore")window.scrollTo(0,0);
    }
    return;
  }
  if(dbClick(d))return;
  if(dbOpen)return;
  if(state&&!launch&&E.pendingTrophy(state)&&!state.pendingCup&&!state.live){
    if(d.trophy==="dismiss"){E.dismissTrophy(state);save();render();}return;
  }
  if(state&&!launch&&strategyClick85(d))return;
  if(state?.live&&d.replace85){stop71();liveTab11="Wechsel";exitPlayer=d.replace85;notice="Ersatzspieler auswählen und Wechsel bestätigen.";render();document.getElementById("enter71")?.focus?.();return;}
  if(state&&!launch&&coachAction(d))return;
  if(state&&!launch&&state.pendingCup&&!state.live){if(inboxClick(d))return;if(d.live)action71(d);return;}
  if(state&&!launch&&inboxClick(d))return;
  if(state&&!launch&&featureClick(d))return;
  if(d.page||d.action==="home")inboxOpen=false;
  if(action71(d))return;
  if(d.match8){const x=matches8().find(x=>x.key===d.match8);if(x){matchSelection8=x.key;notice="";render();window.scrollTo(0,0);}return}
  if(d.matchBack8){matchSelection8=null;render();window.scrollTo(0,0);return}
  if(d.chooseDivision){chooseDivision=Number(d.chooseDivision);chosen=(chooseDivision-1)*18;render();return;}
  if(d.leagueView){leagueView=Number(d.leagueView);render();return;}
  if(d.fixtureDivision){matchSelection8=null;fixtureDivision=Number(d.fixtureDivision);render();return;}
  if(d.cupView){matchSelection8=null;cupView=d.cupView;cupStage=null;render();return;}
  if(d.cupStage){matchSelection8=null;cupStage=Number(d.cupStage);render();return;}
  marketClick(event);
  if(careerClick(d))return;
  if(privateClick(d))return;
  if(d.retrainStart||d.retrainStop||d.rolePrimary){
    try{
      if(d.retrainStart){E.startRetraining(state,d.retrainStart,d.retrainRole);notice="Positionsumschulung begonnen. Fortschritt folgt mit jeder Trainingseinheit.";}
      else if(d.retrainStop){E.cancelRetraining(state,d.retrainStop);notice="Umlernen pausiert. Der erreichte Fortschritt bleibt erhalten.";}
      else if(confirm("Die erlernte Position dauerhaft als Hauptposition übernehmen?")){E.changePrimaryRole(state,d.rolePlayer,d.rolePrimary);notice="Hauptposition geändert.";}
      save();
    }catch(e){notice=e.message;}
    render();return;
  }
  if(d.profile){if(page!=="profile")backScroll4=window.scrollY||0;profileBack=page==="profile"?profileBack:page;profileId=d.profile;page="profile";render();window.scrollTo(0,0);return;}
  if(d.watch){try{const on=E.toggleWatch(state,d.watch);notice=on?"Spieler zur Beobachtungsliste hinzugefügt.":"Spieler von der Beobachtungsliste entfernt.";save();}catch(e){notice=e.message;}render();return;}
  if(d.scout){try{const f=E.findPlayer(state,d.scout);if(f&&confirm(f.p.name+" für "+money(E.scoutCost(state))+" scouten? Bericht folgt nach "+E.scoutDuration(state)+" Spieltag(en) oder Vorbereitungswochen.")){E.startScout(state,d.scout);save();notice=state.news[0].body;}}catch(e){notice=e.message;}render();return;}
  if(d.cancelScout){if(confirm("Scoutauftrag abbrechen? Die Gebühr wird nicht erstattet.")){E.cancelScout(state,d.cancelScout);save();notice="Scoutauftrag abgebrochen.";}render();return;}
  if(d.scoutTab){scoutTab=d.scoutTab;scoutLimit=30;render();return;}
  if(d.summerMarket){marketTab="Kaufen";resetMarketFilters();if(E.ROLE_DEFS[d.summerMarket]){marketFilters.role=d.summerMarket;position=E.ROLE_DEFS[d.summerMarket].group;}else position=d.summerMarket;page="market";render();window.scrollTo(0,0);return;}
  if(d.summerRenew){try{const p=club().squad.find(q=>q.id===d.summerRenew);if(p&&confirm(p.name+" bis Ende Saison "+(p.until+2)+" verlängern? Neues Gehalt "+money(E.renewalWage(state,p))+" pro Spieltag.")){E.renew(state,p.id);save();notice=state.news[0].body;}}catch(e){notice=e.message;}render();return;}
  if(d.camp){try{const camp=E.CAMPS[d.camp];if(confirm(camp.name+" für "+money(camp.cost)+" buchen?")){E.runCamp(state,d.camp);save();notice=camp.name+" abgeschlossen.";}}catch(e){notice=e.message;}render();return;}
  if(b.dataset.page){matchSelection8=null;planSearch6="";notice="";page=b.dataset.page;if(page==="hub")areaRC=0;if(page!=="tactics")formationDraft=null;if(page==="fixtures"){shownRound=Math.max(0,Math.min(state.round-1,33));fixtureDivision=club().division;}if(page==="league")leagueView=club().division;if(page==="cups")cupStage=null;render();window.scrollTo(0,0);return;}
  if(b.dataset.club!==undefined){chosen=Number(b.dataset.club);render();return;}
  if(b.dataset.formation){changeFormation(b.dataset.formation);return;}
  if(b.dataset.tactic){state.tactic=b.dataset.tactic;save();render();return;}
  if(b.dataset.player){E.selectPlayer(state,b.dataset.player);save();render();return;}
  if(b.dataset.train){if(E.train(state,b.dataset.train)){notice="Training abgeschlossen.";save();render();}return;}
  switch(b.dataset.action){
    case "profile-back":page=profileBack;profileId=null;render();window.scrollTo(0,backScroll4);break;
    case "run-training":{const prev=state.lineup.slice();if(E.train(state)){save();const change=E.changes11(state,prev);notice=change?"Startelf geändert. "+change+" Bitte erneut bestätigen.":state.news[0].body;render();}break;}
    case "more-scout":scoutLimit+=30;render();break;
    case "reset-scout-filter":scoutPosition="Alle";scoutMaxAge=40;scoutMinRating=0;scoutMinPotential=0;scoutSearch="";scoutLimit=30;render();break;
    case "dismiss":notice="";render();break;
    case "home":panel11=liveTab11="";tour11=false;matchSelection8=null;formationDraft=null;launch=true;choosing=false;render();window.scrollTo(0,0);break;
    case "continue":matchSelection8=null;if(state){launch=false;choosing=false;page="dashboard";render();window.scrollTo(0,0);}break;
    case "new-career":style11="classic";newDifficulty="hard";choosing=true;launch=true;render();window.scrollTo(0,0);break;
    case "start":if(!state||confirm("Die aktuelle Karriere wirklich durch eine neue ersetzen? Sichere sie vorher über das Hauptmenü.")){newGame(chosen);window.scrollTo(0,0);}break;
    case "play":matchSelection8=null;try{if(page!=="dashboard"&&E.validateLineup(state)&&E.preparation(state).limited&&!confirm("Ohne Aufstellungsprüfung und Training liegt deine Siegchance bei höchstens 30 %. Trotzdem simulieren?"))return;E.playRound(state);shownRound=state.round-1;fixtureDivision=club().division;cupStage=null;notice="Spieltag "+state.round+" wurde simuliert.";save();page="fixtures";}catch(e){notice=e.message;page=state.summer?"summer":"tactics";}render();window.scrollTo(0,0);break;
    case "nextseason":{
      const plan=E.summerPlan(state);
      if(plan.expiring.length&&!confirm(plan.expiring.length+" auslaufende Verträge sind noch offen. Diese Spieler werden durch Nachwuchsspieler ersetzt. Fortfahren?"))break;
      if(E.nextSeason(state)){notice="Die drei Vorbereitungswochen haben begonnen.";shownRound=0;leagueView=null;fixtureDivision=null;cupStage=null;recordSeason=null;page="summer";save();render();window.scrollTo(0,0);}break;}
    case "summer-advance":try{
      if(state.summer?.week===E.SUMMER_WEEKS&&(!E.preparation(state).checked||state.training.campSeason!==state.season)&&!confirm("Startelf noch nicht bestätigt oder kein Trainingslager gebucht. Trotzdem die Saison beginnen?"))break;
      const done=E.advanceSummer(state);notice=done?"Die neue Saison kann beginnen!":"Vorbereitungswoche "+state.summer.week+" beginnt.";page=done?"dashboard":"summer";save();render();window.scrollTo(0,0);
    }catch(e){notice=e.message;render();}break;
    case "last-fixture":matchSelection8=null;shownRound=state.round-1;fixtureDivision=club().division;page="fixtures";render();window.scrollTo(0,0);break;
    case "check-xi":try{E.confirmLineup(state);notice="Startelf bestätigt.";save();page="dashboard";}catch(e){notice=e.message;}render();window.scrollTo(0,0);break;
    case "auto":selectedRC=null;state.plus.layout={};E.ensureCoverage(state,club(),state.formation,true);state.lineup=E.autoLineup(club().squad,state.formation,state.difficulty);state.reviewed=E.validateLineup(state);save();render();break;
    case "edit-formation":formationDraft=formationDraft?null:draftFromFormation(state.formation);render();break;
    case "cancel-formation":formationDraft=null;render();break;
    case "apply-formation":if(formationDraft)changeFormation(draftName(formationDraft));break;
    case "prevround":matchSelection8=null;shownRound--;render();break;
    case "nextround":matchSelection8=null;shownRound++;render();break;
    case "export":{const a=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));a.href=url;a.download="football-manager-2027-spielstand.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);break;}
    case "import":document.getElementById("import-file").click();break;
    case "reset":if(confirm("Aktuelle Karriere wirklich löschen? Exportiere sie vorher, falls du sie behalten möchtest.")){try{localStorage.removeItem(SAVE);}catch(e){saveError=true;}state=null;formationDraft=null;compareTarget=null;compareOwn=null;launch=true;choosing=false;notice="";render();}break;
  }
});
app.addEventListener("input",e=>{
  if(e.target.id==="find6"){filterMenu6(e.target);return}
  if(e.target.id==="plan6"){
    planSearch6=e.target.value;filterTraining6(e.target);
    return;
  }
 if(e.target.id==="find-chat5"){chatSearch5=e.target.value;const cursor=e.target.selectionStart;render();const el=app.querySelector("#find-chat5");el.focus({preventScroll:true});el.setSelectionRange(cursor,cursor);return}
  if(helpOpen&&e.target.id==="help-search"){
    helpQuery=e.target.value;
    const results=document.getElementById("help-results");
    if(results)results.innerHTML=window.FMHelp.indexes(helpQuery);
    return;
  }
  if(e.target.id==="queryRC"){queryRC=e.target.value;render();const el=document.getElementById("queryRC");el.focus();el.setSelectionRange(queryRC.length,queryRC.length);return;}
  if(e.target.id==="squad-find"){
    find4=e.target.value;const cursor=e.target.selectionStart;render();
    const el=document.getElementById("squad-find");el.focus({preventScroll:true});el.setSelectionRange(cursor,cursor);return;
  }
  if(e.target.id==="market-search"){
    marketSearch=e.target.value;marketLimit=60;compareTarget=null;
    const start=e.target.selectionStart,end=e.target.selectionEnd;render();const next=document.getElementById("market-search");next?.focus?.();if(start!=null)next?.setSelectionRange?.(start,end);return;
  }
  if(e.target.id!=="scout-search")return;
  scoutSearch=e.target.value;scoutLimit=30;
  const start=e.target.selectionStart,end=e.target.selectionEnd;
  render();const next=document.getElementById("scout-search");next?.focus?.();if(start!==null&&start!==undefined)next?.setSelectionRange?.(start,end);
});
app.addEventListener("change",async e=>{
  if(helpOpen)return;
  if(e.target.id?.startsWith("plan82-")||e.target.id==="formation82"){
    stop71();notice="";
    try{
      if(e.target.id==="formation82"){
        const text=E.liveFormation(state,e.target.value);
        if(confirm("Formation ändern? "+text))E.liveFormation(state,e.target.value,true);
      }else E.changePlan(state,e.target.id.slice(7),Number(e.target.value));
      save();
    }catch(err){notice=err.message;}
    render();return;
  }
  if(e.target.id?.startsWith("db-")){await dbChange(e);return;}
  if(e.target.id==="youth-focus"){try{E.setYouthFocus(state,e.target.value);save();}catch(err){notice=err.message;}render();return;}
  if(e.target.id==="exit71"){stop71();exitPlayer=e.target.value;render();return;}
  if(e.target.id==="enter71"){stop71();return;}
  const ds=e.target.dataset||{};
  if(ds.role71||ds.order71){const c=E.officeData(state);if(ds.role71)c.roles[ds.role71]=e.target.value;else c.orders[ds.order71]=e.target.value;save();return;}
  marketChange(e);
  const key=e.target.id||"";
  if(key==="inbox-filter"){inboxFilter=e.target.value;render();return;}
  if(key.startsWith("retrain-target-")){roleDrafts[key.slice("retrain-target-".length)]=e.target.value;render();return;}
  if(key==="new-difficulty"&&Object.hasOwn(E.DIFFICULTIES,e.target.value)){newDifficulty=e.target.value;render();return;}
  if(key==="game-difficulty"){try{E.setDifficulty(state,e.target.value);save();notice="Schwierigkeit: "+E.difficultyOf(state).name;}catch(err){notice=err.message;}render();return;}
  if(key==="job-division"){jobDivision=e.target.value;applicationTarget=null;render();return;}
  if(key==="job-target"){applicationTarget=Number(e.target.value);render();return;}
  if(key==="national-formation"||key==="national-tactic"){
    try{if(key==="national-formation")E.setNationalFormation(state,e.target.value);else if(E.TACTICS.includes(e.target.value))state.career.national.tactic=e.target.value;save();}catch(e){notice=e.message;}render();return;
  }
  if(["manager-name","manager-preference","manager-routine"].includes(key)){
    try{
      if(key==="manager-name")M.setName(state,e.target.value);
      if(key==="manager-preference")M.setPreference(state,e.target.value);
      if(key==="manager-routine")M.setRoutine(state,e.target.value);
      save();notice="Privatprofil gespeichert.";
    }catch(err){notice=err.message;}
    render();return;
  }
  if(key==="team-focus"||key==="team-intensity"){
    E.setTrainingPlan(state,key==="team-focus"?e.target.value:state.training.focus,key==="team-intensity"?e.target.value:state.training.intensity);save();render();document.getElementById(key)?.focus?.();return;
  }
  if(key.startsWith("individual-")){try{E.setPlayerTraining(state,key.slice("individual-".length),e.target.value);save();notice="Individueller Trainingsplan gespeichert.";}catch(err){notice=err.message;}render();document.getElementById(key)?.focus?.();return;}
  if(["scout-position","scout-age","scout-rating","scout-potential","scout-search"].includes(key)){
    if(key==="scout-position")scoutPosition=e.target.value;
    if(key==="scout-age")scoutMaxAge=Number(e.target.value);
    if(key==="scout-rating")scoutMinRating=Number(e.target.value);
    if(key==="scout-potential")scoutMinPotential=Number(e.target.value);
    if(key==="scout-search")scoutSearch=e.target.value;
    scoutLimit=30;render();document.getElementById(key)?.focus?.();return;
  }
  if(e.target.id==="formation"){changeFormation(e.target.value);return;}
  if(formationDraft&&e.target.id.startsWith("formation-")){
    const key=e.target.id.slice("formation-".length);
    if(Object.hasOwn(formationDraft,key)){formationDraft[key]=Number(e.target.value);render();document.getElementById(e.target.id)?.focus?.();}
    return;
  }
  if(e.target.id==="status4"){status4=e.target.value;render();return}
  if(e.target.id==="sort"){sortKey=e.target.value;render();}
  if(e.target.id==="record-season"){recordSeason=Number(e.target.value);render();return;}
  if(e.target.id==="round"){shownRound=Number(e.target.value);render();}
  if(e.target.id==="import-file"&&e.target.files[0]){
    try{const parsed=JSON.parse(await e.target.files[0].text());if(!E.isSave(parsed))throw Error("Ungültiger oder inkompatibler Spielstand.");if(state&&!confirm("Den aktuellen Spielstand durch die Sicherung ersetzen?"))return;state=E.upgrade(parsed);careerTab="board";jobDivision="Alle";applicationTarget=null;leagueView=null;fixtureDivision=null;cupStage=null;recordSeason=null;privateTab="overview";privateFilter="Alle";profileId=null;scoutTab="Spielersuche";formationDraft=null;compareTarget=null;compareOwn=null;launch=false;choosing=false;page="dashboard";save();notice=saveError?notice:"Spielstand geladen.";}catch(err){notice="Import fehlgeschlagen: "+err.message;}render();
  }
});
function changeFormation(name){selectedRC=null;
  try{E.setFormation(state,name);formationDraft=null;notice="Formation "+name+" übernommen.";save();}
  catch(err){notice=err.message;}
  render();
}
let marketTab="Kaufen",position="Alle",term=3,affordable=false,marketDivision="Alle",marketLimit=60,marketSearch="";
const marketDefaults=()=>({role:"Alle",sort:"rating-desc",minRating:0,minPotential:0,maxAge:99,maxFee:0,maxWage:0,minFitness:0,fitOnly:false,watchedOnly:false});
let filtersOpen90=false,roomOpen90=false;
let marketFilters=marketDefaults();
function resetMarketFilters(){
  marketFilters=marketDefaults();position="Alle";term=3;affordable=false;marketDivision="Alle";marketLimit=60;marketSearch="";compareTarget=null;compareOwn=null;
}
const marketSorts={"role-desc":"Positionsstärke ↓","rating-desc":"Stärke ↓","rating-asc":"Stärke ↑","potential-desc":"Potenzial ↓","potential-asc":"Potenzial ↑","growth-desc":"Entwicklungsspielraum ↓","age-asc":"Alter ↑ (jüngste zuerst)","age-desc":"Alter ↓","fee-asc":"Ablöse / Marktwert ↑","fee-desc":"Ablöse / Marktwert ↓","market-asc":"Marktwert ↑","market-desc":"Marktwert ↓","wage-asc":"Gehalt ↑","wage-desc":"Gehalt ↓","fitness-desc":"Fitness ↓","morale-desc":"Moral ↓","contract-asc":"Vertragsende ↑","goals-desc":"Tore ↓","apps-desc":"Einsätze ↓","name-asc":"Name A–Z"};
function marketSelect(key,label,values){
  return `<label>${label}<select id="mf-${key}">${selectOpts(values,String(marketFilters[key]))}</select></label>`;
}
function marketNumberOptions(items,render,empty="Alle"){
  return {0:empty,...Object.fromEntries(items.map(n=>[n,render?render(n):n]))};
}
function buyer(p){
  return state.teams.filter(t=>t!==club()&&E.transferQuote(state,p,t.id,3).allowed).sort((a,b)=>a.squad.filter(q=>q.pos===p.pos).length-b.squad.filter(q=>q.pos===p.pos).length||a.id-b.id)[0];
}
function chooseComparison(p,t){
  if(compareTarget?.id===p.id&&compareTarget?.team===t.id){compareTarget=null;compareOwn=null;return;}
  compareTarget={id:p.id,team:t.id};
  const ordered=[...club().squad].sort((a,b)=>Number(b.pos===p.pos)-Number(a.pos===p.pos)||b.rating-a.rating||a.name.localeCompare(b.name));
  compareOwn=ordered[0]?.id??null;
}
function comparisonPanel(p,t){
  if(compareTarget?.id!==p.id||compareTarget?.team!==t.id)return "";
  const mine=club(),samePos=mine.squad.filter(q=>q.pos===p.pos);
  const own=mine.squad.find(q=>q.id===compareOwn)||[...samePos].sort((a,b)=>b.rating-a.rating)[0]||mine.squad[0];
  if(!own)return "";
  const report=E.scoutReport(state,p.id),rows=E.comparePlayers(p,own,report?.attributes,E.transferQuote(state,p,t.id,term).wage);
  const sameRank=1+samePos.filter(q=>q.rating>p.rating).length;
  const fmtValue=(value,format)=>value===undefined||value===null?"–":format==="money"?money(value):format==="percent"?value+"%":esc(value);
  const fmtDelta=r=>r.delta===null?"–":r.delta===0?"0":(r.delta>0?"+":"−")+(r.format==="money"?money(Math.abs(r.delta)):r.format==="percent"?Math.abs(r.delta)+" Pp.":Math.abs(r.delta));
  const styleDelta=r=>r.preference==="higher"&&r.delta!==null&&r.delta!==0?(r.delta>0?"advantage":"disadvantage"):"neutral-delta";
  const grouped=[p.pos,...E.POSITIONS.filter(pos=>pos!==p.pos)].map(pos=>{
    const candidates=mine.squad.filter(q=>q.pos===pos).sort((a,b)=>b.rating-a.rating||a.name.localeCompare(b.name));
    return candidates.length?`<optgroup label="${POS_LABEL[pos]}">${candidates.map(q=>`<option value="${esc(q.id)}" ${q.id===own.id?"selected":""}>${esc(q.name)} · Stärke ${q.rating}${state.lineup.includes(q.id)?" · Startelf":""}</option>`).join("")}</optgroup>`:"";
  }).join("");
  return `<section class="comparison-card" id="comparison-panel" aria-label="Spielervergleich">
    <div class="panel-head"><h3>Vergleich mit eigenem Kader</h3><button data-action="close-compare" class="secondary compare-close" aria-label="Vergleich schließen">Schließen ×</button></div>
    <div class="compare-select"><label for="compare-own">Eigenen Spieler auswählen</label><select id="compare-own">${grouped}</select></div>
    <div class="compare-profiles">
      <article>${portrait4(p,t)}<span>Transferziel</span><strong>${esc(p.name)}</strong><small>${esc(t.name)} · ${E.ROLE_DEFS[E.primaryRole(p)].name}</small><b class="compare-rating">${p.rating}<small> Stärke</small></b></article>
      <article>${portrait4(own,mine)}<span>Eigener Spieler</span><strong>${esc(own.name)}</strong><small>${E.primaryRole(own)} · ${state.lineup.includes(own.id)?"Startelf":"Kader"}</small><b class="compare-rating">${own.rating}<small> Stärke</small></b></article>
    </div>
    <div class="compare-summary"><strong>${fmt(p.rating-own.rating)} Stärkepunkte</strong><span>Nach Stärke wäre der Neuzugang auf Rang ${sameRank} von ${samePos.length+1} auf seiner Position.</span></div>
    <div class="bars4">${[["Stärke",p.rating,own.rating],["Potenzial",p.potential,own.potential],["Fitness",p.fitness,own.fitness],["Moral",p.morale,own.morale]].map(([label,a,b])=>`<div><b>${a}</b><i><u style="width:${+a}%"></u></i><small>${label}</small><i><u style="width:${+b}%"></u></i><b>${b}</b></div>`).join("")}</div>
    <details class="compare-depth"><summary>Alle Spieler auf dieser Position (${samePos.length} eigene)</summary><div class="depth-list">${[...samePos.map(q=>({player:q,external:false})),{player:p,external:true}].sort((a,b)=>b.player.rating-a.player.rating||b.player.potential-a.player.potential).map(({player:q,external})=>`<div class="depth-item ${external?"depth-transfer":""}"><div><strong>${esc(q.name)}</strong><small>${external?"Transferziel":state.lineup.includes(q.id)?"Startelf":"Eigener Kader"}</small></div><div class="depth-strength"><span class="meter"><i style="width:${Math.max(0,Math.min(100,q.rating))}%"></i></span><b>${q.rating}</b></div></div>`).join("")}</div></details>
    <div class="compare-table-wrap"><table class="comparison-table"><thead><tr><th>Merkmal</th><th>Transferziel</th><th>Eigener Spieler</th><th>Differenz</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${esc(r.label)}</th><td>${fmtValue(r.left,r.format)}</td><td>${fmtValue(r.right,r.format)}</td><td class="${styleDelta(r)}">${fmtDelta(r)}</td></tr>`).join("")}</tbody></table></div>
    ${report?`<p class="footnote">Fähigkeiten des Transferziels aus Scoutbericht: Saison ${report.season}, ${report.summerWeek?"Vorbereitungswoche "+report.summerWeek:"Spieltag "+report.round}.</p>`:`<div class="comparison-scout"><p>Noch kein Scoutbericht: Detaillierte Fähigkeiten des Transferziels werden nach zwei Spieltagen sichtbar.</p>${profileActionButtons(p,t)}</div>`}<p class="footnote">Differenz = Transferziel minus eigener Spieler. Beim Gehalt wird das Angebot für den Neuzugang dem laufenden Gehalt deines Spielers gegenübergestellt.</p>
  </section>`;
}
function market(){
  const mine=club(),buy=marketTab==="Kaufen";
  const list=marketTab==="Historie"?[]:E.marketPlayers(state,{...marketFilters,buy,position,division:buy?marketDivision:"Alle",search:marketSearch,years:term,affordable:buy&&affordable});
  const filterToggle=(key,label)=>`<button class="secondary ${marketFilters[key]?"selected":""}" data-market-toggle="${key}" aria-pressed="${marketFilters[key]}">${marketFilters[key]?"✓ ":""}${label}</button>`;
  const filters=`<div class="market-filter-grid">
    ${marketSelect("sort","Sortieren nach",marketSorts)}
    <label>Mannschaftsteil <select id="posFilter">${["Alle",...E.POSITIONS].map(x=>`<option ${position===x?"selected":""}>${x}</option>`).join("")}</select></label>
    ${marketSelect("role","Konkrete Position",{Alle:"Alle",...Object.fromEntries(E.ROLE_CODES.filter(r=>position==="Alle"||E.ROLE_DEFS[r].group===position).map(r=>[r,r+" · "+E.ROLE_DEFS[r].name]))})}
    ${buy?`<label>Liga <select id="market-division">${selectOpts({Alle:"Alle",1:"1. Liga",2:"2. Liga",3:"3. Liga",0:"International"},marketDivision)}</select></label>`:""}
    ${marketSelect("minRating","Min. Stärke",marketNumberOptions([45,50,55,60,65,70,75,80,85,90,95],n=>n+"+"))}
    ${marketSelect("minPotential","Min. Potenzial",marketNumberOptions([50,55,60,65,70,75,80,85,90,95],n=>n+"+"))}
    ${marketSelect("maxAge","Max. Alter",{18:"18",20:"20",21:"21",23:"23",25:"25",28:"28",30:"30",33:"33",99:"Alle"})}
    ${marketSelect("maxFee",buy?"Max. Ablöse":"Max. Marktwert",marketNumberOptions([50000,100000,250000,500000,1000000,2000000,3000000,5000000,10000000],money,"Kein Limit"))}
    ${marketSelect("maxWage","Max. Gehalt / Spieltag",marketNumberOptions([500,1000,1500,2500,4000,6000,10000,20000],money,"Kein Limit"))}
    ${marketSelect("minFitness","Min. Fitness",marketNumberOptions([60,70,80,90,100],n=>n+" %"))}
    ${buy?`<label>Vertrag <select id="years">${[1,2,3,4].map(x=>`<option value="${x}" ${term===x?"selected":""}>${x} Saison${x===1?"":"s"}</option>`).join("")}</select></label>`:""}
  </div><div class="market-filter-actions">${buy?`<button class="secondary ${affordable?"selected":""}" data-action="cheap" title="Nur Angebote mit ausreichendem Budget, Wechselinteresse und Vorstandsfreigabe" aria-pressed="${affordable}">${affordable?"✓ ":""}Nur bezahlbare</button>`:""}${filterToggle("fitOnly","Einsatzbereit")}${buy?filterToggle("watchedOnly","Nur Merkliste"):""}<button class="text-btn" data-action="market-reset">Filter zurücksetzen</button></div>`;
  const x=state.plus,history=marketTab==="Historie";
  const tabs=["Kaufen","Mein Kader","Historie"].map(k=>`<button data-tab="${k}" aria-pressed="${marketTab===k}">${k}</button>`).join("");
  const visible=buy?list.filter(({p},i)=>i<marketLimit||p.id===compareTarget?.id):list;
  const rows=visible.map(({p,t,quote})=>{
    const dest=buy?t:buyer(p),offer=buy?quote:dest?E.transferQuote(state,p,dest.id,3):null;
    const price=offer?.fee??E.value(p),allowed=!!offer?.allowed;
    const comparing=compareTarget?.id===p.id&&compareTarget.team===t.id;
    const reason=buy?offer.reason:!E.canSell(mine,p)?"Für die Kadergröße oder Position benötigt":dest?"Interessent · "+dest.name:"Kein Angebot";
    const bid=x.offer?.id===p.id?x.offer:null;
    return compact11("market",p,`<article class="card4 listing4">${identity4(p,t,buy)}${skills4(p)}
    <div class="cost4"><span><small>${buy?"Ablöse":dest?"Angebot":"Marktwert"}</small><b>${money(price)}</b></span><span><small>Gehalt / Spieltag</small><b>${money(buy?offer.wage:p.wage)}</b></span></div>
    ${marketFilters.role!=="Alle"?`<small>${esc(marketFilters.role)} · Positionsstärke ${E.roleStrength(p,marketFilters.role)}</small>`:""}
    ${!E.isAvailable(p)?healthTag(p,true):""}
    ${reason?`<p class="reason4">${esc(reason)}</p>`:""}
    ${buy&&bid&&bid.status!=="out"?`<p class="reason4">${bid.status==="counter"?"Gegenseite fordert mehr.":"Zusage für "+(+bid.term)+" Jahr(e)."} ${money(bid.price)}${bid.term!==term?" · Andere Laufzeit gewählt":""}</p>`:""}
    <details class="more4"><summary>${buy?"Vertrag & Budget":"Vertragsdetails"} · bis S${p.until}</summary>
    <p>Marktwert ${money(E.value(p))} ${offer?.core?"· Stammspieler":""}</p>
    ${buy?`<p>Angebot für ${term} ${term===1?"Saison":"Saisons"} · Ende S${state.season+term-1+Number(state.round===34)}<br>Budget nach Kauf · ${money(mine.budget-price)}</p>`:`<p>${p.apps} Spiele · ${p.goals} Tore</p>`}
    </details>
    <div class="actions4">
    ${buy?`<button data-compare="${esc(p.id)}" data-compare-team="${t.id}" aria-expanded="${comparing}">${comparing?"Schließen":"Vergleichen"}</button>`:""}
    ${buy&&allowed&&(!bid||bid.status==="counter")?bidRC(p,t):""}
    ${!buy&&p.until<=state.season+1?`<button data-renew="${esc(p.id)}">+2 Jahre</button>`:""}
    <button data-deal="${esc(p.id)}" data-other="${dest?.id}" ${allowed?"":"disabled"}>${buy?allowed?"Kaufen":offer.reason.startsWith("Der Spieler")?"Kein Interesse":E.regularSquad(mine).length>=(state.limit||30)?"Kader voll":"Nicht möglich":"Verkaufen"}</button>
    </div></article>${buy?comparisonPanel(p,t):""}`,moneyShort(price),comparing||!!bid);
  }).join("");
  const count=Object.entries(marketDefaults()).filter(([k,v])=>v!==marketFilters[k]).length+Number(position!=="Alle")+Number(marketDivision!=="Alle")+Number(affordable)+Number(term!==3);
  const title4=summary4("Transfermarkt",[["Budget",moneyShort(mine.budget)],["Gehalt / Spieltag",moneyShort(E.payroll(mine))],["Kader",E.regularSquad(mine).length+"/"+(state.limit||30)]]);
  const quick=buy?`<div class="chips4">
    <button data-action="cheap" aria-pressed="${affordable}">Bezahlbar</button>
    <button data-young4="1" aria-pressed="${marketFilters.maxAge<=21}">Bis 21</button>
    <button data-market-toggle="watchedOnly" aria-pressed="${marketFilters.watchedOnly}">Merkliste · ${state.scouting.watchlist.length}</button>
    </div>`:"";
  return `<div class="zone4">${title4}<div class="tabs4">${tabs}</div>
    ${history?state.history.map(h=>`<p class="transfer4">${esc(h)}</p>`).join("")||"<p>Noch keine Transfers.</p>":`
    ${search4("market-search",marketSearch,buy?"Spieler oder Verein suchen":"Im eigenen Kader suchen")}
    ${quick}
    <details class="fold90" ontoggle="filtersOpen90=this.open" ${filtersOpen90?"open":""}><summary>Filter &amp; Sortierung ${count?" · "+count+" aktiv":""}</summary>${filters}
    ${buy?`<div class="saved4">${buttonRC("filter","Filter sichern")}${tabRC(5,"Scouting ↗")}${x.filters.map((f,i)=>`<div>${buttonRC("recall",f.label,i)}${buttonRC("alert",f.alert?"Alarm an":"Alarm aus",i,f.alert)}${buttonRC("removeFilter","Entfernen",i)}</div>`).join("")}</div>`:""}
    <p>${buy?"Laufzeit, Kaderrolle und Talent können den Preis beeinflussen. Bei Verhandlungen kann die Gegenseite aussteigen. Ein Angebot wird erst mit dem Kauf verbindlich.":"Verlängere Verträge in den letzten zwei Jahren. Bei Ablauf oder ab 37 Jahren rückt ein Nachwuchsspieler nach."}</p></details>
    ${buy&&state.difficulty!=="classic"&&state.career.confidence<30?'<p class="reason4">Der Vorstand lehnt Angebote über 35 % des Budgets ab.</p>':""}
    ${mode11("market")}<div class="result4"><span aria-live="polite">${visible.length} von ${list.length} passenden Spielern</span><button data-action="market-reset">Zurücksetzen</button></div>
    <div class="cards4">${rows||"<p>Keine passenden Spieler. Ändere die Suche oder setze die Filter zurück.</p>"}</div>
    ${buy&&visible.length<list.length?`<button class="moreList4" data-action="more-market">Weitere Spieler anzeigen (${list.length-visible.length})</button>`:""}`}</div>`;
}
function marketChange(e){
  if(e.target.id==="compare-own"){compareOwn=e.target.value;render();document.getElementById("compare-own")?.focus?.();return;}
  if(e.target.id?.startsWith("mf-")){
    const key=e.target.id.slice(3);
    if(Object.hasOwn(marketFilters,key)){marketFilters[key]=["sort","role"].includes(key)?e.target.value:Number(e.target.value);marketLimit=60;compareTarget=null;}
    else return;
  }
  else if(e.target.id==="market-division"){marketDivision=e.target.value;marketLimit=60;compareTarget=null;}
  else if(e.target.id==="market-search"){marketSearch=e.target.value;marketLimit=60;compareTarget=null;}
  else if(e.target.id==="years"){term=Number(e.target.value);marketLimit=60;}
  else if(e.target.id==="posFilter"){position=e.target.value;marketFilters.role="Alle";marketLimit=60;compareTarget=null;}
  else return;
  render();
}
function marketClick(e){
  const b=e.target.closest("button");if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.action==="more-market"){marketLimit+=60;render();return;}
  if(d.tab){marketTab=d.tab;resetMarketFilters();render();return;}
  if(d.action==="market-reset"){resetMarketFilters();render();return;}
  if(["fitOnly","watchedOnly"].includes(d.marketToggle)){marketFilters[d.marketToggle]=!marketFilters[d.marketToggle];marketLimit=60;compareTarget=null;render();return;}
  if(d.action==="cheap"){affordable=!affordable;marketLimit=60;compareTarget=null;render();return;}
  if(d.action==="close-compare"){compareTarget=null;compareOwn=null;render();return;}
  if(d.compare&&marketTab==="Kaufen"&&state){
    const t=team(Number(d.compareTeam)),p=t?.squad.find(q=>q.id===d.compare);
    if(p&&t.id!==state.clubId){chooseComparison(p,t);render();document.getElementById("comparison-panel")?.scrollIntoView?.({block:"start"});}
    return;
  }
  if(!d.deal&&!d.renew)return;
  const buy=marketTab==="Kaufen",other=Number(d.other);
  const p=(buy?team(other):club()).squad.find(p=>p.id===(d.deal||d.renew));
  try{
    if(d.renew){
      if(!confirm(p.name+" bis Ende Saison "+(p.until+2)+" verlängern? Neues Gehalt ab sofort "+money(E.renewalWage(state,p))+" pro Spieltag."))return;
      E.renew(state,p.id);
    }else{
      const quote=E.transferQuote(state,p,other,buy?term:3);
      if(!quote.allowed)throw Error(quote.reason);
      if(!confirm(p.name+" für "+money(quote.fee)+(buy?" kaufen? Vertrag bis Ende Saison "+(state.season+term-1+Number(state.round===34))+", Gehalt "+money(quote.wage)+" je Spieltag.":" an "+team(other).name+" verkaufen?")))return;
      E.trade(state,p.id,other,buy?term:3);
      compareTarget=null;compareOwn=null;
    }
    notice=state.news[0].body;save();
  }catch(err){notice=err.message;}
  render();window.scrollTo(0,0);
}

let dbPack=null,dbOpen=false,dbClub=0,dbPlayer=0,dbUse=true;
const DB_STORE=profile56?"fm2027-56-daten-v1":"fm2027-datenpaket-v1";
try{const raw=localStorage.getItem(DB_STORE);if(raw){const p=JSON.parse(raw);if(E.validDatabase(p))dbPack=p;}}catch{}
function downloadJson(data,file){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.href=url;a.download=file;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function dbSave(){if(!E.validDatabase(dbPack))throw Error("Ungültiges Datenpaket. Jede Mannschaft benötigt mindestens 1 TW, 5 ABW, 5 MF und 3 ST.");localStorage.setItem(DB_STORE,JSON.stringify(dbPack));}
function databaseEditor(){
  const t=dbPack.clubs[dbClub],q=t.players[dbPlayer],field=(key,label,value,type="text",attributes="")=>`<label class="editor-field">${label}<input id="${key}" type="${type}" value="${esc(value)}" ${attributes}></label>`;
  return `<main class="editor81"><header class="welcome-header">${brandMark()}<h2>Datenbank-Editor</h2><button class="secondary" data-db="close">Hauptmenü</button></header>${showNotice()}
    ${title("Datenbank bearbeiten","Dein eigenes Datenpaket für eine neue Karriere. Bestehende Spielstände bleiben unverändert.")}
    <section class="panel"><div class="panel-head"><h2>Verein wählen</h2><span>${dbPack.clubs.length} Vereine</span></div><label class="editor-field">Verein<select id="db-club">${selectOpts(Object.fromEntries(dbPack.clubs.map((x,i)=>[i,x.name])),String(dbClub))}</select></label>
    <div class="editor-fields">${field("db-name","Vereinsname",t.name,"text","maxlength=60")}${field("db-short","Kürzel",t.short,"text","maxlength=5")}${field("db-color","Vereinsfarbe",t.color,"color")}</div></section>
    <section class="panel"><div class="panel-head"><h2>Spieler bearbeiten</h2><button class="secondary" data-db="add">+ Spieler</button><button class="secondary" data-db="remove">Entfernen</button><span>${t.players.length} Kaderplätze</span></div><label class="editor-field">Spieler<select id="db-player">${selectOpts(Object.fromEntries(t.players.map((x,i)=>[i,x.role+" · "+x.name])),String(dbPlayer))}</select></label>
    <div class="editor-fields">${field("db-pname","Name",q.name,"text","maxlength=60")}<label class="editor-field">Hauptposition<select id="db-role">${selectOpts(Object.fromEntries(E.ROLE_CODES.map(r=>[r,r+" · "+E.ROLE_DEFS[r].name])),q.role)}</select></label>${field("db-age","Alter",q.age,"number","min=16 max=45")}${field("db-rating","Stärke",q.rating,"number","min=25 max=95")}${field("db-potential","Potenzial",q.potential,"number","min=25 max=99")}</div>
    <p class="footnote">Die Positions-Mindestbesetzung bleibt erhalten, damit jede Formation funktioniert. Einzelattribute werden beim Start aus der Stärke erzeugt.</p></section>
    <section class="panel"><div class="actions"><button class="primary" data-db="save">Datenpaket speichern</button><button class="secondary" data-db="export">JSON exportieren</button><button class="secondary" data-db="import">JSON importieren</button><button class="secondary" data-db="expand">56er-Vorlage</button><button class="danger" data-db="reset">Originaldaten wiederherstellen</button></div><p class="footnote">54 oder 56 Ligavereine, vier internationale Clubs und 16–44 Spieler je Kader. Du kannst einen vorhandenen Platz für eigene Vereine und Spieler verwenden.</p></section>
    <input id="db-file" type="file" accept=".json,application/json" hidden></main>`;
}
function dbClick(d){
  if(!d.db)return false;
  try{
    if(d.db==="open"){dbPack??=E.createDatabase();dbOpen=true;dbClub=0;dbPlayer=0;notice="";}
    if(d.db==="close"){dbOpen=false;launch=true;choosing=false;notice="";}
    if(d.db==="save"){dbSave();notice="Datenpaket lokal gespeichert. Beim Start einer neuen Karriere kannst du es auswählen.";}
    if(d.db==="export"){dbSave();downloadJson(dbPack,"FM2027-Datenpaket.json");}
    if(d.db==="import"){document.getElementById("db-file").click();return true;}
    if(d.db==="add"){const list=dbPack.clubs[dbClub].players;if(list.length>=44)throw Error("Kader voll.");dbPlayer=list.push({...list[dbPlayer],name:"Neuzugang"})-1}
    if(d.db==="remove"){const list=dbPack.clubs[dbClub].players,old=list.splice(dbPlayer,1)[0];if(!E.validDatabase(dbPack)){list.splice(dbPlayer,0,old);throw Error("Mindestbesetzung erforderlich.");}dbPlayer=0;}
    if(d.db==="expand"&&confirm("Editor durch fiktive 56er-Vorlage ersetzen?")){E.configure(60);dbPack=E.createDatabase();dbClub=dbPlayer=0;dbSave();}
    if(d.db==="reset"&&confirm("Eigene Datenbank durch die Originaldaten ersetzen?")){E.configure(58);dbClub=dbPlayer=0;dbPack=E.createDatabase();dbSave();notice="Originaldaten wiederhergestellt.";}
  }catch(e){notice=e.message;}
  render();return true;
}
async function dbChange(e){
  const k=e.target.id;if(!k?.startsWith("db-"))return false;
  if(k==="db-file"){
    if(!e.target.files?.[0])return true;
    try{const p=JSON.parse(await e.target.files[0].text());if(!E.validDatabase(p))throw Error("Ungültige Datenpaketstruktur.");dbPack=p;dbClub=0;dbPlayer=0;dbSave();notice="Datenpaket importiert.";}catch(err){notice=err.message;}render();return true;
  }
  if(k==="db-use"){dbUse=e.target.checked;render();return true;}
  if(!dbOpen||!dbPack)return false;
  const t=dbPack.clubs[dbClub],q=t.players[dbPlayer],v=e.target.value;
  if(k==="db-club"){dbClub=Number(v);dbPlayer=0;}
  if(k==="db-player")dbPlayer=Number(v);
  if(k==="db-name")t.name=v.trim().slice(0,60)||t.name;
  if(k==="db-short")t.short=v.trim().slice(0,5)||t.short;
  if(k==="db-color"&&/^#[a-f0-9]{6}$/i.test(v))t.color=v;
  if(k==="db-pname")q.name=v.trim().slice(0,60)||q.name;
  if(k==="db-role"&&E.ROLE_DEFS[v]){const old=q.role;q.role=v;if(!E.validDatabase(dbPack)){q.role=old;notice="Die Mindestbesetzung des Mannschaftsteils darf nicht unterschritten werden.";}}
  if(k==="db-age")q.age=Math.max(16,Math.min(45,Math.round(Number(v)||q.age)));
  if(k==="db-rating"){q.rating=Math.max(25,Math.min(95,Math.round(Number(v)||q.rating)));q.potential=Math.max(q.potential,q.rating);}
  if(k==="db-potential")q.potential=Math.max(q.rating,Math.min(99,Math.round(Number(v)||q.potential)));
  render();return true;
}
function mentorPage(){
  const m=state.mentor,ready=E.mentorReady(state),level=k=>E.mentorLevel(state,k),threshold=k=>[3,7,12,12][level(k)];
  return `<section class="panel"><div class="panel-head"><h2>Mentoring-Programm</h2><span>${M.timeLeft(manager())} freie Zeitblöcke</span></div><p>Wähle einen Mentor und nutze einen privaten Zeitblock pro Spieltag. Erlernte Boni bleiben auch bei Vereins- oder Mentorwechsel erhalten.</p><div class="mentor-grid">${Object.entries(E.MENTORS).map(([k,x])=>{const n=m.sessions[k]??0,active=m.active===k,locked=manager().reputation<x.rep;return `<article class="mentor-card ${active?"active":""}"><small>${esc(x.title)}</small><h3>${esc(x.name)}</h3><p>${esc(x.desc)}</p><div class="line71"><b>Stufe ${level(k)} / 3</b><span>${n} / ${threshold(k)} Termine</span></div><div class="meter"><i style="width:${n/12*100}%"></i></div><button class="${active?"secondary":"primary"}" data-mentor="${k}" ${locked||active?"disabled":""}>${locked?"Ab Reputation "+x.rep:active?"Aktiver Mentor":"Mentor wählen"}</button>${active?`<button class="secondary" data-mentor-action="session" ${ready?"":"disabled"}>${n>=12?"Ausbildung abgeschlossen":"Mentoring-Termin nutzen"}</button>`:""}</article>`}).join("")}</div></section>
    <section class="panel"><h2>Deine passiven Fähigkeiten</h2>${Object.entries(E.MENTORS).filter(([k])=>level(k)>0).map(([k,x])=>`<div class="line71"><span>${esc(x.title)} · Stufe ${level(k)}</span><b>${esc(x.desc)}</b></div>`).join("")||"<p>Noch keine Stufe erlernt. Die erste passive Fähigkeit wird nach drei Terminen freigeschaltet.</p>"}${m.active?`<button class="text-btn" data-mentor-action="pause">Mentoring pausieren</button>`:""}</section>`;
}
function personnelPage(){
  const d=E.staffData(state),wages=[0,1800,3900,7500];
  return title("Personal & Nachwuchs","Vereinsmanagement")+`<section class="panel"><div class="panel-head"><h2>Dein Trainerstab</h2><b>${money(Object.values(d.staff).reduce((a,l)=>a+wages[l],0))} / Spieltag</b></div><div class="staff-grid">${Object.entries(E.STAFF).map(([k,r])=>`<article class="mentor-card"><h3>${r.name}</h3><p>${r.desc}</p><p><b>${d.staff[k]?esc(r.candidates[d.staff[k]-1])+" · Stufe "+d.staff[k]:"Stelle unbesetzt"}</b></p>${r.candidates.map((name,i)=>`<div class="staff-candidate"><div><b>${esc(name)}</b><small>Stufe ${i+1} · ${money(wages[i+1])}/ST · ${money(wages[i+1]*5+wages[d.staff[k]]*3)} Abschluss inkl. ggf. Abfindung</small></div><button class="secondary" data-staff="${k}" data-level="${i+1}" ${d.staff[k]===i+1||club().budget<wages[i+1]*5+wages[d.staff[k]]*3?"disabled":""}>${d.staff[k]===i+1?"Im Team":"Vertrag"}</button></div>`).join("")}${d.staff[k]?`<button class="danger" data-fire="${k}">Entlassen · ${money(wages[d.staff[k]]*3)} Abfindung</button>`:""}</article>`).join("")}</div><p class="footnote">Verträge laufen bis zur Entlassung oder einem Ersatz. Die Gehälter werden pro Ligaspieltag abgerechnet; bei Vereinswechsel bleibt der Stab beim Verein.</p></section>`
    +`<section class="panel"><div class="panel-head"><h2>Jugendakademie</h2><span>Stufe ${d.academy} / 3</span></div><p>${d.academy?"Wöchentliches Nachwuchstraining, Jugendspiel und Talentsichtung. Ab 16 Jahren können Spieler einen Profivertrag erhalten.":"Eröffne eine eigene Jugendakademie, um Talente langfristig aufzubauen."}</p>${d.academy<3?`<button class="primary" data-academy="upgrade" ${club().budget<[180000,420000,850000][d.academy]?"disabled":""}>${d.academy?"Akademie ausbauen":"Akademie eröffnen"} · ${money([180000,420000,850000][d.academy])}</button>`:""}${d.academy?`<p class="footnote">Betriebskosten ${money(d.academy*4500)} / Spieltag · Jugendliche verlassen die Akademie nach dem 19. Lebensjahr.</p><div class="metrics"><article><span>Jugendspieler</span><strong>${d.youth.length}</strong></article><article><span>Siege / Remis / Niederlagen</span><strong>${d.record.w} / ${d.record.d} / ${d.record.l}</strong></article><article><span>Letztes Jugendspiel</span><strong>${d.record.last?d.record.last.hg+" : "+d.record.last.ag:"–"}</strong></article><article><span>Trainingsschwerpunkt</span><select id="youth-focus">${selectOpts({balanced:"Ausgewogen",TW:"Torwart",ABW:"Abwehr",MF:"Mittelfeld",ST:"Sturm"},d.focus)}</select></article></div><div class="scroll"><table><thead><tr><th>Spieler</th><th>Pos.</th><th>Alter</th><th>Stärke</th><th>Potenzial</th><th>Aktion</th></tr></thead><tbody>${d.youth.map(q=>`<tr><td>${esc(q.name)}</td><td>${q.role}</td><td>${q.age}</td><td>${q.rating}</td><td>${q.potential}</td><td><button class="secondary" data-promote="${q.id}" ${q.age<16||E.regularSquad(club()).length>=30||club().budget<10000?"disabled":""}>Profi · 10.000 €</button><button class="text-btn" data-release-youth="${q.id}">Entlassen</button></td></tr>`).join("")}</tbody></table></div>`:""}</section>`;
}
function featureClick(d){
  if(!d.mentor&&!d.mentorAction&&!d.staff&&!d.fire&&!d.academy&&!d.promote&&!d.releaseYouth)return false;
  try{
    if(d.mentor)E.chooseMentor(state,d.mentor);
    if(d.mentorAction==="session"){E.mentorSession(state);notice="Mentoring-Termin abgeschlossen.";}
    if(d.mentorAction==="pause")E.chooseMentor(state,null);
    if(d.staff&&confirm("Mitarbeitervertrag mit Abschlussprämie und laufendem Gehalt unterschreiben?")){E.hireStaff(state,d.staff,Number(d.level));notice="Mitarbeiter eingestellt.";}
    if(d.fire&&confirm("Mitarbeiter gegen Abfindung entlassen?"))E.fireStaff(state,d.fire);
    if(d.academy&&confirm("Jugendakademie verbindlich ausbauen?")){E.academyUpgrade(state);notice="Jugendakademie ausgebaut.";}
    if(d.promote&&confirm("Jugendspieler in den Profikader übernehmen?")){E.promoteYouth(state,d.promote);notice="Profivertrag unterschrieben.";}
    if(d.releaseYouth&&confirm("Jugendspieler aus der Akademie entlassen?"))E.releaseYouth(state,d.releaseYouth);
    save();
  }catch(e){notice=e.message;}
  render();return true;
}
function lifeEventPanel(){
  const ev=manager().lifeEvent;if(!ev)return "";const a=M.LIFE_EVENTS[ev.kind];
  return `<section class="panel life-event"><div class="panel-head"><h2>Lebensereignis · ${esc(a.title)}</h2><span>noch ${ev.expires-manager().elapsed} ST</span></div><p>${esc(a.desc)} · ${money(a.cost)} · ${a.time} Zeitblock</p><div class="actions"><button class="primary" data-private-action="life-yes" ${M.timeLeft(manager())<a.time||manager().cash<a.cost||state.round>=34?"disabled":""}>Einplanen</button><button class="secondary" data-private-action="life-no">Ablehnen</button></div></section>`;
}
function trophyHistory(){return `<section class="panel"><div class="panel-head"><h2>Meine Trophäen</h2><span>${state.trophies.length} Erfolge seit 0.8.1</span></div>${state.trophies.slice().reverse().map(t=>`<div class="line71"><span>🏆 &nbsp; ${esc(t.title)} · ${esc(t.winner)}</span><b>Saison ${t.season}</b></div>`).join("")||"<p>Noch keine neuen Titel oder Aufstiege seit diesem Update.</p>"}</section>`;}
function trophyDialog(){
  const t=E.pendingTrophy(state);if(!t||M.pendingUnlock(manager())!==null)return "";
  return `<div class="trophy-overlay"><section class="trophy-dialog" role="dialog" aria-modal="true" aria-labelledby="trophy-title"><div class="cup-confetti" aria-hidden="true">✦　·　✧　·　✦</div><div class="trophy-art" aria-hidden="true">🏆</div><small>SAISON ${t.season} · SPIELTAG ${t.round}</small><h2 id="trophy-title">${t.kind==="promotion"?"Aufstieg geschafft!":"Titel gewonnen!"}</h2><h3>${esc(t.title)}</h3><p>${esc(t.winner)}</p><button id="trophy-confirm" class="primary" data-trophy="dismiss">Erfolg feiern →</button></section></div>`;
}
function pendingCupView(){
  const g=E.pendingCupGame(state),name=E.cupLabel(state,state.pendingCup.key),last=state.lastResult;
  return `<main class="cup-pending81"><div class="panel-head"><h2>Spieltag ${state.round+1} · Liga abgeschlossen</h2><div class="topbar-right"><span class="competition-indicator">POKAL</span>${helpButton()}${newsBell()}</div></div>${showNotice()}<section class="panel"><h3>Ergebnis der Liga</h3>${matchup(last)}</section><section class="panel cup-accent"><h2>${esc(name)}</h2>${matchup(g)}<p>Deine Mannschaft wurde nach dem Ligaspiel auf einsatzbereite Spieler aktualisiert. Der Spieltag wird nach dem Pokal abgeschlossen.</p><div class="actions"><button class="primary cup-button" data-live="start" ${E.preparation(state).limited?"disabled":""}>Pokal-Live-Spiel starten →</button><button class="secondary" data-live="cup-quick">Pokal direkt simulieren</button></div></section>${planPanel()}</main>`;
}

function glyph90(path){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
}
function mobile90(){
  const tabs=[
    ["dashboard","Heute","M3 10 12 3 21 10V21H15V14H9V21H3Z"],
    ["squad","Team","M3 21V19Q3 14 9 14T15 19V21M13 7A4 4 0 1 1 5 7A4 4 0 1 1 13 7M16 4Q22 7 16 11M17 15Q21 15 21 21"],
    ["tactics","Spieltag","M3 3H21V21H3ZM3 12H21M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12M9 3V6H15V3M9 21V18H15V21"],
    ["market","Transfers","M3 7H21L16 2M21 17H3L8 22"],
    ["more","Mehr","M4 6H20M4 12H20M4 18H20"]
  ];
  const current=["profile","training","personnel"].includes(page)?"squad":["fixtures","league","cups"].includes(page)?"tactics":page==="scouting"?"market":tabs.some(t=>t[0]===page)?page:"more";
  return `<div class="dock90" role="navigation" aria-label="Schnellzugriff">${tabs.map(([id,label,path])=>`<button ${id==="more"?'data-menu="open" aria-haspopup="dialog"':'data-page="'+id+'"'} ${current===id?'aria-current="page"':""}>${glyph90(path)}${label}</button>`).join("")}</div>
  ${menu6()}`;
}
function connection90(){
  return `<span role="status" class="offline90">${offlineReady?"✓ Offline bereit":offlineText90}</span>`;
}
let offlineText90="Offline-Speicher wird geprüft …";
function update90(message,ready=false){
  offlineReady=ready;offlineText90=message;
  document.querySelectorAll?.(".offline90").forEach(el=>el.textContent=message);
}
let checkSeq90=0;
async function check90(repair=false){
  const seq=++checkSeq90;
  if(!navigator.serviceWorker||location.protocol==="file:")return update90("Lokaler Start · App-Installation über HTTPS");
  try{
    if(repair)update90("Offline-Dateien werden geprüft …");
    const current=await navigator.serviceWorker.getRegistration?.("./");
    if(!current?.active||navigator.onLine!==false)await navigator.serviceWorker.register("./sw.js").catch(err=>{if(!current?.active)throw err});
    const reg=await navigator.serviceWorker.ready;
    const channel=new MessageChannel();
    const result=await new Promise((resolve,reject)=>{
      const timer=setTimeout(reject,8000);
      channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
      reg.active.postMessage(repair?"repair7":"check90",[channel.port2]);
    });
    if(seq!==checkSeq90)return;
    if(result==="1.0-rc11")update90("✓ Offline bereit",true);
    else if(result==="missing")update90("Dateien fehlen · online unter Verein prüfen");
    else update90("Neue Version verfügbar · App neu öffnen");
  }catch{if(seq===checkSeq90)update90("Offline-Start ungeprüft · online neu öffnen")}
}

// Karrierezentrum
function prompt5(p){
 return !E.isAvailable(p)?"Ich falle aus. Wie geht es danach weiter?":p.fitness<75?"Mir stecken die letzten Spiele noch in den Knochen.":p.morale<60?"Im Moment läuft es für mich nicht gut.":state.lineup.includes(p.id)?"Ich bin bereit. Was erwartest du von mir?":"Gibt es eine Chance auf Spielzeit für mich?";
}
function messages5(){
 const s=state,x=s.plus,now=E.careerClock(s),all=(x.chats||[]).filter(m=>m.club===s.clubId);
 const players=club().squad.filter(q=>!q.emergency),p=players.find(q=>q.id===chat5);
 const clubs=[["vorstand","Vorstand","V"],["privat","Privatleben","P"],["fans","Fankurve","F"],["medizin","Medizin","+"],["scouting","Scouting","S"],["verein","Geschäftsstelle","G"],["kader","Kaderbüro","K"]];
 const notes=key=>s.inbox.items.filter(a=>a.clubId===s.clubId&&a.category===key);
 const channel=clubs.find(a=>a[0]===chat5);
 const pill=n=>n?`<b class="unread5">${n}</b>`:"";
 const time=m=>"S"+m.season+" · "+(m.round?"ST "+m.round:"Saisonstart");
 const back=`<button class="back5" data-chat5="" aria-label="Alle Chats">${glyph90("M15 5L8 12L15 19")}</button>`;
 if(!p&&!channel){
  const search=chatSearch5.trim().toLowerCase();
  const item=(id,title,face,preview,unread)=>`<button class="contact5" data-chat5="${esc(id)}">${face}<span><b>${esc(title)}</b><small>${esc(preview)}</small></span>${pill(unread)}</button>`;
  const topics=clubs.filter(([k,label])=>notes(k).length&&label.toLowerCase().includes(search)).map(([k,label,icon])=>item(k,label,`<i>${icon}</i>`,notes(k)[0].title,notes(k).filter(m=>!m.read).length)).join("");
  const lists=players.filter(q=>q.name.toLowerCase().includes(search)).map(q=>{
    const msgs=all.filter(m=>m.id===q.id);
    return {q,unread:msgs.filter(m=>!m.read).length,last:msgs.at(-1)};
  }).sort((a,b)=>b.unread-a.unread||all.indexOf(b.last)-all.indexOf(a.last)||a.q.morale-b.q.morale);
  return `<section class="chat5"><div class="title5"><h1>Messenger</h1><span>${x.promises.length}/3 Zusagen</span></div>
  ${search4("find-chat5",chatSearch5,"Spieler oder Bereich suchen")}
  ${topics?"<h3>Vereinsnachrichten</h3><div class='list5'>"+topics+"</div>":""}
  <h3>Kabine · ${lists.length} Spieler</h3>
  <div class="list5">${lists.map(({q,unread,last})=>item(q.id,q.name,portrait4(q,club()),last?.text||q.reply||prompt5(q),unread)).join("")||"<p>Keine Spieler gefunden.</p>"}</div></section>`;
 }
 const speech=(mine,txt,stamp)=>`<div class="bubble5 ${mine?"out5":""}">${esc(txt)}<small>${esc(stamp)}${mine?"  ✓✓":""}</small></div>`;
 if(channel)return `<section class="chat5"><div class="dialog5"><header>${back}<b>${channel[1]}</b></header><div class="thread5">${notes(chat5).reverse().map(n=>`<div class="bubble5"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><small>${time(n)}</small><button data-inbox-id="${n.id}">Öffnen →</button></div>`).join("")}</div></div></section>`;
 const msgs=all.filter(m=>m.id===p.id),talked=p.lastChat===now,promised=x.promises.some(v=>v.id===p.id);
 const replies=talked?"<small>Gespräch geführt · neue Antworten ab der nächsten Runde</small>":buttonRC("talk","Mut machen",p.id)+buttonRC("talk","Erholung empfehlen",p.id).replace("data-rc",'data-kind="rest" data-rc');
 return `<section class="chat5"><div class="dialog5"><header>${back}${portrait4(p,club())}<div>${playerLink(p)}<small>${E.primaryRole(p)} · Fitness ${p.fitness} %</small></div></header>
 <div class="trust5"><span>Moral <b>${p.morale}</b></span><span>Vertrauen <b>${Number(p.trust??50)} %</b></span></div>
 <div class="thread5" aria-live="polite">
 ${msgs.map(m=>speech(m.mine,m.text,time(m))).join("")}
 ${!talked&&!s.summer&&!msgs.at(-1)?.prompt?speech(false,prompt5(p),"Vor Spieltag "+(s.round+1)):!msgs.length&&p.reply?speech(false,p.reply,"Letztes Gespräch"):""}
 </div><div class="answers5">
 ${!s.summer&&s.round<34?`<details class="talk11"><summary>Einzelgespräch führen</summary>${oneToOne(p)}</details>`:""}${s.summer||s.round>=34?"Gespräche sind ab Saisonstart wieder möglich.":replies+(promised?"<strong>✓ Einsatz zugesagt</strong>":!E.isAvailable(p)?"<small>Ausfall · keine Zusage möglich</small>":x.promises.length>=3?"<small>Alle drei Zusagen vergeben</small>":buttonRC("promise","Einsatz zusagen",p.id))}
 </div></div><p>Ein Gespräch pro Spieler und Ligawoche. Eine eingehaltene Zusage bringt 10 XP und 8 Moralpunkte. Ohne Einsatz verliert der Spieler 12 Moralpunkte.</p></section>`;
}
function openChat5(id){
 chat5=id;notice="";
 if(id){
  for(const m of state.plus.chats||[])if(m.club===state.clubId&&m.id===id)m.read=true;
  for(const m of state.inbox.items)if(m.clubId===state.clubId&&m.category===id)m.read=true;
  save();
 }
 render();window.scrollTo(0,0);
}


nav.push(["chat","Messenger","✉"]);
const areasRC=["Heute","Wochenplan","Messenger","Fanbeiträge","Suche","Regionen","Fähigkeiten","Depot","Archiv","Speicher"];
const missionsRC=["Top 5 erreichen","55 Tore erzielen","Maximal 35 Gegentore","3 Mio. € Restbudget"];
let areaRC=0,clipRC=-1,queryRC="",regionRC=0,slotsRC=[],slotOpenRC=false,backupRC="",backupErrorRC="",selectedRC=null;
const buttonRC=(key,label,value="",on=false)=>`<button class="secondary ${on?"selected":""}" data-rc="${key}" data-v="${esc(value)}">${esc(label)}</button>`;
const tabRC=(i,label=areasRC[i])=>buttonRC("tab",label,i,areaRC===i&&page==="hub");
const jumpRC=(key,label)=>`<button class="secondary" data-page="${key}">${esc(label)}</button>`;
const panelRC=(label,content)=>`<section class="panel rc"><h2>${esc(label)}</h2>${content}</section>`;
const rowRC=(left,right)=>`<div class="rowRC"><div>${left}</div><div>${right}</div></div>`;
function storeRC(id,value){
 return new Promise((ok,fail)=>{
   const open=indexedDB.open(profile56?"fm27-offline-56":"fm27-offline",1);
   open.onupgradeneeded=()=>open.result.createObjectStore("careers");
   open.onerror=()=>fail(Error("Speicher blockiert"));
   open.onsuccess=()=>{
     const db=open.result,tr=db.transaction("careers",value?"readwrite":"readonly"),st=tr.objectStore("careers");
     const r=value?st.put(value,id):st.get(id);
     tr.oncomplete=()=>{db.close();ok(r.result)};
     tr.onabort=()=>{db.close();fail(Error("Speicher voll oder gesperrt"))};
   };
 })
}
function backupWeekRC(){
 if(typeof indexedDB==="undefined"||state.live||state.pendingCup)return;
 const key=[state.clubId,state.season,state.round,state.summer?.week].join("-");
 if(key===backupRC)return;
 backupRC=key;
 storeRC(3+E.careerClock(state)%2,{when:Date.now(),data:state}).then(()=>backupErrorRC="").catch(()=>{backupRC="";backupErrorRC="Automatische Kopie fehlgeschlagen. Bitte exportieren."});
}
async function refreshRC(){
 if(typeof indexedDB==="undefined")throw Error("Gerätespeicher nicht verfügbar. Verwende den Export im Hauptmenü.");
 slotsRC=await Promise.all([0,1,2,3,4].map(async id=>{
  const slot=await storeRC(id);if(!slot)return "";
  const s=slot.data;return s.teams[s.clubId].name+" · S"+s.season+" / "+s.round+" · "+new Date(slot.when).toLocaleString("de-DE");
 }));
}
function slotsViewRC(){
 return panelRC("Spielstände auf diesem Gerät",(slotOpenRC?`<p>Speicherbereich ${profile56?"B":"A"} · Deine bisherigen Karrieren bleiben getrennt.</p><button class="secondary" data-profile-switch="1">Speicherbereich ${profile56?"A":"B"} öffnen</button>`:"")+`<p>${esc(backupErrorRC)} Drei manuelle Plätze und zwei wechselnde Wochenkopien. Für eine dauerhafte Sicherung zusätzlich als Datei exportieren.</p>`+[0,1,2,3,4].map(i=>rowRC(`<b>${i<3?"Karriere "+(i+1):"Wochenkopie "+(i-2)}</b><small>${esc(slotsRC[i]||"Leer")}</small>`,(i<3&&state?buttonRC("write","Sichern",i):"")+(slotsRC[i]?buttonRC("read","Laden",i):""))).join("")+(slotOpenRC?buttonRC("close","Zurück"):jumpRC("office","Export im Verein")));
}
function graphRC(points,label){
 const arr=points.map(Number).filter(Number.isFinite);if(arr.length<2)return "<p>"+esc(label)+" · Verlauf ab zwei Spieltagen</p>";
 const min=Math.min(...arr),span=Math.max(1,Math.max(...arr)-min);
 return `<small>${esc(label)} · ${arr[0].toLocaleString("de-DE")} → ${arr.at(-1).toLocaleString("de-DE")}</small><svg class="graphRC" viewBox="0 0 300 44" preserveAspectRatio="none"><polyline stroke="currentColor" fill="none" stroke-width="2.6" points="${arr.map((v,i)=>[2+296*i/(arr.length-1),40-36*(v-min)/span].join(",")).join(" ")}"/></svg>`;
}
function faceRC(p){
 let n=0;for(const c of p.name)n=(n*31+c.charCodeAt(0))%997;
 return `<svg width="54" height="58" viewBox="0 0 60 64" aria-hidden="true"><rect width="60" height="64" rx="18" fill="hsl(${n%360} 27% 28%)"/><path d="M3 64Q4 44 30 44T57 64" fill="${club().color}"/><rect x="16" y="12" rx="14" width="28" height="36" fill="${["#e8ae81","#b47651","#895038","#f2c99e"][n%4]}"/><path fill="${["#292027","#633528","#d28b49"][n%3]}" d="M15 27Q10 5 31 6T45 27L39 18L${18+n%17} ${12+n%10}L19 19Z"/><path d="M22 28h4m8 0h4m-12 9q4 ${n%6} 8 0" fill="none" stroke="#291f21" stroke-width="2.6" stroke-linecap="round"/></svg>`;
}
function filmRC(f,replay=false){
 if(!f)return "<p>Starte ein 2D-Spiel für Passwege und Abschlüsse.</p>";
 const c=replay?f.clips[clipRC]||f.clips.at(-1)||f.last:f.last;
 const path=c.path.map(([a,b])=>[c.k?100-a:+a,+b].join(",")).join(" ");
 const num=Number;
 const move=(a,b,k)=>{
   const x=k?100-a:+a,y=+b;
   const frames=c.path.map(([u,v],i)=>{
     const ball=c.k?100-u:+u,press=k===c.k?.075:.16;
     const dx=i===0||Math.abs(ball-x)<2?0:(ball-x)*press;
     return [Math.max(2,Math.min(98,x+dx)),Math.max(3,Math.min(97,y+(v-y)*(i===0?0:press)))];
   });
   return ["cx","cy"].map((key,i)=>'<animate attributeName="'+key+'" dur="2.1s" fill="freeze" values="'+frames.map(v=>v[i]).join(";")+'"/>').join("");
 };
 return `<div class="filmRC"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke="#ffffff55" stroke-width=".5"><path d="M50 0V100M0 22H16V78H0M100 22H84V78H100"/><ellipse cx="50" cy="50" rx="10" ry="15"/></g>
 ${c.lines.map((line,k)=>line.map(([a,b])=>`<ellipse cx="${k?100-a:+a}" cy="${+b}" rx="1.55" ry="2.45" fill="${k?"#ffbb69":"#77f9df"}" stroke="#122330" stroke-width=".5">${move(a,b,k)}</ellipse>`).join("")).join("")}
 <polyline points="${path}" fill="none" stroke="white" stroke-width=".5" stroke-dasharray="1 1"/><ellipse rx="1.15" ry="1.8" fill="white" stroke="#112734" stroke-width=".5"><animateMotion dur="2.1s" fill="freeze" path="M${path.replaceAll(" "," L")}"/></ellipse></svg></div>
 <small>${+c.min}′ · ${esc(f.names[c.k])} · ${esc(c.path.at(c.shot?-2:-1)[2])} · ${c.goal?"TOR":c.shot?"Abschluss":"Ballbesitz"}</small>
 ${f.stat.map((a,i)=>rowRC(`<b>${esc(f.names[i])} · ${Math.round(100*a.ball/Math.max(1,+a.ball+num(f.stat[1-i].ball)))} %</b>`,`${+a.ok}/${+a.passes} Pässe · ${+a.shots} Schüsse · ${num(a.xg).toFixed(2)} xG`)).join("")}
 ${replay?'<div class="railRC">'+f.clips.map((a,i)=>buttonRC("clip",+a.min+"′"+(a.goal?" ⚽":""),i,c===a)).join("")+"</div>":""}`;
}
function boardRC(plans){
 const g=state.live?E.liveGame(state):E.nextGame(state);if(!g||!E.validateLineup(state))return "";
 const points=E.field(state,(plans||E.matchPlan(state,g)).find(a=>a.team.id===state.clubId));
 return `<details class="panel rc" ${selectedRC?"open":""}><summary>Positionsbrett · Spielrichtung →</summary><p>Spieler ziehen oder antippen und Ziel wählen. Eine höhere Linie stärkt den Angriff und öffnet Räume hinten.</p><div class="boardRC">${points.map((a,i)=>`<button data-rc="pin" data-v="${esc(a.id)}" class="${a.id===selectedRC?"hot":""}" style="left:${a.x}%;top:${a.y}%" title="${esc(a.name)}">${i+1}</button>`).join("")}</div><p>${points.map((a,i)=>(i+1)+" "+esc(a.name.split(" ").at(-1))).join(" · ")}</p>${buttonRC("reset","Grundordnung")}${["Ab 75′ Führung sichern","Ab 60′ Rückstand aufholen"].map((a,i)=>buttonRC("rule",(state.plus.rules[i]?"✓ ":"")+a,i,state.plus.rules[i])).join("")}</details>`;
}
function extrasRC(){
 const x=state.plus;
 if(state.summer&&page==="fixtures")return mainAction();
 if(page==="dashboard")return (state.summer?tabRC(0):"")+(x.wrap?panelRC("Saisonrückblick",storyRC(x.records[0])+tabRC(8,"Zum Archiv")+buttonRC("dismiss","Schließen")):"");

 if(page==="profile"){
  const p=E.findPlayer(state,profileId)?.p;if(!p)return "";
  return panelRC("Spielerakte",rowRC(portrait4(p,E.findPlayer(state,p.id).t)+" "+esc(p.name),buttonRC("fav",x.bookmarks.includes(p.id)?"★ Favorit":"☆ Merken",p.id))+(p.trend?["Stärke","Fitness","Moral"].map((l,i)=>graphRC(p.trend.map(a=>a[i]),l)).join(""):""));
 }
 if(page==="career"||page==="office"||page==="fans"||page==="scouting")return '<div class="rc compactRC">'+tabRC(({private:7,career:6,office:9,fans:3,fixtures:1,scouting:5})[page])+"</div>";
 return "";
}

function storyRC(a){
 return a?`<h3>S${+a.season} · ${esc(a.club)} · Platz ${+a.rank}</h3><p>${+a.pts} Punkte · ${+a.gf}:${+a.ga} Tore · ${esc(a.tactic)}</p><p>${esc(a.best)} führt mit ${+a.goals} Toren die interne Liste an. ${a.win?"Challenge geschafft · +100 XP":"Ziel verpasst"} · ${esc(missionsRC[a.challenge])}</p>`:"";
}
function hubView(){
 const s=state,x=s.plus,t=club(),m=manager(),now=E.careerClock(s),a=E.analysis85(s),prep=E.preparation(s);
 const hero=`<header class="heroRC">${icon(t,"big")}<div><small>SAISON ${s.season}   /   ${s.round} SPIELTAGE</small><h1>${areasRC[areaRC]}</h1><span>${esc(m.name)} · Level ${1+Math.floor(x.xp/100)+x.skill.reduce((a,b)=>a+b,0)} · ${x.xp} XP</span></div></header><div class="railRC nav5">${[0,2,4,8].map(i=>tabRC(i)).join("")}</div>`;
 let html="";
 if(areaRC===0)return dashboard();
 if(areaRC===1)html=panelRC("Wochenplan · Spieltag antippen",s.schedule.map((r,i)=>{
 const g=r.find(g=>[g.home,g.away].includes(t.id)),h=t.id===g.home,rival=team(h?g.away:g.home);
 return rowRC(buttonRC("day",(i+1)+" · "+(h?"H":"A")+" · "+rival.name,i,s.round===i),esc(g.hg===null?"–":g.hg+":"+g.ag)+E.ownCupMatches(s,i+1).map(a=>'<small class="cupRC">'+esc(E.CUP_RULES[a.key].name)+"</small>").join("")+(s.extra?.length&&t.division===3&&[4,12,21,29].includes(i+1)?"<small>Zusatzspiel · automatisch</small>":""))
 }).join(""));
 if(areaRC===2)return messages5();
 if(areaRC===3)html=panelRC("Vereinszeitung & FanZone",jumpRC("fans","Presse & Fans")+x.feed.map(n=>`<article><small>${esc(n.author)} · Woche ${+n.at}</small><p>${esc(n.text)}</p>${buttonRC("like",x.likes.includes(n.id)?"♥ Gefällt mir":"♡",n.id)}${n.author==="Kurvenfunk"?(n.reply?esc(n.reply):buttonRC("reply","Wir arbeiten daran",n.id)+buttonRC("ambition","Wir gewinnen das nächste Spiel",n.id)):""}</article>`).join("")+(x.feed.length?"":"Die erste Ausgabe erscheint nach dem ersten Spieltag."));
 if(areaRC===4){
 const test=v=>v.toLowerCase().includes(queryRC.toLowerCase());
 html=panelRC("Spieler, Vereine und Bereiche",`<input id="queryRC" type="search" placeholder="Name, Verein oder Position" value="${esc(queryRC)}">`+nav.filter(k=>test(k[1])).map(k=>jumpRC(...k)).join("")+s.teams.flatMap(c=>c.squad.filter(p=>test(p.name+" "+c.name+" "+E.primaryRole(p))).map(p=>[p,c])).slice(0,40).map(([p,c])=>rowRC(playerLink(p)+"<small>"+esc(c.name)+" · "+E.primaryRole(p)+"</small>",buttonRC("fav",x.bookmarks.includes(p.id)?"★":"☆",p.id))).join(""));
 }
 if(areaRC===5){
 const teams=s.teams.slice(-4),c=teams[regionRC];
 html=panelRC("Europa · Scoutnetz",`<div class="mapRC"><svg viewBox="0 0 300 170"><path fill="#29645f" d="M37 126L90 106L117 59L157 40L186 7L276 17L271 145L214 136L170 96L155 100L192 151L182 158L134 116L98 117L84 161L45 157Z M74 18L100 44L67 65L58 29Z"/></svg>${teams.map((a,i)=>`<div style="left:${[21,39,58,27][i]}%;top:${[81,50,73,22][i]}%">${buttonRC("region",a.short,i,i===regionRC)}</div>`).join("")}</div>`+rowRC(icon(c)+" "+esc(c.name),jumpRC("scouting","Aufträge"))+c.squad.slice().sort((a,b)=>b.potential-a.potential).map(p=>rowRC(playerLink(p)+"<small>"+E.primaryRole(p)+" · "+p.age+" Jahre</small>",`<button class="secondary" data-scout="${esc(p.id)}">Scouten</button>`)).join(""));
 }
 if(areaRC===6){
 html=panelRC("Trainerprofil · "+x.xp+" XP","<p>Pro Stufe 100 XP · maximal 5 Stufen je Fähigkeit</p>"+["Taktik · Angriff und Abwehr","Empathie · Chance auf Moralbonus","Verhandlung · Rabattspielraum"].map((v,i)=>rowRC(v,buttonRC("skill",x.skill[i]+"/5  ＋",i))).join("")+jumpRC("career","Mentoring"))+
 panelRC("Challenge · +100 XP",missionsRC.map((v,i)=>buttonRC("mission",v,i,x.challenge===i)).join("")+"<p>Wählbar vor dem ersten Spieltag.</p>")+
 panelRC("Trainerwechsel",Object.entries(x.coach).map(([id,c])=>rowRC(esc(team(+id)?.name),esc(c.name)+" · "+esc(c.tactic))).join("")||"Noch keine Wechsel.");
 }
 if(areaRC===7){
 const worth=x.hold.reduce((r,n,i)=>r+n*x.prices[i],0);
 html=panelRC("Privatkonto · "+money(m.cash),graphRC(x.history.map(h=>h.cash),"Guthaben in €")+jumpRC("private","Familie & Besitz"))+
 panelRC("Depot · "+money(worth),"<p>Gesamtvermögen inkl. Besitz und Depot · "+money(M.wealth(m)+worth)+"</p>"+"<p>Die Kurse schwanken jede Spielwoche. Alle vier Runden erhältst du 0,8 % Ausschüttung auf den aktuellen Wert.</p>"+["Sportfonds","Wohnimmobilien","Anteile am Sportclub"].map((v,i)=>rowRC(esc(v)+" × "+x.hold[i]+"<small>"+money(x.prices[i])+"</small>",buttonRC("buy","Kauf",i)+buttonRC("sell","Verkauf",i))).join("")+(x.hold[2]>=5?buttonRC("fund","100.000 € privat an den Verein geben"):"<p>Ab fünf Clubanteilen kannst du den eigenen Verein privat fördern.</p>"))+
 panelRC("Vereinsbudget · "+money(t.budget),graphRC(x.history.filter(h=>h.id===t.id).map(h=>h.budget),"Budget in €")+jumpRC("business","Stadion & Geld"))+panelRC("Familiennachwuchs","<p>Mit ausgebauter Akademie können Kinder ab 15 Jahren in deine Jugend wechseln.</p>"+jumpRC("personnel","Akademie"));
 }
 if(areaRC===8)html=panelRC("Letztes 2D-Spiel",filmRC(x.replay,true))+panelRC("Ruhmeshalle",(s.trophies||[]).map(v=>rowRC("S"+(+v.season),esc(v.title))).join("")||"Dein erster Titel wartet.")+panelRC("Saisonchronik",x.records.map(storyRC).join("")||"Deine Geschichte beginnt am ersten Saisonende.");
 if(areaRC===9)html=slotsViewRC();
 return hero+'<div class="hubRC">'+html+"</div>";
}

function bidRC(p,t){
 const o=state.plus.offer;
 if(o?.id===p.id&&o.status!=="counter")return "<small>"+(o.status==="out"?"Abgebrochen":"Zusage · "+money(o.price)+" · "+(+o.term)+" J.")+"</small>";
 return buttonRC("bid",o?.id===p.id?"95 % nachbieten":"85 % bieten",p.id);
}
async function rcAction(k,b){
 const v=b.dataset.v,i=Number(v),s=state,x=s?.plus,now=s&&E.careerClock(s);
 notice="";
 try{
 if(k==="close"){slotOpenRC=false;render();return}
 if(k==="slots"){slotOpenRC=true;await refreshRC();render();return}
 if(k==="write"){
  if(slotsRC[i]&&!confirm("Diesen Speicherplatz überschreiben?"))return;
  if(!E.isSave(s))throw Error("Prüfung fehlgeschlagen. Bestehende Sicherung bleibt erhalten.");
  await storeRC(i,{when:Date.now(),data:s});await refreshRC();notice="Spielstand gesichert.";render();return;
 }
 if(k==="read"){
  const data=(await storeRC(i))?.data;
  if(!E.isSave(data))throw Error("Spielstand unlesbar.");
  if(state&&!confirm("Aktive Karriere durch diese Sicherung ersetzen?"))return;
  state=E.upgrade(data);slotOpenRC=launch=choosing=inboxOpen=false;profileId=null;formationDraft=null;page="dashboard";backupRC="";save();render();return;
 }
 if(k==="tab"&&i===0){page="dashboard";render();window.scrollTo(0,0);return}
 if(k==="tab"){notice="";clipRC=-1;if(i===2){chat5=chatSearch5=""}areaRC=i;page="hub";if(i===9)await refreshRC();render();window.scrollTo(0,0);return}
 if(k==="pin"){selectedRC=v;stop71();render();return}
 if(k==="day"){page="fixtures";shownRound=i;fixtureDivision=club().division}
 if(k==="clip")clipRC=i;
 if(k==="region")regionRC=i;
 if(k==="reset"){if(!s.live&&Object.keys(x.layout).length)s.reviewed=false;x.layout={};selectedRC=null}
 if(k==="rule"){x.rules[i]=!x.rules[i];stop71()}
 if(k==="dismiss")x.wrap=false;
 if(k==="widget")x.widgets[i]=!x.widgets[i];
 if(k==="plan"){E.useStrategy(s,E.analysis85(s).advice[0]);notice="Plan übernommen."}
 if(k==="like"||k==="fav"){
 const list=k==="like"?x.likes:x.bookmarks,val=k==="like"?i:v;
 if(list.includes(val))list.splice(list.indexOf(val),1);else list.unshift(val);
 }
 if(k==="reply"||k==="ambition"){
 const n=x.feed.find(n=>n.id===i);if(n.at!==now||x.fanWeek===now||s.summer)throw Error("Nur ein aktueller Kommentar pro Spielwoche.");
 n.reply=k==="ambition"?"Wir gewinnen das nächste Spiel.":"Wir arbeiten daran.";x.fanWeek=now;notice=k==="ambition"?"Die Fans erwarten einen Sieg. Zustimmung steigt oder sinkt um 5 Punkte.":"Die Fans schätzen deine Antwort.";
 if(k==="ambition")x.fanBet=true;else E.officeData(s).fans=Math.min(100,E.officeData(s).fans+1);
 }
 if(k==="talk"){
 const p=E.findPlayer(s,v).p;
 if(p.lastChat===now||s.summer)throw Error("Dieses Gespräch ist erst in der nächsten Ligawoche möglich.");
 E.chatLine(s,p,prompt5(p));p.lastChat=now;
 const tired=p.fitness<75,kind=b.dataset.kind,good=kind==="rest"?tired:!tired;
 const reply=good?(tired?"Danke, die Pause brauche ich.":"Ich bin bereit. Danke für dein Vertrauen!"):(tired?"Ich bin platt. Noch mehr Druck hilft mir gerade nicht.":"Ich bin fit und möchte spielen.");
 p.morale=Math.min(100,Math.max(0,p.morale+(good?3:-3)));
 p.trust=Math.max(0,Math.min(100,(p.trust??50)+(good?4:-4)));
 p.reply=reply;E.chatLine(s,p,kind==="rest"?"Ich empfehle dir Erholung.":"Du schaffst das, ich vertraue dir.",true);E.chatLine(s,p,reply);
 }
 if(k==="promise"){
 if(s.summer||x.promises.length>=3)throw Error("Bis zu drei Zusagen pro Ligawoche.");
 const p=E.findPlayer(s,v).p;if(!E.isAvailable(p)||x.promises.some(a=>a.id===v))return;E.chatLine(s,p,"Ich verspreche dir einen Einsatz.",true);E.chatLine(s,p,"Ich zähle auf dich.");x.promises.push({id:v,apps:p.apps});
 }
 if(k==="skill"){
 if(x.xp<100||x.skill[i]>=5)throw Error("Du brauchst 100 XP und eine freie Stufe.");
 x.xp-=100;x.skill[i]++;
 }
 if(k==="mission"){if(s.round)throw Error("Wähle die nächste Challenge zu Saisonbeginn.");x.challenge=i}
 if(k==="buy"||k==="sell")E.invest(s,i,k==="buy"?1:-1);
 if(k==="fund"&&x.hold[2]>=5){
 if(manager().cash<100000)throw Error("Zu wenig Guthaben.");
 if(confirm("100.000 € unwiderruflich aus dem Privatkonto investieren?")){M.entry(s,"Vereinsförderung",-100000);club().budget+=100000;}
 }
 if(k==="bid"){
 const f=E.findPlayer(s,v);
 E.proposal(s,v,f.t.id,term,x.offer?.id===v?95:85);
 notice=({counter:"Gegenseite fordert mehr. Du kannst 95 % nachbieten.",deal:"Einigung erzielt. Bestätige mit Kaufen.",out:"Verhandlung gescheitert."})[x.offer.status];
 }
 if(k==="alert")x.filters[i].alert=!x.filters[i].alert;
 if(k==="removeFilter")x.filters.splice(i,1);
 if(k==="filter"){
 x.filters.unshift({alert:true,opts:{...marketFilters},position,marketDivision,affordable,marketSearch,term,label:marketSearch||position+" · "+marketFilters.minRating+"+"});x.filters=x.filters.slice(0,4);notice="Suche gespeichert. Die Glocke meldet Änderungen beim besten Treffer.";
 }
 if(k==="recall"){compareTarget=compareOwn=null;
 const f=x.filters[i];marketFilters={...f.opts};({position,marketDivision,affordable,marketSearch,term}=f);marketTab="Kaufen";marketLimit=60;
 }
 save();
 }catch(e){notice=e.message}
 render();
}
let dragRC=null;
app.addEventListener("pointerdown",e=>{
 const board=e.target.closest(".boardRC"),pin=e.target.closest('[data-rc="pin"]');
 if(board){stop71();dragRC={vertical:board.classList.contains("field5"),id:pin?.dataset.v||selectedRC,r:board.getBoundingClientRect(),x:e.clientX,y:e.clientY,pin};board.setPointerCapture?.(e.pointerId)}
 else if(page==="hub"&&e.target.closest(".hubRC")&&!e.target.closest("button,input,.railRC"))dragRC={x:e.clientX,y:e.clientY,swipe:true};
});
app.addEventListener("pointermove",e=>{
 const d=dragRC;if(!d?.pin)return;
 d.pin.style.transform="translate(calc(-50% + "+(e.clientX-d.x)+"px),calc(-50% + "+(e.clientY-d.y)+"px))";
});
app.addEventListener("pointercancel",()=>{dragRC=null});
app.addEventListener("pointerup",e=>{
 const d=dragRC;dragRC=null;if(!d)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(d.swipe){
 if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))rcAction("tab",{dataset:{v:Math.max(0,Math.min(9,areaRC-Math.sign(dx)))}});
 return;
 }
 if(!d.id)return;
 selectedRC=d.id;
 if(!d.pin||Math.hypot(dx,dy)>6){
 const plan=state.coach.plan;
 const px=(e.clientX-d.r.left)*100/d.r.width,py=(e.clientY-d.r.top)*100/d.r.height;
 const ax=d.vertical?100-py:px,ay=d.vertical?px:py;
 const x=Math.max(6,Math.min(90,ax-(plan.line-1)*6-(plan.press-1)*4));
 const y=Math.max(7,Math.min(93,50+(ay-50)/(1+.18*(plan.width-1))));
 if(!state.live)state.reviewed=false;
 state.plus.layout[d.id]=[x,y];save();
 }
 render();
 if(d.vertical&&d.pin&&Math.hypot(dx,dy)<=6)app.querySelector(".subs5")?.scrollIntoView({block:"nearest"});
});


render();
navigator.serviceWorker?.addEventListener?.("controllerchange",()=>check90());
document.addEventListener?.("visibilitychange",()=>{
  if(document.hidden&&liveTimer){stop71();notice="Spiel pausiert. Mit Weiter geht es zurück auf den Platz.";render()}
});
check90();
