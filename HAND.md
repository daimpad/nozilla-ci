# Die große Hand

Eine Hand in Nahaufnahme: sie zeigt, greift, schreibt, tippt oder hält ein Ding ins Bild. Alle Motive und Szenen nehmen diese eine Hand,
niemand zeichnet eine eigene. Die Hausfigur behält ihren Fäustling ([`FIGUR.md`](./FIGUR.md)).

- Alle Haltungen in allen Ansichten: [`project/hand/uebersicht.svg`](./project/hand/uebersicht.svg), einzeln `project/hand/<haltung>-<ansicht>.svg`
- Zeichnung: `project/effekte/kern/hand.js`, in jedem Paket der Spezialeffekte schon geladen

## Aussehen

- Fünf Finger mit Gelenken, Handballen, Handgelenk und Unterarm. Keine Handlinien, keine Fingerfalten, keine Nägel.
- Weiß mit Umriss in Tinte, nie grün, keine Kleidung, kein Schatten.
- Alle Linien sind gleich dick: der Umriss und die Kanten, wo ein Finger vor einem anderen oder vor der Hand liegt.
- Fingerlinien stehen gleichmäßig: auf dem Handrücken alle drei oder keine, auf der Handfläche schließt jeder eingerollte Finger unten ab.
- Eine Linie am Daumen teilt die Hand nie von Umriss zu Umriss; dort genügt der Umriss.
- Zwischen gespreizten Fingern läuft die Kehle rund aus.
- Der Arm läuft aus dem Bild. Endet er im Bild, ist er gerade abgeschnitten; das ist nur an einem Bildrand oder hinter einem Ding richtig.

## Haltungen und Ansichten

| Haltung | wofür |
|---|---|
| `offen` | gespreizt: halt, fünf, winken |
| `flach` | geschlossen: auflegen, schieben, tragen |
| `zeigt` | Zeigefinger gestreckt |
| `greift` | Daumen und Zeigefinger fassen etwas Dünnes: Karte, Faden, Aufkleber |
| `stift` | führt einen Stift, am besten in `seite` |
| `griff` | umfasst einen Stiel, eine Stange, einen Henkel |
| `faust` | Faust |
| `daumen` | Faust mit gestrecktem Daumen: drückt, zeigt nach oben oder unten |
| `tippt` | Zeigefinger leicht gebeugt, die anderen eingerollt |

| Ansicht | Blick |
|---|---|
| `flaeche` | auf die Handfläche |
| `ruecken` | auf den Handrücken |
| `seite` | von der Daumenseite |
| `oben` | schräg auf den Rücken, die Finger zeigen vom Betrachter weg |
| `vorn` | schräg auf den Rücken, die Finger kommen zum Betrachter; mit `dreh: 180` die Hand, die von oben ins Bild greift |

Statt eines Namens gehen auch drei Winkel in Grad, `[x, y, z]`. So dreht sich die Hand im Bild; die Namen stehen für `[0, 0, 0]`, `[0, 180, 0]`,
`[0, -90, 0]`, `[-42, 180, 0]` und `[48, 180, 0]`.

## Aufruf

```js
const h = handZeichnen({ haltung: "zeigt", ansicht: "ruecken", x: 900, y: 400, g: 0.8, dreh: -60, an: "zeigefinger" });
setze(this.hand, h.ganz);
```

| Angabe | Vorgabe | Bedeutung |
|---|---|---|
| `x`, `y` | 0 | Bildpunkt, an dem der Anker liegt |
| `an` | `mitte` | Anker: `zeigefinger`, `mittelfinger`, `ringfinger`, `kleiner`, `daumen` (Mitte der Kuppe), `griff` (Mitte der umfassten Stange), `mitte`, `gelenk` |
| `g` | 1 | Größe; bei 1 ist die offene Hand rund 700 Bildpunkte hoch |
| `haltung` | `offen` | Name oder `handMischen(a, b, u)` |
| `ansicht` | `flaeche` | Name oder drei Winkel |
| `dreh` | 0 | Drehung im Bild, im Uhrzeigersinn; bei 0 zeigen die Finger nach oben |
| `links` | `false` | linke Hand |
| `arm` | 1700 | Länge des Unterarms, 0 ohne Arm |
| `strich` | 8 · √g, 3 bis 10 | Dicke des Umrisses; auf die übrigen Linien des Bildes abstimmen |
| `vor` | `[]` | Teile, die vor dem gehaltenen Ding liegen: 0 bis 3 (Zeigefinger bis kleiner Finger), `"daumen"` |

Zurück kommen `ganz` (die Hand), `vorn` (nur die Teile aus `vor`), `p` (alle Anker als Bildpunkte), `w` (Dicke des Umrisses) und `stift`
(`x`, `y`, `winkel` eines Stifts bei `haltung: "stift"`, `ansicht: "seite"`; der Stift läuft von der Spitze in Richtung `winkel` nach hinten).

**Ein Ding in der Hand** liegt zwischen `ganz` und `vorn`:

```js
const h = handZeichnen({ haltung: "griff", an: "griff", x, y, vor: [0, 1, 2, 3, "daumen"] });
setze(this.hand, h.ganz + stange + h.vorn);
```

**Bewegung:** `handMischen("offen", "greift", weg(f, 20, 12))` geht fließend von einer Haltung in die andere, die Winkel der Ansicht mischt
`mische`. Der Anker bleibt dabei an seinem Bildpunkt. Eine Fingerkuppe als Anker hält den Kontakt zum Ding. Eine Hand kostet rund 20 ms je
Bild, mehr als zwei zugleich ruckeln auf der Portalseite.

## Bauweise

Jeder Finger ist ein räumlicher Körper um eine Achse, die an den Gelenken gerundet ist. So ist seine Kante ein durchgehender Bogen und kein
Zug aus geraden Gliedern. Eine Kante wird gezeichnet, soweit kein anderer Finger davor liegt oder mit ihr verwachsen ist. Umriss und Linien auf der
Hand liegen auf derselben Kante, deshalb gehen sie ohne Versatz ineinander über. Wo ein Finger auf einen anderen trifft, bleibt eine Ecke; Handteller
und Handgelenk werden geglättet. `vorn` ist dieselbe Zeichnung wie `ganz`, auf die genannten Teile zugeschnitten.
Eine neue Haltung ist nur ein Eintrag mit Gelenkwinkeln in `HALTUNGEN`.
Nach einer Änderung: `node scripts/build-hand.mjs`; `--check` läuft im CI.
