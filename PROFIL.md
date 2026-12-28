# CI-Profil: Filme in einem anderen Erscheinungsbild

Ein Erklärfilm kann im CI einer Organisation erscheinen, ohne dass jemand Figuren, Dinge oder Motive neu zeichnet (entschieden am 26. 12. 2026). Alles, was sich dafür ändert, steht in einer Datei: `profil.json`. Ohne Angabe gilt nozilla.

## Was das Profil festlegt

| Feld | Bedeutung |
|---|---|
| `id`, `name` | Kennung (Kleinbuchstaben, Ziffern, Bindestrich) und Name der Organisation |
| `farben.grund`, `flaeche` | Hintergrund des Bildes, Fläche von Karten und Dingen; beide hell |
| `farben.tinte` | Linien, Schrift, dunkle Flächen |
| `farben.akzent` | die eine Stelle je Bild, bei nozilla das Grün |
| `farben.gedaempft` | leise Schrift, mit Deckkraft als `#RRGGBBAA` |
| `schriften.titel` | Überschriften, Karten, Sprechblasen (`familie`, `datei`) |
| `schriften.text` | Fließtext, dazu auf Wunsch `dateiFett` |
| `schriften.bezeichnung` | Versalien, mit `sperrungEm` |
| `karten.schatten`, `radius` | harter Schatten und Eckenradius der Karten in Bildpunkten, je 0 bis 24 |
| `wortmarke`, `claim` | SVG und Satz im Abspann; ein leerer Claim entfällt |

Pfade gelten ab dem Ordner des Profils. Schriften liegen als TTF oder OTF bei und brauchen eine Lizenz, die ihre Nutzung im Film erlaubt.

- Vorlage zum Kopieren: [`profil/beispiel/profil.json`](./profil/beispiel/profil.json), ein erfundenes CI
- nozilla selbst: [`profil/nozilla/profil.json`](./profil/nozilla/profil.json), geprüft gegen [`VIDEO.json`](./VIDEO.json)

## Was fest bleibt

- Der Zeichenstil: Linienstärken, Raster und Schatten in den Zeichnungen, die Hausfigur, runde Menschen und eckige Dinge
- Bewegung, Takt, Klänge und alle Regeln aus VIDEO.md; wo dort Grün steht, gilt der Akzent
- Helle Gründe: Ein dunkles CI wird vorerst nicht unterstützt
- Intro, Outro und Signet gehören nozilla. Ein Film mit anderem Profil beginnt mit der Titelkarte und endet mit der Wortmarke der Organisation

## CI-Editor

[`ci/ci-editor.html`](https://daimpad.github.io/nozilla-ci/ci/ci-editor.html) stellt ein Profil ohne Texteditor ein: Farben, Schriften, Karten, Wortmarke und Claim, daneben sechs Standbilder, die sich sofort mitändern, und dieselbe Prüfung wie `scripts/profil.py`. Ein Profil lässt sich als ZIP oder in Einzeldateien hochladen und als ZIP herunterladen. Alles bleibt im Browser, auch auf dem Telefon; nichts wird übertragen.

Am eigenen Rechner zeigt das VideoStudio dieselbe Seite im Bereich „Erscheinungsbild“ mit zwei Knöpfen mehr: Profil speichern und rendern, wahlweise eine Probe von 47 Sekunden oder eine Folge mit Szenenliste. Es öffnet sie mit `?studio` und braucht `nozilla-ci` neben dem Ordner `erklaervideos`. Oben steht, ob der gezeigte Stand gespeichert ist; ersetzte Fassungen eines Profils bleiben erhalten und lassen sich unter „Frühere Fassungen“ öffnen.

Die Vorschau ist vereinfacht. Umbrüche nach der Breite der Schrift, Bewegung und Übergänge zeigt erst der gerenderte Film. Die beiden Zeichnungen darin baut `scripts/build-profil-vorschau.py`; `scripts/pruefe-ci-editor.mjs` vergleicht Prüfung und Umfärben des Editors mit `scripts/profil.py`.

## Ein Profil von Hand anlegen

1. `profil/beispiel/` kopieren, Farben, Schriften und Wortmarke eintragen. Das Profil einer Kund\*in gehört nicht in dieses öffentliche Repository.
2. `python3 scripts/profil.py <profil.json>` prüfen lassen. Gemeldet werden fehlende Dateien, zu wenig Kontrast (4,5 : 1), ein zu dunkler Grund, eine zu helle Tinte, ein Akzent, der sich kaum abhebt, und Zeichen, die einer Schrift fehlen.
3. Dieselbe Datei jedem Schritt mitgeben:

| Schritt | Aufruf |
|---|---|
| Szenenliste | `ablauf.py geruest … --profil <profil.json>` (erklaervideos) |
| Szene | `szene.py … --profil <profil.json>` (erklaervideos) |
| Film | `studio erklaer … --profil <profil.json>` (videostudio) |
| Prüfung | `scripts/pruefe-video.py <film.mp4> --profil <profil.json>` |
| Vorschaubild | `vorschaubild.py … --profil <profil.json>` (erklaervideos) |
| Begleitblatt | `material.py … --profil <profil.json>` (erklaervideos) |
| Player auf der Webseite | `scripts/profil.py <profil.json> --player <ordner>`, siehe unten |

Jede Szenendatei trägt Kennung und Stand ihres Profils. Das VideoStudio lehnt einen Film ab, dessen Szenen mit einem anderen Profil gerechnet sind. Nach jeder Änderung am Profil werden die Szenen neu gerechnet; Schriftbreiten verschieben Umbrüche, deshalb gehört danach ein Blick auf jede Karte dazu.

## Player auf der Webseite

`python3 scripts/profil.py <profil.json> --player <ordner>` schreibt `player-<id>.css` und legt die Schriften daneben. Der Ordner kommt mit auf die Webseite, die `figure` nennt die Kennung des Profils:

```html
<link rel="stylesheet" href="video-player.css"/>
<link rel="stylesheet" href="profil/player-beispiel.css"/>

<figure class="nz-player" data-nz-player data-nz-profil="beispiel" aria-label="Titel des Films">
```

Damit gelten Farben, Textschrift und Bezeichnungen des Profils für Leiste, Startzeichen, Untertitel, Hinweise und Lizenzzeile, dazu Schatten und Ecken, halb so groß wie im Film (VIDEO.md, Maßstab). Ohne `data-nz-profil` sieht der Player aus wie bisher, auf einer Seite dürfen beide stehen. Die Farben des Profils bleiben auch auf einer dunklen Seite. Die Zeichen von Creative Commons bleiben schwarz und weiß. Auf der Webseite brauchen die Schriften eine Lizenz, die das Einbetten erlaubt. Nach jeder Änderung am Profil die Datei neu schreiben.

## Wie es gerechnet wird

Alle Bausteine sind in den vier Farben von nozilla gezeichnet. `scripts/profil.py` setzt vor dem Rechnen die Maße der Schriften ein und tauscht am fertigen Bild Farben und Schriftnamen. In den Zeichnungen selbst ändert sich dafür nichts, ein neues Motiv funktioniert ohne weiteres Zutun in jedem Profil.

Bekannte Grenzen:

- Vier Motive mit Farbfiltern (`gluehen`, `kulisse`, `papiernebel`, `radierer`) behalten einzelne schwarze Linien.
- Buchstaben, die in Motiven als Umriss gezeichnet sind, und Sprechblasen innerhalb von Motiven behalten die Form von Zilla Slab. Die Sprechblasen der Hausfigur nehmen die Titelschrift des Profils.
