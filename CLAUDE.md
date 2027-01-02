# nozilla — Brand & Style Guidelines

All design and verbal guidelines are documented in the **[Corporate Identity Document](./index.html)**.

Live durchsuchbar: **[CI-Portal](https://daimpad.github.io/nozilla-ci/ci/)**

## Quick Reference

**Colors**
- **Signal-Grün** (#00FF9C) — Buttons, CTAs, markers only
- **Papier-Gelb** (#FFFEE5) — Global background
- **Tinte-Schwarz** (#000) — Text, lines, borders
- Never: gradients, soft shadows, glass effects

**Typography**
- **Display**: Zilla Slab Bold (56–128 px) — Headlines & campaign statements
- **Body**: Inter Regular (16 px) — Body text, line-height 1.55
- **Labels**: Space Mono Bold (11–12 px) — ALL-CAPS, tracking 0.12em

**Form Language**
- **Radius**: Always 0 — sharp corners only
- **Shadows**: Hard offset only (6px 6px 0 0), never blur
- **Stroke widths**: 1.5px (hair), 2px (rule), 3px (strong), 4px (heavy icons)

**Video, figures, places, voice** (details on demand)

Core rules that always hold:
- People are collage figures cut from CC0 photos (COLLAGE.md, decided 2.1.2027 for new scenes, everyday scenes included); the drawn house figure stays for figures under 200 px and rooms seen obliquely from above (isometric): white with ink outline, never green; only living things are round, things are square, radius 0, except what DINGE.md „Was rund ist“ names (wheels, lenses); exactly one mark per person, no clothing; at most three figures per picture
- One green spot per picture, and only for the thing the shot is about or a check sign; no gradients, no opacity fades, no blur, no cast shadows
- One perspective per picture (all flat or all isometric), no horizon line, equal line weight at equal distance, round clouds in scenes, water with moiré (VIDEO.md §4, §7); feet never slide, no hopping on the spot, bending runs through the whole body, when walking one leg is always behind the body, turning back is one continuous turn, seen from behind the arms hang beside the body (FIGUR.md, Bewegung); the hand has a front and a back: the thumb points up or back to the body, never down; the far shoulder is never visible; in profile only the near hand shows on a held thing, cups and cases hang by the handle, elbows never bend inward or downward, a moustache stays below the eyes, a seat is 14 to 17 units high (FIGUR.md, 28.12.2026)
- Black surfaces as contrast: machines, tools and the thing the shot is about are often black where it looks natural, never the whole picture; an open door or hatch with nothing behind it is black, at least moiré (EFFEKTE.md, Zeichnen)
- Creatures and animals only with a purpose, at most one creature per picture, one to two per film, motifs with a creature as the main thing included; never as decoration
- Everyday life opens, fantasy explains (VIDEO.md §7, Regie, sharpened 27.12.2026 for new scenes): a plain, rather dull everyday scene introduces the problem, then one thing from it tips over into fantasy; at most about one fifth of the scenes shows an everyday place, never two interiors in a row, no medium-wide shot of figures doing nothing; for every scene look for a motif in [`KATALOG-EFFEKTE.md`](./KATALOG-EFFEKTE.md) first, one metaphor returns changed two or three times
- Only keywords and numbers in the picture; subtitles never burned in, the lower fifth (216 px) stays free; text appears on the house curve in 500 ms, numbers never count up
- Every film has background music (VIDEO.md §6, decided 26.12.2026): always the swing on the ride cymbal at 168 quarters per minute, never another music or a loop, set anew for each film. It gives the beat (every sentence start and every cut on a quarter), recedes under questions, comes closer under quotes and falls silent at least once per film, before the most important punchline; intro and outro keep their own sound
- A scene draws nothing new: every name comes from [`KATALOG.md`](./KATALOG.md); a missing part is reported as a gap
- Places, organisations and people are invented and come from the name pool
- Templates and KATALOG.md are generated: change the build scripts in `scripts/`, not the SVG files or the catalogue
- Voice: direct, honest German, short verbs, no buzzwords, no Denglisch; always "Gute digitale Dienste." (with period)

Before working in an area, read its rule file. [`KURZREFERENZ.md`](./KURZREFERENZ.md) holds the condensed decisions per area (dates, scripts, probes) that used to stand here; read the section you need, not the whole file.

| Area | Rule file | Section in KURZREFERENZ.md |
|---|---|---|
| Writing a film scene (`project/kamera/`) | [`KATALOG.md`](./KATALOG.md), [`VIDEO.md`](./VIDEO.md) | Catalogue, Picture rules, Text in Video, Transitions and Timing, Checks |
| House figure: shape, pose, looks, bubbles | [`FIGUR.md`](./FIGUR.md) | People (Hausfigur) |
| Large hand in close-up (points, grips, writes, taps) | [`HAND.md`](./HAND.md) | Special effects |
| Creatures and animals | [`WESEN.md`](./WESEN.md), [`TIERE.md`](./TIERE.md) | Fabelwesen, Tiere |
| Things | [`DINGE.md`](./DINGE.md) | Dinge |
| Metaphors and special effects (normal scenes, as often as they fit) | [`EFFEKTE.md`](./EFFEKTE.md), [`KATALOG-EFFEKTE.md`](./KATALOG-EFFEKTE.md) | Special effects |
| Someone does something with a thing (carries, hands over, writes, stamps) | [`HANDLUNG.md`](./HANDLUNG.md), [`KATALOG-REQUISITEN.md`](./KATALOG-REQUISITEN.md) | Special effects |
| Collage figures (57 people cut from photos, kit of parts), key things and animals from photos (`collage:telefon`) | [`COLLAGE.md`](./COLLAGE.md), [`KATALOG-COLLAGE.md`](./KATALOG-COLLAGE.md) | Special effects |
| Places and moods | [`ORTE.md`](./ORTE.md) | Orte |
| Speaker text and voice-over | [`SPRACHE.md`](./SPRACHE.md), VIDEO.md §8 | Voice & Tone |
| Names | [`NAMEN.md`](./NAMEN.md) | Names |
| Material for download | [`MATERIAL.md`](./MATERIAL.md) | Material for download |
| Film in the CI of a client | [`PROFIL.md`](./PROFIL.md) | Other CI |

**Green Marker Element**
- Use `<mark class="g">keyword</mark>` for 1–3 key terms per paragraph
- Semantic only, never decorative
- Never: full sentences, consecutive markers, non-text surfaces

**The 10 Rules**
- ✓ Do: Paper background, ink lines, signal-green for action only
- ✓ Do: Sharp corners, hard shadows, proper type hierarchy
- ✗ Never: Rounded corners (except living things, DINGE.md), gradients, filters, emoji, stock photos, buzzwords

---

For the complete guidelines with examples, color swatches, typography specimens, icon dialects, and voice examples, see **[index.html](./index.html)**.

Questions? contact@nozilla.de
