# Katalog

Alle Namen, die eine Szene aus `project/kamera/` aufrufen kann. Erzeugt von
`scripts/build-katalog.py`: geändert werden die Bauskripte, nicht diese Datei.

Eine Szene zeichnet nichts neu. Fehlt ein Teil, ist das eine Lückenmeldung an das CI
und kein Anlass für eine eigene Zeichnung. Regeln zum Film stehen in VIDEO.md, die
ausführlichen Regeln zu einem Teil in der Datei, die sein Abschnitt nennt.

## Aufruf

```json
{"ort": "buero", "stimmung": "abend", "ohne": ["pflanze"],
 "dinge": [{"id": "bildschirm", "zustand": "an", "spur": [{"zustand": "erledigt", "ab": 90}]}],
 "figuren": [{"id": "a", "ort": [5.2, 3.1], "theta": 0, "aussehen": ["afro", "runde-brille", "rollkragen"]}],
 "kamera": [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]}
```

Dinge eines Orts tragen ihre Kennung aus dem Ort und bekommen nur `zustand` und `spur`.
Jedes weitere Ding nennt `ding` und `ort`. Ohne `ort` der Szene gilt die leere Bühne (`buehne`).
Vollständige Proben: `project/kamera/ort-buero.json`, `project/kamera/aussehen.json`.

## Motive (`project/motive/`)

Vorlagen-Szenen für wiederkehrende Situationen: geprüft, ohne Grün und ohne Einblendungen.
Kopieren und anpassen (Aussehen der Personen, Zustände, Spur, Stimme, Einblendungen).
Übersicht: `project/assets/motive/motive-uebersicht.svg`.

- `am-schalter` Am Schalter: Ort `amt`, 2 Figuren. Im Amt: Wer berät, steht hinter dem Tresen, wer ein Anliegen hat, davor.
- `ankunft` Ankunft am Haus: Ort `vorplatz`, 2 Figuren. Eine Person kommt über den Vorplatz zum Eingang, eine zweite erwartet sie vor der Tür.
- `arbeitsplatz` Am Arbeitsplatz: Ort `buero`, 1 Figur. Eine Person steht im Büro neben ihrem Tisch, der Bildschirm ist an.
- `bach` Messen am Bach: Ort `bach`, 1 Figur. Eine Person steht draußen an der Messstelle am Bach.
- `beratung-zu-zweit` Beratung zu zweit: Ort `beratung`, 2 Figuren. Zwei Personen stehen sich im Beratungsraum am Tisch gegenüber: wer berät links, wer Rat sucht rechts.
- `keller` Suche im Keller: Ort `keller`, 1 Figur. Eine Person steht im Keller vor Regalen und Kartons.
- `kurs` Kurs mit Tafel: Ort `kursraum`, 2 Figuren. Eine Person erklärt im Kursraum an der Tafel, eine zweite hört vorn rechts zu.
- `quartier` Überblick über das Quartier: Ort `quartier`, 1 Figur. Eine Person steht auf dem Platz mitten im Quartier, größer als die meisten Häuser, wie an einem Modell.
- `sitzung` Sitzung zu dritt: Ort `sitzungsraum`, 3 Figuren. Drei Personen im Sitzungsraum: eine vorn bei der Tafel, zwei am Tisch.
- `strasse` Begegnung auf der Straße: Ort `strasse`, 2 Figuren. Zwei Personen begegnen sich draußen vor den Häusern.
- `tal` Blick ins Tal: Ort `tal`, 1 Figur. Eine Person steht draußen im Tal bei den Feldern.
- `teekueche` Gespräch in der Teeküche: Ort `teekueche`, 2 Figuren. Zwei Personen stehen in der Teeküche und reden nebenbei.
- `vereinstreffen` Treffen im Verein: Ort `vereinsraum`, 2 Figuren. Zwei Personen begrüßen sich im Stuhlkreis des Vereinsraums, die Runde ist noch leer.
- `vor-dem-rathaus` Vor dem Rathaus: Ort `rathausplatz`, 2 Figuren. Zwei Personen sprechen auf dem Platz vor den Stufen des Rathauses.

## Orte (`ort`, ORTE.md)

- `buero` Büro (Raum): `regal`, `pinnwand`, `tisch`, `bildschirm`, `akten`, `stuhl`, `pflanze`
- `sitzungsraum` Sitzungsraum (Raum): `tafel`, `tisch1`, `tisch2`, `tisch3`, `stuhl1`, `stuhl2`, `stuhl3`, `stuhl4`, `stuhl5`, `stuhl6`, `stuhl7`, `stuhl8`, `laptop`, `akten`, `pflanze`
- `bach` Bach mit Messstelle (draußen): `baum1`, `baum2`, `zaun`, `pegel`, `station`
- `beratung` Beratungsraum (Raum): `regal`, `tisch`, `laptop`, `akten`, `stuhl`, `gegenueber`, `pflanze`
- `kursraum` Kursraum (Raum): `tafel`, `regal`, `stuhl1`, `stuhl2`, `stuhl3`, `stuhl4`, `stuhl5`, `stuhl6`, `stuhl7`, `stuhl8`, `pflanze`
- `teekueche` Teeküche (Raum): `theke`, `kuehlschrank`, `tisch`, `stuhl`, `gegenueber`, `stirnseite`, `pflanze`
- `keller` Keller (Raum): `regal1`, `regal2`, `karton1`, `karton2`, `karton3`, `akten`, `werkzeugkiste`, `schrank`
- `strasse` Straße mit drei Häusern (draußen): `haus1`, `haus2`, `haus3`, `postfach`, `laterne1`, `bank`, `laterne2`, `baum1`, `baum2`
- `tal` Tal mit Feldern am Bach (draußen): `hof`, `baum1`, `baum2`, `traktor`, `zaun`
- `vereinsraum` Vereinsraum (Raum): `theke`, `tasse`, `garderobe`, `stapel1`, `stapel2`, `stuhl1`, `stuhl2`, `stuhl3`, `stuhl4`, `stuhl5`, `stuhl6`, `stuhl7`, `stuhl8`
- `vorplatz` Haus mit Vorplatz (draußen): `haus`, `fahrrad`, `baum`, `bank`, `laterne`
- `quartier` Quartier als Übersicht (draußen): `hochhaus`, `block1`, `block2`, `haus10`, `haus11`, `haus1`, `haus2`, `haus3`, `haus4`, `haus5`, `haus6`, `haus7`, `block4`, `haus8`, `haus9`, `baum1`, `baum2`, `baum3`, `baum4`, `baum5`, `baum6`, `baum7`, `baum8`, `baum9`, `baum10`, `baum11`, `baum12`
- `amt` Amt mit Schalter (Raum): `regal`, `schrank`, `anzeige`, `stuhl1`, `stuhl2`, `platz1`, `platz2`, `wartestuhl1`, `wartestuhl2`, `wartestuhl3`, `absperrung`, `pflanze`
- `rathausplatz` Rathaus mit Platz (draußen): `rathaus`, `fahne`, `baum`, `bank`, `laterne`

Stimmungen (`stimmung`): `tag`, `abend`, `regen`, `nacht`, `schnee`, `nebel`, `dunkel`. Nicht jede gilt für jeden Ort (ORTE.md).

## Dinge (`ding`, DINGE.md)

Jedes Ding blickt nach rechts vorn oder mit `"blick": "links"` gespiegelt. Hinter dem Namen
stehen die Zustände (`zustand`) und, wo es sie gibt, die leisen Läufe (`leben`).

- `tisch` Tisch
- `stuhl` Stuhl
- `stuhl-hinten` Stuhl von hinten
- `laptop` Laptop
- `bildschirm` Bildschirm: `aus`, `an`, `erledigt`, `fast`, `geladen`, `update` (grün: haken); Leben `zeile`, `cursor`
- `akten` Aktenstapel: `eine-lage`, `zwei-lagen`, `drei-lagen`
- `regal` Regal mit Ordnern
- `schrank` Schrank
- `server` Server; Leben `lampen`
- `haus` Haus
- `baum` Baum
- `pflanze` Pflanze
- `tafel` Tafel: `leer`, `eine-zeile`, `zwei-zeilen`, `beschrieben`, `markiert` (grün: marker)
- `mappe` Berichtsmappe
- `klemmbrett` Klemmbrett
- `koffer` Messkoffer
- `pinnwand` Pinnwand
- `kuehlschrank` Kühlschrank
- `karton` Umzugskarton
- `ordner` Ordner
- `tasche` Aktentasche
- `werkzeugkiste` Werkzeugkiste
- `fernglas` Fernglas
- `pult` Rednerpult
- `telefon` Telefon
- `kalender` Kalender
- `waage` Waage
- `karteikasten` Karteikasten: `leer`, `gefuellt`, `gezogen`
- `feldbuch` Feldbuch: `leer`, `eine-zeile`, `zwei-zeilen`, `beschrieben`
- `traktor` Traktor
- `wetterstation` Wetterstation
- `zaun` Zaun
- `postfach` Postfach: `leer`, `post` (grün: brief)
- `nest` Nest: `leer`, `ein-ei`, `zwei-eier`, `drei-eier`
- `pegel` Pegellatte
- `theke` Küchenzeile
- `laterne` Laterne
- `bank` Bank
- `uhr` Wanduhr: `neun`, `zehn`, `zwoelf`; Leben `sekunde`
- `drucker` Drucker: `bereit`, `gedruckt` (grün: blatt)
- `projektor` Beamer
- `leinwand` Leinwand: `leer`, `eine-zeile`, `zwei-zeilen`, `beschrieben`
- `messgeraet` Messgerät
- `papierkorb` Papierkorb
- `tasse` Tasse
- `glas` Einmachglas: `ohne-etikett`, `mit-etikett` (grün: etikett)
- `namensschild` Namensschild
- `mikrofon` Mikrofon
- `buch` Buch
- `werkbank` Werkbank
- `fahrrad` Fahrrad
- `bus` Kleinbus
- `klappe` Filmklappe: `zu`, `auf`
- `vorhang` Vorhang: `zu`, `klemmt`, `auf`
- `kloetze` Bauklötze: `leer`, `einer`, `zwei`, `drei`, `vier` (grün: kloetze)
- `waschmaschine` Waschmaschine; Leben `trommel`
- `fahne` Fahne
- `haus-gross` Haus mit Eingang
- `rathaus` Rathaus
- `wohnhaus` Wohnhaus, klein
- `wohnblock` Wohnblock, klein
- `hochhaus` Hochhaus, klein
- `baum-klein` Stadtbaum, klein
- `baum-gross` Großer Baum
- `tresen` Schalterplatz
- `aufrufanzeige` Aufrufanzeige
- `absperrung` Absperrung
- `stuhlstapel` Stuhlstapel
- `garderobe` Garderobe
- `blatt` Blatt: `leer`, `ausgefuellt`, `unterschrieben` (grün: unterschrift)
- `aushang` Aushang: `leer`, `zwei-zeilen`, `liste`, `markiert`, `abgehakt` (grün: marker)
- `wandkarte` Wandkarte: `leer`, `orte`, `verbunden`, `markiert` (grün: marker)
- `truhe` Truhe: `zu`, `offen`, `gehoben` (grün: inhalt)
- `tresor` Tresor: `zu`, `offen`, `gefuellt` (grün: inhalt)
- `tuerschild` Türschild: `leer`, `beschriftet`
- `ortsschild` Ortsschild: `leer`, `beschriftet`, `markiert` (grün: marker)
- `wegweiser` Wegweiser: `leer`, `ein-arm`, `zwei-arme`, `drei-arme`, `markiert` (grün: marker)
- `kartenstapel` Kartenstapel: `stapel`, `eine-karte`, `zwei-karten`, `ausgelegt`, `markiert` (grün: marker)

## Figur (`figuren`, FIGUR.md)

Richtungen (`theta`): 0, 45, 90, 135, 180, 225, 270, 315. Mimik: `ruhig`, `laecheln`, `brauen`, `staunen`, `zu`, `froh`.

Aussehen (`aussehen`, höchstens ein Teil je Gruppe; ohne das Feld steht die neutrale Figur):

- Statur: `schmal`, `kraeftig`, `runder-bauch`, `breite-schultern`, `breite-hueften`, `schwanger`, `ruecken-gebeugt`, `kind`, `gross`
- Haut: `sommersprossen`, `muttermal`, `wangen`, `falten`, `narbe`, `pflaster`, `hautflecken`
- Augenpartie: `wimpern`, `buschige-brauen`, `eine-braue`
- Zähne: `zahnluecke`
- Frisur: `haarbueschel`, `eine-locke`, `kurz`, `seitenscheitel`, `stoppelschnitt`, `halbglatze`, `ueberkaemmt`, `locken-kurz`, `afro`, `bob-mit-pony`, `lang-mittelscheitel`, `lang-gewellt`, `pferdeschwanz`, `dutt`, `zwei-knoten`, `zwei-flechtzoepfe`, `ein-zopf-vorn`, `irokese`, `igel`, `tolle`, `locs`, `cornrows`, `pilzkopf`, `undercut`, `zerzaust`, `grau-gewellt`, `halb-offen`, `vokuhila`, `lockenmaehne`, `glatze-mit-glanz`
- Bart: `vollbart`, `langer-bart`, `kinnbart`, `ziegenbart`, `schnauzer`, `zwirbelbart`, `walrossbart`, `henriquatre`, `dreitagebart`, `koteletten`, `geflochtener-bart`
- Brille: `runde-brille`, `eckige-brille`, `grosse-brille`, `halbrandbrille`, `schmetterlingsbrille`, `sonnenbrille`, `lesebrille`, `monokel`
- Kopfbedeckung: `bommelmuetze`, `beanie`, `schirmmuetze`, `schiebermuetze`, `fedora`, `strohhut`, `zylinder`, `melone`, `baskenmuetze`, `bauhelm`, `fahrradhelm`, `kopftuch`, `kopftuch-gemustert`, `turban`, `kippa`, `stirnband`, `haarreif-mit-schleife`, `kochmuetze`, `kopfhoerer`
- Arm: `taetowierung`
- Prothese: `armprothese`, `beinprothese`
- Kleidung: `t-shirt-hose`, `streifenpullover`, `hemd`, `hemd-krawatte`, `fliege-hosentraeger`, `blazer`, `karohemd-offen`, `kapuzenpullover`, `rollkragen`, `latzhose`, `strickjacke`, `weste`, `rock`, `kleid`, `langes-kleid`, `kittel`, `warnweste`, `regenmantel`, `schuerze`, `sporttrikot`, `shorts-sandalen`, `poncho`
- Schuhe: `turnschuhe`, `halbschuhe-socken`, `stiefel`, `gummistiefel`, `schnuerschuhe-hoch`
- Gürtel: `guertel`, `werkzeugguertel`
- Handschuhe: `faeustlinge`, `handschuhe-lang`
- Schal: `schal`

Ausdruck:

- Positiv: `freude`, `begeisterung`, `zufriedenheit`, `stolz`, `neugier`, `ueberraschung`, `erleichterung`, `zuversicht`
- Nachdenklich und neutral: `nachdenklichkeit`, `konzentration`, `aufmerksamkeit`, `skepsis`, `unsicherheit`, `verwunderung`, `gleichgueltigkeit`
- Kritisch und negativ: `frustration`, `enttaeuschung`, `verwirrung`, `besorgnis`, `aerger`, `ungeduld`, `ueberforderung`
- Kommunikativ: `erklaeren`, `zuhoeren`, `zustimmen`, `widersprechen`, `fragen`, `warnen`, `empfehlen`, `kommentieren`

Gesten:

- Zeigen: `zeigen-rechts`, `zeigen-links`, `zeigen-oben`, `zeigen-unten`, `zeigen-ding`
- Grüßen: `begruessen`, `winken`, `verabschieden`, `daumen-hoch`
- Hände und Arme: `schulterzucken`, `arme-verschraenkt`, `erklaeren`, `offen-praesentieren`, `hand-am-kinn`, `aufmerksam-machen`, `praesentieren`
- Stehen, Gehen, Sitzen: `stehen`, `gehen`, `sitzen`
- Reaktionen: `huepfen`, `zurueckweichen`, `vorbeugen`, `kopf-einziehen`

Bewegungen (`project/bewegung/`): `anhalten`, `aufstehen`, `auftritt`, `drehen`, `drehen-halb`, `drehen-halb-links`, `drehen-links`, `freude`, `gehen`, `hinsetzen`, `losgehen`, `ruhe`, `staunen`, `ungeduld`, `wenden`, `zeigen`, `zeigen-ende`.

## Tiere (`tiere`, TIERE.md)

Nur auf Wunsch oder als Vorschlag, nie von selbst. Ein Tier zählt zu den drei Figuren im Bild.

- `taube` Taube (kann von oben kommen), `spatz` Spatz (kann von oben kommen), `ente` Ente, `hund` Hund, `katze` Katze, `igel` Igel, `fisch` Fisch, `biene` Biene (kann von oben kommen), `kiebitz` Kiebitz (kann von oben kommen), `kiebitz-bruetend` Kiebitz brütend

## Fabelwesen (`wesen`, WESEN.md)

Nur auf Wunsch oder als Vorschlag, und nur, wenn die Szene von der Eigenschaft handelt.
Höchstens ein Wesen je Bild, ein bis zwei je Film.

- `echse` Echse: Leichtsinn
- `yeti` Yeti im Raum: das Unausgesprochene
- `gorilla` Gorilla: Imponiergehabe
- `ideenvogel` Geistesblitz-Vogel: Idee, Einfall (kann von oben kommen)
- `schnecke` Aktenschnecke: Langsamkeit
- `eule` Besserwisser-Eule: Besserwisserei (kann von oben kommen)
- `datenhamster` Datenhamster: Daten horten
- `goldfisch` Goldfisch: Vergesslichkeit
- `krake` Krake: Verzetteln
- `papagei` Papagei: Nachplappern (kann von oben kommen)
- `strauss` Strauß: Verdrängen
- `faultier` Faultier: Aufschieben (kann von oben kommen)
- `schatzdrache` Schatzdrache: Wissen horten
- `hydra` Hydra: nachwachsende Probleme
- `chamaeleon` Chamäleon: Anpassung
- `lemminge` Lemminge: Mitlaufen
- `biber` Biber: Fleiß
- `pfau` Pfau: Selbstdarstellung
- `angsthase` Angsthase: Angst
- `kugelfisch` Kugelfisch: Wichtigtuerei
- `bedenkentraeger` Bedenkenträger: Bedenken
- `erdmaennchen` Erdmännchen: Neugier
- `sturer-bock` Sturer Bock: Sturheit
- `gluehwuermchen` Glühwürmchen: Lichtblick (kann von oben kommen)

Mit `fassung` stehen diese Wesen und Tiere auf ihrem Gerüst und können sich drehen und gehen:
`angsthase`, `bedenkentraeger`, `biber`, `chamaeleon`, `datenhamster`, `erdmaennchen`, `eule`, `faultier`, `goldfisch`, `gorilla`, `hydra`, `ideenvogel`, `krake`, `kugelfisch`, `lemminge`, `papagei`, `pfau`, `schatzdrache`, `schnecke`, `strauss`, `sturer-bock`, `tier:biene`, `tier:fisch`, `tier:hund`, `tier:igel`, `tier:katze`, `tier:kiebitz`, `tier:kiebitz-bruetend`, `tier:spatz`, `tier:taube`, `yeti`.

## Einblendungen (`einblendungen`, VIDEO.md Abschnitte 5 und 6)

Arten (`art`): `bezeichnung`, `karte`, `zeile`, `schritt`, `linie`, `tabelle`, `balken`, `stapelbalken`, `liniendiagramm`, `zeichen`.

Zeichen (`zeichen`): `icon-a11y-contrast`, `icon-a11y-keyboard`, `icon-a11y-voice`, `icon-ai-drift`, `icon-ai-grid`, `icon-ai-model`, `icon-ai-neuron`, `icon-ai-prompt`, `icon-arrow`, `icon-bell`, `icon-book`, `icon-calendar`, `icon-callback`, `icon-chart`, `icon-chat`, `icon-check`, `icon-clock`, `icon-close`, `icon-code`, `icon-cucumber`, `icon-cursor`, `icon-data-cluster`, `icon-data-layers`, `icon-data-noise`, `icon-data-pipe`, `icon-data-stream`, `icon-debt-pile`, `icon-external`, `icon-filter`, `icon-folder`, `icon-form`, `icon-gear`, `icon-grid`, `icon-legacy-crack`, `icon-lightbulb`, `icon-lock`, `icon-mail`, `icon-maze`, `icon-mobile`, `icon-monitor`, `icon-ops-backup`, `icon-ops-incident`, `icon-ops-pulse`, `icon-ops-rollback`, `icon-ops-scale`, `icon-pen`, `icon-phone`, `icon-pixel-alien`, `icon-pixel-bug`, `icon-pixel-cat`, `icon-pixel-coffee`, `icon-pixel-crown`, `icon-pixel-dino`, `icon-pixel-disk`, `icon-pixel-ghost`, `icon-pixel-heart`, `icon-pixel-mushroom`, `icon-pixel-robot`, `icon-pixel-skull`, `icon-pixel-star`, `icon-plus`, `icon-proto-clickpath`, `icon-proto-fidelity`, `icon-proto-loop`, `icon-proto-throwaway`, `icon-refactor`, `icon-rocket`, `icon-search`, `icon-sec-encrypt`, `icon-sec-key`, `icon-sec-surface`, `icon-server`, `icon-spark`, `icon-target`, `icon-team-fork`, `icon-team-handover`, `icon-team-review`, `icon-terminal`, `icon-test-net`, `icon-trash`, `icon-user`, `icon-warning`, `icon-web-deploy`, `icon-web-focus`, `icon-web-layout`, `icon-web-responsive`, `icon-web-speed`, `icon-ws-agenda`, `icon-ws-diverge`, `icon-ws-sticky`, `icon-ws-timebox`, `icon-ws-vote`.

Dazu 462 Zeichen `nz-…` in `project/assets/icons/` (ICONS.md).

## Kamera und Übergänge (VIDEO.md Abschnitt 6)

Bildgrößen (`stufe`): `totale`, `halbtotale`, `halbnah`, `detail`.

Übergänge (höchstens drei je Film, einer je Teil, jeder nur für seinen Zweck):

- `zoom-durch`: Zweck `hinein-in-ein-ding`
- `uebersicht`: Zweck `orte-in-beziehung`
- `blende-eckig`: Zweck `ergebnis-abschliessen`
- `blende-rund`: Zweck `ergebnis-auf-figur-oder-wesen`
- `vorhang`: Zweck `zeitsprung`
- `wischen`: Zweck `vergleich`
- `schieben`: Zweck `station-zu-station`
