# Collagefiguren

Menschen in den Filmen sind aus gerasterten Fotoschnipseln: 57 fertige Figuren und ein Baukasten aus fast 400 Teilen. Die gezeichnete [Hausfigur](./FIGUR.md)
bleibt für kleine Figuren und Räume schräg von oben (Auftraggeber, 2. 1. 2027; vorher standen Collagefiguren nur in der Fantasiewelt). Dazu kommen Schlüsselgegenstände und Tiere aus Fotos (2. 1. 2027): [Dinge und Tiere](#dinge-und-tiere).

- Ansehen: [Bibliothek](https://daimpad.github.io/nozilla-ci/ci/bibliothek.html#collage) mit Rückseite, Haltungen, Mienen und allen Teilen; [`KATALOG-COLLAGE.md`](./KATALOG-COLLAGE.md) mit Musterbogen, Namen, Größen, Teilen und Bildquellen (erzeugt).
- Fertiges Motiv: `klappmensch` (Nr. 1267), ein Klappbuch, in dem sich Kopf, Rumpf und Beine einzeln umblättern. Beispiel einer Handlung: Motiv 677, Fassung „collage“.

## Wann

Gilt für alle Filme, die ab dem 2. 1. 2027 entstehen; fertige Szenen bleiben, bis ihre Folge neu gebaut wird.

1. **Jeder Mensch ist eine Collagefigur**, auch im Alltag und auch die Person, die „ich“ sagt. Orte und Szenen bleiben gezeichnet.
2. **Gezeichnet bleibt die Hausfigur, wo der Schnipsel nicht trägt:** unter 200 Bildpunkten Höhe, in Räumen schräg von oben (isometrisch) und in den Motiven, die `NICHT` in `scripts/build-besetzung.py` nennt.
3. **Dieselbe Person bleibt erkennbar.** Sie behält im Film ihren Namen und ihre Rolle. Muss sie in einem Bild gezeichnet sein, trägt sie dort das Merkmal der Collagefigur: Brille, Bart, Locken, Mütze.
4. **Wer „ich“ sagt, handelt auch in den Motiven.** Die Hauptrolle eines Motivs bekommt mit `"collage": {"<kopf>": "<name>"}` die erzählende Person, nicht die Vorgabe.
5. **Nah ist stark.** Halbnah, Nahaufnahme und Ansicht von hinten zeigen die Collage am besten. Ein Ding steht nie vor dem Gesicht.
6. **Der Witz liegt in der Lage, nicht im Körper.** Größe, Breite, Alter und Kleidung sind Zeichnung, nie die Pointe; kein Text spielt darauf an. Wer Hilfe sucht oder benachteiligt ist, wird auch als Collage nicht zur Pointe.

Sonst gilt, was für jede Szene gilt: höchstens drei Figuren, eine grüne Stelle, unteres Fünftel frei. Die Figuren sind schwarz und weiß und tragen nie Grün.

## In der Szene

In einer Handlung ([`HANDLUNG.md`](./HANDLUNG.md)) nennt die Figur `collage` statt `aussehen`. Sie kann danach alles, was die Hausfigur dort kann: gehen, nehmen, reichen, zeigen, sitzen, telefonieren, sprechen, knien, hocken, heben, liegen, lehnen, klettern, stolpern.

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

Statt eines Namens steht für eine neue Person `{"wie": "bob", "hut": "hut-helm", "mund": "lippen-zaehne"}`: Jeder Kopf passt auf jeden Rumpf, jeder Mund, jede Brille und jeder Hut auf jeden Kopf.

| Feld | Bedeutung |
|---|---|
| `kopf`, `mund`, `augen`, `brille`, `hut`, `hals`, `kragen`, `rumpf`, `aermel`, `rock`, `hose`, `schuh`, `hand` | Teile aus dem Katalog; `null` lässt Mund, Augen, Brille, Hut, Hals, Kragen oder Rock weg |
| `gesamt` | Größe der ganzen Figur, 1 ist üblich |
| `kopfMass`, `mundMass`, `brilleMass`, `hutMass`, `handMass`, `schuhMass`, `kragenMass` | Größe eines Teils |
| `rumpfMass`, `rockMass` | Paar [breit, hoch] |
| `armMass`, `beinMass` | Paar [lang, dick] |
| `halsLang`, `halsDick` | nur mit `hals` |
| `hutLage` | [quer, tief] oder [quer, tief, Drehung]: rückt den Hut, in Augenabständen und Grad |

Zu beachten:

- **Große Figuren** halten ein Ding auf der Höhe ihres eigenen Bauchs. Steht jemand Kleines davor, verdeckt es das Gesicht: Nach dem Übernehmen tritt die Figur zurück, wie im Beispiel.
- **Das Papier hat zwei Ansichten**, von schräg vorn und von hinten (`blick: "hinten"`). Beim Umdrehen wird der Schnipsel für drei Lagen schmal.
  Zur Seite und nach vorn steht dieselbe Ansicht; ein reines Profil gibt es nicht, dafür fehlen Fotos desselben Kopfs.
- **Sitzen von vorn:** Die Oberschenkel zeigen zur Kamera und stehen verkürzt da, die Hände liegen auf den Knien, ein Rock liegt gerade darüber. Der Sitz ist höchstens so hoch wie der Unterschenkel lang, sonst sieht
  die Figur stehend aus. `collage:stuhl` ist von hinten fotografiert, darauf sitzt niemand; es gibt `collage:buerostuhl`, `hocker`, `sessel`, `sofa`, `bank`, `gartenbank` und `steinstuhl`.
- **Liegen:** auf Sofa, Bank oder Boden flach, auf `collage:liegestuhl` angelehnt (`groesse` ab 1.3, sonst ist er zu kurz).
- **Wer ein Ding anfasst, das nicht an ihm hängt** (Tür, Schrank, Griff), bewegt sich fließend statt alle drei Bilder. Sonst löst sich die Hand vom Griff.
- Im Dunkeln (`wer: "licht"`) behält die Collage ihr Papier und steht hell vor Schwarz.
- In einem Ort aus [`ORTE.md`](./ORTE.md) steht keine Collagefigur: Dort ist alles isometrisch. Alltag mit Collagefiguren zeigt eine Handlung mit der Bühne `zimmer`, `platte` oder `draussen`.

## Dinge und Tiere

Orte und Szenen bleiben gezeichnet. Ein Schlüsselgegenstand oder ein Tier darf manchmal aus einem Foto sein. Nach und nach bekommt jedes gezeichnete Ding und jedes Lebewesen ein solches Pendant, die Zeichnung bleibt daneben bestehen (Auftraggeber, 2. 1. 2027). Welches Stück für welche Zeichnung steht und was noch fehlt, nennt [`KATALOG-COLLAGE.md`](./KATALOG-COLLAGE.md); die Zuordnung liegt in `scripts/collage/pendants.json`.

```json
"dinge": [{"id": "tel", "art": "collage:telefon", "auf": "tisch"}, {"id": "hund", "art": "collage:hund", "x": 300, "groesse": 1.3}],
"tut": [{"wer": "tel", "tut": "klingelt"}, {"wer": "hund", "tut": "aendert", "werte": {"kopf": 1}}]
```

Sie sind Requisiten mit dem Vorsatz `collage:` und können alles, was ein gezeichnetes Requisit kann: Die Hausfigur, eine Collagefigur und die große Hand nehmen, tragen und stellen sie. Namen und Musterbogen stehen in [`KATALOG-COLLAGE.md`](./KATALOG-COLLAGE.md), Maß, Griff und Werte in [`KATALOG-REQUISITEN.md`](./KATALOG-REQUISITEN.md).

1. **Nur das Ding, um das es geht.** Alles andere im Bild bleibt gezeichnet. Eine Collage, die nur die Ecke füllt, nimmt der Hauptsache die Aufmerksamkeit.
2. **Gezeichnet bleibt, was man lesen soll, und der Ort.** Papier, Bildschirm und Schild können aus einem Foto sein, die Schrift darauf ist immer gezeichnet (`text`). Auch das Blatt, das aus Drucker und Faxgerät kommt, ist gezeichnet. Schriftzüge, Logos und Preisschilder im Foto sind ausgeglichen.
3. **Ein Tier aus einem Foto ist ein Tier.** Zweck und Höchstzahl wie in [`TIERE.md`](./TIERE.md); es kommt nie von selbst ins Bild. Alle schauen nach rechts oder nach vorn, `spiegel: true` dreht sie um.
4. **Nie grün.** Die grüne Stelle trägt etwas Gezeichnetes.
5. **Nicht in isometrischen Orten.** Die Fotos zeigen die Dinge von vorn. Tasse und Torte sind schräg von oben fotografiert und wirken am besten aus der Nähe oder groß.

Das Raster richtet sich nach der Größe im Bild: bis 250 Bildpunkte grob, bis 520 mittel, darüber fein. Unter etwa 120 Bildpunkten ist ein Ding nur noch am Umriss zu erkennen, dann hilft `groesse`. Bewegliche Teile (Hörer, Kopf, Schwanzflosse) rücken in kleinen Sprüngen wie im Legetrick. Vom Faxgerät gibt es kein freies Foto: Es ist aus Drucker und Telefonhörer zusammengesetzt.

Gezeichnet ergänzt sind Trommelstöcke, Reißverschluss der Jacke und Farbspur am Farbeimer. Auf dem Siegertreppchen stehen bis zu drei Figuren: `"steht": "treppchen", "stufe": 1` bis `3`, von links; `steigt` geht von der Seite hinauf. `collage:kuhgrast` frisst vom Boden und trinkt mit `kopf: 1` aus einer Wanne, die `vorn: true` vor ihr steht.

Gezeichnet sind auch die Beine des Kiebitzes, der Klöppel der Handglocke und die Zeiger der Wanduhr: `zeit: 10.5` ist halb elf, `aendert` dreht sie weiter. Bus und Rechner nehmen `text`: Das Wort steht in der Zielanzeige oder auf dem Bildschirm, in einem gezeichneten Feld.

Aus mehreren Fotos zusammengesetzt sind der Geistesblitz-Vogel (Hahn und Glühbirne, `blitz: 1` lässt sie leuchten), der Bedenkenträger (Orang-Utan und Wolke, `schwer` senkt sie) und der brütende Kiebitz. Yeti und Wühlmaus enden unten an der Schnittkante und gehören hinter etwas.

## Fertiges Motiv

Jedes Motiv aus [`KATALOG-EFFEKTE.md`](./KATALOG-EFFEKTE.md), das dort „Collage“ nennt, gibt es in zwei Fassungen: gezeichnet und mit Collagefiguren (entschieden am 28. 12. 2026).
Ohne Angabe bleibt es gezeichnet. Die Szene wählt mit `collage`:

```json
"effekt": {"art": "triangel", "wort": [1, 2], "collage": {"vollbart": "riese"}}
```

| Angabe | Wirkung |
|---|---|
| `true` | alle Figuren des Motivs werden Collagefiguren; wer für wen einspringt, steht in `project/effekte/besetzung.json` |
| `"riese"` | diese Figur, wo das Motiv nur eine hat |
| `{"vollbart": "riese", "dutt": true}` | nur die genannten, die übrigen bleiben gezeichnet; `ohne` heißt die Figur ohne Merkmal |
| `{"helm": "riese", "helm#2": "bob"}` | derselbe Kopf steht mehrmals im Bild: Der zweite heißt `helm#2`, ohne Angabe bekommt er die Vorgabe |

- Für die Wahl gelten die Regeln unter „Wann“: In neuen Szenen steht `collage` bei jedem Motiv, das es kennt. Die dritte Form ist der Normalfall, weil die erzählende Person ihren Namen behält. Eine Figur, die im Film wiederkehrt, bekommt immer denselben Namen.
- Eine Szenendatei wird mit Collagefiguren groß, bei drei Figuren rund 10 MB je Sekunde. Das VideoStudio lädt und rendert sie (geprüft an 11 Sekunden); eine längere Szene besser teilen.
- Bewegung, Dinge, Takt und Klang bleiben gleich. Die Figur bewegt sich fließend wie das Motiv, nicht im Legetrick, sonst löst sich die Hand vom Ding.
- Gezeichnet bleiben Figuren unter 200 Bildpunkten Höhe, Figuren in Räumen schräg von oben (`SCHRAEG` im Skript), große Hände und Motive auf der Szene des Films. Den Grund nennt die Meldung.
- Neue oder geänderte Motive misst `python3 scripts/build-besetzung.py`. Ihre Collagefassung wird danach angesehen; trägt sie nicht, steht das Motiv mit Grund in `NICHT`.

## Mimik

`miene` wirkt wie bei der Hausfigur. Jede Regung ist ein Austausch von Schnipseln, nichts wird im Foto verzogen:

| Schnipsel | Wirkung |
|---|---|
| Lippen | ruhig, ernst, lächelt, lacht, spricht, staunt; in Ruhe behält jede Figur ihren eigenen Mund |
| Augenstreifen in zwei Hälften | die Schräge ergibt Sorge, Ärger oder Skepsis, der Hub das Staunen |
| Brauen | über Brillen und geschlossenen Augen, wo kein Streifen kippen kann |
| Lider | Blinzeln, geschlossene und zugekniffene Augen; hinter einer Brille entfallen sie |

## Große Hand

Für Nahaufnahmen in einem Motiv zeichnet `COLLAGE.hand({ art, zu, dreh, g, aermel, seite })` eine große Hand aus Papier: `offen`, `zeigt`, `greift` oder `legt`, mit Ärmel `anzug`, `jeans` oder `pulli`.
`zu` nennt den Punkt der Fingerspitze oder des Griffs. Die Bilder dazu stehen einmal in `<defs>`: `COLLAGE.handDefs(art, aermel)`. Sie gibt es nur in der Stufe `gross`.
Eine Handlung in der Sicht `nah` bekommt sie mit `"papierhand": "anzug"` (oder `jeans`, `pulli`) in `stueck`; ohne das Feld zeichnet sie die Hand aus [`HAND.md`](./HAND.md). Wege, Dinge und Takt bleiben gleich. Die Papierhand liegt ganz über dem Ding, auch mit dem Daumen: Beim Zeigen liegt das Ziel darum neben dem Wort, nicht darauf. Für den Daumen gilt dieselbe Regel: oben oder zum Körper, nie unten.

## Wie sie aussieht

- **Raster aus Tinte**, 1 Bit, weißer Rand und Schnittkante. Keine Grautöne, keine Schatten.
- **Drei Rasterstufen**, gewählt nach der Größe im Bild: `gross` über 620 Bildpunkten, `mittel` über 320, darunter `klein`. Je kleiner, desto gröber das Raster und desto härter der Kontrast, damit ein Gesicht auch auf dem Handy lesbar bleibt.
- **Legetrick:** Alle drei Bilder eine neue Lage, die Hausfigur daneben bewegt sich fließend. Daran erkennt man die beiden Welten.

## Sitz der Glieder

Größen dürfen übertrieben sein, der Zusammenhang nicht: Jedes Glied sitzt dort, wo es beim Menschen sitzt. Diese Regeln stehen in `collage.js` und gelten für jede Kombination:

- **Kopf:** Er sitzt über der Mitte der Schultern und ragt höchstens sieben Hundertstel seiner Breite nach vorn. Augen, Nase, Mund und Körper schauen in dieselbe Richtung; ein Kopf aus einem Foto mit Blick nach rechts wird gespiegelt (`spiegel`).
- **Gesicht:** Augenstreifen und Lippen liegen auf der Achse des Gesichts und enden an seiner Kante. Dunkle Gesichter bekommen dunkle Streifen (`ton`).
- **Arme:** Die Fingerspitzen enden zwischen Hüfte und Mitte des Oberschenkels. Die Länge folgt daraus, `armMass` ändert sie nur in diesem Rahmen. Greift die Hand nah an der Schulter, verkürzt sich der Arm, damit der Ellbogen am Körper bleibt.
- **Hände:** Sie stecken im Ärmel. Am nackten Arm läuft das Raster ohne Kante weiter.
- **Beine:** Der Schuh steckt unter dem Hosenbein, beim Stiefel liegt er darüber. Beim Sitzen endet ein langer Rock am Boden.
- **Schuhe:** Ein Schuh ist rund so lang wie der Unterarm, auch an übertriebenen Figuren (`schuhMass`).
- **Schultern und Hals:** Die Schultern beginnen am Hals und stehen nicht über dem Kinn. Zwischen Kopf und Kragen bleibt keine Lücke, Ohrringe zählen nicht als Hals.
- **Sonnenbrillen:** Die Gläser sind gleichmäßig dunkel (`glas` am Teil). Eine Spiegelung sieht aus der Ferne wie ein Auge aus.

Was nur einen Kopf betrifft (`lippe`, `auge`, `kinnLage`, `kopfLage`, `ton`, `spiegel`), steht in `COLLAGE_KOPF` in `collage-stile.js`. Ein neues Teil wird von vorn, von hinten, sitzend, im Gehen und klein angesehen, bevor es bleibt.

## Was nie vorkommt

1. **Eine erkennbare Person.** CC0 regelt das Urheberrecht, nicht das Recht am eigenen Bild. Augen und Lippen stammen darum immer aus einem anderen Foto als der Kopf, oder sie sind verdeckt; `build-collage.py --check` prüft das für alle Figuren in jeder Miene. Der ursprüngliche Mund ist im Kopf ausgeglichen. Wer in der Szene mit `wie` kombiniert, braucht `augen` oder `brille`.
2. **Kinder und Jugendliche.**
3. **Eine offene Hand am gestreckten, erhobenen Arm.** Das liest sich als Hitlergruß. `collage.js` beugt den Ellbogen oder schließt die Hand; die große offene Hand steht aufrecht.
4. **Eine schwarze Fläche zwischen Nase und Mund.** Das liest sich als Hitlerbart. Der Mund dehnt sich beim Öffnen nach unten, und auch am ernsten Mund bleibt die Unterlippe sichtbar.
5. **Helle, große Lippen in einem dunklen Gesicht.** Das läse sich als rassistische Karikatur. Lippen gibt es darum in zwei Tönen; `ton` in `collage-stile.js` wählt je Kopf, die dunklen heißen `-d`.
6. **Fotos aus anderen Lizenzen als CC0** (bei Dingen auch ausdrücklich gemeinfreie, Public Domain Mark) und Fotos ohne Eintrag in `scripts/collage/quellen.json`.

Bei jedem neuen Teil und jeder neuen Bewegung wird auf 1, 3, 4 und 5 geachtet, auch wenn die Prüfung schweigt.

## Ein Ding ergänzen

Neue Dinge entstehen in Paketen. Ein Paket sind zwei Dateien mit demselben Namen, so können mehrere nebeneinander entstehen: `scripts/collage/pakete/<paket>.json` (Fotos, Umrisse, Rasterangaben) und `project/effekte/kern/requisiten-collagepaket-<paket>.js` (Zweck, Maß, Bewegung).

1. Foto suchen: ganz im Bild, lange Seite des Dings ab 700 Bildpunkten, CC0 oder ausdrücklich gemeinfrei. Keine Erinnerungsstücke bekannter Menschen, keine erkennbare Person, keine heutigen Kunstwerke.
2. Freistellen mit `python3 scripts/collage/umriss.py <modell> <auftrag.json> <ordner>`. Es schreibt Umriss, Seite und Lizenz in das Paket und nennt den `kasten` für Schritt 4. Was das Modell übersieht oder zu viel nimmt, richten `plus`, `minus` und `striche`; `haupt` trennt einen Kopf oder Flügel ab, der sich bewegen soll. Die Vorschau ansehen, bevor es weitergeht.
3. `python3 scripts/collage/schneide.py <ordner> <ding …>` rastert in allen drei Stufen. `wie` ändert Helligkeit (`gamma` unter 1 hellt dunkle Dinge auf) und glättet Schrift und Logos (`glatt`).
4. In der Skriptdatei des Pakets mit `zweck`, Breite `b` und `kasten` eintragen. Alles, was nach links schaut, bekommt `links: true`, damit es wie die übrigen nach rechts schaut. Die Felder stehen im Kopf von `requisiten-collage.js`.
5. In `scripts/collage/pendants.json` nachsehen, ob der Name mit seinen Zeichnungen schon dort steht, sonst ergänzen.
6. `python3 scripts/build-collage.py` und `python3 scripts/build-effekte.py`, dann den Musterbogen des Pakets in `project/assets/collage/` ansehen.

Ist währenddessen ein anderes Paket dazugekommen, widersprechen sich nur die erzeugten Kataloge: eine Fassung nehmen und Schritt 6 wiederholen.

## Ein Teil ergänzen

1. Foto suchen (CC0), Seite und Sammlung in `scripts/collage/quellen.json` eintragen, dazu das Teil mit seinem Foto.
2. In `scripts/collage/teile_acht.py` als Vieleck mit seinen Ankerpunkten beschreiben, Lippen und Lider in `teile_miene.py`, Hände in `teile_haende.py`. Aufbau und Punkte stehen am Anfang von `teile_kern.py`. Köpfe und Rümpfe bekommen ihre Rückansicht (`-h`) von selbst, Haare und Stoff dafür nennen dort `HINTEN` und `RUECKEN`.
3. `python3 scripts/collage/schneide.py <ordner mit den Fotos> <Teil>` schneidet es in allen drei Stufen. Die Fotos selbst liegen nicht im Repository.
4. In `project/effekte/kern/collage-stile.js` verwenden, dann `python3 scripts/build-collage.py`.

| Datei | Aufgabe |
|---|---|
| `project/effekte/kern/collage-stile.js` | die 57 Figuren: Teile und Körperbau; was zu einem Kopf gehört |
| `project/effekte/kern/collage.js` | Gelenke, Mimik, Rückansicht, große Hand, Rasterstufe, Übertragung der Haltung der Hausfigur |
| `project/effekte/collage/teile-*.json` | die Schnipsel je Rasterstufe, erzeugt |
| `project/effekte/kern/requisiten-collage.js` | Dinge und Tiere aus Fotos als Requisiten, `requisiten-collagepaket-*.js` die weiteren Pakete |
| `project/effekte/collage/dinge-*.json` | ihre Schnipsel je Paket und Rasterstufe, erzeugt |
| `scripts/collage/pakete/*.json` | Fotos, Umrisse und Rasterangaben je Paket |
| `scripts/collage/pendants.json` | welche Collage für welche Zeichnung steht |
| `project/effekte/kern/tausch.js` | setzt Collagefiguren in ein fertiges Motiv |
| `scripts/build-besetzung.py` | misst, welche Figuren welcher Motive sich ersetzen lassen, schreibt `besetzung.json` |
| `scripts/collage.py` | prüft die Angabe `collage` einer Szene |
| `scripts/build-collage.py` | prüft Figuren, Dinge und Quellen, schreibt Katalog und Musterbogen |
