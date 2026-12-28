#!/usr/bin/env python3
"""CI-Profil: Farben, Schriften, Karten, Wortmarke und Claim eines Erscheinungsbilds an einer Stelle (PROFIL.md).

    python3 scripts/profil.py <profil.json>   ein Profil prüfen
    python3 scripts/profil.py <profil.json> --player <ordner>
                                              dazu das Stylesheet für den Video-Player auf der Webseite schreiben
    python3 scripts/profil.py --check         nozilla gegen VIDEO.json prüfen, dazu der Selbsttest

Alle Bausteine sind in den vier Farben von nozilla gezeichnet. Für ein anderes CI werden sie nicht umgebaut: Am Ende,
wenn die Bilder einer Szene fertig sind, tauscht `umfaerben` die Farben und Schriftnamen im SVG. Vorher setzt `einrichten`
die Maße der Schriften, damit Umbrüche und Breiten von Karten zur anderen Schrift passen. Linien und Schatten in den
Zeichnungen gehören zum Zeichenstil und bleiben, wie sie sind.
"""
import contextlib
import hashlib
import json
import os
import re
import shutil
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOZILLA = os.path.join(CI, "profil", "nozilla", "profil.json")
FARBEN = ("grund", "flaeche", "tinte", "akzent", "gedaempft")
SCHRIFTEN = {"titel": "Zilla Slab", "text": "Inter", "bezeichnung": "Space Mono"}      # so heißen sie in den Zeichnungen
BAUSTEINE = {"#FFFEE5": "grund", "#FFFFFF": "flaeche", "#000000": "tinte", "#00FF9C": "akzent"}
KONTRAST = 4.5           # Schrift auf ihrer Fläche, wie WCAG 2.2 AA für Text
HELL_AB = 0.75           # Leuchtdichte: Grund und Fläche sind hell, vorerst gibt es nur helle Gründe
DUNKEL_BIS = 0.08        # Tinte trägt große Flächen und muss dunkel sein
ABSTAND = 60             # so weit liegt der Akzent im RGB-Raum von allen anderen Farben
SCHATTEN_BIS, RADIUS_BIS = 24, 24
FILM_JE_WEB = 2          # Bildpunkte im Film (1920 breit) je Bildpunkt auf der Webseite (VIDEO.md, Maßstab)


class Fehler(Exception):
    pass


def rgb(hexwert):
    return tuple(int(hexwert[i:i + 2], 16) for i in (1, 3, 5))


def deckend(farbe, grund):
    """Farbe mit Deckkraft (#RRGGBBAA) auf einem Grund."""
    a = int(farbe[7:9], 16) / 255 if len(farbe) == 9 else 1
    return tuple(a * f + (1 - a) * g for f, g in zip(rgb(farbe), rgb(grund)))


def leuchtdichte(c):
    r, g, b = (x / 255 / 12.92 if x / 255 <= 0.04045 else ((x / 255 + 0.055) / 1.055) ** 2.4 for x in c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def kontrast(a, b):
    hell, dunkel = sorted((leuchtdichte(a), leuchtdichte(b)), reverse=True)
    return (hell + 0.05) / (dunkel + 0.05)


def _felder(d, soll, wo, fehler, kann=()):
    if not isinstance(d, dict):
        fehler.append(f"{wo}: fehlt")
        return False
    fehler.extend(f"{wo}: „{k}“ fehlt" for k in soll if k not in d)
    fehler.extend(f"{wo}: „{k}“ ist kein Feld eines Profils" for k in d if k not in soll and k not in kann)
    return all(k in d for k in soll)


def _pruefe_farben(f, fehler):
    schlecht = [k for k in FARBEN if not re.fullmatch(r"#[0-9a-fA-F]{6}" + ("([0-9a-fA-F]{2})?" if k == "gedaempft" else ""), str(f[k]))]
    if schlecht:
        fehler.extend(f"farben.{k}: „{f[k]}“ ist keine Farbe der Form #RRGGBB" for k in schlecht)
        return
    for k in ("grund", "flaeche"):
        if leuchtdichte(rgb(f[k])) < HELL_AB:
            fehler.append(f"farben.{k}: {f[k]} ist zu dunkel, vorerst gibt es nur helle Gründe")
    if leuchtdichte(rgb(f["tinte"])) > DUNKEL_BIS:
        fehler.append(f"farben.tinte: {f['tinte']} ist zu hell für Linien und große Flächen")
    for schrift, flaeche in (("tinte", "akzent"), ("gedaempft", "grund"), ("gedaempft", "flaeche")):
        k = kontrast(deckend(f[schrift], f[flaeche]), rgb(f[flaeche]))
        if k < KONTRAST:
            fehler.append(f"farben: {schrift} auf {flaeche} hat nur den Kontrast {k:.1f}, nötig sind {KONTRAST}")
    for k in ("grund", "flaeche", "tinte"):
        if sum((a - b) ** 2 for a, b in zip(rgb(f["akzent"]), rgb(f[k]))) ** 0.5 < ABSTAND:
            fehler.append(f"farben.akzent: {f['akzent']} ist von {k} kaum zu unterscheiden")


def lade(pfad):
    """Profil mit absoluten Pfaden und Prüfsumme („stand“). Bricht mit allen Fehlern auf einmal ab."""
    try:
        with open(pfad, encoding="utf-8") as fh:
            p = json.load(fh)
    except (OSError, ValueError) as e:
        raise Fehler(f"{pfad} lässt sich nicht lesen: {e}") from e
    fehler, ordner = [], os.path.dirname(os.path.abspath(pfad))

    def datei(angabe, wo, endungen):
        voll = os.path.normpath(os.path.join(ordner, str(angabe)))
        if not voll.lower().endswith(endungen):
            fehler.append(f"{wo}: „{angabe}“ ist keine Datei mit der Endung {' oder '.join(endungen)}")
        elif not os.path.isfile(voll):
            fehler.append(f"{wo}: Die Datei {angabe} fehlt")
        return voll

    if _felder(p, ("id", "name", "farben", "schriften", "karten", "wortmarke", "claim"), "Profil", fehler):
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", str(p["id"])):
            fehler.append(f"id: „{p['id']}“ besteht nicht nur aus Kleinbuchstaben, Ziffern und Bindestrichen")
        if _felder(p["farben"], FARBEN, "farben", fehler):
            _pruefe_farben(p["farben"], fehler)
        if _felder(p["schriften"], tuple(SCHRIFTEN), "schriften", fehler):
            for rolle, s in p["schriften"].items():
                zusatz = {"text": ("dateiFett",), "bezeichnung": ("sperrungEm",)}.get(rolle, ())
                if _felder(s, ("familie", "datei"), f"schriften.{rolle}", fehler, zusatz):
                    for k in ("datei", "dateiFett"):
                        if k in s:
                            s[k] = datei(s[k], f"schriften.{rolle}.{k}", (".ttf", ".otf"))
                    if re.search(r"[\"'<>;,&]", str(s["familie"])):
                        fehler.append(f"schriften.{rolle}.familie: „{s['familie']}“ enthält Satzzeichen")
            p["schriften"]["bezeichnung"].setdefault("sperrungEm", 0.12)
            if not 0 <= p["schriften"]["bezeichnung"]["sperrungEm"] <= 0.3:
                fehler.append("schriften.bezeichnung.sperrungEm: liegt nicht zwischen 0 und 0,3")
        if _felder(p["karten"], ("schatten", "radius"), "karten", fehler):
            for k, bis in (("schatten", SCHATTEN_BIS), ("radius", RADIUS_BIS)):
                if not isinstance(p["karten"][k], int) or not 0 <= p["karten"][k] <= bis:
                    fehler.append(f"karten.{k}: ist keine ganze Zahl zwischen 0 und {bis}")
        p["wortmarke"] = datei(p["wortmarke"], "wortmarke", (".svg", ".png"))
        if not isinstance(p["claim"], str):
            fehler.append("claim: ist kein Text (leer heißt: kein Claim)")
    if fehler:
        raise Fehler(f"{pfad}:\n    " + "\n    ".join(fehler))
    # Reihenfolge wie im VideoStudio (src/shared/explainerProfile.ts, profileFiles), beide vergleichen den Stand
    summe = hashlib.sha256(open(pfad, "rb").read())
    s = p["schriften"]
    for d in (s["titel"]["datei"], s["text"]["datei"], *([s["text"]["dateiFett"]] if "dateiFett" in s["text"] else []), s["bezeichnung"]["datei"], p["wortmarke"]):
        summe.update(open(d, "rb").read())
    p["stand"] = summe.hexdigest()[:16]
    return p


# ---------------------------------------------------------------- Schriftmaße

def _schrift(pfad):
    from fontTools.ttLib import TTFont
    f = TTFont(pfad)
    return f, f.getBestCmap(), 1000 / f["head"].unitsPerEm


def vorschub(pfad, zeichen):
    """Vorschubbreite je Zeichen in em; ein Zeichen, das die Schrift nicht hat, fehlt."""
    f, belegt, e = _schrift(pfad)
    return {z: round(f["hmtx"][belegt[ord(z)]][0] * e / 1000, 4) for z in zeichen if ord(z) in belegt}


def umrisse(pfad, zeichen):
    """Umriss je Zeichen für die Stichworte der Blasen, wie project/fonts/zilla-slab-bold-umrisse.json."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    f, belegt, e = _schrift(pfad)
    satz, aus = f.getGlyphSet(), {}
    for z in zeichen:
        if ord(z) in belegt:
            stift = SVGPathPen(satz, ntos=lambda x: str(round(x)))
            satz[belegt[ord(z)]].draw(TransformPen(stift, (e, 0, 0, -e, 0, 0)))
            aus[z] = [round(f["hmtx"][belegt[ord(z)]][0] * e), stift.getCommands()]
    return aus


@contextlib.contextmanager
def browser(p):
    """Solange der Block läuft, zeichnet effekt-bilder.mjs Spezialeffekte mit den Schriften des Profils und färbt ihre
    Rasterbilder um. Es erfährt davon über die Umgebung (EFFEKTE_PROFIL), auch durch andere Skripte hindurch."""
    s, alt = p["schriften"], os.environ.get("EFFEKTE_PROFIL")
    with tempfile.TemporaryDirectory(prefix="profil-") as ordner:
        auftrag = os.path.join(ordner, "browser.json")
        with open(auftrag, "w", encoding="utf-8") as fh:
            json.dump({"farben": abbildung(p), "schriften": [
                ["Space Mono", 700, s["bezeichnung"]["datei"]], ["Zilla Slab", 700, s["titel"]["datei"]],
                ["Inter", 400, s["text"]["datei"]], ["Inter", 600, s["text"].get("dateiFett", s["text"]["datei"])]]}, fh)
        os.environ["EFFEKTE_PROFIL"] = auftrag
        try:
            yield
        finally:
            if alt is None:
                del os.environ["EFFEKTE_PROFIL"]
            else:
                os.environ["EFFEKTE_PROFIL"] = alt


@contextlib.contextmanager
def einrichten(kamera, p):
    """Rechnet, solange der Block läuft, build-kamera mit den Schriftmaßen und Karten des Profils. Danach gilt wieder nozilla."""
    s, blasen = p["schriften"], kamera.BL
    alt = kamera.SCHRIFT, kamera.breite_bezeichnung, dict(blasen._UMRISSE), kamera.BLATT["schatten"], kamera.KARTE["schatten"]
    zeichen = list(alt[0]["inter_regular_em"])
    schild, sperrung = vorschub(s["bezeichnung"]["datei"], zeichen), s["bezeichnung"]["sperrungEm"]
    unbekannt = max(alt[0]["unbekannt_em"], *(schild.get(z, 0) for z in "MW"))

    def breite_bezeichnung(t, px):
        return sum(schild.get(z, unbekannt) + sperrung for z in t.replace("*", "").upper()) * px

    def setze(schrift, bezeichnung, formen, blatt, karte):
        kamera.SCHRIFT, kamera.breite_bezeichnung = schrift, bezeichnung
        blasen._UMRISSE.clear()
        blasen._UMRISSE.update(formen)
        kamera.BLATT["schatten"], kamera.KARTE["schatten"] = blatt, karte
        kamera.F.einrichten(kamera.EINBLENDUNG["formen"], kamera.BLATT["kante"], kamera.WECHSEL_BILDER,
                            kamera.breite_text, kamera.breite_bezeichnung, kamera.breite_anzeige)

    mass = {**alt[0], "inter_regular_em": vorschub(s["text"]["datei"], zeichen),
            "zilla_slab_bold_em": vorschub(s["titel"]["datei"], zeichen)}
    setze(mass, breite_bezeichnung, umrisse(s["titel"]["datei"], alt[2]), p["karten"]["schatten"], p["karten"]["schatten"])
    try:
        with browser(p):
            yield
    finally:
        setze(*alt)


# ---------------------------------------------------------------- Farben

def abbildung(p):
    """Die Farben eines Rasterbilds, auch alle Zwischentöne an Kanten: je Kanal [r, g, b, fest] für Werte von 0 bis 255.
    Papier, Weiß, Schwarz und Grün legen genau eine affine Abbildung fest."""
    neu = {k: rgb(p["farben"][k]) for k in ("grund", "flaeche", "tinte", "akzent")}
    aus = []
    for k in range(3):
        fest = neu["tinte"][k]
        papier, weiss, gruen = (neu[n][k] - fest for n in ("grund", "flaeche", "akzent"))
        # r + g + b = weiss/255, r + 254/255 g + 229/255 b = papier/255, g + 156/255 b = gruen/255
        # erste minus zweite: g/255 + 26 b/255 = (weiss - papier)/255
        b = ((weiss - papier) - gruen / 255) / (26 - 156 / 255)
        g = gruen / 255 - 156 / 255 * b
        aus.append([weiss / 255 - g - b, g, b, fest])
    return aus


_MASKE = re.compile(r"<mask\b.*?</mask>", re.S)
_FARBE = re.compile(r"((?<![\w-])(?:fill|stroke|stop-color|flood-color|lighting-color|color)\s*(?:=\s*[\"']|:)\s*)"
                    r"(#[0-9a-fA-F]{6}(?![0-9a-fA-F])|#[0-9a-fA-F]{3}(?![0-9a-fA-F])|black\b|white\b|rgb\([^)]*\))")
_INHALT = re.compile(r"^(<svg\b[^>]*>)(.*)(</svg>)$", re.S)
_NUR_RASTER = re.compile(r"\s*<image\b[^>]*/>\s*", re.S)
_FAMILIE = re.compile(r"(font-family\s*(?:=\s*|:\s*))(\"[^\"]*\"|'[^']*'|[^;\"'}<]+)")


def _lang(farbe):
    if farbe.startswith("rgb("):
        werte = [int(float(x)) for x in re.findall(r"[\d.]+", farbe)[:3]]
        return "#%02X%02X%02X" % tuple(werte)
    farbe = {"black": "#000000", "white": "#FFFFFF"}.get(farbe, farbe).upper()
    return "#" + "".join(2 * z for z in farbe[1:]) if len(farbe) == 4 else farbe


def umfaerben(svg, p, fremde=None):
    """Ein fertiges Bild (<svg …>…</svg>) in den Farben und Schriften des Profils. In Masken bleiben Schwarz und Weiß,
    dort sind sie Maß für die Deckung und keine Farbe. Eine Farbe außerhalb der vier bleibt und kommt in die Menge `fremde`."""
    farben, tinte = p["farben"], p["farben"]["tinte"]

    def farbe(m):
        lang = _lang(m[2])
        if lang in BAUSTEINE:
            return m[1] + farben[BAUSTEINE[lang]]
        if fremde is not None:
            fremde.add(lang)
        return m[0]

    def familie(m):
        # Ein Name wie „Source Sans 3“ gilt in CSS nur in Anführungszeichen; im Attribut font-family="…" gehören die äußeren zum XML
        attribut = "=" in m[1]

        def name(n):
            neu = p["schriften"][next(r for r, a in SCHRIFTEN.items() if a == n[0])]["familie"]
            davor = m[2][:n.start()]
            steht = davor[-1:] in "'\"" and davor != "" and not (attribut and len(davor) == 1)
            if steht or not re.search(r"(^|\s)[^\s\w]|(^|\s)\d", neu):
                return neu
            return f"'{neu}'"
        return m[1] + re.sub("|".join(SCHRIFTEN.values()), name, m[2])

    def stueck(t):
        return _FAMILIE.sub(familie, _FARBE.sub(farbe, t))

    aus, ab = [], 0
    for m in _MASKE.finditer(svg):
        # Formen ohne eigene Füllung erben jetzt die Tinte, in der Maske sollen sie schwarz bleiben
        aus += [stueck(svg[ab:m.start()]), re.sub(r"^<mask\b(?![^>]*\sfill=)", '<mask fill="#000000" color="#000000"', m[0])]
        ab = m.end()
    aus.append(stueck(svg[ab:]))
    # Formen ohne eigene Füllung sind schwarz: Sie erben die Tinte aus einer Gruppe um das ganze Bild. Ein Bild, das nur
    # aus einem Rasterbild besteht, behält seine Form, daran erkennt es das VideoStudio.
    return _INHALT.sub(lambda m: m[0] if _NUR_RASTER.fullmatch(m[2]) else f'{m[1]}<g fill="{tinte}" color="{tinte}">{m[2]}</g>{m[3]}', "".join(aus))


# ---------------------------------------------------------------- Player auf der Webseite
def player_css(p):
    """Stylesheet zu video-player.css und die Schriftdateien dazu ({Name im Ordner: Quelle}).

    Gilt für `<figure class="nz-player" data-nz-profil="<id>">`, deshalb verträgt eine Seite mehrere Profile. Die Schriften
    heißen nach dem Profil und stoßen nicht mit gleichnamigen der Webseite zusammen."""
    f, s, dateien, gesichter = p["farben"], p["schriften"], {}, []

    def schrift(name, datei, gewicht):
        endung = os.path.splitext(datei)[1].lower()
        ziel = f"{p['id']}-{len(dateien) + 1}{endung}"
        dateien[ziel] = datei
        art = {".ttf": "truetype", ".otf": "opentype"}[endung]
        gesichter.append(f'@font-face {{ font-family: "{name}"; src: url("{ziel}") format("{art}"); font-weight: {gewicht}; font-display: swap; }}')

    text, bezeichnung = f"{p['id']} Text", f"{p['id']} Bezeichnung"
    fett = s["text"].get("dateiFett")
    schrift(text, s["text"]["datei"], "1 599" if fett else "1 1000")
    if fett:
        schrift(text, fett, "600 1000")
    schrift(bezeichnung, s["bezeichnung"]["datei"], "1 1000")
    werte = {
        "--nz-c-paper": f["grund"], "--nz-surface": f["flaeche"], "--nz-text": f["tinte"], "--nz-line": f["tinte"],
        "--nz-shadow-color": f["tinte"], "--nz-signal": f["akzent"], "--nz-focus": f["akzent"],
        "--nz-player-ink": f["tinte"], "--nz-player-light": f["flaeche"],
        "--nz-player-shadow": f"{p['karten']['schatten'] / FILM_JE_WEB:g}px", "--nz-player-radius": f"{p['karten']['radius'] / FILM_JE_WEB:g}px",
        "--nz-player-font": f'"{text}"', "--nz-player-label": f'"{bezeichnung}"', "--nz-player-spacing": f"{s['bezeichnung']['sperrungEm']:g}em",
    }
    kopf = f"/* Video-Player im CI-Profil „{p['id']}“, Stand {p['stand']}. Erzeugt von scripts/profil.py --player, nicht von Hand ändern. */"
    regel = "\n".join([f'.nz-player[data-nz-profil="{p["id"]}"] {{', *(f"  {k}: {w};" for k, w in werte.items()), "}"])
    return "\n".join([kopf, *gesichter, regel]) + "\n", dateien


def schreibe_player(p, ordner):
    css, dateien = player_css(p)
    os.makedirs(ordner, exist_ok=True)
    for ziel, quelle in dateien.items():
        shutil.copyfile(quelle, os.path.join(ordner, ziel))
    pfad = os.path.join(ordner, f"player-{p['id']}.css")
    with open(pfad, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(css)
    return pfad, len(dateien)


# ---------------------------------------------------------------- Prüfung

def selbsttest():
    falsch = []
    n = lade(NOZILLA)
    video = json.load(open(os.path.join(CI, "VIDEO.json"), encoding="utf-8"))
    f, s = video["farben"], video["schrift"]
    for wo, hier, dort in (
            ("grund", n["farben"]["grund"], f["papier"]), ("flaeche", n["farben"]["flaeche"], f["weiss"]),
            ("tinte", n["farben"]["tinte"], f["tinte"]), ("akzent", n["farben"]["akzent"], f["gruen"]),
            ("gedaempft", n["farben"]["gedaempft"], f["gedaempftHex"]),
            ("schatten", n["karten"]["schatten"], video["schatten"]["versatz"]), ("radius", n["karten"]["radius"], video["radius"]),
            ("sperrungEm", n["schriften"]["bezeichnung"]["sperrungEm"], s["bezeichnung"]["sperrungEm"]),
            *((r, n["schriften"][r]["familie"], s[r]["familie"]) for r in SCHRIFTEN)):
        if hier != dort:
            falsch.append(f"nozilla: {wo} ist {hier}, in VIDEO.json steht {dort}")
    # Die gemessenen Schriftmaße des CI kommen aus der Schriftdatei genauso heraus
    ordner = os.path.join(CI, "project", "fonts")
    mass = json.load(open(os.path.join(ordner, "zeichenbreiten.json"), encoding="utf-8"))
    for rolle, feld in (("text", "inter_regular_em"), ("titel", "zilla_slab_bold_em")):
        neu = vorschub(n["schriften"][rolle]["datei"], mass[feld])
        anders = [z for z, b in mass[feld].items() if abs(neu.get(z, 0) - b) > 0.002]
        if anders:
            falsch.append(f"{feld}: andere Breite für {' '.join(anders)}")
    alt = json.load(open(os.path.join(ordner, "zilla-slab-bold-umrisse.json"), encoding="utf-8"))["zeichen"]
    if umrisse(n["schriften"]["titel"]["datei"], alt) != alt:
        falsch.append("Umrisse der Titelschrift weichen von zilla-slab-bold-umrisse.json ab")
    # Umfärben: vier Farben in jeder Schreibweise, Maske unberührt, Kennungen und Verweise bleiben
    p = {**n, "farben": {"grund": "#F0F4FF", "flaeche": "#FFFFFE", "tinte": "#102030", "akzent": "#FFB000", "gedaempft": "#102030A8"},
         "schriften": {r: {**x, "familie": f"Probe {r}"} for r, x in n["schriften"].items()}}
    ein = ('<svg xmlns="x"><mask id="m"><rect fill="#fff"/><path d=""/></mask><path fill="#000" stroke="#FFFEE5" mask="url(#fff)"/>'
           '<g style="fill:#00ff9c;stroke: rgb(0, 0, 0)" id="fill"><text font-family="Zilla Slab, serif">#000</text></g><path fill="#BEB"/><path fill="none"/></svg>')
    soll = ('<svg xmlns="x"><g fill="#102030" color="#102030"><mask fill="#000000" color="#000000" id="m"><rect fill="#fff"/><path d=""/></mask>'
            '<path fill="#102030" stroke="#F0F4FF" mask="url(#fff)"/><g style="fill:#FFB000;stroke: #102030" id="fill">'
            '<text font-family="Probe titel, serif">#000</text></g><path fill="#BEB"/><path fill="none"/></g></svg>')
    fremde = set()
    if (ist := umfaerben(ein, p, fremde)) != soll or fremde != {"#BBEEBB"}:
        falsch.append(f"Umfärben: {ist}, fremde Farben {fremde}")
    ziffer = {**p, "schriften": {**p["schriften"], "text": {**p["schriften"]["text"], "familie": "Probe Sans 3"}}}
    for ein, soll in (('font-family="Inter, serif"', "font-family=\"'Probe Sans 3', serif\""), ('style="font-family:Inter"', "style=\"font-family:'Probe Sans 3'\""),
                      ("font-family:'Inter';", "font-family:'Probe Sans 3';"), ('font-family:"Inter";', 'font-family:"Probe Sans 3";')):
        if (ist := umfaerben(f"<a {ein}/>", ziffer)) != f"<a {soll}/>":
            falsch.append(f"Schriftname mit Ziffer: aus {ein} wird {ist}")
    for alt_, rolle in BAUSTEINE.items():
        c = [round(sum(a * x for a, x in zip(z, (*rgb(alt_), 1)))) for z in abbildung(p)]
        if tuple(c) != rgb(p["farben"][rolle]):
            falsch.append(f"Rasterbild: aus {alt_} wird {c} statt {p['farben'][rolle]}")
    # Player: nozilla ergibt die Vorgaben aus video-player.css; nur die Schriften heißen anders, und der Fokus hat dort ein dunkleres Grün
    vorgaben = dict(re.findall(r"var\((--nz-[a-z-]+), ([^()]+)\)", open(os.path.join(CI, "video-player.css"), encoding="utf-8").read()))
    for k, w in re.findall(r"(--nz-[a-z-]+): ([^;]+);", player_css(lade(NOZILLA))[0]):
        if k not in vorgaben:
            falsch.append(f"Player: video-player.css kennt {k} nicht")
        elif k not in ("--nz-player-font", "--nz-player-label", "--nz-focus") and w != re.sub(r"^\.", "0.", vorgaben[k]):
            falsch.append(f"Player: {k} ist {w}, die Vorgabe in video-player.css {vorgaben[k]}")
    # Prüfung: Jeder Fehler wird gemeldet
    with tempfile.TemporaryDirectory() as tmp:
        for aendern, wort in ((lambda d: d["farben"].update(grund="#203040"), "hell"), (lambda d: d["farben"].update(tinte="#8899AA"), "zu hell"),
                              (lambda d: d["farben"].update(akzent="#0A2A5A"), "Kontrast"), (lambda d: d["farben"].update(akzent="#FFFFF0"), "unterscheiden"),
                              (lambda d: d["karten"].update(radius=80), "radius"), (lambda d: d.update(intro="x.mp4"), "kein Feld"),
                              (lambda d: d["schriften"]["titel"].update(datei="fehlt.ttf"), "fehlt"), (lambda d: d.pop("claim"), "claim")):
            d = json.load(open(NOZILLA, encoding="utf-8"))
            for x in d["schriften"].values():
                x.update({k: os.path.join(os.path.dirname(NOZILLA), v) for k, v in x.items() if k.startswith("datei")})
            d["wortmarke"] = os.path.join(os.path.dirname(NOZILLA), d["wortmarke"])
            aendern(d)
            pfad = os.path.join(tmp, "profil.json")
            json.dump(d, open(pfad, "w", encoding="utf-8"))
            try:
                lade(pfad)
                falsch.append(f"Prüfung lässt einen Fehler durch: {wort}")
            except Fehler as e:
                if wort not in str(e):
                    falsch.append(f"Prüfung nennt „{wort}“ nicht: {e}")
    if falsch:
        print("✗ CI-Profil:\n  " + "\n  ".join(falsch))
        sys.exit(1)
    print("✓ CI-Profil: nozilla wie VIDEO.json, Schriftmaße, Umfärben, Rasterbilder und Prüfung")


def main():
    if sys.argv[1:] == ["--check"]:
        return selbsttest()
    player = sys.argv[3] if len(sys.argv) == 4 and sys.argv[2] == "--player" else None
    if (len(sys.argv) != 2 and not player) or sys.argv[1].startswith("-"):
        print(__doc__.strip())
        sys.exit(2)
    try:
        p = lade(sys.argv[1])
    except Fehler as e:
        print(f"✗ {e}")
        sys.exit(1)
    for rolle, s in p["schriften"].items():
        for datei in (s[k] for k in ("datei", "dateiFett") if k in s):
            f = _schrift(datei)[0]
            namen = {f["name"].getDebugName(n) for n in (1, 16)} - {None}
            fehlt = "".join(z for z in "ÄÖÜäöüß„“–·…€" if ord(z) not in f.getBestCmap())
            if s["familie"] not in namen:
                print(f"· {rolle}: Die Datei {os.path.basename(datei)} heißt {' oder '.join(sorted(namen))}, nicht „{s['familie']}“; in Word und PDF zählt der Name in der Datei")
            if fehlt:
                print(f"· {rolle}: {os.path.basename(datei)} hat diese Zeichen nicht: {' '.join(fehlt)}")
    f = p["farben"]
    print(f"✓ {p['name']} ({p['id']}, Stand {p['stand']})")
    for a, b in (("tinte", "grund"), ("tinte", "akzent"), ("gedaempft", "grund")):
        print(f"    Kontrast {a} auf {b}: {kontrast(deckend(f[a], f[b]), rgb(f[b])):.1f}")
    if player:
        pfad, schriften = schreibe_player(p, player)
        print(f"✓ Player: {pfad}, dazu {schriften} Schriftdateien; einbinden nach PROFIL.md, „Player auf der Webseite“")


if __name__ == "__main__":
    main()
