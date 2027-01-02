# nozilla — Corporate Identity Guidelines

**Gute digitale Dienste.**

Ein Leitfaden für Design, Code und Kommunikation bei nozilla.

**Live:** [CI-Portal](https://daimpad.github.io/nozilla-ci/ci/) — Logo, Farbe, Typografie, Icons, Design System,
Web-Elemente, Print und Vorlagen unter einer Navigation, mit globaler Suche.

---

## 📖 Dokumentation

- **CI-Portal** (durchsuchbar: Logo, Farbe, Typo, Icons, Bilder, Vorlagen): [`ci/`](./ci/index.html)
- **Visuelle Version** (mit Farbmustern, Typographie-Beispiele, Icons): [`index.html`](./index.html)
- **Hausfigur** (Menschen in Szenen und Illustrationen, Maße, Mimik, Bühne): [`FIGUR.md`](./FIGUR.md) · Portal: [`ci/menschen.html`](./ci/menschen.html)
- **Hausregeln** (31 Sätze aus der Webseite): [`HAUSREGELN.md`](./HAUSREGELN.md)
- **Icon-Galerie** (462 Icons, durchsuchbar): [`icons.html`](./icons.html) · Katalog: [`ICONS.md`](./ICONS.md)
- **Design System** (Komponenten + Dark Theme, live): [`design-system.html`](./design-system.html)
- **WordPress** (Divi · Gravity Forms · Thrive Quiz): [`wordpress/`](./wordpress/)
- **Google Docs & Slides** (12 Dokument-Vorlagen, Präsentations-Master, Icon-Bibliothek): [`templates/`](./templates/)
- **Schnell-Referenz für Claude**: [`CLAUDE.md`](./CLAUDE.md)
- **Diese Datei**: Praktische Richtlinien für Menschen

---

## ⚙️ Design System

Ein produktionsfertiges, theme-fähiges Komponenten-System — inklusive warmem Dark Theme. Neo-brutalistisch per Disziplin: scharfe Kanten, harte Offset-Schatten, kein Glas.

| Datei | Zweck |
|-------|-------|
| [`design-system.css`](./design-system.css) | Die Bibliothek — Tokens + Komponenten, selbst-enthalten |
| [`design-system.html`](./design-system.html) | Live-Showcase mit Theme-Toggle |
| [`project/colors_and_type.css`](./project/colors_and_type.css) | Geteilte Basis (Farben + Fonts) für das CI-Dokument |
| [`wordpress/nozilla-wordpress.css`](./wordpress/nozilla-wordpress.css) | Drop-in für WordPress: Divi · Gravity Forms · Thrive Quiz Builder |

### Einbinden

```html
<!-- Nur das Design System (bringt alle Tokens selbst mit) -->
<link rel="stylesheet" href="design-system.css"/>

<!-- Fonts: selbst-gehostet, keine CDN-Abhängigkeit -->
<link rel="stylesheet" href="project/fonts.css"/>
```

Die Marken-Fonts (Zilla Slab · Inter · Space Mono, alle SIL OFL) liegen in `project/fonts/` und werden über `project/fonts.css` per `@font-face` eingebunden — das CI rendert komplett **offline, ohne Dritt-CDN**.

`design-system.css` und `project/colors_and_type.css` teilen **dasselbe Token-Vokabular** (`--nz-signal`/`--nz-green`, `--nz-paper`, `--nz-ink`, `--nz-font-*` …). Das CI-Dokument und die Komponenten bleiben so in Sync.

### Assets & Formate

| Asset | Datei | Zweck |
|-------|-------|-------|
| Wortmarke (digital) | `project/assets/nozilla-logo.svg` | Web · skalierbar |
| Wortmarke (Print) | `project/assets/nozilla-logo.eps` · `.pdf` | Echte Zilla-Slab-Vektor-Outlines, K-Schwarz |
| Favicon | `project/assets/favicon.svg` (+ `-32.png` / `-180.png`) | Browser-Tab · Apple-Touch |
| Social Preview | `project/assets/og-image.png` (1200×630) | OG / Twitter Card |
| Icons (Kernset) | `project/assets/icon-*.svg` | 61 Stück, drei Dialekte — Quelle: `templates/google-slides/build/icons.py` |
| Hausfigur | `project/assets/figur/figur-*.svg` | 28 Vorlagen: zwei Haltungen in vier Größen, sechs Mimiken, acht Richtungen, sieben Gruppen, Konstruktion, Bühne. Quelle: `scripts/build-figur.py` |
| Aussehen der Hausfigur | `project/assets/figur/aussehen/` | 122 Teile (Haare, Bärte, Brillen, Kopfbedeckungen, Kleidung, Statur, Merkmale), Bögen und Register. Quelle: `scripts/build-aussehen.py` |
| Motive | `project/motive/` · `project/assets/motive/motive-uebersicht.svg` | Siebzehn Vorlagen-Szenen für wiederkehrende Situationen (Ort, Besetzung, Einstellung), zum Kopieren in eine Serie. Quelle: `scripts/build-motive.py` |
| Katalog für Szenen | [`KATALOG.md`](./KATALOG.md) | Alle Namen, die eine Szene aufrufen kann (Orte, Dinge mit Zuständen, Aussehen, Ausdruck, Gesten, Tiere, Wesen, Einblendungen, Übergänge), eine Datei von rund 15 KB. Quelle: `scripts/build-katalog.py` |
| Bewegliche Figur | `project/mensch/` | Die Hausfigur aus Gelenken für Metaphern: Gehen, Laufen, Bücken, Springen, Hängen, Klettern, Freude, Hände greifen auf den Punkt. Zeichnung: `project/effekte/kern/mensch.js`, Quelle der Bildfolgen: `scripts/build-mensch.mjs` |
| Handlungen | [`HANDLUNG.md`](./HANDLUNG.md) | Eine Figur oder die große Hand tut etwas mit einem Ding, in Worten beschrieben. Dinge: [`KATALOG-REQUISITEN.md`](./KATALOG-REQUISITEN.md), Quelle: `project/effekte/kern/` |
| Collagefiguren | [`COLLAGE.md`](./COLLAGE.md) | 57 Menschen aus gerasterten CC0-Fotos und ein Baukasten aus fast 400 Teilen, in neuen Filmen der Normalfall. Namen: [`KATALOG-COLLAGE.md`](./KATALOG-COLLAGE.md), Quelle: `scripts/build-collage.py` |
| Spezialeffekte | [`EFFEKTE.md`](./EFFEKTE.md) | Motive, die eine Aussage als Metapher zeigen und den Stil brechen dürfen; im Film normale Szenen. Namen: [`KATALOG-EFFEKTE.md`](./KATALOG-EFFEKTE.md), Quelle: `scripts/build-effekte.py` |
| Große Hand | [`HAND.md`](./HAND.md) | Hand in Nahaufnahme aus Gelenken: neun Haltungen, fünf Ansichten, jede Größe. Vorlagen: `project/hand/`, Quelle: `scripts/build-hand.mjs` |
| CI-Profil | [`PROFIL.md`](./PROFIL.md) | Farben, Schriften, Karten, Wortmarke und Claim eines anderen Erscheinungsbilds in einer Datei; die Zeichnungen bleiben. Einstellen im [CI-Editor](https://daimpad.github.io/nozilla-ci/ci/ci-editor.html), Vorlage: `profil/beispiel/`, Quelle: `scripts/profil.py` |
| Bibliothek | [Bibliotheksseite](https://daimpad.github.io/nozilla-ci/ci/bibliothek.html) | Alle Bausteine gerendert und abspielbar; entsteht bei jedem Deploy neu (`scripts/build-bibliothek.py`, lokal nach `_site/`) |
| Icons (großes Set) | `project/assets/icons/nz-*.svg` | 462 Stück, Dialekt A — [`icons.html`](./icons.html) · [`ICONS.md`](./ICONS.md) |

### Theming

Light ist Default. Dark greift automatisch über `prefers-color-scheme` — oder explizit per `data-theme`, das die OS-Einstellung überschreibt:

```html
<html data-theme="dark"> … </html>   <!-- erzwingt Dark   -->
<html data-theme="light"> … </html>  <!-- erzwingt Light  -->
<html> … </html>                     <!-- folgt dem System -->
```

```js
// Toggle + Persistenz
const root = document.documentElement;
const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
root.setAttribute('data-theme', next);
localStorage.setItem('nz-theme', next);
```

Der Dark-Modus ist **warm** (Near-Black `#0C0C0A`, das das Papier-Gelb echot), Text wird zu Papier `#FFFEE5`, harte Schatten werden papierfarben. Signal-Grün bleibt in beiden Themes konstant.

### Semantische Tokens

Komponenten referenzieren nur semantische Tokens — ein Theme-Wechsel tauscht die Map, nicht die Komponenten.

| Token | Rolle | Light | Dark |
|-------|-------|-------|------|
| `--nz-bg` | Canvas | `#FFFEE5` | `#0C0C0A` |
| `--nz-surface` | Karten/Panels | `#FFFFFF` | `#17160F` |
| `--nz-text` | Primärtext | `#000000` | `#FFFEE5` |
| `--nz-text-muted` | Sekundärtext | ink/66 | paper/64 |
| `--nz-line` | Rahmen/Linien | `#000000` | `#FFFEE5` |
| `--nz-signal` | Aktionsfarbe | `#00FF9C` | `#00FF9C` |
| `--nz-shadow-color` | Harte Schatten | `#000000` | `#FFFEE5` |

### Komponenten (Auswahl)

```html
<!-- Buttons: primary / secondary / ghost / danger · sm / md / lg -->
<button class="nz-btn nz-btn--primary">Los geht's</button>
<button class="nz-btn nz-btn--secondary nz-btn--sm">Mehr</button>

<!-- Card mit Signal-Schatten -->
<div class="nz-card nz-card--featured">
  <div class="nz-label nz-card__label">Akzent</div>
  <div class="nz-card__title">Featured</div>
  <p class="nz-muted nz-small">Für <mark>eine</mark> Sache pro Screen.</p>
</div>

<!-- Badge · Alert · Feld -->
<span class="nz-badge nz-badge--signal">Live</span>
<div class="nz-alert nz-alert--signal">…</div>
<label class="nz-field">
  <span class="nz-field__label">E-Mail</span>
  <input class="nz-input" type="email" placeholder="contact@nozilla.de"/>
</label>
```

Enthalten: Buttons · Cards · Formulare (Input/Select/Textarea/Checkbox/Radio/Switch) · Badges & Status-Dots · Alerts · Tabs · Tabelle · Progress · Tooltip · Avatar · Swatches. Alle mit sichtbaren `:focus-visible`-Ringen; Bewegung hinter `prefers-reduced-motion`.

### Web-Elemente

Erweiterte, wiederverwendbare Bausteine — Live-Galerie: [`components.html`](./components.html).

Akkordeon · Modal/Dialog · Toast · Dropdown · Popover · Breadcrumbs · Pagination · Chips · KPI/Stats · Stepper · Timeline · Banner · Segmented Control · Button-Group · Range-Slider · Spinner · Skeleton · Kbd · Empty-State · Description-List · Count-Badge.

Die meisten laufen **ohne JavaScript** (natives `<details>` / `<dialog>`). Für Tabs, Modal-Trigger, Toasts, Chip-Entfernen und Copy gibt es eine optionale, abhängigkeitsfreie Datei:

```html
<link rel="stylesheet" href="project/fonts.css"/>
<link rel="stylesheet" href="design-system.css"/>
<script src="design-system.js" defer></script>
```

```js
// Toast-API
nz.toast({ title: "Gespeichert", body: "Alle Messpunkte grün.", variant: "signal" });
```

```html
<!-- Modal ohne eigenes JS: Trigger + natives <dialog> -->
<button class="nz-btn nz-btn--primary" data-nz-open="m1">Öffnen</button>
<dialog class="nz-modal" id="m1">
  <div class="nz-modal__head"><h3 class="nz-modal__title">Titel</h3>
    <button class="nz-modal__x" data-nz-close aria-label="Schließen">✕</button></div>
  <div class="nz-modal__body">…</div>
</dialog>

<!-- Akkordeon, rein nativ -->
<div class="nz-accordion" data-nz-single>
  <details class="nz-accordion__item" open>
    <summary>Frage<span class="nz-accordion__ind"></span></summary>
    <div class="nz-accordion__body">Antwort.</div>
  </details>
</div>
```

---

### Video-Player

Player für die Erklärfilme, mit Untertiteln zum Ein- und Ausschalten. Er braucht nur zwei Dateien, `video-player.css` und `video-player.js`, und läuft mit oder ohne `design-system.css`. Die Schriften kommen aus `project/fonts.css`. Probe: [`components.html#video`](./components.html).

```html
<link rel="stylesheet" href="video-player.css"/>
<script src="video-player.js" defer></script>

<figure class="nz-player" data-nz-player aria-label="Titel des Films">
  <video controls playsinline preload="metadata" poster="vorschau.jpg">
    <source src="film.mp4" type="video/mp4"/>
    <track kind="subtitles" src="untertitel.de.vtt" srclang="de" label="Deutsch" default/>
    <track kind="subtitles" src="untertitel.en.vtt" srclang="en" label="English"/>
  </video>
  <figcaption class="nz-player__license" data-nz-title="Titel des Films" data-nz-source="https://nozilla.de/…">
    <span class="nz-player__terms">
      <span><a rel="license" href="https://creativecommons.org/licenses/by/4.0/deed.de">CC BY 4.0</a>, <span class="nz-player__except">ohne Stimme, Klänge und Musik</span></span>
      <span class="nz-player__author">Damian Paderta, nozilla</span>
    </span>
  </figcaption>
</figure>
```

- **Untertitel an oder aus:** Mit `default` an einer Spur sind sie anfangs an. Die Wahl der Besucher\*innen bleibt im Browser gespeichert (`localStorage`, Schlüssel `nz-untertitel`) und gilt für alle Filme der Seite. Bei zwei Spuren erscheint ein Knopf für die Sprache, ohne Spur fehlt der Schalter.
- **Aussehen:** Inter Regular, Weiß auf Schwarz, 40 px bezogen auf 1920 px Breite, mittig in der Freizone (VIDEO.md, Abschnitt 2), harter Wechsel. Ist der Player schmaler als 560 px, stehen sie mit 16 px unter dem Bild.
- **Anderes Erscheinungsbild:** `data-nz-profil="<id>"` an der `figure` und das Stylesheet aus `scripts/profil.py <profil.json> --player <ordner>`; siehe [`PROFIL.md`](./PROFIL.md#player-auf-der-webseite).
- **Tasten im Player:** Leertaste oder K abspielen, ← und → 5 Sekunden, U oder C Untertitel, M Ton, F Vollbild.
- **Vorschaubild:** 16:9. In der Mitte steht das Startzeichen, ein grünes Dreieck ohne Kasten; dort bleiben 360 × 360 px (bei 1920 × 1080) frei von Text.
- **Start:** Unter der Maus wird das Vorschaubild heller, das Dreieck bleibt kräftig. Beim Abspielen holt es Schwung und schießt nach rechts aus dem Bild. Bleibt der Zeiger zwei Sekunden auf dem Bild, startet der Film von selbst und läuft weiter, auch wenn der Zeiger geht. Erlaubt der Browser ohne Klick keinen Ton, startet er stumm, oben links steht „Ton einschalten“, und der nächste Klick auf das Bild schaltet den Ton ein. Der Selbststart gilt nur für den ersten Start, nicht auf dem Handy, nicht im Datensparmodus und nicht bei verringerter Bewegung. Bei verringerter Bewegung verschwindet es sofort.
- **Hinweis auf die KI-Stimme:** `data-nz-voice="7.2 11.4"` an der `figure`, nur bei Filmen mit KI-Stimme. Oben rechts im Bild erscheint einmal „AI · Voice Clone Damian Paderta“: ab der ersten Zahl (Titelkarte nach dem Intro, in Sekunden), mindestens 5 Sekunden und bis 2 Sekunden nach der zweiten Zahl (erstes gesprochenes Wort, kann entfallen). Wer später einsteigt, sieht ihn dort. Der Hinweis steht nur hier, nicht in der Filmdatei und nicht in der Lizenzzeile. Im Vollbild des iPhones ist er nicht zu sehen und wartet, bis der Film wieder auf der Seite läuft.
- **Lizenzzeile:** `<figcaption class="nz-player__license">` steht unter der Leiste, auch ohne JavaScript. Das Skript ergänzt die Zeichen von Creative Commons und den Knopf, der Titel, Name, Adresse und Lizenz als einen Satz kopiert. Ohne `data-nz-source` gilt die Adresse der Seite, ohne `data-nz-title` das `aria-label` des Players. `nz-player__except` nennt, was die Lizenz nicht umfasst; bei den Erklärfilmen sind das Stimme, Klänge und Musik (entschieden am 26. 12. 2026), weil ElevenLabs die Weitergabe einzelner Klänge untersagt. Der Knopf kopiert die Ausnahme mit.
- **Sprache der Knöpfe:** folgt dem nächsten `lang` (Deutsch, Englisch). Später eingefügte Player startet `nz.player(figure)`.
- **Andere Domain:** Liegen die Untertitel auf einer anderen Domain als die Seite, braucht `<video>` das Attribut `crossorigin="anonymous"` und der Server die passende CORS-Freigabe.
- **Lokal ansehen:** nur über einen Webserver (`python3 -m http.server`). Öffnet man die Seite als Datei, sperrt der Browser die Untertitel, und der Schalter fehlt.
- **iPhone:** Im Vollbild zeigt iOS nur das Video selbst; dort zeichnet das System die Untertitel in seinem eigenen Stil.

`node scripts/pruefe-player.mjs` prüft Schalter, Tasten, Lage der Untertitel, Hinweis auf die KI-Stimme, Lizenzzeile, Handy und Vollbild im Browser. Mit `--browser firefox` oder `--browser webkit` in den anderen Maschinen; das echte Safari und das iPhone im Simulator prüft `scripts/pruefe-player-safari.mjs` auf einem Mac (Workflow „Player in Safari und Firefox“).

## 🎨 Farben

Unsere Palette hat **genau drei Rollen** — mehr nicht.

| Rolle | Name | Farbe | Hex | Verwendung |
|-------|------|-------|-----|-----------|
| **Signal** | nz-green | `#00FF9C` | `#00FF9C` | Buttons, CTAs, grüne Marker, Highlights |
| **Signal** | nz-green-strong | `#00E88D` | `#00E88D` | Hover & Active States |
| **Signal** | nz-green-soft | `#B7FFE0` | `#B7FFE0` | Tints (sehr sparsam) |
| **Papier** | nz-paper | `#FFFEE5` | `#FFFEE5` | Globaler Hintergrund |
| **Papier** | nz-paper-alt | `#FAF8D4` | `#FAF8D4` | Karten-Tönung |
| **Papier** | nz-paper-deep | `#F4F1C4` | `#F4F1C4` | Sektions-Hintergründe |
| **Kontur** | nz-ink | `#000000` | `#000000` | Text, Linien, Rahmen |
| **Kontur** | nz-ink/70 | `rgba(0,0,0,0.72)` | — | Sekundärtext |
| **Kontur** | nz-ink/50 | `rgba(0,0,0,0.50)` | — | Gedämpfter Text |
| **Kontur** | nz-ink/20 | `rgba(0,0,0,0.18)` | — | Haarlinien, Borders |

**Farbverteilung:**
- 60% **Papier-Gelb** — globaler Untergrund
- 35% **Tinte-Schwarz** — Typografie & Linien
- 5% **Signal-Grün** — echte Handlungsaufforderungen

**Was wir nie tun:**
- ❌ Verläufe
- ❌ Farbton-Spielereien
- ❌ Akzent-Paletten mit 5 Blautönen
- ❌ Weichzeichner oder Glas-Effekte

---

## 🔤 Typografie

Drei Schriften. Klare Rollen.

### Display: Zilla Slab Bold

```
Wir bauen wartbare Plattformen.
```

- **Font**: Zilla Slab Bold (700)
- **Größen**: 56 px, 72 px, 88 px, 128 px
- **Line-height**: 0.95
- **Letter-spacing**: -0.02em
- **Einsatz**: H1, Headlines, Kampagnen-Sätze

### Body: Inter Regular/SemiBold

```
Eine Boutique-Agentur für Digitalberatung, Plattformentwicklung 
und User Experience. Wir schreiben Sätze, die etwas behaupten, 
und belegen sie mit Software, die funktioniert.
```

- **Font**: Inter Regular (400) / SemiBold (600)
- **Body**: 17 px, line-height 1.55
- **Lead**: 22 px, line-height 1.4
- **Small**: 14 px
- **Einsatz**: Fließtext, Unterzeilen

### Mono: Space Mono Regular/Bold

```
// nozilla.config.ts
export const brand = {
  name: 'nozilla',
  motto: 'Gute digitale Dienste',
};
```

- **Font**: Space Mono (400 / 700)
- **Größe**: 11–14 px
- **Letter-spacing**: 0.12em (bei Labels)
- **Einsatz**: Labels, Code, Mono-Kommentare
- **Style**: ALL-CAPS für Labels

### Hierarchie

| Element | Font | Größe | Line-height | Einsatz |
|---------|------|-------|-------------|---------|
| **H1** | Zilla Slab Bold | 56 px | — | Main Headlines |
| **H2** | Zilla Slab Bold | 40 px | — | Section Headlines |
| **H3** | Zilla Slab Bold | 28 px | — | Subsections |
| **H4** | Zilla Slab Bold | 22 px | — | Small headlines |
| **Body** | Inter Regular | 17 px | 1.55 | Fließtext |
| **Small** | Inter Regular | 14 px | 1.55 | Captions, Hints |
| **Label** | Space Mono Bold | 11–12 px | 1.0 | Tags, ALL-CAPS |

---

## 🟫 Form Language

### Eckenradius: Immer 0

- Alle Buttons, Karten, Badges, Inputs, Avatare — **scharfe Kanten**
- Abgerundete Ecken brechen unseren neo-brutalistischen Vertrag
- **Keine Ausnahmen.**

```css
border-radius: 0;
```

### Schatten: Hart, kein Blur

Nur **harter Offset**, nie Weichzeichner.

| Größe | Offset | CSS |
|-------|--------|-----|
| **sm** | 3 px | `box-shadow: 3px 3px 0 0 #000;` |
| **md** (Standard) | 6 px | `box-shadow: 6px 6px 0 0 #000;` |
| **lg** | 10 px | `box-shadow: 10px 10px 0 0 #000;` |

**Keine:**
- `filter: blur()`
- `filter: drop-shadow()`
- `backdrop-filter`
- Glas-Effekte

### Liniendicken: 4 Optionen

| Typ | Größe | Einsatz |
|-----|-------|---------|
| **Hair** | 1.5 px | Feine Unterteilungen |
| **Rule** | 2 px | Standard-Borders, Divider |
| **Strong** | 3 px | Hervorhebung |
| **Heavy** | 4 px | Icons & Illustrationen |

---

## 🎯 Green Marker Element

Unser Signature-Stil: 1–3 Schlüsselwörter pro Absatz auf Signal-Grün.

### ✅ Richtig

```html
<p>Wir bauen <mark class="g">ehrliche</mark> Plattformen.</p>

<p>Unsere Marke trägt zwei <mark class="g">Gesichter</mark>, 
die sich gegenseitig stützen.</p>
```

### ❌ Falsch

```html
<!-- Ganzer Satz grün -->
<p><mark class="g">Wir bauen ehrliche Plattformen für Menschen.</mark></p>

<!-- Mehrere Marker in Folge -->
<p>Wir bauen <mark class="g">ehrliche</mark> und <mark class="g">wartbare</mark> 
<mark class="g">Plattformen</mark>.</p>

<!-- Auf nicht-Text-Flächen -->
<div class="card" style="background: #00FF9C;">Card</div>
```

**Regel:** Semantisch, nie dekorativ. 1–3 pro Absatz. Nur auf Schlüsselwörtern.

---

## 🎨 Ikonografie

Drei Dialekte, eine Familie.

### Dialekt A: Heavy-Stroke

- **Strichstärke**: 4 px
- **Linien-Ende**: square caps
- **Joins**: miter joins
- **Farbe**: Tinte-Schwarz + optional Signal-Grün-Fill
- **Format**: SVG, 64 × 64 Grundraster
- **Größen**: skalierbar 48–160 px

### Dialekt B: Pixel-Art

- 8-Bit-Reminiszenzen
- Beispiele: Pixel-Gurke, Pixel-Herz
- **Einsatz**: Sparsam, als retro-digitale Interpunktion

**Was wir nicht verwenden:**
- ❌ Emoji
- ❌ Icon-Fonts (wie Font Awesome)
- ❌ Icon-Sets von anderen (Lucide, Heroicons, Tabler)

Alle Icons sind **Custom SVGs** von nozilla.

### Kein Punkt neben dem Icon

Grün liegt nur **in** der Zeichnung, als gefüllte Fläche, wo es etwas bedeutet. Einen grünen Punkt neben dem Icon gibt es nicht (entschieden am 25. Dezember 2026). Bis dahin trug jedes Icon unten rechts eine Signatur von 6 × 6; die CI schlägt fehl, wenn sie zurückkommt. Der Punkt der Wortmarke und das Favicon bleiben, wie sie sind.

### Das Kernset — 61 Icons

| | |
|---|---|
| Quelle (Deck **und** Web) | [`templates/google-slides/build/icons.py`](./templates/google-slides/build/icons.py) |
| Dateien | [`project/assets/`](./project/assets/) · `icon-<slug>.svg` |
| Galerie | [`ci/icons.html`](./ci/icons.html) — filtern, Quelltext kopieren, laden |
| Export & Prüfung | `python3 scripts/build-core-icons.py` (`--check` prüft nur) |
| Decks | `SCRATCH=.. python3 mkdeck.py` in `templates/google-slides/build/` |

Ein Icon wird genau einmal definiert und wahlweise als PPTX-Form oder als SVG gerendert — Deck und Web können so nicht auseinanderlaufen. Wer eine Geometrie ändert, führt den Export aus; die CI schlägt sonst fehl. Sie vergleicht die committeten Dateien mit dem Stand der Quelle.

### Das große Set — 462 Icons

Der frei verfügbare Font-Awesome-Bestand dient als **Bedarfsliste**, nicht als Bezugsquelle: 462 der gängigsten Motive sind in Dialekt A neu gezeichnet — gleiche Namen, eigene Geometrie.

| | |
|---|---|
| Galerie (durchsuchbar) | [`icons.html`](./icons.html) |
| Vollständiger Katalog aller 2.060 freien Font-Awesome-Icons | [`ICONS.md`](./ICONS.md) |
| Dateien | [`project/assets/icons/`](./project/assets/icons/) · `nz-<name>.svg` |
| Geometrien | [`scripts/icons/`](./scripts/icons/) |
| Build | `node scripts/build-icons.mjs` |

```html
<img src="project/assets/icons/nz-arrow-right.svg" alt="Weiter" width="48" height="48"/>
```

Der Build erzwingt die CI-Regeln: 64 × 64, 4 px, square caps, miter joins, keine Radien an Rechtecken, keine Verläufe, nur Tinte-Schwarz und Signal-Grün. Wer eine Regel bricht, bekommt einen roten Build.

**Nicht nachgebaut:** die 495 `brands`-Icons. Fremde Markenlogos werden nicht umgezeichnet — ein Logo funktioniert nur im Original.

---

## 💬 Sprache & Ton

### Grundsätze

- **Direkt** — Ohne Umweg, kein Marketing-Nebel
- **Ehrlich** — Was funktioniert, was nicht. Auch in der Präsentation.
- **Deutsch** — Deutsche Sprache, deutsche Substantive groß
- **Technisch** — Mono-Kommentare, Code-Metaphorik, Präzision

### Wortwahl

**Kurze Verben schlagen lange Substantivketten:**
- ✅ bauen, entwickeln, messen, entfernen, ablösen
- ❌ „Implementierung von Synergien", „Enablement von Solutions"

**Buzzwords sind verbrannt:**
- ❌ „seamless", „disruptive", „synergy", „innovative", „cutting-edge"
- ❌ „empowern", „orchestrieren", „next level"

### Format

| Element | Regel |
|---------|-------|
| **Headlines** | Satzanfang, Satzpunkt. Deutsche Substantive groß. |
| **ALL-CAPS** | Nur in Mono-Labels mit `tracking: 0.12em` |
| **Emoji** | Nie. |
| **Symbole** | Nur wenn verdient: `→ ↗ ✓ ✕ · —` |
| **Slogan** | „Gute digitale Dienste." — immer mit Punkt. |

### Beispiele

#### ✅ Richtig

```
Wir bauen ehrliche Plattformen für komplexe Probleme.
```
Kurz. Konkret. Ein Marker. Prüfbar.

```
Altsysteme ablösen, ohne das Tagesgeschäft zu stoppen. 
Inkrementell, mit Messpunkten.
```
Technisch, ehrlich über Einschränkungen.

#### ❌ Falsch

```
Als innovativer Digital-Partner empowern wir Sie dabei, 
disruptive Synergien nahtlos zu orchestrieren.
```
Buzzword-Salat. Nicht prüfbar.

```
Let's take your digital journey to the next level!
```
Hohl. (Und würde Emoji brauchen, die wir nicht verwenden.)

---

## 📋 Design Tokens (CSS)

```css
:root {
  /* Colors */
  --nz-green: #00FF9C;
  --nz-green-strong: #00E88D;
  --nz-green-soft: #B7FFE0;
  --nz-paper: #FFFEE5;
  --nz-paper-alt: #FAF8D4;
  --nz-paper-deep: #F4F1C4;
  --nz-ink: #000000;
  --nz-ink-70: rgba(0, 0, 0, 0.72);
  --nz-ink-50: rgba(0, 0, 0, 0.50);
  --nz-ink-20: rgba(0, 0, 0, 0.18);

  /* Typography */
  --nz-font-display: "Zilla Slab", serif;
  --nz-font-body: "Inter", sans-serif;
  --nz-font-mono: "Space Mono", monospace;

  /* Layout */
  --nz-radius: 0;
  --nz-container: 1200px;

  /* Strokes */
  --nz-stroke-hair: 1.5px;
  --nz-stroke-rule: 2px;
  --nz-stroke-strong: 3px;
  --nz-stroke-heavy: 4px;

  /* Shadows */
  --nz-shadow-sm: 3px 3px 0 0 var(--nz-ink);
  --nz-shadow-md: 6px 6px 0 0 var(--nz-ink);
  --nz-shadow-lg: 10px 10px 0 0 var(--nz-ink);

  /* Animation */
  --nz-dur: 160ms;
  --nz-ease: cubic-bezier(0.2, 0, 0, 1);
}
```

---

## 🎯 Die 10 Regeln

### Immer ✓

1. **Papier** als Hintergrund, **Tinte** als Linie, **Signal-Grün** nur für echte Aktionen
2. **Ecken bei 0 Radius** — scharf, immer
3. **Schatten als harter Offset** — `6px 6px 0 0 #000`
4. **Zilla Slab** für Display · **Inter** für Body · **Space Mono** für Labels
5. **Max. 3 grüne Marker** pro Absatz, nur auf Schlüsselwörtern

### Niemals ✕

6. **Keine Verläufe**, keine Weichzeichner, kein Glas
7. **Keine Emoji**, keine Icon-Fonts, keine fremden Icon-Sets
8. **Keine runden Ecken** — auch nicht „nur ein bisschen"
9. **Kein Stock-Foto** — wenn Fotografie, dann schwarzweiß mit Korn
10. **Kein Buzzword** — nie „seamless", „disruptive", „synergy"

---

## Logo

### Die Wortmarke

**nozilla** ist unser einziges Logo. Keine Bildmarke, kein Claim im Logo-Lockup.

- **Freiraum**: Höhe des „n" in alle Richtungen
- **Mindestgröße**: Digital 96 px / Print 24 mm Wortmarkenbreite
- **Format**: SVG (digital), EPS (print)
- **Aussprache**: „no-SI-la"

### Zugelassene Untergründe

| Hintergrund | Farbe | Notes |
|---|---|---|
| **Papier-Gelb** | #FFFEE5 | Standard |
| **Signal-Grün** | #00FF9C | Auffällig, selten |
| **Tinte-Schwarz** | #000 | Logo mit `filter: invert(1);` |

### Was wir nie tun

- ❌ Drehen
- ❌ Umfärben (Hue-Rotate)
- ❌ Verzerren (Scale/Skew)
- ❌ Schatten hinzufügen

---

## 🛠️ Praktische Tipps

### Im Web (HTML/CSS)

```html
<!-- Marker-Text -->
<p>Wir bauen <mark class="g">ehrliche</mark> Software.</p>

<!-- Button -->
<button class="btn" style="
  background: var(--nz-green);
  border-radius: 0;
  box-shadow: 6px 6px 0 0 #000;
  font-family: var(--nz-font-body);
  color: #000;
">
  Lass uns bauen
</button>

<!-- Card -->
<div style="
  background: var(--nz-paper);
  border: 2px solid var(--nz-ink);
  border-radius: 0;
  box-shadow: 6px 6px 0 0 var(--nz-ink);
">
  Content
</div>
```

### Im Print (Figma/InDesign)

- Papier-Farbe: `#FFFEE5` (CMYK: 0/0/8/0)
- Schwarz: `#000000` (100% K)
- Signal-Grün: `#00FF9C` (CMYK: 75/0/39/0)
- Schriften: Zilla Slab, Inter, Space Mono (lokale Dateien notwendig)
- Eckenradius: **0** überall



