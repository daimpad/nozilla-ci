# Die Hausfigur

**Gute digitale Dienste.**

Wo bei nozilla ein Mensch gezeichnet wird, ist es diese Figur. Sie steht in
den Szenen der Webseite, im Sessel auf der Startseite, in der Werkzeugrolle,
bei „Leinen los" und auf allen Unterseiten. Diese Datei beschreibt sie so
genau, dass jemand sie ohne die Webseite nachzeichnen kann: in einer
Präsentation, auf einem Plakat, in einer neuen Szene.

Die Vorlagen liegen unter [`project/assets/figur/`](project/assets/figur/). Sie
sind erzeugt, von [`scripts/build-figur.py`](scripts/build-figur.py). Wer eine
Vorlage ändern will, ändert das Skript. Die Prüfung im Arbeitsablauf meldet
jede Datei, die nicht aus dem Skript kommt.

Was diese Datei nicht tut: Sie regelt nicht die Figuren des
Ausreden-Kompasses. Die sind eine eigene Illustrationsreihe mit eigener
Palette (Hausregel 18). Und sie erfindet keine Haltung, die es auf der
Webseite nicht gibt. Sitzen kommt im Sessel vor, ist aber an das Möbel
gebunden und hier nicht als Vorlage geführt.

---

## Herkunft

Die Figur entstand am 1. Dezember 2026 für den Sessel im Kopf der Startseite.
Seit dem 5. Dezember 2026 ersetzt sie auf allen Seiten die Kegelfiguren, die
bis dahin am Ende einer Szene hüpften. Im Code der Webseite steht sie zweimal:

| Wo | Maß | Wofür |
| --- | --- | --- |
| `konzept/entwuerfe/sessel.py` | 1,0 | Sessel, Werkzeugrolle, Leinen los |
| `web/src/lib/szenen-bau.ts`, `Bau.figur()` | 0,72 × `mass` | alle übrigen Szenen |

Beide rechnen mit denselben Formeln. Dieses Repository rechnet sie ein drittes
Mal nach. Bei einem Unterschied gilt die Webseite (Auftraggeber, 7. August
2026), und das Skript hier wird nachgezogen.

## Der Grundsatz: Menschen rund, Dinge eckig

Das CI sagt „Kanten. Immer." Die Figur hat trotzdem keine einzige Ecke. Das
ist kein Versehen, sondern eine Ausnahme mit Grund:

* **Eine eckige Figur liest sich als Gegenstand.** Als Würfel mit Kopf sah sie
  aus wie ein Roboter oder ein Pappaufsteller. Die Szenen sollen aber zeigen,
  dass hier Menschen miteinander arbeiten.
* **Der Unterschied trägt Bedeutung.** Alles, was gebaut ist, steht eckig da:
  Platten, Tische, Server, Häuser. Alles, was lebt, ist rund. Man sieht auf
  einen Blick, wer handelt und was behandelt wird.
* **Die Ausnahme ist eng.** Rund sind Körper, Kopf, Arme, Beine und Gesicht der
  Figur, sonst nichts. Ein Tisch, an dem sie steht, bleibt eckig. Ein Knopf,
  eine Karte, ein Rahmen ebenfalls. Kanon-Regel 08 gilt weiter für alles, was
  kein Mensch ist.

Als Hausregel 31 steht der Satz in [`HAUSREGELN.md`](HAUSREGELN.md).

## Projektion

Die Figur steht in derselben Isometrie wie jede Szene: 2 : 1, ohne
Verkürzung.

```
x = 24 · (r − l)
y = 12 · (r + l) − z
```

`r` zählt nach rechts unten, `l` nach links unten, `z` nach oben. Eine Einheit
auf dem Boden ist 24 Bildpunkte breit und 12 hoch. Der Ursprung jeder Figur ist
ihr **Fußpunkt**: die Stelle auf dem Boden genau zwischen den Füßen. Wer eine
Figur setzt, setzt diesen Punkt.

In einer kleineren Fassung wird jede Länge mit dem Maß `k` multipliziert, auch
die Isometrie: `x = k · 24 · (r − l)`, `y = k · (12 · (r + l) − z)`.

## Maße im Grundmaß 1,0

Alle Werte in Bildpunkten, gemessen vom Fußpunkt aus. Die Konstruktion zeigt
sie vierfach vergrößert:
[`figur-konstruktion.svg`](project/assets/figur/figur-konstruktion.svg).

### Körper

| Teil | Wert |
| --- | --- |
| Breite | 36 (halbe Breite 18) |
| Höhe | 44 |
| Unterkante | z 24 |
| Oberkante | z 68 |
| Schulterrundung | Radius 11, als Viertelbogen (quadratische Kurve) |
| Unterkante | halbe Ellipse 18 × 9, nach unten gewölbt |

Der Körper ist ein aufrechtes Rechteck mit zwei runden Schultern. Unten
schließt er mit einem halben Ellipsenbogen, damit er wie ein Rumpf sitzt und
nicht wie eine Kiste steht. Er hat keine Tiefe: Er ist eine Fläche, die zum
Betrachter schaut.

### Kopf

| Teil | Wert |
| --- | --- |
| Form | Kreis |
| Radius | 15 |
| Mitte | über der Mitte des Körpers, 12 über seiner Oberkante (z 80) |
| Überschneidung | 3 Bildpunkte sitzt der Kopf in den Körper hinein |

Die Überschneidung ist gewollt. Ohne sie schwebt der Kopf; mit mehr wird die
Figur gedrungen.

### Arme und Beine

Arme und Beine sind **Röhren**: eine gerade Strecke mit runden Enden.

| Glied | von | nach | Breite |
| --- | --- | --- | --- |
| Bein | r ± 0,17 · z 26 | r ± 0,17 · z 2 | 12 |
| Arm, hängend | r ± 0,42 · z 58 | r ± 0,55 · l + 0,1 · z 34 | 11 |
| Arm, hoch (Freude) | r ± 0,42 · z 58 | r ± 0,85 · z 96 | 11 |

Der hängende Arm geht leicht nach außen und ein wenig nach vorn (`l + 0,1`),
sonst läge er flach auf dem Körper. Der erhobene Arm geht schräg nach außen,
nicht senkrecht: So liest sich die Geste als Freude und nicht als Meldung.

### Reihenfolge beim Zeichnen

Von hinten nach vorn:

1. beide Beine
2. linker Arm (der hintere)
3. Körper
4. Kopf
5. Gesicht
6. rechter Arm (der vordere)

Der vordere Arm liegt über dem Körper. Das gibt der Figur ohne Schatten eine
Tiefe.

## Strich

| Was | Wert |
| --- | --- |
| Umriss von Körper und Kopf | 2,5, in jeder Größe gleich |
| Röhre | zwei Striche übereinander: außen Breite · k + 5 in Tinte, innen Breite · k in der Fläche |
| Enden und Ecken | rund (`stroke-linecap: round`, `stroke-linejoin: round`) |
| Mund, Brauen, geschlossene Augen | 1,8 |
| Augen als Bögen, Mund bei „froh" | 2 |
| alles im Gesicht unter Maß 0,9 | 1,6 |

Der Umriss wächst nicht mit. Eine kleine Figur hat damit denselben Strich wie
eine große und steht neben den Kanten der Szene (3) gleich kräftig da.

Die Röhre ist kein Pfad mit Umriss, sondern ein dicker Strich in Tinte mit
einem dünneren in der Fläche darüber. So bleiben die Enden rund, und die
Glieder laufen ohne Naht in den Körper.

Das Token `--nz-stroke-heavy` (4) gilt für Zeichen, nicht für die Figur. Die
Szenen zeichnen ihre Kanten mit 3, die Figur mit 2,5.

## Farbe

| Teil | Hell | Dunkel |
| --- | --- | --- |
| Flächen (Körper, Kopf, Röhren innen) | Weiß (`--nz-surface`) | `--nz-surface` |
| Umriss, Augen, Mund | Tinte (`currentColor`) | `currentColor` |
| grüne Stelle | Signalgrün, nur der Körper | Signalgrün |

* **Nur der Körper wird grün**, nie der Kopf, nie ein Arm. Die grüne Figur ist
  die eine Stelle eines Bildes (Hausregel 18 und 30): die Person, um die es
  geht. Eine Szene hat höchstens eine grüne Figur.
* **Die Figur steht nie auf Grün** und trägt keinen Text.
* Im dunklen Erscheinungsbild tauschen Fläche und Linie über die Marken. In der
  Webseite geschieht das von selbst, weil die Klassen `.fs`, `.fg`, `.fi`,
  `.glied`, `.glied-i` und `.mund` keine festen Farben tragen. Die Vorlagen hier
  tragen feste Werte (`#000000`, `#FFFFFF`, `#00FF9C`), damit sie in jedem
  Programm gleich aussehen.

## Gesicht

Zwei Augen und ein Mund, sonst nichts. Ohne Gesicht sahen Gruppen aus, als
heckten sie etwas aus; das war der Grund, es einzuführen.

Die Maße gelten relativ zum Kopfradius `hr`, die Mitte ist die Kopfmitte.

| Teil | Lage |
| --- | --- |
| Augen | waagerecht ± 0,36 · hr, senkrecht − 0,12 · hr |
| Augenradius | 0,14 · hr; 0,15 bei „lächeln" und „neugierig"; 0,19 bei „staunen"; nie unter 1,3 |
| Mund | quadratischer Bogen, Lage je Mimik, siehe unten |
| Blick | verschiebt Augen und Mund um blick · 0,32 · hr, blick von − 1 bis 1 |

Die Augen sind kleine gefüllte Kreise. Sie haben kein Weiß und keine Pupille.
Der Blick verschiebt das ganze Gesicht, nicht nur die Augen; der Kopf dreht
sich damit, ohne seine Form zu ändern.

### Die sechs Mimiken

Alle sechs mit drei Blickrichtungen:
[`figur-mimik-blick.svg`](project/assets/figur/figur-mimik-blick.svg).

| Name | Datei | Augen | Mund | Wann |
| --- | --- | --- | --- | --- |
| ruhig | `figur-mimik-ruhig.svg` | Punkte | flacher Bogen, ± 0,38, von 0,28 bis 0,58 | Grundzustand, Zuhören |
| lächeln | `figur-mimik-laecheln.svg` | Punkte | breiter Bogen, ± 0,42, von 0,24 bis 0,66 | Standard in jeder Szene |
| neugierig | `figur-mimik-brauen.svg` | Punkte mit Brauen | kleiner Bogen, ± 0,2, von 0,36 bis 0,44 | etwas Neues sehen |
| staunen | `figur-mimik-staunen.svg` | große Punkte mit Brauen | offenes Oval 0,13 × 0,17 bei 0,42 | Überraschung |
| Augen zu | `figur-mimik-zu.svg` | waagerechte Striche | wie „ruhig" | Blinzeln, Ruhe |
| froh | `figur-mimik-froh.svg` | Bögen nach oben | breiter Bogen, ± 0,44, von 0,22 bis 0,72 | Freude, mit erhobenen Armen |

Brauen sitzen bei − 0,48 · hr, ihr Scheitel bei − 0,6 · hr, Breite ± 0,16 · hr.
Die Augenbögen bei „froh" gehen von − 0,06 · hr über einen Scheitel bei
− 0,3 · hr, Breite ± 0,17 · hr.

**Nicht vorgesehen:** traurig, wütend, ängstlich. Die Figur zeigt
Aufmerksamkeit und Freude, keine Not. Ein Problem steht in einer Szene als
Gegenstand da (ein Riss, ein Stapel), nicht im Gesicht eines Menschen.

## Haltungen

| Haltung | Vorlage | Arme | Gesicht |
| --- | --- | --- | --- |
| stehend | `figur-stehend-*.svg` | hängend | lächeln |
| Freude | `figur-freude-*.svg` | hoch | froh |

Mehr Haltungen gibt es nicht. Die Figur geht nicht, rennt nicht, zeigt nicht
und hält nichts in der Hand. Wenn eine Szene sagen soll, dass jemand etwas tut,
steht die Figur neben der Sache, und die Sache bewegt sich.

## Größen

| Maß k | Vorlage | Wo |
| --- | --- | --- |
| 1,0 | `*-100.svg` | Sessel, Werkzeugrolle, Leinen los; Präsentation, Plakat |
| 0,72 | `*-072.svg` | Szenen der Unter- und Hauptseiten, Standard |
| 0,58 | `*-058.svg` | Kompass, vier Figuren im Kreis |
| 0,54 | (keine) | hintere Reihe: Bürgerschaft, Anonymität, der Kreis auf der Seite Über |
| 0,47 | `*-047.svg` | kleinste zulässige Größe, derzeit in keiner Szene |

Kleiner als 0,47 wird die Figur nicht. Darunter wird das Gesicht zu einem
Fleck. Wenn eine Szene mehr Menschen braucht, als in dieser Größe Platz
haben, zeigt sie weniger Menschen.

## Gruppen

* **Höchstens drei Figuren in einer Szene.** Die einzige Ausnahme ist der
  Kompass mit vier im Kreis. Mehr Figuren hießen früher „viele Leute" und
  wurden zum Gewimmel.
* **Niemand steht vorn in der Mitte.** Dort steht die Sache, um die es geht.
  Die Figuren stehen links und rechts davon oder dahinter.
* **Abstand mindestens eine Einheit** zwischen zwei Fußpunkten, gemessen auf
  dem Boden. Arme und Köpfe dürfen sich nicht überdecken.
* **Linien zwischen Menschen** (wer mit wem spricht) beginnen knapp über dem
  Scheitel und laufen nach oben: im Szenenmaß 0,72 bei 72 über dem Fußpunkt.
  Eine Linie, die vor einem Gesicht vorbeigeht, durchstreicht es.
* **Linien zu einem Tisch** beginnen in Höhe der Hände, im Szenenmaß 0,72 bei
  26 über dem Fußpunkt, und laufen zur Tischplatte.

## Bewegung

Die Figur bewegt sich nur in Szenen, und nur zweimal: wenn sie auftritt und
wenn sie sich freut. Sonst steht sie.

| Moment | Was | Dauer | Kurve |
| --- | --- | --- | --- |
| Auftritt | fällt aus 12 Bildpunkten Höhe an ihren Platz und wird sichtbar (`ein(t, FALL)`) | 180 ms | Hauskurve `--nz-ease` |
| Freude | Arme und Gesicht wechseln hart zu „Freude" und zurück | 520 ms | `steps(1, end)` |

* **Die Freude kommt am Schluss.** Wenn alles andere in der Szene steht,
  120 ms später, und dann eine Figur nach der anderen von links nach rechts,
  je 90 ms versetzt.
* **Kein Sprung.** Bis zum 5. Dezember 2026 hüpften die Kegelfiguren an
  dieser Stelle. Mit der Hausfigur geht es ohne (Auftraggeber).
* **Kein Zwischenbild.** Die Arme schwingen nicht hoch, sie sind hoch. Zwei
  Fassungen liegen übereinander, und die Deckkraft schaltet um. Das hält jeden
  Schritt unter 180 ms (Hausregel 30), ohne dass die Geste verwischt.
* **Das Schlussbild ist die ruhige Figur.** Wer weniger Bewegung eingestellt
  hat, sieht nur sie.

Ausgenommen sind die Szenen, die aus Skripten erzeugt werden (Sessel,
Werkzeugrolle, Leinen los). Dort darf sich die Figur träge bewegen, mit
Schritten über 180 ms, Stauchen und Strecken. Diese Ausnahme ist an die
Szene gebunden und gilt nicht für eine neue.

## Die Bühne

Eine Szene ist eine Bühne aus Platten und Quadern in derselben Isometrie.
Beispiel: [`figur-buehne.svg`](project/assets/figur/figur-buehne.svg).

| Was | Wert |
| --- | --- |
| Einheit | r = (24, 12), l = (− 24, 12) |
| Kanten | 3 Bildpunkte, Gehrung (`stroke-linejoin: miter`), eckig |
| linke Seitenfläche | Tinte |
| rechte Seitenfläche, Deckfläche | Weiß (`--nz-surface`) |
| Umriss | ein Sechseck um den ganzen Quader, darin ein Y für die inneren Kanten |
| grüne Stelle | genau eine je Szene |
| Text | keiner |
| Bodenpunkte | Radius 1,3, auf jeder Einheit, wo die Platte einen Raster zeigen soll |

Die Flächen werden ohne Umriss gezeichnet und die Kanten darüber. So stoßen
zwei Flächen nicht mit zwei Linien aneinander.

Figuren stehen auf der Deckfläche. Ihr Fußpunkt liegt auf einem Punkt der
Platte; eine Figur auf einer Platte der Höhe `h` steht bei `z = h`.

## Wie man eine Figur setzt

**In der Webseite:**

```ts
const b = new Bau();
b.figur(iso(T, 1.8, 0.9), ein(400, FALL));            // Standardgröße
b.figur(iso(T, 5.6, 2.4), ein(520, FALL), { gruen: true });
b.figur(iso(T, 3.0, 4.0), ein(640, FALL), { mass: 0.8 });
return b.fertig();                               // setzt den Zeitpunkt der Freude
```

**In einer Präsentation oder einem Plakat:** Die SVG-Dateien aus
`project/assets/figur/` einsetzen, ohne sie zu verzerren. Eine Figur, die
größer gebraucht wird, wird als Ganzes skaliert; dann wächst der Strich mit,
und das ist auf einer Folie richtig. In einer Szene neben anderen Figuren gilt
dagegen: anderes Maß `k`, gleicher Strich.

**In einem neuen Skript:** `scripts/build-figur.py` hat die Funktionen
`figur(k, haltung, mimik, blick, gruen)`, `gesicht(...)` und `quader(...)`.
Sie geben SVG-Text zurück, mit dem Fußpunkt bei (0, 0).

## Was die Figur nicht hat

* keine Hände und keine Finger; die Röhre endet rund
* keine Haare, keine Kleidung, kein Geschlecht, kein Alter
* keine Nase und keine Ohren
* keinen Schatten und keine Schattierung
* keine Hautfarbe; sie ist weiß, weil die Fläche weiß ist, nicht weil die
  Person es ist
* kein Requisit, das sie hält

Das ist Absicht. Die Figur steht für jeden Menschen, der mit nozilla arbeitet,
und soll sich nicht auf eine Gruppe festlegen. Wer eine bestimmte Person
zeigen will, zeigt ein Foto.

## Vorlagen

| Datei | Inhalt |
| --- | --- |
| `figur-stehend-{100,072,058,047}.svg` | Grundhaltung in vier Größen |
| `figur-freude-{100,072,058,047}.svg` | Arme hoch, froh |
| `figur-stehend-gruen-100.svg` | als grüne Stelle eines Bildes |
| `figur-mimik-{ruhig,laecheln,brauen,staunen,zu,froh}.svg` | der Kopf mit jeder Mimik |
| `figur-mimik-blick.svg` | alle Mimiken mit drei Blickrichtungen |
| `figur-konstruktion.svg` | alle Maße und Ankerpunkte, vierfach |
| `figur-buehne.svg` | Platte 6 × 6 mit zwei Figuren |

Neu erzeugen und prüfen:

```
python3 scripts/build-figur.py
python3 scripts/build-figur.py --check
```
