"""Sprech- und Gedankenblasen der Hausfigur (FIGUR.md, „Sprech- und Gedankenblasen“,
entschieden am 24. 12. 2026).

Eine Blase gehört zum Menschen, deshalb ist sie rund wie die Figur. Wer spricht,
hat ein Oval mit Zipfel zum Mund; wer denkt, eine Wolke, die an zwei Kreisen über
der Stirn hängt. Jede Blase ist eine geschlossene Form mit einem durchgehenden
Umriss. scripts/build-ausdruck.py setzt sie an den Kopf, Namen dort:

    spricht-frage, spricht-ausruf, spricht-haken, spricht-kreuz, spricht-zeilen
    denkt-frage, denkt-punkte

In einer Szene (scripts/build-kamera.py, Felder „sagt“ und „denkt“) kommen dazu ein
Stichwort und ein Zeichen aus dem Zeichensatz: spricht-text:Ab Montag!,
denkt-bild:icon-calendar.

Die Zeichen in der Blase sind Flächen und wachsen mit dem Maß der Figur, der
Umriss bleibt ein Strich wie der Umriss der Figur. Auch ein Stichwort ist Fläche:
Seine Buchstaben sind die Umrisse aus project/fonts/zilla-slab-bold-umrisse.json.
"""
import json
import math
import os

from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

ARTEN = {"spricht": "Sprechblase", "denkt": "Gedankenblase"}
INHALTE = {
    "frage": "Fragezeichen", "ausruf": "Ausrufezeichen", "haken": "Häkchen (grün möglich)",
    "kreuz": "Kreuz", "punkte": "drei Punkte", "zeilen": "drei Zeilen (spricht, der Wortlaut zählt nicht)",
}
MASS = {"spricht": (44, 38), "denkt": (52, 44)}      # Breite und Höhe im Maß 1,0
HAND_R = 10                                          # Fäustling mit Daumen, vom Handgelenk aus
STRICH_ZEICHEN = 2.6                                 # Strich eines Zeichens in der Blase im Maß 1,0
SCHRIFT, ZEILE = 15, 1.12                            # Stichwort: Schriftgröße im Maß 1,0, Zeilenabstand
VERSAL = 0.65                                        # Höhe der Großbuchstaben in em
EINZEILIG = 84                                       # breiter wird ein Stichwort umbrochen, höchstens zwei Zeilen
BILD = 26                                            # Kante eines Zeichens aus dem Zeichensatz
POLSTER = {"spricht": (30, 21), "denkt": (38, 27)}   # um Stichwort und Bild, beide Seiten zusammen
WOERTER = 3                                          # so viele Wörter hat ein Stichwort höchstens
ZEICHENBLASE = {"?": "frage", "!": "ausruf", "…": "punkte", "✓": "haken", "✗": "kreuz"}
_UMRISSE = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "project",
                                       "fonts", "zilla-slab-bold-umrisse.json"), encoding="utf-8"))["zeichen"]


def _teile(name):
    """(Art, Inhalt); der Inhalt ist ein Name aus INHALTE, „text:…“ oder „bild:…“."""
    art, _, was = name.partition("-")
    return (art, was) if art in ARTEN and (was in INHALTE or was.startswith(("text:", "bild:"))) else None


def ist_blase(name):
    return _teile(name) is not None


def name_von(art, inhalt):
    """Name der Blase zu dem, was eine Szene unter „sagt“ oder „denkt“ nennt: ein Zeichen (? ! … ✓ ✗),
    „zeilen“, ein Name aus dem Zeichensatz (icon-…, nz-…) oder ein Stichwort."""
    if not isinstance(inhalt, str) or not inhalt.strip():
        raise ValueError("eine Blase braucht einen Inhalt")
    if inhalt in ZEICHENBLASE or inhalt == "zeilen":
        return f"{art}-{ZEICHENBLASE.get(inhalt, inhalt)}"
    if inhalt.startswith(("icon-", "nz-")):
        return f"{art}-bild:{inhalt}"
    if len(inhalt.split()) > WOERTER:
        raise ValueError(f"„{inhalt}“ hat mehr als {WOERTER} Wörter; ganze Sätze stehen nie im Bild")
    fremd = sorted({z for z in inhalt if z not in _UMRISSE})
    if fremd:
        raise ValueError(f"„{inhalt}“: {' '.join(fremd)} gibt es in der Schrift der Blase nicht")
    return f"{art}-text:{inhalt}"


def ist_text(name):
    return _teile(name)[1].startswith("text:")


def inhalt(name):
    """Was in der Blase steht, für Meldungen."""
    was = _teile(name)[1]
    return INHALTE.get(was) or was.partition(":")[2]


def vereint(geo):
    return unary_union(geo["formen"])


def _breite(text):
    return sum(_UMRISSE[z][0] for z in text) / 1000 * SCHRIFT


def _zeilen(text):
    """Ein Stichwort in einer Zeile oder, wenn es breit ist, an der besten Stelle in zwei."""
    w = text.split()
    if len(w) < 2 or _breite(" ".join(w)) <= EINZEILIG:
        return [" ".join(w)]
    return min(([" ".join(w[:i]), " ".join(w[i:])] for i in range(1, len(w))),
               key=lambda z: max(map(_breite, z)))


def mass(art, was):
    """Breite und Höhe der Blase im Maß 1,0."""
    w0, h0 = MASS[art]
    if was in INHALTE:
        return w0, h0
    px, py = POLSTER[art]
    if was.startswith("bild:"):
        return max(w0, BILD + px * 0.8), BILD + py
    z = _zeilen(was[5:])
    return max(w0, max(map(_breite, z)) + px), max(h0, (VERSAL + ZEILE * (len(z) - 1)) * SCHRIFT + py)


def _oval(cx, cy, w, h, n=2.5, m=120):
    s = lambda v: math.copysign(abs(v) ** (2 / n), v)
    return Polygon([(cx + w / 2 * s(math.cos(t)), cy + h / 2 * s(math.sin(t)))
                    for t in (2 * math.pi * i / m for i in range(m))])


def _wolke(cx, cy, w, h):
    """Gleich große Bögen in gleichem Abstand auf einem Oval, ein Umriss."""
    r = 0.29 * h
    mitte = _oval(cx, cy, w - 2 * r, h - 2 * r, 2.2)
    ring = mitte.exterior
    n = max(7, round(ring.length / (1.4 * r)))
    kreise = [Point(ring.interpolate((i + 0.5) / n, normalized=True)).buffer(r, 24) for i in range(n)]
    return Polygon(unary_union(kreise + [mitte]).exterior)


def _kurve(p, c, q, m=10):
    return [tuple((1 - t) ** 2 * p[i] + 2 * t * (1 - t) * c[i] + t * t * q[i] for i in (0, 1))
            for t in (j / m for j in range(m + 1))]


def _zipfel(fx, cy, h, ziel, sx, k):
    """Der Zipfel vom Oval (bei fx) zum Mund, leicht geschwungen, am Ende spitz."""
    fy = cy + h * 0.30
    dx, dy = ziel[0] - fx, ziel[1] - fy
    lang = math.hypot(dx, dy)
    nx, ny = -dy / lang, dx / lang
    hb, b = 5.2 * k, -sx * 2.2 * k
    mx, my = (fx + ziel[0]) / 2, (fy + ziel[1]) / 2
    hin = _kurve((fx + nx * hb, fy + ny * hb), (mx + nx * (hb * 0.55 + b), my + ny * (hb * 0.55 + b)), ziel)
    her = _kurve(ziel, (mx - nx * (hb * 0.55 - b), my - ny * (hb * 0.55 - b)), (fx - nx * hb, fy - ny * hb))
    return Polygon(hin + her[1:]).buffer(0)


def _kette(koerper, ziel, innen, k):
    """Zwei Kreise zwischen Stirn und Wolke, der kleine am Kopf."""
    schnitt = LineString([ziel, innen]).intersection(koerper)
    x1, y1 = min(schnitt.coords, key=lambda p: math.dist(p, ziel))
    lang = math.dist(ziel, (x1, y1))
    ux, uy = (x1 - ziel[0]) / lang, (y1 - ziel[1]) / lang
    r1, r2 = 2.3 * k, 3.9 * k
    luft = max((lang - 2 * r1 - 2 * r2) / 2, 0)
    return [Point(ziel[0] + ux * d, ziel[1] + uy * d).buffer(r, 16) for r, d in ((r1, r1), (r2, 2 * r1 + luft + r2))]


def _zeichen(was, cx, cy, k):
    """Das Zeichen als Fläche, Mittelpunkt (cx, cy)."""
    s, w = 1.08 * k, STRICH_ZEICHEN * k
    zug = lambda *p: LineString([(cx + x * s, cy + y * s) for x, y in p]).buffer(w / 2, cap_style="flat", join_style="mitre")
    punkt = lambda x, y: box(cx + x * s - 0.72 * w, cy + y * s - 0.72 * w, cx + x * s + 0.72 * w, cy + y * s + 0.72 * w)
    if was == "frage":
        return [zug((-4.5, -5), (-4.5, -10), (4.5, -10), (4.5, -2), (0, 0), (0, 3.5)), punkt(0, 8.5)]
    if was == "ausruf":
        return [zug((0, -10.5), (0, 3.5)), punkt(0, 8.5)]
    if was == "punkte":
        return [punkt(x, 0) for x in (-7, 0, 7)]
    if was == "haken":
        return [zug((-6, 0), (-1.5, 4.5), (6.5, -5))]
    if was == "kreuz":
        return [unary_union([zug((-6, -6), (6, 6)), zug((-6, 6), (6, -6))])]
    return [zug((-9, y), (x, y)) for x, y in ((9, -6), (9, 0), (2, 6))]


def _lage(art, was, hx, hy, hr, sx, oben, luft):
    """Zielpunkt am Kopf, Mitte und Maß der Blase und die Stelle, an der Zipfel oder Kette
    ansetzen. oben: über dem Scheitel statt neben dem Kopf."""
    k = hr / 15.5
    w, h = (v * k for v in mass(art, was))
    if oben:
        ziel = (hx + sx * 0.25 * hr, hy - 1.28 * hr - luft)
        cx, cy = ziel[0] + sx * 0.22 * w, ziel[1] - (17 if art == "denkt" else 14) * k - h / 2
        return ziel, (cx, cy), (w, h), cx - sx * w * (0.24 if art == "spricht" else 0.22)
    # neben dem Kopf setzt der Zipfel bei jeder Breite gleich nah am Kopf an
    innen = lambda anteil: (w - MASS[art][0] * k) / 2 + anteil * MASS[art][0] * k
    if art == "spricht":
        cx = hx + sx * (hr + w / 2)
        return (hx + sx * 1.38 * hr, hy), (cx, hy - 1.1 * hr - h / 2 - luft), (w, h), cx - sx * innen(0.24)
    cx = hx + sx * (1.1 * hr + w / 2)
    return (hx + sx * 0.98 * hr, hy - hr - luft), (cx, hy - 2.0 * hr - h / 2 - luft), (w, h), cx - sx * innen(0.22)


def geometrie(name, hx, hy, hr, sx, oben=False, luft=0.0):
    """Die Blase `name` am Kopf (hx, hy, Radius hr) auf der Seite sx (1 rechts, −1 links):
    dict mit Formen, Mitte, Ziel (Spitze des Zipfels) und Maß k. luft: so weit stehen Haar
    oder Hut über den Kopf hinaus."""
    art, was = _teile(name)
    k = hr / 15.5
    ziel, (cx, cy), (w, h), fx = _lage(art, was, hx, hy, hr, sx, oben, luft)
    if art == "spricht":
        formen = [_oval(cx, cy, w, h).union(_zipfel(fx, cy, h, ziel, sx, k))]
    else:
        koerper = _wolke(cx, cy, w, h)
        formen = _kette(koerper, ziel, (fx, cy), k) + [koerper]
    return {"art": art, "was": was, "formen": formen, "mitte": (cx, cy), "ziel": ziel, "k": k}


def frei(geo, haende):
    """Liegt keine Hand (Handgelenke in haende) unter der Blase?"""
    hand = unary_union([Point(p).buffer(HAND_R * geo["k"]) for p in haende])
    return not any(g.intersects(hand) for g in geo["formen"])


def _stufen(geo, e):
    """Formen und Größe des Inhalts beim Anteil e (0 … 1) des Wachsens: Die Sprechblase wächst
    aus der Spitze ihres Zipfels, der Gedanke Kreis für Kreis, zuletzt die Wolke."""
    if e >= 1:
        return geo["formen"], 1.0, geo["ziel"]
    if geo["art"] == "spricht":
        return [affinity.scale(g, e, e, origin=geo["ziel"]) for g in geo["formen"]], e, geo["ziel"]
    klein, gross, wolke = geo["formen"]
    teil = lambda von, bis: min(max((e - von) / (bis - von), 0.0), 1.0)
    ursprung = gross.centroid.coords[0]
    u = teil(0.45, 1.0)
    formen = [affinity.scale(g, t, t, origin="centroid") for g, t in ((klein, teil(0, 0.3)), (gross, teil(0.2, 0.6))) if t > 0]
    return formen + ([affinity.scale(wolke, u, u, origin=ursprung)] if u > 0 else []), u, ursprung


def zeichne_geometrie(geo, f, tinte, flaeche, signal, umriss, gruen=False, e=1.0, bild=None):
    """SVG einer Blase. e: Anteil des Wachsens. bild(name): SVG eines Zeichens aus dem Zeichensatz."""
    formen, u, o = _stufen(geo, e)
    k, was = geo["k"] * u, geo["was"]
    mitte = tuple(o[i] + (geo["mitte"][i] - o[i]) * u for i in (0, 1))

    def pfad(g):
        p = g.simplify(0.04 * geo["k"]).exterior.coords[:-1]
        return "M" + " L".join(f"{f(x)},{f(y)}" for x, y in p) + " Z"

    s = "".join(f'<path d="{pfad(g)}" fill="{flaeche}" stroke="{tinte}" stroke-width="{f(umriss)}" stroke-linejoin="round"/>'
                for g in formen)
    if u < 0.08:                         # so klein ist der Inhalt nur ein Fleck
        return s
    if was.startswith("text:"):
        m, zeilen = SCHRIFT * k / 1000, _zeilen(was[5:])
        y = mitte[1] + (VERSAL - ZEILE * (len(zeilen) - 1)) * SCHRIFT * k / 2
        for z in zeilen:
            x = mitte[0] - _breite(z) * k / 2
            for b in z:
                if _UMRISSE[b][1]:
                    s += f'<path transform="translate({f(x)} {f(y)}) scale({m:.5f})" d="{_UMRISSE[b][1]}" fill="{tinte}"/>'
                x += _UMRISSE[b][0] * m
            y += ZEILE * SCHRIFT * k
        return s
    if was.startswith("bild:"):
        a = BILD * k
        svg = bild(was[5:])
        kasten = svg.index(">")
        kopf = svg[:kasten]
        for n in ("width", "height"):
            i = kopf.index(f' {n}="')
            kopf = kopf[:i] + f' {n}="{f(a)}"' + kopf[kopf.index('"', i + len(n) + 3) + 1:]
        return s + kopf + f' x="{f(mitte[0] - a / 2)}" y="{f(mitte[1] - a / 2)}"' + svg[kasten:]
    if gruen and was == "haken":
        a = 10 * k
        s += (f'<rect x="{f(mitte[0] - a)}" y="{f(mitte[1] - a)}" width="{f(2 * a)}" height="{f(2 * a)}" '
              f'fill="{signal}" stroke="{tinte}" stroke-width="{f(umriss)}"/>')
    return s + "".join(f'<path d="{pfad(g)}" fill="{tinte}"/>' for g in _zeichen(was, *mitte, k))


def zeichne(name, hx, hy, hr, sx, haende, f, tinte, flaeche, signal, umriss, gruen=False, luft=0.0):
    """Die Blase `name` neben dem Kopf; liegt dort eine erhobene Hand, steht sie über dem Scheitel."""
    geo = geometrie(name, hx, hy, hr, sx, False, luft)
    if not frei(geo, haende):
        geo = geometrie(name, hx, hy, hr, sx, True, luft)
    return zeichne_geometrie(geo, f, tinte, flaeche, signal, umriss, gruen)
