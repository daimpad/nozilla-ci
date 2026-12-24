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
         (58, 14.6, 12.2, 12.7), (64, 12.4, 10.8, 11.4), (69.5, 10.4, 9.7, 10.2), (75, 10.2, 10, 10.2)]
KOPF_R = 15.5                     # Radius des Kopfes
KOPF_Z = 81.5                     # Höhe der Kopfmitte
KOPF_VOR = 1.6                    # im Profil sitzt der Kopf so weit vor dem Rumpf
HUEFTE = 26                       # hier setzen die Beine an
BEIN_R = (6.8, 5.6, 5.0)          # Radius eines Beins von der Hüfte zum Knöchel
PROTHESE = None                   # Nummer des Beins (0 links, 1 rechts im Bild), das eine Prothese ist
PROTHESE_ROHR = 2.4               # Radius ihres Rohrs unter dem Schaft: im Maß 2 bleiben 4 px Licht zwischen den Linien
SCHULTER = (11.6, 57.5)           # seitlich, Höhe
KNOCHEN = (15.6, 13.8)            # Oberarm und Unterarm
KNOCHEN_HUEFTE = (18.6, 16.4)     # Hand an der Hüfte: länger, damit der Arm frei steht
ARM_R = (4.4, 4.0, 3.6, 3.3, 3.0)  # Radius von der Schulter zum Handgelenk (schlanker seit 24. 12. 2026)
UMRISS = 2.5                      # Strich, in jeder Größe gleich

# Hand: Ballen für die vier Finger und ein Daumen, je als Mittellinie (längs,
# quer) ab dem Handgelenk, dazu drei Radien des Ballens.
HAND = {
    "locker": (((-3, 0), (2.5, -.4), (7.4, -.1)), ((-5, .8), (-1, 3.3), (2.0, 6.5), (4.8, 8.3)), (3.8, 4.9, 4.2)),
    "offen": (((-3, 0), (3.0, -.5), (8.0, -1.1)), ((-5, .8), (-1.0, 3.4), (1.8, 6.6), (4.0, 9.6)), (3.8, 4.9, 4.2)),
    "zeigen": (((-3, 0), (4, -.2), (9.4, -.3)), ((-5, .8), (-.8, 3.2), (2.4, 6.0), (5.4, 7.8)), (3.8, 4.6, 3.6)),
    # runde Faust am Unterarm quer vor dem Körper, der Daumen steht senkrecht darüber
    "daumen": (((-3, 0), (1.5, -.4), (4.6, -.6)), ((-3, .8), (.6, 3), (1.2, 7), (1.2, 11.4)), (3.8, 5.0, 5.2)),
    # abgewandter Arm und Profil: der Unterarm geht vom Körper weg
    "daumen-fern": (((-3, 0), (1, -.5), (3.8, -.8)), ((-3, .8), (.8, 3), (3, 6.8), (4.8, 11)), (3.8, 5.0, 5.2)),
    # am Kinn: die Finger gebeugt, der Daumen an der Wange
    "kinn": (((-3, 0), (2.5, .2), (6, 1)), ((-4, .8), (-.6, 3.4), (2.6, 6.2), (6.2, 7.4)), (3.8, 4.7, 4.2)),
    "faust": (((-3, 0), (2.4, 0), (5.4, 0)), ((-4, .8), (0, 3.6), (2.8, 5.4), (5.2, 5.6)), (3.8, 4.9, 4.2)),
    # an der Hüfte liegt der Daumen hinten: er bleibt im Ballen
    "huefte": (((-3, 0), (2.5, .2), (6.6, .4)), ((-4, 0), (-1, .4), (1.5, .6), (3.5, .6)), (3.8, 4.9, 4.2)),
    # abgewandter Arm: der Daumen zeigt vom Betrachter weg und bleibt im Ballen
    "abgewandt": (((-3, 0), (2.5, 0), (7.0, 0)), ((-4, 0), (-1, .2), (1.5, .3), (3.5, .3)), (3.8, 4.7, 4.0)),
}
DAUMEN_R = (2.6, 2.6, 2.4, 2.2)
HANDGELENK = (3.4, 3.2, 3.0)      # Unterarm an der Hand
HAND_MASS = 0.8                   # Größe der Hand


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


def _schulterbogen(ring, schultern, haende, kopf):
    """Schultern und Hals in einem Bogen; Hände und Kopfrund bleiben, wie sie sind."""
    fein = _abtasten(ring)
    out = []
    for x, y in zip(_glocke(fein, 4.6), fein):
        w = (_stufe((19 - min(math.dist(y, a) for a in schultern)) / 8)
             * _stufe((min(math.dist(y, h) for h in haende) - 9) / 5))
        if y[1] < kopf[1] + 12:
            w *= _stufe((math.dist(y, kopf) - 15.6) / 3)
        out.append(_mische(y, x, w))
    return out


def _ruhig(ring, haende):
    """Der ganze Umriss, an den Händen feiner, sonst verschwände der Daumen."""
    q = _abtasten(ring)
    return [_mische(y, x, min(1, max(0, (min(math.dist(x, h) for h in haende) - 8.5) / 4)))
            for x, y in zip(_glocke(q, 1.9), _glocke(q, .55))]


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


def _loese(a, seite, theta):
    """Schulter, Ellbogen, Handgelenk im Raum (x, v in Bildpunkten, z) und die Hand."""
    S = (SCHULTER[0], 0.0, SCHULTER[1])
    st, _ = _winkel(theta)
    if a[0] == "arm":
        _, pts, hand, lage, laengen = a
        roh = [(x, v * EINHEIT, z) for x, v, z in pts]
        pol = _minus(roh[0], S) if len(roh) > 1 else (.5, -.4, -.8)   # gestreckt: leicht nach unten außen
        E, T = _knochen(S, roh[-1], pol, laengen, .97 if len(roh) > 1 else .985)
        xy = [punkt(theta, seite * x, v / EINHEIT, z)[0] for x, v, z in (S, E, T)]
        return dict(S=S, E=E, T=T, hand=HAND[hand], daumen=_daumenseite(xy, hand, st), lage=lage,
                    laengen=laengen, hueft=1.0 if hand == "huefte" else 0.0)
    _, x, y, e = a
    p, q = _loese(x, seite, theta), _loese(y, seite, theta)
    if e <= 0 or e == 1:
        return p if e <= 0 else q
    mi = lambda m, n: tuple(i + (j - i) * e for i, j in zip(m, n))
    ue = min(1, e)
    laengen = mi(p["laengen"], q["laengen"])
    E, T = _knochen(S, mi(p["T"], q["T"]), _minus(mi(p["E"], q["E"]), S), laengen, .985)
    return dict(S=S, E=E, T=T, laengen=laengen, lage=(p if e < .5 else q)["lage"],
                hand=(tuple(mi(i, j) for i, j in zip(p["hand"][0], q["hand"][0])),
                      tuple(mi(i, j) for i, j in zip(p["hand"][1], q["hand"][1])), mi(p["hand"][2], q["hand"][2])),
                daumen=p["daumen"] + (q["daumen"] - p["daumen"]) * ue, hueft=p["hueft"] + (q["hueft"] - p["hueft"]) * ue)


def arm_im_bild(a, seite, theta, hebung=0.0):
    """Schulter, Ellbogen und Handgelenk im Bild und ihre Tiefe zum Betrachter."""
    g = _loese(a, seite, theta)
    pp = [punkt(theta, seite * x, v / EINHEIT, z + hebung) for x, v, z in (g["S"], g["E"], g["T"])]
    return [p for p, _ in pp], [t for _, t in pp]


def _ellbogen(xy, rund=7):
    """Ober- und Unterarm gerade, nur um den Ellbogen weich gebogen."""
    a, e, b = xy
    da, db = math.dist(a, e) or 1, math.dist(e, b) or 1
    ra, rb = min(rund, da * .8), min(rund, db * .6)
    p, q = _mische(e, a, ra / da), _mische(e, b, rb / db)
    return [a] + [tuple((1 - t) ** 2 * p[i] + 2 * t * (1 - t) * e[i] + t * t * q[i] for i in (0, 1))
                  for t in [j / 10 for j in range(11)]] + [b]


def _faeustling(lin, hand, daumenseite):
    """Ein Ballen für die vier Finger, dazu ein kurzer Daumen."""
    e, v = lin[-1], lin[-3]
    L = math.dist(e, v) or 1
    ux, uy = (e[0] - v[0]) / L, (e[1] - v[1]) / L
    nx, ny = -uy * daumenseite, ux * daumenseite
    P = lambda u, n: (e[0] + ux * u + nx * n, e[1] + uy * u + ny * n)
    ballen, daumen, rb = hand
    m = HAND_MASS
    b = _schlauch([P(u * m, n * m) for u, n in kurve(ballen, 8)], [r * m for r in rb])
    d = _schlauch([P(u * m, n * m) for u, n in kurve(daumen, 8)], [r * m for r in DAUMEN_R])
    # Handgelenk: Ballen und Daumen je für sich weich an den Unterarm, der Spalt bleibt offen
    unterarm = _schlauch(lin[-9:], HANDGELENK)
    return _schliessen(_schliessen(unterarm.union(b), 13).union(_schliessen(unterarm.union(d), 9)), .4)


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
        g = _schlauch(lin, bein_radien(n)).union(Polygon([(fuss[0] + x, fuss[1] + y) for x, y in schuh(theta)]))
        if n != PROTHESE:                 # das Rohr der Prothese sitzt hart auf dem Fuß, ohne Kehle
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
    # Arme
    lagen = {"hinten": [], "zwischen": [], "vorn": []}
    haende = {}
    for g, a, seite in zip(geloest, arme, (-1, 1)):
        pp = [punkt(theta, seite * x, v / EINHEIT, z + hebung) for x, v, z in (g["S"], g["E"], g["T"])]
        xy, tf = [p for p, _ in pp], [t for _, t in pp]
        haende[seite] = xy[-1]
        lage = lage_von(g["lage"], xy, tf, (kx, ky), theta)
        lin = _dicht(_ellbogen(xy))
        hand = _faeustling(lin, g["hand"], g["daumen"])
        flaeche = _schlauch(lin, ARM_R).union(hand)
        falte, rest = None, Point()
        if lage != "hinten":              # gefalteter Arm: der Unterarm liegt vor dem Oberarm
            um = min(range(len(lin)), key=lambda i: math.dist(lin[i], xy[1]))
            um = min(max(um, 1), len(lin) - 2)
            vor = hand.union(_schlauch(lin[um:], ARM_R[2:]))
            ober = _schlauch(lin[:um + 1], ARM_R[:3])
            l = [x for x in _linien(vor.boundary.intersection(ober.buffer(-.4)).difference(kreis(*xy[1], 5.3)))
                 if x.length > 2]
            if l:
                falte = unary_union(l)
                rest = ober.buffer(.3).difference(vor.buffer(.3)).intersection(kreis(*xy[0], 14))
        frei = hand.union(LineString(lin[-11:]).buffer(ARM_R[2] + .3)).buffer(1.5)
        L = math.dist(lin[-1], lin[-3]) or 1
        lagen[lage].append(dict(
            form=flaeche, tiefe=max(tf), falte=falte, start=xy[0],
            gelenk=kreis(*xy[0], ARM_R[0] * 1.75).difference(frei).union(rest),
            ende=tuple(lin[-1][j] + (lin[-1][j] - lin[-3][j]) / L * 6 for j in (0, 1))))
    if profil:                            # ein Zipfel des hinteren Arms fällt weg
        lagen["hinten"] = [a for a in lagen["hinten"] if a["form"].difference(rumpf.buffer(2.5)).area > 45]
    for v in lagen.values():
        v.sort(key=lambda a: a["tiefe"])
    R, K = dict(form=rumpf, gelenk=None), dict(form=kopf, gelenk=None)
    davor = [b for b in bs if vorn and b["tiefe"] > .25]
    folge = [b for b in bs if b not in davor] + lagen["hinten"] + [R] + davor + lagen["zwischen"] + [K] + lagen["vorn"]
    glieder = lagen["hinten"] + lagen["zwischen"] + lagen["vorn"]
    enden = [a["ende"] for a in glieder] or [(0, 999)]
    # Weiche Übergänge an Hals, Schulter und Schritt
    roh = unary_union([p["form"] for p in folge])
    fugen = [_schliessen(rumpf.union(kopf), 15).intersection(kreis(kx * .6, ky + r * .92, 19))]
    for a in glieder:
        x, y = a["start"]
        g = rumpf.union(a["form"])
        fugen.append(_schliessen(g, 2.6 - 1.2 * hueft).intersection(kreis(x, y, 17)))
        oben = Polygon([(-40, y - 1), (40, y - 1), (40, ky + r * .8), (-40, ky + r * .8)])
        fugen.append(_schliessen(g, 14).intersection(oben).intersection(kreis(x, y, 13)))
    for b in bs:
        fugen.append(_schliessen(rumpf.union(b["form"]), 14 if profil else 6).intersection(kreis(*b["start"], 13)))
    if not vorn:
        fugen.append(_schliessen(unary_union([rumpf] + [b["form"] for b in bs]), 2.4)
                     .intersection(kreis(0, -huefte, 13)))
    fuge = unary_union(fugen)
    # Eine Kontur, dann glätten
    ganz = roh.union(fuge)
    S = _oeffnen(_schliessen(ganz, 1.3), 1.6)
    S = _groesste(S.difference(unary_union([kreis(*e, 9) for e in enden]).difference(ganz)))
    if glieder:
        S = _groesste(Polygon(_schulterbogen(S.exterior, [a["start"] for a in glieder], enden, (kx, ky)),
                              S.interiors).buffer(0))
    grenze = lambda i: 10 if i.centroid.y >= -HUEFTE * .8 else 12 if hueft > .5 else 30
    S = Polygon(_ruhig(S.exterior, enden),
                [_glocke(_abtasten(i), .8) for i in S.interiors if Polygon(i).area > grenze(i)])
    # Innere Linien: der Rand eines Teils, soweit er über einem anderen liegt
    innen = []
    schmal, tief = S.buffer(-1.0), S.boundary.buffer(ARM_R[2] * 4.6 / 4.7)
    naht = fuge.difference(roh).buffer(.5)
    for i, p in enumerate(folge):
        rand = p["form"].boundary
        weg = [q["gelenk"] for q in folge if q["gelenk"] is not None and (q is p or p is R)]
        if p is R:                        # kein Saum: der Rumpf geht in die Beine über
            weg += [b["form"].buffer(1.5) for b in bs if b not in davor]
        if p is K:
            weg.append(rumpf.buffer(1))
        weg += [q["form"].buffer(2.1) for q in folge[i + 1:]]
        if p is not K and not any(p is a for a in lagen["vorn"]):
            weg.append(naht)
        rand = rand.difference(unary_union(weg)).intersection(schmal)
        if p is R:                        # dicht neben der Außenkontur trägt ein Strich, zwei verklumpen
            nah = [g for g in _linien(rand.intersection(tief)) if g.length > 7]
            if nah:
                rand = rand.difference(unary_union(nah).buffer(.05))
        innen.append(rand)
        if p.get("falte") is not None:
            innen.append(p["falte"].difference(unary_union([q["form"].buffer(1.5) for q in folge[i + 1:]] or [Point()])))
    flach = [x for g in innen for x in _teile(g)]
    linien = [g for g in _linien(unary_union(flach)) if g.length > (8.5 if g.centroid.y < -22 else 4)] if flach else []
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
