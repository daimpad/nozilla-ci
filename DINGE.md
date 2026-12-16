# Dinge

**Gute digitale Dienste.**

Gegenstände in Szenen: Tische, Bildschirme, Regale, Häuser. Die Vorlagen
liegen unter [`project/assets/dinge/`](project/assets/dinge/) und werden von
[`scripts/build-dinge.py`](scripts/build-dinge.py) erzeugt. Isometrie,
Einheit und Kanten wie die Bühne in [`FIGUR.md`](FIGUR.md).

## Keine schwarzen Massen

Tinte als Fläche und dicht gestapelte Linien laufen im Video zu schwarzen
Blöcken zusammen: Ein Regal wird ein Klotz, ein Aktenstapel ein Balken. Vier
Regeln verhindern das (Auftraggeber, 14. Dezember 2026). Vorher und nachher:
[`dinge-flaechen.svg`](project/assets/dinge/dinge-flaechen.svg).

1. **Linke Seitenfläche:** Tinte nur bis 12 Bildpunkte Höhe (Plattenkanten,
   Tischplatten). Darüber trägt sie das Punktraster der Bühne (Radius 1,3,
   Abstand 6). Die Lichtrichtung bleibt: links dunkel, rechts und oben hell.
2. **Dünnes wird Linie:** Was schmaler als 9 Bildpunkte ist (Beine, Stangen,
   Ständer), wird eine Linie in Kantenstärke und kein Körper.
3. **Stapel:** ein Körper mit höchstens drei Lagen als feinen Linien (1,5).
4. **Teile in einem Ding** (Ordner, Schubladen, Fenster) zeichnen mit 2 statt
   3 und halten zueinander mindestens eine Teilbreite Luft. Auf dem
   Punktraster steht nichts; Türen, Fenster und Bildschirme liegen auf der
   hellen rechten Seite.

Grenze für ein ganzes Bild: Tinte als Fläche bedeckt höchstens 8 % des
Bildes außerhalb von Text (Prüfung folgt im Prüfskript).

## Was rund ist

Dinge sind eckig (Kanon-Regel 08). Rund ist nur, was lebt: Menschen, Tiere
([`TIERE.md`](TIERE.md)) und Pflanzen, also die Krone eines Baums und die
Blätter einer Pflanze. Ihr Topf und ihr Stamm bleiben eckig.

## Bestand

Tisch, Stuhl, Laptop, Bildschirm, Aktenstapel, Regal mit Ordnern, Schrank,
Server, Haus, Baum, Pflanze, Tafel. Seit 16. Dezember 2026 außerdem als feste
Dinge benannter Figuren (siehe Merkmale in [`FIGUR.md`](FIGUR.md)): Mappe,
Klemmbrett, Messkoffer, Pinnwand, Kühlschrank, Umzugskarton, Ordner,
Aktentasche, Werkzeugkiste, Fernglas auf Stativ, Rednerpult, Telefon,
Kalender, Waage, Karteikasten. Alle als `ding-<name>.svg`, im Szenenmaß neben
der Hausfigur 0,72: [`dinge-uebersicht.svg`](project/assets/dinge/dinge-uebersicht.svg).
Im Video werden die Dinge mit dem Maßstab 2 aus [`VIDEO.md`](VIDEO.md) in
ihrer Geometrie vergrößert: `python3 scripts/build-dinge.py --video <ordner>`
schreibt sie dorthin, in Python liefert `im_mass(name, 2)` ein einzelnes Ding.
Kanten, Linien und Punktraster bleiben dabei wie im Szenenmaß. Als Bild
vergrößert, würden sie doppelt so stark.
