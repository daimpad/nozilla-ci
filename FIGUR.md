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
Palette (Hausregel 18). Die Webseite nutzt zwei Haltungen, stehend und
Freude. Weitere Ausdrücke und Gesten, auch Zeigen, Gehen und Sitzen, stehen
im Baukasten [Ausdruck und Gestik](#ausdruck-und-gestik) (Auftraggeber,
16. Dezember 2026).

Eine Ausnahme gibt es: In der Fantasiewelt eines Films treten neben ihr
Menschen aus Fotoschnipseln auf ([`COLLAGE.md`](COLLAGE.md), Auftraggeber,
28. Dezember 2026). Im Alltag steht nur die Hausfigur.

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
2026), und das Skript hier wird nachgezogen. Ausgenommen ist die Fassung
„Gliederfigur“ (Auftraggeber, 24. Dezember 2026): Die Form der Figur gilt hier,
die Webseite wird nachgezogen. Sie löst die Fassung „Guss“ vom 23. Dezember 2026
ab.

## Der Grundsatz: Menschen rund, Dinge eckig

Das CI sagt „Kanten. Immer." Die Figur hat trotzdem keine einzige Ecke. Das
ist kein Versehen, sondern eine Ausnahme mit Grund:

* **Eine eckige Figur liest sich als Gegenstand.** Als Würfel mit Kopf sah sie
  aus wie ein Roboter oder ein Pappaufsteller. Die Szenen sollen aber zeigen,
  dass hier Menschen miteinander arbeiten.
* **Der Unterschied trägt Bedeutung.** Alles, was gebaut ist, steht eckig da:
  Platten, Tische, Server, Häuser. Alles, was lebt, ist rund. Man sieht auf
  einen Blick, wer handelt und was behandelt wird.
* **Die Ausnahme ist eng.** Rund sind Körper, Kopf, Arme, Beine, Hände,
  Schuhe und Gesicht der Figur, sonst nichts. Ein Tisch, an dem sie steht, bleibt eckig. Ein Knopf,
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

### Kontur

Die Figur ist eine **Gliederfigur** (Auftraggeber, 24. Dezember 2026): Kopf,
Rumpf, Arme, Hände, Beine und Schuhe sind eigene runde Teile, jedes mit seinem
Rand, wie bei einer Gelenkpuppe. Körper und Kopf folgen der Fassung vom
18. Dezember, Arme und Hände sind neu gezeichnet. Gerechnet wird sie in
[`scripts/kontur.py`](scripts/kontur.py):

1. Jedes Teil ist eine geschlossene weiche Form (siehe unten).
2. Die Teile liegen in einer festen Reihenfolge hintereinander (siehe
   „Reihenfolge der Teile“). Was vorn liegt, zeigt seinen ganzen Rand; was
   dahinter liegt, endet an diesem Rand.
3. Der Kopf ist ein geschlossener Kreis. Er liegt auf dem Rumpf, einen Hals
   gibt es nicht; auch ein Ausschnitt, ein Kragen oder ein erhobener Arm
   öffnet seinen Rand nicht (`kopfrand`).
4. Jede Linie ist durchgehend: Sie beginnt und endet an einem anderen Rand.
   Wo zwei Teile sich treffen, steht im Umriss eine Ecke, keine Kehle (`ECKE`).
5. Splitter fallen weg: Zeigt ein Arm hinter dem Körper nur einen Buckel, wird
   er nicht gezeichnet (`STUMMEL`).

Das Skript braucht shapely in der Version aus
[`scripts/requirements.txt`](scripts/requirements.txt):
`pip install -r scripts/requirements.txt`. Die Fassung „Guss“ (eine Fläche mit
einem Umriss, 23. Dezember 2026) ist abgelöst: Ihre Arme wirkten dünn und
unförmig, die Teile waren nicht klar zu unterscheiden.

### Körper

| Höhe z | halbe Breite von vorn | Bauch im Profil | Rücken im Profil |
| --- | --- | --- | --- |
| 18 (unterer Rand) | 7 | 6,5 | 6,5 |
| 22,5 | 15 | 13 | 13 |
| 30 | 16,6 | 14,4 | 14 |
| 42 (breiteste Stelle) | 16,8 | 14,6 | 14 |
| 54 | 16,2 | 14 | 13,6 |
| 60 (Schultern) | 14,8 | 12,8 | 12,6 |
| 64,5 | 11,8 | 10,4 | 10,4 |
| 67,5 (unter dem Kopf) | 7 | 7 | 7 |

Der Rumpf ist eine weiche Kurve durch diese Punkte: oben und unten rund, die
Seiten fast gerade. Die Schultern fallen rund ab, ohne Ecke.
Liegen Hände an der Hüfte, wird die Taille um 2,6 je Seite schmaler, damit
zwischen Arm und Körper Luft bleibt.

### Kopf

| Teil | Wert |
| --- | --- |
| Form | Kreis, Radius 15,5 |
| Mitte | z 81,4; im Profil 1,6 vor dem Rumpf |
| Hals | keiner: Der Kopf liegt als geschlossener Kreis auf dem Rumpf (Auftraggeber, 24. 12. 2026) |

### Arme und Beine

Die Lage wird nicht auf den Achsen `r` und `l` angegeben, sondern **seitlich**
und **vorn**, bezogen auf die Blickrichtung der Figur (siehe unten). Seitlich
zählt in Bildpunkten der Vorderansicht, vorn in Bodeneinheiten.

| Teil | Wert |
| --- | --- |
| Schulter | seitlich ± 14 · z 57; schräg rückt die nahe Schulter 2,4 nach außen, die abgewandte 3,4 nach außen und 8 nach unten (`NAHE_SCHULTER`, `FERNE_SCHULTER`, `FERNE_TIEFER`) |
| Oberarm, Unterarm | 15,6 und 13,8, **in jeder Haltung und jeder Richtung im Bild gleich lang** (seit 24. 12. 2026: Der Arm wird in der Bildebene gerechnet; die isometrische Verkürzung machte ihn schräg und im Profil zum Stummel) |
| Armstärke | Radius 5,2 an der Schulter, 5,0, am Ellbogen 4,7, 4,4, am Handgelenk 4,1 (`ARM_R` in `scripts/kontur.py`, 24. 12. 2026) |
| Ellbogen | sichtbar in jeder Richtung: Die Mittellinie knickt mit einer Rundung von 3,2 (`ELLBOGEN`), ist der Arm nicht gestreckt |
| Geste eines Arms | sie liegt auf der Seite, zu der die Figur blickt: nach links ist das Spiegelbild von nach rechts (`EINARMIG` in `scripts/build-ausdruck.py`); ein erhobener Arm geht im Profil schräg nach vorn oben, nie über den Kopf. Zeigen zur Seite, nach vorn und nach unten meinen eine Richtung im Bild und tauschen nicht |
| Gesicht im Kopf | Augen, Brauen und Mund liegen in jeder Richtung und mit jedem Blick ganz im Kopf: Ein Blick zur Seite rückt das Gesicht höchstens bis an den Rand (`innenbreite`, `RAND_LICHT` in `scripts/build-ausdruck.py`; entschieden am 24. 12. 2026) |
| Kopf neben einem Arm | Der Kopf behält seinen ganzen Umriss, auch wo ein erhobener Arm oder eine Hand ihn berührt (entschieden am 24. 12. 2026) |
| Erhobener Arm | Beim Winken, Melden und Grüßen geht der Oberarm erst zur Seite, dann der Unterarm hoch: Kopf und Schulter bleiben frei, die Hand steht neben dem Kopf und nicht am Haar. Beim Schulterzucken steht auch der nahe Ellbogen neben dem Körper. Im Übergang hebt sich die Hand auf der Seite, auf der sie am Ende steht (`_arme`; Auftraggeber, 24. 12. 2026) |
| Arme von hinten | In den Rückenansichten führen erhobene Arme zur Seite aus dem Umriss heraus (`ARME_RUECK`), die Kopfneigung ist nach links das Spiegelbild von rechts |
| Arm bei Händen an der Hüfte | 18,6 und 16,4, die einzige Ausnahme |
| Breite des Arms | 10,4 an der Schulter, 8,2 am Handgelenk |
| Bein | seitlich ± 8,5 · von z 26 bis z 2 · Breite 13,6 an der Hüfte, 10 am Knöchel |
| Bein im Sitzen | Sitz 15 hoch, die Hüfte senkt sich um 5 (`SITZ`, `SITZ_HEBUNG`); der Oberschenkel liegt waagerecht, das Knie ist als Bogen zu sehen, der Unterschenkel hängt senkrecht, der Schuh steht flach (Auftraggeber, 24. 12. 2026) |
| Schritt im Stand | schräg und im Profil steht ein Fuß 0,17 vor, einer 0,17 zurück, schräg stehen die Füße bei ± 10 seitlich; so liegt schräg Luft zwischen den Schuhen, im Profil steht der nahe Schuh vorn. Links ist das Spiegelbild von rechts |
| Schuh | Grundriss eine Ellipse, halbe Länge 0,30, halbe Breite 0,21 Einheiten, vorn breiter als an der Ferse; Höhe 5,2; 0,15 Einheiten vor dem Knöchel |

**Der Ellbogen beugt nur so, wie ein Arm es kann** (entschieden am 25. 12. 2026):
Schräg und im Profil geht der Unterarm immer nach vorn, nie über den gestreckten
Arm hinaus nach hinten. Käme ein Ziel nur mit verdrehtem Ellbogen zustande, klappt
`_loese` in `kontur.py` ihn auf die andere Seite. Im Profil sitzt die nahe Schulter 4
höher (`NAHE_HOEHER`), sonst hinge der Arm an der Mitte des Rumpfs.
Er knickt nie nach innen und nie von oben nach unten: Auch eine Angabe `ellbogen`
in einem Motiv kommt nicht gegen das Gelenk an (`ellbogen` in
`project/effekte/kern/mensch.js`, Auftraggeber, 28. 12. 2026).

**Halten im Profil** (Auftraggeber, 28. 12. 2026, für alle Figuren): Halten beide
Hände ein Ding, ist von der Seite nur die nahe Hand zu sehen, die ferne liegt
dahinter. `stelle()` in `mensch.js` ordnet das selbst, wenn das Ding als `ding`
mitkommt; `scripts/build-mensch.mjs --check` prüft es. Tasse, Kanne, Eimer und
Koffer hält eine Figur nur am Henkel oder Griff.

Eine Armhaltung nennt nur das Ziel des Handgelenks und die Seite, zu der der
Ellbogen ausweicht; den Ellbogen rechnet das Skript aus den festen Längen. Liegt
ein Ziel außer Reichweite, gibt es die Richtung an, und der Arm streckt sich.
Der hängende Arm hängt dicht am Körper, am Ellbogen leicht gebeugt; im Profil
steht der Ellbogen hinten, und der Unterarm geht ein wenig vor (`haengend` in
`scripts/build-figur.py`). Schräg von vorn (45°, 315°) hängt
der abgewandte Arm hinter dem Körper, sein Rand steht gleichmäßig über: Er
steht nicht ab und liegt nicht vor dem Bauch (entschieden am 23. 12. 2026).
Seine Schulter liegt hinter dem Körper, etwas tiefer als die nahe: Der Arm löst
sich erst darunter vom Umriss und wirkt nicht ausgekugelt (Auftraggeber,
24. 12. 2026; `FERNE_TIEFER` in `kontur.py`).
Beim Gehen schwingt er dort nur wenig. Streckt er sich nach vorn, geht er halb
zur Seite. Braucht eine Haltung schräg, im Profil oder von vorn eigene Punkte,
stehen sie in `ARME_FERN`, `ARME_NAH`, `ARME_PROFIL`, `ARME_PROFIL_FERN` und
`ARME_VORN` in `build-ausdruck.py`. Die Hand am Kinn trägt schräg und im Profil
der nahe Arm: Er liegt vor dem Körper und ist ganz zu sehen. Hände am Kopf
und am Kinn lassen das Gesicht frei: Die Hand am Kinn liegt unter dem Kinn, sie
verdeckt weder Mund noch Augen (Auftraggeber, 25. 12. 2026). Beim Zeigen auf ein
Ding und mit der Hand am Kinn geht der Blick nach unten, denn Dinge sind
niedriger als der Kopf. Der erhobene Arm (Freude) geht
schräg nach außen, nicht senkrecht: So liest sich die Geste als Freude und
nicht als Meldung.

**Die Hand ist ein runder Ballen mit Daumen:** ein eigener Teil am Ende des
Arms, der Ballen für die vier Finger, daran ein Daumen. Der Ballen ist rund 10
breit, der Daumen rund 4,5. Es gibt zehn Formen (`HAND` in `kontur.py`):

| Form | Wofür |
| --- | --- |
| locker | ruhend |
| haengend | hängender Arm; der Daumen liegt am Ballen |
| offen | Freude, Winken, Erklären, Präsentieren; der Daumen steht weiter ab |
| zeigen | Zeigen, Melden; der Ballen ist schmaler und länger |
| daumen | Zustimmung: Der Oberarm fällt am Körper herab, der Unterarm liegt quer vor dem Körper, runde Faust, Daumen senkrecht nach oben |
| daumen-fern | dieselbe Zustimmung mit dem abgewandten Arm und im Profil: Der Unterarm geht vom Körper weg |
| kinn | Nachdenken: Hand am Kinn, Ellbogen außen |
| faust | Faust, verschränkte Arme |
| huefte | Hand an der Hüfte; der Daumen liegt hinten und ist nicht zu sehen |
| abgewandt | abgewandter Arm, schräg von vorn; der Daumen zeigt weg und ist nicht zu sehen |

Der Daumen sitzt waagerecht oben, am hängenden Arm zum Bauch und am erhobenen
zum Kopf.

**Die Hand hat ein Vorn und ein Hinten** (Auftraggeber, 26. 12. 2026). Aus jeder
Blickrichtung zeigt der Daumen nach oben oder nach hinten zum Körper, nie nach
unten und nie vom Kopf weg: beim Winken zum Kopf, beim Zeigen und Reichen nach
oben, am hängenden Arm nach vorn zum Bauch. Hebt die Figur den Arm, dreht sich
die Hand mit. Nach unten zeigt er nur, wenn die Aussage „dagegen“ ist oder die
Hand etwas von oben fasst.

**Die ferne Schulter ist nicht zu sehen.** Schräg und im Profil kommt der
abgewandte Arm hinter der Brust hervor, auch wenn er gehoben ist; sein oberer
Teil liegt nie auf der Brust. Wendet sich die Figur ab, bleibt von ihm höchstens
die Hand.

**Was am Kopf sitzt, dreht mit dem Gesicht.** Haare, Hut und Brille wandern mit,
wenn das Gesicht zur Seite sieht. Die Augen einer Figur mit Brille liegen im
Glas.

In den Motiven setzt `project/effekte/kern/mensch.js` diese vier Regeln selbst;
ein Name für Augen, Brauen oder Mund, den es nicht gibt, bricht die Probe ab.

Umgerechnet auf den Boden wird ein seitlicher Wert `L` mit
`L / (24 · √2)`.

### Reihenfolge der Teile

Was vorn liegt, bestimmt die inneren Linien. Von hinten nach vorn: Arme hinter
dem Körper, die Beine, der Rumpf, im Sitzen die Beine, Arme vor dem Körper und
hinter dem Kopf, der Kopf, Arme vor Körper und Kopf. Von vorn und von hinten
sitzen die Arme seitlich am Rumpf: Ein Arm, der neben dem Körper hängt oder zur
Seite geht, liegt hinter dem Rumpf, nur eine Hand vor Bauch, Brust oder auf dem
Bein davor (`lage_im_bild`). Schräg liegt der nahe Arm vor, der abgewandte in
jeder Haltung hinter dem Körper; läge er davor, wirkte er nach vorn verdreht
(Auftraggeber, 25. 12. 2026). Greift seine Hand vor den Bauch (Hände am Bauch,
verschränkte Arme), liegt der Oberarm hinter dem Körper und nur der Unterarm
davor (Lage „kreuzt“ in `kontur.py`); so ist der Arm vom Ellbogen bis zur Hand
ganz zu sehen und wirkt nicht abgeschnitten. In der Haltung Freude liegen beide Arme immer hinter Körper
und Kopf; sonst kreuzt im Profil ein Arm das Gesicht. Das Gesicht kommt
zuletzt, wenn die Figur nicht abgewandt steht. Schmale Reste des hinteren Arms
und des hinteren Beins fallen weg, statt als Splitter stehen zu bleiben.

## Blickrichtung

Die Figur steht in **acht Richtungen**, in Schritten von 45 Grad. Ohne Ziel
schaut sie **nach vorn**, zum Betrachter. In einer Gruppe dreht sie sich zu
dem, was sie ansieht: zu einer anderen Figur, zu einem Tisch, zu einer Tafel.

| θ | Name | Gesicht |
| --- | --- | --- |
| 0 | vorn | beide Augen, Mund |
| 45 | vorn rechts | beide Augen, das hintere schmal |
| 90 | Profil rechts | ein Auge, Mund am Rand |
| 135 | hinten rechts | kein Gesicht |
| 180 | Rücken | kein Gesicht |
| 225 | hinten links | kein Gesicht |
| 270 | Profil links | ein Auge, Mund am Rand |
| 315 | vorn links | beide Augen, das hintere schmal |

`θ` zählt vom Betrachter aus, positiv nach rechts im Bild. Im Boden heißt das:

```
V = (1, 1) / √2          Richtung zum Betrachter, in (r, l)
W = (1, −1) / √2         rechts im Bild
vorn    = cos θ · V + sin θ · W
seitlich = −sin θ · V + cos θ · W
```

**Zu einem Ziel drehen.** Aus dem Fußpunkt `(r₁, l₁)` zum Ziel `(r₂, l₂)`:

```
θ = atan2(Δr − Δl, Δr + Δl), auf 45 Grad gerundet
```

Im Bild, mit dx und dy vom Fußpunkt zum Ziel: `θ = atan2(dx / 24, dy / 12)`.
Gerundet wird immer, auch wenn das Ziel schräg liegt. Eine Figur in 30 Grad
gibt es nicht.

**Der Körper dreht sich mit.** Von vorn ist er breiter als im Profil; dort ist
der Bauch etwas runder als der Rücken, und der Kopf sitzt leicht vor dem Rumpf.
Vor allem tragen Arme, Beine und das Gesicht die Richtung.

**Das Gesicht liegt auf einer Kugel.** Jedes Auge sitzt im Winkel θ ± α auf
dem Kopf, mit α = asin 0,36:

```
x = Kopfmitte + hr · sin(θ ± α) · (1 − 0,25 · |sin θ|)
Stauchung c = cos(θ ± α) / cos α, höchstens 1
```

Ein Auge mit `c ≤ 0,13` ist nicht zu sehen. Ein Punktauge wird zur Ellipse mit
der Breite `max(c, 0,7)`, ein Bogenauge (froh, zu) mit `max(c, 0,35)`. Der
Mund sitzt bei `0,66 · hr · sin θ` und ist zu sehen, solange `cos θ > −0,05`;
seine Breite schrumpft mit `max(cos θ, 0,45)`. Mit
schmaleren Werten verschwand das Gesicht im Szenenmaß 0,72 am Rand des Kopfes,
und eine Figur im Profil sah aus wie von hinten. In der Vorderansicht ergibt das
genau das Gesicht der Mimik-Vorlagen.

**Von hinten hat der Kopf kein Gesicht.** Kein Haar, kein Ohr, nur der Kreis.

**Eine Draufsicht gibt es nicht.** Die Figur steht in derselben Isometrie wie
jede Szene. Von oben wäre sie ein Kreis mit zwei Armen und kein Mensch mehr.

Die acht Richtungen, stehend und in Freude:
[`figur-richtungen.svg`](project/assets/figur/figur-richtungen.svg); einzeln als
`figur-richtung-000.svg` bis `figur-richtung-315.svg`.

## Strich

| Was | Wert |
| --- | --- |
| Umriss der ganzen Figur | 2,5 in jeder Vorlage, in Szenen näher heran kräftiger ([`VIDEO.md`](VIDEO.md), Abschnitt 4) |
| innere Linien (Rand eines Teils vor einem anderen) | 2,5, durchgehend von Rand zu Rand |
| Enden und Ecken | rund (`stroke-linecap: round`, `stroke-linejoin: round`) |
| Mund, Brauen, geschlossene Augen | 1,8 |
| Augen als Bögen, Mund bei „froh" | 2 |
| alles im Gesicht unter Maß 0,9 | 1,6 |

Der Umriss wächst nicht mit der Größe der Figur. Eine kleine Figur hat damit
denselben Strich wie eine große und steht neben den Kanten der Szene (3)
gleich kräftig da. Nur in einer Szene, in der die Kamera näher herangeht,
werden alle Striche der Bühne gemeinsam kräftiger ([`VIDEO.md`](VIDEO.md),
Abschnitt 4).

Das Token `--nz-stroke-heavy` (4) gilt für Zeichen, nicht für die Figur. Die
Szenen zeichnen ihre Kanten mit 3, die Figur mit 2,5.

## Farbe

| Teil | Hell | Dunkel |
| --- | --- | --- |
| Flächen (Körper, Kopf, Glieder, Hände, Schuhe) | Weiß (`--nz-surface`) | `--nz-surface` |
| Umriss, Augen, Mund | Tinte (`currentColor`) | `currentColor` |

* **Die Figur ist nie grün** (Auftraggeber, 17. 12. 2026): Körper, Kopf und
  Glieder sind weiß mit Tintenumriss. Die eine grüne Stelle eines Bildes
  (Hausregel 18) liegt woanders: im Häkchen des Ausdruckskits oder an dem
  Ding, um das es geht ([`DINGE.md`](DINGE.md), Abschnitt Zustände).
* **Die Figur steht nie auf Grün** und trägt keinen Text.
* Im dunklen Erscheinungsbild tauschen Fläche und Linie über die Marken. In der
  Webseite geschieht das von selbst, weil die Klassen `.fs`, `.fg`, `.fi`,
  `.glied`, `.glied-i` und `.mund` keine festen Farben tragen. Die Vorlagen hier
  tragen feste Werte (`#000000`, `#FFFFFF`, Grün nur im Häkchen), damit sie in jedem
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

**Nicht vorgesehen:** ein trauriges, wütendes oder ängstliches Gesicht. Die
Figur zeigt Aufmerksamkeit und Freude, keine Not. Ein Problem steht in einer
Szene als Gegenstand da (ein Riss, ein Stapel), nicht im Gesicht eines
Menschen. Braucht eine Erzählung einen Menschen in Sorge oder Ärger, trägt das
die Haltung, und das Gesicht bleibt mild (siehe
[Ausdruck und Gestik](#ausdruck-und-gestik)).

## Haltungen

| Haltung | Vorlage | Arme | Gesicht |
| --- | --- | --- | --- |
| stehend | `figur-stehend-*.svg` | hängend | lächeln |
| Freude | `figur-freude-*.svg` | hoch | froh |

Die Webseite nutzt nur diese zwei. Weitere Haltungen stehen im Baukasten
[Ausdruck und Gestik](#ausdruck-und-gestik): Die Figur darf zeigen und gehen.
Aus dem Baukasten rennt sie nicht und greift nicht: Seine Haltungen sind fertig
gezeichnet. Was sie schon in der Hand hat, hält sie die ganze Szene
([Etwas halten](#etwas-halten)). In einem Motiv
([`EFFEKTE.md`](EFFEKTE.md)) rechnet `MENSCH` jedes Bild aus Gelenken, dort
greift, trägt und läuft sie. Wenn eine Szene mit der Figur aus dem Baukasten sagen soll, dass
jemand etwas tut, steht die Figur neben der Sache, und die Sache bewegt sich.

## Größen

| Maß k | Vorlage | Wo |
| --- | --- | --- |
| 1,44 | (keine, `figur(k=1.44)` in `build-ausdruck.py`) | Video: Szenenmaß 0,72 × Maßstab 2, Umriss bleibt 2,5 ([`VIDEO.md`](VIDEO.md)); in Halbtotale und Halbnah 2,88 und 5,76 ([`project/kamera/`](project/kamera/)) |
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
  Kompass mit vier im Kreis, eine Illustration der Webseite; im Video gilt
  die Grenze ohne Ausnahme ([`VIDEO.md`](VIDEO.md), Abschnitt 7). Mehr Figuren hießen früher „viele Leute" und
  wurden zum Gewimmel.
* **Niemand steht vorn in der Mitte.** Dort steht die Sache, um die es geht.
  Die Figuren stehen links und rechts davon oder dahinter.
* **Abstand mindestens eine Einheit** zwischen zwei Fußpunkten, gemessen auf
  dem Boden. Arme und Köpfe dürfen sich nicht überdecken.
* **Linien zwischen Menschen** (wer mit wem spricht) beginnen knapp über dem
  Scheitel und laufen nach oben: im Szenenmaß 0,72 bei 72 über dem Fußpunkt.
  Eine Linie, die vor einem Gesicht vorbeigeht, durchstreicht es.
* **Wer miteinander spricht, sieht sich an.** Zwei Figuren im Gespräch stehen
  Profil gegen Profil, oder über Eck in 45 Grad. Am Tisch schaut jede zur
  Tischmitte. Wer vorträgt, schaut zum Publikum; das Publikum steht vorn und
  zeigt den Rücken.
* **Nur wer kein Gegenüber hat, schaut nach vorn.** Eine einzelne Figur ohne
  Ziel schaut zum Betrachter. Stehen zwei nebeneinander und schauen beide nach
  vorn, sagt das Bild: Sie gehören zusammen und reden mit Ihnen.
* **Offen stehen.** Liegt das Ziel hinter einer Figur, dreht sie sich in
  einer kleinen Szene nur bis ins Profil, wie ein Schauspieler, der zum
  Publikum offen bleibt. Den Rücken zeigt sie nur, wo die Szene ihn braucht:
  im Vortrag, vor einer Tafel, vorn an einem Platz. Ohne diese Grenze zeigten
  im Kreis der Webseite zwei von drei den Rücken. In der Webseite heißt das
  `Bau.figur(B, b, { zu })`, die Ausnahme `ruecken: true`.
* **Im Kreis schaut jede zur Mitte.** Wer vorn im Kreis steht, zeigt den
  Rücken; dann ist die Mitte des Kreises die Sache, um die es geht.
* **Linien zu einem Tisch** beginnen in Höhe der Hände, im Szenenmaß 0,72 bei
  26 über dem Fußpunkt, und laufen zur Tischplatte.

Sieben Anordnungen als Vorlage:
[`figur-gruppen.svg`](project/assets/figur/figur-gruppen.svg) (Gespräch, am
Tisch, Vortrag, Kreis, vor einer Tafel, gegenüber, nebeneinander).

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

**Körper und Schwerkraft** (entschieden am 25. 12. 2026, gilt überall, wo sich eine
Figur bewegt, auch in Metaphern):

* **Füße rutschen nicht.** Ein aufgesetzter Fuß bleibt auf seinem Punkt, bis er sich
  hebt; die Schritte haben Anfang und Ende. Ausgenommen ist nur Glattes wie Eis.
* **Beim Gehen steht immer ein Bein hinter dem Körper** (entschieden am 26. 12. 2026).
  Die Schritte sind lang, die Beine gestreckt, das Gewicht liegt zwischen den Füßen;
  der Oberkörper steht nie hinter beiden. Tempo und Schrittlänge schwanken ein wenig,
  die Arme schwingen locker nach. Auch beim Laufen setzt der Fuß dicht unter dem Körper
  auf und drückt hinten ab.
* **Umkehren ist eine Wendung:** Die Figur bremst auf dem vorderen Fuß, lehnt sich schon
  zurück, dreht sich am Ort und geht aus der Drehung weiter, ohne Halt.
* **Im Stand steht ein Fuß vor dem anderen,** im Profil um eine halbe Schuhlänge.
* **Arme setzen an der Schulter an** und knicken nach außen oder nach hinten, nie nach
  innen oder hinter den Rücken. Von hinten gesehen und im Weggehen hängen sie neben dem
  Körper, nicht davor und nicht gekreuzt. Beide Arme sind zu sehen, solange nicht ein Ding
  davor steht.
* **Bücken läuft durch den ganzen Körper:** erst der Kopf, dann der Oberkörper mit
  rundem Rücken, dann das Becken, das ein wenig nach hinten ausweicht. Die Füße bleiben
  stehen. Ein Körper, der als steifer Strich kippt, ist ein Fehler.
* **Kein Hüpfen auf der Stelle.** Freude zeigen Arme und Kopf. Muss eine Figur springen,
  geht sie in die Knie, stößt sich ab, die Beine lösen sich nacheinander, und sie
  federt die Landung ab. Die Geste `huepfen` und der Ausdruck `begeisterung` aus dem
  Baukasten sind älter und zeigen nur einen Sprung am Ort; eine neue Szene nimmt
  stattdessen `freude`.
* **Wer hängt oder schwingt, schwingt ganz:** Rumpf, Beine und Füße folgen nacheinander.
* **Hände greifen.** Ein Ding liegt in der Hand und in der richtigen Ebene: vor der
  Handfläche, hinter den Fingern. Es bewegt sich nur, wenn etwas es bewegt.
* **Wer sitzt, sitzt tief** (28. 12. 2026): Die Sitzfläche liegt 14 bis 17 Einheiten über
  dem Boden, die Füße stehen davor und berühren ihn. Bei 22 Einheiten ist die Hüfte so
  hoch wie im Stehen, und Sitzen sieht wie Stehen aus.

`project/effekte/kern/mensch.js` rechnet diese Bewegungen für Metaphern
([`EFFEKTE.md`](EFFEKTE.md), „Zeichnen“). Bildfolgen: [`project/mensch/`](project/mensch/),
geschrieben und geprüft von `scripts/build-mensch.mjs` (stehende Füße, Griff, Ellbogen).

Ausgenommen sind die Szenen, die aus Skripten erzeugt werden (Sessel,
Werkzeugrolle, Leinen los). Dort darf sich die Figur träge bewegen, mit
Schritten über 180 ms, Stauchen und Strecken. Diese Ausnahme ist an die
Szene gebunden und gilt nicht für eine neue.

Im Film gelten die Werte aus [`VIDEO.md`](VIDEO.md). Dort ist auch ein Wechsel
des Ausdrucks eine Bewegung, gerechnet mit `zwischen()` aus dem Baukasten
[Ausdruck und Gestik](#ausdruck-und-gestik). Längere Bewegungen (Auftritt,
Gehen, Drehen, Wenden, Hinsetzen, Staunen, Zeigen, Freude, Ungeduld …) sind Posenfolgen in
[`project/bewegung/`](project/bewegung/); `scripts/build-bewegung.py` zeichnet
jedes Bild mit `figur()` und prüft Fußkontakt, Anschlüsse und die Grenze von
5 % für Stauchen und Nachschwingen. Kontaktbögen unter
[`project/assets/bewegung/`](project/assets/bewegung/). Stand: experimentell.

Auf ein Ding zeigt die Figur halb zugewandt (entschieden am 17. 12. 2026):
Sie steht rechts vom Ding, wendet sich in 315° zu ihm und streckt den Arm
nach vorn (Geste `zeigen-ding`, Bewegung `zeigen`, zurück mit `zeigen-ende`).
Dinge zeigen ihre Vorderseite nach rechts vorn, zur hellen Seite; gespiegelt
läge ihr Raster auf der falschen Seite. Das Ding reagiert mit einem Wechsel
seines Zustands ([`DINGE.md`](DINGE.md), Abschnitt Zustände).

Die Figur geht quer (90°, 270°) und schräg entlang der Bodenkanten (45°, 135°,
225°, 315°), nie frontal und nie von hinten: Dort bewegen sich die Beine kaum,
und das Gehen wirkt wie Trippeln (entschieden am 17. 12. 2026). In einer Szene
beginnt jede Bewegung in der Richtung und am Ort, an dem die vorige endet;
Gehen nach links ist dasselbe Gehen, gedreht. Gedreht wird mit `drehen` und
`drehen-links` um 90°, mit `drehen-halb` und `drehen-halb-links` um 45°.
`scripts/build-kamera.py` meldet Gehen in einer anderen Richtung und eine
Figur, die die Bühne verlässt, als Fehler. Vom Hocker steht die Figur mit
Vorbereitung auf: erst weit vorlehnen, bis das Gewicht über den Füßen liegt,
dann auf der Hauskurve hoch, ohne Strecken (`aufstehen`).

## Die Bühne

Eine Szene ist eine Bühne aus Platten und Quadern in derselben Isometrie.
Beispiel: [`figur-buehne.svg`](project/assets/figur/figur-buehne.svg).

| Was | Wert |
| --- | --- |
| Einheit | r = (24, 12), l = (− 24, 12) |
| Kanten | 3 Bildpunkte, Gehrung (`stroke-linejoin: miter`), eckig |
| linke Seitenfläche | Tinte |
| rechte Seitenfläche | Weiß (`--nz-surface`) |
| Deckfläche | im Film Papier wie der Boden der Orte (`scripts/build-kamera.py`, entschieden am 21. 12. 2026), auf den Vorlagen dieser Datei Weiß |
| Umriss | ein Sechseck um den ganzen Quader, darin ein Y für die inneren Kanten |
| grüne Stelle | höchstens eine je Bild, nie an der Figur |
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
b.figur(iso(T, 5.6, 2.4), ein(520, FALL));
b.figur(iso(T, 3.0, 4.0), ein(640, FALL), { mass: 0.8 });
b.figur(iso(T, 4.0, 1.0), ein(700, FALL), { zu: iso(T, 2.5, 2.5) }); // dreht sich zum Ziel
return b.fertig();                               // setzt den Zeitpunkt der Freude
```

**In einer Präsentation oder einem Plakat:** Die SVG-Dateien aus
`project/assets/figur/` einsetzen, ohne sie zu verzerren. Eine Figur, die
größer gebraucht wird, wird als Ganzes skaliert; dann wächst der Strich mit,
und das ist auf einer Folie richtig. In einer Szene neben anderen Figuren gilt
dagegen: anderes Maß `k`, gleicher Strich.

**In einem neuen Skript:** `scripts/build-figur.py` hat die Funktionen
`figur(k, haltung, mimik, blick, theta=…)`, `gesicht(..., theta)`,
`blick_zu(von, nach)` und `quader(...)`.
Sie geben SVG-Text zurück, mit dem Fußpunkt bei (0, 0).

## Merkmale

**Abgelöst für Filme** (24. Dezember 2026): In Szenen und Erklärvideos trägt
eine Person genau ein Teil aus dem Abschnitt [Aussehen](#aussehen), das Feld
dafür ist `aussehen`. Die acht Merkmale hier bleiben als Vorlagen der Figur
für Standbilder bestehen (`merkmal_name` in `scripts/build-figur.py`); eine
Szene unter `project/kamera/` kennt sie nicht. Der Schal zählt im Film zur
Kleidung, und eine Figur ohne Namen darf dort ein Merkmal tragen.

Nur für benannte Figuren einer Erzählung, etwa einer Serie von
Erklärvideos (Auftraggeber, 16. Dezember 2026). Wer über mehrere Clips
dieselbe Person ist, trägt in jedem Bild dasselbe Merkmal am Körper. Steht
die Figur an ihrem Platz, steht dazu ihr festes Ding aus
[`DINGE.md`](DINGE.md) neben ihr; sie hält es nicht.

* **Acht Merkmale:** Brille, Kopfhörer, Ausweis am Band, Mütze, Stift in der
  Brusttasche, Schal, Umhängetasche, Rucksack.
* **Ein Merkmal je Figur**, innerhalb eines Ensembles jedes nur einmal.
  Figuren ohne Namen tragen keines. Haare, Kleidung und Statur sind keine
  Merkmale in diesem Sinn, sie stehen unter „Aussehen“.
* **Merkmale sind Dinge:** eckig, Tinte und Weiß, nie grün. Bänder und Riemen
  sind schmaler als die Glieder (3,5); Teilungen 1,8. Mütze, Kopfhörer und
  Schal folgen dem Kopf und dem Ansatz des Rumpfs. Der Rucksack ist ein Quader in der
  Isometrie der Dinge mit Klappe und Vortasche; seine Träger laufen über die
  Schulter unter den Arm. Riemen und Band kommen unter dem Kopf hervor.
* **In acht Richtungen:** Was hinter dem Körper liegt, verdeckt er. Die
  Umhängetasche hängt an der linken Hüfte der Figur und ist im Profil links
  nicht zu sehen; dort trägt nur der Riemen. Die Mütze verdeckt die Brauen
  der Mimik „neugierig“.

Im Skript: `figur(..., merkmal_name="brille")`. Alle Merkmale in allen
Richtungen: [`figur-merkmale.svg`](project/assets/figur/figur-merkmale.svg).

## Aussehen

Haare, Bärte, Brillen, Kopfbedeckungen, Kleidung, Statur und körperliche
Merkmale gelten für alle Figuren (Auftraggeber, 23. Dezember 2026). Jede Szene
darf sie nutzen.

**Ein Merkmal, keine Kleidung** (entschieden am 24. Dezember 2026, für alle
Serien): Eine Person trägt genau ein Teil, etwa eine Frisur, eine
Kopfbedeckung, einen Bart, eine Brille oder eine Prothese. Sie trägt keine
Kleidung, keine Schuhe, keinen Schal, keinen Gürtel und keine Handschuhe.
Namenlose Figuren sind neutral oder tragen ebenso höchstens ein Merkmal. In
einer Serie hat jede Person ein anderes. Vorzug hat, was auch von hinten zu
sehen ist; Brille und Bart sind es nicht. Die Kleidungsstücke bleiben im
Bestand, eine Serie nutzt sie nur mit eigener Entscheidung.

In einer Szene unter `project/kamera/` steht das Feld an der Figur:

```
{"id": "a", "ort": [4.6, 4.0], "theta": 315,
 "aussehen": ["grau-gewellt"]}
```

Die 122 Namen stehen nach Gruppen in
[`aussehen.json`](project/assets/figur/aussehen/aussehen.json).

* **Je Gruppe höchstens ein Teil** (Frisur, Bart, Brille, Kopfbedeckung,
  Kleidung, Statur, Schuhe …). Eine Kopfbedeckung verdrängt das Haar über
  ihrem Rand.
* **Einmal beschrieben, überall gezeichnet.** Jedes Teil ist räumlich
  beschrieben und folgt dem Körper in acht Richtungen und in jeder Haltung und
  Bewegung. Es gibt keine eigenen Zeichnungen für Seitenansichten.
* **Eine Person sieht im ganzen Film gleich aus.** Benannte Figuren einer
  Serie behalten ihre Teile in jeder Folge.
* **Nur Weiß und Tinte, als Ton das Punktraster** (grob und fein), nie grün.
  Das Raster endet am Bund und am Saum; Kopf und Hände bleiben frei.
  Rollkragen und Schal liegen unter dem Kopf an. Punktraster wachsen in einer Fahrt
  wie die der Dinge.
* **Kleidung so einfach wie möglich** (entschieden am 24. 12. 2026): keine
  Streifen, kein Karo und kein anderes besonderes Muster, an keinem
  Kleidungsstück. Jedes Oberteil ist weiß mit Umriss (`hemd` in
  `scripts/aussehen/kleidung.py`); den Ton des Rasters tragen nur Hose, Rock,
  Schuhe, Handschuhe und Kopfbedeckung. Ein Stück erkennt man an Schnitt,
  Kragen und einem einzelnen Teil (Krawatte, Latz, Tasche, Nummer), nicht am
  Stoff. Linien laufen durch, von Umriss zu Umriss.
* **Keine Nase und keine Ohren**, auch nichts, was daran hängt (Ohrringe,
  Hörgeräte).
* **Kein Teil steht für eine Rolle.** Kopftuch, Prothese, Bart, Rock oder
  graues Haar sagen nichts über Beruf, Können oder Herkunft der Figur, und das
  Bild macht darüber keinen Witz. In einer Gruppe mischen sich die Merkmale.
* **Keine zweite Linie am Umriss.** Kragen, Knopfleiste und Knöpfe enden von der
  Seite gesehen, bevor sie am Umriss entlanglaufen (Bauch).
* **Keine Linie unter 2 px**, auch nicht an Brille, Falten und Nähten: In der
  Nahaufnahme wirken feinere Linien dünn neben dem Umriss.
* **Keine große Fläche aus Tinte** (nachgebessert am 23. 12. 2026). Große
  Frisuren (Afro, Bob, langes Haar, Pferdeschwanz, halb offen, Vokuhila,
  Lockenmähne), Vollbart und langer Bart sind weiß mit Umriss, eine Fläche je Frisur
  (`HELL` in `scripts/aussehen/__init__.py`); kurze Frisuren und kleine Bärte
  bleiben Tinte. Hosen sind nie Tinte, sondern weiß oder im feinen Raster,
  damit zwei Beine im Gehen und Sitzen zwei Beine bleiben. Schuhe sind hell
  mit einer Sohle in Tinte. Was an Tinte bleibt, zählt zur Tinte im Bild, die
  im Standbild unter 8 % bleibt ([`VIDEO.md`](VIDEO.md)).
* **Ein voller Bart ist Haar, keine Maske** (entschieden am 26. 12. 2026): schmale
  Koteletten, freie Wangen, ein Schnauzbart, unten wenige kräftige Haarspitzen und
  einzelne Strähnen. Er dreht sich mit Kopf und Blick. Ein Mund ist nicht zu sehen; nur
  wer staunt, warnt oder lacht, öffnet ihn als kleines oder großes schwarzes Rund
  (`BARTMUND` in `scripts/aussehen/__init__.py`).
* **Ein Schnauzbart liegt immer unter den Augen**, auch seine Spitzen (Auftraggeber,
  28. 12. 2026). `scripts/build-aussehen.py --check` prüft es. Kinnbart, Ziegenbart,
  Henriquatre und geflochtener Bart gibt es nicht mehr.
* **Brillengläser sind fest** (Auftraggeber, 28. 12. 2026): Sie liegen als ebene Scheiben
  vor dem Gesicht und drehen sich als Ganzes. Schräg werden sie nur schmaler, im Profil
  ragt das nahe Glas vor das Gesicht; sie biegen sich nie um den Kopf (`Gestell` in
  `scripts/aussehen/grund.py`).
* **Ein Kind trägt höchstens ein Merkmal im Gesicht.** Zahnlücke und
  Sommersprossen zusammen lesen sich im kleinen Maß als Fratze.
* **Linien halten Abstand oder fallen zusammen** (nachgebessert am
  24. 12. 2026). Zwischen zwei Linien bleiben im Grundmaß 2 Einheiten Licht,
  sonst liegen sie aufeinander. Der Haaransatz liegt so hoch,
  dass eine Brille frei darunter steht. Hinter einer Brille bleiben die Augen
  im Glas, auch große Augen und ein Blick zur Seite (`BRILLE_AUGE`,
  `BRILLE_BLICK` in `scripts/build-ausdruck.py`). Der Haarkranz der Halbglatze
  läuft als eine Form um den Hinterkopf bis zum Nacken, sein oberer Saum senkt
  sich nach hinten; er steht nicht als Balken am Kopf (25. 12. 2026). Offenes Haar steht so weit vom Kopf,
  dass neben dem Gesicht ein Streifen Haar frei bleibt (`BOB`, `LANG` in
  `scripts/aussehen/haare.py`); beim Afro entfällt ein schmalerer Rand
  neben dem Kopf, dort endet das Haar am Umriss (`ENG`, `_hell`). Kragen
  und Ausschnitt reichen auf beiden Seiten bis an den Umriss des Rumpfs
  (`_bis_umriss` in `scripts/aussehen/grund.py`). Bündchen sind 4,6 Einheiten
  breit.
* **Wenige, klare Teile statt vieler kleiner.** Scheitel auf Haar aus Tinte
  (Cornrows) sind wenige Linien von 2 px, am Rand des Kopfs stehen keine
  (`sicht` in `Rille`); Locs tragen keine weißen Linien. Der Blazer hat
  weder Knopf noch Revers: ein tiefer spitzer Ausschnitt von Umriss zu
  Umriss und die Naht darunter (`spitz`, `naht` in `halsausschnitt`), der
  Kittel ebenso, mit der Brusttasche als einzigem Teil. Der
  Kapuzenpullover trägt vorn einen breiten runden Kragen aus zwei Bögen,
  ohne Kordeln, die Kapuze liegt im Nacken. Ein schmaler Rest eines Teils
  entfällt (`druck`). Ein neues Teil wird schräg und im Sitzen geprüft, nicht
  nur von vorn.
* **Der Ausschnitt ist ein Bogen von Umriss zu Umriss** (nachgebessert am
  24. 12. 2026). Schräg dreht er sich nur halb mit dem Körper: Seine tiefste
  Stelle liegt zwischen Mitte und Rand, beide Enden stehen etwa gleich hoch.
  Ganz mitgedreht lief er als Band über die Brust bis zur Achsel. An einem
  erhobenen Arm endet er in der Kehle zwischen Kopf und Schulter, der
  tiefsten Stelle des Umrisses dort, und nie frei auf dem Rumpf (`_kehle`).
* **Der Hemdkragen ist ein Linienzug von Umriss zu Umriss** (24. 12. 2026):
  Ende, Zipfel, Kerbe in der Mitte, Zipfel, Ende (`kragen` in
  `halsausschnitt`, `KRAGEN` in `kleidung.py`), keine Flächen mit eigenem
  Rand. Er dreht sich ganz mit dem Körper, an seiner Kerbe hängen
  Knopfleiste, Krawatte und Fliege. Am fernen Rand entfällt der Zipfel, im
  Profil und von hinten ist der Kragen eine Linie. Die Kante der Weste am
  Arm entfällt schräg auf der fernen Seite und über einem erhobenen Arm.
* **Kein einzelner Punkt im Gesicht** (entschieden am 24. 12. 2026): Das
  Muttermal ist entfallen.
* **Statur ändert Maß und Schritt.** „Kind“ ist kleiner und macht kleinere
  Schritte, die Füße rutschen nicht.

Die Beinprothese hat einen eigenen Umriss (entschieden am 23. Dezember 2026):
Unter dem Knie ist das Bein ein dünnes Rohr, das hart auf dem Fuß sitzt, am
Rand des Schafts steht ein Band in Tinte. Das Rohr ist das Bein der Figur
selbst (`bein_radien` und `PROTHESE` in `scripts/kontur.py`) und macht Gehen,
Sitzen und Hüpfen mit; zwischen seinen Linien bleiben im Maß 2 mehr als 4 px
Licht. Die Armprothese bleibt auf den Arm gezeichnet, ihre Hand steht im
feinen Raster, nicht in Tinte. Bögen aller Teile, Personen und Haltungen liegen unter
`project/assets/figur/aussehen/`, die Probeszene ist
`project/kamera/aussehen.json`. Im Skript:
`figur(..., aussehen=("afro",))`; ein neues Teil
entsteht in `scripts/aussehen/`.

## Ausdruck und Gestik

Ein Baukasten für Erzählungen, etwa Erklärvideos und Comics (Auftraggeber,
16. Dezember 2026). Er lädt die Figur aus `build-figur.py` und ändert dort
keinen Wert; neu sind nur Teile, die sich kombinieren lassen. Skript:
[`scripts/build-ausdruck.py`](scripts/build-ausdruck.py), Vorlagen unter
[`project/assets/ausdruck/`](project/assets/ausdruck/), alle auf einen Blick:
[`ausdruck-uebersicht.svg`](project/assets/ausdruck/ausdruck-uebersicht.svg).

| Teil | Name im Skript | Auswahl |
| --- | --- | --- |
| Augen | `augen` | punkt, gross, klein, halb, froh, sanft, zu, kneifen |
| Brauen | `brauen` | keine, hoch, gerade, tief, sorge, aerger, skeptisch |
| Mund | `mund` | 15 Formen, von ruhig bis gepresst |
| Kopf | `neigung`, `blick`, `blick_y`, `kopf_dz` | Neigung in Grad, Blick seitlich und senkrecht, Kopf eingezogen |
| Arme | `arme=(links, rechts)` | 38 Haltungen je Seite |
| Beine | `beine` | stehen, breit, gehen, tippen, sitzen, huepfen |
| Körper | `lehne` | Neigung zur Blickrichtung in Grad |
| Zeichen | `zeichen_` | über dem Kopf: frage, ausruf, punkte, haken, kreuz, zickzack; am Körper: stress, puste, sprechen, bewegung, achtung, tippen, sprung; in einer Blase: spricht-frage, spricht-ausruf, spricht-haken, spricht-kreuz, spricht-zeilen, denkt-frage, denkt-punkte |

Daraus sind 30 Ausdrücke in vier Gruppen (positiv, nachdenklich und neutral,
kritisch und negativ, kommunikativ) und 23 Gesten (Zeigen, Grüßen, Hände und
Arme, Stehen, Gehen, Sitzen, Reaktionen) zusammengesetzt.

* **Ein Ausdruck ist Gesicht, Haltung und höchstens ein Zeichen.** Die
  Überzeichnung bleibt mittel: Gesicht und Arme tragen, kein Sprung am Ort
  (Abschnitt Bewegung, Körper und Schwerkraft).
* **Negative Gefühle trägt die Haltung.** Frustration, Enttäuschung,
  Besorgnis, Ärger und Überforderung haben ein mildes Gesicht und kein
  Zeichen.
* **Keine einzelnen Finger.** Die Hand ist ein runder Ballen mit Daumen.
  Zustimmung zeigt die Faust mit dem Daumen nach oben und grünem Häkchen. Dinge stehen neben der Figur
  aus dem Baukasten, oder sie hält eines ([Etwas halten](#etwas-halten)); Präsentieren heißt, zum Ding daneben zu weisen.
* **Zeigen und Gehen sind erlaubt**, mit gestrecktem Arm und mit
  schwingenden Armen im Schritt. Die Figur aus dem Baukasten rennt nicht.
* **Gesten stehen mit ruhigem Gesicht**, damit die Geste allein spricht.
* **Im Gespräch** steht die Figur in 45° oder 315° und schaut zur anderen.
* **Ein freies Zeichen** steht auf der Seite ohne erhobenen Arm, ein Arm vor Auge
  oder Mund liegt hinter dem Kopf. Beides setzt das Skript selbst.
* **Grün** sitzt höchstens im Häkchen, nie auf dem Körper.
* **Unter Maß 0,72** trägt das Gesicht kaum noch. Dort spricht die Haltung,
  oder das Bild nimmt das Porträt (`ausdruck-*-portraet.svg`). Der Avatar
  (`ausdruck-*-avatar.svg`) ist mit 48 und 32 px lesbar, mit 24 px nur grob.

Grenzen: Verschränkte Arme und Hände vor dem Mund sind im Profil nicht
lesbar; diese Haltungen nur in 0°, 45° und 315°. In Videos wechseln
Ausdrücke über `zwischen(a, b, u)`: Arme und Kopf laufen mit der Hauskurve,
das Gesicht wechselt in der Mitte, das Zeichen erscheint am Ende. Dauer nach
[`VIDEO.md`](VIDEO.md).

Im Skript: `figur(k, theta=45, augen="froh", mund="laecheln",
arme=("haengend", "zeigen_seite"))`, oder ein fertiger Eintrag aus
`AUSDRUECKE` und `GESTEN` über `figur(**teile_von(eintrag))`. Geprüft wurde
der Baukasten in sechs Durchläufen: Die Originalposen sind pixelgleich, kein
Paar von Ausdrücken liegt zu nah, 21.904 Kombinationen sind ohne Fehler in
den Ebenen. Protokoll im Gesamtinventar der Erklärvideos
(`master-visual-inventory/production-log/ausdruck-pruefung.md`).

## Sprech- und Gedankenblasen

Entschieden am 24. 12. 2026. Was eine Figur sagt, fragt oder denkt, steht in
einer Blase am Kopf, nicht als loses Zeichen daneben. Skript:
[`scripts/blasen.py`](scripts/blasen.py), gesetzt von
[`scripts/build-ausdruck.py`](scripts/build-ausdruck.py).

* **Form.** Die Blase gehört zum Menschen und ist rund wie die Figur. Wer
  spricht, hat ein Oval mit Zipfel zum Mund; wer denkt, eine Wolke, die an zwei
  Kreisen über der Stirn hängt. Weiß, ein durchgehender Umriss wie die Figur,
  kein Schatten.
* **Wer eine bekommt.** Sprechblase: Fragen, Warnen, Aufmerksam machen,
  Überraschung, Zustimmen, Widersprechen, Empfehlen, Erklären, Kommentieren.
  Gedankenblase: Verwunderung, Verwirrung, Nachdenklichkeit. Drei Zeilen heißen:
  Die Figur spricht, der Wortlaut zählt nicht.
* **Wer keine bekommt.** Zeichen am Körper (Aufatmen, Winken, Aufmerken, Tippen,
  Hüpfen) und das Häkchen neben „Daumen hoch“ bleiben frei.
* **Höchstens eine Blase je Figur.** Sie ist das eine Zeichen der Figur.
* **Grün** ist höchstens das Häkchen, wenn es die grüne Stelle des Bildes ist.
* **Ort.** Neben dem Kopf auf der Seite, zu der die Figur schaut. Liegt dort eine
  erhobene Hand, steht die Blase über dem Scheitel; über Haar und Hut rückt sie
  höher. Sie verdeckt kein Gesicht und keine Hand. Das setzt das Skript selbst.
* **Inhalt in einer Szene.** `"sagt"` oder `"denkt"` steht an der Figur oder in
  ihrer `spur`, allein oder neben `ausdruck` und `geste`: ein Zeichen (`?` `!` `…`
  `✓` `✗`), `zeilen`, ein Name aus dem Zeichensatz (`icon-calendar`) oder ein
  Stichwort mit höchstens drei Wörtern (`Ab Montag!`), breit in zwei Zeilen. Nie ein
  ganzer Satz. `""` nimmt die Blase weg, eine neue Haltung auch.
* **Bewegung.** Die Blase wächst in 15 Bildern aus ihrer Spitze, der Gedanke
  Kreis für Kreis, zusammen mit der Haltung als eine Bewegung; ebenso geht sie
  zurück. Löst eine Blase die andere ab, teilen sie sich diese Zeit. Bei der
  Bewegung „Staunen“ kommt sie zuletzt und wächst in 7 Bildern.
* **Geprüft wird** in `scripts/build-kamera.py`: Die Blase liegt über allem auf der
  Bühne, in der freien Fläche und nicht in der Untertitelzone, trifft kein Gesicht,
  keine Hand, kein Wesen, keine Einblendung und keine andere Blase; passt der Platz
  neben dem Kopf nicht, nimmt sie den über dem Scheitel oder die andere Seite. Ein
  Stichwort hält den Sicherheitsrand und ist mindestens 32 px groß, also ab der
  Halbtotale; ein Zeichen allein bleibt 24 px vom Bildrand. Probe:
  `project/kamera/blasen.json`.

## Haltung in einer Szene

Entschieden am 23. 12. 2026. Ausdruck, Geste, Mimik und Sitzen ruft eine Szene aus
`project/kamera/` beim Namen auf (Namen: KATALOG.md, Abschnitt Figur).

- **Von Anfang an:** `"ausdruck": "skepsis"` oder `"geste": "winken"` an der Figur
  setzen den ganzen Körper samt Zeichen, `"mimik": "froh"` nur das Gesicht. Ausdruck
  und Geste schließen einander aus, eine Mimik kann dazukommen.
- **Im Lauf der Szene:** Ein Eintrag der `spur` mit `ausdruck`, `geste` oder `mimik`
  (statt `bewegung`) wechselt die Haltung in 15 Bildern auf der Hauskurve: Arme, Kopf
  und Rumpf gleiten, Gesicht und Zeichen wechseln hart am Ende. Das ist eine Bewegung
  wie jede andere: eine zur selben Zeit, 4 Bilder vor dem Stichwort. `{"geste": "stehen"}`
  führt in die Grundhaltung zurück; Gehen und Zeigen beginnen nur dort.
- **Sitzen:** `"sitzt": "stuhl2"` setzt die Figur auf einen Sitz der Szene (`stuhl`,
  `stuhl-hinten`, `sofa`), Ort und Richtung kommen vom Stuhl: 45°, von hinten 225°, gespiegelt
  315° und 135°. In der Spur setzt sich `{"bewegung": "hinsetzen", "auf": "stuhl"}`;
  der Ort der Figur ist dann der Sitz, sie wartet einen Schritt davor. `aufstehen`
  gibt den Stuhl frei. Die Figur sitzt an der Lehne, nicht in der Mitte der
  Sitzfläche (`SITZ_TIEFE` in `scripts/build-kamera.py`). Auf dem Stuhl von hinten ist
  der Körper nie abgeschnitten (Auftraggeber, 24. 12. 2026): Körper und Oberschenkel
  liegen ganz auf dem Sitz, vor der Lehne; Unterschenkel und
  Schuhe hängen vor der Vorderkante, der Sitz verdeckt sie. Hängende Arme legen die
  Hände in den Schoß (`_im_sitz`, Beinlagen `sitzen_rueck` und `sitzen_rueck_oben`). Auf einem Stuhl von vorn
  liegen sie auf den Oberschenkeln, nie vor Sitz und Stuhlbein. Die Gesten `sitzen` und `gehen` des
  Baukastens sind in einer Szene `sitzt` und die Bewegung `gehen`.
- **Gemeldet wird:** ein unbekannter Name, ein unbekanntes Feld an der Figur oder in
  ihrer Spur, ein Sitz, der keiner ist, Hinsetzen neben den Stuhl (mit beiden Orten).
- Im Sitzen tragen Ausdruck und Geste Arme, Kopf und Gesicht, die Beine bleiben
  sitzen. Höchstens ein Zeichen je Figur, das grüne Häkchen zählt als der eine
  grüne Fleck des Bildes.

- **An einem Ort ohne Strichzeichen** (entschieden am 24. 12. 2026): Vor Wand,
  Fenster und Möbeln liest sich ein Strichzeichen nicht. Steht die Szene an einem
  `ort`, tragen Haltung und Gesicht den Ausdruck allein; nur das Feld mit dem
  grünen Häkchen bleibt, dazu jede Blase, denn sie hat eine eigene weiße Fläche. Auf der leeren Bühne gilt der Baukasten unverändert.
- **Regung im Stand** (entschieden am 24. 12. 2026): Jede Figur blinzelt, solange sie
  stillsteht, je Figur versetzt. `"regung": "hoert"` lässt sie alle 7,5 s beim
  Zuhören nicken (6°), `"spricht"` alle 5,5 s schwächer im Reden (4°). Die Regung
  zählt nicht als Bewegung und hält 3 Bilder Abstand zu den eigenen
  (`figur_im_stand` in `project/kamera/regeln.json`). `scripts/build-kamera.py`
  nennt ihre Kästen unter `regung` in der Bilddatei, für `pruefe-video.py --regung`.

Proben: `project/kamera/haltung.json`, Bogen `project/assets/kamera/kamera-haltung.svg`;
`project/kamera/bildregeln.json` (Regung, Zwischengröße, Karte, die wieder geht).

### Etwas halten

Seit dem 27. 12. 2026 hält die Figur an jedem Ort und auf jeder Bühne etwas in der Hand:
`"haelt": "karton"` an der Figur. Das Ding ist von Bild 0 an da und bleibt die ganze Szene, auch beim
Gehen und Sitzen. Es liegt im Raum der Figur und stimmt in allen acht Richtungen; von
hinten verdeckt es der Körper.

- **In beiden Händen:** `blatt`, `stapel`, `mappe`, `klemmbrett`, `buch`, `karton`, `laptop`. Dazu geht nur `mimik`.
- **In einer Hand:** `tasse`, `handy` vor der Brust, `koffer` am Griff. Der andere Arm bleibt frei für eine
  einarmige Geste. Schräg und im Profil hält die nahe Hand.
- Ein Blatt, ein Buch oder eine Mappe wendet sich im Profil zum Betrachter, sonst bliebe ein Strich.
- Aufschriften trägt es nicht, sie wären in diesem Maß nicht zu lesen. Soll jemand ein Wort sehen, steht es als
  Einblendung daneben oder die große Hand hält das Ding aus der Nähe.
- **Nehmen, abstellen, weiterreichen** ist eine Handlung ([`HANDLUNG.md`](HANDLUNG.md)).

Dinge und Maße: `scripts/halten.py`. Probe: `project/kamera/halten.json`.

## Was die Figur nicht hat

* keine einzelnen Finger: Die Hand ist ein runder Ballen mit einem Daumen
  (Auftraggeber, 24. Dezember 2026)
* keinen Hals: Der Kopf liegt auf dem Rumpf
* keine Nase und keine Ohren
* keinen Schatten und keine Schattierung
* keine Hautfarbe; sie ist weiß, weil die Fläche weiß ist, nicht weil die
  Person es ist
* kein Requisit, das zu ihr gehört. Was sie in einem Motiv greift, ist ein Ding
  der Szene und bleibt danach liegen

Haare, Kleidung und Statur trägt sie nur, wenn die Szene sie nennt (siehe
„Aussehen“). Ohne Angabe steht die neutrale Figur für jeden Menschen, der mit
nozilla arbeitet, und legt sich nicht auf eine Gruppe fest. Wer eine bestimmte Person
zeigen will, zeigt ein Foto.

## Vorlagen

| Datei | Inhalt |
| --- | --- |
| `figur-stehend-{100,072,058,047}.svg` | Grundhaltung in vier Größen |
| `figur-freude-{100,072,058,047}.svg` | Arme hoch, froh |
| `figur-mimik-{ruhig,laecheln,brauen,staunen,zu,froh}.svg` | der Kopf mit jeder Mimik |
| `figur-mimik-blick.svg` | alle Mimiken mit drei Blickrichtungen |
| `figur-richtung-{000,045,…,315}.svg` | stehend in jeder der acht Richtungen |
| `figur-richtungen.svg` | alle acht Richtungen, stehend und in Freude |
| `figur-gruppen.svg` | sieben Anordnungen von zwei bis vier Figuren |
| `figur-konstruktion.svg` | alle Maße und Ankerpunkte, vierfach |
| `figur-buehne.svg` | Platte 6 × 6 mit zwei Figuren, die sich ansehen |
| `figur-merkmal-{brille,kopfhoerer,ausweis,muetze,stift,schal,tasche,rucksack}.svg` | ein Merkmal, von vorn |
| `figur-merkmale.svg` | alle acht Merkmale in acht Richtungen |

Unter `project/assets/figur/aussehen/`:

| Datei | Inhalt |
| --- | --- |
| `aussehen.json` | alle Namen nach Gruppen |
| `aussehen-{haare,kopf,kleidung,koerper}.svg` | jedes Teil einzeln |
| `aussehen-personen.svg` | Personen aus mehreren Teilen in mehreren Richtungen |
| `aussehen-haltungen.svg` | Personen in Haltungen und Bewegung |

Unter `project/assets/ausdruck/`:

| Datei | Inhalt |
| --- | --- |
| `ausdruck-<name>.svg` | 30 Ausdrücke, ganze Figur, Maß 1,0 |
| `geste-<name>.svg` | 23 Gesten, ganze Figur, Maß 1,0 |
| `ausdruck-<name>-portraet.svg` | Kopf und Schultern |
| `ausdruck-<name>-avatar.svg` | Avatar mit Rand |
| `ausdruck-uebersicht.svg` | alle Ausdrücke und Gesten mit Namen |

Neu erzeugen und prüfen:

```
pip install -r scripts/requirements.txt
python3 scripts/build-figur.py
python3 scripts/build-figur.py --check
python3 scripts/build-aussehen.py
python3 scripts/build-aussehen.py --check
python3 scripts/build-ausdruck.py
python3 scripts/build-ausdruck.py --check
```
