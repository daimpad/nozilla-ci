# Orte

Ein Ort ist eine wiederkehrende Bühne: Platte mit Boden, Wänden oder Kulisse
und festen Dingen. Eine Szene lädt ihn per Kennung, statt jedes Mal eine leere
Platte mit Dingen neu zu bauen. Eine Stimmung legt sich über jeden Ort.
Entschieden am 21. Dezember 2026 (Auftraggeber: „Orte als Bausatz“, nach dem
Musterbogen ins CI übernommen).

- Register: [`project/orte/orte.json`](project/orte/orte.json)
- Zeichnung und Prüfung: `scripts/build-orte.py`, in Szenen `scripts/build-kamera.py`
- Vorlagen: [`orte-uebersicht.svg`](project/assets/orte/orte-uebersicht.svg) und
  `ort-<kennung>.svg` (jede Stimmung nebeneinander) in `project/assets/orte/`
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
- `stimmung`: `tag` (Vorgabe), `abend`, `regen`. Nur mit `ort`.
- Die Dinge des Orts stehen in der Szene mit ihrer Kennung. Ein Eintrag mit
  derselben Kennung gibt ihnen nur `zustand` und `spur`, ohne `ding` und `ort`.
  `ohne` lässt Dinge des Orts weg. Weitere Dinge kommen mit eigener Kennung dazu.
- Grün gehört dem Motiv der Szene, nie dem Ort.

## Bausteine

- **Raum**: zwei Rückwände auf der Platte, Höhe 100 (die Figur ist etwa 70),
  Stärke 0,25. Die linke Wand ist weiß, die rechte im Punktraster wie jede
  linke Seitenfläche. Fenster liegen vertieft in der Wand (Glas, Laibung,
  Brüstung), Türen haben eine Zarge von 3 px, zwei Füllungen und einen Drücker.
- **Draußen**: Kulisse `huegel` mit zwei Hügelreihen auf den hinteren Ebenen
  (hinten Punktraster, vorn weiß, gerade Strecken), rund sind nur die Kronen
  der Bäume. Ein Bach ist eine Rinne in der Platte, das Wasser liegt 8 tiefer,
  mit Strömungslinien. Ein Steg liegt bündig mit dem Ufer und ist begehbar.
  Ein Feldweg ist ein weißes Band mit gestrichelten Rändern.
- **Böden**: Dielen, Fliesen, Wiese; dazu ein Teppich im Raum.
- **Stimmungen**:
  - Abend: Glas im Punktraster mit weißen Sprossen; draußen sinkt eine weiße
    Sonne ohne Strahlen hinter die ferne Hügelreihe.
  - Regen: drinnen schräge Haarlinien im Glas. Draußen stehen gestufte Wolken
    wie die der Wetterstation, es regnet nur am Himmel über der Kulisse, und am
    Boden liegen Pfützen. Der Regen steht still, weil er eine Stimmung ist und
    keine Bewegung.

Nur Papier, Weiß, Tinte und Punktraster, Striche fest (3, 2, 1,5), Ecken
scharf. Regen, Gras und Striche des Wegs wachsen in einer Fahrt mit der Welt.

## Prüfung

`build-kamera.py` prüft Szenen mit Ort wie jede andere. Dazu kommen diese Prüfungen:

- Eine Figur, die geht, bleibt auf dem Boden des Orts: nicht in eine Wand, nicht
  ins Wasser; über den Steg darf sie.
- Dinge stehen mit der ganzen Grundfläche auf dem Boden. Unter der
  Deckfläche (z < 0) stehen sie nur in der Rinne auf ihrem Grund (z −8),
  wie die Pegellatte.
- Wesen und Tiere steigen aus dem Boden mit einer Rasterweite weißer Fläche bis
  zur Wand, zum Wasser und zur Kante (`BODEN_RAND`); eine Fassung geht nicht
  hindurch.

`build-orte.py --check` prüft das Register (Felder, Öffnungen in der Wand,
Rinne, Steg, Weg, Dinge) und jeden Ort in jeder Stimmung als Szene. Außerdem
prüft es, dass die Vorlagen aktuell sind. `build-kamera.py --selbsttest` prüft
die Fehlerfälle.

## Bestand

| Kennung | Ort | Platte | Boden | Feste Dinge |
|---|---|---|---|---|
| `buero` | Büro | 8 × 7 | Dielen | Regal, Pinnwand, Tisch mit Bildschirm und Akten, Stuhl, Pflanze; zwei Fenster, Tür |
| `sitzungsraum` | Sitzungsraum | 9 × 7 | Fliesen, Teppich | Tafel, drei Tische in einer Reihe mit Stühlen, Laptop, Akten, Pflanze; drei Fenster, Tür |
| `bach` | Bach mit Messstelle | 10 × 8 | Wiese | Rinne, Steg, Feldweg, Pegellatte, Wetterstation, Zaun, zwei Bäume; Hügel als Kulisse, Pfützen bei Regen |

## Neuer Ort

Den Ort in `project/orte/orte.json` eintragen und
`python3 scripts/build-orte.py` ausführen. Das Skript schreibt die Vorlagen
und meldet Fehler im Register oder in einer Stimmung. Danach den Bogen ansehen
und committen.

## Offen

- Alle Dinge schauen nach rechts vorn (+r). Stühle stehen deshalb nur auf
  einer Seite des Tisches. Eine zweite Richtung der Dinge wäre eine eigene
  Aufgabe.
- Draußen ist ein Bild größer: die Probe am Bach mit rund 46 KB, ein Raum mit
  rund 31 KB. Das liegt an Gras und Regen.
- Als Kulisse gibt es nur `huegel`.
