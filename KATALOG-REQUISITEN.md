# Katalog der Requisiten

Erzeugt von `scripts/build-effekte.py`: geändert werden die Dateien `project/effekte/kern/requisiten-*.js`, nicht diese Datei.
Dinge, die eine Figur oder die große Hand in einer Handlung nimmt, trägt, öffnet, beschriftet: [`HANDLUNG.md`](./HANDLUNG.md).

Je Zeile: Name für `art`, was es ist. Dahinter Breite × Höhe (Bildpunkte; neben einer Figur mal 1,33, aus der Nähe mal 3,4), wie eine Figur es hält,
`werte` mit Vorgabe (ändern mit `aendert` oder `werte`), **Text** (Feld `text`), **Rückseite** (`rueck`), **innen** (nimmt etwas auf), **Sitz**, **grün** (kann die grüne Stelle tragen).

## Papier

- `blatt` Blatt Papier mit Überschrift und Zeilen (88 × 120; mit beiden Händen; Text; Rückseite)
- `buch` Buch, zu oder aufgeschlagen (96 × 124; mit beiden Händen; `werte`: `offen` 0; Text; grün)
- `foto` Foto mit weißem Rand: Berge und Sonne (116 × 96; mit beiden Händen; Rückseite)
- `heft` geheftete Broschüre mit Titel (92 × 122; mit beiden Händen; Text)
- `kalender` Kalenderblatt mit Tag (104 × 116; mit beiden Händen; Text)
- `karte` Karte mit einem Stichwort (132 × 84; mit beiden Händen; Text; Rückseite; grün)
- `mappe` Mappe mit Reiter, Blätter schauen heraus (128 × 100; mit beiden Händen; `werte`: `offen` 0, `voll` 1; Text; innen)
- `ordner` Aktenordner von vorn mit Rückenschild (74 × 128; mit beiden Händen; Text)
- `skala` Skala mit vier Feldern von hell bis dunkel; felder: Wörter (150 × 330; mit beiden Händen)
- `stapel` Stapel Papier, der wächst oder schrumpft (130 × 140; mit beiden Händen; `werte`: `menge` 1; Text)
- `streifen` Papierstreifen mit einem Wort, wird länger oder kürzer (300 × 52; mit beiden Händen; `werte`: `lang` 1; Text; Rückseite)
- `tabelle` Tabelle mit Kopfzeile; Spalten benannt, Zeilen füllen sich (300 × 190; mit beiden Händen; `werte`: `voll` 1)
- `teststreifen` Teststreifen, das Feld färbt sich (stufe 0 bis 1) (44 × 230; in einer Hand; `werte`: `stufe` 0; grün)
- `umschlag` Briefumschlag, die Lasche geht auf (126 × 82; mit beiden Händen; `werte`: `offen` 0; Text; innen; grün)
- `zettel` Haftnotiz, eine Ecke steht ab (76 × 76; mit beiden Händen; Text; Rückseite; grün)

## Schilder

- `fahne` Fähnchen zum Stecken, mit Zeichen (90 × 130; in einer Hand; Text; grün)
- `haken` Haken als Prüfzeichen, die grüne Stelle (90 × 80; mit beiden Händen; grün)
- `preisschild` Anhänger am Faden, vorn und hinten beschriftet (112 × 66; mit beiden Händen; Text; Rückseite; grün)
- `schild` Schild am Stiel, vorn und hinten beschriftet (190 × 250; am Stiel hoch; Text; Rückseite; grün)
- `tuerschild` Schild ohne Stiel, zum Aufhängen und Umdrehen (170 × 74; mit beiden Händen; Text; Rückseite; grün)

## Behälter

- `block` glänzender Block mit Aufschrift, zerlegt sich; teile: bis fünf Wörter (300 × 220; mit beiden Händen; `werte`: `auf` 0; Text)
- `eimer` Papierkorb (100 × 112; mit beiden Händen; Text; innen)
- `faecherkiste` schwarze Kiste, die Seite klappt auf; faecher: drei Wörter (420 × 300; steht fest; `werte`: `offen` 0, `voll` 0; Text)
- `karton` Karton, zu oder offen, mit Aufschrift (160 × 108; mit beiden Händen; `werte`: `offen` 0; Text; innen)
- `koffer` Reisekoffer mit Griff, der Deckel klappt auf (170 × 124; am Henkel; `werte`: `offen` 0; Text; innen)
- `korb` geflochtener Korb mit Schild, fängt Zettel (150 × 96; am Henkel; Text; innen)
- `paket` Paket mit Band und Schleife (140 × 104; mit beiden Händen; `werte`: `schleife` 1; Text; grün)
- `rucksack` Rucksack, wird voller und dicker (112 × 138; am Henkel; `werte`: `offen` 0, `voll` 0; Text; innen)
- `schachtel` schwarzer Kasten im Kasten im Kasten, einer nach dem anderen klappt auf; text: das Innerste (380 × 380; steht fest; `werte`: `tief` 0)
- `schublade` eine Schublade mit Schild, von vorn, fährt heraus (260 × 120; steht fest; `werte`: `offen` 0; Text; innen)
- `tresor` Tresor, die Tür schwingt auf (180 × 190; steht fest; `werte`: `offen` 0, `dreh` 0; Text; innen)
- `truhe` Truhe, der Deckel klappt auf (220 × 140; steht fest; `werte`: `offen` 0; Text; innen)

## Geräte und Werkzeug

- `bildschirm` Bildschirm auf einem Fuß, an oder aus (210 × 176; steht fest; `werte`: `an` 1; Text; grün)
- `buegeleisen` Bügeleisen, es dampft (160 × 104; am Henkel; `werte`: `dampf` 0)
- `giesskanne` Gießkanne (150 × 96; am Henkel)
- `glocke` Glocke, schwingt und läutet; mit Draht zur Wand (108 × 120; in einer Hand; `werte`: `schwung` 0; grün)
- `hammer` Hammer (70 × 124; in einer Hand)
- `handy` Handy (52 × 96; in einer Hand; `werte`: `an` 1; Text)
- `kasten` schwarzer Kasten mit Schild KI und kleinem Bildschirm (150 × 200; steht fest; `werte`: `an` 1, `blick` 0; Text)
- `kochtopf` Topf mit Deckel; der Deckel hebt sich (170 × 116; mit beiden Händen; `werte`: `deckel` 0; Text; innen)
- `lampe` Tischlampe, an oder aus (110 × 150; mit beiden Händen; `werte`: `an` 0; grün)
- `laptop` Rechner, aufgeklappt, Bildschirm an oder aus (176 × 122; unter dem Arm; `werte`: `an` 1, `offen` 1; Text)
- `lupe` Lupe mit Stiel (84 × 146; in einer Hand)
- `schloss` Vorhängeschloss, der Bügel springt auf (84 × 112; mit beiden Händen; `werte`: `offen` 0; grün)
- `schluessel` Schlüssel, Bart rechts (104 × 44; in einer Hand; grün)
- `steckdose` Steckdose, ein Stecker passt hinein; form: rund, eckig, flach oder lang wie am Stecker (110 × 110; steht fest; Text)
- `stecker` Stecker mit Kabel, Stifte links; stecker: rund, eckig oder flach (116 × 54; mit beiden Händen)
- `steckerleiste` Steckerleiste, die Stecker kommen dazu; plaetze, text am letzten Platz (420 × 92; steht fest; `werte`: `voll` 0; Text)
- `stempel` Stempel (76 × 96; in einer Hand)
- `stift` Stift, Spitze links unten (118 × 16; in einer Hand; grün)
- `tasse` Tasse, es dampft (60 × 48; in einer Hand; `werte`: `dampf` 0; Text; grün)
- `uhr` Wanduhr, die Zeiger laufen (150 × 150; steht fest; `werte`: `zeit` 10.2)
- `zollstock` Zollstock, klappt sich auf (100 × 24; in einer Hand; `werte`: `auf` 0; grün)

## Schnur

- `absteckung` Pflöcke mit Schnur, die ein Feld abstecken (700 × 90; steht fest; `werte`: `lang` 1; Text)
- `knoten` Knoten in einem Seil, zieht sich zu (300 × 110; mit beiden Händen; `werte`: `fest` 1; grün)
- `leine` Wäscheleine zwischen zwei Pfosten, Karten hängen daran (1200 × 460; steht fest)
- `schleife` gebundene Schleife, zieht sich auf (120 × 70; mit beiden Händen; `werte`: `auf` 0; grün)

## Möbel und Raum

- `fenster` Fenster in der Wand, hell oder dunkel (200 × 200; steht fest; `werte`: `nacht` 0)
- `hocker` Hocker (96 × 92; steht fest; Sitz)
- `klavier` Klavier mit Tasten, ein Tuch oder Schild möglich (330 × 250; steht fest; `werte`: `taste` -1; Text; grün)
- `leiter` Leiter (92 × 420; unter dem Arm)
- `pinnwand` Pinnwand mit Rahmen (480 × 300; steht fest; Text)
- `podest` Podest mit Stichwort, fährt hoch und in den Boden; oben geht eine Klappe auf (220 × 110; steht fest; `werte`: `hoch` 1, `klappe` 0; Text; innen; grün)
- `regal` Regal mit Büchern, eine Lücke ist möglich (320 × 330; steht fest; `werte`: `luecke` 0)
- `schirmstaender` Schirmständer mit zwei Schirmen (96 × 210; mit beiden Händen)
- `schrank` Aktenschrank mit Schubladen und Schildern (170 × 300; steht fest; `werte`: `offen` 0; Text)
- `sessel` Sessel von vorn, das Polster gibt nach (240 × 200; steht fest; `werte`: `mulde` 0; Sitz)
- `stuhl` Stuhl von der Seite, Lehne links (92 × 190; steht fest; Sitz)
- `tafel` weiße Tafel zum Schreiben (460 × 290; steht fest; Text)
- `tisch` Tisch von vorn; beine: vier Wörter an den Beinen (480 × 176; steht fest; `werte`: `b` 480; Text)
- `tresen` Schalter von vorn mit Schild (420 × 206; steht fest; Text)
- `tuer` Tür mit Schild, geht auf; dahinter ist es dunkel (200 × 390; steht fest; `werte`: `offen` 0; Text)

## Draußen

- `auto` Lieferwagen von der Seite, fährt nach rechts, die Räder drehen sich (420 × 200; steht fest; `werte`: `licht` 0; Text; grün)
- `baum` Baum mit runder Krone (230 × 370; steht fest; `werte`: `kahl` 0)
- `briefkasten` Briefkasten auf einem Pfosten, oben ein Schlitz, der Briefe schluckt (140 × 250; steht fest; `werte`: `voll` 0; Text; innen; grün)
- `damm` Damm aus Ästen, wächst Lage für Lage; aus: gehaeuse (alte Rechner) (460 × 190; steht fest; `werte`: `hoch` 1)
- `eiswagen` Eiswagen mit gestreiftem Dach und Tafel; zeilen: bis vier Sorten auf der Tafel (520 × 420; steht fest; grün)
- `giesswagen` Gießwagen mit Tank, fährt nach rechts, der Arm hinten gießt (470 × 210; steht fest; `werte`: `giesst` 0; Text)
- `haus` Haus von vorn, die Fenster gehen an (300 × 360; steht fest; `werte`: `licht` 0, `offen` 0; Text; grün)
- `kreidekreis` Kreidekreis auf dem Boden, wird gezogen; ein Wort steht darin (460 × 84; steht fest; `werte`: `rund` 1; Text)
- `linie` Linie auf dem Boden, wird gezogen (900 × 10; steht fest; `werte`: `lang` 1; grün)
- `pflanze` Topfpflanze: wächst, welkt, trägt eine Schleife oder oben eine Knospe (110 × 210; mit beiden Händen; `werte`: `wachs` 1, `welk` 0, `knospe` 0; Text; grün)
- `schranke` Schranke mit Schild, geht auf (460 × 150; steht fest; `werte`: `offen` 0; Text; grün)
- `treppe` Treppe von der Seite, steigt nach rechts; stufen: Wörter (600 × 270; steht fest)
- `trittstein` Trittstein mit Wort, wackelt oder liegt fest (190 × 56; mit beiden Händen; `werte`: `kipp` 0; Text)

## Über das ganze Bild

- `buehne` Bühne mit Vorhang, er geht auf (900 × 560; steht fest; `werte`: `offen` 1; Text)
- `hausschnitt` Haus im Schnitt mit Zimmern; licht: Zahl der hellen Zimmer (900 × 640; steht fest; `werte`: `licht` 9)
- `mengenfeld` viele gleiche Zeichen, ein Teil gefüllt: anzahl, voll; zeichen: kasten, stuhl (von oben, drehen dreht die gefüllten), treppe, haus, blatt (1000 × 560; steht fest; `werte`: `voll` 0, `da` 1, `drehen` 0)
- `rahmen` leerer Rahmen, legt sich um etwas (260 × 200; mit beiden Händen; `werte`: `b` 260, `hoehe` 200; Text; grün)

## Essen

- `pappbecher` Pappbecher (74 × 96; in einer Hand; Text; innen)

## Bilder und Karten

- `zeitleiste` Zeitleiste, faltet sich wie ein Akkordeon zusammen; marken: Wörter von links nach rechts (1000 × 170; steht fest; `werte`: `zu` 0)
