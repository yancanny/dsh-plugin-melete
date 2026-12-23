# Änderungsprotokoll

## [Unreleased]

- Die neun README-Dateien zeigen die aktuelle Ausgabe Mneme Pro.
- Adaptive Parallelität & Einzelbereich-Fallback (null Extra-Tokens): `1` lokal, bis `5` in der Cloud (`5→2→1` bei `429`); Erinnerung läuft in Welle 1 mit und ein einzelner Fehlschlag verwirft nicht mehr den Rest. Schritt 02 zeigt zuerst das Kernurteil, 04 schärft Schilder und Empfehlung, 05 vermeidet Dubletten und Fehler-/Schloss-Layout wurden bereinigt.
- Der Erinnerungsraum liest nun den echten chronologischen Ereignisstrom statt analysierte Karten erneut zusammenzufassen: wählt erst einige einprägsame Ereignisse, vermeidet Wiederholungen, macht `lead` optional und entfernt `H1.2 →`-Badges.
- Der Brief der KI entsteht nun in zwei Stufen: erst der persönliche Brief aus Rhythmus und ausgewählten Ankern (Schlussfrage/P.S. optional), danach 3–4 streng bereinigte Linien-SVG-Geschenke ohne Vorgabe-Icons.
- Rechte Spalte kombiniert Randnotizen (kühl gestrichelt) und eine ruhige 2×2-Geschenkablage (warmes Hervorheben im Brief); „Hinter dem Glas“ wählt pro Ausgabe ein festes Spiel (75% Tic-Tac-Toe / Papierflieger; 25% isoliertes `<iframe>`-Minispiel, nur Zurücksetzen).
- Entwicklungsstand auf **0.9.5 · Mneme Pro** angehoben.
- Schritt 01 (Erinnerung) als Schubladen-Archiv ergänzt: Hauptlinien, Nebenlinien, Zettel und offene Enden mit Anpinnen, Verbergen und kurzer Fußnote.
- Warte-Statuspillen symmetrisch als `4 + 4`-Raster ausgerichtet und Dichte im unteren Selbstbild-Dossier gesenkt.
- Feste Seitenleiste beim Brief der KI mit Gliederung, Fortschritt, Randnotiz-Sprüngen und ruhiger „Hinter dem Glas“-Ecke mit pausierbarem KI-Cursor.
- Exporte auf fünf Schritte umgestellt: maximal **9 Bilder** zum Teilen und statisches HTML mit eingebetteter PNG-Skulpturvorschau.
- Visuelle Entlastung und Mikrovisualisierungen: Erinnerung nutzt eine SVG-Dichtekurve, einen dreiteiligen Proportionsbalken, geometrische Marker, Zitate auf Klick und ein `⋯`-Menü; Zusammenarbeit ergänzt eine KI-Signal-Punktmatrix, Mikroachsen und eine dezente Abdeckungszeile; Brief der KI erhält eine monochrome Überschrift, eine rahmenlose Randspalte und ein vertikales Leselineal; Selbstbild folgt automatisch dem hellen/dunklen Thema mit nur einem Wechsel-Button, einzeiligen Etiketten und Hinweisbalken; Freier Rückblick harmonisiert seine Palette und blendet statische Hintergrundgebäude aus.
- Hochpräzise Punktwolke und weniger Hilfstext: Gips wurde entfernt; es bleiben transparente `40.000`-Punkt-Schattierung (Tinte hell, Gold dunkel) und Höhenlinien mit identischer Darstellung beim Drehen und im Stillstand; drei Zusatztexte im Selbstbild wurden entfernt; Schritt 05 heißt im Untertitel „Kaleidoskop“, und Basis, KI-Skizze sowie Memo erscheinen nur im Filter „Alle“.

- Der Rückblick hat fünf Schritte. Die Zusammenarbeit zeigt Glaskarten in der Reihenfolge Arbeitsweise, Verhalten der KI, Soziales. Eine Karte öffnet ein Diagnose-Fenster zum Weiterblättern.
- Im freien Rückblick heißt die Seite der KI jetzt „KI-Skizze“, die Modellzeile darunter „KI-Signatur“.
- Die fünf Schritte haben keinen weißen Systemrand mehr. Karten und Titelblatt nutzen in Hell und Dunkel eine ruhige, deckende Kante.
- Schritt 04 (Selbstbild) öffnet sich nun direkt ohne Siegel in zwei klaren Ebenen: bis zu 8 spielerische Ausstellungstafeln neben der Figur und darunter ein sachliches Verhaltens- und Psychologie-Dossier mit zentriertem Dialog.
- Der Tusche-Stil wurde entfernt (Gips, Nacht und Höhenlinien bleiben). Punktwolke und Höhenlinien blenden verdeckte Rückseiten strikt per Tiefenpuffer aus.
- Schritt 03 (Brief der KI) ist als freie Rede eines offenen Partners umgesetzt: standardmäßig auf Basis der gesamten Nachlese ohne feste Themen oder Struktur (mit Umschalter „Nur öffentlich“), freie Blöcke, belegte Randnotizen, geprüfte KI-Signatur sowie Erstellen/Neuschreiben.
- Überzähliger Punkt nach dem Entfernen der Ereigniszeile behoben und Hell/Dunkel-Kontraste in Dialog und Fußbereich vereinheitlicht.
- Die Karten der Zusammenarbeit sind jetzt deckend, die Hintergrundzeichnung scheint nicht mehr durch.
- Eine geöffnete Karte deckt den Bildschirm und sitzt in der Mitte. Der Hinweis am Maß verschwindet, wenn der Zeiger ihn verlässt. Danke an Clever530 für diesen Hinweis.

## 0.9.0 — 2026.12.21 · Prisma Max

- Bei genügend Material umfasst der freie Rückblick 6–9 Karten im ausgewogenen und 8–12 im erweiterten Modus. Die Spalten ordnen sich nach realer Kartenhöhe beim Aufklappen, Filtern oder Anpassen der Größe neu an.
- Neuer unabhängiger Bereich Selbstporträt (separat vom Kartenlimit): lost 2 optionale Impulse mit geringerer Wiederholungsgewichtung aus, unterstützt eine geprüfte statische SVG-Vignette, eine manuell kopierbare Notiz (nie automatisch eingefügt) und ein geprüftes Modell-Kolophon, das beim Teilen ausgeblendet werden kann.
- Neuer unabhängiger Bereich Notiz (optional 0–1 pro Ausgabe) zu einem konkreten Moment mit aufklappbarem Zitat.
- Ausrichtung des Kolophons, doppelte Anführungszeichen sowie doppelte Signaturen korrigiert und Versionsangaben abgeglichen.

## 0.7.1 — 2026.12.21 · Prisma Max

- Der Bereich „Mehr“ auf der Startseite ist zunächst eingeklappt. Nach dem Öffnen lässt sich der Modus für die freie Reflexion über zwei abgerundete Schaltflächen wählen. Die Auswahl wird automatisch gespeichert.
- Beim Seitenwechsel bleiben die vier Hauptregister an ihrer Position. Datumsauswahl sowie Teilen und Exportieren stehen in derselben Navigationsleiste und rücken in schmalen Ansichten in die nächste Zeile.

## 0.7.0 — 2026.12.21 · Prisma Max

- Fehler beim PNG-Export behoben, bei dem mehrere Seiten zu überlangen Streifen zusammengefügt wurden: Jede Seite wird jetzt als eigenes scharfes PNG gespeichert.
- 9 neue offizielle Kaleidoskop-Elemente ergänzt (Zutatenliste, Ausschnitt/Lochung, geborgter Applaus SOLO, Abspann, Domino, Volvelle-Wörterbuch, Echo, Streichgedicht und Wetterkarte) mit Hell/Dunkel-Stil und JS-freiem HTML-Export.
- „Mehr“ auf der Startseite vereinfacht (ohne verschachteltes „Erweitert“) und Kreativmodus ergänzt: Ausgewogen (~25 %) oder Flaggschiff (~25–50 %).
- Priorität für überraschende, gut belegte Momente, ehrliche Hinweise bei fehlender Fortsetzung und SVG-Qualitätsprüfung.

## 0.6.0 — 2026.12.20 · Prisma Max

- Wichtige Änderung: Durch das Entfernen alter Layout-Pfade steigt die Ausgabe von Pro auf **`Melete 2026.12.20 · Prisma Max`**. Ältere Dateien werden nicht automatisch gelöscht; bei Bedarf vorher als HTML oder PNG exportieren.
- Teilen-Karten in 3 Ebenen: Ist `shareMoment` vorhanden, entfällt das doppelte `eventTitle` (Titel → Fazit → Originalzitat).
- Alltagsnahe Zitat-Labels (9 Sprachen) sowie kein vertikaler Umbruch mehr beim „Ausklappen“-Button im Datenschutzhinweis.

## 0.5.1 — 2026.12.20 · Prisma Pro

- Umschlag der Selbstbeobachtung: ergänzt den dezenten Hinweis „Zum Öffnen klicken“ samt sanfter Hover-Reaktion und entfernt die doppelte Schaltfläche „New World ↗“ oben.
- Lesetempo & Tonfall je Bereich: zeigt standardmäßig bis zu 4 Karten pro Bereich mit einklappbarem Vollarchiv darunter; Richtungspills filtern auch archivierte Karten und zeigen die Dimensionsform. Ersetzt die starre Titel-Schablone durch abwechslungsreiche Formulierungen, erlaubt punktuell direkte Hinweise in H sowie nach dem Öffnen in I, formuliert Bereich A alltagsnah ohne Fachjargon (Prüfmodell im aufgeklappten Detail) und passt die Randbeschriftungen je Bereich an.
- Korrekturen & Vielfalt im Freien Rückblick: behebt vertikale Überlappungen (`box-sizing: border-box`, ohne `height: 100%`), gleicht 12-Spalten-Zeilen aus, stapelt Wendekarten per Grid gegen Abschneiden, stabilisiert Filterzustände, zielt per Auswahlmenü auf 4–6 Karten und ergänzt automatisch angeordnete `flow`-Diagramme.
- README-Bereinigung: nennt einheitlich neun Sprachen ohne Sonderhervorhebung einzelner Sprachen.

## 0.5.0 — 2026.12.20 · Prisma Pro

- Freier Rückblick als **interaktives Prisma-Pro-Kaleidoskop**: direkter Partner-Ton, Karte zu Geschmack & Entscheidungen oben, zufälliges fest gespeichertes Layout (Editorial / Bento / Masonry). Mit Mindmap, Status-Anzeigen, Vorher/Nachher-Vorschau, Flip-Karte, Spektrum, Punktmatrix, Aufteilung, Liste, Zeitachse, Zitat und bereinigten statischen SVG-Diagrammen.
- Verschlanktes Deckblatt mit 10 klaren Einzelfokus-Strukturen; kompakte 2–3-Satz-Übersicht standardmäßig eingeklappt.
- Eine Version nur aus bereinigten Ereignissen und kurzen Zitaten der drei öffentlichen Bereiche (H/A/S), ohne Selbstbeobachtung; beim Export mit offenem Hinweis beibehalten.
- **KI-Freirückblick aktivieren** in die **Einstellungen** verschoben (mit `i`-Datenschutzhinweis); Offline-HTML & PNG rendern statisch entfaltete Infografiken (max. 4 Seiten). Altes `blocks`-Format bleibt kompatibel.

## 0.4.0 — 2026.12.20

- Seite „Freier Rückblick“ nach dem Brief an dich selbst hinzugefügt: wird im selben Durchlauf samt optionaler fundierter Karte erzeugt (standardmäßig aktiv, unter Mehr → Erweitert abschaltbar, ohne Leerseite).
- Share-Karten und Offline-HTML aktualisiert: „KI und ich…“-Deckblatt mit festem Erstellungsdatum (bleibt beim Re-Export erhalten), Freier Rückblick ab Seite 2 (max. 4 Seiten) vor den regulären Karten und einmalige melete-skill-Fußzeile am Ende (mit GitHub-Link im HTML).
- Der freie Rückblick wird vollständig exportiert, wenn er hineinpasst. Bei mehr als vier Seiten haben vollständige, von der KI gewählte Absätze Vorrang. HTML enthält standardmäßig die Selbstbeobachtung. Ist sie ausgeschaltet, bleibt der freie Rückblick auf Basis öffentlicher Karten erhalten.
- Lizenzwechsel: Eigener Melete-Code wechselt von Apache-2.0 auf MITNC-1.0 (benutzerdefinierte Source-Available-Lizenz); frühere externe Beiträge und ältere Versionen behalten Apache-2.0, Lens bleibt CC BY 4.0.

## 0.3.8 — 2026.12.20

- Lange Teilen-Bilder wiederholen den Ereignistitel bei Doppel-Titel-Karten nicht mehr, innere Seitenzahlen überlappen nicht mehr das Sonnen-/Mond-Symbol und sehr hohe Exporte werden sicher aufgeteilt. Das ausführliche Offline-HTML erhält Absatzumbrüche und zeigt Bereichstitel in allen 9 Sprachen an. Bei englischer Oberfläche erscheinen die Versionshinweise in den Einstellungen nur auf Englisch.

## 0.3.7 — 2026.12.20 · 明辨 Plus

- Auf der Startseite bleiben Start und Mehr gleich breit untereinander. Beim Aufklappen bleibt die Starttaste an Ort und Stelle. Datums- und Modellauswahl passen in schmale Seitenleisten. Offline-HTML-Berichte brechen lange Titel und Tabs auf kleinen Bildschirmen um. Die Navigation verdeckt nach einem Sprung keine Abschnittstitel mehr.

## 0.3.6 — 2026.12.16 · 明辨 Plus

Bei der Überstunde sah ich, dass RonnyHe die diesjährige KI-Nutzung zusammenfassen will. Ich geriet kurz in Panik und wusste: Ich muss meine Veröffentlichung beschleunigen. Ich kann nicht weiter daran feilen.

- „明辨 Plus“ ergänzt Doppeltitel, Fortschrittsanzeige, Einstellungsbereich, Methodenkarten, Prüfung und Veröffentlichungsregel. Die vollständigen chinesischen und englischen Hinweise stehen im CHANGELOG.

## 0.3.5 — 2026.12.16

- Neue Nachlese-Karten speichern den ursprünglichen Ereignistitel (`eventTitle`) und einen urteilbasierten Typentitel (`title`) getrennt; der Text wird mit dem Ereignistitel als erstem Absatz zusammengesetzt. Bestehende Nachlesen bleiben unverändert.

- Außerdem verbessern wir den Fortschritt, den Einstellungsbereich, die Quellenschwelle, die Modellzuordnung sowie Hervorhebung und Beispiele der Methodenkarten.

## 0.3.4 — 2026.12.15

- Der Button „Originaldialog und Kontext anzeigen“ bei Kartenbelegen öffnet nun die passende Stelle; fehlende Stile für Zitatlinks und den Blätterer wurden in den öffentlichen Builds ergänzt.

## 0.3.3 — 2026.12.15

- Die Review-Karten beginnen jetzt mit einem klaren Urteil statt mit einer Ereigniszusammenfassung; der konkrete Vorfall wird der erste Satz des Textes. Eine Karte öffnet sich an Ort und Stelle und zeigt Grund, Belege und Details. Seiten-Schublade, Quellenzahl, „Prüfen“ und die sichelförmige Seitenzier sind entfernt.
- Die Startseite lässt die Überschrift „Stimmen“ weg, sodass die Karten oben beginnen; „Werkzeuge und Umgebung“ steht jetzt direkt vor dem Umfang.
- Die Bezeichnungen und Richtungskriterien sind in klarer Sprache geschrieben („Was das Urteil stützt“ / „Andere Erklärung“). Die Vorgaben verlangen eine unparteiische Haltung, aber ein klares Urteil, wenn die Belege reichen; KI wird mit dem üblichen Wort der Ausgabesprache benannt, nicht mit „es“.
- Die Warteseite unterscheidet jetzt zwischen Erfassen, Lesen und Vorbereiten der lokalen Zusammenfassung und aktualisiert den Lesestand alle 0,4 Sekunden. Während der Generierung zeigen die vier Bereiche und der Gesamtüberblick jeweils an, ob sie warten, gerade geschrieben werden oder fertig sind.
- Im Stimmen-Bereich der Startseite sind KI- und Freundeskarten jetzt etwa gleich stark vertreten. Untertitel und Hinzufügen-Formular sind entfernt; auf breiten Bildschirmen füllen die Karten die verfügbare Höhe.
- Zeit- und Modellkapseln sind jetzt gleich breit, die Kompasse der acht Zivilisationen sind feiner gestaltet, und in DSH lässt sich das Fenster wieder über den oberen Titelbereich ziehen.
- Zeigt beim Lesen lokaler Aufzeichnungen den aktuellen Lesefortschritt. Die Zählung läuft lokal und verursacht keine zusätzlichen Modellaufrufe.
- Das Modellmenü listet nun Modelle aller registrierten DSH-Anbieter (einschließlich deines DeepSeek-Kontos und in der App eingerichteter Anbieter) auf und behebt einen Async-Fehler beim Starten eines Rückblicks mit einem nicht standardmäßigen Modell.

## 0.3.2 — 2026.12.12

- Nach dem Abbruch einer Nachlese zeigt das Panel zuverlässig den Fortschritt der nächsten Nachlese an.
- Eine laufende Nachlese lässt sich jetzt jederzeit unterbrechen, ohne ein Teilergebnis zu speichern, und direkt neu starten. Bei Fehlern erscheinen unter dem Hinweis sichere Diagnoseangaben (Phase, HTTP-Status oder Fehlercode).
- Auf der Startseite drehen sich die Figuren um und fliehen weiter, wenn der Mauszeiger ihnen folgt. Danach kehren sie langsam zurück.
- Danke an @Clever530 für die erste Implementierung und die Tests zum Abbruch und zur Fehlerdiagnose.

## 0.3.1 — 2026.12.10

- Belege werden vor dem Speichern mit dem Originaltext abgeglichen. Fehlt das Änderungsprotokoll in der gewählten Sprache, erscheint die englische Fassung.
- Behebt einen Absturz des DSH-Hosts (`NO_ADAPTER`) beim Laden des Panels durch abgesicherten asynchronen Aufruf von `llm.listModels(provider)` nur mit gültigem Anbieter; verbessert das direkte Öffnen von Ordnern.
- Vollständige Unterstützung für Koreanisch (`한국어`) in Oberfläche, Seitenleiste (`복기`), Prompts, 16-Methoden-Katalog, Offline-HTML-Export und allen 62 Stimmen-Einträgen.
- 9-sprachiges integriertes Änderungsprotokoll (`CHANGELOG.md` + `changelog/<lang>.md`) mit automatischer Sprachwahl und englischem Fallback.
- Glättet die Sonnen- und Mondbahn zu einem durchgehenden Himmelsbogen mit sanfter Transparenz am Horizont ohne Sprünge um 12:00/0:00 oder harte Schnitte um 6:00/18:00.
- Beschleunigt die Erstellung durch speicherinterne Kurzreferenzen (`[E01]` + Ankerprüfung, abwärtskompatibel), gemeinsamen Präfix der drei öffentlichen Bereiche für Prefix Cache (Selbstbeobachtung bleibt strikt isoliert) und lokalen inkrementellen Sitzungs-Cache.

## 0.3.0 — 2026.12.09 Kairos Pro

- Verschlankt die Startseite mit Zeitkapsel, Modellkapsel und dem Übergang „Raumzeit betreten“ mit acht Zivilisations-Zifferblättern.
- Vereint Teilen und detaillierten interaktiven HTML-Export in einem Panel und behebt das Öffnen von Ordnern unter Windows, macOS und Linux.

## 0.2.0

- Jahres- oder benutzerdefinierter Rückblick in vier Bereichen, lokaler PNG/HTML-Export, Methodenbibliothek und Update-Prüfung.
