# Orte

Ein Ort ist eine wiederkehrende Bühne: Platte mit Boden, Wänden oder Kulisse
und festen Dingen. Eine Szene lädt ihn per Kennung, statt jedes Mal eine leere
Platte mit Dingen neu zu bauen. Eine Stimmung legt sich über jeden Ort.
Entschieden am 21. Dezember 2026 (Auftraggeber: „Orte als Bausatz“, nach dem
Musterbogen ins CI übernommen, dann „weitere Orte“: die häufigsten Orte aus
dem Gesamtinventar der Serien).

- Register: [`project/orte/orte.json`](project/orte/orte.json)
- Zeichnung und Prüfung: `scripts/build-orte.py`, in Szenen `scripts/build-kamera.py`
- Vorlagen: [`orte-uebersicht.svg`](project/assets/orte/orte-uebersicht.svg) und
  `ort-<kennung>.svg` (jede Stimmung, drei Spalten) in `project/assets/orte/`
- Proben: `project/kamera/ort-buero.json` (Abend, Fahrt, Zustand eines Dings des
  Orts), `project/kamera/ort-bach.json` (Regen, Gang über den Steg)

## In einer Szene

```json
"ort": "buero",
"stimmung": "abend",
"ohne": ["pflanze"],
"dinge": [{"id": "bildschirm", "zustand": "an", "spur": [{"zustand": "erledigt", "ab": 90}]}]
```

- `ort` setzt die Platte; `buehne` entfällt oder nennt genau diese Platte.
- `stimmung`: `tag` (Vorgabe), `abend`, `regen`, `nacht`, `schnee`, `nebel`,
  in Räumen auch `dunkel`. Nur mit `ort`.
- Die Dinge des Orts stehen in der Szene mit ihrer Kennung. Ein Eintrag mit
  derselben Kennung gibt ihnen nur `zustand` und `spur`, ohne `ding` und `ort`.
  `ohne` lässt Dinge des Orts weg. Weitere Dinge kommen mit eigener Kennung dazu,
  auch nach links vorn mit `"blick": "links"` (DINGE.md, „Zwei Blickrichtungen“).
- Grün gehört dem Motiv der Szene, nie dem Ort.
- `licht` (nur in Räumen) schaltet das Licht in der Szene hart aus und wieder an,
  `schalter` zeigt den Lichtschalter neben der Tür (Abschnitt „Licht an und
  aus“).
- `leben` lässt Geräte des Orts leise leben und draußen den Wind in Böen wehen
  (Abschnitt „Wind“, [`DINGE.md`](DINGE.md), „Leben im Hintergrund“).

Auch die Dinge eines Orts stehen in beiden Blickrichtungen (`"blick": "links"`
in `orte.json`, entschieden am 21. 12. 2026): Was an der linken Wand steht,
blickt nach rechts vorn in den Raum, was an der rechten Wand steht, nach links
vorn. Stühle stehen an allen Seiten eines Tischs und blicken zu ihm: auf der
Seite zur linken Wand ein Stuhl, gegenüber ein Stuhl von hinten; auf der Seite
zur rechten Wand ein gespiegelter Stuhl, gegenüber ein gespiegelter Stuhl von
hinten. Ein Bildschirm blickt zu dem Stuhl, der vor ihm steht.

### Licht an und aus

```json
"ort": "keller",
"schalter": true,
"licht": [{"licht": "aus", "wort": [1, 5], "klang": 9}, {"licht": "an", "ab": 335}]
```

- Aus ist die Stimmung `dunkel`, an die Stimmung der Szene (sie ist deshalb nie
  `dunkel`). Der erste Wechsel schaltet aus, dann wechseln sie sich ab; eine
  Szene, die dunkel beginnt, schaltet in Bild 0 aus.
- Der Wechsel ist hart, in 0 Bildern, ohne Zwischenbild. Er ist eine Bewegung:
  nicht während einer Fahrt, nicht zugleich mit einer anderen. Ein Stichwort
  (`wort`) setzt ihn 4 Bilder vor das Wort wie jede Bewegung; mit `klang`
  wechselt das Licht mit dem Ende des Satzes, der Klang (in der Klangbibliothek
  etwa Ein- und Ausschalten) setzt dort ein, und der nächste Satz wartet, bis er
  ausgeklungen ist.
- Die Prüfung fertiger Videos liest den Wechsel als Schnitt. Stehen davor
  weniger als 33 Bilder still, meldet `build-kamera.py` einen Hinweis.
- Jeder Raum hat einen Lichtschalter neben der Tür (`schalter` in `orte.json`:
  Wand, Beginn entlang der Wand, Unterkante). Eine Szene zeigt ihn nur mit
  `"schalter": true`: eine weiße Platte mit Linie, die Wippe ein Quadrat in
  Tinte, oben heißt an, unten aus; sie springt mit der Lichtspur. Er bleibt im
  Dunkeln weiß wie die Dinge. Soll die Figur das Licht schalten, steht sie
  rechts vom Schalter und zeigt auf ihn (Bewegung `zeigen`).
- Probe `project/kamera/licht.json` (Keller, Vorlage `kamera-licht.svg`).
  Entschieden am 21. 12. 2026 nach einer Probe mit und ohne Schalter: der
  Schalter wahlweise.

### Wind

```json
"ort": "tal",
"leben": [{"wind": "boeen"}],
"kern": [2]
```

- Der Wind kommt in Böen, nie stetig (Auftraggeber, 21. Dezember 2026:
  leichte Bewegung, ungleichmäßig und nacheinander). Eine Böe zieht in 60
  Bildern von links nach rechts durch das Bild; an jeder Stelle neigt sie sich
  in 24 Bildern auf der Hauskurve, hält 12 und richtet sich in 36 wieder auf.
  Jede Stelle setzt um bis zu 6 Bilder versetzt ein und ist etwas stärker oder
  schwächer (0,85 bis 1,15, fest aus ihrer Lage).
- Böen kommen mit wechselnder Stärke (0,45 bis 1) und ungleichem Abstand, am
  Tag 100 bis 190 Bilder, bei Regen stärker und dichter (80 bis 140), am Abend
  und bei Schnee schwächer (130 bis 220); etwa jede zweite Böe hat eine Nachböe
  45 Bilder später mit 0,45 der Stärke. Bei Nacht und Nebel und im Raum weht kein
  Wind. Die Folge ist je Szene fest (aus ihrer Kennung).
- Bei voller Böe neigt sich eine Krone um 2,5°, ein Kulissenbaum ebenso, Gras
  um 2,5 px; die Fahne weht aus und ihre Welle läuft je Böe eine halbe Länge
  weiter. Regen und Schnee stehen weiter still.
- Eine Böe beginnt nur, wo sie bis zum Ende ohne andere Bewegung und ohne
  Kernaussage bleibt. Probe `project/kamera/wind.json` (Tal mit Fahne, Vorlage
  `kamera-wind.svg`).

## Bausteine

- **Raum**: zwei Rückwände auf der Platte, Höhe 100 (die Figur ist etwa 70),
  Stärke 0,25. Die linke Wand ist Papier wie der Boden, die rechte im lichten
  Punktraster (Abstand 12 px, entschieden am 24. 12. 2026): Vor dem dichten Raster
  gingen Haar, Kragen und Bezeichnungen unter. Nur im Dunkeln bleibt es dicht. Fenster liegen vertieft in der Wand (Glas, Laibung,
  Brüstung), Türen haben eine Zarge von 3 px, zwei Füllungen und einen Drücker.
- **Draußen**: Eine Kulisse steht auf den hinteren Ebenen, zwei Reihen mit
  geraden Strecken, hinten im Punktraster, vorn weiß:
  - `huegel`: Hügel mit Bäumen, rund sind nur deren Kronen
  - `berge`: höhere Berge um ein Tal
  - `umland`: flache Hügel um eine Ortschaft, mit Bäumen
  - `stadt`: Häuser, hinten mit flachen Dächern, vorn Giebel und Fenster
  - `gipfel`: hohe Gipfel mit weißer Kappe, davor eine niedrige Reihe
  Ein Bach ist eine Rinne in der Platte, das Wasser liegt 8 tiefer, mit
  Strömungslinien. Ein Steg liegt bündig mit dem Ufer und ist begehbar.
  Ein Feldweg ist ein Band mit gestrichelten Rändern, eine Straße
  eines mit Bordsteinkanten und gestrichelter Mitte. Felder sind Flächen mit
  Furchen. Auf Weg, Straße, Feld und Wasser wächst kein Gras.
  Seit dem 27. Dezember 2026 gibt es weitere Böden, höchstens eine Senke je Ort:
  - `see` (`von`, `tiefe`): Wasser im Moiré von r bis zum rechten Rand; ein
    `steg` führt hinaus und steht auf Pfosten. Ab einer Tiefe über 12 wird aus
    dem Ufer eine Klippe mit Schichten im Fels.
  - `becken` (`[r, l, a, b]`): ein Schwimmbecken im Moiré, ringsum begehbar.
  - `schlucht` (`[r1, r2]`): ein schwarzer Spalt, 56 tief, höchstens 3,6
    breit; beide Kanten sind Boden. Darüber führt das Ding `bruecke`.
  - `gleis` (`[r1, r2]`): Schwellen und zwei Schienen, 8 tief.
  - `wege` (`punkte`, `breite`): Wege in jeder Richtung mit Knick, Kreuzung und
    Gabelung, eine Fläche mit einem gestrichelten Rand.
  - `bahn` (`l`, `spuren`, `start`): Laufbahn entlang r mit Startlinie.
  Was in Wasser oder Gleis steht, trägt als z die negative Tiefe des Grunds
  (`"ort": [7, 3.9, -8]`).
  Für ein Quartier legt `netz` mehrere Straßen über die Platte (`laengs` bei
  r, `quer` bei l, eine `breite`), an den Kreuzungen offen, und `parks` Flächen
  mit Gras und Bäumen.
- **Bau** (`"hinten": true` am Ding, höchstens einer, nicht neben Wasser oder
  Schlucht): ein Haus im Maß der Figur an der hinteren Kante der Platte. Es liegt
  hinter allem, was vor ihm steht, und zählt nicht zum Boden: Niemand geht
  hinein oder steigt darin auf. Auch der Zug im Gleis und die Treppe im
  Treppenhaus sind so ein Bau.
- **Höherer Raum und Höhle**: `wand_hoehe` (90 bis 160) hebt die Wände, etwa
  für ein Treppenhaus. `fels: true` macht aus den Wänden Fels mit gezackter
  Kante und einem schwarzen Gang, ohne Öffnungen und ohne Lichtschalter.
- **Böden** (Linien in Räumen 1 px, damit der Boden hinter Figuren und Dinge
  zurücktritt, entschieden am 24. 12. 2026): Dielen, Fliesen, Estrich (Felder von 2 × 2), Pflaster (unter der
  Straße ausgespart), Wiese, glatt (Papier ohne
  Muster, für Quartier, Asphalt und Platten), Sand (lose Punkte); dazu ein Teppich im Raum, im lichten Punktraster.
  Der Tisch steht in der Mitte seines Teppichs (25. 12. 2026).
- **Stimmungen**:
  - Abend: Glas im Punktraster mit weißen Sprossen; draußen sinkt eine weiße
    Sonne ohne Strahlen hinter die ferne Reihe der Kulisse.
  - Regen: drinnen schräge Haarlinien im Glas. Draußen stehen runde Wolken mit
    flacher Unterkante (entschieden am 25. 12. 2026, vorher eckig), es regnet nur am Himmel über der Kulisse, und am
    Boden liegen Pfützen. Der Regen steht still, weil er eine Stimmung ist und
    keine Bewegung.
  - Nacht: Glas in Tinte mit weißen Sternpunkten und weißen Sprossen. Draußen
    steht der Himmel über der Kulisse im lichten Punktraster, seitlich so breit
    wie die Platte; ein weißer Mond steht frei über der Kulisse, an der Stelle
    der Abendsonne. Beide Reihen der Kulisse liegen im Punktraster, die Fenster
    der Stadt sind weiß: Dort brennt Licht.
  - Schnee: im Glas Flocken als Kreuze aus Haarlinien. Draußen dieselben Wolken
    wie beim Regen, Flocken nur darunter bis zum Grat, eine weiße Kappe auf der
    fernen Reihe, kein Gras. Der Schnee steht still wie der Regen.
  - Nebel: Glas im lichten Punktraster. Draußen steht die ferne Reihe nur im
    lichten Raster, ohne Umriss; die nahe ist weiß und gestrichelt umrissen,
    Bäume und Fenster der Kulisse verschwinden.

  - Dunkel (nur in Räumen, Licht aus): Boden, beide Wände und Türblatt liegen
    im Punktraster, das Muster des Bodens verschwindet, vom Teppich bleibt die
    innere Linie in Weiß; auf dem Raster stehen Füllungen und Drücker der Tür
    weiß. Die Fenster bleiben hell, draußen ist es Tag: Ihr Licht fällt als
    Fleck in Papier auf den Boden, ohne Umriss, von rechts oben
    (`LICHT_FALL` 22 Bildpunkte Höhe je Einheit in den Raum, `LICHT_SCHRAEG`
    −0,2 entlang der Wand). Dinge und Figuren stehen darüber, wie sie sind.
    Entschieden am 21. 12. 2026 nach einem Musterbogen mit Keller, Büro und
    Sitzungsraum in drei Fassungen (Raum im Raster, mit Lichtfleck, Dinge im
    lichten Raster); gewählt wurde der Lichtfleck. Für einen Ort draußen meldet
    `build-kamera.py` einen Fehler.

  Nacht, Schnee und Nebel ändern nur Glas, Himmel, Kulisse und Gras; Dinge,
  Figuren und Wesen bleiben, wie sie sind. Die Tinte deckt auch nachts unter
  2 % des Bildes (entschieden am 21. 12. 2026 nach einem Musterbogen mit Büro,
  Tal und Straße in allen drei Stimmungen; Sterne am Himmel draußen wirkten wie
  Schmutz und blieben weg).

Nur Papier, Weiß, Tinte und Punktraster, Striche 3, 2 und 1,5, Boden im Raum 1 (näher heran kräftiger wie alle), Ecken
scharf. Der Boden ist Papier, im Raum auch die linke Wand: weiße Dinge und die
Figur heben sich so vom Grund ab, ohne Schlagschatten. Auch was flach auf dem
Boden liegt, ist Papier: Bach, Weg, Straße, Felder, Pfützen und Steg;
sie trennt nur ihre Linie (entschieden am 21. 12. 2026 nach dem
Vergleich von Bestand, Papierboden mit und ohne Schatten, lichtem Raster und
blassen Tönen; die Töne hätten neue Farben ins CI gebracht). Regen, Gras und Striche des Wegs wachsen in einer Fahrt mit der Welt.

Nur der Teppich trägt ein Raster als Material: das lichte Punktraster, jeder
zweite Punkt des Punktrasters (Abstand 12 px, Punkt 1,3 px). Es trennt eine
Zone des Bodens, ohne mit der dunklen Seite der Dinge verwechselt zu werden,
und wächst in einer Fahrt mit wie das Punktraster (`LICHT` in
`scripts/build-orte.py`, Muster `licht` in `scripts/build-kamera.py`;
entschieden am 21. 12. 2026 nach einem Musterbogen mit Maserung, lichtem
Raster auf Möbeln und Teppich; nur der Teppich kam ins CI).

## Prüfung

`build-kamera.py` prüft Szenen mit Ort wie jede andere. Dazu kommen diese Prüfungen:

- Eine Figur, die geht, bleibt auf dem Boden des Orts: nicht in eine Wand oder
  einen Bau, nicht ins Wasser; über den Steg darf sie.
- Dinge stehen mit der ganzen Grundfläche auf dem Boden. Unter der
  Deckfläche (z < 0) stehen sie nur in der Rinne auf ihrem Grund (z −8),
  wie die Pegellatte.
- Wesen und Tiere steigen aus dem Boden mit einer Rasterweite freier Fläche bis
  zur Wand, zum Wasser und zur Kante (`BODEN_RAND`); eine Fassung geht nicht
  hindurch.
- Leben im Hintergrund: höchstens zwei, Wind nur draußen und nicht bei Nacht und
  Nebel, ein Lauf nur am passenden Gerät, ein Ding, das lebt, ohne Spur. Bekommt
  ein Leben keinen Schlag, ist das ein Hinweis. Die Prüfung der Szene misst ohne
  Leben; die Kästen jedes Schlags und jeder Böe stehen in der Bilddatei unter
  `regung`, `pruefe-video.py --regung` spart sie aus.

`build-orte.py --check` prüft das Register (Felder, Öffnungen in der Wand,
Lichtschalter neben einer Tür, Rinne, Steg, Weg, Straßennetz, Parks, Bau, Dinge) und jeden Ort in jeder Stimmung als Szene. Außerdem
prüft es, dass die Vorlagen aktuell sind. `build-kamera.py --selbsttest` prüft
die Fehlerfälle.

## Bestand

| Kennung | Ort | Platte | Boden | Feste Dinge |
|---|---|---|---|---|
| `buero` | Büro | 8 × 7 | Dielen | Regal, Pinnwand, Tisch mit Akten und Bildschirm zur vorderen Längsseite, davor ein Stuhl von hinten, Pflanze; zwei Fenster, Tür |
| `sitzungsraum` | Sitzungsraum | 9 × 7 | Fliesen, Teppich | Tafel, drei Tische in einer Reihe mit Stühlen an allen vier Seiten, Laptop, Akten, Pflanze; drei Fenster, Tür |
| `bach` | Bach mit Messstelle | 10 × 8 | Wiese | Rinne, Steg, Feldweg, Pegellatte, Wetterstation, Zaun, zwei große Bäume; Hügel als Kulisse, Pfützen bei Regen |
| `beratung` | Beratungsraum | 7 × 6 | Dielen, Teppich | Tisch mit zwei Stühlen einander gegenüber, Laptop, Akten, Regal, Pflanze; ein Fenster, Tür |
| `kursraum` | Kursraum | 9 × 8 | Dielen | Tafel, zwei Reihen Stühle von hinten (sie blicken zur Tafel), Regal, Pflanze; zwei Fenster und Tür in der rechten Wand |
| `teekueche` | Teeküche | 6 × 6 | Fliesen | Küchenzeile, Kühlschrank, Tisch mit zwei Stühlen einander gegenüber und einem an der hinteren Stirnseite, Pflanze; ein Fenster, Tür |
| `keller` | Keller | 8 × 7 | Estrich | zwei Regale, gestapelte Kartons mit Akten, Werkzeugkiste und Schrank an der rechten Wand, in den Raum gewandt; ein Fenster hoch oben, Tür |
| `strasse` | Straße mit drei Häusern | 11 × 8 | Pflaster | Häuserzeile im Maß der Figur, Postfach, Bank, zwei Laternen, Straße mit Mittellinie, zwei große Bäume; Stadt als Kulisse |
| `tal` | Tal mit Feldern am Bach | 11 × 8 | Wiese | Hofgebäude, zwei Felder, Bach mit Steg, Traktor, Feldweg, Zaun, zwei große Bäume, alles im Maß der Figur; Berge als Kulisse |
| `vereinsraum` | Vereinsraum | 9 × 8 | Dielen, Teppich | Kreis aus acht Stühlen, Theke mit Tasse, Garderobe, zwei Stuhlstapel; zwei Fenster, Tür |
| `vorplatz` | Haus mit Vorplatz | 9 × 8 | Pflaster | Haus mit Eingang als Bau, Fahrrad, Bank, Laterne, großer Baum; Stadt als Kulisse |
| `quartier` | Quartier als Übersicht | 12 × 10 | glatt | Wohnhäuser, Wohnblöcke, Hochhaus und Bäume als Miniaturen, Straßennetz, Platz, Park; Umland als Kulisse |
| `amt` | Amt mit Schalter | 9 × 8 | Fliesen | zwei Schalterplätze mit Stühlen dahinter, Aufrufanzeige, Absperrung, drei Wartestühle, Regal, Schrank, Pflanze; ein Fenster, Tür |
| `rathausplatz` | Rathaus mit Platz | 9 × 8 | Pflaster | Rathaus als Bau, Fahne, Bank, Laterne, großer Baum; Stadt als Kulisse |
| `saal` | Saal | 11 × 9 | Dielen | Leinwand und Rednerpult vorn, drei Reihen mit je vier Stühlen von hinten, Stuhlstapel, Pflanze; drei Fenster, Tür |
| `wohnzimmer` | Wohnzimmer | 7 × 6 | Dielen, Teppich | Sofa aus zwei Sitzen, Wandbild, ein dritter Sitz unter dem Fenster, Couchtisch, Stehlampe, Regal, Pflanze; ein Fenster, Tür |
| `empfang` | Empfang | 8 × 7 | Fliesen | Empfangstresen mit Stuhl dahinter, Regal, Aushang, Garderobe, zwei Wartestühle, Pflanze; ein Fenster, Tür |
| `ausstellung` | Ausstellung | 10 × 8 | Dielen | zwei Vitrinen, Sockel mit Stück hinter einer Absperrung, Stellwand, fünf Wandbilder an beiden Wänden, Pflanze; ein Fenster, Tür in der linken Wand |
| `buecherei` | Bücherei | 10 × 8 | Dielen, Teppich | Bücherregale an der Wand und in zwei Reihen, Empfangstresen als Ausleihe mit Stuhl dahinter, Lesetisch mit zwei Stühlen und Buch, Bücherwagen, Pflanze; ein Fenster, Tür |
| `werkstatt` | Werkstatt | 9 × 8 | Estrich | Werkbank, Werkzeugwand über Kiste und Karton, Regal, Tisch mit einem Gerät zur Reparatur und zwei Hockern, Fahrrad unter dem Fenster; ein Fenster, Tür |
| `haltestelle` | Haltestelle | 11 × 9 | Pflaster | Wartehaus mit Bank und Fahrplan, Haltestellenschild, Papierkorb, Laterne, Kleinbus auf der Straße, zwei große Bäume; Stadt als Kulisse |
| `schulhof` | Schule mit Hof | 10 × 8 | Pflaster | Schule als Bau mit zwei Geschossen, Tischtennisplatte, Bank, Fahrrad, großer Baum; Stadt als Kulisse |
| `flur` | Flur mit Türen | 12 × 5 | Fliesen | Langer Flur mit drei Türen an der rechten Wand, die auf- und zugehen, je mit Türschild, Aktenwagen, Bank und Aushang, Tür am Ende |
| `treppenhaus` | Treppenhaus | 8 × 7 | Fliesen | Treppe mit Geländer hinauf zu einer Wohnungstür, Briefkastenanlage an der linken Wand, Haustür, ein Fenster oben |
| `kueche` | Private Küche | 7 × 7 | Dielen, Teppich | Herd mit Topf, Spüle und Kühlschrank an der linken Wand, Hängeschrank darüber, Esstisch mit zwei Stühlen, Fenster, Tür |
| `wanderweg` | Weg im Freien | 11 × 8 | Wiese | Weg über eine Wiese mit einer Biegung, zwei Schilder am Rand, Bäume, ein Findling, Hügel als Kulisse |
| `wiese` | Weite Wiese | 12 × 8 | Wiese | Zwei Wiesen mit einem Feldweg dazwischen, Zaun, drei Schilder im Gras, ein Baum am Rand, viel Platz in der Mitte |
| `ufer` | Ufer mit Bootssteg | 11 × 8 | Wiese | Wiese am See, das Wasser im Moiré, ein Steg hinaus, daran ein Ruderboot, Schild, Bank und Bäume |
| `strand` | Strand | 11 × 8 | Sand | Sandstrand am Wasser mit Liegestuhl, Fußspuren zum Ufer und einem Boot im Wasser |
| `garten` | Garten mit Zaun und Tor | 11 × 8 | Wiese | Haus mit Garten, Beete, davor ein Lattenzaun mit Tor und Pfosten, das Tor geht auf und zu, Briefkasten am Weg |
| `nachbarschaft` | Drei Häuser mit Zaun | 10 × 8 | Wiese | Drei Häuser in einer Zeile, jedes mit Vorgarten, Zaun und eigenem Briefkasten am Gehweg |
| `kreuzung` | Kreuzung mit Wegweiser | 11 × 9 | Wiese | Zwei Wege kreuzen sich auf einer Wiese, an der Ecke ein Wegweiser mit mehreren Armen, Bäume und Findling |
| `gabelung` | Weggabelung | 11 × 9 | Wiese | Ein Weg teilt sich in zwei, an jedem Ast steht ein Schild, dazwischen ein Baum |
| `markt` | Markt | 12 × 9 | Pflaster | Marktplatz mit drei Ständen unter gestreiften Dächern, Kisten mit Ware, Laterne, Häuser als Kulisse |
| `ladenzeile` | Ladenzeile | 10 × 9 | Pflaster | Zwei Läden mit Markise und breitem Schaufenster, davor Gehweg mit Bank, Laterne und Fahrrad |
| `festwiese` | Festwiese | 12 × 9 | Wiese | Zwei lange Tische mit Bänken unter einer Lichterkette, ein Stand, Bäume, Hügel als Kulisse |
| `schlucht` | Schlucht | 10 × 6 | Wiese | Tiefer schwarzer Spalt zwischen zwei Kanten, auf beiden Seiten Boden, eine Brücke, die eine Lücke haben kann, Berge als Kulisse |
| `klippe` | Klippe am Wasser | 9 × 6 | Wiese | Felskante hoch über dem Wasser, oben Wiese mit Weg bis an die Kante, Schild und Findling, unten Moiré |
| `berg` | Am Berg | 11 × 8 | Wiese | Hochebene vor hohen Gipfeln mit weißer Kappe, ein Weg führt darauf zu, Findlinge und Wegweiser |
| `sportplatz` | Sportplatz mit Laufbahn | 13 × 8 | Wiese | Laufbahn mit vier Spuren, Startlinie, zwei Hürden und Zielband, dahinter Rasen mit Tor |
| `bahnsteig` | Bahnsteig | 10 × 8 | glatt | Bahnsteig mit Gleis, Zug mit Türen, Anzeigetafel, Uhr und Bank |
| `wertstoffhof` | Wertstoffhof | 11 × 8 | glatt | Zwei große Container, vier Behälter mit Deckel und Schildern, Absperrung, Häuser als Kulisse |
| `baustelle` | Baustelle | 12 × 9 | glatt | Rohbau mit zwei Geschossen, Baukran, Bauzaun mit Band, Kiste und Werkzeug |
| `spielplatz` | Spielplatz | 12 × 9 | Wiese | Schaukel, Rutsche und Sandkasten auf einer Wiese, eine Bank am Rand, Bäume |
| `freibad` | Freibad | 12 × 9 | glatt | Schwimmbecken im Moiré mit Sprungbrett, Liegestühle auf den Platten, eine leere Tafel, Bäume |
| `stallhof` | Hof mit Stalltür | 11 × 8 | glatt | Stall mit geteilter Tür, die sich oben öffnet, Traktor, Zaun und Kisten, Hügel als Kulisse |
| `sporthalle` | Sporthalle von außen | 10 × 8 | Pflaster | Halle mit Fensterband und Doppeltür, Aushang neben der Tür, Vorplatz mit Bank und Fahrrad |
| `museum` | Museum von außen | 10 × 9 | Pflaster | Museum mit Pfeilern und Giebel, Kassenfenster neben dem Eingang, Absperrung für eine Reihe, Platz |
| `depot` | Depot | 9 × 7 | Estrich | Lagerraum mit Regalen an beiden Wänden, Truhe in der Mitte, Kartons und Kisten, eine Tür |
| `archiv` | Archiv | 10 × 8 | Estrich | Vier Reihen Regale, dazwischen schmale Gänge, Aktenstapel und Kartons bis an den Rand, eine Tür |
| `jugendtreff` | Jugendtreff | 10 × 8 | Dielen, Teppich | Tischkicker, Sofa mit Couchtisch, Tafel und Kühlschrank, ein Tisch mit Rechner, zwei Fenster, Tür |
| `hoehle` | Höhle | 9 × 7 | glatt | Höhle mit zackigen Felswänden und einem schwarzen Gang, eine Truhe, Findlinge |
| `hausfront` | Haus mit hellen Fenstern | 9 × 8 | Pflaster | Haus mit zwei Geschossen und Keller, die Fenster werden einzeln hell oder dunkel, die Tür geht auf, davor Bank, Baum und Laterne |
| `freitreppe` | Freitreppe | 9 × 8 | Pflaster | Breite Treppe im Freien mit fünf Stufen, auf jeder hat ein Ding Platz, davor ein Platz mit Laterne und Bank |
| `gaerten` | Zwei Gärten | 11 × 8 | Wiese | Zwei Gärten nebeneinander, dazwischen ein Lattenzaun, auf jeder Seite ein Beet, auf der einen ein Gartentisch mit Hockern |
| `park` | Park mit Weg | 11 × 8 | Wiese | Zwei Wege kreuzen sich schräg zwischen Bäumen, zwei Bänke, Papierkorb und Laterne, Häuser als Kulisse |
| `innenhof` | Innenhof | 10 × 8 | Pflaster | Hof hinter dem Haus mit Wäscheleine, Bank, großem Baum und Tonnen, Häuser als Kulisse |
| `dach` | Auf dem Dach | 10 × 8 | glatt | Flaches Dach mit einem First, Schornstein und Luke, die Dächer der Stadt als Kulisse |
| `kellertreppe` | Kellertreppe | 8 × 7 | Estrich | Kahler Kellergang mit einer Treppe hinauf zu einer Tür, Kartons und Werkzeugkiste, ein Aushang an der Wand |

`vereinsraum`, `vorplatz`, `quartier`, `amt` und `rathausplatz` stehen seit
23. Dezember 2026 im CI, nach einem Musterbogen (Auftraggeber: „Alle fünf“).
Das Quartier ist ein Modell: Die Häuser sind Miniaturen, eine Figur darin ist
größer als die meisten Häuser. Es trägt deshalb eine Übersicht und keinen
Alltag. Die Tinte deckt in den fünf Orten am Tag 1,7 bis 2,5 % des Bildes.
Zu jedem gibt es eine Vorlagen-Szene in `project/motive/`.

`saal`, `wohnzimmer` und `empfang` kamen am 24. Dezember 2026 dazu, aus dem Rest
der Lückenliste der Motivbibliothek (drei bis vier Serien nennen sie). Sie sind
Räume wie die anderen und brauchen nur das Register; neu gezeichnet sind ihre
Möbel (`sofa`, `couchtisch`, `stehlampe`, `wandbild`, `empfangstresen` in
[`DINGE.md`](DINGE.md)). Ein Sofa besteht aus Sitzen, die bündig nebeneinander
stehen: Jeder Sitz ist ein eigenes Ding, auf jedem kann eine Figur sitzen
(`"sitzt": "sofa1"`). Vorlagen-Szenen: `vortrag`, `zu-hause`, `am-empfang`.

`ausstellung`, `buecherei`, `werkstatt`, `haltestelle` und `schulhof` stehen seit
24. Dezember 2026 im CI, nach einem Musterbogen (Auftraggeber: „Alles
einbauen“). Zwei bis sieben Serien nennen sie. Die Schule ist ein Ort von
außen, ein Bau im Maß der Figur wie das Rathaus (`hinten`); Unterricht spielt
im `kursraum`. An der Haltestelle öffnet sich das Wartehaus zur Straße, der
Kleinbus zeigt Tür und Fenster zum Betrachter wie in der Bibliothek; eine Szene
lässt ihn mit `ohne` weg. In der Werkstatt sitzen Figuren auf den Hockern
(`"sitzt": "hocker1"`). Neu gezeichnet sind zwölf Dinge
([`DINGE.md`](DINGE.md)). Vorlagen-Szenen: `fuehrung`, `ausleihe`, `reparatur`,
`an-der-haltestelle`, `auf-dem-schulhof`.

Seit 27. Dezember 2026 kommen 37 Orte dazu (Auftraggeber: „Alles zeichnen“, die
Lücken aus dem Abgleich der Szenentexte): `flur`, `treppenhaus`, `kueche`, `wanderweg`, `wiese`, `ufer`, `strand`, `garten`, `nachbarschaft`, `kreuzung`, `gabelung`, `markt`, `ladenzeile`, `festwiese`, `schlucht`, `klippe`, `berg`, `sportplatz`, `bahnsteig`, `wertstoffhof`, `baustelle`, `spielplatz`, `freibad`, `stallhof`, `sporthalle`, `museum`, `depot`, `archiv`, `jugendtreff`, `hoehle`,
`hausfront`, `freitreppe`, `gaerten`, `park`,
`innenhof`, `dach`, `kellertreppe`.
Was sich in ihnen ändert, sind Zustände ihrer Dinge: Türen und Tor gehen auf
(`zimmertuer`, `gartentor`, `stall`, `zug`), die Brücke hat eine Lücke, das
obere Geschoss des Rohbaus schwebt am Kran, das Zielband reißt, Spuren
erscheinen Schritt für Schritt. Im Ruderboot sitzt eine Figur
(`"sitzt": "boot"`), über die Brücke geht sie wie auf dem Boden. Neu
gezeichnet sind 47 Dinge ([`DINGE.md`](DINGE.md)), je Ort eine Vorlagen-Szene:
`im-flur`, `im-treppenhaus`, `in-der-kueche`, `unterwegs`, `auf-der-wiese`, `am-ufer`, `am-strand`, `am-gartentor`, `am-zaun`, `an-der-kreuzung`, `an-der-gabelung`, `auf-dem-markt`, `vor-dem-schaufenster`, `auf-der-festwiese`, `an-der-schlucht`, `auf-der-klippe`, `am-berg`, `am-start`, `am-bahnsteig`, `am-container`, `auf-der-baustelle`, `auf-dem-spielplatz`, `im-freibad`, `an-der-stalltuer`, `vor-der-sporthalle`, `vor-dem-museum`, `im-depot`, `im-archiv`, `im-jugendtreff`, `in-der-hoehle`,
`vor-dem-haus`, `an-der-freitreppe`, `ueber-den-zaun`, `im-park`,
`im-innenhof`, `auf-dem-dach`, `an-der-kellertreppe`.

## Neuer Ort

Den Ort in `project/orte/orte.json` eintragen und
`python3 scripts/build-orte.py` ausführen. Das Skript schreibt die Vorlagen
und meldet Fehler im Register oder in einer Stimmung. Danach den Bogen ansehen
und committen.

## Offen

- Das Moiré in See und Becken steht still; in den Motiven wandert es.
- Die Treppen (Treppenhaus, Keller, Freitreppe) sind ein Bau: Eine Figur steigt
  sie noch nicht, Dinge stehen auf den Stufen (Stufe k auf z = 9 · k).
- Hinter den Fenstern des Hauses (`mehrhaus`) steht niemand: Sie sind hell oder
  dunkel, wer hineinsieht, steht davor.
- Hat die Brücke eine Lücke, hält die Prüfung eine Figur nicht davor an.
- Draußen ist ein Bild größer: die Probe am Bach mit rund 46 KB, ein Raum mit
  rund 31 KB. Das liegt an Gras, Pflaster und Regen.
- Andere Stimmungen wechseln nicht in einer Szene; die Lichtspur schaltet nur
  zwischen der Stimmung der Szene und `dunkel`.
