#!/usr/bin/env python3
"""Die Hausfigur als Gliederfigur (entschieden am 24. 12. 2026).

Kopf, Rumpf, Arme, Hände, Beine und Schuhe sind eigene Teile mit eigenem Umriss,
wie bei einer Gliederpuppe. Sie liegen in fester Reihenfolge übereinander; ein
Teil verdeckt, was hinter ihm liegt. Splitter, die dabei stehen blieben, fallen weg.

Das Modul rechnet nur die Form im Grundmaß 1,0 (`form()`) und zeichnet sie
(`zeichne()`): eine weiße Fläche mit Umriss, darauf die Ränder der Teile als
innere Linien. Haltungen, Gesicht und Zeichen stehen in `build-figur.py` und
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
RUMPF = [(18, 7, 6.5, 6.5), (19.2, 11.5, 10, 10), (22.5, 15, 13, 13), (30, 16.6, 14.4, 14), (42, 16.8, 14.6, 14),
         (54, 16.2, 14, 13.6), (60, 14.8, 12.8, 12.6), (64.5, 11.8, 10.4, 10.4), (67.5, 7, 7, 7)]
KOPF_R = 15.5                     # Radius des Kopfes
KOPF_Z = 81.38                    # Höhe der Kopfmitte
KOPF_VOR = 1.6                    # im Profil sitzt der Kopf so weit vor dem Rumpf
HUEFTE = 26                       # hier setzen die Beine an
BEIN_R = (6.8, 5.6, 5.0)          # Radius eines Beins von der Hüfte zum Knöchel
PROTHESE = None                   # Nummer des Beins (0 links, 1 rechts im Bild), das eine Prothese ist
PROTHESE_ROHR = 2.4               # Radius ihres Rohrs unter dem Schaft: im Maß 2 bleiben 4 px Licht zwischen den Linien
SCHULTER = (14.0, 57.0)           # seitlich, Höhe
NAHE_SCHULTER = 2.4               # so weit rückt schräg die nahe Schulter nach außen: der Arm hängt neben dem Körper
NAHE_HOEHER = 4.0                 # so weit sitzt sie im Profil höher
KNOCHEN = (15.6, 13.8)            # Oberarm und Unterarm
KNOCHEN_HUEFTE = (18.6, 16.4)     # Hand an der Hüfte: länger, damit der Arm frei steht
ARM_R = (5.2, 5.0, 4.7, 4.4, 4.1)  # Radius von der Schulter zum Handgelenk
UMRISS = 2.5                      # Strich, in jeder Größe gleich

# Hand: Mittellinie der geschlossenen Finger und des Daumens (längs, quer) ab dem Handgelenk, dazu die Radien
# der Finger. Die Hand ist ein eigener runder Teil am Ende des Arms, der Daumen steht frei.
_BALL = ((3.1, 0), (4.0, 0), (5.2, -.2))
HAND = {
    "locker": (_BALL, ((2.7, 2.2), (3.6, 4.8), (4.9, 6.6)), (5.0, 5.1, 4.8)),
    "haengend": (_BALL, ((2.7, 2.2), (3.6, 4.8), (4.9, 6.6)), (5.0, 5.1, 4.8)),
    "offen": (((3.1, 0), (4.3, 0), (6.0, -.3)), ((2.6, 2.4), (3.3, 5.2), (4.4, 7.3)), (5.0, 5.1, 4.6)),
    "zeigen": (((3.1, 0), (4.6, 0), (7.2, 0)), ((2.6, 2.4), (3.3, 5.0), (4.4, 6.8)), (4.9, 4.8, 4.0)),
    "daumen": (_BALL, ((2.7, 2.6), (2.9, 5.8), (2.6, 8.4)), (5.0, 5.1, 4.8)),
    "daumen-fern": (_BALL, ((2.7, 2.6), (2.9, 5.8), (2.6, 8.4)), (5.0, 5.1, 4.8)),
    "kinn": (_BALL, ((2.7, 2.2), (3.6, 4.8), (4.7, 6.4)), (5.0, 5.1, 4.8)),
    "faust": (_BALL, ((3.0, 1), (3.8, 1.6), (4.6, 1.6)), (5.0, 5.1, 4.8)),
    "huefte": (_BALL, ((3.0, 0), (3.8, .4), (4.6, .4)), (5.0, 5.1, 4.8)),
    "abgewandt": (_BALL, ((3.0, 0), (3.8, .4), (4.6, .4)), (5.0, 5.1, 4.8)),
}
DAUMEN_R = (2.3, 2.2, 2.1)
ELLBOGEN = 3.2                    # so weit vor und nach dem Gelenk rundet sich der Arm: der Knick bleibt sichtbar
FERNE_SCHULTER = 3.4              # so weit rückt schräg die abgewandte Schulter nach außen
FERNE_TIEFER = -8.0               # und nach unten: Sie liegt hinter dem Körper, der Arm löst sich erst darunter
SPLITTER = 10.0                   # kleiner als diese Fläche bleibt von einem verdeckten Teil nichts stehen
STUMMEL = 40.0                     # weniger als diese Fläche zeigt ein Arm hinter dem Körper: Er wird nicht gezeichnet
ECKE = math.radians(28)           # schärfer als dieser Knick ist der Umriss eine Ecke zwischen zwei Teilen
SITZ = 15.0                       # Höhe der Sitzfläche; der Rumpf ruht darauf (Hebung SITZ_HEBUNG)
SITZ_HEBUNG = SITZ - 20.0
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


def _mische(a, b, w):
    return a[0] * (1 - w) + b[0] * w, a[1] * (1 - w) + b[1] * w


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


def _gespiegelt(p, a, b):
    """p an der Geraden durch a und b gespiegelt."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    q = dx * dx + dy * dy or 1
    n = 2 * ((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / q
    return p[0] - n * dy, p[1] + n * dx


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
    elif .1 < abs(st) < .9 and ts > .05:
        S = _plus(S, (NAHE_SCHULTER, 0, 0))
        s, ts = bild(S)
    elif abs(st) >= .9 and ts > .05:          # im Profil läge die nahe Schulter sonst in der Mitte des Rumpfs
        S = _plus(S, (0, 0, NAHE_HOEHER))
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
        # Von der Seite und schräg beugt der Unterarm nur nach vorn: Ein Ellbogen, der nach hinten knickte, klappt
        # auf die andere Seite der Linie von der Schulter zur Hand.
        if abs(st) > .5 and ((e[0] - s[0]) * (t[1] - e[1]) - (e[1] - s[1]) * (t[0] - e[0])) * st > 0:
            e = _gespiegelt(e, s, t)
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


def _faeustling(lin, hand, daumenseite):
    """Die Hand als eigener Teil: geschlossene Finger und ein Daumen, vom Handgelenk an in der Richtung des Unterarms."""
    e, v = lin[-1], lin[-4]
    L = math.dist(e, v) or 1
    ux, uy = (e[0] - v[0]) / L, (e[1] - v[1]) / L
    nx, ny = -uy * daumenseite, ux * daumenseite
    zug = lambda pts: [(e[0] + ux * u + nx * n, e[1] + uy * u + ny * n) for u, n in kurve(pts, 6)]
    finger, daumen, radien = hand
    return _groesste(_schliessen(_schlauch(zug(finger), radien).union(_schlauch(zug(daumen), DAUMEN_R)), 1.1))


def unterarm(lin, ellbogen):
    """Das Rohr des Unterarms (lin: Mittellinie des Arms) vom Ellbogen an."""
    um = min(range(len(lin)), key=lambda i: math.dist(lin[i], ellbogen))
    return _schlauch(lin[min(um, len(lin) - 2):], ARM_R[2:])


def lage_im_bild(lage, theta, xy, kopf, sitzt=False):
    """Von vorn und von hinten sitzen die Arme seitlich am Rumpf: Ein Arm, dessen Hand neben dem Körper hängt oder
    neben dem Kopf steht, liegt hinter dem Rumpf, damit die Schulter nicht vor der Brust sitzt."""
    if abs(_winkel(theta)[0]) > .1:
        return lage
    hx, hy = xy[2]
    if lage == "zwischen" and hy < kopf[1] + 22 and abs(hx) > 15:
        return "hinten"
    if lage == "vorn" and (abs(hx) > 24 or not sitzt and abs(hx) > 14 and hy > xy[0][1]):
        return "hinten"
    return lage


# ── Die ganze Figur ─────────────────────────────────────────────────────────
@functools.lru_cache(maxsize=4096)
def form(theta, arme, beine, lage_von, schuh, linie, hebung=0.0, vorn=False, kopf_dz=0.0, neigung=0.0):
    """Die Form im Grundmaß 1,0, Fußpunkt (0, 0).

    arme: (links, rechts) im Bild, je arm() oder uebergang(). beine: (links,
    rechts), je Punkte (seitlich, vorn, z) von der Hüfte zum Fuß. lage_von(arm,
    xy, tiefen, kopf) sagt, ob ein Arm „hinten“, „zwischen“ (vor dem Körper,
    hinter dem Kopf) oder „vorn“ liegt; „kreuzt“: der Oberarm hinter dem Körper, der Unterarm davor. schuh(theta) und linie(punkte, theta)
    geben die Punkte eines Schuhs und die Mittellinie eines Beins. vorn: Beine,
    die weit vor dem Körper liegen, decken ihn (Sitzen).

    Gibt ein Dict zurück: flaeche (Polygon), linien (innere Linien), rumpf
    (Polygon), kopfrand (sichtbarer Rand des Kopfes), kopf
    (Mitte), dreh_um, haende {−1, 1}, arme (Fläche der Arme vor dem Körper,
    ohne die Schulter), arme_ganz (mit ihr) und handformen {−1, 1} (Fläche jeder Hand, auch verdeckt)."""
    st, ct = _winkel(theta)
    geloest = [_loese(a, s, theta) for a, s in zip(arme, (-1, 1))]
    hueft = max(g["hueft"] for g in geloest)
    # Rumpf. Hände an der Hüfte: Die Taille wird schmaler, der Arm steht frei.
    links, rechts = [], []
    for z, w, v, r in kurve(RUMPF, 8):
        w -= 2.6 * hueft * math.exp(-((z - 46) / 9) ** 2)
        links.append((-math.hypot(w * ct, (r if st > 0 else v) * st), -(z + hebung)))
        rechts.append((math.hypot(w * ct, (v if st > 0 else r) * st), -(z + hebung)))
    rumpf = Polygon(links + rechts[::-1]).buffer(0)
    # Beine: Rohr und Schuh. Im Sitzen kommt der Oberschenkel offen aus dem Schoß.
    bs = []
    for n, pts in enumerate(beine):
        pp = [punkt(theta, *p) for p in pts]
        xy = [p for p, _ in pp]
        lin = _dicht(linie(tuple(xy), theta))
        x, y = lin[-1]
        ohne = ohne_fuss(pts)
        rohr = _schlauch(lin, BEIN_R[:len(BEIN_R) // 2 + 1] if ohne else bein_radien(n))
        fuss = None if ohne else Polygon([(x + a, y + b) for a, b in schuh(theta)]).buffer(-.12)
        bs.append(dict(rohr=rohr, fuss=fuss, tiefe=max(t for _, t in pp), start=xy[0]))
    bs.sort(key=lambda b: b["tiefe"])
    davor = [b for b in bs if vorn and b["tiefe"] > .25]
    # Kopf; geneigt wird um den Hals
    r = KOPF_R
    kx, ky = KOPF_VOR * st, -(KOPF_Z + hebung - kopf_dz)
    dreh_um = (kx, ky + r * .95)
    w = math.radians(neigung)
    mitte = (kx + r * .95 * math.sin(w), dreh_um[1] - r * .95 * math.cos(w))
    # Arme: Rohr und Hand
    lagen, haende, handformen = {"hinten": [], "zwischen": [], "vorn": []}, {}, {}
    for a, g, seite in zip(arme, geloest, (-1, 1)):
        pp = [punkt(theta, seite * x, v / EINHEIT, z + hebung) for x, v, z in (g["S"], g["E"], g["T"])]
        xy, tf = [p for p, _ in pp], [t for _, t in pp]
        lin = _dicht(_ellbogen(xy))
        lage = lage_im_bild(lage_von(g["lage"], xy, tf, (kx, ky), theta), theta, xy, (kx, ky), bool(davor))
        rohr = _schlauch(lin, ARM_R)
        if lage == "kreuzt":                  # der Oberarm liegt hinter dem Körper, der Unterarm davor
            rohr, lage = _schliessen(rohr.difference(rumpf).union(unterarm(lin, xy[1])), .3), "vorn"
        handformen[seite] = _faeustling(lin, g["hand"], g["daumen"])
        lagen[lage].append(dict(rohr=rohr, hand=handformen[seite], tiefe=max(tf), start=xy[0]))
        haende[seite] = xy[2]
    for v in lagen.values():
        v.sort(key=lambda a: a["tiefe"])
    # Ein Arm hinter dem Körper, von dem nur ein Buckel vorsteht, fällt ganz weg
    deckt = unary_union([rumpf, kreis(*mitte, r), *(b["rohr"] for b in bs)])
    lagen["hinten"] = [a for a in lagen["hinten"] if a["rohr"].union(a["hand"]).difference(deckt).area > STUMMEL]
    # Die Teile von hinten nach vorn: (Fläche, Stelle ohne Rand)
    teile = []
    arm_teile = lambda lage: [(g, None) for a in lagen[lage] for g in (a["rohr"], a["hand"])]
    def bein_teile(b):
        offen = None
        if b in davor and abs(st) > .1:
            offen = kreis(*b["start"], BEIN_R[0] + 1.6).intersection(rumpf.buffer(.2))
        return [(b["rohr"], offen)] + ([(b["fuss"], None)] if b["fuss"] is not None else [])
    teile += arm_teile("hinten")
    for b in bs:
        if b not in davor:
            teile += bein_teile(b)
    teile.append((rumpf, None))
    for b in davor:
        teile += bein_teile(b)
    teile += arm_teile("zwischen") + [(kreis(*mitte, r), None)] + arm_teile("vorn")
    # Von vorn nach hinten: Was ein Teil zeigt, ist seine Fläche ohne alles, was davor liegt
    S, linien, kopfrand = Polygon(), [], []
    rund = kreis(*mitte, r)
    for g, offen in reversed(teile):
        sicht = [q for q in _teile(g.difference(S)) if q.geom_type == "Polygon" and q.area > SPLITTER
                 and not q.buffer(-1.1).is_empty]
        if not sicht:
            continue
        rand = g.boundary.intersection(unary_union(sicht).buffer(.02)).difference(S)
        if offen is not None:
            rand = rand.difference(offen)
        linien += _linien(rand)
        if g.equals(rund):
            kopfrand = _linien(rand)
        S = unary_union([S, *sicht]).buffer(.03).buffer(-.03)
    S = _groesste(S)
    S = Polygon(S.exterior, [i for i in S.interiors if Polygon(i).buffer(-.9).area > 1])
    # Auf dem Umriss steht der Rand schon: Innen bleibt, was ein Teil vor einem anderen zeichnet
    aussen = S.boundary.buffer(.12)
    linien = [l for g in linien for l in _linien(g.difference(aussen).intersection(S)) if l.length > 1.2]
    vorn_arme = [a["rohr"].union(a["hand"]) for a in lagen["vorn"]]
    schultern = unary_union([kreis(*a["start"], 9.5) for a in lagen["vorn"]] or [Point()])
    return dict(flaeche=S, linien=linien, rumpf=rumpf, kopfrand=kopfrand, kopf=(kx, ky), dreh_um=dreh_um, haende=haende,
                arme=unary_union(vorn_arme or [Point()]).difference(schultern), arme_ganz=unary_union(vorn_arme or [Point()]),
                handformen=handformen)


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


def umriss_pfad(ring, k):
    """Ein geschlossener Umriss: weich wie _pfad, aber mit Ecken, wo zwei Teile aufeinandertreffen. Dort treffen
    ihn die inneren Linien genau."""
    fein = list(ring.simplify(.01).coords)[:-1]
    n = len(fein)
    winkel = [_polar(fein[i - 1], fein[i]) for i in range(n)]
    ecken = [i for i in range(n) if abs(_dreh(winkel[(i + 1) % n] - winkel[i])) > ECKE]
    if len(ecken) < 2:
        return _pfad(ring.coords, k, True)
    zug = ""
    for a, b in zip(ecken, ecken[1:] + [ecken[0] + n]):
        d = _pfad([fein[i % n] for i in range(a, b + 1)], k, False)
        zug += d if not zug else " " + d[d.index(" ") + 1:]
    return zug + " Z"


@functools.lru_cache(maxsize=4096)
def _svg(schluessel, k, farbe, flaeche):
    g = form(*schluessel)
    S = g["flaeche"]
    d = " ".join(umriss_pfad(r, k) for r in [S.exterior, *S.interiors])
    s = (f'<path d="{d}" fill="{flaeche}" fill-rule="evenodd" stroke="{farbe}" stroke-width="{UMRISS}" '
         f'stroke-linejoin="round"/>')
    if g["linien"]:
        s += (f'<path d="{" ".join(_pfad(l.coords, k, False) for l in g["linien"])}" fill="none" stroke="{farbe}" '
              f'stroke-width="{UMRISS}" stroke-linecap="round" stroke-linejoin="round"/>')
    return s


def zeichne(schluessel, k=1.0, farbe="#000000", flaeche="#FFFFFF"):
    """Die Form als SVG im Maß k; schluessel sind die Angaben für form()."""
    return _svg(schluessel, k, farbe, flaeche)
