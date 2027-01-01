# Metaphern und Spezialeffekte

Bilder, die eine Aussage als Metapher zeigen: ein Topf, der überkocht, eine Schere, die das Bild zerschneidet, ein riesiger Mauszeiger, ein
Erdbeben. Sie dürfen den Stil brechen, und ihre Wirkung ist eine Mischung aus Lachen, Staunen und Unbehagen. Im Film sind es ganz normale
Szenen (entschieden am 25. 12. 2026; vorher galt: höchstens einer je Film).

- Alle Namen, eine Zeile je Motiv: [`KATALOG-EFFEKTE.md`](./KATALOG-EFFEKTE.md)
- Ansehen und durchspulen: [Spezialeffekte im Portal](https://daimpad.github.io/nozilla-ci/ci/spezialeffekte.html)

## Wann

1. **Ein Film nimmt so viele, wie passen.** Es soll mehr geschehen als ein Haus oder ein Innenraum, in dem jemand sitzt. Bei jeder Szene
   steht deshalb zuerst die Frage: Welches Bild zeigt diese Aussage als Metapher? Erst danach kommt der Ort.
2. Der Alltag führt ein, die Fantasie erklärt ([`VIDEO.md`](./VIDEO.md) §7, Regie): Nach einem schlichten Einstieg im Alltag kippt ein Ding
   daraus in die Fantasie. Höchstens etwa ein Fünftel der Szenen zeigt Alltag, nie folgen zwei Innenräume aufeinander, und eine Metapher kehrt als Leitbild zwei- bis dreimal verändert wieder. Überspitzung darf auch Figuren treffen,
   sie bleiben unverletzt; Betroffene werden nie zur Pointe.
3. Das Motiv trägt den Satz. Der Katalog nennt zu jedem, wofür es steht. Passen mehrere, gewinnt das, das ohne Ton zu verstehen ist. Passt
   keines, bleibt es beim Ort, und die Lücke wird gemeldet.
4. Dasselbe Motiv kommt im selben Film nur dann ein zweites Mal, wenn es mit Absicht wiederkehrt, vor allem als Leitbild. Es hat sich dann
   verändert: ein anderer `ende` oder eine andere `variante`, wo der Katalog sie anbietet, sonst ein verwandtes Motiv aus derselben Bildwelt.
5. Der Szenenplan nennt jedes Motiv mit seinem Grund.
6. Eine Szene trägt höchstens einen Effekt. Zwei Szenen mit Motiv dürfen aufeinander folgen.
7. **Übergänge** sind wie bei jeder Szene möglich, mit zwei Ausnahmen: Nach einem Motiv, das selbst in die nächste Szene führt (`zu`), folgt
   sie direkt, ohne Übergang und ohne Kapitelkarte. Zoom und Übersicht stehen nicht an einem Bild, das ein Motiv gezeichnet hat: Sie schneiden
   das untere Fünftel ab, das ein Motiv nutzen darf.
8. **Laufende Witze** ziehen sich über eine Serie: `handwerker-1` bis `-4`, `wanderkabel`, `aktenstapel`, `leerer-stuhl`, `konfetti`.
   Jeder Film nimmt von einem Witz höchstens einen Teil, in der Reihenfolge; der vierte löst ihn auf und gehört in den letzten Film der Serie.

## Was er darf

Solange der Effekt läuft, gelten für sein Bild diese Regeln aus [`VIDEO.md`](./VIDEO.md) nicht: eine Bewegung zur selben Zeit, Dauer der
Bewegung, kein Pulsieren und Wackeln, Verlauf und Unschärfe (nur für Licht), schwarze Flächen und die freie Zone unten. Wo das Motiv es verlangt,
sind auch runde Dinge (Münze, Knopf, Torte), Gesichter und Beine an Dingen und Ziffern erlaubt, dazu ein Schlagschatten, wo er selbst das Motiv ist (`falscher-schatten`, `schattentheater`). Eine Figur trägt
Ausrüstung nur, wo das Motiv ohne sie nicht zu verstehen ist: der Raumanzug in `mondlandung`, der Helm in `feuerwehr`.

Das gilt weiter: die vier Farben, eine grüne Stelle, nie eine grüne Figur, höchstens drei Figuren, keine Sätze im Bild, keine
Deckkraft als Blende. Die ganze Fläche wechselt höchstens dreimal in der Sekunde zwischen Hell und Dunkel; schnelleres Blitzen kann Anfälle auslösen.

Ein Motiv mit einem Tier oder Wesen kommt nur in einen Film, wenn der Auftraggeber es für diesen Film zusagt: `grosse-maschen` (Fische),
`stoeckchen` (Hund), `kuehlschrank` (grüner Pelz mit Augen), `papiertiger`, `platzhirsch`, `eilschnecke`, `suendenbock`, `kroete-auf-dem-teller`,
`archiveule`, `sphinx` und `sphinx-collage`. Der Szenenplan schlägt es vor und nennt den Grund. Als Nebensache kommt ein Tier außerdem in
`papagei-rechner` (Papagei), `eisberg` (Maus), `sprint-auf-langstrecke` (Schnecke am Horizont) und `navi-am-see` (Fisch) vor; der Szenenplan
nennt es mit.

## Zeichnen

Entschieden am 25. 12. 2026 nach der Durchsicht aller Motive. Wer ein Motiv zeichnet oder ändert, hält sich daran:

1. **Figuren** kommen aus `MENSCH` (`kern/mensch.js`): dieselbe Hausfigur, in jedem Bild aus Gelenken gerechnet. Die Hand bekommt den Punkt,
   den sie greift, der Fuß den Punkt, auf dem er steht. Gehen, Bücken, Springen, Hängen und Klettern sind fertig (`gang`, `beuge`, `sprung`,
   `haengt`, `leiter`, `freude`, `lid`, `weg`, `stand`), Übergänge macht `misch`. Regeln für Körper und Schwerkraft: [`FIGUR.md`](./FIGUR.md), „Bewegung“.
2. **Große Hände** kommen aus `kern/hand.js` ([`HAND.md`](./HAND.md)), **Tiere** aus `kern/tiere.js`; beide werden nicht neu gezeichnet. Tiere schließen und öffnen die Augen.
3. **Wolken, Wasser, Leitern und Standflächen** kommen aus `NATUR` (`kern/natur.js`): runde Wolken, Wasser mit wanderndem Moiré, Leitern mit
   Abschluss, eine Platte statt der Horizontlinie.
4. **Eine Perspektive je Bild:** alles flach von der Seite oder alles isometrisch.
5. **Keine Horizontlinie.** Wer steht, steht auf einer Fläche mit Rand oder frei auf dem Papier.
6. **Liniendicken** bei 1920 × 1080: Umriss von Figur und Ding 5, Linien darin 3 bis 3,5, was groß im Vordergrund steht 6 bis 7. Zwei Dinge in
   derselben Entfernung haben dieselbe Dicke. Wird ein Bild vergrößert, wird die Linie danach gewählt, nicht mitvergrößert.
7. **Weiß ist Weiß:** Hüte, Papier, Bücher und Körper sind gefüllt, nichts dahinter scheint durch. Umrisse sind geschlossen.
8. **Eine Bewegung hat eine Ursache.** Ein Ding fällt, rollt und schwingt nach seinem Gewicht; es gleitet nicht auf einer geraden Bahn an seinen Platz.
9. **Raum und Kamerafahrt:** `auge` und `Welt` am Anfang von `pakete/p64/effekte.js` rechnen eine frei bewegliche Kamera und verdecken jede Fläche
   richtig, auch wenn Dinge ineinandergreifen. Figur und Hand stehen darin an einem Raumpunkt, immer in der Ansicht des Hauses.
10. **Ein Ding mit Gesicht** ist erst ein gewöhnliches Ding, dann schlägt es die Augen auf. Lider, Brauen, Blick und Mund kommen aus `miene` am
    Anfang von `pakete/p65/effekte.js`.
11. **Collage:** `legetrick` in `pakete/p63/effekte.js` legt gerasterte Fotografien und Stiche mit sichtbarer Schnittkante ins gezeichnete Bild, alle
    drei Bilder eine neue Lage. Nur gemeinfreie oder eigene Vorlagen ohne erkennbare Person (Statuen sind erlaubt); die Herkunft steht in `quelle.py`.
    Menschen aus Fotoschnipseln kommen aus `COLLAGE` (`kern/collage.js`, [`COLLAGE.md`](./COLLAGE.md)) und werden nicht neu geschnitten.
12. **Schwarze Flächen als Kontrast** (entschieden am 26. 12. 2026): Maschinen, Werkzeuge und das Ding, um das es geht, sind öfter schwarz, wenn es
    natürlich aussieht, vor allem zwischen vielen weißen Flächen und Linien. Zurückhaltend: Schwarz trägt ein oder zwei Dinge, nie das ganze Bild; Linien
    darauf sind weiß.
13. **Offene Türen, Klappen und Schächte**, hinter denen nichts zu sehen ist, sind schwarz, mindestens Moiré, nie weiß oder Papier.
14. **Eine Richtungsänderung ist eine Wendung.** `MENSCH.weg` führt eine Figur in einem Zug über mehrere Punkte; niemand hält an, dreht sich und geht los.
15. **Fahrrad:** Die Stange ist zwischen den Beinen, ein Bein und sein Fuß liegen dahinter.
16. **Weiches grünes Licht und Strahlen** (`gluehen`, `strahlen`) kehren als Zeichen wieder: Was hilft, leuchtet, wo es passt, auch in anderen Motiven.
17. **Jedes Motiv hat eine Nummer** (`nr` in `karten.json`). Sie steht in Katalog und Übersicht, wird nie neu vergeben und bleibt, wenn das Motiv neu gezeichnet wird.
18. **Halten und Sitzen:** Von der Seite ist nur die nahe Hand am Ding zu sehen, Tasse, Kanne und Koffer hängen am Henkel, der Sitz liegt 14 bis 17 Einheiten über dem Boden ([`FIGUR.md`](FIGUR.md), Auftraggeber, 28. 12. 2026).

Ein Merkmal bekommt die Figur aus `KOPF`: `quelle.py` des Pakets ruft `koepfe(HIER, {"dutt": ("dutt",)})` aus `kern/koepfe.py` auf. Alle
Angaben stehen am Anfang der Dateien.

## In der Szene

```json
"effekt": {"art": "beben", "wort": [1, 4]}
```

| Feld | Bedeutung |
|---|---|
| `art` | Kennung aus dem Katalog |
| `ab` oder `wort` | Beginn als Bild oder Stichwort `[satz, wort]`; ohne Angabe Bild 0 |
| `motiv`, `motive` | Ding oder Figur, an dem er ansetzt, wo der Katalog es verlangt |
| `zu` | Datei der nächsten Szene, wo der Katalog es verlangt; der Effekt endet auf ihrem ersten Bild. Sie darf selbst einen Effekt tragen, nur nicht ab ihrem ersten Bild. Bei manchen Effekten ist es ein zweites Bild, das im Effekt vorkommt; der Katalog sagt es |
| `unter` | das Ding, auf dem das Motiv steht, wo der Katalog es anbietet |
| `weg` | nur `zeitlinie`: Dinge, die im früheren Bild noch fehlen, wenn es keine eigene Szene dafür gibt |
| `variante` | eine der Fassungen, sonst die erste |
| `ende` | einer der Schlüsse, sonst der erste |
| `kurz` | das Motiv kürzer zeigen: `true` oder die Zahl der Bilder, die ihm bleiben (unten, Kurz) |
| `collage` | Collagefiguren statt der gezeichneten, wo der Katalog „Collage“ nennt: `true`, ein Name oder `{Figur: Name}` ([`COLLAGE.md`](./COLLAGE.md), Fertiges Motiv) |
| `takt` | `false`: nicht auf den Takt legen; eine Zahl: dieses Bild des Motivs ist der Höhepunkt (unten, Auf dem Takt) |
| `klang` | `true`: der Klang, den die Klangbibliothek dem Motiv zuordnet; ein Name: dieser; eine Zahl: Bilder bis zum Ausklang (unten, Klang) |
| `stueck` | nur `handlung`: wer was mit welchem Ding tut ([`HANDLUNG.md`](./HANDLUNG.md)) |
| `geraeusch` | `true` oder ein Name wie oben, sonst `[vor, nach]`: Bilder vor und nach der lautesten Stelle |

- **Szene** im Katalog: Der Effekt liegt auf der Szene des Films. Er hält sie an, danach geht sie weiter („zurück“) oder sein letztes Bild bleibt stehen.
- **eigen** im Katalog: Er bringt seine Bühne mit. Die Szene hat dann keinen Ort, keine Figuren und keine Dinge, nur Stimme und Einblendungen.
- Eine **Schleife** wächst in 15 Bildern an und läuft bis zum Schnitt, mindestens 60 Bilder.
- Während ein Effekt läuft, bewegt sich sonst nichts, auch keine Einblendung. Bleibt sein Bild stehen, darf danach eine Einblendung kommen, aber nichts auf der Bühne.
- Kein fertiges Motiv, aber derselbe Weg: Mit `"art": "handlung"` beschreibt die Szene selbst, wie eine Figur oder die große Hand mit Dingen umgeht:
  [`HANDLUNG.md`](./HANDLUNG.md). Dort dürfen Einblendungen dabeistehen.
- `scripts/build-kamera.py` prüft das. Beispiele: `effekt.json`, `effekt-wechsel.json`, `effekt-eigen.json`, `effekt-schleife.json` in `project/kamera/`.

## Kurz

Ein Motiv dauert so lange wie sein Witz, der Satz dazu ist oft kürzer. `"kurz": 170` gibt dem Motiv höchstens 170 Bilder, vom Stichwort bis zum
nächsten Bild. Es gilt der kleinste Eingriff, der genügt:

1. das ganze Motiv, höchstens 1,2-mal so schnell,
2. seine Kurzfassung: ein späterer Einstieg, ein früherer Schluss, die Pointe bleibt,
3. die Kurzfassung, höchstens 1,35-mal so schnell; manche Motive haben noch eine kürzere.

- Reicht das nicht, nennt `build-kamera.py` die kleinste Zahl. Dann beginnt das Motiv früher im Satz, oder das nächste Bild kommt später.
- `"kurz": true` nimmt die längste Kurzfassung im gezeichneten Tempo. Der Katalog nennt die Längen.
- `"kurz": [95, 249]` zeigt genau diese Bilder des Motivs, das erste und das letzte eingeschlossen. Es ist für Leitbilder gedacht, die ein Motiv auf
  zwei oder drei Szenen verteilen: Teil 1 hört auf, wo Teil 2 anfängt. Tempo und Zwischenbilder bleiben. Die Strecke gehört an Stellen mit Ruhe
  (`takt.json`); ein Motiv, das am Schluss die Szene freigibt, läuft immer bis dorthin.
- Die Kurzfassungen stehen in `project/effekte/kurz.json` als Strecken von Bildern. Mehrere Strecken gibt es nur, wo das Motiv selbst schneidet oder an
  der Nahtstelle dasselbe Bild steht. `ganze_bilder` nennt Motive, die sich nicht zwischen zwei Bildern zeichnen lassen.
- `takt` und das Bild in `geraeusch` zählen weiter im ganzen Motiv und müssen in der Kurzfassung vorkommen. Nur ein laufendes Geräusch, dessen
  Bewegung schon vorher begann, setzt mit dem ersten Bild der Kurzfassung ein.
- Eine Schleife läuft ohnehin bis zum Schnitt. Nennt die Szene einen Schluss (`ende`), bleibt nur das Tempo oder eine genannte Strecke.
- Ändert sich ein Motiv, wird seine Kurzfassung neu angesehen.

## Auf dem Takt

Die Hintergrundmusik gibt den Takt vor ([`VIDEO.md`](./VIDEO.md) §6). Mit `"raster": true` im Block `stimme` fällt der Höhepunkt eines Motivs
von selbst auf ein Viertel: der Moment, in dem etwas aufschlägt, einrastet, abbricht oder umspringt.

- Der Beginn rückt dafür um höchstens 5 Bilder (0,17 s) vor oder hinter sein Stichwort. Beginnt das Motiv mit der Szene, steht sein erstes Bild bis zu 10 Bilder länger.
- Die übrigen Treffer folgen, wo dazwischen Ruhe ist: Dort steht ein Bild doppelt oder entfällt. In einer laufenden Bewegung wird nichts
  gedehnt; reicht die Ruhe nicht, bleibt ein schwächerer Treffer neben dem Schlag.
- Eine Schleife rückt nur mit ihrem Beginn.
- Treffer und Ruhe sind gemessen (`scripts/build-takt.py`, `project/effekte/takt.json`). Das Maß ist, wie viel der Bildfläche sich je Bild ändert; es
  kennt den Witz nicht. Sitzt die Pointe woanders, nennt die Szene ihr Bild: `"takt": 96`.
- Ein harter Höhepunkt bekommt einen Akzent im Schlagzeug, seine Wucht (0.5 bis 1) folgt der bewegten Fläche. Ein weicher (Nebel, Wasser, ein
  Schweben) und eine Schleife bekommen keinen. Ein mit `takt` genannter Höhepunkt gilt als hart. Abwählen lässt er sich in der Szenenliste (Spalte `musik`, `akzent: still`).
- Nach einer Änderung an einem Paket: `python3 scripts/build-takt.py`. Ein Motiv, dessen Länge nicht mehr zur Messung passt, läuft ungelegt.

## Klang

Ein Motiv klingt nur, wenn die Szene es sagt. `klang` ist die Bedeutung (ein kurzes Motiv aus Tönen), `geraeusch` die Nachahmung (Klappern, Knarren,
Rascheln, Tropfen, Ratsche, Schleifen, Luftstoß, Reißen, Zuschnappen, Rieseln, Rollen). Welcher Klang zu welchem Motiv passt, steht in der Klangbibliothek der Serien; hier zählt nur, wann er erklingt.

- Klang und Geräusch erklingen nur in Sprechpausen ([`VIDEO.md`](./VIDEO.md) §6). Der nächste Satz wartet, bis sie ausgeklungen sind.
- Das Motiv beginnt so viel später, dass Klang und Geräusch in die Pause nach dem Satz seines Stichworts fallen.
- Ein Geräusch liegt mit seiner lautesten Stelle auf der Bewegung, die es macht. Ohne Angabe ist das der Höhepunkt. Liegt sie woanders, nennt die dritte
  Zahl das Bild des Motivs: `"geraeusch": [9, 18, 53]`. Ein laufendes Geräusch (Rieseln, Rollen, Schleifen) beginnt mit der Bewegung: `[0, 38, 84]`.
- Auf dem Höhepunkt ersetzt das Geräusch den Akzent des Schlagzeugs: Beides zugleich gibt es nicht.
- Ein Klang setzt genau auf dem Höhepunkt ein und ersetzt dort ebenfalls den Akzent. Bis zum 26. 12. 2026 kam er zwei Viertel danach; das klang verspätet.
- Trägt ein Motiv beides und lägen sie weniger als ein Viertel auseinander, folgt der Klang auf dem nächsten Viertel nach dem Geräusch (0,36 s). Liegt das
  Geräusch weiter weg, bleibt der Klang auf dem Höhepunkt; beide brauchen dann eine Pause, sonst entfällt eines.
- Der folgende Satz wartet höchstens vier Viertel (1,4 s) auf den Einsatz. Fällt der Höhepunkt in einen Satz und käme der Klang mehr als ein Viertel nach
  seinem Bild, ist das ein Fehler: das Stichwort näher an das Satzende legen oder den Klang streichen.
- Steht nur `true` oder ein Name da, rechnet `build-kamera.py` mit 36 Bildern für den Klang und `[3, 21]` für das Geräusch. Die Serien setzen die gemessenen
  Längen ein.

## Bauweise

Gezeichnet wird im Browser, weil Zeichenflächen und Filter nur dort laufen. Jedes Bild ist aus seiner Nummer gerechnet, dasselbe Bild sieht immer gleich aus.

| Datei | Aufgabe |
|---|---|
| `project/effekte/pakete/` | je Paket `effekte.js` (Zeichnung), `karten.json` (Name, Zweck, Beginn und Schluss), `quelle.py` (Musterszenen) |
| `project/effekte/kern/` | gemeinsame Hilfen und der Szenenbau für die Pakete; `mensch.js` Figur, `hand.js` große Hand, `tiere.js` Tiere, `natur.js` Wolke, Wasser, Leiter, Platte |
| `project/effekte/kern/hand.js` | die große Hand für alle Motive ([`HAND.md`](./HAND.md)); keine eigenen Hände zeichnen |
| `project/effekte/kern/ruhig.js` | glättet an einem fertigen Motiv genannte Stellen, an denen Hand, Fuß oder Figur springt oder die Hand ihr Ding knapp verfehlt; nur zum Nachbessern, neue Motive planen die Bewegung gleich richtig |
| `project/effekte/kern/handlung.js`, `requisit*.js` | Handlungen und ihre Dinge ([`HANDLUNG.md`](./HANDLUNG.md)); auch ein Motiv darf Dinge aus `REQUISIT` zeichnen |
| `project/effekte/kern/tiere.js` | Schwein und Elefant von vorn mit Mienen, Blick und Blinzeln ([`TIERE.md`](./TIERE.md)) |
| `project/effekte/register.json` | alle Effekte mit ihren Angaben, erzeugt |
| `project/effekte/kurz.json` | Kurzfassungen der Motive (oben, Kurz), von Hand geschrieben |
| `scripts/build-effekte.py` | schreibt Register, Katalog und Seite, prüft `kurz.json`, baut die Musterszenen |
| `scripts/effekte.py` | das Feld `effekt` einer Szene: Zeitplan und Prüfung |
| `scripts/build-takt.py` | misst Treffer und Ruhe jedes Effekts, schreibt `takt.json` |
| `scripts/build-motivbilder.py` | zeichnet je Motiv ein kleines Bild am Höhepunkt nach `project/effekte/bilder/` für die Auswahl im VideoStudio und die Bibliotheksseite, mit Collagefiguren ein zweites nach `bilder/collage/`; läuft nach `build-takt.py` von selbst |
| `scripts/effekt-bilder.mjs` | zeichnet die Bilder eines Effekts für den Film (Playwright) |

Nach einer Änderung: `python3 scripts/build-effekte.py`, dann `python3 scripts/build-effekte.py --probe`; das zeichnet jeden Effekt einmal und meldet Fehler.
In einem fertigen Video spart `scripts/pruefe-video.py` die Zeit des Effekts aus. Sie wird angesehen, nicht gemessen; nur auf großflächiges Blitzen prüft das Skript auch sie.
