# Namen

**Gute digitale Dienste.**

Orte, Organisationen und Personen in Filmen, Szenenplänen, Sprechertexten und
Bildern sind erfunden (entschieden am 18. 12. 2026). Der Pool und das Register
stehen in [`project/namen/namen.json`](project/namen/namen.json).

## 1 Grundsatz

* Ein erfundener Name klingt plausibel für ein deutsches oder europäisches
  Umfeld und ist nachweislich nicht vergeben.
* Erfundenes trägt im Sprechertext `[Fiktiv]` (VIDEO.md, Abschnitt 8).
* Orte und Organisationen kommen nur aus dem Pool. Ein neuer Name kommt erst
  in den Pool, dann in den Film.

## 2 Ausnahmen

* Echt bleibt nur, was der Film belegt erklärt: ein Gesetz, eine Behörde, ein
  Portal. Es trägt `[Fakt Q-…]` mit Quelle. Staat und Land als Geltungsbereich
  eines erklärten Gesetzes gehören zum Gegenstand.
* Zeigt der erklärte Gegenstand selbst echte Orte, etwa ein Ratsinformations-
  portal mit Ortsteilen und Straßen, darf die Serie diese Orte verwenden. Sie
  trägt die Ausnahme als Entscheidung ein (E-Nummer, Begründung, verworfene
  Alternative) und nennt jeden Ort in `namen-ausnahmen.txt` im Serienordner:

  ```
  Endenich   # E-41 Ratsatlas zeigt echte Ortsteile
  ```

* Auch in einer Ausnahme bleiben Personen und erzählte Organisationen
  erfunden. Echte Vorgänge erscheinen nur, wenn sie öffentlich und unstrittig
  sind.
* **Bildschirmaufnahmen** echter Portale zeigen keine Namen echter Personen,
  auch nicht von Mandatsträgerinnen, Antragstellenden oder Mitarbeitenden:
  einen Ausschnitt ohne Namen wählen oder das Feld mit einer Fläche in
  Papier-Gelb oder Weiß mit Tintenkante abdecken (keine Unschärfe, keine
  Verpixelung, VIDEO.md Abschnitt 3). Dasselbe gilt für E-Mail-Adressen,
  Telefonnummern und Unterschriften (entschieden am 18. 12. 2026).

## 3 Personen

* Eine Serie wählt Namen oder nur Rollen. Wählt sie Namen, kommen sie aus dem
  Pool.
* Vornamen: 45 % weiblich, 45 % männlich und 10 % geschlechtsoffen gelesen.
  Das gilt auch, obwohl die Hausfigur kein Geschlecht hat: Das Bild bleibt
  offen, die Namen tragen die Vielfalt. Nur geschlechtsoffene Namen sind eine
  Abweichung mit E-Nummer (entschieden am 18. 12. 2026).
* Herkunft der Vor- und Nachnamen: etwa 70 % in Deutschland lange verbreitet,
  etwa 30 % international (türkisch, polnisch, russisch, arabisch,
  italienisch, rumänisch, südosteuropäisch, griechisch). Das folgt dem Anteil
  der Bevölkerung mit Migrationshintergrund (Mikrozensus, rund 30 %).
* Nur häufige Namen. Keine Verbindung aus Vor- und Nachname, die einer
  bekannten Person gehört: vor der Verwendung einmal suchen.
* Die Verteilung gilt je Serie, nicht je Szene. In einer Szene mit höchstens
  drei Figuren entscheidet die Rolle.
* Die Herkunft eines Namens ist nie ein Merkmal der Rolle.
* Nachnamen mit zwei Formen stehen als `Kowalski/Kowalska` im Pool.

## 4 Pool und Register

Der Pool hat 120 Vornamen (Geschlecht, Herkunft), 80 Nachnamen (Herkunft),
40 Orte (20 Städte, 12 Ortsteile, 4 Gewässer, 4 Landschaften) und
32 Organisationen (Vereine, Unternehmen, Behörden, Initiativen). Jede
Organisation trägt einen Ort aus dem Pool im Namen und ist dadurch selbst
erfunden. Eine Organisation aus dem Bestand einer Serie ohne solchen Ort kommt
nur mit Prüfvermerk (`geprueft`: Suche, Datum, Ergebnis) in den Pool, etwa
„Wiesenmosaik e. V.“. Straßen sind Allerweltsnamen (Lindenweg, Bahnhofstraße) und stehen
immer in einem erfundenen Ort.

**Geprüft:** Jeder Ort des Pools fehlt in GeoNames für Deutschland,
Österreich, der Schweiz und Luxemburg (Namen und Nebennamen, auch als Wortteil
wie „Groß X“ oder „X-Süd“) und in der Straßenliste von OpenPLZ aus
OpenStreetMap (Gemeinden, Bezirke, Ortsteile): rund 505 000 Namen, Stand
18. 12. 2026. Kleine Weiler und Flurnamen können in beiden fehlen. Ein Treffer
später heißt: Ort aus dem Pool nehmen.

**Register:** `belegt` in `namen.json` ordnet jeden benutzten Namen genau einer
Serie zu (Vornamen, Orte, Organisationen). Eine Serie trägt einen Namen ein,
bevor sie ihn verwendet. Ein Nachname gilt mit seinem Vornamen.

**Neue Namen:** in `namen.json` eintragen, dann

```
python3 scripts/build-namen.py --geonames <ordner> --osm <streets.csv>
python3 scripts/build-namen.py --check
```

`<ordner>` enthält `DE.txt`, `AT.txt`, `CH.txt`, `LU.txt` von
download.geonames.org und dieselben Dateien aus `alternatenames/`;
`streets.csv` stammt aus `openpotato/openplzapi.data`. Das Skript bricht ab,
wenn ein Ort echt ist, und schreibt die Liste echter Städte ab 10 000
Einwohnern neu, gegen die `pruefe-serie.py` prüft. `--check` prüft Größe,
Quoten, Doppelte und Register.

## 5 Prüfung

`scripts/pruefe-serie.py` liest Skripte, Szenenpläne, Storyboards und
Inventare jeder Serie und gibt Hinweise der Prüfung `namen`:

* echte Stadt ab 10 000 Einwohnern ohne Eintrag in `namen-ausnahmen.txt`
  (Städte, deren Name ein gewöhnliches Wort ist, wie Essen oder Regen, zählen
  nicht),
* Ausnahme ohne E-Nummer,
* Name aus dem Pool ohne Eintrag im Register oder einer anderen Serie
  zugeordnet,
* mit `--alle` derselbe Name aus dem Pool in zwei Serien.

Namen außerhalb des Pools findet die Prüfung nicht: Sie sind beim Lesen
aufzufallen. Die Regel gilt rückwirkend; laufende Serien ziehen beim nächsten
Arbeitsschritt nach.

## 6 Aussprache

Namen stehen auch im Text für die Vertonung in ihrer richtigen Schreibung
(Ayşe, Tomasz, Jovanović). Die Hörprobe vom 18. 12. 2026 mit der Stimme der
Serien (eleven_multilingual_v2, Sprache de, Tempo 0,90) klang so besser als mit
deutscher Umschrift; Umschrift und Aussprachewörterbuch entfallen. Seit dem
24. 12. 2026 spricht Eleven v4 (VIDEO.md Abschnitt 8); eine Messung der Laute
an 20 internationalen Vor- und Nachnamen aus dem Pool ergab dort keine
deutsche Lesart. Ein neuer internationaler Name kommt erst nach einer Hörprobe in den Pool. Spricht die
Stimme einen Namen in einer Szene falsch, wird die Szene neu aufgenommen oder
ein anderer Name aus dem Pool gewählt (entschieden am 18. 12. 2026).

Quellen der Verzeichnisse: [GeoNames](https://www.geonames.org/) (CC BY 4.0),
[OpenPLZ API Data](https://github.com/openpotato/openplzapi.data) aus
OpenStreetMap (ODbL). Anteil der Bevölkerung: [Destatis 2026](https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/04/PD26%5F128%5F125.html).
