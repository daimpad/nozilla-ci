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

**People (Hausfigur)**
- People are always the house figure, see [`FIGUR.md`](./FIGUR.md) and `project/assets/figur/`
- **Menschen rund, Dinge eckig**: the figure is the only round form (house rule 31); everything else keeps radius 0, except wheels: round circles in space with an ink tyre ring (`rad_r`, decided 21.12.2026), and likewise the objective lenses of the binoculars
- **No double lines** (DINGE.md, decided 21.12.2026): at video scale 2 two lines keep at least 4 px light gap (`LUECKE`); narrow light faces drop their edge, details keep 0.15–0.18 units and 5 px from edges or sit flush, thin boards are outlines (`brett`), lines are left-aligned
- **Lids and doors turn on their edge** (DINGE.md, decided 23.12.2026): chest lid 100°, safe door 95°, computed in space (`_drehkoerper`), 500 ms on the house curve; new things `blatt`, `aushang`, `wandkarte`, `truhe`, `tresor`, `tuerschild`, `ortsschild`, `wegweiser`, `kartenstapel` only hint at their content, what is to be read is an overlay; probe `project/kamera/deckel.json`
- **Scale** (DINGE.md „Maßstab“, decided 23.12.2026): `haus`, `baum`, `traktor` are symbols smaller than the figure; beside people stand `haus-gross`, `hauszeile`, `hof`, `baum-gross`, `traktor-gross` (the symbol 1.9 times larger, strokes and tyre width kept, `_im_mass_der_figur`); the places `strasse`, `tal`, `bach` carry figure-scale things only; miniatures (`wohnhaus`, `wohnblock`, `hochhaus`, `baum-klein`) only in `quartier`; KATALOG.md marks both; the lantern has a post as a body, not a hairline
- **Two directions for things** (DINGE.md, decided 21.12.2026): a thing faces right-front (+r) or, with `"blick": "links"` in a scene of `project/kamera/` or a place, left-front (+l) as a mirror image (each face keeps its fill, the dark side lies right; lines, check marks and clock hands still run left to right); footprint becomes (b, a); probe `project/kamera/ort-blick.json`, sheet `dinge-links.svg`; places use it too (ORTE.md): things at the right wall face into the room, chairs stand on all sides of a table and face it
- Outline 2.5px in every template, scene edges 3px; in a scene all strokes of the stage (figures, things, creatures, places) grow together when the camera is closer (decided 23.12.2026, VIDEO.md §4, `strich_nah` in `project/kamera/regeln.json`: wide 1, medium 1.26, close 1.6 = 4px), overlays and raster stay fixed; isometric 2:1 (r = 24,12 · l = −24,12)
- Version „Guss“ (decided 23.12.2026, FIGUR.md „Kontur“): head, torso, arms, legs and shoes are one shape with one outline, soft round shoulders, a neck without a chin line; inner lines only where a part lies in front of another, open towards the joint; bones keep their length in every pose (15.6 and 13.8); the hand is a mitten, one thumb and one pad for the other fingers; drawn by `scripts/kontur.py` (needs shapely, `pip install -r scripts/requirements.txt`); straight tubes (`glied()`) remain for animals and bands
- The figure is never green (white with ink outline, decided 17.12.2026). One green spot per picture lies elsewhere: the green check sign of the expression kit or the thing the shot is about (DINGE.md, „Zustände“); at most three figures per scene
- Six base mimics: ruhig, laecheln, brauen, staunen, zu, froh. No sad, angry or fearful faces; negative states only mild, carried by posture, without a sign
- Expression kit (FIGUR.md, „Ausdruck und Gestik“): 30 expressions and 23 gestures in `project/assets/ausdruck/`. Pointing and walking are allowed; hands are mittens with a thumb, no fingers, nothing held, at most one sign per figure
- Eight directions in 45° steps; default is front (towards the viewer). In a group each figure turns to its target (`blick_zu`); back views have no face, there is no top view
- Pose in a scene (decided 23.12.2026, FIGUR.md „Haltung in einer Szene“): on a figure of `project/kamera/` `"ausdruck"` or `"geste"` (whole body with sign, not both) and `"mimik"` (face only) set the pose from frame 0; a `spur` entry with one of them changes it in 15 frames on the house curve (a movement like any other, `{"geste": "stehen"}` returns to the base pose); `"sitzt": "<chair id>"` seats the figure on a `stuhl` or `stuhl-hinten` of the scene (place and direction come from the chair, on the back-view chair the figure lies between seat and backrest), `{"bewegung": "hinsetzen", "auf": "<chair id>"}` sits down on it; unknown fields on a figure or in its spur and an overlay without `id` are errors; probe `project/kamera/haltung.json`
- Pointing at a thing: the figure stands right of it, turned 315°, arm forward (gesture `zeigen-ding`); the thing changes state on the house curve in 500 ms (`project/dinge/zustaende.json`)
- Walking sideways (90°, 270°) and diagonally (45°, 135°, 225°, 315°) only, never towards or away from the viewer; in a scene each movement starts in the direction and at the place where the previous one ended (FIGUR.md, `scripts/build-kamera.py`)
- Looks for all figures (decided 23.12.2026, FIGUR.md „Aussehen“): hair, beards, glasses, headwear, clothes, build and body features; in a scene of `project/kamera/` `"aussehen": ["afro", "runde-brille", "rollkragen"]` on the figure, at most one part per group, 123 names in `project/assets/figur/aussehen/aussehen.json`; every part is described once in space (`scripts/aussehen/`) and follows eight directions, poses and movements; white, ink and ink patterns only, no nose, no ears; no large ink area (decided 23.12.2026): large hairstyles and the full beard are white with one outline (`HELL` in `scripts/aussehen/__init__.py`), trousers are white or fine raster, shoes light with an ink sole; the leg prosthesis has its own outline (decided 23.12.2026: a thin rod below the knee on a foot, part of the one contour, `PROTHESE` and `bein_radien` in `scripts/kontur.py`); no part stands for a role; the neutral figure without the field stays valid; sheets from `scripts/build-aussehen.py` (probe `project/kamera/aussehen.json`)
- Templates are generated: change `scripts/kontur.py` (shape), `scripts/build-figur.py` or `scripts/build-ausdruck.py`, not the SVG files

**Fabelwesen** ([`WESEN.md`](./WESEN.md))
- 24 animals and invented creatures, each embodying one exaggerated human trait (Yeti im Raum, Gorilla, Geistesblitz-Vogel, Aktenschnecke …); there is no house mascot, the Echse appears like every other creature (decided 18.12.2026)
- Only with a purpose: a creature appears when it embodies a situation, feeling or trait the scene is about, sparingly, never as decoration (decided 17.12.2026)
- A creature counts toward the three figures per picture; at most one creature per picture (decided 17.12.2026)
- One to two creatures per film, none if no moment carries one (decided 17.12.2026)
- Own rules: front view, two big eyes with pupil and highlights, mouth, exaggerated proportions; stroke 2.5/1.8, white, ink, one green spot, round creatures and square things stay CI
- Movement as VIDEO.md §6 without the figure exception: creatures and animals rise from the ground (clipped at their feet) where enough free stage surface lies around them, never from the side; where it fits, those that fly or hang (`OBEN` in `scripts/build-wesen.py`, `scripts/build-tiere.py`) come from above (`"von": "oben"`); the Yeti appears hard (decided 18.12.2026); `scripts/build-kamera.py` checks one grid step (`BODEN_RAND`) of free plate around the opening at their feet (to the plate edge, things and feet) and a free path from above; a face change is a movement (`project/assets/wesen/wesen-gesichter.svg`), the green grows afterwards (WESEN.md, „Bewegung“, decided 17.12.2026)
- In a scene of `project/kamera/` a creature stands under `wesen` with a track of `auftritt`, `gesicht`, `gruen`, `abgang` (before `gesicht` it looks calmly ahead, then pupils and lids glide, the mouth switches midway, the sign comes last; not for Strauß and Glühwürmchen); `scripts/build-kamera.py` draws it at the figure's size with the strokes of the scene and checks one creature per picture, three figures with it, one movement at a time, 33 still frames before it leaves (probe `project/kamera/wesen.json`)
- Templates are generated: change `scripts/build-wesen.py`, not `project/assets/wesen/`
- Fassungen (decided 18.12.2026, WESEN.md and TIERE.md „Fassungen“): 46 chosen drawings of 22 creatures and 9 animals in the styles Bestand, verfeinert, Umriss allein and flächig schwarz (the decided exception to the black-area rule), without green and without signs; Echse, Glühwürmchen and Ente have none. Templates `project/assets/wesen/fassungen/`, `project/assets/tiere/fassungen/`, register `fassungen.json`; change `scripts/wesen/` and run `scripts/build-fassungen.py`
- Ansichten (decided 18.12.2026, WESEN.md „Ansichten“): every Fassung stands on a spatial Gerüst (`scripts/wesen/relief.py`, `modelle.py`, `geruest.py`) in five views 0°, ±45°, ±90° (−θ mirrored, one-sided parts switch sides, no back view, Strauß without front view); sheets from `scripts/build-ansichten.py`
- Fassung in a scene (decided 18.12.2026, WESEN.md „Fassung in einer Szene“): with `"fassung"` (and optional `"ansicht"`, never `"blick"`) a creature or animal stands on its Gerüst (`scripts/wesen/gestalt.py`); its track is `auftritt`, `handlung`, `drehen` (`ansicht`), `gehen` (`nach`: [r, l]), `abgang`, in time order; it lives in the stand (loop, blink, breath; `scripts/wesen/leben.py`, boxes of art `leben` under `regung`), the action comes from `scripts/wesen/handlungen.py` (loop pauses), turning takes 15 frames, walking uses its gait (`scripts/wesen/gang.py`) only in its view direction (±90 sideways, ±45 diagonal), length gives the frames; no `gesicht`, no `gruen` (green is a `zeichen` with `an` and `gruen` or the thing); `build-kamera.py` keeps strokes in the measure of the scene and checks plate edge, things in the way and overlays on a creature that walks later (probe `project/kamera/fassung.json`); without `"fassung"` scenes draw the front template of `build-wesen.py`
- Animals (TIERE.md) stand in a scene under `tiere` with the same track (`auftritt`, `gruen`, `abgang`); they enter like creatures (from the ground, flying ones from above where it fits), face right or `"blick": "links"` (mirrored) and count toward the three figures, not toward the one creature (probe `project/kamera/tiere.json`)
- Regung im Stand (decided 18.12.2026): creatures and animals that stand always move a little, in short rhythmic bursts of what they are known for (gorilla drums with both fists, bird flutters, dog wags; table `REGUNG` in `scripts/build-wesen.py` and `scripts/build-tiere.py`, sheets `wesen-regung.svg`, `tiere-regung.svg`), creatures blink in between; it is not a movement in the sense of VIDEO.md §6 and may run beside another movement and in the 33 still frames; `scripts/build-kamera.py` places it only in the stand (6 frames from the creature's own steps) and lists its boxes under `regung` in the bilder.json; `scripts/pruefe-video.py --regung` masks them
- Leben im Hintergrund (decided 21.12.2026, DINGE.md, ORTE.md „Wind“): only on request per scene (`leben` in a scene of `project/kamera/`, at most 2, wind counts as one), never automatically; devices live quietly in beats (`LAEUFE` in `scripts/build-dinge.py`: `zeile`, `cursor` on the screen, `sekunde` on the wall clock, `lampen` on the server, `trommel` on the new washing machine), outdoors wind comes in light gusts that sweep left to right (60 frames across, 24/12/36 frames per spot, uneven strength and spacing, fixed per scene; crowns and backdrop trees up to 2.5°, grass, the new flag); not at night, in fog or indoors; a beat or gust only where nothing else moves and outside the key statement (`kern`: sentence numbers or [ab, bis]), 6 frames apart; a living thing has no `spur`; boxes go under `regung` in the bilder.json for `pruefe-video.py --regung`; the porthole is round like a tyre; probes `leben.json`, `leben-keller.json`, `wind.json`, sheet `dinge-leben.svg`

**Tiere** ([`TIERE.md`](./TIERE.md))
- Animals are round like the figure; a pose is its own entry (`kiebitz`, `kiebitz-bruetend`); change `scripts/build-tiere.py`
- Dog, hedgehog, fish (decided 23.12.2026, TIERE.md): the dog's body and legs are one shape with thigh or shoulder, joint and paw like the cat (`hund_leib` in `scripts/wesen/modelle_probe.py`, `relief.VerbundZ`), no straight tubes; from the front the hedgehog is wide with round bumps and a face, the fish carries mouth and pectoral fins (`nur_vorn` in `scripts/wesen/modelle.py`, up to 30°)
- Probe with lapwings: `project/kamera/kiebitz.json` (one broods in the nest, `ort` with height z)

**Orte** ([`ORTE.md`](./ORTE.md), decided 21.12.2026)
- A place is a recurring stage (floor, walls or backdrop, fixed things), loaded in a scene of `project/kamera/` with `"ort": "buero"` and optional `"stimmung"` (`tag`, `abend`, `regen`, `nacht`, `schnee`, `nebel`; rooms also `dunkel`); register `project/orte/orte.json`, drawn by `scripts/build-orte.py`, templates `project/assets/orte/`
- Places: `buero`, `sitzungsraum`, `beratung`, `kursraum`, `teekueche`, `keller`, `vereinsraum`, `amt` (rooms), `bach`, `tal`, `strasse`, `vorplatz`, `rathausplatz`, `quartier` (outdoors; backdrops `huegel`, `berge`, `umland`, `stadt`; `quartier` is an overview with miniature houses, the last five decided 23.12.2026); a building at figure scale carries `hinten` in `orte.json`: it lies behind everything and is not floor; a scene gives the place's things only `zustand` and `spur` under their id, `ohne` drops them; `buehne` is set by the place
- Rooms: two back walls (100 high, left paper like the floor, right dot raster), recessed windows, doors with frame; outdoors: a backdrop on the back planes, channel, footbridge, path, street, fields; rain only in the sky above the backdrop and puddles on the ground (static), the evening sun is white without rays; night: ink glass with white star dots, sky in the light dot raster with a white moon, both backdrop rows in the dot raster, lit white town windows; snow: flakes (hairline crosses) under the rain clouds, white cap on the far row, no grass; fog: light-raster glass, far row only in the light raster without outline, near row dashed, no trees; dark (rooms only, light off): floor, both walls and door leaf in the dot raster without floor pattern, windows stay bright and cast a paper light patch on the floor (decided 21.12.2026)
- Places carry no green and only paper, white, ink and raster; the floor (also of the empty stage) and the left wall of a room are paper, things and figures stay white, no cast shadows (decided 21.12.2026); what lies flat on the floor (water, path, street, fields, puddles, footbridge deck) is paper too; only the carpet carries the light dot raster (every second dot, 12 px spacing, grows in a Fahrt like the dot raster); `build-kamera.py` keeps figures, things and creatures on the floor (not in a wall or the water; things below the deck only in the channel)
- Light on and off (ORTE.md, decided 21.12.2026): in a room a scene switches the light hard with `"licht": [{"licht": "aus", "ab"|"wort", "klang"?}, {"licht": "an", …}]` (off is `dunkel`, on is the scene's mood, 0 frames, a movement: not during a Fahrt or beside another; with `klang` at the end of the sentence, the sound in the pause); `pruefe-video` reads it as a cut, under 33 still frames before is a hint; `"schalter": true` shows the room's light switch beside the door (`schalter` in `orte.json`, white plate, ink rocker up = on), the figure stands right of it and points (`zeigen`); probe `project/kamera/licht.json`

**Text in Video** (VIDEO.md §5–6)
- Only keywords and numbers in the picture; whole sentences of the speaker only in the subtitle
- Subtitles never in the picture (decided 18.12.2026): every film is rendered without burned-in subtitles; they lie beside it as a file (SRT, WebVTT per language for the web), the free zone (lower fifth, 216 px) stays empty for the player
- Text and graphics appear on the house curve in 500 ms, one after another, never via opacity: a line rises out of its line box (clipped), sheets open from top, markers and bars grow, lines are drawn
- Numbers stand with their real value and never count up; subtitles switch hard
- Cards and keywords over a drawn scene are overlays (`einblendungen` in a scene of `project/kamera/`: label, card, line, step, rule); `scripts/build-kamera.py` times them like any movement, a marker grows 9 frames after the overlay; a scene without stage carries overlays only (decided 17.12.2026); `build-kamera.py` measures every overlay as the film draws it (`project/fonts/zeichenbreiten.json`: Space Mono, Zilla Slab, Inter): it lies fully in the free area, none covers another, none hides a figure or a thing while it stands (also after a camera move or when a figure walks under it), card titles and lines wrap like the film (a card is at most 760 px wide)
- A label may stand at a figure (decided 23.12.2026, VIDEO.md §6): `"an": "<figure id>"` on a `bezeichnung` puts a name or role above its head; the figure is already there and keeps its place until the scene ends (walking, sitting down or standing up afterwards is an error), a sign never stands at a figure; probe `project/kamera/haltung.json`
- Signs from `project/assets` (`icon-*`) and `project/assets/icons` (`nz-*`) are overlays too (`zeichen`, 64/96/128 px, strokes 4 px at every size, may stand `an` a thing, creature or animal): all ink, the signature turns green only with `gruen` and grows like a marker; signs with text or colours outside VIDEO.md §3 are refused
- Tables and bar charts are overlays too (`tabelle`, `balken`): table lines as in the design system (Space Mono head, 3 px rule under it, 2 px hairlines, no vertical lines, single-line keywords, ✓ in ink, open field dashed), horizontal bars on a sheet with the value to the right; parts appear with their own cue word (`schritte`: head, column, row, cell, bar), values stand hard and never count up; `build-kamera.py` computes column widths and bar lengths from `project/fonts/zeichenbreiten.json` (decided 17.12.2026)
- Stacked bars and line charts are overlays too (`stapelbalken`, `liniendiagramm`): stacked-bar labels hang below the bar on leader lines like a staircase, sections grow left to right, a `wechsel` step glides the values in 15 frames with a fixed scale (0 removes a section for good); line charts have axes left and bottom, at most three 3 px lines labelled at their end, are drawn step by step (`bis`), and only the value that counts stands above its point with the marker; nothing pulses or counts up (decided 17.12.2026)

**Transitions and Timing** (VIDEO.md §6)
- Transitions with a purpose (decided 18.12.2026): instead of the hard cut to another stage, at most 3 per film and 1 per part, each only for its purpose: zoom through the thing (into a thing), overview (two places in relation), square iris (thought ends on its result, the green), round iris (same, on a figure or creature), curtain (time jump), wipe (comparison), push (station to station); black only as transition surface while it runs, no opacity, no blur, nobody speaks during it (VIDEO.md §6, VIDEO.json `ablauf.uebergaenge`)
- During a Fahrt the dot raster grows with its surface (6–12 px) instead of sliding over it; it densifies when the camera stops
- Next motif on the same stage: the camera travels there (Fahrt, 1000 ms on the house curve, the only exception to 400–600 ms); to another stage: hard cut. A new part opens with the chapter card (step number and subheading). During a Fahrt the green stays with the old motif until the camera stops
- A movement starts 4 frames before its cue word and waits until the previous one stands; word times come from the voice-over. Scenes in `project/kamera/` may give `wort` instead of a frame, `scripts/build-kamera.py` computes and checks the timing
- Sounds only in speech pauses: a thing whose change carries a sound changes at the end of the sentence, the sound sets in in the pause, the next sentence waits until it has decayed by 30 dB
- Between two scenes 1.7 s of silence: a scene stands still for 33 frames (1.1 s) after its last word, sound or event, the next voice starts at frame 18 at the earliest (decided 17.12.2026)
- A new part opens with the chapter card: step number and subheading left on the type edge in one line; number opens, 9 still frames as on the frame cards, subheading rises, then 33 still frames: 72 frames (2.4 s), no subtitle, no progress bar, hard cuts (decided 17.12.2026)
- Every film has the same frame: title, guiding question, parts, summary, outro; each series fixes the order of its parts. Frame cards bring one line per movement with 9 still frames between movements, the marker last, then 33 still frames; no subtitle, no progress bar. Title and outro are silent with signature and outro sound; the outro shows the wordmark `project/assets/nozilla-logo.svg` and „Gute digitale Dienste.“ (decided 17.12.2026)
- Leitfrage and summary may be spoken: a scene without stage with `karte` (`scripts/build-kamera.py`); each line rises with its cue word, 9 still frames between movements, the marker 9 frames after its line, the summary sheet opens with the cut, subtitles as in every scene; the voice text starts with the question or the first point, a card without a line for more than 1 s while speaking is a hint (decided 17.12.2026)

**Catalogue** ([`KATALOG.md`](./KATALOG.md), decided 23.12.2026)
- KATALOG.md opens with „Szene schreiben“: the checked probe `haltung.json` as a worked example and the fields in ten lines (time, figure, sitting, camera, overlay, green)
- One short file lists every name a scene of `project/kamera/` can call, grouped by field (`ort`, `stimmung`, `ding` with states and `leben`, `aussehen`, expressions, gestures, `tiere`, `wesen`, overlay kinds, signs, camera steps, transitions); a film chat reads KATALOG.md and VIDEO.md, the long rule files only when a part raises a question
- A scene draws nothing new: a missing part is reported as a gap to the CI; a new motif enters the library when two series or one approved scene plan name it
- Generated by `scripts/build-katalog.py` from the tables of the build scripts (`--check` in CI; a name must not stand as thing, animal and creature at once); change the build scripts, not KATALOG.md
- Motifs (decided 23.12.2026): template scenes for recurring situations in `project/motive/` (place, cast, one camera setting; e.g. `beratung-zu-zweit`, `kurs`, `sitzung`), copied into a series and adapted; they carry no green, no overlays, no creatures and are checked like any scene by `scripts/build-motive.py` (sheet `project/assets/motive/motive-uebersicht.svg`)
- `pruefe-serie.py` gives one `katalog` hint per series: scenes that play an empty stage with things or figures instead of loading a place

**Checks** (VIDEO.md §9)
- `scripts/pruefe-serie.py <series folder>` reads code, text and stills; `scripts/pruefe-video.py <video.mp4>` measures the rendered film
- Errors in a finished video: format, loudness, foreign colours, grey or gradient areas, fades, more than one green spot, a sound reaching into a word (needs `--woerter` and `--klaenge`), subtitles in the picture; everything else is a hint

**Names** ([`NAMEN.md`](./NAMEN.md), decided 18.12.2026)
- Places, organisations and people are invented and come from the pool `project/namen/namen.json`; real is only the thing a film explains (with source). If that thing itself shows real places (e.g. a council portal), the series lists them with an E-number in `namen-ausnahmen.txt`
- First names 45 % female, 45 % male, 10 % open; about 70 % long common in Germany, 30 % international; every name belongs to one series (`belegt`); series may use roles instead of names
- New places: add to the pool and run `scripts/build-namen.py --geonames …` (checks against GeoNames DE/AT/CH/LU and OSM); `pruefe-serie.py` gives `namen` hints
- Screen recordings of real portals show no real person names (crop or cover with a paper/white area, never blur); names are voiced in their real spelling (no respelling, listening test 18.12.2026), a new international name needs a listening test

**Voice & Tone**
- Speaker text rules live in [`SPRACHE.md`](./SPRACHE.md), word lists in `sprache.json` (decided 18.12.2026): a small case story carries the clip (problem, turn, solution, the summary closes the arc), the voice frames it and says „Sie“ only there; sentences mostly 8–15 words (hint from 20); two to four dry jokes from the matter per clip, at most one per part, never about people, audience, administration or politics, each must pass the strike test; every fact checked against its source by a separate session (`*faktenpruefung*.md`), a cold reader summarises before voicing; then one scene is voiced as a probe
- Direct, honest, German language
- Short verbs over long noun chains
- No buzzwords: never "seamless", "disruptive", "synergy"
- Always: "Gute digitale Dienste." (with period)
- Voice-over natural, calm, never rushed or choppy; rather slightly slower (ElevenLabs speed 0.90, chosen after a listening test on 18.12.2026, stability about 50, style 0), pacing comes from the text first, audio is never time-stretched (VIDEO.md §8, decided 17.12.2026)

**Green Marker Element**
- Use `<mark class="g">keyword</mark>` for 1–3 key terms per paragraph
- Semantic only, never decorative
- Never: full sentences, consecutive markers, non-text surfaces

**The 10 Rules**
- ✓ Do: Paper background, ink lines, signal-green for action only
- ✓ Do: Sharp corners, hard shadows, proper type hierarchy
- ✗ Never: Rounded corners (except the house figure), gradients, filters, emoji, stock photos, buzzwords

---

For the complete guidelines with examples, color swatches, typography specimens, icon dialects, and voice examples, see **[index.html](./index.html)**.

Questions? contact@nozilla.de
