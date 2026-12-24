"""Sprech- und Gedankenblasen der Hausfigur (FIGUR.md, „Sprech- und Gedankenblasen“,
entschieden am 24. 12. 2026).

Eine Blase gehört zum Menschen, deshalb ist sie rund wie die Figur. Wer spricht,
hat ein Oval mit Zipfel zum Mund; wer denkt, eine Wolke, die an zwei Kreisen über
der Stirn hängt. Jede Blase ist eine geschlossene Form mit einem durchgehenden
Umriss. scripts/build-ausdruck.py setzt sie an den Kopf, Namen dort:

    spricht-frage, spricht-ausruf, spricht-haken, spricht-kreuz, spricht-zeilen
    denkt-frage, denkt-punkte

Die Zeichen in der Blase sind Flächen und wachsen mit dem Maß der Figur, der
Umriss bleibt ein Strich wie der Umriss der Figur.
"""
import math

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


def _teile(name):
    art, _, was = name.partition("-")
    return (art, was) if art in ARTEN and was in INHALTE else None


def ist_blase(name):
    return _teile(name) is not None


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


def _zipfel(cx, cy, w, h, ziel, sx, k):
    """Der Zipfel vom Oval zum Mund, leicht geschwungen, am Ende spitz."""
    fx, fy = cx - sx * w * 0.24, cy + h * 0.30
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


def _lage(art, hx, hy, hr, sx, oben, luft):
    """Zielpunkt am Kopf und Mitte der Blase. oben: über dem Scheitel statt neben dem Kopf."""
    k = hr / 15.5
    w, h = (v * k for v in MASS[art])
    if oben:
        ziel = (hx + sx * 0.25 * hr, hy - 1.28 * hr - luft)
        return ziel, (ziel[0] + sx * 0.22 * w, ziel[1] - (17 if art == "denkt" else 14) * k - h / 2), (w, h)
    if art == "spricht":
        return (hx + sx * 1.38 * hr, hy), (hx + sx * (hr + w / 2), hy - 1.1 * hr - h / 2 - luft), (w, h)
    return ((hx + sx * 0.98 * hr, hy - hr - luft), (hx + sx * (1.1 * hr + w / 2), hy - 2.0 * hr - h / 2 - luft), (w, h))


def _formen(art, hx, hy, hr, sx, oben, luft):
    k = hr / 15.5
    ziel, (cx, cy), (w, h) = _lage(art, hx, hy, hr, sx, oben, luft)
    if art == "spricht":
        return [_oval(cx, cy, w, h).union(_zipfel(cx, cy, w, h, ziel, sx, k))], (cx, cy)
    koerper = _wolke(cx, cy, w, h)
    return _kette(koerper, ziel, (cx - sx * w * 0.22, cy), k) + [koerper], (cx, cy)


def zeichne(name, hx, hy, hr, sx, haende, f, tinte, flaeche, signal, umriss, gruen=False, luft=0.0):
    """Die Blase `name` am Kopf (hx, hy, Radius hr) auf der Seite sx (1 rechts, −1 links).
    Liegt dort eine erhobene Hand, steht die Blase über dem Scheitel. luft: so weit
    stehen Haar oder Hut über den Kopf hinaus."""
    art, was = _teile(name)
    k = hr / 15.5
    formen, mitte = _formen(art, hx, hy, hr, sx, False, luft)
    hand = unary_union([Point(p).buffer(HAND_R * k) for p in haende])
    if any(g.intersects(hand) for g in formen):
        formen, mitte = _formen(art, hx, hy, hr, sx, True, luft)

    def pfad(g):
        p = g.simplify(0.04 * k).exterior.coords[:-1]
        return "M" + " L".join(f"{f(x)},{f(y)}" for x, y in p) + " Z"

    s = "".join(f'<path d="{pfad(g)}" fill="{flaeche}" stroke="{tinte}" stroke-width="{f(umriss)}" stroke-linejoin="round"/>'
                for g in formen)
    if gruen and was == "haken":
        a = 10 * k
        s += (f'<rect x="{f(mitte[0] - a)}" y="{f(mitte[1] - a)}" width="{f(2 * a)}" height="{f(2 * a)}" '
              f'fill="{signal}" stroke="{tinte}" stroke-width="{f(umriss)}"/>')
    return s + "".join(f'<path d="{pfad(g)}" fill="{tinte}"/>' for g in _zeichen(was, *mitte, k))
