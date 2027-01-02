# Tiere

**Gute digitale Dienste.**

Wo in einem Bild von nozilla ein Tier vorkommt, ist es eines aus diesem Satz
oder nach seinen Regeln gezeichnet. Die Vorlagen liegen unter
[`project/assets/tiere/`](project/assets/tiere/) und werden von
[`scripts/build-tiere.py`](scripts/build-tiere.py) erzeugt. Wer ein Tier
ändern oder ergänzen will, ändert das Skript.

Vierzehn Tiere gibt es außerdem aus Fotos geschnitten, etwa `collage:hund`
([`COLLAGE.md`](COLLAGE.md), Dinge und Tiere). Zweck und Höchstzahl gelten dort ebenso.

## Grundsatz: Lebewesen rund, Dinge eckig

Tiere sind Lebewesen. Sie werden rund gezeichnet wie die Hausfigur
([`FIGUR.md`](FIGUR.md), Hausregel 31). Eine eckige Taube las sich als
Gegenstand und wirkte plump (Auftraggeber, 14. Dezember 2026).

## Regeln

| Was | Wert |
| --- | --- |
| Umriss | 2,5, runde Enden und Ecken; in Szenen näher heran kräftiger ([`VIDEO.md`](VIDEO.md), Abschnitt 4) |
| Flächen | Weiß; Grün nur auf dem Körper, eine grüne Stelle je Bild |
| Innere Linien | höchstens drei, Stärke 1,8 (Flügel, Ohr, Kieme) |
| Schwarze Flächen | nur Auge, Schnabel, Nase; keine Schraffur, kein Fell aus Strichen; ausgenommen die Fassungen „flächig schwarz“ |
| Umriss | ein Pfad für Körper, Hals und Kopf, bei Hund und Katze auch für Schwanz und Kiefer, damit keine Naht entsteht |
| Beine | gerade Röhren (`glied()` aus `scripts/build-figur.py`), vor dem Körper gezeichnet, damit er ihre oberen Enden verdeckt |
| Beine von Hund und Katze | Leib, Beine und Schwanz sind eine Form (23. und 25.12.2026): Keule oder Schulter, Gelenk, schmaler Lauf, Pfote, ohne Knick am Leib; ferne Beine trennt nur eine Linie. Dieselbe Form (`hund_leib()`, `katze_leib()` in `scripts/wesen/modelle_probe.py`) tragen Vorlage, Fassungen, Ansichten und Gang |
| Blick | nach rechts; nach links gespiegelt (`scale(-1 1)`); auf dem Gerüst auch von vorn und schräg (Abschnitt Fassungen und Ansichten) |
| Mimik | ein Auge, das auf- und zugehen kann (Abschnitt Miene); kein Mund außer bei Hund und Katze; keine traurigen oder bösen Gesichter |
| Größe | Grundmaß der Figur (Figur 1,0 ist 96 hoch). Kleine Tiere sind größer, als sie wären |
| Stacheln, Federn, Fell | als runde Buckel im Umriss, nie als Bündel einzelner Striche |

## Bestand

Taube, Spatz, Ente, Hund, Katze, Igel, Fisch, Biene, Kiebitz (stehend und
brütend), jeweils weiß und grün (`tier-<name>.svg`, `tier-<name>-gruen.svg`).
Eine Pose ist ein eigener Eintrag (`kiebitz`, `kiebitz-bruetend`). Der Kiebitz
trägt die Federholle als schmales Nebenteil und das Brustband als Linie;
brütend sitzt er mit dem Bauch auf dem Boden oder im Nest
([`DINGE.md`](DINGE.md), Nest). Übersicht neben der Hausfigur:
[`tiere-uebersicht.svg`](project/assets/tiere/tiere-uebersicht.svg), dreifach
zum Nachzeichnen: [`tiere-gross.svg`](project/assets/tiere/tiere-gross.svg).

## Fassungen und Ansichten (entschieden am 18. Dezember 2026)

Wie die Fabelwesen haben die Tiere Fassungen: eine Zeichnung in einem Stil,
ausgewählt vom Auftraggeber. Stile, Regeln und Gerüst stehen in
[`WESEN.md`](WESEN.md), Abschnitte Fassungen und Ansichten. Die Vorlagen
liegen unter [`project/assets/tiere/fassungen/`](project/assets/tiere/fassungen/)
und werden von [`scripts/build-fassungen.py`](scripts/build-fassungen.py)
erzeugt, das Register mit Prüfsummen ist
[`fassungen.json`](project/assets/wesen/fassungen.json).

Vögel von vorn (nachgebessert am 23. Dezember 2026): Der Leib ist auf dem
Gerüst so breit wie ein Vogel von vorn (`breite` 0,8 bis 0,9 in `vogel()`,
`scripts/wesen/modelle.py`), beide Augen stehen im Bild, und die flächige
Fassung trägt bis 30° eine kleine Schnabelspitze als Linie. Vorher war die
Vorderansicht ein schwarzes Oval.

Hund, Igel und Fisch (nachgebessert am 23. Dezember 2026): Der Hund hat Beine
wie die Katze statt gerader Röhren. Leib und Beine sind eine Form mit Keule
oder Schulter, Gelenk, Lauf und Pfote (`hund_leib` in
`scripts/wesen/modelle_probe.py`, auf dem Gerüst `relief.VerbundZ`); das
Gelenk knickt, wenn sich das Bein im Trab hebt. Der Igel ist von vorn breit
und flach mit runden Buckeln über Rücken und Seiten, sein Gesicht hat einen
Rand und einen Mund. Der Fisch ist von vorn voller und trägt Maul,
Brustflossen und die Rückenflosse als Spitze. Was ein Tier nur von vorn
zeigt, steht bis 30° (`nur_vorn` in `scripts/wesen/modelle.py`).

| Tier | Fassungen |
| --- | --- |
| Taube | flächig |
| Spatz | flächig |
| Hund | flächig |
| Katze | Umriss allein, flächig |
| Igel | flächig |
| Fisch | flächig |
| Biene | flächig |
| Kiebitz | Bestand, flächig |
| Kiebitz brütend | flächig |

* Die Ente hat keine Fassung.
* Auf dem Gerüst steht jedes Tier vorn (0°), schräg (±45°) und im Profil
  (±90°); das Profil ist die gezeichnete Seitenansicht. Bogen:
  [`tiere-ansichten.svg`](project/assets/tiere/tiere-ansichten.svg)
  (`scripts/build-ansichten.py`).
* Von vorn sind seitlich gezeichnete Tiere schmaler als im Profil (Fisch, Hund). Der Hund hat
  von vorn ein Maul und trägt flächig bis 30° schwarze, weiter abstehende
  Ohren ohne weißen Rand.

## Im Film

In einer Szene unter `project/kamera/` steht ein Tier unter `tiere`
(`scripts/build-kamera.py`, Probe `project/kamera/tiere.json`): Es taucht aus
dem Boden auf, dort, wo genug freie Fläche der Bühne um es liegt, kann grün
werden und sinkt dort wieder ab, mit 33 Bildern Stand davor (entschieden am
18. 12. 2026, ersetzt den Auftritt von der Seite). Taube, Spatz, Biene und
Kiebitz (`OBEN` in `scripts/build-tiere.py`) können, wo es passt, mit
`"von": "oben"` von oben kommen und nach oben davonfliegen, auch auf ein Ding
(Ort mit Höhe z über seiner Fläche; dieses Ding steht ihm nicht im Weg).
Die Regeln für die freie Fläche um die Öffnung und den freien Weg von oben
stehen in [`WESEN.md`](WESEN.md), Abschnitt Bewegung. Ein Tier blickt nach
rechts oder mit `"blick": "links"` gespiegelt nach links. Ein Tier zählt zu
den drei Figuren je Bild; eine Bezeichnung oder ein Zeichen kann an ihm
stehen. Probe mit Kiebitz:
[`project/kamera/kiebitz.json`](project/kamera/kiebitz.json). Einer brütet im
Nest (Ort mit Höhe z), ein zweiter kommt von oben und landet neben der Figur.
Ein Wechsel der Pose (stehend zu brütend) ist noch nicht vorgesehen.

Die Tiere sind im Maß des Zeichens gezeichnet, eine Katze reicht der Figur so bis
zur Hüfte. Neben Menschen und Möbeln macht `"groesse"` (0,5 bis 1) ein Tier
kleiner, etwa die Katze auf dem Tisch mit 0,62; die Striche bleiben im Maß der
Szene (entschieden am 24. 12. 2026). Mit `"fassung"` gibt es das noch nicht.

Mit `"fassung"` steht ein Tier als Fassung auf seinem Gerüst. Es hat dann eine
`"ansicht"` statt `"blick"`, lebt im Stand und kann handeln, sich drehen und
gehen, ohne `gruen` (entschieden am 18. 12. 2026). Regeln und Probe stehen in
[`WESEN.md`](WESEN.md), Abschnitt Fassung in einer Szene. Ohne Angabe steht
ein Tier im Profil (90°), wie es gezeichnet ist. Der Kiebitz brütend bleibt
stehen, Fisch und Biene schwimmen und fliegen in ihrer Gangart.

## Miene, Maul und Lauf (25. Dezember 2026)

Jedes Tier öffnet und schließt die Augen und zeigt damit, wie es ihm geht. Bogen:
[`tiere-miene.svg`](project/assets/tiere/tiere-miene.svg). In der Szene steht `"miene"` am Tier. Ohne
Schritt trägt es sie von Anfang an; mit dem Schritt `gesicht` sieht es erst normal aus und wechselt
dann, dazwischen ist das Auge zu. Mit `"fassung"` gibt es das nicht. Probe:
[`project/kamera/tiere-miene.json`](project/kamera/tiere-miene.json).

| Miene | Bedeutung |
| --- | --- |
| `offen` | wach, so ist die Vorlage gezeichnet |
| `zu` | schläft, genießt |
| `froh` | freut sich; der Hund öffnet dabei das Maul |
| `staunt` | staunt, erschrickt |
| `muede` | müde, gelangweilt |
| `skeptisch` | zweifelt, kneift das Auge zusammen |

Der Hund hat ein Maul, das sich öffnet, und trägt darin etwas: `"traegt": "stock"` oder `"blatt"`.
Der Unterkiefer ist keine Klappe: Er wächst aus Hals und Backe, Kopf und Kiefer haben einen gemeinsamen
Umriss, und im offenen Maul sieht man den Hintergrund, kein Schwarz. Auch der Schwanz von Hund und Katze
geht ohne Linie in den Körper über, ebenso beim Wedeln. Eine Linie im Inneren steht nur dort, wo ein nahes
Bein vor einem fernen liegt, bei der Katze nicht an der Brust. Im grünen Tier haben Leib, Beine und Schwanz
deshalb eine Farbe.
Für den Lauf gibt es Trab und Galopp (`hund_bild(lauf=…)`). Die Pfote steht am Boden, während der Leib
darüber nach vorn geht, und schwingt erst in der Luft nach vorn. Die Phase kommt aus dem Weg
(`hund_schritt`), sonst rutschen die Pfoten; `--check` prüft beides. Bogen:
[`tiere-hund.svg`](project/assets/tiere/tiere-hund.svg).
In einer Handlung setzt er sich: Requisit `hund` mit `werte: {"sitzt": 0}` und später 1, gebaut von `scripts/build-hundsitz.py`
aus denselben Formen (HANDLUNG.md). Das Tier braucht weiterhin einen Zweck.

Schwein und Elefant gibt es von vorn, nur für die Motive ([`EFFEKTE.md`](EFFEKTE.md)): `schwein()` und
`elefant()` in `project/effekte/kern/tiere.js`, mit denselben Mienen, Blick, Blinzeln, Ohren und Rüssel.

## Regung im Stand (entschieden am 18. Dezember 2026)

Ein Tier, das steht, regt sich wie ein Fabelwesen ([`WESEN.md`](WESEN.md),
Abschnitt Regung im Stand): in kurzen Stößen das, wofür es bekannt ist, wenige
Schläge im Rhythmus, dann Ruhe. Dazwischen blinzeln Tiere (seit dem 25. 12. 2026).
Die Regung zählt nicht als Bewegung ([`VIDEO.md`](VIDEO.md), Abschnitt 6).
Takt und Teile in `scripts/build-tiere.py` (`REGUNG`, `regt`), Bogen:
[`tiere-regung.svg`](project/assets/tiere/tiere-regung.svg).

| Tier | Regung | Schläge | Stoß | alle |
| --- | --- | --- | --- | --- |
| Taube | nickt und pickt | 2 | 0,6 s | 3,7 s |
| Spatz | hüpft | 2 | 0,5 s | 3,3 s |
| Ente | wackelt mit dem Bürzel | 4 | 0,8 s | 4,0 s |
| Hund | wedelt | 6 | 0,8 s | 3,0 s |
| Katze | schwingt den Schwanz | 2 | 1,3 s | 4,7 s |
| Igel | schnuppert | 3 | 0,6 s | 3,7 s |
| Fisch | schlägt mit der Flosse | 4 | 1,1 s | 2,7 s |
| Biene | surrt | 6 | 0,6 s | 2,7 s |
| Kiebitz | wippt mit der Holle | 2 | 0,7 s | 4,3 s |
| Kiebitz brütend | wippt mit der Holle | 1 | 0,5 s | 5,0 s |

## Ein neues Tier

1. Seitenansicht, Blick nach rechts, Boden bei y = 0.
2. Erst der Umriss als ein Pfad, dann höchstens drei innere Linien. Schwanz und Kiefer gehören zum
   Umriss, der Kopf ist groß genug, dass man die Miene am Auge liest.
3. Im Szenenmaß 0,72 prüfen: Erkennt man das Tier am Umriss allein? Wenn
   nicht, den Umriss ändern, nicht Linien hinzufügen.
4. Eintrag in `TIERE` im Skript, Skript ausführen, Übersicht ansehen.

