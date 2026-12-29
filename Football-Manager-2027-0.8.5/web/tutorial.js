/* FM 2027 · Offline-Spielhilfe. Nur Anzeige, keine Änderungen am Spielstand. */
(function(){
"use strict";
const chapters=[
 {id:"start",group:"Einstieg",title:"Deine erste Karriere",desc:"Vom Hauptmenü bis zum ersten Spieltag.",steps:[
 ["Tutorial","Die Frage erscheint nur nach dem Start einer neuen Karriere. Über das Fragezeichen und das Hauptmenü öffnest du die Spielhilfe jederzeit."],
 ["Verein wählen","Im Hauptmenü auf Neue Karriere tippen. Wähle eine Liga, deinen Verein und den Schwierigkeitsgrad. Schwierigkeitsgrad und Startkader bestimmen, wie anspruchsvoll der Einstieg wird."],
 ["Optional eigene Daten","Wenn du ein Datenpaket hast, importiere es zuerst im Datenbank-Editor und aktiviere es bei der Vereinswahl. Es gilt für die neue Karriere; laufende Karrieren bleiben unverändert."],
 ["Erste Woche","Öffne Heute. Trainiere zuerst, bestätige danach die Startelf und spiele deine erste Partie. Unter Anpassen kannst du die Einführung erneut starten."],
 ["Orientierung","Auf dem Smartphone findest du die fünf Bereiche Heute, Team, Spieltag, Transfers und Mehr. Suche dort zum Beispiel nach Jugendakademie oder Gehalt. Auf dem PC nutzt du die Seitenleiste. Das Vereinswappen oben führt zum Hauptmenü. Die Spielhilfe lässt sich über ? erneut öffnen."]
 ],tip:"Eine neue Karriere ersetzt den aktiven Spielstand erst nach Bestätigung. Exportiere ihn vorher, wenn du ihn behalten möchtest."},
 {id:"dashboard",group:"Spieltag",title:"Heute & Spielvorbereitung",desc:"Die zwei wichtigsten Aufgaben vor jedem Ligaspiel.",steps:[
 ["Spielstil","Unter Heute → Anpassen wählst du Entspannt, Klassisch oder Intensiv. Das ändert die Voreinstellungen für Aufgaben und Ansichten. Die Spielschwierigkeit bleibt gleich."],
 ["Aufgaben abgeben","Mit Team beauftragen arbeitet dein Stab die ausgewählten Aufgaben einmal pro Ligawoche ab. Entspannt umfasst Training und Startelf. Klassisch unterstützt bei Einzelplänen. Intensiv lässt dir alle Entscheidungen. Lies danach den Bericht. Scouting und Vertragsverlängerungen wählst du separat aus."],
 ["Training","Wähle passende Inhalte und Intensität im Trainingsbereich. Über Einzeltraining findest du Spieler per Namenssuche. Über Trainieren in der Heute wird die Einheit ausgeführt."],
 ["Aufstellung","Prüfe Formation, Ausfälle, Fitness und die elf Starter. Die Schaltfläche Bestätigen schließt die Aufstellungsprüfung ab."],
 ["Siegchance","Die Vorbereitungskarte zeigt 0/2 bis 2/2. Wenn du weder die Startelf bestätigst noch trainierst, liegt die Siegchance höchstens bei 30 %. Die Anzeige ist eine Prognose, kein garantiertes Ergebnis."],
 ["Spiel starten","Simulieren liefert das Ergebnis direkt. Live-Spiel ist bei gültiger Startelf verfügbar, sobald du die Aufstellung bestätigt oder trainiert hast. Beide Vorbereitungsschritte sind dennoch empfehlenswert. Beide Wege führen die Karriere weiter."]
 ],tip:"Vor jedem Spieltag: trainieren → Startelf prüfen → Gegner ansehen → spielen."},
 {id:"squad",group:"Mannschaft",title:"Kader & Spielerakten",desc:"Position, Stärke, Potenzial, Fitness und Moral verstehen.",steps:[
 ["Kader lesen","Suche nach Namen oder Position. Die vier Balken zeigen aktuelle Stärke, Potenzial, Fitness und Moral. Tippe auf den Stern, um einen Favoriten zu markieren. Unter Auswahl findest du auch Startelf, Reserve, Ausfälle und auslaufende Verträge."],
 ["Verfügbarkeit","Verletzte und gesperrte Spieler können nicht regulär eingesetzt werden. Hohe Fitness hilft im Spiel; Moral und Vertrauen zeigen, wie zufrieden ein Spieler ist."],
 ["Spielerakte","Tippe auf das Porträt oder den Namen für Attribute, Positionseignung, Leistung und Verlauf. Junge Spieler können andere Feldpositionen erlernen. Die Hauptposition lässt sich erst nach vollständiger Vertrautheit und bei ausreichender Besetzung der alten Gruppe ändern."],
 ["Verträge","Öffne Statistik & Vertrag auf der Karte. Unter Transfers → Mein Kader kannst du Verträge verlängern. Prüfe dabei Gehalt und Laufzeit; der Kader kostet auch ohne Transfers Geld."]
 ],tip:"Plane nicht nur die elf Starter, sondern auch Ersatz für jede wichtige Position."},
 {id:"tactics",group:"Mannschaft",title:"Taktik, Formation & Startelf",desc:"Aus der Mannschaft einen Matchplan machen.",steps:[
 ["Formation","Wähle ein System wie 4-4-2 oder passe die Formation an. Besetze alle Positionsgruppen mit geeigneten verfügbaren Spielern. Du kannst die Startelf auch automatisch aufstellen."],
 ["Positionsbrett","Unter Feld greifst du nach oben an. Tippe auf einen Spieler für Ersatzoptionen. Ziehe ihn oder tippe anschließend auf eine freie Stelle. Unter Kader kannst du die Elf auch als Liste bearbeiten. Im Live-Spiel greifst du auf dem Positionsbrett nach rechts an."],
 ["Matchplan","Definiere Ausrichtung sowie Pressing, Abwehrlinie, Spielbreite, Tempo, Aufbau und Zweikämpfe. Die Gegneranalyse zeigt Stärken, Schwächen und eine Empfehlung, die du übernehmen kannst."],
 ["Live-Regeln","Lege Regeln für Führung oder Rückstand fest. Speichere eigene Spielpläne für später; Formation und Startelf bleiben beim Laden eines Plans erhalten."],
 ["Bestätigen","Prüfe deine fertige Aufstellung erneut. Eine gültige Startelf ist Voraussetzung für die Spielvorbereitung."]
 ],tip:"Passe die Taktik an deine Spielertypen an, statt jede Woche nur die offensivste Einstellung zu wählen."},
 {id:"training",group:"Mannschaft",title:"Training & Fitness",desc:"Entwicklung, Belastung und Erholung ausbalancieren.",steps:[
 ["Schwerpunkt","Wähle im Training passende Inhalte: Ausgewogen, Technik, Abschluss, Passspiel, Zweikampf, Kopfball, Schnelligkeit, Ausdauer, Torwarttraining oder Regeneration."],
 ["Intensität","Hohe Belastung kann die Entwicklung fördern, kostet aber Fitness. Bei erschöpften Spielern oder vielen Ausfällen solltest du die Belastung reduzieren."],
 ["Einheit abschließen","Führe das Mannschaftstraining aus. Der Trainingsbericht zeigt, was sich verändert hat. Eine Einheit zählt zur Vorbereitung des nächsten Spiels."],
 ["Nachwuchs und Umschulung","Junge Spieler entwickeln sich schneller. Laufende Positionsumschulungen kommen durch Mannschaftstraining voran, solange der Spieler nicht verletzt ist."]
 ],tip:"Wenn Fitness und Verletzungen zum Problem werden, gönne der Mannschaft Erholung statt jede Woche maximale Belastung."},
 {id:"live",group:"Spieltag",title:"Live-Spiel & 2D-Match",desc:"Das Spiel beobachten und gezielt eingreifen.",steps:[
 ["Schnellmenü","Wechsel, Taktik, Motivation und Statistik pausieren die Partie. Unter Motivation kannst du bei Minute 45 die Mannschaft ansprechen. Mit Zum Platz kehrst du zurück."],
 ["Zeit steuern","Mit Weiter/Pause steuerst du die laufende Simulation. +5 Min. spielt einen Abschnitt, Bis Abpfiff berechnet den Rest."],
 ["Spiel lesen","Beachte Spielstand, Chancen, Fitness, Karten und Ereignisse im Live-Ticker. xG (Expected Goals) bewertet die Qualität der Abschlüsse im Spielmodell, nicht die tatsächlichen Tore."],
 ["Reagieren","Ändere Ausrichtung, Formation oder Matchplan. Nutze das Positionsbrett und die Regeln für Führung/Rückstand. Beobachte danach, wie sich das Spiel entwickelt."],
 ["Wechsel","Wähle unter Auswechslungen einen Spieler und einen verfügbaren Ersatz. Bis zu fünf Auswechslungen sind möglich. Achte auf Position, Fitness, Verletzungen und Platzverweise."],
 ["Fortsetzen","Ein unterbrochenes Live-Spiel lässt sich aus einem kompatiblen Spielstand fortsetzen. Beim Öffnen dieser Spielhilfe wird ein laufender Live-Timer angehalten."]
 ],tip:"Wenn du im Spiel Hilfe öffnest, bleibt die Partie pausiert. Starte sie danach bewusst mit Weiter."},
 {id:"competitions",group:"Spieltag",title:"Liga, Pokale & Kalender",desc:"Tabellen, Wettbewerbe und Spieltermine.",steps:[
 ["Liga","Die Tabelle zeigt Spiele, Siege, Unentschieden, Niederlagen, Tore, Differenz und Punkte. Sieg = drei Punkte, Unentschieden = ein Punkt. Markierungen zeigen Auf- und Abstiegsbereiche."],
 ["Spielplan","Blättere nach Spieltagen oder nutze den Wochenplan unter Ergebnisse. Die Spieltagsübersicht hebt dein Ergebnis hervor. Tippe auf eine Begegnung, um Torschützen, Karten, Verletzungen und (bei 2D-Live-Spielen) Spielstatistiken zu öffnen. Ältere Spiele zeigen nur tatsächlich gespeicherte Daten."],
 ["Pokale","Unter Pokale findest du Teilnehmer, Runden und Ergebnisse. Wenn nach dem Ligaspiel ein Pokalspiel ansteht, entscheide dort zwischen Live-Spiel und Schnellberechnung."],
 ["56-Vereine-Modus","Die 20er-Liga hat zusätzliche Partien. Diese werden in den Wochen 4, 12, 21 und 29 automatisch berechnet. Die Spielwochenanzeige bleibt bei 34."]
 ],tip:"Kontrolliere sowohl die Liga als auch Pokale, besonders vor wichtigen Partien."},
 {id:"market",group:"Transfers",title:"Transfermarkt & Verhandlungen",desc:"Spieler finden, vergleichen, kaufen und verkaufen.",steps:[
 ["Spieler suchen","Bezahlbar zeigt mögliche Käufe. Bis 21 begrenzt das Alter. Mit dem Lesezeichen auf einer Karte merkst du den Spieler vor. Unter Filter & Sortierung findest du Position, Stärke, Potenzial, Preis und Vertragsdauer."],
 ["Vergleichen","Tippe auf Vergleichen und wähle einen eigenen Spieler. Links steht der Kandidat, rechts dein Spieler. Unter Vertrag & Budget siehst du, wie viel Geld nach dem Kauf übrig wäre."],
 ["Verhandeln","Bei verfügbaren Käufen kannst du mit einem Angebot von 85 % einsteigen und gegebenenfalls auf 95 % nachbieten. Eine erzielte Einigung wird erst durch Kaufen abgeschlossen."],
 ["Budget prüfen","Beachte Ablöse, laufendes Gehalt, Vertragsdauer und Kaderplatz. Verkaufe Überschüsse, ohne wichtige Positionen zu entblößen. Ein abgebrochener Transfer kann vorübergehend gesperrt sein."],
 ["Suchalarm","Speichere eine Suche. Mit aktiviertem Alarm meldet die Glocke einen neuen besten Treffer, sobald sich das Angebot verändert."]
 ],tip:"Ein günstiger Spieler ist nur dann ein guter Transfer, wenn er sportlich und finanziell zu deinem Verein passt."},
 {id:"scouting",group:"Transfers",title:"Scouting & Talentsuche",desc:"Mit Berichten Unsicherheit reduzieren.",steps:[
 ["Beobachten","Öffne Scouting oder eine Spielerakte. Setze interessante Spieler auf die Beobachtungsliste."],
 ["Auftrag erteilen","Beauftrage einen Scout. Der Auftrag kostet Vereinsbudget und benötigt Spieltage oder Vorbereitungswochen; es stehen nur begrenzte Plätze zur Verfügung."],
 ["Bericht lesen","Mit einem Bericht erhältst du detailliertere Informationen über Fähigkeiten und Entwicklung. Vergleiche Kandidaten danach im Transfermarkt."],
 ["International","Die Karte in Scouting → Regionen zeigt die internationalen Gastvereine. Wähle einen Verein, um Spieler und mögliche Kandidaten zu sehen."]
 ],tip:"Scoute besonders junge Spieler, bevor du größere Ablösen investierst."},
 {id:"hub",group:"Vereinsalltag",title:"Heute, Suche & Nachrichten",desc:"Alles Wichtige für deinen Manager-Alltag.",steps:[
 ["Heute anpassen","Tippe unter Heute auf Anpassen und öffne Heute anpassen. Wähle selbst, ob du zum Beispiel deine Form oder dein Privatkonto sehen möchtest."],
 ["Listen","Unter Team, Transfers und Scouting wechselst du zwischen Liste und Karten. Tippe auf eine Zeile, um die Details zu sehen. Favoriten findest du unter Team → Auswahl."],
 ["Suche","Suche Spieler, Vereine über ihre Kader oder Menüpunkte. Tippe auf Treffer, um zum passenden Bereich zu gelangen."],
 ["Glocke","Die Zahl zeigt dringende Meldungen. Medizinische Rückmeldungen sind nach Spieltag gruppiert. Über Alle Nachrichten findest du auch ältere Einträge." ]
 ],tip:"Unter Anpassen kannst du die Tipps der ersten Saison ausschalten."},
 {id:"kabine",group:"Vereinsalltag",title:"Kabine, Moral & Führung",desc:"Mit Spielern sprechen und Vertrauen aufbauen.",steps:[
 ["Gespräche","Öffne Mehr → Messenger, wähle einen Spieler und tippe auf Einzelgespräch führen. Achte auf die Fitness und entscheide zwischen Erholung und Zuspruch. Nach der Ligapartie erfährst du im Chat, wie der Spieler auf eine Einsatzzusage reagiert."],
 ["Führungsspieler","Unter Mannschaft findest du die Kabinenhierarchie. Der Kapitän und Führungsspieler können die Stimmung anderer Spieler beeinflussen. Lege den Kapitän unter Taktik fest."],
 ["Einsatzversprechen","Du kannst bis zu drei Einsätze zusagen. Halte Versprechen ein; unerfüllte Zusagen können Vertrauen kosten."]
 ],tip:"Versprich nur einen Einsatz, den du auch wirklich einplanen kannst."},
 {id:"fans",group:"Vereinsalltag",title:"Fans, Presse & FanZone",desc:"Die Stimmung rund um den Verein beeinflussen.",steps:[
 ["Fans","Unter Fans & Presse siehst du Zustimmung, Rivalität und kommende Derbys. Gute Stimmung hilft bei Zuschauerzahlen und Fanshop-Umsätzen."],
 ["Presse","Wähle eine Aussage zum nächsten Ligaspiel. Ein Siegversprechen ist riskant, wenn du es nicht einlöst."],
 ["FanZone","Fans & Presse → Fanbeiträge bündelt Nachrichten und Fanreaktionen. Fantage können Zustimmung verbessern, kosten aber Vereinsbudget."],
 ["Derbys","Rivalität verstärkt die Reaktion auf Ergebnisse. Achte besonders auf Form und Vorbereitung vor einem Derby."]
 ],tip:"Setze eher realistische Erwartungen als ständig große Versprechen."},
 {id:"business",group:"Verein & Karriere",title:"Stadion, Sponsoren & Vereinsgeld",desc:"Vereinsbudget und laufende Kosten im Blick behalten.",steps:[
 ["Budget","Unter Stadion & Geld beziehungsweise Verein findest du Einnahmen, Ausgaben, Budget und Gehälter. Spielergehälter, Personal und Betrieb werden regelmäßig abgerechnet."],
 ["Stadion","Passe Preise und Stadionentscheidungen an. Ausbau kostet Geld und kann sich erst langfristig amortisieren."],
 ["Sponsoren","Prüfe Partnerangebote und Konditionen. Nicht jede kurzfristige Einnahme ist langfristig die beste Entscheidung."],
 ["Privatgeld","Vereinsbudget und persönliches Managerkonto sind getrennt. Das Vereinsgeld steht nicht für deine privaten Käufe zur Verfügung."]
 ],tip:"Behalte eine Reserve für Gehälter, Verträge und ungeplante Transfers."},
 {id:"personnel",group:"Verein & Karriere",title:"Personal, Jugend & Akademie",desc:"Strukturen für langfristige Entwicklung schaffen.",steps:[
 ["Mitarbeiter","Unter Personal & Jugend kannst du den Trainerstab und weitere Mitarbeiter prüfen und verpflichten. Qualität und laufende Kosten unterscheiden sich."],
 ["Jugend","Beobachte Nachwuchs und entwickle Spieler in der Akademie. Ein Ausbau bindet Vereinsbudget, verbessert aber die langfristige Nachwuchsarbeit."],
 ["Kaderplanung","Achte auf auslaufende Verträge und fehlende Positionen. Nachwuchs kann Lücken schließen, braucht jedoch Zeit zur Entwicklung."]
 ],tip:"Investiere in Jugend und Personal, wenn du die laufenden Kosten dauerhaft tragen kannst."},
 {id:"career",group:"Verein & Karriere",title:"Trainerkarriere, Vorstand & XP",desc:"Vom ersten Trainerjob zur langfristigen Karriere.",steps:[
 ["Vorstand","Unter Karriere siehst du Saisonziele, Vertrauen des Vorstands und deine bisherigen Leistungen. Ergebnisse und Erwartungen beeinflussen die Bewertung."],
 ["Trainerangebote","Prüfe offene Stellen und Angebote, Bedingungen sowie Vereinsziele. Bewirb dich oder entscheide bewusst über einen Wechsel."],
 ["Trainerentwicklung","In Karriere → Fähigkeiten kannst du für jeweils 100 XP Taktik, Empathie oder Verhandlung um eine Stufe verbessern (maximal fünf Stufen pro Fähigkeit). Mentoring findest du unter Karriere."],
 ["Challenge","Wähle vor dem ersten Spieltag eine Saisonaufgabe. Erfüllte Challenges bringen zusätzliche XP."]
 ],tip:"Ein Wechsel ist eine Karriereentscheidung. Prüfe zuerst, ob der neue Verein zu deinen Zielen passt."},
 {id:"private",group:"Verein & Karriere",title:"Privatleben, Vertrag & Finanzen",desc:"Das Leben neben dem Spielfeld – ohne Spoiler.",steps:[
 ["Privatkonto","Unter Privatleben → Konto kannst du die letzten 36 Buchungen nach Eingängen oder Ausgaben filtern. Tippe auf Depot für deine Anlagen oder auf Gehalt für den Vertrag. Du kannst dein Gehalt verhandeln; ein Angebot gilt erst nach Annahme."],
 ["Besitz","Käufe und Verkäufe wirken sich auf dein Privatkonto aus. Neue Möglichkeiten werden nach und nach entdeckt. Die Spielhilfe verrät bewusst keine späteren Freischaltungen."],
 ["Beziehung und Familie","Plane gemeinsame Zeit ein. Die verfügbaren Zeitpunkte pro Spieltag sind begrenzt, und deine Entscheidungen wirken sich auf die Beziehung aus."],
 ["Depot","Privatleben → Depot enthält Anlagen mit schwankenden Kursen und regelmäßigen Ausschüttungen. Gewinne sind nicht garantiert; investiere bewusst."]
 ],tip:"Halte persönliche Ausgaben und sportliche Entscheidungen getrennt. Es gibt keinen Zwang, jeden neuen Gegenstand sofort zu kaufen."},
 {id:"summer",group:"Verein & Karriere",title:"Saisonende & Sommerpause",desc:"Verträge, Vorbereitung und die neue Spielzeit.",steps:[
 ["Saisonabschluss","Nach der letzten Runde zeigt das Spiel den Saisonabschluss. Unter Heute → Saisonarchiv findest du Rückblicke, Titel, Torjäger sowie die Chronik, soweit bereits erspielt."],
 ["Verträge zuerst","Prüfe auslaufende Verträge und erwartete Karriereenden, bevor du die Vorbereitung beginnst. Ohne Verlängerung können wichtige Spieler den Kader verlassen."],
 ["Drei Wochen","In der Sommerpause stehen drei Vorbereitungswochen für Training, Transfers und Scoutaufträge bereit. Ein Trainingslager ist optional einmal pro Saison buchbar."],
 ["Saisonstart","Überprüfe Kaderbreite, Finanzen, Fitness, Formation und Startelf. Beende die letzte Vorbereitungswoche, wenn dein Team bereit ist."]
 ],tip:"Die Sommerpause ist der beste Zeitpunkt für langfristige Umstellungen, nicht für hektische Einzelkäufe."},
 {id:"save",group:"Daten & Offline",title:"Spielstände & Offline-Modus",desc:"Sicher speichern, exportieren und im Flugmodus spielen.",steps:[
 ["Automatisch","Die aktive Karriere wird nach Spielentscheidungen lokal gespeichert. Im Hauptmenü unter Spielstände oder Verein & Speicher → Speicher findest du drei manuelle Plätze und zwei wechselnde Wochenkopien."],
 ["Export","Exportiere deinen aktiven Spielstand als JSON im Hauptmenü. Bewahre ihn privat in Dateien auf. Beim Importieren oder Laden wird die aktive Karriere nach Bestätigung ersetzt; sichere daher vorher den aktuellen Stand."],
 ["Offline","Öffne die App mit Internetverbindung, bis Offline bereit erscheint. Unter Verein → Offline-Dateien prüfen kannst du fehlende Dateien erneut laden. Teste vor der Reise auch einen Neustart im Flugmodus. Danach funktioniert das Spiel auch ohne Internet. Bei einem Update die bestehende App online schließen und erneut öffnen, bis die neue Version offline bereit ist."],
 ["Wichtig","Lösche weder Websitedaten noch das App-Symbol, um ein Update zu erzwingen. Lokale Spielstände können sonst verlorengehen. Im Hauptmenü unter Spielstände wechselst du zwischen Speicherbereich A und B. B enthält die früher separat gestartete 56er-Karriere. Jeder Browser speichert lokal."]
 ],tip:"Regelmäßig als JSON exportieren, besonders vor einem Update oder Gerätewechsel."},
 {id:"database",group:"Daten & Offline",title:"Datenbank-Editor & eigene Kader",desc:"Eigene Vereinsdaten privat importieren und verwenden.",steps:[
 ["Editor öffnen","Wähle im Hauptmenü Datenbank-Editor. Dort kannst du ein vorhandenes JSON-Datenpaket laden oder eine Vorlage bearbeiten."],
 ["Bearbeiten","Passe Vereine und Spieler an. Das Spiel prüft, ob Anzahl und Format kompatibel sind. Eigene Datenpakete werden lokal gespeichert."],
 ["Neue Karriere","Importiere das Paket und aktiviere Eigenes Datenpaket verwenden bei der Vereinswahl. Änderungen im Editor werden nicht rückwirkend in deine bereits laufende Karriere übernommen."],
 ["Sichern","Exportiere das Paket separat vom Spielstand. Die echten Kader sollen nicht öffentlich auf GitHub landen. Private Dateien verbleiben auf deinem Gerät, solange du sie selbst nicht teilst."]
 ],tip:"Exportiere Datenpaket und Spielstand als zwei getrennte Sicherungen."}
];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normalize=v=>String(v).toLocaleLowerCase("de").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss");
const find=id=>chapters.find(c=>c.id===id);
const indexes=q=>{
 const terms=normalize(q).trim().split(/\s+/).filter(Boolean);
 const matches=chapters.filter(c=>terms.every(t=>normalize([c.title,c.group,c.desc,c.tip,...c.steps.flat()].join(" ")).includes(t)));
 if(!matches.length)return '<p class="help-empty">Keine passenden Kapitel. Suche zum Beispiel nach „Transfer“, „Fitness“ oder „Offline“.</p>';
 return [...new Set(matches.map(c=>c.group))].map(group=>'<section class="help-group"><h2>'+esc(group)+'</h2><div class="help-cards">'+matches.filter(c=>c.group===group).map(c=>'<button class="help-card" data-help="topic:'+c.id+'"><span><strong>'+esc(c.title)+'</strong><small>'+esc(c.desc)+'</small></span><b aria-hidden="true">›</b></button>').join("")+'</div></section>').join("");
};
function render(id,q=""){
 const c=find(id),n=c?chapters.indexOf(c):-1;
 const header='<header class="help-head"><div><span class="help-kicker">FM 2027 · TRAINERHANDBUCH</span><h1>Spielhilfe</h1></div><button class="help-close" data-help="close" aria-label="Spielhilfe schließen">✕</button></header>';
 const intro='<section class="help-hero"><span>DEIN WEG ZUM ERFOLG</span><h2>Was möchtest du lernen?</h2><p>Unverbindliche Hilfe für Einsteiger und erfahrene Manager. Alle Kapitel sind auch offline verfügbar.</p><button class="help-primary" data-help="topic:start">Erste Karriere – los geht’s ›</button></section>';
 const detail=c?'<article class="help-detail"><button class="help-back" data-help="index">‹ Alle Kapitel</button><span class="help-kicker">'+esc(c.group)+' · '+(n+1)+' / '+chapters.length+'</span><h2>'+esc(c.title)+'</h2><p class="help-desc">'+esc(c.desc)+'</p><ol class="help-steps">'+c.steps.map(([title,desc])=>'<li><div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div></li>').join("")+'</ol><aside class="help-tip"><strong>Trainer-Tipp</strong><p>'+esc(c.tip)+'</p></aside><nav class="help-pager" aria-label="Kapitel wechseln">'+(n>0?'<button data-help="topic:'+chapters[n-1].id+'">‹ Zurück</button>':'<button data-help="index">Alle Kapitel</button>')+(n<chapters.length-1?'<button class="help-primary" data-help="topic:'+chapters[n+1].id+'">Weiter ›</button>':'<button class="help-primary" data-help="index">Heute</button>')+'</nav></article>':intro+'<label class="help-search">Kapitel durchsuchen<input id="help-search" type="search" placeholder="z. B. Training, Transfers, speichern" value="'+esc(q)+'"></label><div id="help-results" aria-live="polite">'+indexes(q)+'</div>';
 return '<main class="help-screen" aria-label="Trainerhandbuch"><div class="help-wrap">'+header+detail+'<button class="help-return" data-help="close">Zurück zum Spiel</button><p class="help-footer">Die Spielhilfe ändert deinen Spielstand nicht.</p></div></main>';
}
window.FMHelp={render,indexes,find,chapters};
})();
