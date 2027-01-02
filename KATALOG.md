# Katalog

Alle Namen, die eine Szene aus `project/kamera/` aufrufen kann. Erzeugt von
`scripts/build-katalog.py`: geändert werden die Bauskripte, nicht diese Datei.

Eine Szene zeichnet nichts neu. Fehlt ein Teil, ist das eine Lückenmeldung an das CI
und kein Anlass für eine eigene Zeichnung. Regeln zum Film stehen in VIDEO.md, die
ausführlichen Regeln zu einem Teil in der Datei, die sein Abschnitt nennt.

## Szene schreiben

Eine Szene ist eine JSON-Datei. Das Beispiel ist die geprüfte Probe `project/kamera/haltung.json`
(ohne `id`, `name`, `version`, `status`, `beschreibung`, die jede Szene trägt):

```json
{"bilder": 330,
 "ort": "beratung",
 "figuren": [{"id": "a", "ort": [2.36, 2.6], "theta": 45, "spur": [{"bewegung": "hinsetzen", "auf": "stuhl", "wort": [0, 5]}, {"geste": "erklaeren", "wort": [1, 1]}, {"mimik": "froh", "wort": [1, 6]}]},
   {"id": "b", "sitzt": "gegenueber", "spur": [{"ausdruck": "zuhoeren", "wort": [2, 2]}, {"geste": "daumen-hoch", "wort": [2, 5]}]}],
 "kamera": [{"bild": 0, "stufe": "totale", "motive": ["buehne"]},
   {"wort": [0, 0], "stufe": "halbtotale", "motive": ["a", "b", "tisch"], "fahrt": 30}],
 "stimme": {"ab": 18, "saetze": [
   {"text": "Die Beraterin setzt sich an den Tisch.", "woerter": [6, 16, 9, 7, 6, 6, 14]},
   {"text": "Sie erklärt den Antrag Schritt für Schritt.", "woerter": [6, 14, 6, 14, 12, 7, 14]},
   {"text": "Ihr Gegenüber hört zu und hebt am Ende den Daumen.", "woerter": [6, 16, 9, 8, 7, 9, 6, 10, 6, 14]}]},
 "einblendungen": [{"id": "antrag", "art": "zeile", "text": "drei Schritte", "ort": [1300, 150], "wort": [1, 3]},
   {"id": "rolle", "art": "bezeichnung", "text": "Kundin", "an": "b", "wort": [1, 0]}]}
```

- `ort` lädt die Bühne mit ihren Dingen (Kennungen unter „Orte“). Ein Ding des Orts bekommt in `dinge`
  nur `{"id", "zustand", "spur": [{"zustand", "ab" | "wort"}]}`, `ohne` lässt es weg, ein weiteres Ding
  nennt `ding` und `ort: [r, l]` (auf einem Tisch `[r, l, z]`). Ohne `ort` der Szene: `buehne: {"platte": [a, b], "hoehe": 12}`.
- Zeit: `ab` ist ein Bild (30 je Sekunde), `wort: [satz, wort]` ein Stichwort der `stimme`; die Bewegung beginnt
  4 Bilder davor. `woerter` ist die Dauer jedes Worts in Bildern, aus der Vertonung.
- Figur: `ort: [r, l]` auf dem Boden, `theta` wie unten. Haltung von Anfang an: `ausdruck` oder `geste`, dazu
  auf Wunsch `mimik`. In der `spur` steht je Eintrag eines von `bewegung`, `ausdruck`, `geste`, `mimik`.
- Blase: `"sagt"` oder `"denkt"` an der Figur oder in der `spur`, allein oder neben `ausdruck` und `geste`: ein Zeichen `?` `!` `…` `✓` `✗`,
  `zeilen`, ein Name aus dem Zeichensatz (`icon-calendar`) oder höchstens drei Wörter (`Ab Montag!`); `""` nimmt sie weg (FIGUR.md)
  `{"geste": "stehen"}` führt zurück in die Grundhaltung, vor Gehen oder Zeigen nötig.
- Sitzen: `"sitzt": Stuhl` (ohne `ort` und `theta`) oder in der Spur `hinsetzen` mit `auf`; dann ist `ort` der Sitz
  und `theta` die Richtung des Stuhls. Stimmt es nicht, nennt die Meldung beide Werte.
- Kamera: Die erste Einstellung gilt ab Bild 0, jede weitere ist eine Fahrt (`fahrt`: 30 Bilder). `motive` sind
  `buehne` oder Kennungen; die Stufe muss sie fassen. `versatz: [x, y]` rückt sie in Bildpunkten neben eine Karte.
- Geteiltes Bild: `"geteilt": {"mit": "andere-szene.json", "wort": [satz, wort]}` stellt eine zweite Szene, die steht,
  in die rechte Hälfte (`seite: "links"` in die linke); die Motive beider rücken von selbst in ihre Hälfte.
- Metapher oder Spezialeffekt, so oft im Film, wie es passt: `"effekt": {"art": …, "wort": [satz, wort]}`, Regel in
  `EFFEKTE.md`, Namen mit ihrem Zweck in `KATALOG-EFFEKTE.md`. Zuerst dort suchen, dann einen Ort nehmen.
- Wer etwas nimmt, reicht, beschriftet, stempelt oder aufhängt, steht in einer Handlung: `HANDLUNG.md`, Dinge dafür in `KATALOG-REQUISITEN.md`.
- Menschen in neuen Szenen sind Collagefiguren aus Fotoschnipseln: in der Handlung `"collage": Name`, am Motiv das Feld `collage`; gezeichnet bleiben Figuren unter 200 Bildpunkten und in Räumen schräg von oben. Regel in `COLLAGE.md`, Namen in `KATALOG-COLLAGE.md`.
- Ein Schlüsselgegenstand oder Tier einer Handlung darf aus einem Foto sein: `"art": "collage:telefon"`, Regel in `COLLAGE.md`, Namen in `KATALOG-COLLAGE.md`.
- Leben: `regung: "hoert"` oder `"spricht"` an der Figur lässt sie nicken; blinzeln tut jede von selbst. `groesse`
  (0,5 bis 1) macht ein Tier neben Menschen kleiner. Länger als 4 s steht kein Bild ohne Änderung.
- Einblendung: immer mit `id`, `art` und `ort: [x, y]` in Bildpunkten (frei sind 96–1824 × 96–840). `an` statt `ort`
  gibt es nur für `bezeichnung` und `zeichen` an Ding, Wesen oder Tier; an einer Figur nur die `bezeichnung`
  (Name oder Rolle), wenn die Figur danach an ihrem Platz bleibt. `geht: [satz, wort]` schließt sie wieder,
  dann ist ihr Platz frei; eine Karte steht so lange, wie ihr Gedanke dauert.
  Felder je Art: Kopf von `scripts/build-kamera.py`, Abschnitt `einblendungen`.
- Eine Bewegung zur selben Zeit: Fahrt, Spur einer Figur, Zustand eines Dings und Einblendung folgen einander.
  Ein Wechsel der Haltung dauert 15 Bilder. Unbekannte Felder an der Figur sind ein Fehler.
- Grün: höchstens eine Stelle je Bild, nie die Figur (Häkchen einer Geste, Zustand eines Dings oder Marker `*wort*`).
- Prüfen: In einer Serie rechnet `animationssystem/werkzeuge/szene.py <szene.json> <ziel>.szene.json` (REZEPT.md,
  Schritt 4) die Szene mit diesen Regeln und nennt Fehler und Hinweise mit Bildnummer.

## Motive (`project/motive/`)

Vorlagen-Szenen für wiederkehrende Situationen: geprüft, ohne Grün und ohne Einblendungen.
Kopieren und anpassen (Aussehen der Personen, Zustände, Spur, Stimme, Einblendungen).
Übersicht: `project/assets/motive/motive-uebersicht.svg`.

- `am-bahnsteig` Am Bahnsteig: Ort `bahnsteig`, 2 Figuren. Zwei Personen warten am Gleis, der Zug steht mit offenen Türen da.
- `am-berg` Am Berg: Ort `berg`, 1 Figur. Eine Person steht vor dem Wegweiser, hinter ihr hohe Gipfel.
- `am-container` Am Wertstoffhof: Ort `wertstoffhof`, 1 Figur. Eine Person steht vor den Behältern, ein Deckel ist offen.
- `am-empfang` Am Empfang: Ort `empfang`, 2 Figuren. Am Empfang: Wer empfängt, sitzt hinter dem Tresen und hört zu, wer ankommt, steht davor und fragt.
- `am-gartentor` Am Gartentor: Ort `garten`, 2 Figuren. Das Gartentor steht offen, eine Person kommt, die andere steht im Garten und grüßt.
- `am-schalter` Am Schalter: Ort `amt`, 2 Figuren. Im Amt: Wer berät, sitzt hinter dem Tresen und hört zu, wer ein Anliegen hat, steht davor und fragt.
- `am-start` Am Start: Ort `sportplatz`, 3 Figuren. Drei Personen stehen an der Startlinie, jede auf ihrer Spur.
- `am-strand` Am Strand: Ort `strand`, 1 Figur. Eine Person steht am Wasser, neben ihr führt eine Spur zum Ufer.
- `am-ufer` Im Boot: Ort `ufer`, 2 Figuren. Eine Person sitzt im Ruderboot, die andere steht am Ufer.
- `am-zaun` Gespräch am Zaun: Ort `nachbarschaft`, 2 Figuren. Zwei Nachbarn reden über den Gartenzaun.
- `an-der-freitreppe` An der Freitreppe: Ort `freitreppe`, 1 Figur. Eine Person steht vor den fünf Stufen, auf der ersten liegen Akten.
- `an-der-gabelung` An der Weggabelung: Ort `gabelung`, 1 Figur. Eine Person steht dort, wo sich der Weg teilt, an jedem Ast ein Schild.
- `an-der-haltestelle` An der Haltestelle: Ort `haltestelle`, 2 Figuren. Zwei Personen warten vor dem Wartehaus, eine blickt zur Straße, die andere fragt.
- `an-der-kellertreppe` An der Kellertreppe: Ort `kellertreppe`, 1 Figur. Eine Person steht unten vor der Kellertreppe, oben ist die Tür.
- `an-der-kreuzung` An der Kreuzung: Ort `kreuzung`, 1 Figur. Eine Person steht auf der Kreuzung und überlegt vor dem Wegweiser.
- `an-der-schlucht` Vor der Lücke: Ort `schlucht`, 2 Figuren. Zwei Personen stehen an den Kanten einer Schlucht, in der Brücke dazwischen fehlt ein Stück.
- `an-der-stalltuer` An der Stalltür: Ort `stallhof`, 1 Figur. Eine Person steht vor der offenen Stalltür und wartet, wer herausschaut.
- `ankunft` Ankunft am Haus: Ort `vorplatz`, 2 Figuren. Eine Person kommt über den Vorplatz zum Eingang, eine zweite erwartet sie vor der Tür.
- `arbeitsplatz` Am Arbeitsplatz: Ort `buero`, 1 Figur. Eine Person sitzt im Büro an ihrem Tisch vor dem Bildschirm, der Bildschirm ist an.
- `auf-dem-dach` Auf dem Dach: Ort `dach`, 1 Figur. Eine Person steht neben der offenen Luke auf dem Dach und sieht zum First.
- `auf-dem-markt` Auf dem Markt: Ort `markt`, 2 Figuren. Eine Person kauft am Stand ein, die andere geht schon weiter.
- `auf-dem-schulhof` Auf dem Schulhof: Ort `schulhof`, 2 Figuren. Zwei Personen sprechen auf dem Hof vor der Schule.
- `auf-dem-spielplatz` Auf dem Spielplatz: Ort `spielplatz`, 1 Figur. Eine Person steht am Sandkasten, die Schaukel schwingt leer.
- `auf-der-baustelle` Auf der Baustelle: Ort `baustelle`, 2 Figuren. Das obere Geschoss hängt am Kran, zwei Personen sehen zu.
- `auf-der-festwiese` Auf der Festwiese: Ort `festwiese`, 3 Figuren. Drei Personen stehen an den Tischen unter der Lichterkette.
- `auf-der-klippe` Auf der Klippe: Ort `klippe`, 1 Figur. Eine Person steht oben an der Kante und sieht aufs Wasser.
- `auf-der-wiese` Auf der Wiese: Ort `wiese`, 2 Figuren. Zwei Personen stehen auf der Wiese neben dem Weg und sehen sich die Schilder an.
- `ausleihe` Ausleihe: Ort `buecherei`, 2 Figuren. Wer ausleiht, steht vor dem Tresen und fragt; wer dort arbeitet, sitzt dahinter und hört zu.
- `bach` Messen am Bach: Ort `bach`, 1 Figur. Eine Person steht draußen an der Messstelle am Bach.
- `beratung-zu-zweit` Beratung zu zweit: Ort `beratung`, 2 Figuren. Zwei Personen sitzen sich im Beratungsraum am Tisch gegenüber: wer berät links und erklärt, wer Rat sucht rechts und hört zu.
- `fuehrung` Führung: Ort `ausstellung`, 3 Figuren. Eine Person erklärt neben der Vitrine, zwei hören zu.
- `im-archiv` Im Archiv: Ort `archiv`, 1 Figur. Eine Person steht zwischen Regalen und Aktenstapeln.
- `im-depot` Im Depot: Ort `depot`, 2 Figuren. Zwei Personen stehen im Depot an einer Truhe.
- `im-flur` Drei Türen im Flur: Ort `flur`, 1 Figur. Eine Person steht im Flur vor drei Türen, die mittlere steht offen, der Aktenwagen wartet.
- `im-freibad` Im Freibad: Ort `freibad`, 1 Figur. Eine Person steht am Beckenrand, hinter dem Becken steht eine leere Tafel.
- `im-innenhof` Im Innenhof: Ort `innenhof`, 1 Figur. Eine Person sieht sich die Socken auf der Leine an, sie hängen nach Größe.
- `im-jugendtreff` Am Kicker: Ort `jugendtreff`, 3 Figuren. Zwei Personen stehen am Kicker, eine sitzt auf dem Sofa.
- `im-park` Im Park: Ort `park`, 2 Figuren. Zwei Personen begegnen sich auf dem Weg im Park.
- `im-treppenhaus` Vor den Briefkästen: Ort `treppenhaus`, 1 Figur. Eine Person steht im Treppenhaus vor den Briefkästen, aus einem schaut ein Brief.
- `in-der-hoehle` In der Höhle: Ort `hoehle`, 1 Figur. Eine Person steht in der Höhle vor einer Truhe.
- `in-der-kueche` In der Küche: Ort `kueche`, 2 Figuren. Eine Person sitzt am Küchentisch, die andere steht daneben und erzählt.
- `keller` Suche im Keller: Ort `keller`, 1 Figur. Eine Person steht im Keller vor Regalen und Kartons.
- `kurs` Kurs mit Tafel: Ort `kursraum`, 3 Figuren. Eine Person erklärt im Kursraum neben der Tafel, zwei sitzen in den Reihen, eine davon fragt.
- `quartier` Überblick über das Quartier: Ort `quartier`, 1 Figur. Eine Person steht auf dem Platz mitten im Quartier, größer als die meisten Häuser, wie an einem Modell.
- `reparatur` Reparatur zu zweit: Ort `werkstatt`, 2 Figuren. Zwei Personen sitzen am Tisch mit dem Gerät: eine erklärt, die andere hört zu.
- `sitzung` Sitzung zu dritt: Ort `sitzungsraum`, 3 Figuren. Drei Personen sitzen im Sitzungsraum am Tisch: eine erklärt, eine hört zu, eine an der Stirnseite zweifelt.
- `strasse` Begegnung auf der Straße: Ort `strasse`, 2 Figuren. Zwei Personen begegnen sich draußen vor den Häusern.
- `tal` Blick ins Tal: Ort `tal`, 1 Figur. Eine Person steht draußen im Tal auf dem Feld und zeigt zum Traktor.
- `teekueche` Gespräch in der Teeküche: Ort `teekueche`, 2 Figuren. Zwei Personen reden nebenbei in der Teeküche: eine sitzt am Tisch, die andere steht daneben und erzählt.
- `ueber-den-zaun` Von Garten zu Garten: Ort `gaerten`, 2 Figuren. Zwei Personen reden über den Zaun zwischen ihren Gärten.
- `unterwegs` Unterwegs: Ort `wanderweg`, 2 Figuren. Zwei Personen stehen auf dem Weg, eine zeigt, wohin es geht.
- `vereinstreffen` Treffen im Verein: Ort `vereinsraum`, 3 Figuren. Im Vereinsraum sitzen drei Personen im Stuhlkreis: eine erzählt, zwei hören zu.
- `vor-dem-haus` Vor dem Haus am Abend: Ort `hausfront`, 1 Figur. Es ist dunkel im Haus, nur der Keller ist hell; eine Person steht davor.
- `vor-dem-museum` Vor dem Museum: Ort `museum`, 3 Figuren. Drei Personen stehen in einer Reihe vor dem Kassenfenster.
- `vor-dem-rathaus` Vor dem Rathaus: Ort `rathausplatz`, 2 Figuren. Zwei Personen sprechen auf dem Platz vor den Stufen des Rathauses.
- `vor-dem-schaufenster` Vor dem Schaufenster: Ort `ladenzeile`, 2 Figuren. Zwei Personen stehen vor dem Schaufenster eines Ladens.
- `vor-der-sporthalle` Vor der Sporthalle: Ort `sporthalle`, 2 Figuren. Zwei Personen lesen den Aushang neben der Tür.
- `vortrag` Vortrag im Saal: Ort `saal`, 3 Figuren. Im Saal: Eine Person steht vorn am Pult und erklärt, zwei sitzen in den Reihen und hören zu.
- `zu-hause` Zu Hause: Ort `wohnzimmer`, 2 Figuren. Im Wohnzimmer sitzen zwei Personen: eine auf dem Sofa erzählt, die andere im Sitz unter dem Fenster hört zu.

## Orte (`ort`, ORTE.md)

- `buero` Büro (Raum): `regal`, `pinnwand`, `tisch`, `bildschirm`, `akten`, `stuhl`, `pflanze`
- `sitzungsraum` Sitzungsraum (Raum): `tafel`, `tisch1`, `tisch2`, `tisch3`, `stuhl1`, `stuhl2`, `stuhl3`, `stuhl4`, `stuhl5`, `stuhl6`, `stuhl7`, `stuhl8`, `laptop`, `akten`, `pflanze`
- `bach` Bach mit Messstelle (draußen): `baum1`, `baum2`, `zaun`, `pegel`, `station`
- `beratung` Beratungsraum (Raum): `regal`, `tisch`, `laptop`, `akten`, `stuhl`, `gegenueber`, `pflanze`
- `kursraum` Kursraum (Raum): `tafel`, `regal`, `stuhl1`, `stuhl2`, `stuhl3`, `stuhl4`, `stuhl5`, `stuhl6`, `stuhl7`, `stuhl8`, `pflanze`
- `teekueche` Teeküche (Raum): `theke`, `kuehlschrank`, `tisch`, `stuhl`, `gegenueber`, `stirnseite`, `pflanze`
- `keller` Keller (Raum): `regal1`, `regal2`, `karton1`, `karton2`, `karton3`, `akten`, `werkzeugkiste`, `schrank`
- `strasse` Straße mit drei Häusern (draußen): `haeuser`, `postfach`, `laterne1`, `bank`, `laterne2`, `baum1`, `baum2`
- `tal` Tal mit Feldern am Bach (draußen): `hof`, `baum1`, `baum2`, `traktor`, `zaun`
- `vereinsraum` Vereinsraum (Raum): `theke`, `tasse`, `garderobe`, `stapel1`, `stapel2`, `stuhl1`, `stuhl2`, `stuhl3`, `stuhl4`, `stuhl5`, `stuhl6`, `stuhl7`, `stuhl8`
- `vorplatz` Haus mit Vorplatz (draußen): `haus`, `fahrrad`, `baum`, `bank`, `laterne`
- `quartier` Quartier als Übersicht (draußen): `hochhaus`, `block1`, `block2`, `haus10`, `haus11`, `haus1`, `haus2`, `haus3`, `haus4`, `haus5`, `haus6`, `haus7`, `block4`, `haus8`, `haus9`, `baum1`, `baum2`, `baum3`, `baum4`, `baum5`, `baum6`, `baum7`, `baum8`, `baum9`, `baum10`, `baum11`, `baum12`
- `amt` Amt mit Schalter (Raum): `regal`, `schrank`, `anzeige`, `stuhl1`, `stuhl2`, `platz1`, `platz2`, `wartestuhl1`, `wartestuhl2`, `wartestuhl3`, `absperrung`, `pflanze`
- `rathausplatz` Rathaus mit Platz (draußen): `rathaus`, `fahne`, `baum`, `bank`, `laterne`
- `saal` Saal (Raum): `leinwand`, `pult`, `stuhl1`, `stuhl2`, `stuhl3`, `stuhl4`, `stuhl5`, `stuhl6`, `stuhl7`, `stuhl8`, `stuhl9`, `stuhl10`, `stuhl11`, `stuhl12`, `stapel`, `pflanze`
- `wohnzimmer` Wohnzimmer (Raum): `lampe`, `sofa1`, `sofa2`, `bild`, `couchtisch`, `sessel`, `regal`, `pflanze`
- `empfang` Empfang (Raum): `regal`, `aushang`, `garderobe`, `stuhl`, `tresen`, `wartestuhl1`, `wartestuhl2`, `pflanze`
- `ausstellung` Ausstellung (Raum): `bild1`, `bild2`, `bild3`, `bild4`, `bild5`, `vitrine1`, `vitrine2`, `sockel`, `absperrung`, `stellwand`, `pflanze`
- `buecherei` Bücherei (Raum): `regal1`, `regal2`, `regal3`, `regal4`, `stuhl`, `tresen`, `wagen`, `lesestuhl`, `tisch`, `gegenueber`, `buch`, `pflanze`
- `werkstatt` Werkstatt (Raum): `werkbank`, `werkzeugwand`, `kiste`, `karton`, `regal`, `fahrrad`, `hocker1`, `tisch`, `geraet`, `hocker2`
- `haltestelle` Haltestelle (draußen): `baum1`, `baum2`, `wartehaus`, `papierkorb`, `schild`, `laterne`, `bus`
- `schulhof` Schule mit Hof (draußen): `schule`, `platte`, `bank`, `fahrrad`, `baum`
- `flur` Flur mit Türen (Raum): `tuer1`, `schild1`, `tuer2`, `schild2`, `tuer3`, `schild3`, `aushang`, `wagen`, `pflanze`
- `treppenhaus` Treppenhaus (Raum): `treppe`, `wohnungstuer`, `briefkaesten`, `pflanze`
- `kueche` Private Küche (Raum): `kuehlschrank`, `herd`, `topf`, `theke`, `haengeschrank`, `tisch`, `tasse`, `stuhl`, `gegenueber`, `wandbild`, `pflanze`
- `wanderweg` Weg im Freien (draußen): `baum1`, `baum2`, `baum3`, `schild1`, `schild2`, `fels`
- `wiese` Weite Wiese (draußen): `baum`, `zaun1`, `zaun2`, `schild1`, `schild2`, `schild3`
- `ufer` Ufer mit Bootssteg (draußen): `baum1`, `baum2`, `bank`, `schild`, `boot`
- `strand` Strand (draußen): `liegestuhl`, `spuren`, `fels`, `boot`, `schild`
- `garten` Garten mit Zaun und Tor (draußen): `haus`, `zaun1`, `zaun2`, `tor`, `zaun3`, `briefkasten`, `baum`
- `nachbarschaft` Drei Häuser mit Zaun (draußen): `hauszeile`, `zaun1`, `zaun2`, `zaun3`, `briefkasten1`, `briefkasten2`, `briefkasten3`
- `kreuzung` Kreuzung mit Wegweiser (draußen): `wegweiser`, `baum1`, `baum2`, `fels`, `baum3`
- `gabelung` Weggabelung (draußen): `baum`, `schild1`, `schild2`, `baum2`, `fels`
- `markt` Markt (draußen): `stand1`, `stand2`, `stand3`, `kiste1`, `kiste2`, `laterne`, `bank`
- `ladenzeile` Ladenzeile (draußen): `laeden`, `laterne`, `bank`, `papierkorb`, `fahrrad`
- `festwiese` Festwiese (draußen): `lichterkette`, `stand`, `tisch1`, `bank1`, `bank2`, `tisch2`, `bank3`, `bank4`, `baum`
- `schlucht` Schlucht (draußen): `bruecke`, `fels1`, `schild`, `baum`, `fels2`
- `klippe` Klippe am Wasser (draußen): `schild`, `fels`, `baum`
- `berg` Am Berg (draußen): `wegweiser`, `fels1`, `fels2`, `fels3`, `baum`
- `sportplatz` Sportplatz mit Laufbahn (draußen): `tor`, `huerde1`, `huerde2`, `zielband`, `bank`
- `bahnsteig` Bahnsteig (draußen): `zug`, `tafel`, `uhr`, `bank`, `papierkorb`
- `wertstoffhof` Wertstoffhof (draußen): `container1`, `container2`, `behaelter1`, `behaelter2`, `behaelter3`, `behaelter4`, `absperrung`, `schild`
- `baustelle` Baustelle (draußen): `rohbau`, `kran`, `zaun1`, `zaun2`, `werkzeug`, `karton`
- `spielplatz` Spielplatz (draußen): `schaukel`, `rutsche`, `sandkasten`, `bank`, `baum1`, `baum2`
- `freibad` Freibad (draußen): `sprungbrett`, `tafel`, `liegestuhl1`, `liegestuhl2`, `baum`
- `stallhof` Hof mit Stalltür (draußen): `stall`, `traktor`, `zaun`, `kiste`, `schild`
- `sporthalle` Sporthalle von außen (draußen): `halle`, `aushang`, `bank`, `fahrrad`, `baum`
- `museum` Museum von außen (draußen): `museum`, `absperrung`, `bank`, `laterne`
- `depot` Depot (Raum): `regal1`, `regal2`, `regal3`, `regal4`, `truhe`, `karton1`, `karton2`, `sockel`
- `archiv` Archiv (Raum): `regal1`, `regal2`, `regal3`, `regal4`, `regal5`, `regal6`, `akten1`, `akten2`, `akten3`, `karton1`, `karton2`, `akten4`, `wagen`
- `jugendtreff` Jugendtreff (Raum): `kuehlschrank`, `sofa1`, `sofa2`, `sofa3`, `couchtisch`, `kicker`, `tafel`, `tisch`, `laptop`, `hocker1`, `hocker2`, `pflanze`
- `hoehle` Höhle (Raum): `fels1`, `fels2`, `fels3`, `truhe`
- `hausfront` Haus mit hellen Fenstern (draußen): `haus`, `bank`, `laterne`, `baum`
- `freitreppe` Freitreppe (draußen): `treppe`, `laterne`, `bank`
- `gaerten` Zwei Gärten (draußen): `zaun1`, `zaun2`, `zaun3`, `tisch`, `hocker1`, `hocker2`, `baum`
- `park` Park mit Weg (draußen): `bank1`, `bank2`, `papierkorb`, `laterne`, `baum1`, `baum2`, `baum3`
- `innenhof` Innenhof (draußen): `leine`, `bank`, `baum`, `tonnen`
- `dach` Auf dem Dach (draußen): `first`, `schornstein`, `luke`
- `kellertreppe` Kellertreppe (Raum): `treppe`, `tuer`, `karton1`, `karton2`, `werkzeugkiste`

Stimmungen (`stimmung`): `tag`, `abend`, `regen`, `nacht`, `schnee`, `nebel`, `dunkel`. Nicht jede gilt für jeden Ort (ORTE.md).

## Dinge (`ding`, DINGE.md)

Jedes Ding blickt nach rechts vorn oder mit `"blick": "links"` gespiegelt. Hinter dem Namen
stehen die Zustände (`zustand`) und, wo es sie gibt, die leisen Läufe (`leben`).

- `tisch` Tisch
- `stuhl` Stuhl
- `stuhl-hinten` Stuhl von hinten
- `laptop` Laptop
- `laptop-hinten` Laptop von hinten
- `bildschirm` Bildschirm: `aus`, `an`, `erledigt`, `fast`, `geladen`, `update` (grün: haken); Leben `zeile`, `cursor`
- `akten` Aktenstapel: `eine-lage`, `zwei-lagen`, `drei-lagen`
- `regal` Regal mit Ordnern
- `schrank` Schrank
- `server` Server; Leben `lampen`
- `haus` Haus (Sinnbild, kleiner als die Figur; neben Personen: haus-gross, hauszeile, hof)
- `baum` Baum (Sinnbild, kleiner als die Figur; neben Personen: baum-gross)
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
- `traktor` Traktor (Sinnbild, kleiner als die Figur; neben Personen: traktor-gross)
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
- `hauszeile` Häuserzeile
- `hof` Hofgebäude
- `traktor-gross` Traktor im Maß der Figur
- `wohnhaus` Wohnhaus, klein (Miniatur, nur in der Übersicht `quartier`)
- `wohnblock` Wohnblock, klein (Miniatur, nur in der Übersicht `quartier`)
- `hochhaus` Hochhaus, klein (Miniatur, nur in der Übersicht `quartier`)
- `baum-klein` Stadtbaum, klein (Miniatur, nur in der Übersicht `quartier`)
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
- `stempel` Stempel mit Kissen: `bereit`, `gestempelt` (grün: abdruck)
- `haftnotizen` Haftnotizen: `leer`, `eine`, `zwei`, `drei`, `vier`, `markiert` (grün: marker)
- `umschlag` Briefumschlag: `zu`, `offen`, `brief` (grün: brief)
- `kaffeemaschine` Kaffeemaschine: `leer`, `halb`, `voll`
- `eingangstuer` Eingangstür: `zu`, `offen`
- `sofa` Sofa, ein Sitz
- `couchtisch` Couchtisch
- `stehlampe` Stehlampe
- `wandbild` Wandbild
- `empfangstresen` Empfangstresen
- `vitrine` Vitrine
- `sockel` Sockel mit Stück
- `stellwand` Stellwand
- `buecherregal` Bücherregal
- `buecherwagen` Bücherwagen
- `werkzeugwand` Werkzeugwand
- `hocker` Hocker
- `geraet` Gerät zur Reparatur
- `wartehaus` Wartehaus
- `haltestellenschild` Haltestellenschild
- `schule` Schule
- `tischtennisplatte` Tischtennisplatte
- `kalenderblatt` Kalenderblatt: `zwei-tage`, `ein-tag`, `stichtag`, `markiert`, `abgelaufen` (grün: marker)
- `regionkarte` Regionkarte: `leer`, `orte`, `verbunden`, `gehoben`, `luecke` (grün: gehoben)
- `zimmertuer` Zimmertür: `zu`, `angelehnt`, `offen`, `zwei-klinken`
- `aktenwagen` Aktenwagen: `voll`, `halb`, `leer`
- `fussspuren` Fußspuren: `ganz`, `halb`, `keine`
- `schild` Schild am Pfahl: `beschriftet`, `leer`, `markiert` (grün: marker)
- `ruderboot` Ruderboot
- `liegestuhl` Liegestuhl
- `gartenzaun` Gartenzaun, ein Feld
- `gartentor` Gartentor: `zu`, `angelehnt`, `offen`, `mit-schild`, `offen-mit-schild`
- `briefkasten` Briefkasten: `leer`, `brief` (grün: brief)
- `herd` Herd
- `topf` Topf
- `haengeschrank` Hängeschrank: `zu`, `offen`
- `marktstand` Marktstand: `voll`, `halb`, `leer`
- `kiste` Holzkiste: `voll`, `halb`, `leer`
- `ladenzeile` Ladenzeile
- `biertisch` Klapptisch
- `bierbank` Bank ohne Lehne
- `lichterkette` Lichterkette: `an`, `aus`
- `bruecke` Brücke: `ganz`, `luecke`
- `felsbrocken` Felsbrocken
- `huerde` Hürde
- `zielband` Zielband: `gespannt`, `gerissen`
- `fussballtor` Fußballtor
- `zug` Zug, ein Wagen: `zu`, `offen`
- `anzeigetafel` Anzeigetafel: `beschriftet`, `leer`, `markiert` (grün: marker)
- `bahnhofsuhr` Uhr am Mast: `zehn`, `halb-elf`, `elf`
- `container` Container: `voll`, `halb`, `leer`
- `behaelter` Behälter mit Deckel: `zu`, `offen`
- `bauzaun` Bauzaun, ein Feld
- `rohbau` Rohbau: `steht`, `gehoben`
- `kran` Baukran: `oben`, `unten`
- `schaukel` Schaukel: `ruhig`, `vorn`, `hinten`
- `rutsche` Rutsche
- `sandkasten` Sandkasten
- `treppe` Treppe mit Podest
- `briefkaesten` Briefkastenanlage: `leer`, `post` (grün: post)
- `sprungturm` Sprungbrett
- `kicker` Tischkicker
- `stall` Stall: `zu`, `offen`
- `sporthalle` Sporthalle
- `museum` Museum: `zu`, `offen`
- `mehrhaus` Haus mit zwei Geschossen: `hell`, `offen`, `keller-hell`, `unten-hell`, `dunkel`
- `freitreppe` Freitreppe
- `waescheleine` Wäscheleine: `gemischt`, `sortiert`, `drei`, `leer`
- `dachfirst` Dach mit First
- `schornstein` Schornstein
- `dachluke` Dachluke: `zu`, `offen`

## Figur (`figuren`, FIGUR.md)

Richtungen (`theta`): 0, 45, 90, 135, 180, 225, 270, 315. Mimik (`mimik`, nur das Gesicht): `ruhig`, `laecheln`, `brauen`, `staunen`, `zu`, `froh`.

Sitze (`sitzt`, `auf`): `stuhl`, `stuhl-hinten`, `ruderboot`, `sofa`, `hocker`.

Aussehen (`aussehen`, je Person genau ein Merkmal, keine Kleidung, FIGUR.md; ohne das Feld steht die neutrale Figur):

- Statur: `schmal`, `kraeftig`, `runder-bauch`, `breite-schultern`, `breite-hueften`, `schwanger`, `ruecken-gebeugt`, `kind`, `gross`
- Haut: `sommersprossen`, `wangen`, `falten`, `narbe`, `pflaster`, `hautflecken`
- Augenpartie: `wimpern`, `buschige-brauen`, `eine-braue`
- Zähne: `zahnluecke`
- Frisur: `haarbueschel`, `eine-locke`, `kurz`, `seitenscheitel`, `stoppelschnitt`, `halbglatze`, `ueberkaemmt`, `locken-kurz`, `afro`, `bob-mit-pony`, `lang-mittelscheitel`, `lang-gewellt`, `pferdeschwanz`, `dutt`, `zwei-knoten`, `zwei-flechtzoepfe`, `ein-zopf-vorn`, `irokese`, `igel`, `tolle`, `locs`, `cornrows`, `pilzkopf`, `undercut`, `zerzaust`, `grau-gewellt`, `halb-offen`, `vokuhila`, `lockenmaehne`, `glatze-mit-glanz`
- Bart: `vollbart`, `langer-bart`, `schnauzer`, `zwirbelbart`, `walrossbart`, `dreitagebart`, `koteletten`
- Brille: `runde-brille`, `eckige-brille`, `grosse-brille`, `halbrandbrille`, `schmetterlingsbrille`, `sonnenbrille`, `lesebrille`, `monokel`
- Kopfbedeckung: `bommelmuetze`, `beanie`, `schirmmuetze`, `schiebermuetze`, `fedora`, `strohhut`, `zylinder`, `melone`, `baskenmuetze`, `bauhelm`, `fahrradhelm`, `kopftuch`, `kopftuch-gemustert`, `turban`, `kippa`, `stirnband`, `haarreif-mit-schleife`, `kochmuetze`, `kopfhoerer`
- Arm: `taetowierung`
- Prothese: `armprothese`, `beinprothese`
- Kleidung: `t-shirt-hose`, `pullover`, `hemd`, `hemd-krawatte`, `fliege-hosentraeger`, `blazer`, `hemd-offen`, `kapuzenpullover`, `rollkragen`, `latzhose`, `strickjacke`, `weste`, `rock`, `kleid`, `langes-kleid`, `kittel`, `warnweste`, `regenmantel`, `schuerze`, `sporttrikot`, `shorts-sandalen`, `poncho`
- Schuhe: `turnschuhe`, `halbschuhe-socken`, `stiefel`, `gummistiefel`, `schnuerschuhe-hoch`
- Gürtel: `guertel`, `werkzeugguertel`
- Handschuhe: `faeustlinge`, `handschuhe-lang`
- Schal: `schal`

Etwas in der Hand (`haelt`, die ganze Szene lang, FIGUR.md; nehmen, abstellen, weiterreichen: HANDLUNG.md):

- in beiden Händen, dazu nur `mimik`: `blatt`, `stapel`, `mappe`, `klemmbrett`, `buch`, `karton`, `laptop`
- in einer Hand, dazu jede einarmige Geste: `koffer`, `tasse`, `handy`

Ausdruck (`ausdruck`, ganzer Körper mit Gesicht und Zeichen):

- Positiv: `freude`, `begeisterung`, `zufriedenheit`, `stolz`, `neugier`, `ueberraschung`, `erleichterung`, `zuversicht`
- Nachdenklich und neutral: `nachdenklichkeit`, `konzentration`, `aufmerksamkeit`, `skepsis`, `unsicherheit`, `verwunderung`, `gleichgueltigkeit`
- Kritisch und negativ: `frustration`, `enttaeuschung`, `verwirrung`, `besorgnis`, `aerger`, `ungeduld`, `ueberforderung`
- Kommunikativ: `erklaeren`, `zuhoeren`, `zustimmen`, `widersprechen`, `fragen`, `warnen`, `empfehlen`, `kommentieren`

Gesten (`geste`; `sitzen` und `gehen` sind in einer Szene `sitzt` und die Bewegung `gehen`):

- Zeigen: `zeigen-rechts`, `zeigen-links`, `zeigen-oben`, `zeigen-unten`, `zeigen-ding`
- Grüßen: `begruessen`, `winken`, `verabschieden`, `daumen-hoch`
- Hände und Arme: `schulterzucken`, `arme-verschraenkt`, `erklaeren`, `offen-praesentieren`, `hand-am-kinn`, `aufmerksam-machen`, `praesentieren`
- Stehen, Gehen, Sitzen: `stehen`, `gehen`, `sitzen`
- Reaktionen: `huepfen`, `zurueckweichen`, `vorbeugen`, `kopf-einziehen`

Bewegungen (`project/bewegung/`): `anhalten`, `aufstehen`, `auftritt`, `drehen`, `drehen-halb`, `drehen-halb-links`, `drehen-links`, `freude`, `gehen`, `hinsetzen`, `losgehen`, `ruhe`, `staunen`, `ungeduld`, `wenden`, `zeigen`, `zeigen-ende`.

## Tiere (`tiere`, TIERE.md)

Nur auf Wunsch oder als Vorschlag, nie von selbst. Ein Tier zählt zu den drei Figuren im Bild.

- `taube` Taube (kann von oben kommen), `spatz` Spatz (kann von oben kommen), `ente` Ente, `hund` Hund, `katze` Katze, `igel` Igel, `fisch` Fisch, `biene` Biene (kann von oben kommen), `kiebitz` Kiebitz (kann von oben kommen), `kiebitz-bruetend` Kiebitz brütend
- Miene (`miene`, Schritt `gesicht` führt hinein): `offen`, `zu`, `froh`, `staunt`, `muede`, `skeptisch`
- Im Maul des Hundes (`traegt`): `blatt`, `stock`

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
- `suendenbock` Sündenbock: Schuldzuweisung
- `gluehwuermchen` Glühwürmchen: Lichtblick (kann von oben kommen)
- `kroete` Kröte auf dem Teller: schwer verdaulicher Kompromiss
- `archiveule` Archiveule: Erfahrungswissen
- `strohmann` Strohmann: verdeckte Interessen

Mit `fassung` stehen diese Wesen und Tiere auf ihrem Gerüst und können sich drehen und gehen:
`angsthase`, `bedenkentraeger`, `biber`, `chamaeleon`, `datenhamster`, `erdmaennchen`, `eule`, `faultier`, `goldfisch`, `gorilla`, `hydra`, `ideenvogel`, `krake`, `kugelfisch`, `lemminge`, `papagei`, `pfau`, `schatzdrache`, `schnecke`, `strauss`, `tier:biene`, `tier:fisch`, `tier:hund`, `tier:igel`, `tier:katze`, `tier:kiebitz`, `tier:kiebitz-bruetend`, `tier:spatz`, `tier:taube`, `yeti`.

## Einblendungen (`einblendungen`, VIDEO.md Abschnitte 5 und 6)

Arten (`art`): `bezeichnung`, `karte`, `zeile`, `schritt`, `linie`, `tabelle`, `balken`, `stapelbalken`, `liniendiagramm`, `zeichen`, `zeitstrahl`, `matrix`, `gegenueber`, `pruefliste`, `treppe`, `netz`, `fenster`, `begriffskarte`, `zitatkarte`, `zahlkarte`.

Zeichen (`zeichen`): `icon-a11y-contrast`, `icon-a11y-keyboard`, `icon-a11y-voice`, `icon-ai-drift`, `icon-ai-grid`, `icon-ai-model`, `icon-ai-neuron`, `icon-ai-prompt`, `icon-arrow`, `icon-bell`, `icon-book`, `icon-calendar`, `icon-callback`, `icon-chart`, `icon-chat`, `icon-check`, `icon-clock`, `icon-close`, `icon-code`, `icon-cucumber`, `icon-cursor`, `icon-data-cluster`, `icon-data-layers`, `icon-data-noise`, `icon-data-pipe`, `icon-data-stream`, `icon-debt-pile`, `icon-external`, `icon-filter`, `icon-folder`, `icon-form`, `icon-gear`, `icon-grid`, `icon-legacy-crack`, `icon-lightbulb`, `icon-lock`, `icon-mail`, `icon-maze`, `icon-mobile`, `icon-monitor`, `icon-ops-backup`, `icon-ops-incident`, `icon-ops-pulse`, `icon-ops-rollback`, `icon-ops-scale`, `icon-pen`, `icon-phone`, `icon-pixel-alien`, `icon-pixel-bug`, `icon-pixel-cat`, `icon-pixel-coffee`, `icon-pixel-crown`, `icon-pixel-dino`, `icon-pixel-disk`, `icon-pixel-ghost`, `icon-pixel-heart`, `icon-pixel-mushroom`, `icon-pixel-robot`, `icon-pixel-skull`, `icon-pixel-star`, `icon-plus`, `icon-proto-clickpath`, `icon-proto-fidelity`, `icon-proto-loop`, `icon-proto-throwaway`, `icon-refactor`, `icon-rocket`, `icon-search`, `icon-sec-encrypt`, `icon-sec-key`, `icon-sec-surface`, `icon-server`, `icon-spark`, `icon-target`, `icon-team-fork`, `icon-team-handover`, `icon-team-review`, `icon-terminal`, `icon-test-net`, `icon-trash`, `icon-user`, `icon-warning`, `icon-web-deploy`, `icon-web-focus`, `icon-web-layout`, `icon-web-responsive`, `icon-web-speed`, `icon-ws-agenda`, `icon-ws-diverge`, `icon-ws-sticky`, `icon-ws-timebox`, `icon-ws-vote`.

Dazu 462 Zeichen `nz-…` in `project/assets/icons/` (ICONS.md).

## Kamera und Übergänge (VIDEO.md Abschnitt 6)

Bildgrößen (`stufe`): `totale`, `gruppe`, `naeher`, `halbtotale`, `halbnah`, `detail`.

Übergänge (höchstens drei je Film, einer je Teil, jeder nur für seinen Zweck):

- `zoom-durch`: Zweck `hinein-in-ein-ding`
- `uebersicht`: Zweck `orte-in-beziehung`
- `blende-eckig`: Zweck `ergebnis-abschliessen`
- `blende-rund`: Zweck `ergebnis-auf-figur-oder-wesen`
- `vorhang`: Zweck `zeitsprung`
- `wischen`: Zweck `vergleich`
- `schieben`: Zweck `station-zu-station`
- `blatt-zurueck`: Zweck `rueckblende-beginnt`
- `blatt-vor`: Zweck `rueckblende-endet`
