# Katalog der Spezialeffekte

Erzeugt von `scripts/build-effekte.py`: geändert werden die Karten der Pakete, nicht diese Datei.
Wann ein Effekt erlaubt ist und wie eine Szene ihn aufruft: [`EFFEKTE.md`](./EFFEKTE.md). Ansehen:
[Portal](https://daimpad.github.io/nozilla-ci/ci/spezialeffekte.html).

Je Zeile: Kennung für `art`, Name, wofür er steht. Dahinter:

- **Szene**: liegt auf der Szene des Films; `motiv` und `zu` nennt sie, wo sie dabeistehen.
  **eigen**: bringt seine Bühne mit, die Szene hat keine.
- Dauer in Sekunden bis zu seinem Schluss oder **Schleife** (läuft bis zum Schnitt).
- **zurück**: Die Szene geht danach weiter. Sonst bleibt sein letztes Bild stehen.
- **grün**: trägt die eine grüne Stelle des Bildes.

## Digitalmotive

- `einwilligung` Einwilligungswand: Einwilligung ohne echte Wahl (eigen; 8,7 s; grün)
- `fenster` Fensterlawine: Meldungen drängen sich auf (Szene; 7,0 s zurück; grün)
- `geistertasten` Tippen ohne Hand: Automatisierung ohne Kontrolle (eigen; 6,5 s; grün)
- `handy` Handy mit Finger: soziale Medien, mobile Dienste (eigen; Schleife; grün)
- `knopf` Zeiger mit Eigensinn: schlechte Bedienbarkeit (eigen; Schleife; grün)
- `konferenz` Videokonferenz lebt: Zusammenarbeit über Entfernung (eigen; Schleife; grün)
- `ladebalken` Ewiger Ladebalken: ein Vorhaben steckt fest (eigen; Schleife; grün)
- `maus` Mauszeiger: jemand greift von außen ein (eigen; 7,0 s; grün)
- `rueckgaengig` Rückgängig: ein Fehler lässt sich beheben (eigen; 5,7 s; grün)
- `stecker` Stecker ziehen: Abhängigkeit, Abschalten (eigen; `ende`: `aus` 4,1 s, `wieder` 6,0 s)
- `stoerung` Bildstörung: Fehler, Ausfall (Szene; 5,0 s zurück; grün)
- `suchfeld` Riesiges Suchfeld: schlechte Auffindbarkeit (eigen; 7,1 s; grün)
- `tastatur` Tastatur mit Hand: Eingabe, Bestätigung (eigen; Schleife; grün)
- `tuersteher` Passwort-Türsteher: Zugangshürde, Passwort (eigen; Schleife)
- `update` Update zur Unzeit: Unterbrechung durch Technik (eigen; 7,0 s; grün)

## Szenenwechsel

- `dreh` Drehtür: zwei Seiten einer Sache (Szene; `zu`; 2,7 s)
- `flieger` Papierflieger: Weitergabe, Aufbruch (Szene; `zu`; 5,8 s)
- `kalender` Abgerissenes Kalenderblatt: Stillstand (eigen; 5,7 s)
- `klapp` Klappbuch: Einstieg in ein Thema (eigen; 3,8 s)
- `knuellen` Zerknüllen: verworfener Plan (Szene; 3,7 s)
- `rueck` Rückseite des Blatts: Arbeit, die niemand sieht (Szene; `ende`: `rueckseite` 2,5 s, `zurueck` 6,1 s; grün)
- `schere` Schere: etwas wird abgeschnitten (Szene; `zu`; 4,7 s)
- `wisch` Wegwischen: schneller Themenwechsel (Szene; `zu`; 2,2 s)
- `zip` Reißverschluss: Themenwechsel (Szene; `zu`; 2,5 s)

## Die Zeichnung verrät sich

- `bogen` Ausschneidebogen: Baukasten, Open Source (eigen; 5,5 s; grün)
- `faden` Faden ziehen: alles hängt an einer Person (eigen; 7,0 s)
- `kulisse` Kulisse fällt um: Digitalisierung als Fassade (eigen; 3,2 s)
- `pixel` Pixel werden Dinge: Datenqualität, Auflösung (Szene; 4,2 s zurück)
- `radierer` Radiergummi: Wissen geht mit einer Person (Szene; `motiv`: Figur; 6,3 s)
- `rand` Über den Rand: Handlungsspielraum (eigen; 6,5 s)
- `stift` Stift zeichnet mit: Beteiligung, Mitgestalten (eigen; 7,5 s)
- `tinte` Tintenfleck: Wissenslücke, Schwärzung (Szene; `motiv`: Figur; 5,0 s)
- `umkehrung` Umkehrung: Perspektivwechsel, Gegenbeispiel (Szene; `motiv`: Ding; 5,0 s zurück; `variante`: `hart`, `kreis`)
- `zerfall` Zerfall in Quadrate: Löschen, Verlust, Wiederherstellung (Szene; `ende`: `zurueck` 6,0 s zurück, `weg` 3,3 s)

## Hervorheben und Eingreifen

- `einfrieren` Einfrieren: Innehalten für einen Gedanken (eigen; 3,1 s)
- `gluehen` Glühen: etwas ist wertvoll oder heikel (Szene; `motiv`: Ding; Schleife; grün)
- `lupe` Suchlupe: Metadaten, Auffindbarkeit (eigen; Schleife)
- `magnet` Magnet: Daten zusammenführen (eigen; 5,9 s)
- `regler` Schieberegler: wie viel ist nötig (eigen; `ende`: `voll` 3,7 s, `mitte` 5,6 s; grün)
- `riesenhand` Riesenhand: Entscheidung von außen (Szene; `motiv`: Ding; `ende`: `zurueck` 6,7 s zurück, `weg` 2,9 s)
- `roentgen` Röntgenblick: was unbemerkt lagert (eigen; 6,7 s; grün)
- `stempel` Riesenstempel: Beschluss, Bewilligung (eigen; 3,0 s; grün)
- `strahlen` Strahlen: die Kernaussage tritt hervor (Szene; `motiv`: Ding; Schleife; `variante`: `sonne`, `kranz`; grün)

## Raum und Kamera

- `beben` Erdbeben: Ausfall oder Angriff (Szene; 6,0 s zurück)
- `daumen` Daumenabdruck: Identität, Datenspuren (eigen; 7,0 s)
- `droste` Bild im Bild: Kreislauf, Selbstbeschäftigung (eigen; Schleife)
- `epizentrum` Epizentrum: Folgen breiten sich aus (eigen; 5,0 s; grün)
- `falltuer` Falltür: ein Dienst fällt weg (eigen; `ende`: `weg` 3,8 s, `zurueck` 5,7 s)
- `flut` Datenflut: Überlastung, volle Ablage (eigen; 7,0 s)
- `loch` Schwarzes Loch: Zeit oder Daten verschwinden (eigen; Schleife)
- `schwebe` Schwerelosigkeit: Zustand ohne feste Ordnung (eigen; 7,3 s)

## Dinge mit Eigenleben

- `augen` Alle Bildschirme schauen: Überwachung (eigen; Schleife)
- `domino` Dominokette: Abhängigkeit, Absicherung (eigen; 5,3 s; grün)
- `verschwinden` Verschwindende Dinge: unbemerkter Verlust (eigen; 5,4 s)
