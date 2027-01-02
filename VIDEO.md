# Video

**Gute digitale Dienste.**

Diese Datei überträgt das Erscheinungsbild auf Erklärvideos. Ein Video-Chat
lädt zuerst sie; wer eine Szene schreibt, liest dazu [`KATALOG.md`](KATALOG.md) und
[`KATALOG-EFFEKTE.md`](KATALOG-EFFEKTE.md). Was hier nicht steht, gilt aus [`HAUSREGELN.md`](HAUSREGELN.md)
und [`FIGUR.md`](FIGUR.md).

## 1 Geltung

* Gilt für alle Serien in `daimpad/erklaervideos` und für die Komposition
  `Erklaerfilm` im VideoStudio.
* Jeder Serienfilm entsteht auf dem gemeinsamen Weg: Szenen nach
  `project/kamera/`, gerechnet mit `scripts/build-kamera.py`, gespielt als
  `Erklaerfilm` im VideoStudio, geprüft mit `scripts/pruefe-video.py`. Eigene
  Remotion-Projekte der Serien werden nicht weitergeführt (entschieden am
  17. 12. 2026).
* Eine Serie weicht nur mit einer eingetragenen Entscheidung ab (E-Nummer,
  Begründung, verworfene Alternative). Ohne Eintrag gilt diese Datei.
* Dieselben Werte stehen als Daten in [`VIDEO.json`](VIDEO.json), zum
  Einlesen in Remotion statt eigener Kopien. Maßgeblich ist diese Datei;
  `scripts/pruefe-video-werte.py` prüft, dass beide übereinstimmen.

## 2 Format

* 1920 × 1080, 30 fps, MP4 (H.264, AAC), −14 LUFS, höchstens −1 dBTP.
* Maßstab 2 gegenüber der Webseite: Größen, Abstände und der Schatten des CI
  werden verdoppelt, Strichstärken nicht (Abschnitt 4). Schriftgrößen stehen
  in Abschnitt 5.
* Sicherheitsrand 96 px links, rechts und oben.
* Freizone für Untertitel: unteres Fünftel (216 px). Dort steht nichts im
  Bild, denn der Abspieler blendet die Untertitel an dieser Stelle ein.
  Ein Ort ([`ORTE.md`](ORTE.md)) läuft bis an den Bildrand, auch durch diese
  Zone und den Sicherheitsrand; dort steht nur nichts zu lesen (entschieden am
  24. 12. 2026). Eine Bühne ohne Ort endet weiter über der Zone.
* Untertitel stehen nie im Bild (entschieden am 18. 12. 2026): Jeder Film
  entsteht ohne eingebrannte Untertitel. Die Untertitel liegen als Datei
  daneben (SRT, für die Webseite als WebVTT je Sprache), das MP4 hat
  `faststart`. Das ersetzt die Web-Fassung vom 17. 12. 2026, die als einzige
  ohne eingebrannte Untertitel war. Im VideoStudio ist es die Vorgabe von
  `studio erklaer`.
* Auf der Webseite zeigt sie der Video-Player des CI (`video-player.js`,
  Einbau in [`README.md`](README.md#video-player)): an und aus schaltbar, in
  der Freizone, auf dem Handy unter dem Bild.

## 3 Farbe und Fläche

* Grund Papier `#FFFEE5`, Flächen Weiß `#FFFFFF`, Tinte `#000000`, Grün
  `#00FF9C`. Gedämpfter Text nur als Tinte mit 66 % Deckkraft.
* Fließtext steht auf Weiß, nie auf Papier (HR 1, 2). Weiß dominiert (HR 7).
* Der Boden der Bühne und der Orte, was flach auf ihm liegt (Wasser, Weg,
  Feld), und die linke Wand eines Raums sind Papier. Dinge und Figur bleiben weiß und heben sich so ohne Schatten vom
  Grund ab. Ein Teppich trägt das lichte Punktraster: jeder zweite Punkt des
  Punktrasters, Abstand 12 px (entschieden am 21. 12. 2026, [`ORTE.md`](ORTE.md)).
* Grün nur als Marker: höchstens eine grüne Stelle je Bild, keine Fläche,
  kein Text auf Grün (HR 3, 18). Die Hausfigur ist nie grün; das Grün trägt
  das Ding, um das es in der Einstellung geht ([`DINGE.md`](DINGE.md),
  Abschnitt Zustände).
* Schrittzahlen weiß auf Schwarz (HR 27).
* Schwarz als Fläche nur in Blende, Vorhang, Wischen und Schieben, solange
  der Übergang läuft (Abschnitt 6, entschieden am 18. 12. 2026).
* Ausgeschlossen: andere Farben, Grau, Verläufe, Unschärfe, Transparenz als
  Gestaltungsmittel, Rundungen außer an Lebendigem und dem, was
  [`DINGE.md`](DINGE.md) unter „Was rund ist“ nennt. Allein ein Spezialeffekt
  darf davon abweichen ([`EFFEKTE.md`](EFFEKTE.md)).

## 4 Linie und Schatten

* Striche wie auf der Webseite, nicht verdoppelt: Linien 2 px (Regel) und
  3 px (Kante), Haarlinie 1,5 px, Umriss der Figur 2,5 px. Gestrichelt nur für
  angedeutete Grenzen (HR 16). Entschieden am 16. 12. 2026 nach dem Vergleich
  im Videobild: doppelte Striche wirkten zu fett und zu klobig.
* **Näher heran werden alle Striche der Bühne gemeinsam kräftiger** (entschieden
  am 23. 12. 2026): Figuren, Dinge, Wesen, Tiere und Orte im selben Verhältnis,
  in der Totale wie oben, in der Halbtotale 1,26-fach, in den Zwischengrößen dazwischen, in Halbnah und Detail
  1,6-fach (Umriss der Figur 4 px). In einer Fahrt wachsen sie mit dem Zoom.
  Einblendungen, Text und Raster bleiben fest. `scripts/build-kamera.py`
  rechnet das für jede Szene (`strich_nah` in `project/kamera/regeln.json`).
* **Liniendicken eines Bilds passen zusammen** (entschieden am 25. 12. 2026):
  Umrisse von Figuren und Dingen, die gleich weit weg sind, haben dieselbe
  Dicke, Linien darin rund zwei Drittel davon. Kleine Dinge bekommen keine
  dickeren Linien als große. Werte für Metaphern in [`EFFEKTE.md`](EFFEKTE.md).
* Figur und Dinge werden in ihrer Geometrie vergrößert, nicht als Bild: die
  Figur im Maß 1,44 (`figur(k=1.44)` in `scripts/build-ausdruck.py`), die Dinge
  mit `scripts/build-dinge.py --video <ordner>`. Ein Bild auf das Doppelte zu
  skalieren verdoppelt alle Striche.
* Schatten nur hart versetzt, 12 px nach rechts unten, Tinte, ohne Unschärfe.
* Keine schwarzen Massen: linke Seitenflächen über 12 px im Bild tragen das
  Punktraster (Abstand 6 px, Punkt 1,3 px, nicht verdoppelt), Dünnes wird
  Linie, Stapel zeigen höchstens drei Lagen, Tinte als Fläche höchstens 8 %
  des Bildes ([`DINGE.md`](DINGE.md)). Darunter ist Schwarz erwünscht
  (entschieden am 26. 12. 2026): Maschinen, Werkzeuge und das Ding, um das es
  geht, sind öfter ganz in Tinte, wenn es natürlich aussieht, und eine offene
  Tür, hinter der nichts zu sehen ist, ist schwarz.
* In einer Kamerafahrt wächst das Punktraster mit der Fläche, damit es nicht
  über sie gleitet; sein Abstand liegt dabei zwischen 6 und 12 px, beim
  lichten Raster des Teppichs doppelt so weit. Beim
  Hineinfahren kommen am Halt die Punkte dazwischen dazu, beim Herausfahren
  fallen sie mit dem ersten Bild weg; ob eine Seitenfläche Tinte oder Raster
  trägt, wechselt im selben Bild (entschieden am 17. 12. 2026).
* Tiefe: Bewegt sich eine Figur oder Fläche vor einem Grund ähnlicher
  Helligkeit, trägt sie einen harten Schatten. Sonst trägt nur die Fläche einen
  Schatten, um die es gerade geht.

## 5 Schrift

| Rolle | Schrift | Größe |
| --- | --- | --- |
| Titel | Zilla Slab Bold | 96–136 px |
| Zwischentitel | Zilla Slab Bold | 64 px |
| Text | Inter Regular, Zeilenabstand 1,4 | 32 px |
| Text auf einer Karte | Inter Regular, Zeilenabstand 1,4 | 40 px |
| Text der Zusammenfassung | Inter Regular | 52 px |
| Bezeichnung | Space Mono Bold, Versalien, Sperrung 0,12 em | 28 px |
| Bezeichnung über Ding oder Figur | Space Mono Bold wie oben | 32 px |
| Bezeichnung auf einer Karte | Space Mono Bold wie oben | 28 px |
| Untertitel | Inter Regular, Weiß auf Schwarz | 40 px |

* Kleinste Schrift: 28 px (gesetzt am 26. 12. 2026). Füllt der Film ein
  Telefon im Querformat (390 Punkte hoch), sind das rund 10 Punkte; 24 px
  wären knapp 9. Ausgenommen sind Aufschriften, die zu einem Ding gehören und
  nichts erklären. `pruefe-video-werte.py` hält die Maße dagegen.
* Karten, Bezeichnungen im Bild und Zusammenfassung sind größer als Tabelle und
  Grafik, damit sie auf dem Telefon lesbar bleiben (entschieden am 24. 12. 2026).
* Titel als Satz mit Satzpunkt. Untertitel höchstens zwei Zeilen zu je
  42 Zeichen; so stehen sie in der Datei, und so blendet der Abspieler sie ein
  (Abschnitt 2).
* Im Bild stehen nur Stichworte und Zahlen: Titel, Zwischentitel,
  Bezeichnungen, Zahlen und kurze Listen. Ganze Sätze des Sprechers stehen nur
  im Untertitel, sonst liest man sie zweimal (entschieden am 17. 12. 2026).
  Einzige Ausnahme ist die Zitatkarte (siehe unten, entschieden am
  24. 12. 2026).
* Listen und Text stehen auf einem weißen Blatt mit Kante und Schatten
  (Abschnitte 3 und 4). Schrittzahlen weiß auf Schwarz.
* Ein Marker liegt an einem Stichwort oder an einem Wert, nie an einem ganzen
  Satz. Er ist die eine grüne Stelle des Bildes: Trägt ein Ding das Grün,
  steht im Text kein Marker.
* Balken und andere Flächen einer Grafik sind weiß mit Kante, nie grün; der
  Marker sitzt am Wert.
* Tabelle (entschieden am 17. 12. 2026): Linien wie im Design-System. Kopf in
  Space Mono 28 px in Versalien, Linie 3 px unter dem Kopf, Haarlinien 2 px
  zwischen den Zeilen, keine senkrechten Linien, auf einem Blatt mit Kante
  und Schatten. Felder sind Stichworte in Inter 32 px in einer Zeile; ein
  Prüfzeichen steht in Tinte allein in seinem Feld, ein offenes Feld ist
  gestrichelt.
* Balkenbild (entschieden am 17. 12. 2026): waagerechte Balken auf einem
  Blatt, die Bezeichnung in Space Mono 28 px darüber, der Wert in Inter
  32 px rechts daneben, mit Tausenderpunkt.
* Gestapelter Balken (entschieden am 17. 12. 2026): ein waagerechter Balken
  aus Abschnitten auf einem Blatt, jeder weiß mit Kante, ein offener Abschnitt
  gestrichelt. Die Bezeichnungen in Space Mono 28 px hängen an Leitlinien
  unter dem Balken wie eine Treppe; eine Bezeichnung rückt eine Zeile tiefer,
  wenn sie sonst die Leitlinie eines späteren Abschnitts schneiden würde. Auf
  Wunsch steht der Wert in Inter 32 px hinter der Bezeichnung. Der Marker sitzt
  an der Bezeichnung (oder am Wert), nie auf der Fläche.
* Liniendiagramm (entschieden am 17. 12. 2026): Achsen links und unten (2 px),
  höchstens drei Linien in 3 px mit spitzen Ecken, ohne Punkte, die
  Bezeichnung in Space Mono 28 px am Ende jeder Linie. Unter der Achse stehen
  nur die Zeitpunkte, die zählen, die Einheit steht über dem Achsenfeld, eine
  Skala mit Zahlen gibt es nicht. Nur der Wert, der zählt, steht in Inter
  32 px über seinem Punkt (ein Quadrat in Tinte) und trägt den Marker.
* Blatt mit Formen (entschieden am 24. 12. 2026): sieben weitere Grafiken auf
  einem Blatt mit Kante und Schatten, Bezeichnungen in Space Mono 28 px,
  Stichworte in Inter 32 px in einer Zeile.
  Zeitstrahl: Achse 3 px, je Station eine Leitlinie 2 px, die Zeit darüber,
  das Stichwort darunter als Treppe wie beim gestapelten Balken, ein offenes
  Ende gestrichelt. Vier-Felder-Matrix: Achsen links und unten 2 px, Teilung
  gestrichelt, Pole als Bezeichnung, in jedem Feld ein Stichwort.
  Gegenüberstellung: zwei Blätter gleicher Größe, Kopf mit Linie 3 px, Zeilen
  auf gleicher Höhe mit Haarlinien. Prüfliste: je Punkt ein Kästchen (40 px,
  Kante 3 px) und ein Stichwort, ein Haken in Tinte, höchstens ein Kästchen
  grün. Treppe: Stufen weiß mit Kante auf einer Grundlinie, in jeder Stufe
  ihre Schrittzahl, die Bezeichnung darüber. Netz: Knoten sind Bezeichnungen
  im Kasten (Kante 2 px), Kanten laufen von Kasten zu Kasten, gestrichelt
  heißt: fehlt noch. Bildschirmfenster: ein Blatt mit Kopfzeile, Felder mit
  Bezeichnung, ein Feld ohne Wert gestrichelt, der Knopf ist die Handlung und
  darf das Grün tragen. Flächen sind weiß mit Kante; das Grün trägt der Marker
  an einem Stichwort, das eine Kästchen oder der Knopf.
* Drei Karten (entschieden am 24. 12. 2026) sind das ganze Bild einer Szene
  ohne Bühne, links an der Satzkante (120 px), in der Höhe mittig wie die
  Rahmenkarten. Begriffskarte: die Bezeichnung „Begriff“ in Space Mono 28 px,
  der Begriff in Zilla Slab 128 px mit einer Linie 3 px darunter, bis zu zwei
  Zeilen in Inter 52 px. Zahlkarte: Bezeichnung, die Zahl in Zilla Slab
  240 px, eine Zeile in Inter 52 px. Zitatkarte: ein weißes Blatt mit Kante
  und Schatten, das Zitat in bis zu zwei Zeilen Zilla Slab 80 px, darunter
  eine kurze Linie und die Herkunft als Bezeichnung. Die Zitatkarte ist die
  entschiedene Ausnahme von „nur Stichworte im Bild“: Sie trägt einen kurzen
  Satz, der so gesagt oder geschrieben wurde, und nennt seine Herkunft; ein
  echtes Zitat hat eine Quelle, ein erfundenes gehört einer Figur des Films.
  Jede Karte trägt höchstens einen Marker.

## 6 Bewegung

Hausregel 30 gilt für Bildschirmoberflächen. Im Film gilt stattdessen:

* Hauskurve `cubic-bezier(.2, 0, 0, 1)`, eine Bewegung 400–600 ms, oder
  harter Schnitt. Einzige Ausnahme ist die Kamerafahrt mit 1000 ms
  (Abschnitt Übergänge).
* Eine Bewegung zur selben Zeit; die nächste beginnt, wenn die vorige steht.
* Jede Szene endet auf einem Standbild, das allein trägt.
* Ruhe höchstens 4 s (entschieden am 24. 12. 2026): Länger steht kein Bild ohne
  Änderung. Was die Zeit füllt, kommt aus der Sache: eine Geste, ein
  Wechsel des Ausdrucks, eine Karte, die kommt oder geht, eine Fahrt zum Ding,
  um das es geht. `scripts/pruefe-video.py` meldet längere Ruhe als Hinweis.
* Kein Federn, Pulsieren, Wackeln, keine Überblendung. Ausgenommen sind die
  Figur (nächster Punkt), die Regung im Stand der Wesen und Tiere, das
  Leben im Hintergrund (unten) und ein Spezialeffekt.
* Spezialeffekte (entschieden am 25. 12. 2026) sind normale Szenen und kommen
  im Film so oft vor, wie sie passen (Abschnitt 7, Metaphern). Ein Effekt
  bricht die Regeln dieses Abschnitts mit Absicht. Was er darf und wie eine
  Szene ihn aufruft: [`EFFEKTE.md`](EFFEKTE.md).
* Ausnahme nur für die Hausfigur (entschieden am 16. 12. 2026): mildes
  Stauchen und Nachschwingen, höchstens 5 Prozent. Bewegungen der Figur sind
  Posenfolgen in [`project/bewegung/`](project/bewegung/), mit Kurven und
  Grenzen in `regeln.json`; `scripts/build-bewegung.py` zeichnet jedes Bild
  und prüft sie. Stand: experimentell.
* Die Figur bewegt sich nach [`FIGUR.md`](FIGUR.md), Abschnitte Bewegung und
  Ausdruck und Gestik. Ein Wechsel des Ausdrucks ist eine Bewegung wie jede
  andere.
* Regung im Stand der Figur (entschieden am 24. 12. 2026): Wer stillsteht,
  blinzelt; mit `"regung": "hoert"` nickt die Figur beim Zuhören, mit
  `"spricht"` schwächer beim Reden. Das zählt nicht als Bewegung, wie die
  Regung der Wesen (unten). Takte in `project/kamera/regeln.json`
  (`figur_im_stand`), Regeln in [`FIGUR.md`](FIGUR.md), Haltung in einer Szene.
* Fabelwesen bewegen sich nach [`WESEN.md`](WESEN.md), Abschnitt Bewegung,
  ohne die Ausnahme der Figur. Fabelwesen und Tiere tauchen aus dem Boden auf,
  wo genug freie Fläche der Bühne um sie liegt, nie von der Seite; wo es
  passt, kommt, wer fliegt oder hängt, von oben; der Yeti steht hart da
  (entschieden am 18. 12. 2026). In einer Szene stehen sie unter `wesen` und
  `tiere` (`scripts/build-kamera.py`), im Maß der Figur mit den Strichen der Szene.
* Regung im Stand (entschieden am 18. 12. 2026): Fabelwesen und Tiere regen
  sich, solange sie stehen. In kurzen Stößen tun sie, wofür sie bekannt sind
  (der Gorilla trommelt, der Vogel flattert, der Hund wedelt), wenige Schläge
  im Rhythmus auf der Hauskurve, dann Ruhe; Wesen blinzeln dazwischen. Die
  Regung zählt nicht als Bewegung: Sie darf neben einer anderen Bewegung und
  in den 33 Bildern Stand am Ende einer Szene laufen. Abstand zu den eigenen
  Bewegungen des Wesens 6 Bilder. Takt je Wesen und Tier in
  [`WESEN.md`](WESEN.md) und [`TIERE.md`](TIERE.md), Abschnitt Regung im
  Stand; `scripts/build-kamera.py` legt sie in die Szene und nennt ihre
  Kästen in der Bilddatei, `scripts/pruefe-video.py --regung` spart sie in der
  Bewegungsmessung aus.
* Leben im Hintergrund (entschieden am 21. 12. 2026), nur auf Wunsch je Szene
  und höchstens zwei: Geräte leben leise in Schlägen (Bildschirm, Wanduhr,
  Server, Waschmaschine), draußen weht der Wind in leichten Böen, die
  nacheinander durch das Bild ziehen (Bäume, Gras, Fahne). Ein Schlag oder eine
  Böe liegt nur, wo sonst nichts läuft, und nie in der Kernaussage der Szene;
  Läufe in [`DINGE.md`](DINGE.md), Wind in [`ORTE.md`](ORTE.md).
  `scripts/build-kamera.py` legt sie und nennt ihre Kästen wie die der Regung.
* Kamera: Bildgrößen sind feste Stufen, jede wird neu gezeichnet statt
  vergrößert, die Striche wachsen gemeinsam und langsamer (Abschnitt 4). Eine Fahrt ist eine Bewegung wie
  jede andere; während sie läuft, steht die Figur. Zwischen Halbtotale (2) und
  Halbnah (4) liegen `gruppe` (2,8: zwei oder drei Personen mit ihrem Ding) und
  `naeher` (3,6: eine Person mit ihrem Ding). Mit `versatz` rückt die Kamera
  ihre Motive neben eine Karte (entschieden am 24. 12. 2026). Geteiltes Bild
  (entschieden am 24. 12. 2026): Zwei Bühnen stehen nebeneinander, etwa zwei
  Orte zur selben Zeit. Eine Szene nennt mit `geteilt` eine zweite Szene;
  mit ihrem Stichwort wird in der Mitte eine Trennlinie in Tinte (3 px) von
  oben gezogen, nach 9 Bildern Stand öffnet sich die zweite Hälfte von oben
  (je 15 Bilder); was danach erscheint, wartet weitere 9 Bilder. Die Motive
  beider Szenen rücken um 480 px in ihre Hälfte.
  Die zweite Szene steht und lebt nur im Stand, Stimme, Bewegungen und
  Einblendungen gehören der ersten. Zusammen gelten die Grenzen eines Bildes:
  höchstens drei Figuren, ein Fabelwesen, eine grüne Stelle; Figuren halten
  48 px Abstand zur Trennlinie, eine Einblendung liegt ganz in einer Hälfte.
  Probe `project/kamera/geteilt.json`. Stufen, Anschnitt und
  Prüfungen in [`project/kamera/regeln.json`](project/kamera/regeln.json),
  `scripts/build-kamera.py` zeichnet jedes Bild und prüft. Stand:
  experimentell.
* Dinge reagieren, die Figur aus dem Baukasten hält nichts (in Motiven greift
  sie, [`FIGUR.md`](FIGUR.md), Haltungen): Ein Ding wechselt seinen Zustand
  auf der Hauskurve in 500 ms. Ein Wechsel ist eine Bewegung wie jede andere
  ([`DINGE.md`](DINGE.md), Abschnitt Zustände). Stand: experimentell.
* Text und Grafik erscheinen auf der Hauskurve in 500 ms, eins nach dem
  anderen (entschieden am 17. 12. 2026). Eine Zeile steigt aus ihrer Zeile
  (an der Zeilenkante abgeschnitten), ohne Deckkraft. Blätter und
  Schrittzahlen öffnen sich von oben nach unten, Marker wachsen von links nach
  rechts, Linien werden gezogen, Balken wachsen von ihrer Grundlinie.
* Zahlen stehen mit ihrem Wert da und zählen nicht hoch: Ein Zwischenwert
  wäre eine Zahl, die es nicht gibt. Untertitel wechseln hart.
* Übergänge (entschieden am 17. 12. 2026): Liegt das nächste Motiv auf
  derselben Bühne, fährt die Kamera dorthin. Zu einer anderen Bühne wird hart
  geschnitten, ausgenommen die Übergänge mit Zweck (nächster Punkt). Ein neuer Teil beginnt mit der Kapitelkarte aus Schrittzahl und
  Zwischentitel. Während einer Fahrt bleibt das Grün beim alten Motiv, bis die
  Kamera steht.
* Eine Fahrt dauert 1000 ms auf der Hauskurve (entschieden am 17. 12. 2026).
  Sie bewegt das ganze Bild; mit 500 ms legte die Hauskurve 80 % des Weges in
  den ersten 200 ms zurück, und der Wechsel wirkte gehetzt.
* Übergänge mit Zweck (entschieden am 18. 12. 2026): Statt des harten
  Schnitts zu einer anderen Bühne darf ein Übergang aus dem Zeichentrick
  stehen, sparsam: höchstens 3 je Film und höchstens 1 je Teil. Jeder hat
  einen festen Zweck und steht nur für ihn:

  | Übergang | Zweck | Ablauf |
  |---|---|---|
  | Zoom durch das Motiv | hinein in ein Ding | Fahrt 4,5-fach ins Grün (30 Bilder), 9 Bilder Stand, Schnitt, die nächste Bühne fährt aus der Nähe auf (30) |
  | Übersicht | zwei Orte oder Akteure in Beziehung | Fahrt hinaus, bis beide Bühnen als Blätter mit hartem Schatten nebeneinander liegen (30), 9 Stand, Fahrt hinein (30) |
  | Blende, eckig | Gedanke endet auf seinem Ergebnis | Schwarz schließt sich als Quadrat auf das Grün (15), hält es 12 Bilder in einem Fenster von 300 px, schließt ganz (9), 6 Bilder Schwarz, öffnet sich am Ziel der nächsten Bühne (15) |
  | Blende, rund | wie eckig, auf eine Figur oder ein Wesen | wie die eckige, als Kreis: rund, weil Menschen rund sind (HR 31) |
  | Vorhang | Zeitsprung, vorher und nachher | zwei schwarze Hälften schließen sich zur Mitte (15), 9 Bilder Schwarz, öffnen sich über der nächsten Bühne (15) |
  | Wischen | Vergleich, Gegenüberstellung | ein schwarzes Band von 360 px zieht von links über das Bild, dahinter steht die nächste Bühne (24) |
  | Schieben | von Station zu Station in einem Ablauf | die Kamera schwenkt zur Nachbarbühne, ein schwarzer Steg von 64 px trennt beide (30) |
  | Rückblende | wie es früher war | das Frühere schiebt sich als Blatt mit Kante (3 px) und hartem Schatten (12 px) von links über das Bild (30); am Ende der Rückblende wird das Blatt nach links weggezogen (30) |

  Alle laufen auf der Hauskurve, ohne Deckkraft und ohne Unschärfe; Striche
  behalten ihre Stärke, das Raster wächst wie in jeder Fahrt. Schwarz ist
  hier eine Fläche des Übergangs und steht nur, solange er läuft. Während
  eines Übergangs spricht niemand und es erscheint nichts; das Grün bleibt
  bei der alten Bühne, bis die neue steht. Einblendungen, die am Ende der
  alten Szene noch stehen, gehören zu ihrem Bild: Sie bleiben stehen, bis der
  Übergang sie abdeckt, fahren mit der Kamera mit und gehen mit dem Blatt
  einer Rückblende. Die Rückblende (entschieden am
  24. 12. 2026) besteht aus zwei Übergängen, `blatt-zurueck` an der ersten
  Szene des Früheren und `blatt-vor` an der ersten Szene danach; beide
  zusammen zählen als ein Übergang, die Rückblende endet in ihrem Teil, in
  einer Rückblende beginnt keine zweite. Sie kommt ohne Schwarz aus: Das
  Blatt ist die Szene selbst. Wann das Frühere spielt, sagt eine Bezeichnung
  in der Szene („Ein Jahr zuvor“). Musterbogen: Artifact
  „Szenenübergänge“, Probe-Renderer in erklaervideos
  `animationssystem/uebergaenge/`. Stand: experimentell.
* Takt (entschieden am 17. 12. 2026): Eine Bewegung beginnt 4 Bilder vor ihrem
  Stichwort im Sprechertext und wartet, bis die vorige steht. Wortzeiten und
  Pausen kommen aus der Vertonung. In einer Szene unter `project/kamera/` nennt
  eine Spur das Stichwort statt des Bildes, `scripts/build-kamera.py` rechnet
  den Takt und prüft ihn.
* Klang (entschieden am 17. 12. 2026): Klänge erklingen nur in Sprechpausen.
  Begleitet ein Klang den Wechsel eines Dings, wechselt das Ding mit dem Ende
  des Satzes, und der Klang setzt in der Pause danach ein. Der nächste Satz
  wartet, bis der Klang 30 dB leiser ist als beim Einsatz. Dafür wird die
  Aufnahme in der Mitte der Satzpause geteilt und die Pause gedehnt; gekürzt
  wird eine Pause nie. Auch ein Motiv kann einen Klang und ein Geräusch tragen
  ([`EFFEKTE.md`](EFFEKTE.md), Klang). Welcher Klang zu welchem Ereignis gehört, legt die
  Klangbibliothek der Serien fest.
* Hintergrundmusik (entschieden am 26. 12. 2026): Unter jedem Film läuft
  ein Swing auf dem Becken eines Jazz-Drumsets, 168 Viertel je Minute wie das
  Intro. Er gibt den Takt vor: Jeder Schnitt und jeder Satzanfang liegt auf
  einem Viertel (7 Viertel sind 75 Bilder); dafür wird eine Pause gedehnt, nie
  gekürzt (`"raster": true` im Block `stimme`). Auch der Höhepunkt eines
  Motivs fällt auf ein Viertel ([`EFFEKTE.md`](EFFEKTE.md), Auf dem Takt).
  Schlägt dort etwas auf, fällt ein einzelner Schlag des Drumsets dazu, ohne
  Wirbel und ohne Tusch; unter der Stimme bleibt er zurück.
  Lautheit gegen die Stimme:
  allein −7 LU, unter der Stimme −17, unter einem Zitat −12,5, weit weg −20,
  unter einer Frage −22 und nur Hi-Hat und Bassdrum, im Abspann −5. Mindestens
  einmal je Film schweigt sie ganz, vor der wichtigsten Pointe; die Stelle legt
  die Regie fest. In Intro und Outro
  schweigt sie, unter einem Klang der Bibliothek sinkt sie um 6 dB. Die Regel
  „Klänge nur in Sprechpausen“ gilt weiter für die Klänge der Bibliothek. Die
  Musik setzt das Werkzeug der Serien für jeden Film neu.
* Stille zwischen Szenen (entschieden am 17. 12. 2026): Nach dem letzten
  Wort, Klang oder Ereignis steht die Szene 33 Bilder (1,1 s) als Standbild.
  Die Stimme der nächsten Szene beginnt frühestens mit Bild 18 (0,6 s).
  Zwischen zwei Szenen ist es so 1,7 s still. Gemeint ist die Stimme, die
  Hintergrundmusik läuft weiter.
* Kapitelkarte (entschieden am 17. 12. 2026): Schrittzahl und Zwischentitel
  stehen links an der Satzkante in einer Zeile, mittig über den Untertiteln.
  Die Schrittzahl öffnet sich von oben. Nach 9 Bildern Stand wie auf den
  Rahmenkarten steigt der Zwischentitel aus seiner Zeile, dann
  steht die Karte 33 Bilder wie jedes Szenenende: 72 Bilder
  (2,4 s). Ohne die Pause las die Prüfung fertiger Videos Zahl und Titel als
  eine Bewegung. Auf der Karte stehen kein Untertitel und keine
  Fortschrittsleiste, davor und danach wird hart geschnitten. Zwischen zwei
  Teilen sind es so 4,1 s ohne Stimme.
* Rahmen (entschieden am 17. 12. 2026): Jeder Film hat denselben Rahmen:
  Titel, Leitfrage, Teile, Zusammenfassung, Abspann. Die Abfolge der Teile
  legt jede Serie in ihrer Erzählstruktur fest. Stellt sich die Leitfrage in
  der Geschichte von selbst, entfällt ihre Karte (SPRACHE.md 1). Titel, Leitfrage,
  Zusammenfassung und Abspann sind Rahmenkarten: Jede Zeile kommt mit einer
  eigenen Bewegung, zwischen zwei Bewegungen stehen 9 Bilder (0,3 s), zuletzt
  wächst der Marker, dann steht die Karte 33 Bilder. Ohne die Pause liest die
  Prüfung fertiger Videos die Zeilen als eine einzige lange Bewegung. Auf
  Rahmenkarten steht keine Fortschrittsleiste, auf stillen auch kein
  Untertitel.
* Intro (entschieden am 25. 12. 2026): Vor dem Titel läuft das Intro der Marke
  als fertiger Film mit eigenem Ton. Die lange Fassung (515 Bilder, 17,2 s)
  steht vor der ersten Folge einer Serie, die kurze (215 Bilder, 7,2 s) vor
  allen anderen. Der rote Faden ist das grüne Quadrat, der Schlusspunkt der
  Wortmarke. Nur im Intro gelten andere Regeln: mehrere Bewegungen zugleich,
  schnelle Schnitte, runde Dinge, Bild im unteren Fünftel, für wenige Bilder
  auch eine zweite grüne Stelle. Farben, harte Kanten und der Verzicht auf
  Deckkraft, Unschärfe und Verläufe bleiben. Die Prüfung fertiger Videos spart
  die Strecke aus, sie wird angesehen.
* Outro (entschieden am 25. 12. 2026): Nach dem Abspann läuft das Outro der
  Marke als fertiger Film mit eigenem Ton (149 Bilder, 5,0 s). Es bringt die
  Wortmarke und „Gute digitale Dienste.“, dann schließt sich das Schwarz als
  hartes Quadrat um den grünen Punkt. Es gelten die Ausnahmen des Intros, dazu
  die schwarze Vollfläche am Schluss; abgeblendet wird nicht.
* Titel und Abspann sind still (entschieden am 17. 12. 2026): Auf das Intro
  folgt der Titel ohne Klang (geändert am 25. 12. 2026, vorher mit Signet),
  der Abspann bleibt ebenfalls ohne Klang (geändert am 25. 12. 2026, vorher
  mit Outro-Klang), weil danach das Outro läuft. Der Titel nennt Reihe und Teil als Bezeichnung und das
  Thema als Titel mit Satzpunkt. Der Abspann zeigt mittig bis zu drei
  Bezeichnungen (Adresse, nächster Teil, bei veränderlichen Zahlen ihr Stand) in 40 px, ohne Grün, und entfällt ohne
  Zeilen. Nur ein Film ohne Outro trägt darüber die Wortmarke aus
  [`project/assets/nozilla-logo.svg`](project/assets/nozilla-logo.svg) mit
  „Gute digitale Dienste.“ Leitfrage und Zusammenfassung
  bleiben ohne Klang; spricht der Sprecher sie, steigt jede Zeile mit ihrem
  Stichwort. Die Zusammenfassung steht auf einem Blatt mit Schrittzahlen. In
  einer Langfassung aus mehreren Teilen entfallen Titel und Abspann der Teile,
  jeder Teil beginnt mit seiner Kapitelkarte.
* Gesprochene Leitfrage und Zusammenfassung (entschieden am 17. 12. 2026):
  Die Karte sieht aus wie die stille. Jede Zeile steigt 4 Bilder vor ihrem
  Stichwort, frühestens 9 Bilder nach der vorigen Bewegung, von oben nach
  unten; der Marker wächst 9 Bilder nach seiner Zeile, das Blatt der
  Zusammenfassung öffnet sich mit dem Schnitt. Die Karte trägt Stichworte,
  die ganzen Sätze stehen im Untertitel:
  Untertitel stehen dort wie in jeder Szene, auch wenn die Leitfrage so
  zweimal zu lesen ist. Der Sprechertext
  beginnt mit der Frage oder dem ersten Punkt; ein Rückblick gehört in die
  Szene davor. Bleibt die Karte länger als 1 s ohne Zeile, während gesprochen
  wird, meldet `scripts/build-kamera.py` einen Hinweis. Titel und Abspann
  bleiben still.
* Einblendungen (entschieden am 17. 12. 2026): Karten und Stichworte stehen
  über der gezeichneten Szene, nicht in ihr. Eine Szene unter
  `project/kamera/` nennt für jede Einblendung Art (Bezeichnung, Karte, Zeile,
  Schritt, Linie), Text, Ort im Bild oder das Ding, über dem eine Bezeichnung
  steht, und ihr Stichwort; `scripts/build-kamera.py` setzt sie im Takt wie
  jede Bewegung. Sie liegen in der freien Fläche, überdecken einander nicht
  und erscheinen nie während einer Fahrt. Solange sie stehen,
  verdecken sie keine Figur und kein Ding, auch nicht nach einer Fahrt oder
  wenn eine Figur unter sie geht. Ein Marker wächst 9 Bilder nach dem Erscheinen in einer zweiten
  Bewegung; trägt ein Ding das Grün, steht in der Einblendung kein Marker.
  Eine Einblendung kann wieder gehen (`geht`, entschieden am 24. 12. 2026): Sie
  schließt sich, wie sie kam, in 500 ms, frühestens wenn sie samt Marker steht.
  Was mit demselben Stichwort geht, geht gemeinsam; danach ist ihr Platz frei.
  Eine Karte steht so lange, wie ihr Gedanke dauert.
  Eine Bezeichnung an einem Ding fährt nicht mit: Solange sie steht, fährt die
  Kamera nicht. Eine Bezeichnung kann auch an einer Figur
  stehen, als Name oder Rolle über ihrem Kopf (entschieden am 23. Dezember
  2026): Die Figur steht oder sitzt dann schon und bleibt bis zum Ende der
  Szene an ihrem Platz; ein Zeichen steht nicht an einer Figur. Eine Zeile ist ein Zwischentitel, wahlweise mit
  Schrittzahl wie auf der Kapitelkarte; Listen und Text stehen auf einer Karte
  (Abschnitt 5). Eine Szene ohne Bühne ist eine Fläche nur mit Einblendungen.
* Tabelle und Balkenbild sind Einblendungen (entschieden am 17. 12. 2026). Das
  Blatt öffnet sich von oben; jeder Teil steht mit dem Blatt oder erscheint
  mit seinem eigenen Stichwort, eins nach dem anderen: ein Kopf, eine Spalte,
  eine Zeile, ein Feld oder ein Balken. Ein Feld steigt in seiner Zelle,
  Balken wachsen von ihrer Grundlinie, ihr Wert steht hart, wenn der Balken
  steht. Balken ohne eigenes Stichwort wachsen gemeinsam 9 Bilder nach dem
  Blatt. Der Marker sitzt an einem Feld oder an einem Wert und wächst 9 Bilder
  nach seinem Teil. Spaltenbreiten und Balkenlängen rechnet
  `scripts/build-kamera.py` aus den gemessenen Zeichenbreiten
  (`project/fonts/zeichenbreiten.json`), der Film zeichnet nur.
* Gestapelter Balken und Liniendiagramm sind Einblendungen wie das Balkenbild
  (entschieden am 17. 12. 2026). Abschnitte wachsen von links nach rechts, jeder
  mit seinem Stichwort oder gemeinsam 9 Bilder nach dem Blatt; ihre Bezeichnung
  steigt mit. Ein Wechsel ist ein eigener Schritt, wenn alle Abschnitte stehen:
  Die Abschnitte gleiten in 15 Bildern auf ihre neuen Werte, der Maßstab
  bleibt, ein Wert 0 nimmt einen Abschnitt heraus (seine Bezeichnung geht hart,
  er kommt nicht zurück). Eine Linie wird gezogen, Schritt für Schritt bis zu
  einem Punkt; der Wert am markierten Punkt steht hart, wenn die Linie ihn
  erreicht, der Marker wächst 9 Bilder später. Nichts pulsiert und nichts
  zählt hoch.
* Ein Blatt mit Formen ist eine Einblendung wie die Tabelle (entschieden am
  24. 12. 2026): Das Blatt öffnet sich von oben, jeder Teil steht mit dem Blatt
  oder erscheint mit seinem eigenen Stichwort, eins nach dem anderen. Ein
  Stichwort steigt in seiner Zeile oder seinem Feld, Linien werden gezogen
  (die Achse des Zeitstrahls bis zur Station, die Kante eines Netzes, der
  Haken der Prüfliste), Stufen wachsen von der Grundlinie, ihre Schrittzahl
  steht hart, wenn die Stufe steht; das zweite Blatt der Gegenüberstellung
  öffnet sich mit seinem Stichwort. Der Marker oder das grüne Feld wächst
  9 Bilder nach seinem Teil. Maße, Lagen und das Bild jeder Form rechnet
  `scripts/formen.py` für `scripts/build-kamera.py`, der Film zeichnet nur
  Linie, Feld und Text.
* Begriffs-, Zahl- und Zitatkarte (entschieden am 24. 12. 2026) bauen sich
  von oben nach unten auf, jede Zeile mit ihrem Stichwort: Die Bezeichnung
  steigt mit dem Schnitt, der Begriff steigt, während seine Linie gezogen
  wird, die Zahl steigt mit ihrem Wert und zählt nie hoch, die Zeilen
  steigen einzeln. Das Blatt des Zitats öffnet sich von oben, seine Zeilen
  steigen, die Linie wird mit der Herkunft gezogen. Der Marker wächst
  9 Bilder nach seiner Zeile.

## 7 Menschen und Szenen

* Menschen sind die Hausfigur im Maß 1,44 (Szenenmaß 0,72 × 2), Umriss
  2,5 px. Menschen rund, Dinge eckig (HR 31). Höchstens drei Figuren je Bild,
  keine grün; ein Fabelwesen zählt mit, höchstens eines je Bild. Je
  Person genau ein Merkmal über das Feld `aussehen` (Frisur, Kopfbedeckung,
  Bart, Brille …), keine Kleidung ([`FIGUR.md`](FIGUR.md), „Aussehen“).
* Tiere nach [`TIERE.md`](TIERE.md): rund wie die Figur, Vorlagen in
  `project/assets/tiere/`. In einer Szene unter `project/kamera/` steht ein
  Tier unter `tiere` mit Auftritt, Grün und Abgang wie ein Fabelwesen (aus
  dem Boden, wer fliegt, wo es passt, von oben) und zählt zu den
  drei Figuren je Bild (`scripts/build-kamera.py`, Probe
  `project/kamera/tiere.json`).
* Fabelwesen nach [`WESEN.md`](WESEN.md), Vorlagen in `project/assets/wesen/`:
  Ein Wesen verkörpert eine Situation, ein Gefühl oder eine Eigenschaft von
  Menschen, um die es gerade geht, fein dosiert und nie als Schmuck
  (entschieden am 17. 12. 2026). Ein Film zeigt ein bis zwei Wesen, keines,
  wenn keine Stelle eines trägt (entschieden am 17. 12. 2026). Ein Motiv, in dem
  ein Tier oder Wesen die Hauptsache ist ([`EFFEKTE.md`](EFFEKTE.md)), zählt mit.
* Regie (entschieden am 25. 12. 2026, geschärft am 27. 12. 2026): Der Alltag
  führt ein, die Fantasie erklärt. Die Fassung vom 27. 12. gilt für Szenen, die
  von da an entstehen; vorhandene Szenen und Szenentexte bleiben.
  * Einstieg: Der Film beginnt mit einer eher langweiligen Alltagsszene, in der
    das Problem oder das Thema vorgestellt wird. Nichts darin ist fantastisch.
  * Wechsel: Ein Ding aus dieser Alltagsszene kippt und führt in die Fantasie,
    etwa ein Aktenstapel, der zum Gebirge wird. Der Übergang ist damit
    begründet und wird zum Erkennungszeichen der Filme.
  * Danach überwiegen Metaphern, Nahaufnahmen, quirlige Landschaften und
    fantastische Gegenstände, sofern sie zur Sache passen. Ein Motiv trägt den
    Satz, sonst bleibt es weg.
  * Menschen sind Collagefiguren aus gerasterten Fotoschnipseln, im Alltag wie
    in der Fantasie ([`COLLAGE.md`](COLLAGE.md), entschieden am 2. 1. 2027 für
    neue Szenen). Gezeichnet bleiben Figuren unter 200 Bildpunkten und Figuren
    in Räumen schräg von oben. Orte sind immer gezeichnet.
  * Strahlen als Höhepunkt (Motiv 653 oder `strahlenkranz`) stehen in höchstens
    einer Folge je Serie. Sonst entsteht der Höhepunkt aus dem Leitbild der
    Folge (entschieden am 2. 1. 2027).
  * Zahl und Schild im Motiv nennen, was der Satz nennt. Lässt sich die
    Aufschrift nicht ändern und passt sie nicht, trägt ein anderes Motiv oder
    eine Handlung den Satz (entschieden am 2. 1. 2027).
  * Verhältnis: Höchstens etwa ein Fünftel der Szenen zeigt Alltag, also einen
    Ort ohne Motiv: der Einstieg, ein bis zwei kurze Rückkehren und der
    Schluss. Zurück geht es nur, wenn der Text wieder beim Problem oder bei der
    Sache selbst ist. Titel, Leitfrage, Zusammenfassung und Abspann zählen
    nicht mit.
  * Keine Halbtotale, in der Figuren nur dastehen. Wer im Bild ist, tut etwas,
    das die Aussage zeigt; sonst zeigt die Szene das Ding oder ein Motiv.
  * Nie zwei Innenräume hintereinander, auch nicht zwei verschiedene.
    Dazwischen steht ein anderes Bild: ein Motiv, eine Szene im Freien, eine
    leere Bühne als Podest oder eine Fläche nur mit Einblendungen. Diese
    Bildarten sind gleichwertig; Podest und Fläche geben nach dichten Szenen
    Ruhe. Eine Kapitelkarte allein trennt zwei Innenräume nicht.
  * Leitbild: Eine Metapher kehrt im Film zwei- bis dreimal wieder und hat
    sich jedes Mal verändert, etwa erst das Problem, dann die Wendung, dann
    die Lösung. Dazu kommen einzelne Motive. Bei jeder Szene steht zuerst die
    Frage nach der Metapher, dann nach dem Ort; die Motive stehen in
    [`KATALOG-EFFEKTE.md`](KATALOG-EFFEKTE.md).
  * Das Surreale bricht öfter in den vertrauten Raum ein, statt nur daneben
    zu spielen: Motive der Art „Szene“ verändern den Ort, an dem die
    Geschichte steht.
  * Setzungen (27. 12. 2026, noch nicht einzeln bestätigt, rücknehmbar):
    Kehrt der Film in den Alltag zurück, bleibt dort etwas aus der Fantasie
    hängen. Das Leitbild ist am besten das Ding, das am Anfang gekippt ist.
    Zwei Szenen hintereinander haben nie dieselbe Einstellungsgröße.
    Rechtsbegriffe, Zahlen und Arbeitsschritte zeigt eine Nahaufnahme der
    Sache selbst, nicht eine Person, die darüber spricht.
  * Überspitzung darf drastisch sein und auch Figuren treffen: Sie werden
    verschluckt, gestapelt oder weggeweht und bleiben dabei unverletzt.
    Betroffene sind ausgenommen: Wer Hilfe sucht oder benachteiligt ist, wird
    nie zur Pointe.
  * Rechtsaussagen und Zahlen stehen nach einer Überspitzung noch einmal
    nüchtern im Bild, damit niemand die Pointe für die Regel hält.
  Regeln für das einzelne Motiv: [`EFFEKTE.md`](EFFEKTE.md), „Wann“.
* Szenen in der Isometrie 2 : 1 nach `FIGUR.md`, Abschnitt Bühne.
* **Ein Bild, eine Perspektive** (entschieden am 25. 12. 2026): Entweder ist
  alles isometrisch oder alles flach von der Seite gesehen, nie ein
  isometrischer Tisch in einer flachen Szene.
* **Keine Horizontlinie** (entschieden am 25. 12. 2026): Kein Strich quer
  durch das Bild als Boden, Figuren wirken darüber schwebend. Wer steht, steht
  auf einer Fläche, die im Bild endet (Podest, Platte, Straße, Tisch), oder
  frei auf dem Papier, dann alle auf derselben Höhe.
* **Wasser trägt ein Moiré** (entschieden am 25. 12. 2026): Meer, See und
  Becken sind weiß mit zwei Punktrastern, die sich überlagern und langsam
  wandern, oben eine Wellenlinie. Ausgenommen ist der Bach in der Platte
  ([`ORTE.md`](ORTE.md)), er bleibt Papier.
* Wiederkehrende Bühnen als Orte nach [`ORTE.md`](ORTE.md) (Büro,
  Sitzungsraum, Beratungsraum, Kursraum, Teeküche, Keller, Bach mit
  Messstelle, Tal, Straße, Vereinsraum, Haus mit Vorplatz, Quartier von oben,
  Amt mit Schalter, Rathausplatz, Saal, Wohnzimmer, Empfang, Ausstellung,
  Bücherei, Werkstatt, Haltestelle, Schule mit Hof, seit dem 27. 12. 2026 auch
  Flur, Treppenhaus, private Küche, Weg, Wiese, Ufer, Strand, Garten,
  Nachbarschaft, Kreuzung, Gabelung, Markt, Ladenzeile, Festwiese, Schlucht,
  Klippe, Berg, Sportplatz, Bahnsteig, Wertstoffhof, Baustelle, Spielplatz,
  Freibad, Hof mit Stall, Sporthalle, Museum, Depot, Archiv, Jugendtreff,
  Höhle, Haus mit hellen Fenstern, Freitreppe, zwei Gärten, Park,
  Innenhof, Dach und Kellertreppe), mit Stimmung Tag, Abend, Regen, Nacht, Schnee
  oder Nebel, in Räumen auch dunkel (Licht aus); ein Ort trägt kein Grün
  (entschieden am 21. 12. 2026). In einem Raum geht das Licht hart aus und
  wieder an, auf Wunsch mit dem Lichtschalter neben der Tür; die Prüfung liest
  den Wechsel als Schnitt (ORTE.md, „Licht an und aus“, entschieden am
  21. 12. 2026).
* Was eine Figur sagt, fragt oder denkt, steht in einer Sprech- oder
  Gedankenblase an ihrem Kopf (`FIGUR.md`, „Sprech- und Gedankenblasen“;
  entschieden am 24. 12. 2026, vorher ausgeschlossen). Darin steht ein Zeichen,
  ein Bild aus dem Zeichensatz oder ein Stichwort mit höchstens drei Wörtern (`"sagt"`,
  `"denkt"` in `project/kamera/`), nie ein ganzer Satz des Sprechers. Höchstens eine Blase je Figur, eine nach der
  anderen. Eine Aussage ohne Person steht weiter als Karte mit Stichwort
  (Abschnitt 6).
* Gegenstände aus `project/assets/dinge/`, Zeichen aus `project/assets/`
  (`icon-*.svg`) und `project/assets/icons/` (`nz-*.svg`), nicht neu
  gezeichnet. Über der Szene steht ein Zeichen als Einblendung `zeichen`:
  quadratisch in drei Größen, Striche wie im Zeichensatz, ganz in Tinte,
  ohne grünen Punkt daneben (entschieden am 25. 12. 2026).
  Zeichen mit Schrift oder fremden Farben kommen nicht ins Bild
  (`project/kamera/regeln.json`, einblendungen.zeichen).

## 8 Sprechertext und Sprache

Erzählung, Witz, fachliche Prüfung und Prüfweg des Sprechertextes regelt
[`SPRACHE.md`](SPRACHE.md), die Wortlisten stehen in
[`sprache.json`](sprache.json) (entschieden am 18. 12. 2026). Kurz: Jemand,
der dabei war, erzählt in der ersten Person, je Serie eine eigene Person aus
der erzählten Organisation; ein kleiner Alltagsfall entgleist Schritt für
Schritt und findet seine Lösung, der Fachinhalt bleibt vollständig; der Text fließt wie erzählte Prosa, ohne abgehackte Reihen kurzer
Hauptsätze (im Mittel 10 bis 16 Wörter je Satz); der Ton ist durchgehend trocken,
der Witz kommt aus der Sache, nie über Menschen, nie angesagt oder kommentiert; jeder Fakt wird in einer getrennten Sitzung gegen
die Quelle geprüft; vor der Vertonung liest ein Kaltleser.

* Deutsch, direkt, kurze Verben statt Substantivketten. Anrede „Sie“ nur
  dort, wo die Stimme die Zuhörenden anspricht; die Geschichte steht in der
  ersten Person (entschieden am 28. 12. 2026, vorher dritte Person).
* Zahlen im Sprechertext ausgeschrieben, im Bild als Ziffern. In Untertiteln und
  Transkript stehen Jahreszahlen und Tage vor einem Monat als Ziffern
  („2. Februar 2025“), alle übrigen Zahlen als Wort.
* Geschlechtergerecht mit neutralen Formen und Paarformen, ohne Sonderzeichen.
  Das gilt für Sprechertext, Untertitel und Text im Bild. Begleittexte auf der
  Webseite (Titel, Kurztext, Kapitel) gendern mit Sternchen, wie die Webseite
  es vorgibt (entschieden am 17. 12. 2026).
* „…“ und ‚…‘, Halbgeviertstrich als Gedankenstrich und bei Spannen,
  geschütztes Leerzeichen vor Einheiten. Keine Emoji.
* „nozilla“ klein. „Gute digitale Dienste.“ mit Punkt.
* Stimme: ruhig, gelassen, trocken, natürlich, nicht gehetzt und nicht
  abgehackt. Nicht geduldig erklärend, nicht einfühlsam, ohne abgesenkten
  Vorleseton (`SPRACHE.md` Abschnitt 4, entschieden am 27. 12. 2026, vorher
  locker und zügig). Das Tempo kommt zuerst aus dem Text:
  ganze Sätze statt Satzfetzen, Kommas an Atemstellen, die Pausen zwischen den
  Sätzen werden nur gedehnt. Den Ton nie nachträglich strecken oder stauchen
  (entschieden am 17. 12. 2026).
* Trockener Humor: Die Stimme spricht eine Witzstelle wie jeden anderen Satz,
  ohne Lachen, hörbares Schmunzeln oder Kunstpause (`SPRACHE.md` Abschnitte 2
  und 4, entschieden am 25. 12. 2026).
* Modell und Einstellung: ElevenLabs v4 (`eleven_v4`), Sprache de, Stability
  0,5. Der Text jeder Szene beginnt mit den Marken des Grundtons. Eine Frage
  oder ein Zitat kann eigene Marken bekommen, danach stehen wieder die des
  Grundtons (entschieden nach Hörproben am 25. und 27. 12. 2026):

  | Modus | Wo | Marken |
  |---|---|---|
  | ruhig | Grundton | `[deep voice] [laid back] [calm, unhurried, dry, deadpan]` |
  | verdutzt | bei Fragen | `[deep voice] [puzzled] [casual, mildly baffled, deadpan]` |
  | plakativ | bei Zitaten | `[deep voice] [confident] [brisk, bold announcer delivery]` |

  `[deep voice]` steht vor jeder Markengruppe, auch nach einem Wechsel
  (entschieden am 25. 12. 2026). Die Lage schwankt je Aufnahme: Weicht eine
  Szene hörbar von den anderen ab, wird sie neu gesprochen, nicht
  umgerechnet. Das Modell hat keinen Regler für das Tempo, es ergibt etwa 160 Wörter pro
  Minute, Pausen eingerechnet. Die Marken stehen nur im Text für die Vertonung, nie im
  Sprechertext oder in den Untertiteln.
* Eingeführte englische Wörter und Fachbegriffe sind erlaubt, Denglisch
  („geupdatet“, „Prozess-Owner“) nicht (`SPRACHE.md` Abschnitt 4,
  entschieden am 24. 12. 2026).
* Englische Wörter werden englisch ausgesprochen, „Hackathon“ also
  [ˈhækəθɒn] (`SPRACHE.md` Abschnitt 4, entschieden am 24. 12. 2026).
* Ausgeschlossen: seamless, disruptiv, Synergie, innovativ, cutting-edge,
  empowern, orchestrieren, next level, ganzheitlich, nahtlos, State of the Art.
* Inhalt: Jede Aussage trägt eine Kennzeichnung `[Fakt Q-…]`, `[Vorschlag]`
  oder `[Fiktiv]`. Fakten verweisen auf eine Quelle im Quellenverzeichnis der
  Serie.
* Namen nach [`NAMEN.md`](NAMEN.md): Orte, Organisationen und Personen sind
  erfunden und kommen aus dem Pool; Vornamen 45 % weiblich, 45 % männlich,
  10 % offen, etwa 30 % international. Echt bleibt nur der erklärte
  Gegenstand; zeigt er echte Orte, nennt die Serie sie mit E-Nummer in
  `namen-ausnahmen.txt` (entschieden am 18. 12. 2026).

## 9 Prüfung

`scripts/pruefe-serie.py <serienordner>` misst je Serie: Farbwerte außerhalb
von Abschnitt 3, Verläufe und Unschärfe, Radien, Schriften,
Untertitel-Freizone, ausgeschlossene Wörter, Gendern mit Sonderzeichen,
Typografie, fehlende Kennzeichnungen, Sätze ab 25 Wörtern, abgehackte Reihen kurzer Sätze, Wortwahl nach
`sprache.json`, Quellen ohne Faktentabelle, Einblendungen über Deckkraft,
hochzählende Zahlen, Namen nach `NAMEN.md` und in Standbildern Tinte über 8 % sowie schwarze Flächen
dicker als 14 px. Fehler verstoßen sicher gegen diese Datei,
Hinweise sind zu prüfen und können mit einer Entscheidung der Serie bestehen.
`--alle <wurzel> --berichte <ordner>` prüft alle Serien und schreibt je Serie
einen Bericht.

`scripts/pruefe-video.py <video.mp4>` misst ein fertiges Video: Format und
Lautheit, fremde Farben, Zwischentöne als Fläche (Grau, Verlauf, Unschärfe,
Transparenz), Überblendungen, mehr als eine grüne Stelle, Dauer und Folge der
Bewegungen, Ruhe vor dem Schnitt, Ruhe über 4 s, Tinte, Untertitel im Bild, Freizone und
Sicherheitsrand (dort nur, was zu lesen ist; ein Ort darf hinein). Mit den Wortzeiten der Vertonung (`--woerter`) und der
Klangliste mit Einsatz und Ausklang bis 30 dB unter dem Einsatz (`--klaenge`)
prüft es, dass Klänge nur in Sprechpausen erklingen. Format, Lautheit, Farbe,
Zwischentöne, Überblendung, Grün und Klang sind Fehler, alles andere Hinweise
(entschieden am 17. 12. 2026); dazu kommen Untertitel im Bild als Fehler
(entschieden am 18. 12. 2026). Das Skript sieht, dass sich etwas bewegt, nicht
was: Posenfolgen der Hausfigur dürfen länger als 600 ms dauern. Die Zeit eines
Spezialeffekts spart es aus (`--regung`), sie wird angesehen. Nur auf Blitze
prüft es den ganzen Film, auch die Spezialeffekte: Wechselt ein Viertel des
Bildes oder mehr öfter als dreimal in der Sekunde zwischen Hell und Dunkel
(EFFEKTE.md), ist das ein Hinweis; blitzt es öfter als dreimal in der Sekunde
(hin und zurück), ist es ein Fehler, denn das kann Anfälle auslösen. Hub und
Häufigkeit folgen WCAG 2.3.1, die Fläche den Grenzwerten des Fernsehens
(ITU-R BT.1702). WCAG rechnet bei großer Darstellung schon mit kleineren
Flächen; kleine blinkende Stellen misst das Skript nicht, sie werden angesehen.
