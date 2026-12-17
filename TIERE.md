# Tiere

**Gute digitale Dienste.**

Wo in einem Bild von nozilla ein Tier vorkommt, ist es eines aus diesem Satz
oder nach seinen Regeln gezeichnet. Die Vorlagen liegen unter
[`project/assets/tiere/`](project/assets/tiere/) und werden von
[`scripts/build-tiere.py`](scripts/build-tiere.py) erzeugt. Wer ein Tier
ändern oder ergänzen will, ändert das Skript.

## Grundsatz: Lebewesen rund, Dinge eckig

Tiere sind Lebewesen. Sie werden rund gezeichnet wie die Hausfigur
([`FIGUR.md`](FIGUR.md), Hausregel 31). Eine eckige Taube las sich als
Gegenstand und wirkte plump (Auftraggeber, 14. Dezember 2026).

## Regeln

| Was | Wert |
| --- | --- |
| Umriss | 2,5, runde Enden und Ecken, in jeder Größe |
| Flächen | Weiß; Grün nur auf dem Körper, eine grüne Stelle je Bild |
| Innere Linien | höchstens drei, Stärke 1,8 (Flügel, Ohr, Kieme) |
| Schwarze Flächen | nur Auge, Schnabel, Nase; keine Schraffur, kein Fell aus Strichen |
| Umriss | ein Pfad für Körper, Hals und Kopf, damit am Hals keine Naht entsteht |
| Beine | Röhren wie bei der Figur, vor dem Körper gezeichnet, damit er ihre oberen Enden verdeckt |
| Blick | nach rechts; nach links gespiegelt (`scale(-1 1)`) |
| Mimik | ein Auge, kein Mund außer bei Hund und Katze; keine traurigen oder bösen Gesichter |
| Größe | Grundmaß der Figur (Figur 1,0 ist 95 hoch). Kleine Tiere sind größer, als sie wären |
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

## Ein neues Tier

1. Seitenansicht, Blick nach rechts, Boden bei y = 0.
2. Erst der Umriss als ein Pfad, dann höchstens drei innere Linien.
3. Im Szenenmaß 0,72 prüfen: Erkennt man das Tier am Umriss allein? Wenn
   nicht, den Umriss ändern, nicht Linien hinzufügen.
4. Eintrag in `TIERE` im Skript, Skript ausführen, Übersicht ansehen.

## In einer Szene

Eine Szene unter [`project/kamera/`](project/kamera/) nennt ein Tier unter
`tiere` mit `tier`, Ort auf der Bühne (`[r, l]` oder `[r, l, z]`, z. B. im
Nest), wahlweise `blick` (`rechts` oder `links`, gespiegelt) und einer Spur aus
`auftritt`, `gruen` und `abgang` (Schema in
[`scripts/build-kamera.py`](scripts/build-kamera.py)).

* Ein Tier wird wie ein Fabelwesen ([`WESEN.md`](WESEN.md), In einer Szene)
  im Maß der Figur in der Geometrie vergrößert, die Striche fest.
* Ohne Auftritt steht es ab dem ersten Bild. Mit Auftritt kommt es waagerecht
  vom Bildrand (`von`: links oder rechts) und geht zum anderen hinaus.
* Das Grün liegt auf dem Körper und wächst als Kreis aus seiner Mitte, wenn
  das Tier steht; eine grüne Stelle je Bild.
* `build-kamera.py` prüft: Tiere dürfen zugleich im Bild stehen, mit Figuren
  und einem Fabelwesen höchstens drei; eine Bewegung zur selben Zeit; 33
  Bilder Stand vor dem Abgang; ein Detail zeigt kein Tier; keine Einblendung
  verdeckt es.
* Probe: [`project/kamera/tiere.json`](project/kamera/tiere.json), Kontaktbogen
  [`project/assets/kamera/kamera-tiere.svg`](project/assets/kamera/kamera-tiere.svg).
  Ein Kiebitz brütet im Nest am Zaun, ein zweiter fliegt von rechts herein
  und schaut nach links.

Noch nicht in Szenen: ein Wechsel der Pose (stehend zu brütend).
