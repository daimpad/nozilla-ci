# Collagefiguren

Neben der gezeichneten [Hausfigur](./FIGUR.md) gibt es Menschen aus gerasterten Fotoschnipseln: 28 fertige Figuren und ein Baukasten aus 204 Teilen.
Sie sind die **Bewohner der Fantasiewelt** (entschieden am 28. 12. 2026).

- Ansehen: [`KATALOG-COLLAGE.md`](./KATALOG-COLLAGE.md) mit Musterbogen, Namen, Größen, Teilen und Bildquellen (erzeugt).
- Fertiges Motiv: `klappmensch` (Nr. 1267), ein Klappbuch, in dem sich Kopf, Rumpf und Beine einzeln umblättern. Beispiel einer Handlung: Motiv 677, Fassung „collage“.

## Wann

1. **Der Alltag bleibt gezeichnet.** Eine Collagefigur erscheint erst, wenn ein Ding aus dem Alltag gekippt ist ([`VIDEO.md`](./VIDEO.md) §7, Regie). In der Alltagsszene am Anfang und bei der Rückkehr steht keine.
2. **Sie trifft auf die Hausfigur.** Unsere Person kommt aus dem Alltag und bleibt gezeichnet, ihr Gegenüber ist geklebt: der Pförtner im Paragrafenwald, die Kundin, die es nur im Konzept gibt. Zwei Collagefiguren allein sind möglich, wenn die Szene ihre Welt zeigt.
3. **Dieselbe Figur bleibt im Film dieselbe Rolle.** Sie darf wiederkehren, ein zweiter Auftritt in einer anderen Rolle verwirrt.
4. **Der Witz liegt in der Lage, nicht im Körper.** Größe, Breite, Alter und Kleidung sind Zeichnung, nie die Pointe; kein Text spielt darauf an. Wer Hilfe sucht oder benachteiligt ist, wird auch als Collage nicht zur Pointe.

Sonst gilt, was für jede Szene gilt: höchstens drei Figuren, eine grüne Stelle, unteres Fünftel frei. Die Figuren sind schwarz und weiß und tragen nie Grün.

## In der Szene

In einer Handlung ([`HANDLUNG.md`](./HANDLUNG.md)) nennt die Figur `collage` statt `aussehen`. Sie kann danach alles, was die Hausfigur dort kann: gehen, nehmen, reichen, zeigen, sitzen, telefonieren, sprechen.

```json
"effekt": {"art": "handlung", "stueck": {
  "dinge": [{"id": "blatt", "art": "blatt", "text": "ANTRAG", "groesse": 1.15}],
  "figuren": [
    {"id": "kundin", "x": 560, "haelt": "blatt", "blick": "rechts"},
    {"id": "amt", "x": 1300, "blick": "links", "collage": "riese"}],
  "tut": [
    {"wer": "kundin", "tut": "reicht", "wem": "amt"},
    {"wer": "amt", "tut": "geht", "x": 1500, "blick": "links"},
    {"wer": "amt", "tut": "sagt", "text": "NEIN"}]}}
```

Statt eines Namens steht für eine neue Person `{"wie": "bob", "hut": "hut-helm", "mund": "mund-zaehne"}`: Jeder Kopf passt auf jeden Rumpf, jeder Mund, jede Brille und jeder Hut auf jeden Kopf.

| Feld | Bedeutung |
|---|---|
| `kopf`, `mund`, `augen`, `brille`, `hut`, `hals`, `kragen`, `rumpf`, `aermel`, `rock`, `hose`, `schuh`, `hand` | Teile aus dem Katalog; `null` lässt Mund, Augen, Brille, Hut, Hals, Kragen oder Rock weg |
| `gesamt` | Größe der ganzen Figur, 1 ist üblich |
| `kopfMass`, `mundMass`, `brilleMass`, `hutMass`, `handMass`, `schuhMass`, `kragenMass` | Größe eines Teils |
| `rumpfMass`, `rockMass` | Paar [breit, hoch] |
| `armMass`, `beinMass` | Paar [lang, dick] |
| `halsLang`, `halsDick` | nur mit `hals` |

Zu beachten:

- **Große Figuren** halten ein Ding auf der Höhe ihres eigenen Bauchs. Steht jemand Kleines davor, verdeckt es das Gesicht: Nach dem Übernehmen tritt die Figur zurück, wie im Beispiel.
- **Das Papier hat eine Ansicht**, von schräg vorn. Von hinten gibt es keine, beim Umdrehen wird der Schnipsel für drei Lagen schmal.
- `miene` wirkt nur am Mund und an den Augen (staunen, lachen, sprechen); das Gesicht bleibt ein Foto.
- Im Dunkeln (`wer: "licht"`) behält die Collage ihr Papier und steht hell vor Schwarz.
- In einem Ort aus [`ORTE.md`](./ORTE.md) steht keine Collagefigur: Dort ist alles isometrisch, und dort ist Alltag.

## Wie sie aussieht

- **Raster aus Tinte**, 1 Bit, weißer Rand und Schnittkante. Keine Grautöne, keine Schatten.
- **Drei Rasterstufen**, gewählt nach der Größe im Bild: `gross` über 620 Bildpunkten, `mittel` über 320, darunter `klein`. Je kleiner, desto gröber das Raster und desto härter der Kontrast, damit ein Gesicht auch auf dem Handy lesbar bleibt.
- **Legetrick:** Alle drei Bilder eine neue Lage, die Hausfigur daneben bewegt sich fließend. Daran erkennt man die beiden Welten.

## Was nie vorkommt

1. **Eine erkennbare Person.** CC0 regelt das Urheberrecht, nicht das Recht am eigenen Bild. Jedes Gesicht stammt darum aus mindestens zwei Fotos; `build-collage.py --check` prüft das für alle Figuren. Wer in der Szene mit `wie` kombiniert, mischt ebenfalls.
2. **Kinder und Jugendliche.**
3. **Eine offene Hand am gestreckten, erhobenen Arm.** Das liest sich als Hitlergruß. `collage.js` beugt den Ellbogen oder schließt die Hand.
4. **Eine schwarze Fläche zwischen Nase und Mund.** Das liest sich als Hitlerbart. Der Mund dehnt sich beim Öffnen nach unten.
5. **Fotos aus anderen Lizenzen als CC0** und Fotos ohne Eintrag in `scripts/collage/quellen.json`.

Bei jedem neuen Teil und jeder neuen Bewegung wird auf 1, 3 und 4 geachtet, auch wenn die Prüfung schweigt.

## Ein Teil ergänzen

1. Foto suchen (CC0), Seite und Sammlung in `scripts/collage/quellen.json` eintragen, dazu das Teil mit seinem Foto.
2. In `scripts/collage/teile_dutzend.py` als Vieleck mit seinen Ankerpunkten beschreiben. Aufbau und Punkte stehen am Anfang von `teile_kern.py`.
3. `python3 scripts/collage/schneide.py <ordner mit den Fotos> <Teil>` schneidet es in allen drei Stufen. Die Fotos selbst liegen nicht im Repository.
4. In `project/effekte/kern/collage-stile.js` verwenden, dann `python3 scripts/build-collage.py`.

| Datei | Aufgabe |
|---|---|
| `project/effekte/kern/collage-stile.js` | die 28 Figuren: Teile und Körperbau |
| `project/effekte/kern/collage.js` | Gelenke, Rasterstufe, Übertragung der Haltung der Hausfigur |
| `project/effekte/collage/teile-*.json` | die Schnipsel je Rasterstufe, erzeugt |
| `scripts/collage.py` | prüft die Angabe `collage` einer Szene |
| `scripts/build-collage.py` | prüft Figuren und Quellen, schreibt Katalog und Musterbogen |
