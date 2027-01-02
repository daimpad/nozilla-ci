# Handlungen

Ein fertiges Motiv zeigt eine Metapher. Eine Handlung zeigt, **wer was mit welchem Ding tut**: Eine Person bringt einen Antrag an den Tresen, die große Hand
stempelt ihn. Die Szene beschreibt das in Worten, gezeichnet wird es von selbst: Weg, Wendung, Griff und Bücken ergeben sich aus dem Ort der Dinge.

- Alle Dinge mit Maß, Griff und Werten: [`KATALOG-REQUISITEN.md`](./KATALOG-REQUISITEN.md) (erzeugt). Fehlt eines, wird es dort ergänzt (unten), nicht in der Szene gezeichnet.
- Ansehen: alle Requisiten in der [Bibliothek](https://daimpad.github.io/nozilla-ci/ci/bibliothek.html#requisiten), eine Handlung im [Portal](https://daimpad.github.io/nozilla-ci/ci/spezialeffekte.html), Motiv 677. Probeszenen: `project/kamera/handlung-seite.json`, `handlung-nah.json`.
- Gibt es für den Satz ein Motiv in [`KATALOG-EFFEKTE.md`](./KATALOG-EFFEKTE.md), geht es vor. Eine Handlung am Ort (ORTE.md) mit Bewegungen der Figur bleibt, wie sie ist.

## In der Szene

```json
"effekt": {"art": "handlung", "stueck": {
  "buehne": "zimmer",
  "dinge": [{"id": "tresen", "art": "tresen", "x": 1150}, {"id": "blatt", "art": "blatt", "text": "ANTRAG", "groesse": 1.15}],
  "figuren": [{"id": "amt", "x": 1150, "hinter": "tresen"}, {"id": "kundin", "x": 450, "haelt": "blatt", "blick": "rechts", "aussehen": ["dutt"]}],
  "tut": [
    {"wer": "kundin", "tut": "legt", "auf": "tresen", "x": 1020, "wort": [0, 2]},
    {"wer": "amt", "tut": "nimmt", "was": "blatt", "wort": [1, 1]},
    {"wer": "amt", "tut": "zeigt", "vor": true}
  ]}}
```

Die Szene hat keine `buehne`, keinen `ort` und keine Kamera, wohl aber `stimme` und `einblendungen`. x läuft von 0 bis 1920, y von 0 (oben) bis 1080.

| Feld | Bedeutung |
|---|---|
| `sicht` | `seite` (Vorgabe): Figuren, rund 570 hoch, auf dem Boden bei y 868. `nah`: große Hand, Dinge 3,4-mal so groß wie ihr Maß |
| `buehne` | von der Seite `platte` (Vorgabe, dazu `von`, `bis`), `zimmer`, `draussen`, `frei`; aus der Nähe `frei` (Vorgabe), `tisch` (von oben), `kante` (Tischkante von vorn) |
| `dinge` | `id`, `art`; `x`, `y` (aus der Nähe die Mitte) oder `auf` / `in` einem anderen Ding; `text`, `rueck` (Rückseite), `groesse`, `dreh`, `hinten: true` (liegt verkehrt herum), `werte`, `da: false` (kommt erst später), `haelt` (anderer Griff), `vorn: true` (vor den Figuren) |
| `art` mit Vorsatz | `wesen:biber` oder `tier:hund` stellt ein Fabelwesen oder Tier hin (WESEN.md, TIERE.md; Zweck und Höchstzahl gelten), `spiegel: true` schaut nach links. `collage:telefon` ist ein Schlüsselgegenstand oder Tier aus einem Foto ([`COLLAGE.md`](./COLLAGE.md), Dinge und Tiere) und lässt sich tragen wie jedes Requisit |
| `figuren` | höchstens drei: `id`, `x`, `blick` (`vorn`, `rechts`, `links`, `hinten`), `aussehen` (Namen wie an jeder Figur, höchstens einer) oder `collage` (Mensch aus Fotoschnipseln, in neuen Szenen der Normalfall, [`COLLAGE.md`](./COLLAGE.md)), `miene`, `haelt` (ein Ding), `hinter` (Tisch oder Tresen), `steht` (auf einem Ding: Podest, Trittstein, Treppe mit `stufe`; hebt es sich, fährt sie mit), `g` (Größe, Vorgabe 6) |
| `tut` | die Handlungen der Reihe nach |
| `gruen` | das Ding, das die eine grüne Stelle trägt; sonst `stift`, `haken` oder `strich`. Ohne Angabe trägt nichts Grün |

Jede Handlung: `wer` (Figur, Ding oder Hand), `tut`, dazu

- **Zeit**: `wort: [satz, wort]` legt sie auf ein Wort. Ohne Angabe beginnt sie, wenn die vorige fertig ist; `mit: true` beginnt mit ihr. Mit `"raster": true` in der
  `stimme` fällt ihr Treffer (das Ablegen, Aufschlagen, der erste Strich) auf ein Viertel. Wer noch laufen muss, geht vor dem Wort los. Kommt eine Handlung mehr als 20 Bilder zu spät, ist das ein Fehler.
- **Ziel**: `auf`, `in` oder `an` einem Ding, sonst `x` und `y`. `was` nennt das Ding; hat die Figur eines in der Hand, ist es das.
- **Klang**: `klang: true` nur in einer Sprechpause ([`EFFEKTE.md`](./EFFEKTE.md), Klang).
- `miene`: ruhig, freundlich, froh, ernst, staunt, sorge, muehe, ratlos, ruft, skeptisch, traurig, stolz, muede, schwindel.

### Figur

| tut | Felder |
|---|---|
| kommt, geht | `x` (bei geht auch `links`, `rechts` aus dem Bild), `blick`, `lauf: true`; `durch: "<tür>"` durch eine offene Tür, dahinter ist sie weg (`von` und `nach`: links, rechts sagen, von oder nach welcher Seite) |
| dreht | `nach`: `vorn`, `rechts`, `links`, `hinten` |
| nimmt, legt, stellt, klebt, haengt_auf | `was`, Ziel |
| reicht | `wem` |
| zeigt | `vor: true` hält das Ding der Kamera hin; sonst mit der Hand auf `auf`, `wem` oder `x`, `y`; `bleibt: true` |
| schiebt, zieht | `was`, `x`, `schwer: true` |
| oeffnet, schliesst, dreht_um | `was` |
| drueckt, klopft | `auf`, `werte` (was sich am Ding dadurch ändert) |
| haemmert | `auf`, mit dem Requisit `hammer` in der Hand; `mal` (Vorgabe 3), `werte` ändern das Ding Schlag für Schlag |
| ruehrt | `in` einem offenen Gefäß, mit `kochloeffel` in der Hand; `dauer`. Ein `kochtopf` steht dafür mit `deckel: -1` ohne Deckel da |
| liest | `was`, `dauer` |
| telefoniert | mit `handy` oder Hörer in der Hand; `dauer`, `miene`; `hoert: true` hört nur zu, `bleibt: true` legt nicht auf; `dazu: "<hörer>"` holt einen zweiten Hörer ans andere Ohr |
| schreibt | `auf`, `text` oder `zeichen`: haken, kreuz, linie, strich, pfeil, fragezeichen, kreis, unterstrich |
| sagt, denkt | `text` (höchstens drei Wörter), `bleibt: true` |
| nickt, schuettelt, zuckt, winkt, freut, klatscht, stemmt, gruebelt, haengt | `dauer`; Gesten nur mit freien Armen |
| wirft | Ziel, `hoch` |
| giesst | `auf` (mit der Gießkanne in der Hand) |
| setzt, steht_auf | `auf` einen Stuhl, Hocker oder Sessel; was in Reichweite liegt, nimmt, drückt oder schreibt sie im Sitzen. Ein `stuhl` mit `spiegel: true` hat die Lehne rechts, wer sich setzt, schaut nach links |
| senkt_kopf, hebt_kopf | `auf` den Tisch, an dem sie von der Seite sitzt; der Kopf bleibt liegen, bis `hebt_kopf` kommt |
| steigt | `auf` Podest, Trittstein oder Treppe (`stufe`, ab 1 gezählt; auch von Stufe zu Stufe; beim Siegertreppchen der Platz von links) oder auf eine `leiter`, `stehleiter` oder `collage:stehleiter` (Vorgabe: so hoch, wie die Figur ins Bild passt); oben holt `nimmt` alles in Reichweite. Ohne `auf` wieder herunter, `nach`: links, rechts; `blick` |
| kniet, hockt | `vor` einem Ding (Griffweite) oder `x`; `blick`: links, rechts, vorn; `beide: true` auf beiden Knien, `tief: true` auf allen vieren (beides nur `kniet`). Was in Reichweite liegt, nimmt, öffnet oder drückt sie in der Haltung |
| hebt | `was`: ein schweres Ding vom Boden, aus den Knien; danach trägt sie es |
| legt_sich | `auf` Sofa, Bank, Liege oder Liegestuhl, sonst bei `x` auf den Boden; `nach`: links, rechts sagt, wo der Kopf liegt |
| lehnt_zurueck | nach `setzt`; `weit` in Grad |
| lehnt_an | `an` Schrank, Tür oder Automat, sonst bei `x` an eine Wand; `nach`, `weit` |
| stuetzt | `auf` einen Tisch, beide Hände; wer mit `hinter` dahinter steht, von vorn |
| stolpert | `ueber` ein Ding oder bei `x`; `nach`; `sturz: true` landet auf Händen und Knien |
| weicht | `vor` wem oder was, `x` oder `weit` in Bildpunkten; `bleibt: true` hält die Abwehr |
| bueckt, schaut | `tief`; `auf`, `wem` oder `x`, `y` |

`steht_auf` beendet jede Haltung: sitzen, knien, hocken, liegen, lehnen, stützen. Wer danach geht oder etwas anderes im Stehen tut, steht von selbst auf; von der Leiter steigt man mit `steigt` herunter.

### Große Hand

`wer` ist `hand` (von rechts), `hand-links`, `hand-unten` oder `hand-oben`; höchstens zwei zugleich. Es ist die Hand aus [`HAND.md`](./HAND.md); mit `"papierhand": "jeans"` in `stueck` (oder `anzug`, `pulli`) ist sie aus Fotoschnipseln ([`COLLAGE.md`](./COLLAGE.md), „Große Hand“), in neuen Szenen mit Collagefiguren immer. Eine zeigende Hand liegt neben dem Wort, nie darauf.

| tut | Felder |
|---|---|
| nimmt, legt, klebt, stellt, steckt, haengt | `was`, Ziel, `dreh` |
| haelt, bewegt, schuettelt, geht | `was`, `x`, `y`, `dreh`, `dauer` |
| dreht_um, schiebt, wischt, reisst, oeffnet, schliesst | `was`, Ziel |
| zeigt, tippt, drueckt, klopft | `auf`, `werte` |
| schreibt, zeichnet, streicht | `auf`, `text` oder `zeichen`, `feld: [x, y, b, h]` im Maß des Dings, `links: true` |
| stempelt | `auf`, `text`, `feld` |
| giesst | `auf` |

`bleibt: true` lässt die Hand nach der Handlung im Bild.

### Ding

erscheint, verschwindet, faellt, kommt und geht (`von`, `nach`: links, rechts, oben, unten), wandert, steigt, faehrt (`x`, `y`, `hoch`), rollt (`x`), kippt (`nach`, `weit`), dreht_um,
aendert (`werte`), oeffnet, schliesst, waechst, wackelt, klingelt. `kommt` und `geht` nehmen auch `durch` (Tür breiter als das Ding),
`faellt` mit `liegt: true` nimmt ein Ding, das schon von Anfang an dasteht. Ein Ding bewegt sich nur von selbst, wenn das der Witz ist oder niemand im Bild ist.

### Licht

`wer: "licht"`, `tut: "aus"` oder `"an"`: Das Licht schaltet hart um, im Dunkeln steht Papier auf Tinte. Ist die erste Handlung „an“, beginnt die Szene im Dunkeln. Höchstens einmal aus und an je Szene ([`EFFEKTE.md`](./EFFEKTE.md), Was er darf).

## Regeln

- Höchstens drei Figuren, eine grüne Stelle, kein Text im unteren Fünftel. Texte auf Dingen sind Stichworte; ist eines kleiner als 28 Bildpunkte, meldet es die Prüfung: kürzer schreiben oder `groesse` erhöhen.
- Eine Handlung je Satz trägt, drei in einem Satz liest niemand.
- Geschrieben wird nur, was gesprochen wird oder als Stichwort taugt; die Schrift erscheint mit dem Stift.

## Neue Requisiten

Jede Datei `project/effekte/kern/requisiten-*.js` trägt Dinge ein und wird von selbst geladen; Bauart und Stift stehen im Kopf von `requisit.js`. Danach
`python3 scripts/build-effekte.py`: Es schreibt den Katalog neu und zeichnet jedes Ding mit den Grenzen seiner Werte zur Probe.
Rund ist nur, was [`DINGE.md`](./DINGE.md) erlaubt; Umriss `z.A`, innere Linien `z.I`, Öffnungen schwarz, höchstens eine grüne Stelle über `z.GRUEN`.

| Datei | Aufgabe |
|---|---|
| `project/effekte/kern/handlung.js` | Plan und Zeichnung |
| `project/effekte/kern/requisit.js`, `requisiten-*.js` | Stift und Dinge |
| `project/effekte/pakete/p67/` | das Motiv 677 mit Beispielen |
| `scripts/handlung-plan.mjs` | plant und prüft ohne Browser |
| `scripts/effekte.py` | Zeiten aus der Stimme, Meldungen |
