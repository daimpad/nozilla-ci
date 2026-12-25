#!/usr/bin/env python3
"""Baut das CI-Portal unter /ci aus den echten Repo-Artefakten.

Icons, Bilder und Downloads werden aus dem Dateisystem bzw. aus icons.py
gelesen — die Galerie kann damit nicht veralten. Aufruf:

    python3 scripts/build-ci-site.py
"""
import html
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "templates", "google-slides", "build"))
import icons as ICONS  # noqa: E402

OUT = os.path.join(ROOT, "ci")
ASSETS = os.path.join(ROOT, "project", "assets")
MAIL = "contact@nozilla.de"
BASE = "https://daimpad.github.io/nozilla-ci"   # Basis für absolute Social-URLs

NAV = [
    ("Marke", [
        ("index.html", "Übersicht", ""),
        ("grundlagen.html", "Grundlagen", ""),
        ("logo.html", "Logo", "3"),
        ("sprache.html", "Sprache", ""),
    ]),
    ("Gestaltung", [
        ("farbe.html", "Farbe", "10"),
        ("typografie.html", "Typografie", "3"),
        ("icons.html", "Icons", str(len(ICONS.ALL))),
        ("katalog.html", "Icon-Katalog", "462"),
        ("bilder.html", "Bilder", ""),
        ("menschen.html", "Menschen", "6"),
    ]),
    ("Bausteine", [
        ("bibliothek.html", "Bibliothek", ""),
        ("spezialeffekte.html", "Spezialeffekte", ""),
        ("design-system.html", "Design System", ""),
        ("web-elemente.html", "Web-Elemente", "22"),
    ]),
    ("Anwendung", [
        ("print.html", "Print", "2"),
        ("vorlagen.html", "Vorlagen", ""),
        ("downloads.html", "Downloads", ""),
    ]),
    ("Referenz", [
        ("dokument.html", "CI-Dokument", ""),
    ]),
]

COLORS = [
    ("Signal-Grün", "--nz-green", "#00FF9C", "Buttons, CTAs, Marker — nur für Aktion", "signal"),
    ("Signal Hover", "--nz-green-strong", "#00E88D", "Hover- und Active-Zustände", "signal"),
    ("Signal Tint", "--nz-green-soft", "#B7FFE0", "Flächige Tönung, sehr sparsam", "signal"),
    ("Signal Tief", "--nz-green-deep", "#00C075", "Schatten in Zeichen, nie Fläche", "signal"),
    ("Papier-Gelb", "--nz-paper", "#FFFEE5", "Globaler Hintergrund (Print, CI-Dokument)", "papier"),
    ("Papier Alt", "--nz-paper-alt", "#FFFEE5", "Alias, seit dem 7. August derselbe Ton", "papier"),
    ("Papier Deep", "--nz-paper-deep", "#FFFEE5", "Alias, seit dem 7. August derselbe Ton", "papier"),
    ("Tinte-Schwarz", "--nz-ink", "#000000", "Schrift, Linien, Rahmen, harte Schatten", "kontur"),
    ("Ink 900", "--nz-c-ink-900", "#0C0C0A", "Warmes Near-Black — Canvas im Dark Theme", "kontur"),
    ("Ink 800", "--nz-c-ink-800", "#17160F", "Flächen im Dark Theme", "kontur"),
    ("Warnung", "--nz-c-warn", "#FF5F1F", "Nur für Fehler- und Verbotsmarkierung", "status"),
]

TYPE_SCALE = [
    ("Display", "Zilla Slab", "700", "56 – 128 px", "0.92", "Headlines, Kampagnen-Sätze"),
    ("H1", "Zilla Slab", "700", "56 px", "1.02", "Seitentitel"),
    ("H2", "Zilla Slab", "700", "40 px", "1.02", "Abschnitte"),
    ("H3", "Zilla Slab", "700", "28 px", "1.05", "Unterabschnitte"),
    ("Lead", "Zilla Slab", "500", "22 px", "1.25", "Einleitungen"),
    ("Body", "Inter", "400", "17 px", "1.55", "Fließtext"),
    ("Small", "Inter", "400", "14 px", "1.55", "Hinweise, Bildunterschriften"),
    ("Label", "Space Mono", "700", "11 – 12 px", "1.0", "ALL-CAPS, tracking 0.12em"),
]


def esc(s):
    return html.escape(str(s), quote=True)


def layout(slug, title, kicker, lede, body, index_js, head="", scripts="", hero=""):
    nav = []
    for group, items in NAV:
        nav.append(f'<div class="nav__group">{group}</div>')
        for href, label, count in items:
            cur = ' aria-current="page"' if href == slug else ""
            c = f'<span class="nav__count">{count}</span>' if count else ""
            nav.append(f'<a class="nav__link" href="{href}"{cur}>{label}{c}</a>')
    navhtml = "\n        ".join(nav)
    # Die Startseite bringt einen eigenen Hero mit, alle anderen den Standardkopf.
    pagehead = hero or f"""<div class="page-head">
        <div class="nz-label">{esc(kicker)}</div>
        <h1>{title}</h1>
        <p>{lede}</p>
      </div>"""
    bodyclass = ' class="is-home"' if hero else ""
    return f"""<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>{esc(title)} — nozilla CI</title>
<meta name="description" content="{esc(lede)}"/>
<meta name="color-scheme" content="light dark"/>
<link rel="icon" href="../project/assets/favicon.svg" type="image/svg+xml"/>
<link rel="alternate icon" href="../project/assets/favicon-32.png" type="image/png"/>
<meta property="og:title" content="{esc(title)} — nozilla CI"/>
<meta property="og:description" content="{esc(lede)}"/>
<meta property="og:type" content="website"/>
<meta property="og:url" content="{BASE}/ci/{slug}"/>
<meta property="og:image" content="{BASE}/project/assets/og-image.png"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:image" content="{BASE}/project/assets/og-image.png"/>
<link rel="stylesheet" href="../project/fonts.css"/>
<link rel="stylesheet" href="../design-system.css"/>
<link rel="stylesheet" href="ci-site.css"/>
{head}
<script>(function(){{try{{var t=localStorage.getItem('nz-theme');if(t)document.documentElement.setAttribute('data-theme',t);}}catch(e){{}}}})();</script>
</head>
<body{bodyclass}>
<div class="shell">
  <aside class="side">
    <a class="side__brand" href="index.html">nozilla<span>.</span></a>
    <div class="side__tag">Corporate Identity</div>
    <button class="nz-btn nz-btn--sm nz-btn--secondary side__toggle" id="navToggle" aria-expanded="false">Navigation</button>
    <nav class="side__nav" id="sideNav" aria-label="CI-Bereiche">
        {navhtml}
    </nav>
  </aside>

  <div class="main">
    <header class="topbar">
      <div class="search">
        <input id="q" type="search" placeholder="Alles durchsuchen — Icons, Farben, Regeln …"
               autocomplete="off" aria-label="CI durchsuchen" aria-controls="results"/>
        <div class="results" id="results" hidden role="listbox"></div>
      </div>
      <label class="nz-switch" title="Theme umschalten">
        <input type="checkbox" id="themeSwitch" role="switch" aria-label="Dark Theme"/>
        <span class="nz-switch__track"><span class="nz-switch__thumb"></span></span>
      </label>
    </header>

    <div class="wrap">
      {pagehead}
      {body}
      <footer class="foot">
        <span class="nz-label">nozilla CI · v1.1</span>
        <span class="nz-label">// Gute digitale Dienste.</span>
        <a class="nz-label" href="mailto:{MAIL}">{MAIL}</a>
      </footer>
    </div>
  </div>
</div>
<script>window.NZ_INDEX = {index_js};</script>
<script src="ci-site.js"></script>
{scripts}
</body>
</html>
"""


# ── Suchindex ─────────────────────────────────────────────────────────────
def build_index():
    idx = []
    for _, items in NAV:
        for href, label, _ in items:
            idx.append({"t": label, "c": "Seite", "u": href, "k": label.lower()})
    for slug, label, _ in ICONS.ALL:
        dial = {"heavy": "Heavy-Stroke", "pixel": "Pixel-Art",
                "concept": "Konzept"}[ICONS.DIALECT[slug]]
        idx.append({"t": label, "c": "Icon", "u": f"icons.html#icon-{slug}",
                    "k": f"{label} {slug} icon {dial}".lower()})
    for name, token, hexv, note, group in COLORS:
        idx.append({"t": f"{name} · {hexv}", "c": "Farbe", "u": f"farbe.html#{token.strip('-')}",
                    "k": f"{name} {token} {hexv} {note} {group}".lower()})
    for name, fam, *_ in TYPE_SCALE:
        idx.append({"t": f"{name} · {fam}", "c": "Typo", "u": "typografie.html",
                    "k": f"{name} {fam} schrift typografie".lower()})
    for t, u, k in [
        ("Wortmarke — Standard", "logo.html", "logo wortmarke svg punkt grün"),
        ("Wortmarke — einfarbig", "logo.html", "logo mono einfarbig grün untergrund"),
        ("Wortmarke — invers", "logo.html", "logo invers dunkel papier"),
        ("Briefpapier", "print.html#briefpapier", "briefpapier letterhead a4 print"),
        ("Visitenkarte", "print.html#visitenkarte", "visitenkarte business card 85x55"),
        ("Präsentations-Master", "vorlagen.html#slides", "slides deck master präsentation"),
        ("Icon-Bibliothek (Slides)", "vorlagen.html#slides", "slides icons bibliothek"),
        ("Pitch-Deck", "vorlagen.html#slides", "slides pitch deck"),
        ("Google Docs Vorlagen", "vorlagen.html#docs", "docs vorlagen brief angebot rechnung vertrag"),
        ("Favicon", "bilder.html", "favicon icon browser tab"),
        ("Social Preview", "bilder.html", "og image social preview twitter"),
        ("Die 10 Regeln", "grundlagen.html#regeln", "regeln kanon do dont"),
        ("Green Marker", "grundlagen.html#marker", "marker grün hervorhebung mark"),
        ("Schreibweise nozilla", "grundlagen.html#schreibweise", "nozilla klein punkt schreibweise"),
        ("Buzzword-Verbot", "sprache.html", "buzzword seamless disruptive synergy verboten"),
        ("Web-Elemente", "web-elemente.html", "akkordeon modal toast dropdown komponenten"),
        ("Design Tokens", "farbe.html#tokens", "token css variablen nz"),
        # bibliothek.html entsteht beim Deploy (scripts/build-bibliothek.py), sie liegt nicht im Repo.
        ("Szenen, Motive und Orte", "bibliothek.html#szenen", "bibliothek szene motiv ort bühne stimmung film"),
        ("Dinge der Bibliothek", "bibliothek.html#dinge", "bibliothek ding gegenstand objekt zustand"),
        ("Fabelwesen und Tiere", "bibliothek.html#wesen", "bibliothek wesen tier fabelwesen gorilla yeti"),
        ("Bewegungen der Hausfigur", "bibliothek.html#bewegungen", "bibliothek bewegung gehen setzen animation"),
        # spezialeffekte.html entsteht ebenso beim Deploy (scripts/build-effekte.py --seite).
        ("Metaphern und Spezialeffekte", "spezialeffekte.html", "metapher motiv spezialeffekt effekt glühen erdbeben schwarzes loch schere mauszeiger"),
        ("Blenden und Übergänge", "bibliothek.html#uebergaenge", "bibliothek blende übergang zoom vorhang wischen schieben"),
        ("Hausfigur", "menschen.html", "hausfigur mensch figur person rund illustration szene"),
        ("Mimik der Hausfigur", "menschen.html#mimik", "mimik gesicht lächeln froh staunen neugierig augen"),
        ("Ausdruck und Gestik", "menschen.html#ausdruck", "ausdruck gestik gefühl emotion zeigen gehen sitzen geste zeichen avatar porträt"),
        ("Richtungen der Hausfigur", "menschen.html#richtung", "richtung blick profil rücken seite drehen ansehen figur"),
        ("Gruppen der Hausfigur", "menschen.html#gruppen", "gruppe gespräch tisch kreis vortrag gegenüber nebeneinander"),
        ("Konstruktion der Hausfigur", "menschen.html#konstruktion", "konstruktion maße körper kopf arm bein figur"),
        ("Bühne einer Szene", "menschen.html#buehne", "bühne isometrie szene platte quader bewegung regel 30"),
        ("Menschen rund, Dinge eckig", "menschen.html", "regel 31 rund eckig ausnahme radius figur"),
    ]:
        idx.append({"t": t, "c": "Artefakt", "u": u, "k": k})
    for label, anchor in [
        ("Akkordeon", "accordion"), ("Modal", "modal"), ("Toast", "toast"),
        ("Dropdown", "dropdown"), ("Popover", "dropdown"), ("Breadcrumbs", "breadcrumbs"),
        ("Pagination", "pagination"), ("Chips", "chips"), ("Kbd", "chips"),
        ("KPI / Stats", "stats"), ("Stepper", "stepper"), ("Timeline", "timeline"),
        ("Banner", "banner"), ("Segmented Control", "segmented"), ("Button-Group", "segmented"),
        ("Range-Slider", "range"), ("Spinner", "loading"), ("Skeleton", "loading"),
        ("Video-Player", "video"), ("Untertitel", "video"), ("Empty-State", "misc"), ("Description-List", "misc"), ("Count-Badge", "misc"),
    ]:
        idx.append({"t": label, "c": "Element", "u": f"web-elemente.html#{anchor}",
                    "k": f"{label} {anchor} element komponente baustein".lower()})
    for label, anchor in [("Buttons", "components"), ("Cards", "components"),
                          ("Formulare", "components"), ("Alerts", "components"),
                          ("Elevation", "components"), ("Tabelle", "components")]:
        idx.append({"t": label, "c": "Element", "u": f"design-system.html#{anchor}",
                    "k": f"{label} design system komponente".lower()})
    # Kategorien des Icon-Katalogs direkt aus der erzeugten Seite
    try:
        with open(os.path.join(ROOT, "icons.html")) as fh:
            cat_src = fh.read()
        for c, lbl in re.findall(r'<section class="grp" data-cat="([^"]+)">\s*<h2>(.*?)<span',
                                 cat_src, re.S):
            idx.append({"t": lbl.strip(), "c": "Kategorie", "u": f"katalog.html#cat-{c}",
                        "k": f"{lbl} {c} katalog icon".lower()})
    except OSError:
        pass
    import json
    return json.dumps(idx, ensure_ascii=False, separators=(",", ":"))


IDX = build_index()


def write(slug, title, kicker, lede, body, head="", scripts="", hero=""):
    path = os.path.join(OUT, slug)
    with open(path, "w") as f:
        f.write(layout(slug, title, kicker, lede, body, IDX, head, scripts, hero))
    return path


# ── Bestehende Seiten einbetten, statt sie zu kopieren ────────────────────
def _read(rel_path):
    with open(os.path.join(ROOT, rel_path)) as f:
        return f.read()


def extract_body(rel_path):
    """Inhalt des .nz-container einer bestehenden Seite — eine Quelle, keine Kopie."""
    src = _read(rel_path)
    head_part = src.split('<footer class="foot">')[0]
    marker = '<div class="nz-container">'
    inner = head_part[head_part.index(marker) + len(marker):].rstrip()
    if inner.endswith("</div>"):
        inner = inner[:-6]
    # Der Hero der Quellseite entfällt — die Portalseite hat einen eigenen Kopf.
    inner = re.sub(r'<section class="hero">.*?</section>', "", inner, flags=re.S)
    return inner.strip()


def extract_style(rel_path):
    """Seitenspezifische Regeln übernehmen, Portal-Chrome dabei aussparen."""
    src = _read(rel_path)
    m = re.search(r"<style>(.*?)</style>", src, re.S)
    if not m:
        return ""
    drop = ("body ", "body{", ".topbar", ".brand", ".hero", "footer.foot", ".theme-toggle", ".wrap")
    keep = [ln.strip() for ln in m.group(1).splitlines()
            if ln.strip() and not ln.strip().startswith("/*")
            and not any(ln.strip().startswith(d) for d in drop)]
    return "<style>\n  " + "\n  ".join(keep) + "\n</style>" if keep else ""


def jump_nav(inner):
    """Sprungmarken aus den Abschnitten der eingebetteten Seite."""
    items = re.findall(r'<section class="section" id="([^"]+)".*?<h2[^>]*>(.*?)</h2>', inner, re.S)
    if not items:
        return ""
    chips = "".join(f'<a class="nz-badge" href="#{i}">{re.sub("<[^>]+>", "", t).strip().rstrip(".")}</a>'
                    for i, t in items)
    return f'<nav class="jump" aria-label="Abschnitte">{chips}</nav>' 


# ── Seiten ────────────────────────────────────────────────────────────────
def p_index():
    tiles = [
        ("grundlagen.html", "Grundlagen", "Haltung, Prinzipien, Schreibweise und die 10 Regeln."),
        ("logo.html", "Logo", "Wortmarke, drei Varianten, Freiraum, Mindestgrößen, Verbote."),
        ("farbe.html", "Farbe", f"{len(COLORS)} Werte in drei Rollen — plus alle Design Tokens."),
        ("typografie.html", "Typografie", "Zilla Slab, Inter, Space Mono — Skala und Einsatz."),
        ("icons.html", "Icons", f"{len(ICONS.ALL)} Kern-Icons in drei Dialekten, kopier- und ladbar."),
        ("katalog.html", "Icon-Katalog", "462 Motive in 68 Kategorien — durchsuchbar."),
        ("bilder.html", "Bilder", "Favicon, Social Preview und alle Marken-Grafiken."),
        ("design-system.html", "Design System", "Foundations und Kern-Komponenten, Light und Dark."),
        ("web-elemente.html", "Web-Elemente", "22 Bausteine — Akkordeon, Modal, Toast und mehr."),
        ("sprache.html", "Sprache", "Tonalität, Wortwahl, richtig gegen falsch."),
        ("print.html", "Print", "Briefpapier und Visitenkarte — Vorschau und PDF."),
        ("vorlagen.html", "Vorlagen", "Präsentationen und 14 Dokument-Vorlagen."),
        ("downloads.html", "Downloads", "Alle Dateien gebündelt — Web, Print, Fonts."),
        ("dokument.html", "CI-Dokument", "Die vollständige Fassung am Stück."),
    ]
    cards = "\n".join(
        f'<a class="card-link" href="{h}"><div class="nz-label">{i + 1:02d}</div>'
        f'<h3>{t}</h3><p>{d}</p></a>' for i, (h, t, d) in enumerate(tiles))
    # Mosaik: acht Motive auf der Bühne, der Rest wartet im <template> auf seinen Auftritt.
    stage = ["rocket", "pixel-dino", "ai-neuron", "team-handover",
             "web-layout", "pixel-ghost", "data-stream", "ws-sticky"]
    pool = ["proto-loop", "pixel-cat", "lightbulb", "ai-prompt", "ws-vote", "pixel-robot",
            "sec-key", "data-cluster", "pixel-mushroom", "web-speed", "maze", "pixel-crown",
            "spark", "terminal", "ops-pulse", "pixel-alien"]
    tile = lambda slug: f'<span class="mosaic__tile" aria-hidden="true">{ICONS.to_svg(slug)}</span>'
    mosaic = "".join(tile(s) for s in stage)
    reserve = "".join(tile(s) for s in pool)
    quick = [("logo.html", "Logo-Dateien"), ("farbe.html", "Signal-Grün"), ("icons.html", "Icons"),
             ("print.html", "Briefpapier"), ("vorlagen.html", "Slides")]
    quicklinks = "".join(f'<a href="{h}">{t}</a>' for h, t in quick)
    n_icons = len(ICONS.ALL)
    hero = f"""<section class="hero" aria-labelledby="hero-title">
        <div class="hero__text">
          <div class="nz-label">nozilla · Markenportal · v1.1</div>
          <h1 id="hero-title">Die Marke,<br/><mark class="g">griffbereit</mark>.</h1>
          <p class="hero__lede">Logo, Farben, Icons und Vorlagen — alles, was nozilla ausmacht.
          Suchen, finden, verwenden.</p>
          <form class="hero-search" role="search" action="#">
            <label class="sr-only" for="hq">CI durchsuchen</label>
            <input id="hq" type="search" autocomplete="off" aria-controls="hresults"
                   placeholder="Logo, Signal-Grün, Briefpapier …"/>
            <kbd class="nz-kbd hero-search__key" aria-hidden="true">/</kbd>
            <button type="submit">Suchen</button>
            <div class="results" id="hresults" hidden role="listbox"></div>
          </form>
          <div class="hero-quick">
            <span class="nz-label">Oft gebraucht</span>
            {quicklinks}
          </div>
        </div>
        <div class="mosaic">
          {mosaic}
          <a class="mosaic__cta" href="icons.html"><b>{n_icons}</b><span>Icons ansehen&nbsp;→</span></a>
        </div>
        <template id="mosaic-pool">{reserve}</template>
      </section>"""
    facts = [(str(n_icons), "Kern-Icons", "icons.html"), ("462", "Katalog", "katalog.html"),
             (str(len(COLORS)), "Farbwerte", "farbe.html"), ("3", "Schriften", "typografie.html"),
             ("22", "Web-Elemente", "web-elemente.html"), ("14", "Vorlagen", "vorlagen.html")]
    factrow = "".join(f'<a href="{h}"><b>{v}</b><span>{l} →</span></a>' for v, l, h in facts)
    body = f"""
      <nav class="facts" aria-label="Kennzahlen">{factrow}</nav>
      <section class="sec" style="margin-top:0"><h2>Bereiche.</h2>
        <p class="lede">{len(tiles)} Bereiche — von der Haltung bis zur fertigen Datei.</p>
        <div class="cards">{cards}</div>
      </section>"""
    write("index.html", "Corporate Identity", "nozilla · Markenportal",
          "Jedes Artefakt der Marke — geordnet, durchsuchbar und direkt verwendbar.", body, hero=hero)


def p_grundlagen():
    principles = [("Direkt", "Wir schreiben und gestalten ohne Umweg. Kein Marketing-Nebel."),
                  ("Ehrlich", "Wir zeigen, was funktioniert — und was nicht. Auch in der Präsentation."),
                  ("Handwerklich", "Linien werden gezogen, nicht gefiltert. Schatten sind hart."),
                  ("Technisch", "Mono-Kommentare, Pixel-Ikonografie und Code-Metaphorik gehören zu uns.")]
    pr = "\n".join(f'<div class="nz-card nz-card--raised"><h3 class="nz-card__title">{t}</h3>'
                   f'<p class="nz-small nz-muted">{d}</p></div>' for t, d in principles)
    do = ["Papier oder Weiß als Grund, Tinte als Linie, Signal-Grün nur für echte Aktionen.",
          "Ecken bei 0 Radius. Scharf. Immer.",
          "Schatten als harter Offset — <code>6px 6px 0 0</code>.",
          "Zilla Slab für Display · Inter für Body · Space Mono für Labels.",
          "Maximal drei grüne Marker pro Absatz, nur auf Schlüsselwörtern."]
    no = ["Keine Verläufe, keine Weichzeichner, kein Glas.",
          "Keine Emoji, keine Icon-Fonts, keine fremden Icon-Sets.",
          "Keine runden Ecken — auch nicht „nur ein bisschen“.",
          "Kein Stock-Foto. Wenn Fotografie, dann schwarzweiß mit Korn.",
          "Kein Buzzword. Nie „seamless“, „disruptive“, „synergy“."]
    rules = "".join(f'<div class="rule rule--do"><h4>{i + 1:02d} · Immer</h4><p>{t}</p></div>'
                    for i, t in enumerate(do))
    rules += "".join(f'<div class="rule rule--no"><h4>{i + 6:02d} · Niemals</h4><p>{t}</p></div>'
                     for i, t in enumerate(no))
    body = f"""
      <section class="sec" style="margin-top:0"><h2>Wer wir sind.</h2>
        <p class="lede">nozilla ist eine Boutique-Agentur für <mark>ehrliche</mark> Software. Wir bauen
        digitale Plattformen, Prototypen und Interfaces für Menschen, die Komplexität ernst nehmen.</p>
        <p class="nz-muted" style="max-width:68ch">Die Marke trägt zwei Gesichter: ein handwerkliches,
        neo-brutalistisches Äußeres — klare Kanten, schwere Typografie, Tinte-Schwarz — und ein
        augenzwinkerndes, retro-digitales Inneres aus Pixel-Gemüse, Mono-Kommentaren und grünem
        Leucht-Marker. Seriös da, wo es zählt; verspielt, wo es gut tut.</p>
      </section>
      <section class="sec"><h2>Prinzipien.</h2><div class="nz-grid nz-grid--4">{pr}</div></section>
      <section class="sec" id="schreibweise"><h2>Schreibweise.</h2>
        <p class="lede">Die Marke heißt <b>nozilla</b> — immer klein, immer mit grünem Punkt.</p>
        <table class="tbl">
          <thead><tr><th>Richtig</th><th>Falsch</th><th>Warum</th></tr></thead>
          <tbody>
            <tr><td><b>nozilla</b><span style="color:#00FF9C">.</span></td><td>Nozilla</td><td>Nie am Satzanfang großschreiben — die Marke bleibt klein.</td></tr>
            <tr><td><b>nozilla</b></td><td>NOZILLA</td><td>Auch in Versal-Labels bleibt der Name klein.</td></tr>
            <tr><td><b>nozilla</b></td><td>nozilla GmbH</td><td>Kein Rechtsformzusatz im Marken­auftritt.</td></tr>
            <tr><td>{MAIL}</td><td>ci@nozilla.de</td><td>Eine Adresse, überall gleich.</td></tr>
          </tbody></table>
      </section>
      <section class="sec" id="marker"><h2>Der grüne Marker.</h2>
        <p class="lede">Unser Signature-Element: 1–3 Schlüsselwörter pro Absatz auf Signal-Grün.</p>
        <div class="rules">
          <div class="rule rule--do"><h4>So</h4><p>Wir bauen <mark>ehrliche</mark> Plattformen für komplexe Probleme.</p></div>
          <div class="rule rule--no"><h4>Nicht so</h4><p><mark>Wir bauen ehrliche Plattformen für komplexe Probleme.</mark></p></div>
        </div>
      </section>
      <section class="sec" id="regeln"><h2>Die 10 Regeln.</h2>
        <p class="lede">Für den schnellen Blick — der Kanon in zehn Sätzen.</p>
        <div class="rules">{rules}</div>
      </section>"""
    write("grundlagen.html", "Grundlagen.", "Marke", "Haltung, Prinzipien, Schreibweise und der Kanon.", body)


def p_logo():
    variants = [
        ("nozilla-logo.svg", "Standard", "Tinte + Signal-grüner Punkt. Erste Wahl auf hellen Gründen.", "paper"),
        ("nozilla-logo-mono.svg", "Einfarbig", "Ohne grünen Punkt — für den Signal-grünen Untergrund.", "green"),
        ("nozilla-logo-invers.svg", "Invers", "Papier + grüner Punkt. Für dunkle Gründe.", "ink"),
    ]
    cards = "\n".join(
        f'<div class="asset"><div class="asset__art asset__art--{bg}">'
        f'<img src="../project/assets/{f}" alt="{n}"/></div>'
        f'<div class="asset__meta"><div class="asset__name">{n}</div>'
        f'<div class="asset__note">{d}</div>'
        f'<div class="asset__links"><a href="../project/assets/{f}" download>SVG laden</a>'
        f'<button class="copy" data-copy="project/assets/{f}">Pfad kopieren</button></div></div></div>'
        for f, n, d, bg in variants)
    body = f"""
      <section class="sec" style="margin-top:0"><h2>Varianten.</h2>
        <p class="lede">Ein Glyph, drei Fassungen. Die Wortmarke ist unser einziges Logo —
        ohne Bildmarke, ohne Claim im Lockup.</p>
        <div class="assets">{cards}</div>
      </section>
      <section class="sec"><h2>Regeln.</h2>
        <table class="tbl">
          <tbody>
            <tr><td><b>Freiraum</b></td><td>Höhe des „n“ in alle Richtungen.</td></tr>
            <tr><td><b>Mindestgröße</b></td><td>Digital 96 px, Print 24 mm Wortmarkenbreite.</td></tr>
            <tr><td><b>Punkt</b></td><td>Immer Signal-Grün — außer auf Signal-Grün, dort einfarbig.</td></tr>
            <tr><td><b>Schreibweise</b></td><td>Immer klein. Nie „Nozilla“, nie Versalien.</td></tr>
            <tr><td><b>Dateiformat</b></td><td>SVG digital · EPS und PDF für Print (echte Konturen).</td></tr>
            <tr><td><b>Aussprache</b></td><td>„no-SI-la“.</td></tr>
          </tbody></table>
      </section>
      <section class="sec"><h2>Was wir nie tun.</h2>
        <div class="rules">
          <div class="rule rule--no"><h4>Nicht drehen</h4><p>Die Marke steht waagerecht. Immer.</p></div>
          <div class="rule rule--no"><h4>Nicht umfärben</h4><p>Nur Tinte, Papier und der grüne Punkt.</p></div>
          <div class="rule rule--no"><h4>Nicht verzerren</h4><p>Skalieren nur proportional.</p></div>
          <div class="rule rule--no"><h4>Kein Schatten</h4><p>Keine Weichzeichner, kein Glow, kein Relief.</p></div>
        </div>
      </section>
      <section class="sec"><h2>Print-Dateien.</h2>
        <p class="lede">Beide enthalten echte Zilla-Slab-Konturen — keine Schriftabhängigkeit.</p>
        <div class="nz-row">
          <a class="nz-btn nz-btn--primary" href="../project/assets/nozilla-logo.eps" download>EPS laden</a>
          <a class="nz-btn nz-btn--secondary" href="../project/assets/nozilla-logo.pdf" download>PDF laden</a>
        </div>
      </section>"""
    write("logo.html", "Logo.", "Marke", "Die Wortmarke, ihre Varianten und die Regeln dazu.", body)


def p_farbe():
    rows = "\n".join(
        f'<tr id="{t.strip("-")}" data-k="{esc((n + " " + t + " " + h + " " + note).lower())}">'
        f'<td><span class="chip" style="background:{h}"></span><b>{n}</b></td>'
        f'<td><code>{t}</code></td><td><code>{h}</code></td><td>{note}</td>'
        f'<td><button class="copy" data-copy="{h}">Hex</button> '
        f'<button class="copy" data-copy="var({t})">Token</button></td></tr>'
        for n, t, h, note, _ in COLORS)
    body = f"""
      <section class="sec" style="margin-top:0"><h2>Rollen.</h2>
        <p class="lede">Die Palette kennt drei Rollen — und weigert sich, mehr zu tragen.</p>
        <div class="nz-grid nz-grid--3">
          <div class="nz-card nz-card--raised"><h3 class="nz-card__title">Signal · 5 %</h3>
            <p class="nz-small nz-muted">Die einzige Aktionsfarbe. Buttons, Marker, Hervorhebungen, die zählen.</p></div>
          <div class="nz-card nz-card--raised"><h3 class="nz-card__title">Grund · 60 %</h3>
            <p class="nz-small nz-muted">Papier-Gelb im Print und CI-Dokument, Weiß in Präsentationen.</p></div>
          <div class="nz-card nz-card--raised"><h3 class="nz-card__title">Kontur · 35 %</h3>
            <p class="nz-small nz-muted">Tinte-Schwarz für Schrift, Linien, Rahmen und harte Schatten.</p></div>
        </div>
      </section>
      <section class="sec"><h2>Alle Werte.</h2>
        <div class="filter-bar"><span class="hit-count" id="colorCount"></span></div>
        <table class="tbl" id="colorTable">
          <thead><tr><th>Farbe</th><th>Token</th><th>Hex</th><th>Rolle</th><th>Kopieren</th></tr></thead>
          <tbody>{rows}</tbody></table>
      </section>
      <section class="sec" id="tokens"><h2>Design Tokens.</h2>
        <p class="lede">Komponenten nutzen ausschließlich semantische Tokens — ein Theme-Wechsel
        tauscht die Zuordnung, nicht die Komponenten.</p>
        <table class="tbl">
          <thead><tr><th>Token</th><th>Rolle</th><th>Light</th><th>Dark</th></tr></thead>
          <tbody>
            <tr><td><code>--nz-bg</code></td><td>Canvas</td><td>#FFFEE5</td><td>#0C0C0A</td></tr>
            <tr><td><code>--nz-surface</code></td><td>Karten, Panels</td><td>#FFFFFF</td><td>#17160F</td></tr>
            <tr><td><code>--nz-text</code></td><td>Primärtext</td><td>#000000</td><td>#FFFEE5</td></tr>
            <tr><td><code>--nz-line</code></td><td>Rahmen, Linien</td><td>#000000</td><td>#FFFEE5</td></tr>
            <tr><td><code>--nz-signal</code></td><td>Aktionsfarbe</td><td>#00FF9C</td><td>#00FF9C</td></tr>
            <tr><td><code>--nz-shadow-color</code></td><td>Harte Schatten</td><td>#000000</td><td>#FFFEE5</td></tr>
            <tr><td><code>--nz-radius</code></td><td>Eckenradius</td><td colspan="2">0 — ausnahmslos</td></tr>
          </tbody></table>
      </section>"""
    write("farbe.html", "Farbe.", "Gestaltung", "Drei Rollen, zehn Werte, ein Token-Vokabular.", body)


def p_typografie():
    rows = "\n".join(
        f'<tr><td><b>{n}</b></td><td>{fam}</td><td><code>{w}</code></td><td>{sz}</td>'
        f'<td>{lh}</td><td class="nz-muted">{use}</td></tr>'
        for n, fam, w, sz, lh, use in TYPE_SCALE)
    body = f"""
      <section class="sec" style="margin-top:0"><h2>Drei Schriften.</h2>
        <p class="lede">Klare Rollen, keine Überschneidung.</p>
        <div class="nz-stack">
          <div class="nz-card nz-card--raised">
            <div class="nz-label">Display — Zilla Slab Bold</div>
            <p style="font-family:var(--nz-font-display);font-weight:700;font-size:52px;line-height:1;margin:10px 0 0">
              Wir bauen <mark>wartbare</mark> Plattformen.</p>
          </div>
          <div class="nz-card nz-card--raised">
            <div class="nz-label">Body — Inter Regular</div>
            <p style="font-size:17px;line-height:1.55;margin:10px 0 0;max-width:60ch">
              Eine Boutique-Agentur für Digitalberatung, Plattformentwicklung und User Experience.
              Wir schreiben Sätze, die etwas behaupten, und belegen sie mit Software, die funktioniert.</p>
          </div>
          <div class="nz-card nz-card--raised">
            <div class="nz-label">Mono — Space Mono</div>
            <pre class="nz-codeblock" style="margin-top:10px">// nozilla.config.ts
export const brand = {{
  name: 'nozilla',
  motto: 'Gute digitale Dienste',
}};</pre>
          </div>
        </div>
      </section>
      <section class="sec"><h2>Skala.</h2>
        <table class="tbl">
          <thead><tr><th>Stufe</th><th>Schrift</th><th>Schnitt</th><th>Größe</th><th>Zeilenhöhe</th><th>Einsatz</th></tr></thead>
          <tbody>{rows}</tbody></table>
      </section>
      <section class="sec"><h2>Dateien.</h2>
        <p class="lede">Alle drei Familien liegen selbst gehostet im Repo — SIL Open Font License.</p>
        <div class="nz-row">
          <a class="nz-btn nz-btn--secondary" href="../project/fonts/ZillaSlab-Bold.ttf" download>Zilla Slab Bold</a>
          <a class="nz-btn nz-btn--secondary" href="../project/fonts/Inter-Regular.ttf" download>Inter Regular</a>
          <a class="nz-btn nz-btn--secondary" href="../project/fonts/SpaceMono-Regular.ttf" download>Space Mono</a>
          <a class="nz-btn nz-btn--ghost" href="../project/fonts/OFL.txt">Lizenz</a>
        </div>
      </section>"""
    write("typografie.html", "Typografie.", "Gestaltung", "Zilla Slab, Inter und Space Mono — mit klarer Hierarchie.", body)


def p_icons():
    cells = []
    for slug, label, _ in ICONS.ALL:
        dial = ICONS.DIALECT[slug]
        svg = ICONS.to_svg(slug)
        cells.append(
            f'<figure class="icon-cell" id="icon-{slug}" data-dial="{dial}" '
            f'data-k="{esc((label + " " + slug).lower())}">'
            f'<div class="icon-cell__art" role="img" aria-label="{label}">{svg}</div>'
            f'<figcaption class="icon-cell__name">{label}</figcaption>'
            f'<div class="icon-cell__bar">'
            f'<button class="copy-svg" data-svg="{esc(svg)}" title="SVG-Quelltext kopieren">SVG</button>'
            f'<a href="../project/assets/icon-{slug}.svg" download>Laden</a>'
            f'</div></figure>')
    grid = "\n".join(cells)
    heavy, pixel, concept = len(ICONS.HEAVY), len(ICONS.PIXEL), len(ICONS.CONCEPT)
    body = f"""
      <section class="sec" style="margin-top:0">
        <div class="filter-bar">
          <div class="nz-segmented" role="radiogroup" aria-label="Dialekt">
            <label><input type="radio" name="dial" value="all" checked/><span>Alle</span></label>
            <label><input type="radio" name="dial" value="heavy"/><span>Heavy-Stroke</span></label>
            <label><input type="radio" name="dial" value="pixel"/><span>Pixel-Art</span></label>
            <label><input type="radio" name="dial" value="concept"/><span>Konzept</span></label>
          </div>
          <input class="nz-input" id="iconFilter" type="search" placeholder="Icon filtern …"
                 style="max-width:240px" aria-label="Icons filtern"/>
          <span class="hit-count" id="iconCount"></span>
        </div>
        <div class="icon-grid" id="iconGrid">{grid}</div>
      </section>
      <section class="sec"><h2>Drei Dialekte.</h2>
        <div class="nz-grid nz-grid--3">
          <div class="nz-card nz-card--raised"><h3 class="nz-card__title">Heavy-Stroke · {heavy}</h3>
            <p class="nz-small nz-muted">Gegenstände und Funktionen. 4-px-Umriss auf 64er-Raster,
            rechtwinklige Enden, Gehrungsecken. Zielgröße 48–160 px.</p></div>
          <div class="nz-card nz-card--raised"><h3 class="nz-card__title">Pixel-Art · {pixel}</h3>
            <p class="nz-small nz-muted">8-Bit-Reminiszenzen und Fantasiewesen — Dino, Geist, Alien,
            Katze, Pilz. Sparsam einsetzen; ein Augenzwinkern pro Seite genügt.</p></div>
          <div class="nz-card nz-card--raised"><h3 class="nz-card__title">Konzept · {concept}</h3>
            <p class="nz-small nz-muted">Metaphern statt Gegenstände — Daten, KI, Workshop, Web,
            Prototyping, Betrieb, Sicherheit, Barrierefreiheit, Zusammenarbeit, Qualität.
            Abstrakter, mehr Grün, gern eine Prise Pixel.</p></div>
        </div>
      </section>
      <section class="sec"><h2>Die Signatur.</h2>
        <p class="lede">Jedes nozilla-Icon trägt unten rechts denselben Signal-Grün-Punkt —
        dieselbe Marke, die die Wortmarke am Wortende und das Favicon tragen.</p>
        <table class="tbl"><tbody>
          <tr><td><b>Form</b></td><td><code>&lt;rect x="54" y="54" width="6" height="6" fill="#00FF9C" stroke="none"/&gt;</code></td></tr>
          <tr><td><b>Regel</b></td><td>Immer dieselbe Stelle, immer dieselbe Größe, immer als letztes Element.
            Kein semantischer Marker, sondern das Erkennungszeichen des Sets: ein Punkt am Satzende.</td></tr>
          <tr><td><b>Freihaltezone</b></td><td>Kein Motiv ragt in die Ecke — der Build prüft das geometrisch und schlägt sonst fehl.</td></tr>
          <tr><td><b>Gilt für</b></td><td>Alle {len(ICONS.ALL)} Kern-Icons und alle 462 Motive im
            <a href="katalog.html">Katalog</a>. Nicht für Wortmarke und Favicon — die tragen ihren Punkt selbst.</td></tr>
          <tr><td><b>Gesetzt von</b></td><td><code>icons.py</code> für Deck und Web zugleich —
            nicht von Hand in einzelne Icons schreiben. Export und Pruefung: <code>python3 scripts/build-core-icons.py</code>.</td></tr>
        </tbody></table>
      </section>
      <section class="sec"><h2>Verwendung.</h2>
        <table class="tbl"><tbody>
          <tr><td><b>Web</b></td><td><code>&lt;img src="project/assets/icon-grid.svg" alt="Grid"/&gt;</code></td></tr>
          <tr><td><b>Slides</b></td><td>Icon-Bibliothek öffnen, Form anklicken, kopieren — native Vektoren, direkt umfärbbar.</td></tr>
          <tr><td><b>Farbe</b></td><td>Tinte auf hell, Papier auf dunkel. Grün nur als Akzentfüllung — plus die Signatur.</td></tr>
          <tr><td><b>Verboten</b></td><td>Keine Emoji, keine Icon-Fonts, keine fremden Sets.</td></tr>
        </tbody></table>
      </section>"""
    write("icons.html", "Icons.", "Gestaltung",
          f"{len(ICONS.ALL)} Icons in drei Dialekten — filtern, Quelltext kopieren, laden.", body)


def p_bilder():
    imgs = [
        ("og-image.png", "Social Preview", "1200 × 630 — Open Graph und Twitter Card.", ""),
        ("favicon.svg", "Favicon", "Browser-Tab, skalierbar.", "paper"),
        ("favicon-180.png", "Apple Touch Icon", "180 × 180 für iOS-Homescreen.", "paper"),
        ("favicon-32.png", "Favicon PNG", "32 × 32 Fallback.", "paper"),
        ("nozilla-logo.svg", "Wortmarke", "Standard mit grünem Punkt.", "paper"),
        ("nozilla-logo-invers.svg", "Wortmarke invers", "Für dunkle Gründe.", "ink"),
    ]
    cards = "\n".join(
        f'<div class="asset"><div class="asset__art{" asset__art--" + bg if bg else ""}">'
        f'<img src="../project/assets/{f}" alt="{n}" loading="lazy"/></div>'
        f'<div class="asset__meta"><div class="asset__name">{n}</div>'
        f'<div class="asset__note">{d}</div>'
        f'<div class="asset__links"><a href="../project/assets/{f}" download>Laden</a>'
        f'<a href="../project/assets/{f}" target="_blank" rel="noopener">Öffnen</a></div></div></div>'
        for f, n, d, bg in imgs)
    body = f"""
      <section class="sec" style="margin-top:0"><h2>Marken-Grafiken.</h2>
        <p class="lede">Alle Bilddateien der Marke — jeweils in der Fassung, die im Einsatz ist.</p>
        <div class="assets">{cards}</div>
      </section>
      <section class="sec"><h2>Fotografie.</h2>
        <div class="rules">
          <div class="rule rule--do"><h4>Wenn Fotografie</h4>
            <p>Schwarzweiß mit sichtbarem Korn. Echte Situationen, echte Menschen, kein Posieren.</p></div>
          <div class="rule rule--no"><h4>Niemals</h4>
            <p>Kein Stock-Foto, keine Farbfilter, keine Verläufe oder Weichzeichner darüber.</p></div>
        </div>
      </section>"""
    write("bilder.html", "Bilder.", "Gestaltung", "Favicon, Social Preview und alle Marken-Grafiken.", body)


def p_menschen():
    """Die Hausfigur. Die Bilder kommen aus project/assets/figur/, erzeugt von
    scripts/build-figur.py; die Maße stehen ausführlich in FIGUR.md."""
    A = "../project/assets/figur/"
    def karten(eintraege, bg="paper"):
        return "\n".join(
            f'<div class="asset"><div class="asset__art asset__art--{bg}">'
            f'<img src="{A}{f}" alt="{n}" loading="lazy"/></div>'
            f'<div class="asset__meta"><div class="asset__name">{n}</div>'
            f'<div class="asset__note">{d}</div>'
            f'<div class="asset__links"><a href="{A}{f}" download>Laden</a>'
            f'<a href="{A}{f}" target="_blank" rel="noopener">Öffnen</a></div></div></div>'
            for f, n, d in eintraege)
    haltungen = karten([
        ("figur-stehend-100.svg", "Stehend", "Arme hängend, lächeln. Grundhaltung."),
        ("figur-freude-100.svg", "Freude", "Arme hoch, Augen zu Bögen. Nur am Schluss einer Szene."),
        ("figur-stehend-072.svg", "Szenenmaß 0,72", "Standard in jeder Szene. Auch 058 und 047 liegen bereit."),
    ])
    mimiken = karten([
        ("figur-mimik-ruhig.svg", "ruhig", "Grundzustand, Zuhören."),
        ("figur-mimik-laecheln.svg", "lächeln", "Standard in jeder Szene."),
        ("figur-mimik-brauen.svg", "neugierig", "Etwas Neues sehen."),
        ("figur-mimik-staunen.svg", "staunen", "Überraschung, Mund offen."),
        ("figur-mimik-zu.svg", "Augen zu", "Blinzeln, Ruhe."),
        ("figur-mimik-froh.svg", "froh", "Freude, mit erhobenen Armen."),
    ])
    body = f"""
      <section class="sec" style="margin-top:0"><h2>Menschen rund, Dinge eckig.</h2>
        <p class="lede">Wo ein Mensch gezeichnet wird, ist es diese Figur. Sie ist die einzige Form im Haus ohne Ecke.</p>
        <div class="rules">
          <div class="rule rule--do"><h4>Rund</h4>
            <p>Körper, Kopf, Arme, Beine und Gesicht der Figur. Strich 2,5 mit runden Enden.</p></div>
          <div class="rule rule--no"><h4>Eckig</h4>
            <p>Alles andere, auch der Tisch, an dem sie steht. Radius 0, Kanten 3 auf Gehrung.</p></div>
        </div>
        <p class="nz-muted" style="margin-top:var(--nz-space-3);max-width:68ch">Eine eckige Figur las
        sich als Gegenstand, als Roboter oder Pappaufsteller. Der Unterschied zeigt, wer handelt und was
        behandelt wird. Hausregel 31; alle Maße in <a href="../FIGUR.md">FIGUR.md</a>.</p>
      </section>
      <section class="sec"><h2>Haltungen.</h2>
        <div class="assets">{haltungen}</div>
      </section>
      <section class="sec" id="mimik"><h2>Mimik.</h2>
        <p class="lede">Zwei Augen und ein Mund. Nicht vorgesehen: ein trauriges, wütendes oder ängstliches Gesicht.</p>
        <div class="assets">{mimiken}</div>
        <div class="asset" style="margin-top:var(--nz-space-4)"><div class="asset__art asset__art--paper">
          <img class="figur-gross" src="{A}figur-mimik-blick.svg" alt="Alle sechs Mimiken mit drei Blickrichtungen" loading="lazy"/></div>
          <div class="asset__meta"><div class="asset__name">Blickrichtung</div>
          <div class="asset__note">Der Blick verschiebt Augen und Mund um bis zu 0,32 Kopfradien.</div></div></div>
      </section>
      <section class="sec" id="ausdruck"><h2>Ausdruck und Gestik.</h2>
        <p class="lede">Ein Baukasten für Erzählungen: Gesicht, Haltung und höchstens ein Zeichen.</p>
        <div class="asset"><div class="asset__art asset__art--paper">
          <img class="figur-gross" src="../project/assets/ausdruck/ausdruck-uebersicht.svg" alt="Die Hausfigur in 30 Ausdrücken und 23 Gesten" loading="lazy"/></div>
          <div class="asset__meta"><div class="asset__name">30 Ausdrücke · 23 Gesten</div>
          <div class="asset__note">Einzeln als ausdruck-*, geste-*, dazu Porträt und Avatar je Ausdruck. Erzeugt von scripts/build-ausdruck.py.</div></div></div>
        <table class="tbl" style="margin-top:var(--nz-space-4)"><tbody>
          <tr><td><b>Teile</b></td><td>Augen · Brauen · Mund · Kopf · 38 Armhaltungen · 6 Beinhaltungen · Neigung · Zeichen</td></tr>
          <tr><td><b>Negativ</b></td><td>Die Haltung trägt, das Gesicht bleibt mild, kein Zeichen</td></tr>
          <tr><td><b>Hände</b></td><td>Runder Ballen mit Daumen · Zustimmung als Daumen hoch mit grünem Häkchen · Dinge stehen daneben</td></tr>
          <tr><td><b>Erlaubt</b></td><td>Zeigen in vier Richtungen · Gehen · Sitzen · höchstens ein Zeichen je Figur</td></tr>
          <tr><td><b>Klein</b></td><td>unter 0,72 trägt die Haltung · Avatar lesbar ab 32 px</td></tr>
        </tbody></table>
      </section>
      <section class="sec" id="richtung"><h2>Acht Richtungen.</h2>
        <p class="lede">Ohne Ziel schaut die Figur nach vorn. In einer Gruppe dreht sie sich zu dem, was sie ansieht.</p>
        <div class="asset"><div class="asset__art asset__art--paper">
          <img class="figur-gross" src="{A}figur-richtungen.svg" alt="Die Hausfigur in acht Richtungen, stehend und mit erhobenen Armen" loading="lazy"/></div>
          <div class="asset__meta"><div class="asset__name">Richtungen</div>
          <div class="asset__note">Schritte von 45 Grad. Körper, Arme, Beine und Gesicht drehen sich mit. Von hinten bleibt der Kopf leer. Einzeln als figur-richtung-000 bis -315.</div></div></div>
        <table class="tbl" style="margin-top:var(--nz-space-4)"><tbody>
          <tr><td><b>θ</b></td><td>0 vorn · 90 Profil rechts · 180 Rücken · 270 Profil links</td></tr>
          <tr><td><b>Zum Ziel</b></td><td>θ = atan2(Δr − Δl, Δr + Δl), auf 45 Grad gerundet</td></tr>
          <tr><td><b>Gesicht</b></td><td>Augen bei θ ± asin 0,36 auf der Kugel · Mund bei 0,66 · hr · sin θ</td></tr>
          <tr><td><b>Nicht</b></td><td>Draufsicht, Zwischenwinkel, Gesicht von hinten</td></tr>
        </tbody></table>
      </section>
      <section class="sec" id="gruppen"><h2>Gruppen.</h2>
        <p class="lede">Wer miteinander spricht, sieht sich an. Nur wer kein Gegenüber hat, schaut nach vorn.</p>
        <div class="asset"><div class="asset__art asset__art--paper">
          <img class="figur-gross" src="{A}figur-gruppen.svg" alt="Sieben Anordnungen von zwei bis vier Figuren" loading="lazy"/></div>
          <div class="asset__meta"><div class="asset__name">Sieben Anordnungen</div>
          <div class="asset__note">Gespräch im Profil · am Tisch über Eck · Vortrag vor zwei Rücken · Kreis um eine Mitte · vor einer Tafel · gegenüber · nebeneinander zum Betrachter.</div></div></div>
      </section>
      <section class="sec" id="konstruktion"><h2>Konstruktion.</h2>
        <div class="asset"><div class="asset__art asset__art--paper">
          <img class="figur-gross" src="{A}figur-konstruktion.svg" alt="Konstruktionszeichnung der Hausfigur mit allen Maßen" loading="lazy"/></div></div>
        <table class="tbl" style="margin-top:var(--nz-space-4)"><tbody>
          <tr><td><b>Körper</b></td><td>34 breit bei z 42 · oben und unten rund · Kopf, Arme, Hände, Beine und Schuhe sind eigene Teile mit eigenem Rand</td></tr>
          <tr><td><b>Kopf</b></td><td>Kreis, Radius 15,5 · Mitte z 81,4 · geschlossener Rand, liegt auf dem Rumpf, kein Hals</td></tr>
          <tr><td><b>Beine</b></td><td>Breite 13,6 bis 10 · seitlich ± 8,5 von z 26 bis z 2 · Schuh 0,30 × 0,21, Höhe 5,2</td></tr>
          <tr><td><b>Arme</b></td><td>Schulter seitlich ± 14, z 57 · Oberarm 15,6, Unterarm 13,8 in jeder Haltung · Breite 10,4 bis 8,2 · Hand: runder Ballen mit Daumen</td></tr>
          <tr><td><b>Strich</b></td><td>2,5 in jeder Größe · jede Linie läuft durch, von Rand zu Rand</td></tr>
          <tr><td><b>Größen</b></td><td>1,0 · 0,72 Standard · 0,58 · 0,54 · 0,47 kleinste</td></tr>
          <tr><td><b>Nicht</b></td><td>einzelne Finger, Nase, Ohren, Schatten, Requisit</td></tr>
        </tbody></table>
      </section>
      <section class="sec" id="buehne"><h2>Bühne.</h2>
        <div class="asset"><div class="asset__art asset__art--paper">
          <img class="figur-gross" src="{A}figur-buehne.svg" alt="Isometrische Platte mit zwei Hausfiguren" loading="lazy"/></div></div>
        <table class="tbl" style="margin-top:var(--nz-space-4)"><tbody>
          <tr><td><b>Isometrie</b></td><td>2 : 1 · r = (24, 12) · l = (−24, 12) · z nach oben</td></tr>
          <tr><td><b>Flächen</b></td><td>links Tinte, rechts und oben Weiß</td></tr>
          <tr><td><b>Grün</b></td><td>genau eine Stelle je Szene</td></tr>
          <tr><td><b>Gruppen</b></td><td>höchstens drei Figuren · niemand vorn in der Mitte · Linien vom Scheitel nach oben</td></tr>
          <tr><td><b>Bewegung</b></td><td>Auftritt: 12 px Fall in 180 ms · Schluss: Arme hoch als harter Wechsel, 520 ms, kein Sprung · Hausregel 30</td></tr>
        </tbody></table>
      </section>"""
    write("menschen.html", "Menschen.", "Gestaltung",
          "Die Hausfigur: Maße, Mimik, Richtungen, Gruppen und die Bühne, auf der sie steht.", body)


def p_komponenten():
    body = """
      <section class="sec" style="margin-top:0"><h2>Zwei Bibliotheken.</h2>
        <div class="cards">
          <a class="card-link" href="../design-system.html"><div class="nz-label">Design System</div>
            <h3>Foundations &amp; Kern.</h3><p>Buttons, Cards, Formulare, Alerts, Tabellen — mit Light- und Dark-Theme.</p></a>
          <a class="card-link" href="../components.html"><div class="nz-label">Web-Elemente</div>
            <h3>22 Bausteine.</h3><p>Akkordeon, Modal, Toast, Dropdown, Stepper, Timeline und mehr.</p></a>
          <a class="card-link" href="../index.html"><div class="nz-label">CI-Dokument</div>
            <h3>Das Original.</h3><p>Die vollständige Fassung als durchgehendes Dokument.</p></a>
        </div>
      </section>
      <section class="sec"><h2>Einbinden.</h2>
        <pre class="nz-codeblock">&lt;link rel="stylesheet" href="project/fonts.css"/&gt;
&lt;link rel="stylesheet" href="design-system.css"/&gt;
&lt;script src="design-system.js" defer&gt;&lt;/script&gt;</pre>
        <p class="nz-muted" style="margin-top:var(--nz-space-3);max-width:68ch">Die meisten Elemente
        laufen ohne JavaScript — Akkordeon, Dropdown und Popover nutzen natives
        <code>&lt;details&gt;</code>, das Modal ein natives <code>&lt;dialog&gt;</code>.</p>
      </section>
      <section class="sec"><h2>Formensprache.</h2>
        <table class="tbl"><tbody>
          <tr><td><b>Radius</b></td><td><code>0</code> — ausnahmslos.</td></tr>
          <tr><td><b>Schatten</b></td><td>Harter Offset: <code>3px</code> · <code>6px</code> (Standard) · <code>10px</code>. Nie Blur.</td></tr>
          <tr><td><b>Linien</b></td><td>1.5 px Haar · 2 px Regel · 3 px stark · 4 px schwer (Icons).</td></tr>
          <tr><td><b>Bewegung</b></td><td>160 ms, <code>cubic-bezier(.2,0,0,1)</code> — hinter <code>prefers-reduced-motion</code>.</td></tr>
        </tbody></table>
      </section>"""
    write("komponenten.html", "Komponenten.", "Gestaltung", "Design System und Web-Elemente für Oberflächen.", body)


def p_sprache():
    good = [("Wir bauen <mark>ehrliche</mark> Plattformen für komplexe Probleme.", "Kurz. Konkret. Ein Marker auf dem tragenden Wort."),
            ("Altsysteme ablösen, ohne das Tagesgeschäft zu stoppen. Inkrementell, mit Messpunkten.", "Technisch, prüfbar, ehrlich über die Einschränkung.")]
    bad = [("Als innovativer Digital-Partner empowern wir Sie dabei, disruptive Synergien nahtlos zu orchestrieren.", "Buzzword-Salat. Keine Behauptung, die man prüfen könnte."),
           ("Let’s take your digital journey to the next level!", "Hohl, ohne jede Aussage.")]
    g = "".join(f'<div class="rule rule--do"><h4>So</h4><p style="font-family:var(--nz-font-display);font-size:19px;line-height:1.3;color:var(--nz-text)">{t}</p><p style="margin-top:6px">{w}</p></div>' for t, w in good)
    b = "".join(f'<div class="rule rule--no"><h4>Nicht so</h4><p style="font-family:var(--nz-font-display);font-size:19px;line-height:1.3;text-decoration:line-through;color:var(--nz-text-muted)">{t}</p><p style="margin-top:6px">{w}</p></div>' for t, w in bad)
    body = f"""
      <section class="sec" style="margin-top:0"><h2>Grundsätze.</h2>
        <p class="lede">Wir sprechen deutsch, technisch und ohne Zucker. „Sie“ nach außen, „wir“ als Agentur.</p>
        <table class="tbl"><tbody>
          <tr><td><b>Headlines</b></td><td>Satzanfang, Satzpunkt. Deutsche Substantive groß — <b>nozilla</b> bleibt klein.</td></tr>
          <tr><td><b>Verben</b></td><td>Kurze Verben schlagen lange Substantivketten: bauen, messen, ablösen.</td></tr>
          <tr><td><b>ALL-CAPS</b></td><td>Nur in Mono-Labels mit <code>tracking 0.12em</code>.</td></tr>
          <tr><td><b>Emoji</b></td><td>Nie.</td></tr>
          <tr><td><b>Symbole</b></td><td>Nur wenn sie sich verdienen: → ↗ ✓ ✕ · —</td></tr>
          <tr><td><b>Slogan</b></td><td>„Gute digitale Dienste.“ — immer mit Punkt.</td></tr>
        </tbody></table>
      </section>
      <section class="sec"><h2>Verbrannte Wörter.</h2>
        <p class="lede">Diese Begriffe benutzen wir nicht — sie behaupten etwas, das man nicht prüfen kann.</p>
        <div class="nz-row">
          {"".join(f'<span class="nz-badge">{w}</span>' for w in ["seamless", "disruptive", "synergy", "innovativ", "cutting-edge", "empowern", "orchestrieren", "next level", "ganzheitlich", "State of the Art"])}
        </div>
      </section>
      <section class="sec"><h2>Richtig gegen falsch.</h2><div class="rules">{g}{b}</div></section>"""
    write("sprache.html", "Sprache.", "Marke", "Tonalität, Wortwahl und Beispiele — direkt, ehrlich, deutsch.", body)


def p_vorlagen():
    body = f"""
      <section class="sec" style="margin-top:0"><h2>Print.</h2>
        <p class="lede">Briefpapier und Visitenkarte stehen mit Vorschau, PDF und den
        Druckeinstellungen auf einer eigenen Seite.</p>
        <a class="nz-btn nz-btn--primary" href="print.html">Zu den Print-Vorlagen →</a>
      </section>
      <section class="sec" id="slides"><h2>Präsentationen.</h2>
        <p class="lede">In Drive ziehen → Rechtsklick → „Öffnen mit &rsaquo; Google Präsentationen“.</p>
        <div class="cards">
          <a class="card-link" href="../templates/google-slides/nozilla-slides-master.pptx" download>
            <div class="nz-label">19 Folien</div><h3>Master.</h3><p>Titel, Agenda, Kapitel, Inhalte, Kennzahlen, Team, Kontakt.</p></a>
          <a class="card-link" href="../templates/google-slides/nozilla-slides-icons.pptx" download>
            <div class="nz-label">7 Folien</div><h3>Icon-Bibliothek.</h3><p>Alle {len(ICONS.ALL)} Icons als native Vektoren, hell und invertiert.</p></a>
          <a class="card-link" href="../templates/google-slides/nozilla-slides-pitch.pptx" download>
            <div class="nz-label">12 Folien</div><h3>Pitch-Deck.</h3><p>Problem, Lösung, Nutzen, Referenz, Investition.</p></a>
        </div>
      </section>
      <section class="sec" id="docs"><h2>Dokumente.</h2>
        <p class="lede">14 Google-Docs-Vorlagen — Kopie erstellen und Platzhalter füllen.</p>
        <table class="tbl">
          <thead><tr><th>Vorlage</th><th>Wofür</th></tr></thead>
          <tbody>
            <tr><td><b>Anschreiben</b></td><td>Angebots- und Bewerbungsanschreiben</td></tr>
            <tr><td><b>Geschäftsbrief</b></td><td>Formeller Brief mit Pflichtangaben</td></tr>
            <tr><td><b>Konzeptpapier</b></td><td>Ausgangslage → Ziel → Ansatz → Phasen</td></tr>
            <tr><td><b>Angebot</b></td><td>Leistungstabelle mit Summen</td></tr>
            <tr><td><b>Projekt-Briefing</b></td><td>Problem, Zielgruppe, Erfolgskriterien</td></tr>
            <tr><td><b>Meeting-Protokoll</b></td><td>Entscheidungen und Aufgaben</td></tr>
            <tr><td><b>Statusbericht</b></td><td>Ampel, Fortschritt, Blocker</td></tr>
            <tr><td><b>Pressemitteilung</b></td><td>Schlagzeile, Lead, Zitat, Boilerplate</td></tr>
            <tr><td><b>Workshop-Agenda</b></td><td>Ablauf, Vorbereitung, Spielregeln</td></tr>
            <tr><td><b>Rechnung</b></td><td>Positionen, USt., Bankverbindung</td></tr>
            <tr><td><b>Projektsteckbrief</b></td><td>One-Pager: Aufgabe → Lösung → Ergebnis</td></tr>
            <tr><td><b>Onboarding</b></td><td>Willkommen, erste Tage, Zugänge</td></tr>
            <tr><td><b>Vertrag</b></td><td>Dienstleistungsvertrag als Gerüst</td></tr>
            <tr><td><b>Retrospektive</b></td><td>Was lief, was nicht, welche Maßnahmen</td></tr>
          </tbody></table>
      </section>"""
    write("vorlagen.html", "Vorlagen.", "Anwendung", "Briefpapier, Visitenkarte, Präsentationen und Dokumente.", body)


def p_downloads():
    groups = [
        ("Logo", [("nozilla-logo.svg", "Wortmarke · SVG"), ("nozilla-logo-mono.svg", "Einfarbig · SVG"),
                  ("nozilla-logo-invers.svg", "Invers · SVG"), ("nozilla-logo.eps", "Print · EPS"),
                  ("nozilla-logo.pdf", "Print · PDF")], "../project/assets/"),
        ("Bilder", [("og-image.png", "Social Preview"), ("favicon.svg", "Favicon · SVG"),
                    ("favicon-180.png", "Apple Touch"), ("favicon-32.png", "Favicon · PNG")], "../project/assets/"),
        ("Schriften", [("ZillaSlab-Bold.ttf", "Zilla Slab Bold"), ("ZillaSlab-SemiBold.ttf", "Zilla Slab SemiBold"),
                       ("Inter-Regular.ttf", "Inter Regular"), ("Inter-Bold.ttf", "Inter Bold"),
                       ("SpaceMono-Regular.ttf", "Space Mono"), ("SpaceMono-Bold.ttf", "Space Mono Bold"),
                       ("OFL.txt", "Lizenz")], "../project/fonts/"),
        ("Präsentationen", [("nozilla-slides-master.pptx", "Master · 19 Folien"),
                            ("nozilla-slides-icons.pptx", "Icon-Bibliothek · 7 Folien"),
                            ("nozilla-slides-pitch.pptx", "Pitch-Deck · 12 Folien")],
         "../templates/google-slides/"),
        ("Code", [("design-system.css", "Design System · CSS"), ("design-system.js", "Verhalten · JS"),
                  ("ci.css", "CI-Dokument · CSS")], "../"),
    ]
    secs = []
    for name, files, base in groups:
        rows = "\n".join(f'<tr><td><b>{lbl}</b></td><td><code>{f}</code></td>'
                         f'<td><a class="nz-btn nz-btn--sm nz-btn--secondary" href="{base}{f}" download>Laden</a></td></tr>'
                         for f, lbl in files)
        secs.append(f'<section class="sec"><h2>{name}.</h2><table class="tbl"><tbody>{rows}</tbody></table></section>')
    body = f"""<p class="nz-muted" style="max-width:68ch">Alle Icons einzeln gibt es auf der
      <a href="icons.html">Icon-Seite</a> — dort auch der SVG-Quelltext zum Kopieren.</p>
      {"".join(secs)}"""
    write("downloads.html", "Downloads.", "Anwendung", "Jede Datei der Marke — gebündelt und benannt.", body)


# ── Print-Vorlagen ────────────────────────────────────────────────────────
PRINT_BASE = """
  @page { size: %(size)s; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #9a9a9a; }
  body { font-family: 'Inter', system-ui, sans-serif; color: #000; }
  .sheet { background: #fff; position: relative; overflow: hidden; margin: 16px auto;
           box-shadow: 0 0 0 1px rgba(0,0,0,.25); }
  .mono { font-family: 'Space Mono', monospace; letter-spacing: .1em; text-transform: uppercase; }
  .wm { font-family: 'Zilla Slab', serif; font-weight: 700; letter-spacing: -.02em; }
  .wm i { color: #00FF9C; font-style: normal; }
  @media print {
    html, body { background: #fff; }
    .sheet { margin: 0; box-shadow: none; page-break-after: always; }
    .no-print { display: none !important; }
  }
"""


def p_briefpapier():
    css = PRINT_BASE % {"size": "A4"} + """
  .sheet { width: 210mm; height: 297mm; padding: 20mm 20mm 16mm; }
  .head { display: flex; justify-content: space-between; align-items: flex-start;
          border-bottom: 2px solid #000; padding-bottom: 6mm; }
  .head .wm { font-size: 30pt; line-height: 1; }
  .head .meta { text-align: right; font-size: 7pt; line-height: 1.7; color: #555; }
  .fold { position: absolute; left: 0; width: 6mm; height: 0; border-top: .4pt solid #999; }
  .fold--1 { top: 105mm; } .fold--2 { top: 210mm; } .fold--punch { top: 148.5mm; width: 10mm; border-top-width: .6pt; }
  .addr { margin-top: 18mm; font-size: 10pt; line-height: 1.5; min-height: 30mm; }
  .addr .from { font-size: 6.5pt; color: #555; border-bottom: .4pt solid #999;
                padding-bottom: 1mm; margin-bottom: 3mm; }
  .date { margin-top: 6mm; }
  .subject { font-family: 'Zilla Slab', serif; font-weight: 700; font-size: 15pt;
             line-height: 1.2; margin: 10mm 0 6mm; }
  .body { font-size: 10pt; line-height: 1.6; }
  .body p { margin: 0 0 4mm; }
  mark { background: #00FF9C; padding: 0 .12em; }
  .foot { position: absolute; left: 20mm; right: 20mm; bottom: 12mm;
          border-top: 2px solid #000; padding-top: 3mm;
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm;
          font-size: 6.5pt; line-height: 1.6; color: #555; }
"""
    html_doc = f"""<!doctype html>
<html lang="de"><head><meta charset="utf-8"/>
<title>nozilla — Briefpapier</title>
<link rel="stylesheet" href="../project/fonts.css"/>
<style>{css}</style></head>
<body>
<div class="sheet">
  <div class="fold fold--1"></div><div class="fold fold--punch"></div><div class="fold fold--2"></div>
  <header class="head">
    <div class="wm">nozilla<i>.</i></div>
    <div class="meta mono">nozilla<br/>[STRASSE NR.]<br/>[PLZ ORT]<br/>{MAIL}</div>
  </header>
  <div class="addr">
    <div class="from mono">nozilla · [STRASSE NR.] · [PLZ ORT]</div>
    [FIRMA]<br/>[ANSPRECHPARTNER:IN]<br/>[STRASSE NR.]<br/>[PLZ ORT]
  </div>
  <div class="mono date" style="font-size:7.5pt;color:#555">[ORT], [TT.MM.JJJJ]</div>
  <div class="subject">[BETREFF IN EINEM SATZ.]</div>
  <div class="body">
    <p>Sehr geehrte:r [NAME],</p>
    <p>[EINSTIEG: Was ist der Anlass? Ein Satz, keine Floskel.]</p>
    <p>[KERN: Was schlagen wir vor? <mark>Eine Behauptung</mark>, die man prüfen kann.]</p>
    <p>[ABSCHLUSS: Der nächste konkrete Schritt. Wer macht was bis wann?]</p>
    <p style="margin-top:8mm">Mit freundlichen Grüßen<br/><br/><br/>[NAME] · [ROLLE]</p>
  </div>
  <footer class="foot mono">
    <div>nozilla<br/>[STRASSE NR.]<br/>[PLZ ORT]</div>
    <div>{MAIL}<br/>nozilla.de<br/>[TELEFON]</div>
    <div>[INHABER:IN / GF]<br/>[REGISTER-NR.]<br/>USt-ID: [DE…]</div>
    <div>[BANK]<br/>IBAN [DE…]<br/>BIC [—]</div>
  </footer>
</div>
<p class="no-print mono" style="text-align:center;font-size:9pt;color:#fff;padding:8px 0 24px">
  Drucken → „Als PDF sichern“ · Ränder: keine · Hintergrundgrafiken: an
  &nbsp;·&nbsp; <a href="vorlagen.html" style="color:#00FF9C">zurück zum CI-Portal</a></p>
</body></html>
"""
    with open(os.path.join(OUT, "briefpapier.html"), "w") as f:
        f.write(html_doc)


def p_visitenkarte():
    css = PRINT_BASE % {"size": "91mm 61mm"} + """
  .sheet { width: 91mm; height: 61mm; padding: 3mm; }          /* 85×55 + 3mm Beschnitt */
  .card { width: 85mm; height: 55mm; margin: 0 auto; position: relative;
          outline: .25pt dashed rgba(0,0,0,.18); padding: 7mm; }
  @media print { .card { outline: none; } }
  /* Vollflächige Motive müssen bis in den Beschnitt laufen. */
  .sheet--ink { background: #0C0C0A; }
  .card--back { background: #0C0C0A; color: #FFFEE5; }
  .name { font-family: 'Zilla Slab', serif; font-weight: 700; font-size: 15pt; line-height: 1.1; }
  .role { font-size: 8pt; color: #555; margin-top: 1mm; }
  .contact { position: absolute; left: 7mm; bottom: 7mm; font-size: 7.5pt; line-height: 1.7; }
  .mark { position: absolute; right: 7mm; bottom: 6mm; font-size: 17pt; }
  .back-center { position: absolute; inset: 0; display: flex; flex-direction: column;
                 align-items: center; justify-content: center; gap: 3mm; }
  .claim { font-family: 'Zilla Slab', serif; font-size: 11pt; }
  /* Randabfallend: 3 mm in den Beschnitt hinein, 4 mm sichtbar. */
  .bar { position: absolute; left: -3mm; top: -3mm; bottom: -3mm; width: 7mm; background: #00FF9C; }
"""
    html_doc = f"""<!doctype html>
<html lang="de"><head><meta charset="utf-8"/>
<title>nozilla — Visitenkarte</title>
<link rel="stylesheet" href="../project/fonts.css"/>
<style>{css}</style></head>
<body>
<div class="sheet"><div class="card">
  <div class="bar"></div>
  <div style="margin-left:4mm">
    <div class="name">[VORNAME<br/>NACHNAME]</div>
    <div class="role mono">[ROLLE]</div>
  </div>
  <div class="contact mono" style="margin-left:4mm">
    {MAIL}<br/>[+49 …]<br/>nozilla.de
  </div>
  <div class="mark wm">nozilla<i>.</i></div>
</div></div>

<div class="sheet sheet--ink"><div class="card card--back">
  <div class="back-center">
    <div class="wm" style="font-size:26pt">nozilla<i>.</i></div>
    <div class="claim">Gute <span style="background:#00FF9C;color:#000;padding:0 .12em">digitale</span> Dienste.</div>
  </div>
</div></div>

<p class="no-print mono" style="text-align:center;font-size:9pt;color:#fff;padding:8px 0 24px">
  85 × 55 mm + 3 mm Beschnitt · Drucken → „Als PDF sichern“, Ränder: keine
  &nbsp;·&nbsp; <a href="vorlagen.html" style="color:#00FF9C">zurück zum CI-Portal</a></p>
</body></html>
"""
    with open(os.path.join(OUT, "visitenkarte.html"), "w") as f:
        f.write(html_doc)



# ── Bausteine, Print, Dokument, Katalog ───────────────────────────────────
def p_designsystem():
    inner = extract_body("design-system.html")
    body = jump_nav(inner) + inner
    write("design-system.html", "Design System.", "Bausteine",
          "Foundations und Kern-Komponenten — Farbe, Typografie, Elevation, Buttons, Formulare.",
          body, head=extract_style("design-system.html"),
          scripts='<script src="../design-system.js" defer></script>')


def p_webelemente():
    inner = extract_body("components.html").replace('="project/', '="../project/')
    body = jump_nav(inner) + inner
    write("web-elemente.html", "Web-Elemente.", "Bausteine",
          "22 wiederverwendbare Bausteine — die meisten laufen ohne JavaScript.",
          body, head='<link rel="stylesheet" href="../video-player.css"/>\n' + extract_style("components.html"),
          scripts='<script src="../design-system.js" defer></script>\n<script src="../video-player.js" defer></script>')


def p_dokument():
    body = """
      <section class="sec" style="margin-top:0">
        <div class="embed">
          <div class="embed__bar">
            <span class="nz-label">Corporate Identity · Fassung am Stück</span>
            <span class="nz-row">
              <a class="nz-btn nz-btn--sm nz-btn--secondary" href="../index.html" target="_blank" rel="noopener">Vollbild öffnen</a>
              <a class="nz-btn nz-btn--sm nz-btn--ghost" href="../index.html" download>Herunterladen</a>
            </span>
          </div>
          <iframe src="../index.html" title="nozilla Corporate Identity — Dokument" loading="lazy"></iframe>
        </div>
        <p class="nz-muted" style="margin-top:var(--nz-space-4);max-width:68ch">
          Dasselbe Material wie im Portal, nur als durchgehendes Dokument — praktisch zum
          Ausdrucken oder Weitergeben. Die einzelnen Kapitel stehen links in der Navigation.
        </p>
      </section>"""
    write("dokument.html", "CI-Dokument.", "Referenz",
          "Die vollständige Fassung als ein Dokument — zum Lesen, Drucken, Weitergeben.", body)


def p_print():
    body = """
      <section class="sec" style="margin-top:0" id="briefpapier"><h2>Briefpapier.</h2>
        <p class="lede">DIN A4 mit Falz- und Lochmarken, Adressfeld und Fußzeile für die
        Pflichtangaben. Im Browser öffnen und über „Drucken → Als PDF sichern“ ausgeben.</p>
        <div class="embed embed--sheet">
          <div class="embed__bar">
            <span class="nz-label">210 × 297 mm</span>
            <span class="nz-row">
              <a class="nz-btn nz-btn--sm nz-btn--secondary" href="briefpapier.html" target="_blank" rel="noopener">Vollbild</a>
              <a class="nz-btn nz-btn--sm nz-btn--primary" href="../project/assets/print/briefpapier.pdf" download>PDF laden</a>
            </span>
          </div>
          <iframe src="briefpapier.html" title="Briefpapier" loading="lazy"></iframe>
        </div>
      </section>
      <section class="sec" id="visitenkarte"><h2>Visitenkarte.</h2>
        <p class="lede">85 × 55 mm mit 3 mm Beschnitt. Grüner Balken und dunkle Rückseite laufen
        randabfallend; die Schnittmarke ist eine Hilfslinie und druckt nicht mit.</p>
        <div class="embed embed--sheet">
          <div class="embed__bar">
            <span class="nz-label">85 × 55 mm + 3 mm Beschnitt</span>
            <span class="nz-row">
              <a class="nz-btn nz-btn--sm nz-btn--secondary" href="visitenkarte.html" target="_blank" rel="noopener">Vollbild</a>
              <a class="nz-btn nz-btn--sm nz-btn--primary" href="../project/assets/print/visitenkarte.pdf" download>PDF laden</a>
            </span>
          </div>
          <iframe src="visitenkarte.html" title="Visitenkarte" loading="lazy"></iframe>
        </div>
      </section>
      <section class="sec"><h2>Vor dem Druck.</h2>
        <table class="tbl"><tbody>
          <tr><td><b>Ränder</b></td><td>Im Druckdialog auf „keine“ stellen, sonst skaliert der Browser.</td></tr>
          <tr><td><b>Hintergrundgrafiken</b></td><td>Einschalten — sonst fehlen Balken und dunkle Flächen.</td></tr>
          <tr><td><b>Farbe</b></td><td>Signal-Grün #00FF9C, Tinte 100 % K. Für Offset vorher Profil abstimmen.</td></tr>
          <tr><td><b>Papier</b></td><td>Ungestrichen, 100–120 g für Briefe, 300–350 g für Karten.</td></tr>
        </tbody></table>
      </section>"""
    write("print.html", "Print.", "Anwendung",
          "Briefpapier und Visitenkarte — Vorschau, PDF und die Einstellungen für den Druck.", body)


def parse_catalog():
    """Den erzeugten Katalog auslesen — icons.html bleibt unangetastet (CI prüft es)."""
    src = _read("icons.html")
    cats = []
    for m in re.finditer(r'<section class="grp" data-cat="([^"]+)">\s*<h2>(.*?)<span class="cnt">'
                         r'(\d+)</span></h2>(.*?)</section>', src, re.S):
        slug, label, body = m.group(1), m.group(2).strip(), m.group(4)
        items = re.findall(r'<figure class="ico" data-q="[^"]*">\s*'
                           r'<img src="project/assets/icons/(nz-[^"]+)\.svg"[^>]*/>\s*'
                           r'<figcaption><b>([^<]+)</b><span>([^<]*)</span>', body)
        if items:
            cats.append((slug, label, items))
    return cats


def inline_catalog_icon(fname):
    """Umriss auf currentColor, damit das Dark Theme trägt — Grün bleibt exakt."""
    with open(os.path.join(ASSETS, "icons", fname + ".svg")) as f:
        svg = f.read()
    # Nur die Strichfarbe wird ersetzt. Groesse kommt aus dem CSS
    # (.cat-cell svg) — die Wurzel traegt ohnehin nur ein viewBox.
    return (svg.replace('stroke="#000000"', 'stroke="currentColor"')
               .replace('stroke="#000"', 'stroke="currentColor"').strip())


def p_katalog():
    cats = parse_catalog()
    total = sum(len(i) for _, _, i in cats)
    chips = "".join(f'<button class="cat-chip" data-cat="{c}" aria-pressed="false">{l} '
                    f'<span style="opacity:.6">{len(i)}</span></button>' for c, l, i in cats)
    groups = []
    for c, label, items in cats:
        cells = "".join(
            f'<figure class="cat-cell" data-k="{esc((n + " " + meaning + " " + label).lower())}">'
            f'{inline_catalog_icon(f)}<b>{n}</b><small>{esc(meaning)}</small></figure>'
            for f, n, meaning in items)
        groups.append(f'<section class="cat-grp" id="cat-{c}" data-cat="{c}"><h3>{label} '
                      f'<span>{len(items)}</span></h3><div class="cat-grid">{cells}</div></section>')
    body = f"""
      <div class="cat-bar">
        <div class="nz-row">
          <input class="nz-input" id="catQ" type="search" placeholder="Nach Name oder Bedeutung suchen …"
                 style="max-width:340px" aria-label="Katalog durchsuchen"/>
          <button class="nz-btn nz-btn--sm nz-btn--secondary" id="catReset">Zurücksetzen</button>
          <span class="hit-count" id="catTally"></span>
        </div>
        <div class="cat-chips" role="group" aria-label="Kategorien">
          <button class="cat-chip" data-cat="all" aria-pressed="true">Alle {total}</button>{chips}
        </div>
      </div>
      <div id="catRoot">{"".join(groups)}</div>
      <p class="results__empty" id="catEmpty" hidden>Nichts gefunden — andere Schreibweise probieren?</p>
      <section class="sec"><h2>Herkunft.</h2>
        <p class="lede">{total} Motive aus dem freien Font-Awesome-Bestand, komplett neu gezeichnet
        im nozilla-Raster: 64 × 64, 4 px Strichstärke, rechtwinklige Enden. Keine fremden Pfaddaten.</p>
        <table class="tbl"><tbody>
          <tr><td><b>Signatur</b></td><td>Jedes Icon trägt unten rechts denselben 6 × 6 großen Signal-Grün-Punkt — wie die Wortmarke ihren Punkt am Wortende.</td></tr>
          <tr><td><b>Nicht dabei</b></td><td>Die 495 <code>brands</code>-Motive: fremde Logos sind markenrechtlich geschützt und im nozilla-Stil weder zulässig noch wiedererkennbar.</td></tr>
          <tr><td><b>Dateien</b></td><td><code>project/assets/icons/nz-*.svg</code> · Katalog auch als <a href="../icons.html">eigenständige Seite</a> und in <a href="../ICONS.md">ICONS.md</a>.</td></tr>
        </tbody></table>
      </section>"""
    write("katalog.html", "Icon-Katalog.", "Gestaltung",
          f"{total} Motive in {len(cats)} Kategorien — nach Name und Bedeutung durchsuchbar.", body)

    # Selbsttest: Beim Einbetten darf nichts von der Geometrie verloren gehen.
    # Ein frueherer Griff nach width/height hat hier saemtliche rect-Elemente
    # entwertet — inklusive der gruenen Signatur.
    out = open(os.path.join(OUT, "katalog.html")).read()
    signed = len(re.findall(r'<rect x="54" y="54" width="6" height="6" fill="#00FF9C"', out))
    if signed != total:
        raise SystemExit(f"katalog.html: {signed} von {total} Icons mit vollstaendiger Signatur")
    src_rects = sum(len(re.findall(r"<rect[^>]*width=", open(
        os.path.join(ASSETS, "icons", f + ".svg")).read()))
        for _, _, items in cats for f, _, _ in items)
    out_rects = len(re.findall(r"<rect[^>]*width=", out))
    if out_rects < src_rects:
        raise SystemExit(f"katalog.html: {src_rects - out_rects} rect-Elemente haben ihre Groesse verloren")

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    p_index(); p_grundlagen(); p_logo(); p_farbe(); p_typografie()
    p_icons(); p_katalog(); p_bilder(); p_menschen(); p_sprache()
    p_designsystem(); p_webelemente()
    p_print(); p_vorlagen(); p_downloads(); p_dokument()
    p_briefpapier(); p_visitenkarte()
    old = os.path.join(OUT, "komponenten.html")
    if os.path.exists(old):
        os.remove(old)
    pages = sorted(f for f in os.listdir(OUT) if f.endswith(".html"))
    print(f"{len(pages)} Seiten gebaut: {', '.join(pages)}")
