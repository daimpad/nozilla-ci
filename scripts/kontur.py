#!/usr/bin/env python3
"""Die Hausfigur als eine Kontur (Fassung „Guss“, entschieden am 23. 12. 2026).

Kopf, Rumpf, Arme und Beine werden zu einer einzigen Fläche vereinigt. An Hals,
Schulter und Schritt läuft der Umriss weich über, danach wird er geglättet. Eine
Linie im Inneren steht nur dort, wo ein Teil wirklich vor einem anderen liegt,
und sie läuft zum Gelenk hin offen aus.

Das Modul rechnet nur die Form im Grundmaß 1,0 (`form()`) und zeichnet sie
(`zeichne()`). Haltungen, Gesicht und Zeichen stehen in `build-figur.py` und
`build-ausdruck.py`. Beschreibung: `FIGUR.md`, Abschnitt „Kontur“.

Braucht shapely in der Version aus `scripts/requirements.txt`. Die Vorlagen
werden auf die Nachkommastelle verglichen, eine andere Version kann abweichen:

    pip install -r scripts/requirements.txt
"""
import functools
import math
import sys

try:
    import shapely
    from shapely.geometry import LineString, Point, Polygon
    from shapely.ops import linemerge, unary_union
except ImportError:
    sys.exit("Die Hausfigur braucht shapely: pip install -r scripts/requirements.txt")

S2 = math.sqrt(2)
EINHEIT = 24 * S2                 # eine Bodeneinheit quer zum Blick, in Bildpunkten

# ── Maße im Grundmaß 1,0 (Bildpunkte) ───────────────────────────────────────
# Rumpf: (Höhe, halbe Breite von vorn, Tiefe zum Bauch, Tiefe zum Rücken)
RUMPF = [(20, 14.5, 13, 13), (26, 16.5, 14.5, 14), (38, 17, 15, 14), (50, 16, 13.8, 13.6),
         (58, 14.6, 12.2, 12.7), (63, 12, 10, 10.6), (67.5, 9.3, 8.8, 9.2), (75, 8.8, 8.8, 9)]
KOPF_R = 15.5                     # Radius des Kopfes
KOPF_Z = 81.5                     # Höhe der Kopfmitte
KINN = .62                         # bis hierher (Anteil des Kopfradius unter der Mitte) steht der Rand des Kopfes vor jedem Arm
HALS_KEHLE = 9                    # Kehle zwischen Hals und Kopf: weich, der Hals verjüngt sich ohne Trennlinie
KOPF_VOR = 1.6                    # im Profil sitzt der Kopf so weit vor dem Rumpf
HUEFTE = 26                       # hier setzen die Beine an
BEIN_R = (6.8, 5.6, 5.0)          # Radius eines Beins von der Hüfte zum Knöchel
PROTHESE = None                   # Nummer des Beins (0 links, 1 rechts im Bild), das eine Prothese ist
PROTHESE_ROHR = 2.4               # Radius ihres Rohrs unter dem Schaft: im Maß 2 bleiben 4 px Licht zwischen den Linien
SCHULTER = (11.6, 57.5)           # seitlich, Höhe
KNOCHEN = (15.6, 13.8)            # Oberarm und Unterarm
KNOCHEN_HUEFTE = (18.6, 16.4)     # Hand an der Hüfte: länger, damit der Arm frei steht
ARM_R = (4.0, 3.5, 3.1, 2.7, 2.4)  # Radius von der Schulter zum Handgelenk
UMRISS = 2.5                      # Strich, in jeder Größe gleich

# Hand: Mittellinie der vier Finger und des Daumens (längs, quer) ab dem Handgelenk, dazu die Radien der
# Finger vom Handgelenk zur Spitze. Die Hand beginnt so breit wie der Unterarm, wird am Handteller
# breiter und läuft vorn rund aus. Der Daumen setzt am Handteller an und steht frei.
HAND = {
    "locker": (((-2, 0), (2, .1), (6, .2), (9.2, 0)), ((1.6, 1.2), (3.6, 3.4), (5.4, 4.7), (7.0, 5.0)), (2.4, 3.7, 4.0, 3.2)),
    "haengend": (((-2, 0), (2, .1), (6.4, 0), (10.4, -.4)), ((.2, 1.2), (2.0, 3.2), (3.8, 4.4), (5.2, 4.7)), (2.4, 3.5, 3.7, 2.8)),
    "offen": (((-2, 0), (2, 0), (6.4, -.3), (10.2, -.8)), ((1.0, 1.2), (2.6, 3.8), (4.2, 5.7), (5.8, 7.2)), (2.4, 3.8, 4.1, 3.1)),
    "zeigen": (((-2, 0), (2, 0), (6.6, -.1), (11.4, -.1)), ((1.2, 1.2), (3.0, 3.4), (4.8, 4.8), (6.4, 5.6)), (2.4, 3.7, 3.7, 2.6)),
    "daumen": (((-1.6, 0), (1.6, 0), (4.4, 0), (6.4, 0)), ((1.8, 1.4), (2.4, 4.4), (2.4, 7.4), (2.0, 10.2)), (2.4, 4.1, 4.5, 4.0)),
    "daumen-fern": (((-1.6, 0), (1.6, 0), (4.4, 0), (6.4, 0)), ((1.8, 1.4), (2.4, 4.4), (2.4, 7.4), (2.0, 10.2)), (2.4, 4.1, 4.5, 4.0)),
    "kinn": (((-2, 0), (2, 0), (5, .3), (7.2, .8)), ((1.0, 1.2), (2.8, 3.6), (4.6, 5.0), (6.4, 5.6)), (2.4, 3.8, 4.0, 3.3)),
    "faust": (((-1.6, 0), (1.6, 0), (4.4, 0), (6.4, 0)), ((1.4, .4), (2.8, 1.4), (4.2, 1.8), (5.4, 1.8)), (2.4, 4.1, 4.5, 4.0)),
    "huefte": (((-2, 0), (2, 0), (5, 0), (7.4, 0)), ((1, 0), (2, .3), (3, .4), (4, .4)), (2.4, 3.6, 3.8, 3.1)),
    "abgewandt": (((-2, 0), (2, 0), (6, 0), (9, 0)), ((1, 0), (2, .2), (3, .3), (4, .3)), (2.4, 3.6, 3.8, 3.1)),
}
DAUMEN_R = (2.2, 2.1, 2.0, 1.8)
HAND_MASS = 1.0                   # Größe der Hand
ELLBOGEN = 3.2                    # so weit vor und nach dem Gelenk rundet sich der Arm: der Knick bleibt sichtbar
FERNE_SCHULTER = 5.5             # so weit rückt schräg die abgewandte Schulter nach außen
FERNE_TIEFER = -4.5               # und nach unten: der Hals schließt ab, dann kommt die Schulter, dann der Arm
FERNE_KEHLE = 5.0                 # Bogen vom Hals auf die abgewandte Schulter
FERNER_ANSATZ = 8.0               # so weit unter der Schulter beginnt die Linie zwischen Körper und abgewandtem Arm
SPALT = 1.3                       # halbe Breite eines Spalts zwischen Arm und Körper, der sich noch schließt
GEBEUGT = 12.0                    # liegt das Ziel der Hand näher an der Schulter, führt der Ellbogen


# ── Kleine Geometrie ────────────────────────────────────────────────────────
def _iso(r, l, z):
    return 24 * (r - l), 12 * (r + l) - z


def _winkel(theta):
    t = math.radians(round(theta / 45) * 45)
    return math.sin(t), math.cos(t)


def richtung(theta):
    """Blick d und Seite s in (r, l), wie in build-figur.py."""
    st, ct = _winkel(theta)
    v, w = (1 / S2, 1 / S2), (1 / S2, -1 / S2)
    return ((ct * v[0] + st * w[0], ct * v[1] + st * w[1]),
            (-st * v[0] + ct * w[0], -st * v[1] + ct * w[1]))


def punkt(theta, x, v, z):
    """x seitlich (Bildpunkte der Frontansicht), v nach vorn (Bodeneinheiten),
    z hoch: Bildpunkt und Tiefe zum Betrachter."""
    d, s = richtung(theta)
    r, l = s[0] * x / EINHEIT + d[0] * v, s[1] * x / EINHEIT + d[1] * v
    return _iso(r, l, z), r + l


def kurve(pts, n=8):
    """Catmull-Rom durch die Punkte."""
    m, out = len(pts), []
    g = lambda j: pts[min(max(j, 0), m - 1)]
    for i in range(m - 1):
        p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2)
        for s in range(n):
            t = s / n
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t
                                    + (3 * b - a - 3 * c + d) * t ** 3)
                             for a, b, c, d in zip(p0, p1, p2, p3)))
    return out + [pts[-1]]


def bein_radien(n):
    """Radien des Beins n von der Hüfte zum Knöchel. Eine Beinprothese hat einen eigenen Umriss: oben der Schaft
    wie ein Bein, darunter mit einem Absatz ein dünnes Rohr bis zum Fuß."""
    if n != PROTHESE:
        return BEIN_R
    r = PROTHESE_ROHR
    return (BEIN_R[0], BEIN_R[1], BEIN_R[1], BEIN_R[1], r, r, r, r, r)


def ohne_fuss(pts):
    """Ein Bein (Punkte seitlich, vorn, z), das am Knie endet, weil Unterschenkel und Fuß hinter einem Sitz
    liegen und für sich gezeichnet werden (build-kamera.py, Stuhl von hinten): Es läuft waagerecht nach vorn aus."""
    return len(pts) > 2 and pts[-1][2] == pts[-2][2]


def kreis(x, y, r):
    return Point(x, y).buffer(r, 16)


def _schliessen(g, r):
    return g.buffer(r, 8).buffer(-r, 8)


def _oeffnen(g, r):
    return g.buffer(-r, 8).buffer(r, 8)


def _teile(g):
    return list(getattr(g, "geoms", [g]))


def _linien(g):
    """Die Linienstücke einer Geometrie, zusammengesetzt."""
    q = [x for x in _teile(g) if x.geom_type == "LineString" and x.length > 0]
    return _teile(linemerge(q)) if q else []


def _groesste(g):
    return max(_teile(g), key=lambda x: x.area)


def _punkte_auf(l, wege, anteilig=False):
    """Punkte auf einer Linie, in einem Aufruf statt einzeln."""
    return [tuple(p) for p in shapely.get_coordinates(
        shapely.line_interpolate_point(l, wege, normalized=anteilig)).tolist()]


def _dicht(linie, d=1.2):
    l = LineString(linie)
    n = max(2, int(l.length / d))
    return _punkte_auf(l, [i / n for i in range(n + 1)], True)


def _schlauch(linie, radien):
    """Hülle von Kreisen entlang der Linie, Radien über die Länge verteilt."""
    s = [0]
    for a, b in zip(linie, linie[1:]):
        s.append(s[-1] + math.dist(a, b))
    laenge = s[-1] or 1
    prof = [r for r, in kurve([(r,) for r in radien], 10)]
    ks = shapely.buffer(shapely.points(linie), [prof[int(si / laenge * (len(prof) - 1) + .5)] for si in s],
                        quad_segs=16)
    paare = shapely.multipolygons([[a, b] for a, b in zip(ks, ks[1:])])
    return shapely.union_all(shapely.convex_hull(paare))


def _stufe(u):
    u = min(1, max(0, u))
    return u * u * (3 - 2 * u)


def _abtasten(ring, d=.5):
    return _punkte_auf(ring, [i * d for i in range(int(ring.length / d))])


def _glocke(q, sigma, d=.5):
    """Einen geschlossenen Zug mit einer Glocke der Breite sigma glätten."""
    n, m = len(q), int(3 * sigma / d)
    g = [math.exp(-.5 * (j * d / sigma) ** 2) for j in range(-m, m + 1)]
    su = sum(g)
    xs, ys = [p[0] for p in q], [p[1] for p in q]
    xs, ys = (v[-m:] + v + v[:m] if n >= m else [v[(i - m) % n] for i in range(n + 2 * m)] for v in (xs, ys))
    return [(sum(map(float.__mul__, g, xs[i:i + 2 * m + 1])) / su,
             sum(map(float.__mul__, g, ys[i:i + 2 * m + 1])) / su) for i in range(n)]


def _mische(a, b, w):
    return a[0] * (1 - w) + b[0] * w, a[1] * (1 - w) + b[1] * w


def _schulterbogen(ring, schultern, unterarme):
    """Hals und Schulter in einem Bogen; Unterarme, Hände und Kopfrund bleiben, wie sie sind."""
    fein = _abtasten(ring)
    weit = shapely.distance(shapely.points(fein), unterarme)
    out = []
    for x, y, u in zip(_glocke(fein, 3.6), fein, weit):
        w = _stufe((15.5 - min(math.dist(y, a) for a in schultern)) / 9) * _stufe((u - 1) / 5)
        out.append(_mische(y, x, w))
    return out


def _ruhig(ring):
    """Den Umriss des Körpers glätten. Arme und Hände kommen erst danach dazu und bleiben genau."""
    return _glocke(_abtasten(ring), 1.9)


# ── Arme ────────────────────────────────────────────────────────────────────
def arm(punkte, hand="locker", lage="auto", laengen=KNOCHEN):
    """Eine Armhaltung: Punkte (seitlich, vorn, z) nach der Schulter für den Arm
    rechts im Bild; der letzte ist das Ziel des Handgelenks, einer davor zeigt,
    wohin der Ellbogen ausweicht. Knochen behalten ihre Länge."""
    return ("arm", tuple(tuple(p) for p in punkte), hand, lage, tuple(laengen))


def uebergang(a, b, e):
    """Eine Armhaltung zwischen a und b, e von 0 bis 1 (auch etwas darüber)."""
    return ("zwischen", a, b, e)


def _minus(a, b):
    return tuple(i - j for i, j in zip(a, b))


def _plus(a, b, f=1.0):
    return tuple(i + j * f for i, j in zip(a, b))


def _knochen(S, T, pol, laengen, streck):
    """Ellbogen und Handgelenk zu festen Längen; der Ellbogen liegt zur Seite von pol."""
    l1, l2 = laengen
    D = math.dist(S, T) or 1
    u = tuple(i / D for i in _minus(T, S))
    D = max(abs(l1 - l2) + 2, min(D, (l1 + l2) * streck))
    dot = sum(i * j for i, j in zip(pol, u))
    q = _plus(pol, u, -dot)
    n = math.sqrt(sum(i * i for i in q)) or 1
    a = (l1 * l1 - l2 * l2 + D * D) / (2 * D)
    b = math.sqrt(max(l1 * l1 - a * a, 0))
    return _plus(_plus(S, u, a), q, b / n), _plus(S, u, D)


def _daumenseite(xy, art_hueft, st):
    """Auf welcher Seite des Unterarms der Daumen sitzt (1 oder −1): waagerecht
    oben, hängend zum Bauch, erhoben zum Kopf."""
    v, e = xy[-2], xy[-1]
    L = math.dist(e, v) or 1
    ux, uy = (e[0] - v[0]) / L, (e[1] - v[1]) / L
    if abs(uy) < .75:
        return -1 if ux > 0 else 1
    ziel = (1 if st > 0 else -1) if abs(st) > .5 and uy > 0 else (-1 if e[0] > 0 else 1)
    return -1 if -uy * ziel < 0 else 1


def _im_raum(theta, seite, xy, tiefe):
    """Umkehrung von punkt(): der Raumpunkt (x, v in Bildpunkten, z) zu einem Bildpunkt und seiner Tiefe."""
    d, s = richtung(theta)
    q = xy[0] / 24
    r, l = (tiefe + q) / 2, (tiefe - q) / 2
    return (seite * (r * s[0] + l * s[1]) * EINHEIT, (r * d[0] + l * d[1]) * EINHEIT, 12 * tiefe - xy[1])


def _polar(a, b):
    return math.atan2(b[1] - a[1], b[0] - a[0])


def _dreh(w):
    return (w + math.pi) % (2 * math.pi) - math.pi


def _ziel(p, w, l):
    return p[0] + math.cos(w) * l, p[1] + math.sin(w) * l


def _loese(a, seite, theta):
    """Schulter, Ellbogen, Handgelenk im Raum (x, v in Bildpunkten, z) und die Hand.

    Der Raum gibt Richtung, Lage und Seite des Ellbogens vor. Gemessen wird im Bild: Ober- und Unterarm
    sind dort in jeder Richtung gleich lang, auch wenn der Arm auf den Betrachter zeigt. Sonst schrumpft
    er zum Stummel und die Hand wächst aus der Schulter."""
    S = (SCHULTER[0], 0.0, SCHULTER[1])
    st, _ = _winkel(theta)
    bild = lambda q: punkt(theta, seite * q[0], q[1] / EINHEIT, q[2])
    s, ts = bild(S)
    if abs(st) > .1 and ts < -.05:            # die abgewandte Schulter sitzt am Rand des Körpers, sonst käme der Arm aus der Brust
        S = _plus(S, (FERNE_SCHULTER, 0, FERNE_TIEFER))
        s, ts = bild(S)
    if a[0] == "arm":
        _, pts, hand, lage, laengen = a
        roh = [(x, v * EINHEIT, z) for x, v, z in pts]
        pol = _minus(roh[0], S) if len(roh) > 1 else (.5, -.4, -.8)   # gestreckt: leicht nach unten außen
        E, T = _knochen(S, roh[-1], pol, laengen, .97 if len(roh) > 1 else .985)
        (e, te), (t, tt) = bild(E), bild(T)
        l1, l2 = laengen
        ziel = bild(roh[-1])[0]
        w = _polar(s, ziel)
        D = min(math.dist(s, ziel), (l1 + l2) * .985) if len(roh) > 1 else (l1 + l2) * .995
        quer = math.cos(w) * (e[1] - s[1]) - math.sin(w) * (e[0] - s[0])
        if abs(quer) < 1:                     # der Ellbogen läge auf der Linie: er fällt nach unten
            quer = math.cos(w) or 1
        b = math.acos(max(-1, min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D or 1))))
        e = _ziel(s, w + math.copysign(b, quer), l1)
        t = _ziel(s, w, D)
        if D < GEBEUGT:                       # stark gebeugt: der Oberarm zeigt zum Ellbogen, die Hand von dort zum Ziel
            e = _ziel(s, _polar(s, bild(roh[0])[0]), l1)
            t = _ziel(e, _polar(e, ziel), l2)
        return dict(S=S, E=_im_raum(theta, seite, e, te), T=_im_raum(theta, seite, t, tt), hand=HAND[hand],
                    daumen=_daumenseite([s, e, t], hand, st), lage=lage, laengen=laengen,
                    hueft=1.0 if hand == "huefte" else 0.0)
    _, x, y, u = a
    p, q = _loese(x, seite, theta), _loese(y, seite, theta)
    if u <= 0 or u == 1:
        return p if u <= 0 else q
    mi = lambda m, n: tuple(i + (j - i) * u for i, j in zip(m, n))
    ue = min(1, u)
    # Der Übergang dreht Oberarm und Ellbogen, die Längen bleiben
    (pe, pte), (pt, ptt), (qe, qte), (qt, qtt) = bild(p["E"]), bild(p["T"]), bild(q["E"]), bild(q["T"])
    laengen = mi(p["laengen"], q["laengen"])
    wo = _polar(s, pe) + _dreh(_polar(s, qe) - _polar(s, pe)) * u
    kp, kq = _dreh(_polar(pe, pt) - _polar(s, pe)), _dreh(_polar(qe, qt) - _polar(s, qe))
    e = _ziel(s, wo, laengen[0])
    t = _ziel(e, wo + kp + (kq - kp) * u, laengen[1])
    return dict(S=S, E=_im_raum(theta, seite, e, pte + (qte - pte) * u),
                T=_im_raum(theta, seite, t, ptt + (qtt - ptt) * u), laengen=laengen,
                lage=(p if u < .5 else q)["lage"],
                hand=(tuple(mi(i, j) for i, j in zip(p["hand"][0], q["hand"][0])),
                      tuple(mi(i, j) for i, j in zip(p["hand"][1], q["hand"][1])), mi(p["hand"][2], q["hand"][2])),
                daumen=p["daumen"] + (q["daumen"] - p["daumen"]) * ue, hueft=p["hueft"] + (q["hueft"] - p["hueft"]) * ue)


def arm_im_bild(a, seite, theta, hebung=0.0):
    """Schulter, Ellbogen und Handgelenk im Bild und ihre Tiefe zum Betrachter."""
    g = _loese(a, seite, theta)
    pp = [punkt(theta, seite * x, v / EINHEIT, z + hebung) for x, v, z in (g["S"], g["E"], g["T"])]
    return [p for p, _ in pp], [t for _, t in pp]


def _ellbogen(xy, rund=ELLBOGEN):
    """Ober- und Unterarm gerade, nur um den Ellbogen weich gebogen."""
    a, e, b = xy
    da, db = math.dist(a, e) or 1, math.dist(e, b) or 1
    ra, rb = min(rund, da * .8), min(rund, db * .6)
    p, q = _mische(e, a, ra / da), _mische(e, b, rb / db)
    return [a] + [tuple((1 - t) ** 2 * p[i] + 2 * t * (1 - t) * e[i] + t * t * q[i] for i in (0, 1))
                  for t in [j / 10 for j in range(11)]] + [b]


def _kehle(xy):
    """Wie weit vom Ellbogen die Innenseiten von Ober- und Unterarm zusammenlaufen."""
    s, e, t = xy
    w = abs(_dreh(_polar(e, s) - _polar(e, t)))
    return min(9, ARM_R[2] / max(math.sin(w / 2), .3) + 1.2)


def _faeustling(lin, hand, daumenseite):
    """Handteller mit geschlossenen Fingern und ein Daumen, vom Handgelenk an in der Richtung des Unterarms."""
    e, v = lin[-1], lin[-3]
    L = math.dist(e, v) or 1
    ux, uy = (e[0] - v[0]) / L, (e[1] - v[1]) / L
    nx, ny = -uy * daumenseite, ux * daumenseite
    m = HAND_MASS
    zug = lambda pts: [(e[0] + (ux * u + nx * n) * m, e[1] + (uy * u + ny * n) * m) for u, n in kurve(pts, 8)]
    finger, daumen, rb = hand
    unterarm = _schlauch(lin[-9:], (ARM_R[3], ARM_R[4]))
    flach = _schliessen(unterarm.union(_schlauch(zug(finger), [r * m for r in rb])), 8)
    ab = _schliessen(unterarm.union(_schlauch(zug(daumen), [r * m for r in DAUMEN_R])), 4)
    return _groesste(Polygon(_glocke(_abtasten(_groesste(_schliessen(flach.union(ab), .7)).exterior, .3), .45, .3)).buffer(0))


# ── Die ganze Figur ─────────────────────────────────────────────────────────
@functools.lru_cache(maxsize=4096)
def form(theta, arme, beine, lage_von, schuh, linie, hebung=0.0, vorn=False, kopf_dz=0.0, neigung=0.0):
    """Die Form im Grundmaß 1,0, Fußpunkt (0, 0).

    arme: (links, rechts) im Bild, je arm() oder uebergang(). beine: (links,
    rechts), je Punkte (seitlich, vorn, z) von der Hüfte zum Fuß. lage_von(arm,
    xy, tiefen, kopf) sagt, ob ein Arm „hinten“, „zwischen“ (vor dem Körper,
    hinter dem Kopf) oder „vorn“ liegt. schuh(theta) und linie(punkte, theta)
    geben die Punkte eines Schuhs und die Mittellinie eines Beins. vorn: Beine,
    die weit vor dem Körper liegen, decken ihn (Sitzen).

    Gibt ein Dict zurück: flaeche (Polygon), linien (innere Linien), kopf
    (Mitte), dreh_um, haende {−1, 1}, arme (Fläche der Arme vor dem Körper,
    ohne die Schulter) und arme_ganz (mit ihr)."""
    st, ct = _winkel(theta)
    profil = abs(ct) < .1
    huefte = HUEFTE + hebung
    geloest = [_loese(a, s, theta) for a, s in zip(arme, (-1, 1))]
    hueft = max(g["hueft"] for g in geloest)
    # Rumpf. Hände an der Hüfte: Die Taille wird schmaler, der Arm steht frei.
    links, rechts = [], []
    for z, w, v, r in kurve(RUMPF, 8):
        w -= 2.6 * hueft * math.exp(-((z - 46) / 9) ** 2)
        links.append((-math.hypot(w * ct, (r if st > 0 else v) * st), -(z + hebung)))
        rechts.append((math.hypot(w * ct, (v if st > 0 else r) * st), -(z + hebung)))
    rumpf = _oeffnen(Polygon(links + rechts[::-1]).buffer(0), 4)
    # Beine
    bs = []
    for n, pts in enumerate(beine):
        pp = [punkt(theta, *p) for p in pts]
        xy = [p for p, _ in pp]
        lin = _dicht(linie(tuple(xy), theta))
        fuss = lin[-1]
        if ohne_fuss(pts):
            g = _schlauch(lin, BEIN_R[:len(BEIN_R) // 2 + 1])
        else:
            g = _schlauch(lin, bein_radien(n)).union(Polygon([(fuss[0] + x, fuss[1] + y) for x, y in schuh(theta)]))
        if n != PROTHESE and not ohne_fuss(pts):                 # das Rohr der Prothese sitzt hart auf dem Fuß, ohne Kehle
            g = g.union(_schliessen(g, 4).intersection(kreis(fuss[0], fuss[1] - 3, 9)))
        bs.append(dict(form=g, tiefe=max(t for _, t in pp), gelenk=kreis(*xy[0], 8.5), start=xy[0]))
    bs.sort(key=lambda b: b["tiefe"])
    if profil:                            # vom hinteren Bein bleibt kein Splitter stehen
        if bs[0]["form"].difference(bs[1]["form"].union(rumpf).buffer(2.5)).area < 25:
            bs = bs[1:]
    # Kopf; geneigt wird um den Hals
    r = KOPF_R
    kx, ky = KOPF_VOR * st, -(KOPF_Z + hebung - kopf_dz)
    dreh_um = (kx, ky + r * .95)
    w = math.radians(neigung)
    mitte = (kx + r * .95 * math.sin(w), dreh_um[1] - r * .95 * math.cos(w))
    kopf = kreis(*mitte, r)
    # Der Körper ohne Arme: eine Kontur mit weichen Übergängen an Hals und Schritt, dann glätten
    R, K = dict(form=rumpf, gelenk=None), dict(form=kopf, gelenk=None)
    davor = [b for b in bs if vorn and b["tiefe"] > .25]
    vorderstes = davor[-1] if davor else None
    folge = [b for b in bs if b not in davor] + [R] + davor + [K]
    roh = unary_union([p["form"] for p in folge])
    fugen = [_schliessen(rumpf.union(kopf), HALS_KEHLE).intersection(kreis(kx * .6, ky + r * .92, 19))]
    for b in bs:
        fugen.append(_schliessen(rumpf.union(b["form"]), 14 if profil else 6).intersection(kreis(*b["start"], 13)))
    if not vorn:
        fugen.append(_schliessen(unary_union([rumpf] + [b["form"] for b in bs]), 2.4)
                     .intersection(kreis(0, -huefte, 13)))
    fuge = unary_union(fugen)
    S = _groesste(_oeffnen(_schliessen(roh.union(fuge), 1.3), 1.6))
    leib = Polygon(_ruhig(S.exterior), [_glocke(_abtasten(i), .8) for i in S.interiors
                                       if Polygon(i).area > 10 and not davor]).buffer(0)
    # Innere Linien des Körpers: der Rand eines Teils, soweit er über einem anderen liegt
    innen = []
    naht = fuge.difference(roh).buffer(.5)
    for i, p in enumerate(folge):
        weg = [q["gelenk"] for q in folge if q["gelenk"] is not None and (q is p or p is R)]
        if p is R:                        # kein Saum: der Rumpf geht in die Beine über
            weg += [b["form"].buffer(1.5) for b in bs if b not in davor]
        if p is K:
            weg.append(rumpf.buffer(1))
        elif p is not vorderstes:
            weg.append(naht)
        weg += [q["form"].buffer(2.1) for q in folge[i + 1:]]
        # Ein Bein vor dem Körper (Sitzen) hat eine durchgehende Linie, auch über einem Spalt, der sich schließt
        feld = leib.intersection(S) if p in davor and p is not vorderstes else leib
        innen += [g for g in _linien(p["form"].boundary.difference(unary_union(weg)).intersection(feld.buffer(-1)))
                  if g.length > (8.5 if g.centroid.y < -22 else 4)]
    # Arme: Sie werden genau gezeichnet und nach dem Glätten angesetzt
    lagen = {"hinten": [], "zwischen": [], "vorn": []}
    haende = {}
    for g, a, seite in zip(geloest, arme, (-1, 1)):
        pp = [punkt(theta, seite * x, v / EINHEIT, z + hebung) for x, v, z in (g["S"], g["E"], g["T"])]
        xy, tf = [p for p, _ in pp], [t for _, t in pp]
        haende[seite] = xy[-1]
        lage = lage_von(g["lage"], xy, tf, (kx, ky), theta)
        lin = _dicht(_ellbogen(xy), .8)
        hand = _faeustling(lin, g["hand"], g["daumen"])
        um = min(max(min(range(len(lin)), key=lambda i: math.dist(lin[i], xy[1])), 1), len(lin) - 2)
        ganz = _schlauch(lin, ARM_R)
        ober = _schlauch(lin[:um + 1], ARM_R[:3])
        vor = _schlauch(lin[um:], ARM_R[2:]).union(hand)
        ganz = _groesste(Polygon(_glocke(_abtasten(ganz.union(hand).exterior, .4), .8, .4)).buffer(0))
        lagen[lage].append(dict(form=ganz, ober=ober, vor=vor, tiefe=max(tf), start=xy[0], ellbogen=xy[1], hand=xy[2],
                                kehle=_kehle(xy), fern=tf[0] < -.05))
    if profil:                            # ein Zipfel des hinteren Arms fällt weg
        lagen["hinten"] = [a for a in lagen["hinten"] if a["form"].difference(leib.buffer(2.5)).area > 45]
    for v in lagen.values():
        v.sort(key=lambda a: a["tiefe"])
    glieder = lagen["hinten"] + lagen["zwischen"] + lagen["vorn"]
    # Der Kopf als oberer Teil des Körpers: Er verdeckt einen Arm, der vor dem Rumpf und hinter dem Kopf liegt
    haupt = leib.intersection(kreis(*mitte, r + 1.5))
    # Schulter: oben ein weiter Bogen vom Hals auf den Arm, in der Achsel ein enger
    ansatz = []
    for a in glieder:
        x, y = a["start"]
        g = leib.union(a["ober"])
        oben = Polygon([(-60, y - 1), (60, y - 1), (60, ky), (-60, ky)])
        if not profil:
            # vom Hals aus, nicht von der Wange: Der Kopf bleibt auch neben einem erhobenen Arm frei
            hals = leib.difference(kopf.buffer(.8)).union(a["ober"])
            ansatz.append(_schliessen(hals, FERNE_KEHLE if a["fern"] else 8).intersection(oben).intersection(kreis(x, y, 26)))
        if not a["fern"]:
            ansatz.append(_schliessen(g, 2.2).intersection(kreis(x, y, 16)))
    S = unary_union([leib] + [a["form"] for a in glieder] + ansatz)
    for a in glieder:                     # ein Spalt, in den kein Licht passt, schließt sich; der Daumen bleibt frei
        g = leib.union(a["form"])
        S = S.union(_schliessen(g, SPALT).difference(_schliessen(a["form"], SPALT).buffer(.01)).buffer(.02))
    S = _groesste(S)
    if glieder:
        S = _groesste(Polygon(_schulterbogen(S.exterior, [a["start"] for a in glieder],
                                             unary_union([a["vor"] for a in glieder])), S.interiors).buffer(0))
    S = Polygon(S.exterior, [i for i in S.interiors if Polygon(i).buffer(-SPALT).area > 3])
    if S.interiors:                       # im Spalt, der offen bleibt, steht nur sein Rand
        spalte = unary_union([Polygon(i).buffer(1.2) for i in S.interiors])
        innen = [l for g in innen for l in _linien(g.difference(spalte))]
    # Innere Linien der Arme: bis genau an den Umriss, nur zur Schulter hin offen
    schmal = S.buffer(-.4)
    ab = lambda i: unary_union([a["form"] for a in glieder[i + 1:]] or [Point()])
    n_h, n_z = len(lagen["hinten"]), len(lagen["hinten"]) + len(lagen["zwischen"])
    vor_leib = ab(n_h - 1)
    # Der Kopf behält seinen Rand auch vor und neben einem erhobenen Arm: nur unter dem Kinn öffnet sich die Schulter
    stirn = kreis(*mitte, r + 1.5).intersection(Polygon([(-60, mitte[1] + r * KINN), (60, mitte[1] + r * KINN),
                                                         (60, mitte[1] - 60), (-60, mitte[1] - 60)]))
    linien = []
    for g in innen:
        linien += _linien(g.difference(vor_leib))
    for i, a in enumerate(glieder):
        x, y = a["start"]
        weit = a["ellbogen"][1] < y + 5       # waagerecht oder erhoben geht die Schulter weiter auf
        gelenk = kreis(x, y, 12 if weit else 7.6).difference(a["vor"].buffer(.6))
        if a["ellbogen"][1] < y - 2:          # der Oberarm steigt: er ist ein Stück mit der Schulter
            gelenk = gelenk.union(a["ober"].buffer(.8).difference(a["vor"].buffer(.4)))
        if math.dist((x, y), a["hand"]) < GEBEUGT:       # stark gebeugt: neben dem Unterarm steht keine zweite Linie
            gelenk = gelenk.union(a["vor"].buffer(3).difference(kreis(*a["ellbogen"], 6)).difference(a["vor"].buffer(.05))
                                  .intersection(a["ober"].buffer(1.5)))
        gelenk = gelenk.difference(stirn)
        if i < n_h:                       # hinter dem Körper: dessen Rand läuft über den Arm
            zug = leib.boundary.intersection(a["form"].buffer(4))
            if a["fern"]:
                oben = [p for p in shapely.get_coordinates(leib.boundary.intersection(a["form"].boundary)).tolist()]
                gelenk = kreis(*min(oben, key=lambda p: p[1]), FERNER_ANSATZ) if oben and not profil else Point()
                if weit and not profil:       # über der Schulter geht der erhobene Arm in den Hals über
                    gelenk = Polygon([(-60, y - 2), (60, y - 2), (60, y - 60), (-60, y - 60)]).difference(stirn)
            zug = zug.difference(gelenk).difference(vor_leib)
        else:
            decke = ab(i) if i >= n_z else ab(i).union(haupt)
            zug = a["form"].boundary.difference(gelenk).difference(decke)
            if i < n_z:                   # der Kopf davor
                linien += [l for l in _linien(leib.boundary.intersection(kreis(*mitte, r + 1.5)).intersection(a["form"])
                                              .intersection(schmal).difference(ab(i))) if l.length > 2.5]
        neu = [l for l in _linien(zug.intersection(schmal))
               if l.length > (2.5 if l.centroid.distance(Point(x, y)) > 14 else 6)]
        # gebeugt: der Unterarm liegt vor dem Oberarm
        falte = (a["vor"].boundary.intersection(a["ober"].buffer(.05)).difference(kreis(*a["ellbogen"], a["kehle"]))
                 .intersection(schmal).difference(ab(i)))
        if i < n_h:
            falte = falte.difference(leib)
        elif i < n_z:
            falte = falte.difference(haupt)
        neu += [l for l in _linien(falte) if l.length > 2]
        linien += [l for l in _linien(unary_union(neu)) if l.length > 3.5] if neu else []
    linien = _linien(unary_union(linien)) if linien else []
    vorn_arme = unary_union([a["form"].difference(kreis(*a["start"], 9.5)) for a in lagen["vorn"]] or [Point()])
    ganz_arme = unary_union([a["form"] for a in lagen["vorn"]] or [Point()])
    return dict(flaeche=S, linien=linien, kopf=(kx, ky), dreh_um=dreh_um, haende=haende, arme=vorn_arme,
                arme_ganz=ganz_arme)


def _zahl(n):
    s = f"{n:.1f}"
    s = s[:-2] if s.endswith(".0") else s
    return "0" if s == "-0" else s


def _pfad(pts, k, zu):
    """Ein weicher Zug: Die Punkte sind Stützen quadratischer Bögen, die sich in
    den Mitten berühren. So bleibt die Kontur auch vergrößert rund."""
    g = list(LineString(pts).simplify(.05 / max(k, .5)).coords)
    p = lambda x, y: f"{_zahl(x * k)},{_zahl(y * k)}"
    if zu:
        g = g[:-1]
        m = [_mische(a, b, .5) for a, b in zip(g, g[1:] + g[:1])]
        return f"M{p(*m[-1])} Q" + " ".join(f"{p(*a)} {p(*b)}" for a, b in zip(g, m)) + " Z"
    if len(g) < 3:
        return "M" + " L".join(p(*a) for a in g)
    m = [_mische(a, b, .5) for a, b in zip(g[1:-1], g[2:-1])] + [g[-1]]
    return f"M{p(*g[0])} Q" + " ".join(f"{p(*a)} {p(*b)}" for a, b in zip(g[1:-1], m))


@functools.lru_cache(maxsize=4096)
def _svg(schluessel, k, farbe, flaeche):
    g = form(*schluessel)
    S = g["flaeche"]
    d = " ".join(_pfad(r.coords, k, True) for r in [S.exterior, *S.interiors])
    s = (f'<path d="{d}" fill="{flaeche}" fill-rule="evenodd" stroke="{farbe}" stroke-width="{UMRISS}" '
         f'stroke-linejoin="round"/>')
    if g["linien"]:
        s += (f'<path d="{" ".join(_pfad(l.coords, k, False) for l in g["linien"])}" fill="none" stroke="{farbe}" '
              f'stroke-width="{UMRISS}" stroke-linecap="round" stroke-linejoin="round"/>')
    return s


def zeichne(schluessel, k=1.0, farbe="#000000", flaeche="#FFFFFF"):
    """Die Form als SVG im Maß k; schluessel sind die Angaben für form()."""
    return _svg(schluessel, k, farbe, flaeche)
