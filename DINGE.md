# Dinge

**Gute digitale Dienste.**

Gegenstände in Szenen: Tische, Bildschirme, Regale, Häuser. Die Vorlagen
liegen unter [`project/assets/dinge/`](project/assets/dinge/) und werden von
[`scripts/build-dinge.py`](scripts/build-dinge.py) erzeugt. Isometrie,
Einheit und Kanten wie die Bühne in [`FIGUR.md`](FIGUR.md). Schlüsselgegenstände
aus Fotos, etwa `collage:telefon`, stehen in [`COLLAGE.md`](COLLAGE.md), Dinge und Tiere.

## Keine schwarzen Massen

Tinte als Fläche und dicht gestapelte Linien laufen im Video zu schwarzen
Blöcken zusammen: Ein Regal wird ein Klotz, ein Aktenstapel ein Balken. Vier
Regeln verhindern das (Auftraggeber, 14. Dezember 2026). Vorher und nachher:
[`dinge-flaechen.svg`](project/assets/dinge/dinge-flaechen.svg).

1. **Linke Seitenfläche:** Tinte nur bis 12 Bildpunkte Höhe (Plattenkanten,
   Tischplatten). Darüber trägt sie das Punktraster der Bühne (Radius 1,3,
   Abstand 6). Die Lichtrichtung bleibt: links dunkel, rechts und oben hell.
   Ein Ding, das nach links vorn blickt, ist ein Spiegelbild und trägt die
   dunkle Seite rechts (siehe „Zwei Blickrichtungen“).
2. **Dünnes wird Linie:** Was schmaler als 9 Bildpunkte ist (Beine, Stangen,
   Ständer), wird eine Linie in Kantenstärke und kein Körper.
3. **Stapel:** ein Körper mit höchstens drei Lagen als feinen Linien (1,5).
4. **Teile in einem Ding** (Ordner, Schubladen, Fenster) zeichnen mit 2 statt
   3 und halten zueinander mindestens eine Teilbreite Luft. Auf dem
   Punktraster steht nichts; Türen, Fenster und Bildschirme liegen auf der
   hellen rechten Seite, beim Spiegelbild auf der hellen linken.

Grenze für ein ganzes Bild: Tinte als Fläche bedeckt höchstens 8 % des
Bildes außerhalb von Text (`scripts/pruefe-video.py`, Punkt `tinte`).

Diese Regeln gelten für die Dinge dieser Bibliothek. In einem Motiv
([`EFFEKTE.md`](EFFEKTE.md), Zeichnen 12 und 13) dürfen ein oder zwei Dinge schwarz
sein und offene Türen und Schächte sind es, nie das ganze Bild; die Zeit eines
Motivs spart die Prüfung aus.

## Keine Doppellinien

Zwei Linien, die dicht nebeneinander laufen, verschmelzen im Video zu einer
dicken Doppellinie (Auftraggeber, 21. Dezember 2026). Gemessen wird im
Videomaß 2: Die helle Lücke zwischen zwei Linien ist mindestens 4 Bildpunkte
breit (`LUECKE` in [`scripts/build-dinge.py`](scripts/build-dinge.py)).

1. **Schmale Fläche ohne Kante:** Ist eine helle Fläche eines Körpers im Bild
   schmaler als Kante plus Lücke, bleibt sie weiß und die Kante zu ihr
   entfällt (`quader`). Eine schmale Fläche in Tinte bleibt ein Band. Bühne
   und Orte zeichnen ihre Platten und Wände ohne diese Regel.
2. **Abstand oder bündig:** Felder, Fächer, Fenster und Linien auf einer
   Fläche halten zur Kante und zueinander mindestens 0,15 Einheiten entlang
   l oder r (wo Platz ist 0,18) und 5 Bildpunkte in der Höhe, oder sie liegen
   genau auf der Kante. Ein knapper Überstand (Deckel, Arbeitsplatte, Hörer,
   Schraubstock) wird bündig; eine Platte über einem schmaleren Körper steht
   weit genug über.
3. **Bretter ohne Tiefe:** Tafel, Pinnwand, Kalender, Leinwand, Lehnen und
   Werkzeugwand zeigen nur ihren Umriss (`brett`). Fächer eines Gitters
   teilen sich ihre Linien (Postfach, Kalender). Ein dünner Mast wird Linie
   (Fahne). Die Laterne trägt ihren Kopf seit 23. Dezember 2026 auf einem
   Pfosten als Körper: Als Haarstrich quer durchs Bild las sie sich nicht.
4. **Zeilen linksbündig:** Zeilen auf einer Fläche beginnen an derselben
   linken Kante und wachsen nach rechts (`zeilen_r`).

## Auf dem Boden

Im Film stehen die Dinge weiß auf einem Boden aus Papier, auf der leeren Bühne
wie in den Orten ([`ORTE.md`](ORTE.md)). So trennt nicht nur die Linie ein
weißes Ding vom Grund. Dinge werfen keinen Schlagschatten (entschieden am
21. 12. 2026).

## Zwei Blickrichtungen

Jedes Ding blickt nach rechts vorn (+r) oder, mit `"blick": "links"` in einer
Szene von `project/kamera/` oder einem Ort, nach links vorn (+l). So stehen
Stühle an allen vier Seiten eines Tisches (Stuhl und Stuhl von hinten in
beiden Richtungen), Schrank, Regal, Uhr oder Tafel an der rechten Wand eines
Raums, ein Bildschirm blickt zu wem, der an der Längsseite sitzt. Übersicht:
[`dinge-links.svg`](project/assets/dinge/dinge-links.svg), Probe:
[`project/kamera/ort-blick.json`](project/kamera/ort-blick.json).

Ein Ding nach links vorn ist ein **Spiegelbild** (entschieden am
21. 12. 2026): Jede Fläche behält ihre Füllung, Türen, Fenster, Fächer und
Zeilen bleiben auf den hellen Flächen, die dunkle Seite liegt rechts. Die
andere Möglichkeit, das Licht für alle Dinge rechts zu lassen, hätte die
Vorderseite vieler Dinge ins Raster gelegt (Regel 4 oben) und jedes Ding
umgebaut. Was eine Leserichtung hat, läuft auch gespiegelt von links nach
rechts: Zeilen, Häkchen, Etikett, Zettel und der Uhrzeiger im Uhrzeigersinn
(`sl` in [`scripts/build-dinge.py`](scripts/build-dinge.py)). Die
Grundfläche eines gespiegelten Dings ist (b, a) statt (a, b).

## Zustände

Die Figur aus dem Baukasten hält nichts (G-09; in Motiven greift sie,
[`FIGUR.md`](FIGUR.md), Haltungen). Sie zeigt auf ein Ding, und das Ding wechselt
seinen Zustand: Zeilen werden geschrieben, eine Zeile markiert, Karten steigen
aus dem Kasten, ein Stapel wächst, ein Bildschirm bestätigt. Zustände sind
Werte der Zeichnung (Zeilen, Marker, Karten, Lagen, Häkchen); ihre Vorgaben
ergeben genau die Vorlage. Benannte Zustände und Regeln:
[`project/dinge/zustaende.json`](project/dinge/zustaende.json), alle Zustände
im Videomaß: [`dinge-zustaende.svg`](project/assets/dinge/dinge-zustaende.svg).
Entschieden am 17. 12. 2026:

1. **Ein Wechsel läuft auf der Hauskurve in 500 ms**, nicht hart. Was neu
   erscheint, wächst; ein Häkchen erscheint am Ende wie ein Zeichen der
   Figur. Ein Wechsel ist eine Bewegung: einer zur selben Zeit, nicht während
   einer Kamerafahrt oder einer Bewegung der Figur.
2. **Das Grün trägt das Ding, um das es geht.** Die Figur ist nie grün
   ([`FIGUR.md`](FIGUR.md), Farbe). Ein Ding, das Motiv der Einstellung ist,
   reagiert grün (grüner Marker, grünes Feld mit Häkchen); andere Dinge
   reagieren in Tinte (Rahmen um die Zeile, weißes Feld mit Häkchen). So
   bleibt es bei einer grünen Stelle je Bild. Während einer Kamerafahrt
   bleibt das Grün beim alten Motiv und wechselt, wenn die Kamera steht.

Deckel und Türen drehen sich um ihre Kante (entschieden am 23. 12. 2026): Der
Deckel der Truhe klappt um 100° nach hinten, die Tür des Tresors schwingt um
95° nach vorn. Die Drehung wird im Raum gerechnet und erst dann in die
Isometrie gelegt (`_drehkoerper` in
[`scripts/build-dinge.py`](scripts/build-dinge.py)); der Wechsel läuft wie jeder
andere in 500 ms auf der Hauskurve. Wer davor steht, lässt der Tür Platz: Offen
reicht sie 0,72 Einheiten in den Raum. Der Karteikasten hat keinen Deckel, er
bleibt leer oder gefüllt. Probe:
[`project/kamera/deckel.json`](project/kamera/deckel.json).

## Leben im Hintergrund

Einige Dinge leben leise, damit eine Szene nicht starr wirkt (Auftraggeber,
21. Dezember 2026). Nur auf Wunsch je Szene (`leben` in einer Szene von
[`project/kamera/`](project/kamera/)), höchstens zwei, der Wind zählt als eins.
Geräte leben in Schlägen, dazwischen Ruhe, nur in Tinte und Weiß, nie grün:

| Lauf | Ding | Schlag | Takt |
|---|---|---|---|
| `zeile` | Bildschirm | die letzte Zeile geht hart weg und schreibt sich in 15 Bildern neu | 3 s |
| `cursor` | Bildschirm | der Schreibstrich nach der letzten Zeile ist 15 Bilder aus | 1 s |
| `sekunde` | Wanduhr | der Sekundenzeiger springt hart um 6° | 1 s |
| `lampen` | Server | die Leuchten gehen von oben nach unten kurz aus | 1,8 s |
| `trommel` | Waschmaschine | die Trommel dreht eine halbe Umdrehung, hält und dreht zurück | 3,2 s |

Draußen bewegt der Wind Kronen, Kulissenbäume, Gras und die Fahne
([`ORTE.md`](ORTE.md), „Wind“). Ein Schlag ist keine Bewegung im Sinn von
[`VIDEO.md`](VIDEO.md) Abschnitt 6, er liegt aber nur, wo sonst nichts läuft:
nicht neben einer Bewegung der Figur, eines Dings oder Wesens, einer Fahrt,
einem Lichtwechsel oder einer Einblendung und nicht in der Kernaussage
(`kern`), mit 6 Bildern Abstand. Ein Ding, das lebt, wechselt keinen Zustand.
Bogen: [`dinge-leben.svg`](project/assets/dinge/dinge-leben.svg), Proben
`project/kamera/leben.json` (Büro, Kernaussage), `leben-keller.json`
(Waschmaschine und Server) und `wind.json` (Tal mit Fahne).

## Was rund ist

Dinge sind eckig (Kanon-Regel 08). Rund ist nur, was lebt: Menschen, Tiere
([`TIERE.md`](TIERE.md)) und Pflanzen, also die Krone eines Baums und die
Blätter einer Pflanze. Ihr Topf und ihr Stamm bleiben eckig. Eier sind
rund, weil in ihnen Leben wächst; das Nest bleibt eckig (Auftraggeber,
17. Dezember 2026). Wolken in einer Szene sind rund
mit flacher Unterkante (entschieden am 25. 12. 2026, vorher eckig und gestuft);
eckig bleibt nur das Zeichen `nz-cloud`. Eine Leiter schließt oben mit einem
Querholz ab, ihre Holme enden nicht offen (25. 12. 2026). Räder sind rund wie ein Kreis im Raum, in der
Isometrie eine Ellipse (Auftraggeber, 21. Dezember 2026): der Reifen ein Ring
in Tinte, die Felge weiß, die Nabe in Tinte, ein großes Rad mit Felgenlinie,
das Fahrrad mit schmalem Reifen und Speichen (`rad_r`). Ebenso rund sind die
Objektive des Fernglases: Fassung in Tinte, Glas weiß (21. Dezember 2026, nach
der Anmerkung des Auftraggebers, zwei Kästen ohne Linsen seien kein Fernglas).
Auch Eiskugeln sind rund (Motiv 1228, Setzung vom 27. Dezember 2026); die
Waffel bleibt eckig.
Rund ist auch das Bullauge der Waschmaschine, ein Ring in Tinte wie ein Reifen,
mit drei Rippen der Trommel (21. Dezember 2026).

## Bestand

Tisch, Stuhl, Laptop, Bildschirm, Aktenstapel, Regal mit Ordnern, Schrank,
Server, Haus, Baum, Pflanze, Tafel. Seit 16. Dezember 2026 außerdem als feste
Dinge benannter Figuren (siehe Merkmale in [`FIGUR.md`](FIGUR.md)): Mappe,
Klemmbrett, Messkoffer, Pinnwand, Kühlschrank, Umzugskarton, Ordner,
Aktentasche, Werkzeugkiste, Fernglas auf Stativ, Rednerpult, Telefon,
Kalender, Waage, Karteikasten. Seit 17. Dezember 2026 für Feld und Hof:
Feldbuch (aufgeschlagen, Zeilen als Zustand), Traktor,
Wetterstation, Zaun, Postfach (ein Brief steigt als Zustand, grün
als Motiv) und Nest (ovale Eier als Zustand). Seit 21. Dezember 2026 für den
Ort „bach“ ([`ORTE.md`](ORTE.md)): Pegellatte (steht in der Rinne auf z −8). Der
Stamm des Baums ist seitdem ein schmaler Körper statt eines Strichs von 5 px.
Seit 21. Dezember 2026 außerdem für weitere Orte: Stuhl von hinten (die Lehne
steht vorn, wer sitzt, blickt nach −r: zwei Stühle einander gegenüber, eine
Stuhlreihe vor der Tafel), Küchenzeile, Laterne und Bank.
Seit 24. Dezember 2026: Laptop von hinten (`laptop-hinten`) für eine Person, die mit
dem Gesicht zur Kamera am Tisch sitzt. Der Bildschirm zeigt zu ihr, im Bild
steht die Rückseite des Deckels (`laptop` zeigt seinen Bildschirm der Kamera). Der Ort
`beratung` nutzt ihn.
Am 21. Dezember 2026 nach Anmerkungen des Auftraggebers verfeinert: Tisch (Beine
eingerückt, Stege an den kurzen Seiten statt einer Zarge an nur einer Seite,
die sich als zweite Platte las), Traktor (auch die Räder der fernen Seite, das
vordere schaut unter der Haube hervor), Fernglas (zwei Rohre mit Okular hinten,
runden Objektiven vorn und Brücke), Wetterstation (Hütte mit Lamellen und Dach,
oben eine Windfahne; Wolke und Schalenkreuz entfallen, Wolken bringt die
Stimmung).
Seit 21. Dezember 2026 außerdem, was im Gesamtinventar der Serien
(erklaervideos, `master-visual-inventory/`) in mehreren Serien vorkommt und
noch fehlte: Wanduhr (hängt an der linken Wand, Zeiger als Zustand: im
Wechsel läuft der große Zeiger je Stunde einmal herum), Drucker (ein Blatt
steigt als Zustand, grün als Motiv), Beamer (von hinten, das Objektiv zeigt
nach −r zur Leinwand), Leinwand auf dem Dreibein (Zeilen als Zustand wie die
Tafel), Messgerät mit Anzeige, Papierkorb, Tasse, Einmachglas (das Etikett
wächst als Zustand, grün als Motiv; ein Glas ohne Etikett steht für Daten
ohne Beschreibung), Namensschild als Aufsteller, Mikrofon am Ständer (die
Figur hält es nicht), Buch, Werkbank mit Werkzeugwand, Fahrrad und Kleinbus
(der Bus höher als die Figur). Seit 22. Dezember 2026 für das Leben im
Hintergrund: Waschmaschine (Trommel als Lauf) und Fahne am Mast (vier Bahnen,
die zur dunklen Seite gedrehten im Punktraster; sie hängt bei Ruhe und weht in
einer Böe). Tasse, Glas, Beamer,
Namensschild, Messgerät und Buch stehen meist auf einem Tisch (z = 24).
Was auf einem Ding steht, liegt mit seiner ganzen Grundfläche auf ihm; ragt es
über die Kante, meldet `build-kamera.py` einen Hinweis (Auftraggeber,
25. 12. 2026). Der Laptop für eine Person am Tisch `[3.0, 2.6]` steht bei
`[3.3, 2.7, 24]`. Die Trennscheibe des Tresens zeigt das Punktraster wie die
dunkle Seite jedes Möbels.
Lupe, Glühbirne, Schlüssel, Schloss, Umschlag, Münzen und Glocke aus dem
Inventar sind Zeichen (`zeichen` in einer Szene) und keine Dinge; ein
Stempelabdruck ist eine Einblendung.
Vorgeschlagen am 21. Dezember 2026 für Vorspann und Abspann der Erklärfilme
(erklaervideos, `_gemeinsam/vorspann-abspann/`), nicht freigegeben und seit dem
25. Dezember 2026 dafür nicht mehr nötig, weil Intro und Outro fertige Filme sind: Filmklappe (die
obere Leiste hebt sich gerade als Zustand, sie dreht nicht), Vorhang (ein
Bühnenportal, die Bahnen schieben sich als Zustand zur Seite; wer dahinter
steht, steht in r vor der Mitte des Dings) und Bauklötze (vier Klötze wachsen
als Zustand nacheinander, der letzte trägt ein kleines Quadrat, grün als Motiv). Der
Bildschirm bekommt einen Ladebalken als Zustand, ohne Zahl.
Seit 23. Dezember 2026 für die Orte Vereinsraum, Vorplatz, Quartier, Amt und
Rathausplatz ([`ORTE.md`](ORTE.md)): Haus mit Eingang und Rathaus (im Maß der
Figur, höher als eine Tür), großer Baum (seine Krone neigt sich im Wind),
Schalterplatz, Aufrufanzeige (hängt an der linken Wand), Absperrung,
Stuhlstapel und Garderobe; dazu Miniaturen für die Übersicht: Wohnhaus,
Wohnblock, Hochhaus und Stadtbaum. Miniaturen stehen nur unter ihresgleichen,
nicht neben Dingen im Maß der Figur.
Maßstab (entschieden am 23. Dezember 2026 nach der Gegenprüfung): Haus, Baum und
Traktor sind Sinnbilder, kleiner als die Figur; sie stehen für die Sache, etwa auf
einer leeren Bühne. Wo Personen neben einem Bau stehen, steht das Gegenstück im Maß
der Figur: Haus mit Eingang, Häuserzeile (drei Türen unter einem Dach), Hofgebäude
(Scheune mit Tor), großer Baum, Traktor im Maß der Figur (dasselbe Sinnbild 1,9-fach,
Striche und Reifenstärke bleiben). Die Orte Straße, Tal und Bach tragen seither nur
Dinge im Maß der Figur. Die Laterne hat einen Pfosten als Körper statt eines
Haarstrichs. KATALOG.md kennzeichnet Sinnbilder und Miniaturen.
Seit 23. Dezember 2026 aus der Lückenliste der Motivbibliothek, was in
mindestens fünf Serien vorkommt und fehlte (freigegeben nach Musterbogen): Blatt
(Formular mit Stift: leer, ausgefüllt, unterschrieben), Aushang (Liste mit Klemme:
Zeilen, Marker, Häkchen), Wandkarte (Orte, Verbindung, eckige Nadel), Truhe und
Tresor (zu, offen, mit Inhalt), Türschild, Ortsschild, Wegweiser (bis zu drei Arme)
und Kartenstapel (Karten gleiten vom Stapel in eine Reihe). Blatt und
Kartenstapel liegen auf einem Tisch (z = 24); Aushang (z um 38), Wandkarte (z um
34) und Türschild (z um 50) hängen an der Wand, an der linken bei r 0,27, an der
rechten gespiegelt. Ihr Inhalt ist nur angedeutet: Was man lesen soll, ist eine
Einblendung ([`VIDEO.md`](VIDEO.md) Abschnitt 5). Eine Zeile, die stärker ist als
eine Kante, ist ein Band in Tinte und kein dicker Strich.
Seit 24. Dezember 2026 der Rest der Lückenliste (zwei bis vier Serien nennen
sie): Stempel mit Kissen (ein Abdruck wächst auf dem Blatt daneben, grün als
Motiv), Haftnotizen (bis zu vier Zettel an der Wand, z um 36, der zweite wird
markiert), Briefumschlag (die Klappe dreht um ihre Kante um 180°, ein Brief
gleitet heraus, grün als Motiv), Kaffeemaschine (der Kaffee steigt in der
Kanne; sie steht auf der Küchenzeile, z = 44) und Eingangstür (frei stehend im
Rahmen für eine Szene ohne Raum, das Blatt dreht um 90° und reicht offen 1,1
Einheiten nach vorn). Stempel und Umschlag liegen auf einem Tisch (z = 24).
Dazu die Möbel der Orte Wohnzimmer und Empfang: Sofa (ein Sitz je Ding,
mehrere stehen bündig nebeneinander; wer sitzt, blickt nach rechts vorn),
Couchtisch, Stehlampe mit eckigem Schirm, Wandbild (z um 46) und
Empfangstresen. Probe:
[`project/kamera/lueckenliste.json`](project/kamera/lueckenliste.json).
Seit 24. Dezember 2026 die Dinge der Orte Ausstellung, Bücherei, Werkstatt,
Haltestelle und Schule (freigegeben nach Musterbogen): Vitrine (Sockel, der
Glaskasten nur als Umriss, darin ein Stück), Sockel mit Stück (eine eckige Form
aus zwei Körpern), Stellwand (zwei gerahmte Blätter auf zwei Füßen),
Bücherregal (vier Böden, die Bücher als Block mit Rücken in ungleichem
Abstand), Bücherwagen (zwei Böden auf kleinen runden Rädern), Werkzeugwand
(Brett an der Wand, z um 36, mit Hammer, Säge, Schlüssel und Schraubendrehern
als einfache Formen), Hocker (ein Sitz ohne Lehne, eine Figur kann darauf
sitzen), Gerät zur Reparatur (Gehäuse mit aufgeklapptem Deckel, steht auf
einem Tisch, z = 24), Wartehaus (Rückwand aus Glas mit Fahrplan, Bank, flaches
Dach auf zwei Pfosten, offen nach rechts vorn), Haltestellenschild (Mast mit
Tafel, das H aus drei geraden Strichen wie die Ziffern der Aufrufanzeige),
Schule (Bau im Maß der Figur mit zwei Geschossen, flachem Dach und Vordach)
und Tischtennisplatte. Sie tragen keinen Zustand.
Seit 26. Dezember 2026 zwei Dinge für Frist und Gebiet (freigegeben nach Musterbogen):
Kalenderblatt, ein Abreißkalender an der linken Wand (r 0,27, z = 36, damit die Blätter
auf dem Boden landen): Je Zustand fällt ein Blatt und bleibt liegen (12, 13, 14), der
Stichtag wird markiert, grün als Motiv, und am Ende fällt auch er. Davor bleiben etwa
drei Einheiten Boden frei. Die Zahlen sind fest; ein bestimmtes Datum ist eine
Einblendung. Regionkarte, eine Platte mit fünf Gemeinden, die auf dem Boden liegt und
um die Figuren stehen: drei Orte, ein Weg, eine Gemeinde steigt heraus (grün als Motiv)
oder fehlt (ein schwarzes Loch). Sie liegt in der Isometrie, eine Draufsicht gibt es
nicht. Für eine Karte an der Wand bleibt die Wandkarte. Proben:
[`project/kamera/frist.json`](project/kamera/frist.json) und
[`project/kamera/region.json`](project/kamera/region.json).
Alle als `ding-<name>.svg`, im Szenenmaß neben
der Hausfigur 0,72: [`dinge-uebersicht.svg`](project/assets/dinge/dinge-uebersicht.svg),
die Bauten in [`dinge-bauten.svg`](project/assets/dinge/dinge-bauten.svg).
Im Video werden die Dinge mit dem Maßstab 2 aus [`VIDEO.md`](VIDEO.md) in
ihrer Geometrie vergrößert: `python3 scripts/build-dinge.py --video <ordner>`
schreibt sie dorthin, in Python liefert `im_mass(name, 2)` ein einzelnes Ding.
Kanten, Linien und Punktraster bleiben dabei wie im Szenenmaß. Als Bild
vergrößert, würden sie doppelt so stark.

Seit 27. Dezember 2026 die Dinge der neuen Orte (Lücken aus dem Abgleich der
Szenentexte, [`ORTE.md`](ORTE.md)):

- Flur und Treppenhaus: `zimmertuer` (zu, angelehnt, offen, zwei Klinken;
  dahinter schwarz), `aktenwagen`, `treppe`, `briefkaesten`
- Wege, Ufer, Garten: `schild` am Pfahl, `fussspuren`, `felsbrocken`,
  `ruderboot` (ein Platz), `liegestuhl`, `gartenzaun`, `gartentor`,
  `briefkasten`, `bruecke` (ganz oder mit Lücke)
- Küche: `herd`, `topf`, `haengeschrank`
- Markt und Fest: `marktstand`, `kiste`, `ladenzeile`, `biertisch`, `bierbank`,
  `lichterkette`
- Sport, Spiel, Bad: `huerde`, `zielband`, `fussballtor`, `schaukel`,
  `rutsche`, `sandkasten`, `sprungturm`, `kicker`
- Bahn und Bau: `zug`, `anzeigetafel`, `bahnhofsuhr`, `container`,
  `behaelter`, `bauzaun`, `rohbau`, `kran`
- Bauten von außen: `stall`, `sporthalle`, `museum`, `mehrhaus` (sieben Fenster
  werden einzeln hell oder dunkel, die Tür geht auf), `freitreppe`
- Hof und Dach: `waescheleine` (bis zu fünf Socken, gemischt oder nach Größe),
  `dachfirst`, `schornstein`, `dachluke` (klappt auf)

Schilder, Tafeln und Fenster zeigen nur Zeilen; was man lesen soll, ist eine
Einblendung. `fussspuren` und `bruecke` liegen flach: Wer darüber geht, steht
immer darauf (`FLACH` und `BEGEHBAR` in `scripts/build-dinge.py`).
Schwarz sind Öffnungen ohne Dahinter: offene Tür, leerer Container, Fenster
des Rohbaus.
