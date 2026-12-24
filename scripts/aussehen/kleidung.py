"""Kleidung, Schuhe, Handschuhe und Gürtel der Hausfigur als Zonen des Körpers (grund.py).

kleid(K) liegt unter dem Umriss, davor(K) darüber. Muster enden an einer
geschwungenen Kragenlinie, der Hals darüber bleibt frei (Auftraggeber, 23. 12. 2026)."""

from .grund import *  # noqa: F401,F403

TEILE = {}
T = -36  # Taille
OBEN = -72  # so hoch reicht der Stoff; der freie Hals liegt darüber


def z(name, gruppe, kleid=None, davor=None):
    TEILE[name] = dict(gruppe=gruppe, kleid=kleid, davor=davor)


# ── Zonen ───────────────────────────────────────────────────────────────────
def fl(g, m):
    return F(g, m, 0, hart=True)


def hemd(K, aerm=1, m=WEISS, unten=T):
    g = U(K.rumpf(OBEN, unten), K.aermel(min(aerm, 0.9)))
    return fl(g.intersection(box(-90, OBEN - K.heb, 90, 60)), m)


def quer(K, y, w=2.5):
    return linien(K.quer(y), w=w)


def hose(K, bis=-9, m=RASTER, oben=T):
    return [fl(K.rumpf(oben, bis), m), quer(K, bis, 2)]


def saum(K, a, w=2.5):
    return linien(K.saum(a), w=w)


SOHLE = 1.2  # Höhe, ab der ein Schuh Sohle ist


def schuhe(K, oben=-7, m=WEISS):
    """Heller Schuh mit Sohle in Tinte und Naht am Schaft: Zwei Schuhe aus Tinte verschmelzen im Gehen."""
    return [fl(K.fuesse(oben), m), fl(K.fuesse(SOHLE), INK), naht(K, oben, w=2)]


def socken(K, oben, unten, m):
    return fl(K.fuesse(oben).difference(K.fuesse(unten)), m)


def naht(K, *ys, w=2.2):
    return linien(*[K.bein_naht(y) for y in ys], w=w)


def guertel(K, y=T, h=4.6, m=INK):
    return fl(K.rumpf(y - h / 2, y + h / 2), m)


def weste(K, m, oben=OBEN, unten=-34, rand=True):
    b = 60 if abs(sn(K.th)) > 0.9 else 13.4 + 1.6 * abs(sn(2 * K.th))
    g = K.rumpf(oben, unten).intersection(box(-b, -120, b, 0))
    if not rand:
        return [fl(g, m)]
    kante = g.boundary.intersection(K.S.buffer(-0.8))
    return [fl(g, m), linien(kante.intersection(box(-60, oben + 0.3 - K.heb, 60, unten - 0.3 - K.heb)), w=2)]


def rock(K, oben, unten, breit, m, falten=()):
    """Ein Rock hängt vom Bund; im Sitzen liegt er auf den Beinen."""
    if K.sitzt:
        unten = min(unten, -10)
        return [fl(K.rumpf(oben, unten), m), quer(K, unten), quer(K, oben)]
    h, b = K.heb, breit * (1 - 0.1 * abs(sn(K.th)))
    x0, _, x1, _ = K.leib.intersection(box(-60, oben - 1 - h, 60, oben + 1 - h)).bounds
    x0, x1, mitte = x0 - 0.6, x1 + 0.6, (oben + unten) / 2
    g = G(
        (x0, oben - 4),
        (x0, oben),
        (-b * 0.84, mitte),
        (-b, unten),
        (0, unten + 2.4),
        (b, unten),
        (b * 0.84, mitte),
        (x1, oben),
        (x1, oben - 4),
    ).intersection(box(-60, oben, 60, 40))
    g = affinity.translate(g, 0, -h)
    bauch = K.leib.intersection(box(-60, oben - h, 60, -23 - h))
    if bauch.difference(g).area > 25:  # der Stoff fällt über den Bauch
        g = U(g, bauch.buffer(0.6)).convex_hull.intersection(box(-60, oben - h, 60, 60))
    out = [fl(g.difference(K.frei.buffer(0.6)), m), linien(g.boundary.difference(K.frei.buffer(0.9)), w=2.5)]
    if falten:
        zug = [affinity.translate(L((x * 0.6, oben + 5), (x, mitte), (x * 1.2, unten - 3)), 0, -h) for x in falten]
        out.append(linien(*[g.difference(K.frei.buffer(2)) for g in zug]))
    return out


def frei(vorn=5, *formen, h=(), nach=(), **mehr):
    """Zeichnungen, dann der freie Hals mit geschwungenem Ausschnitt, dann was darüber liegt."""

    def davor(K):
        out = [K.druck(*formen)] if formen else []
        out += [K.druck(*h, hinten=True)] if h else []
        out.append(K.halsausschnitt(vorn, **mehr))
        return out + ([K.druck(*nach)] if nach else [])

    return davor


# ── Zeichnungen der Vorderansicht ───────────────────────────────────────────
def knoepfe(ys, x=0, r=1):
    return F(U(*[C(x, y, r) for y in ys]), INK, 0)


def schnalle(y=T):
    return F(box(-3.4, y - 3.2, 3.4, y + 3.2), WEISS, 2, hart=True)


SPITZ = F(
    U(V((0, -62.6), (-9.6, -69), (-10.6, -64), (-5, -57)), V((0, -62.6), (9.6, -69), (10.6, -64), (5, -57))),
    WEISS,
    2,
    hart=True,
)
KRAWATTE = F(V((-2, -61), (2, -61), (3.6, -43), (0, -38.6), (-3.6, -43)), INK, 0, hart=True)
KNOTEN = F(V((-2.6, -63), (2.6, -63), (1.8, -59.4), (-1.8, -59.4)), INK, 1)
FLIEGE = F(beide(V((0, -61.6), (7, -65), (7, -58))), INK, 1)
KNOPFLEISTE = linien(GL((0, -62), (0, T)))

# ── Oberteile, mit passender Hose ───────────────────────────────────────────
z("T-Shirt, Hose", "kleidung", lambda K: [hemd(K, 0.5), hose(K), saum(K, 0.5), quer(K, T)], frei())
z(
    "Streifenpullover",
    "kleidung",
    lambda K: [hemd(K, 1, STREIF), saum(K, 0.94), quer(K, T), schuhe(K)],
    frei(6, band=3.2),
)
z(
    "Hemd",
    "kleidung",
    lambda K: [hemd(K), hose(K, m=FEIN), saum(K, 0.9), quer(K, T)],
    frei(4.4, KNOPFLEISTE, knoepfe((-56, -50, -44)), nach=(SPITZ,)),
)
z(
    "Hemd, Krawatte",
    "kleidung",
    lambda K: [hemd(K), hose(K, m=RASTER), saum(K, 0.9), guertel(K), schuhe(K)],
    frei(4.4, KRAWATTE, nach=(SPITZ, KNOTEN)),
)


def hosentraeger(K):
    vorn = F(beide(V((7.2, -65), (10, -65), (9.4, T), (6.4, T))), INK, 0, hart=True)
    hinten = F(
        U(
            V((7.2, -65), (10, -65), (1.6, -48), (-1.6, -48)),
            V((-7.2, -65), (-10, -65), (-1.6, -48), (1.6, -48)),
            V((-1.5, -49), (1.5, -49), (1.5, T), (-1.5, T)),
        ),
        INK,
        0,
        hart=True,
    )
    return [K.halsausschnitt(4.4), K.druck(vorn), K.druck(hinten, hinten=True), K.druck(SPITZ, FLIEGE)]


z("Fliege, Hosenträger", "kleidung", lambda K: [hemd(K), hose(K, m=FEIN), saum(K, 0.9)], hosentraeger)
z(
    "Blazer",
    "kleidung",
    lambda K: [hemd(K, 1, RASTER, -33), hose(K, m=WEISS, oben=-33), saum(K, 0.92), quer(K, -33), schuhe(K)],
    frei(
        5,
        # ohne Knopf; schräg und im Sitzen bleibt nur das nahe Revers (druck: schmale Teile entfallen)
        nach=(
            # am Hals deckt Weiß die Linie des Ausschnitts: Neben dem Revers bliebe von ihr nur ein kurzer Strich
            F(V((-12, -70), (12, -70), (12, -63), (6, -58), (-6, -58), (-12, -63)), WEISS, 0, hart=True),
            F(V((-5.6, -67), (5.6, -67), (0, -46)), WEISS, 0, hart=True),
            linien(GL((0, -46), (0, -33)), w=2.2),
            F(beide(V((5.6, -67.4), (10.4, -64), (9.6, -57), (0, -45.6))), WEISS, 2.2, hart=True),
        ),
    ),
)
z(
    "Karohemd offen",
    "kleidung",
    lambda K: [hemd(K, 0.72, KARO, -34), hose(K, m=FEIN, oben=-34), saum(K, 0.72), quer(K, -34)],
    frei(
        5.4,
        F(V((-4.6, -68), (4.6, -68), (6, -34.6), (-6, -34.6)), WEISS, 0, hart=True),
        linien(beide(GL((4.6, -66), (6, -34.6))), w=2.2),
    ),
)


def kapuze(K):
    hinten = F(G((-10, -66), (0, -67.6), (10, -66), (8, -57), (0, -49), (-8, -57)), WEISS, 2.4)
    vorn = F(V((-12, -69), (12, -69), (12, -63), (6, -57), (0, -55.4), (-6, -57), (-12, -63)), WEISS, 2.4, hart=True)
    return [
        K.druck(hinten, hinten=True),
        K.druck(
            vorn,
            linien(L((-7, -68), (0, -60.6), (7, -68)), w=2),
            linien(GL((-3, -56), (-3.4, -48)), GL((3, -56), (3.4, -47))),
            linien(GL((-7, -46), (7, -46), (10, -38.6)), GL((-7, -46), (-10, -38.6)), w=2),
        ),
    ]


z(
    "Kapuzenpullover",
    "kleidung",
    lambda K: [hemd(K, 1, WEISS, -33), hose(K, m=RASTER, oben=-33), saum(K, 0.92), quer(K, -37.6, 2), quer(K, -33)],
    kapuze,
)
z(
    "Rollkragen",
    "kleidung",
    lambda K: [hemd(K, 1, FEIN, -34), hose(K, m=WEISS, oben=-34), saum(K, 0.92), quer(K, -34)],
    lambda K: K.halsband(-70, -63.5),
)


def latz(K):
    vorn = F(box(-9, -54, 9, -38.6), WEISS, 2.4, hart=True)
    tasche = linien(GL((-4, -49), (4, -49), (4, -43), (-4, -43), (-4, -49)), w=1.8)
    return [
        K.druck(vorn, linien(beide(GL((8, -53), (9.6, -65))), w=3), tasche),
        K.druck(linien(GL((9.6, -65), (-7, -38)), GL((-9.6, -65), (7, -38)), w=3), hinten=True),
        K.halsausschnitt(),
    ]


z(
    "Latzhose",
    "kleidung",
    lambda K: [hemd(K, 0.5, STREIF), hose(K, -8, WEISS, -38), saum(K, 0.5), quer(K, -38), schuhe(K)],
    latz,
)
z(
    "Strickjacke",
    "kleidung",
    lambda K: [
        hemd(K, 1, WEISS, -32),
        hose(K, m=RASTER, oben=-32),
        saum(K, 0.9),
        saum(K, 0.78, 1.6),
        quer(K, -32),
        quer(K, -36.6, 1.6),
    ],
    frei(
        4.4,
        F(V((-7, -68), (7, -68), (0, -48)), FEIN, 0, hart=True),
        linien(GL((-8.6, -66), (0, -48), (8.6, -66)), GL((0, -48), (0, -32)), w=2.2),
        knoepfe((-44, -39.4), 2.8, 1.1),
    ),
)
z(
    "Weste",
    "kleidung",
    lambda K: [
        hemd(K),
        hose(K, m=FEIN, oben=-33.6),
        weste(K, RASTER),
        K.druck(F(V((-8, -70), (8, -70), (0, -50)), WEISS, 0, hart=True)),
        saum(K, 0.9),
        quer(K, -34),
    ],
    frei(
        4.4,
        linien(GL((-8, -66), (0, -50), (8, -66)), GL((0, -50), (0, -34)), w=2.2),
        knoepfe((-46, -41), 2.6, 1.1),
        nach=(SPITZ,),
    ),
)
z(
    "Rock",
    "kleidung",
    lambda K: [hemd(K, 0.5), saum(K, 0.5), schuhe(K)],
    lambda K: [rock(K, -40, -16, 22, KARO), guertel(K, -40, 4), K.halsausschnitt()],
)
z(
    "Kleid",
    "kleidung",
    lambda K: [hemd(K, 0.3, RASTER, -40), saum(K, 0.3), schuhe(K, -5)],
    lambda K: [rock(K, -42, -13, 24, RASTER), quer(K, -42), K.halsausschnitt(7.4)],
)
z(
    "Langes Kleid",
    "kleidung",
    lambda K: [hemd(K, 1, WEISS, -40), saum(K, 0.92)],
    lambda K: [rock(K, -44, -4, 23, WEISS, (-7, 0, 7)), K.halsausschnitt()],
)
z(
    "Kittel",
    "kleidung",
    lambda K: [hemd(K, 1, WEISS, -16), hose(K, m=FEIN, oben=-16) if not K.sitzt else [], saum(K, 0.92), quer(K, -16)],
    lambda K: [
        frei(
            4.4,
            F(V((-5, -68), (5, -68), (0, -50)), RASTER, 0, hart=True),
            nach=(
                linien(GL((0, -50), (0, -24 if K.sitzt else -16)), w=2.2),
                F(beide(V((5, -67.6), (9.8, -65), (8, -57), (0, -49.6))), WEISS, 2, hart=True),
                knoepfe((-44, -37, -30), 2.8, 1.1),
                linien(GL((5, -45), (10, -45), (10, -39), (5, -39), (5, -45))),
            ),
        )(K),
        K.druck(linien(GL((-7, -38), (7, -38)), GL((0, -38), (0, -24 if K.sitzt else -16)), w=2), hinten=True),
    ],
)
STREIFEN = F(beide(box(6, -70, 9.6, -33)), INK, 0, hart=True)
z(
    "Warnweste",
    "kleidung",
    lambda K: [
        hemd(K, 1, RASTER),
        hose(K, m=FEIN, oben=-33.6),
        weste(K, WEISS, unten=-33),
        weste(K, INK, -44, -40, False),
        saum(K, 0.92),
        quer(K, -33),
    ],
    frei(6, STREIFEN, linien(GL((0, -66), (0, -33)), w=2), h=(STREIFEN,)),
)
z(
    "Regenmantel",
    "kleidung",
    lambda K: [hemd(K, 1, WEISS, -19), saum(K, 0.9), quer(K, -19), schuhe(K, -13)],
    lambda K: [
        K.halsband(-69, -61.6),
        K.druck(
            linien(GL((0, -60), (0, -24 if K.sitzt else -19)), w=2.2),
            F(U(*[box(-3.4, y - 1.1, 3.4, y + 1.1) for y in (-54, -45, -36, -27)]), INK, 0, hart=True),
            linien(beide(GL((6, -32), (12, -34))), w=2.2),
        ),
    ],
)
z(
    "Schürze",
    "kleidung",
    lambda K: [hemd(K, 0.72, STREIF), hose(K, m=RASTER), saum(K, 0.72)],
    frei(
        5,
        F(
            V((-7, -58), (7, -58), (8, -44), (12, -40), (12, -20.6), (-12, -20.6), (-12, -40), (-8, -44)),
            WEISS,
            2.3,
            hart=True,
        ),
        linien(beide(L((7, -58), (9.4, -66))), GL((-6, -34), (6, -34), (6, -27), (-6, -27), (-6, -34)), w=1.8),
        h=(
            linien(
                GL((-13, -40), (13, -40)),
                L((0, -40), (-4, -43.6), (-6, -40), (0, -40)),
                L((0, -40), (4, -43.6), (6, -40), (0, -40)),
                GL((0, -40), (-3, -32)),
                GL((0, -40), (3, -32)),
                w=1.8,
            ),
        ),
    ),
)
NUMMER = linien(
    GL((-5.4, -53), (-1.4, -53), (-4, -43)),
    GL((6, -53), (2, -53), (2, -49), (5.6, -48.4), (5.6, -43.6), (1.6, -43.6)),
    w=2.4,
)
z(
    "Sporttrikot",
    "kleidung",
    lambda K: [
        hemd(K, 0.42, WEISS, -34),
        hose(K, -20, FEIN, -34),
        saum(K, 0.42),
        quer(K, -34),
        schuhe(K),
        naht(K, -13, -10.4, w=1.8),
    ],
    frei(6.4, NUMMER, h=(NUMMER,)),
)
z(
    "Shorts, Sandalen",
    "kleidung",
    lambda K: [
        hemd(K, 0.5, FEIN),
        hose(K, -17, WEISS),
        saum(K, 0.5),
        quer(K, T),
        naht(K, -17, w=2.5),
        naht(K, -4, 1, w=3),
    ],
    frei(),
)


def poncho(K):
    s = 1 - 0.14 * abs(sn(K.th))
    q = lambda *p: [(x * s, y - K.heb) for x, y in p]  # noqa: E731
    zick = [(x, -38.6 - abs(x) * 0.26 + (2.4 if i % 2 else -1)) for i, x in enumerate(range(-20, 21, 5))]
    return [
        F(
            G(
                *q(
                    (-9, -68),
                    (-25, -50),
                    (-33, -31),
                    (-14, -27),
                    (0, -23),
                    (14, -27),
                    (33, -31),
                    (25, -50),
                    (9, -68),
                    (0, -66),
                )
            ),
            WEISS,
            2.5,
        ),
        linien(
            L(*q((-30.4, -38), (0, -31.6), (30.4, -38))),
            L(*q((-28.4, -42.6), (0, -36), (28.4, -42.6))),
            GL(*q(*zick)),
            w=2,
        ),
        K.halsband(-69.4, -63.6),
    ]


z("Poncho", "kleidung", None, poncho)

# ── Einzelne Stücke ─────────────────────────────────────────────────────────
z("Gürtel", "guertel", lambda K: guertel(K, -36, 5), lambda K: K.druck(schnalle(-36)))
z(
    "Werkzeuggürtel",
    "guertel",
    lambda K: guertel(K, -36, 5),
    lambda K: K.druck(
        schnalle(-36),
        F(box(5.6, -34, 12, -26), WEISS, 2, hart=True),
        linien(GL((7.4, -34), (7.4, -39)), GL((10, -34), (10, -38)), w=2.2),
    ),
)
ENDE = G((4.6, -62), (10.4, -61), (11, -50), (12, -41), (8.6, -40), (5, -41), (5.2, -52))
z(
    "Schal",
    "schal",
    None,
    lambda K: [
        K.druck(
            F(ENDE, WEISS, 2.4),
            fl(
                U(
                    *[
                        LineString([(3.6, y), (8.4, y + 1.3), (13, y)])
                        .buffer(1.25, cap_style="flat")
                        .intersection(ENDE)
                        for y in (-55, -49.6, -44.2)
                    ]
                ),
                INK,
            ),
        ),
        K.halsband(-70, -61.6, WEISS, 2.4, streifen=((0.2, 0.42), (0.64, 0.86))),
    ],
)
z("Fäustlinge", "handschuhe", lambda K: [fl(K.haende(), RASTER), saum(K, 0.97)])


def lang(K):
    t = []
    for h, a in K.arme.items():
        oben = LineString(a["lin"][: int(len(a["lin"]) * 0.62)]).buffer(8.5, cap_style="flat")
        t.append(K.nur(h, a["ganz"].difference(oben)).difference(Point(*a["lin"][0]).buffer(9)))
    return fl(U(*t).intersection(K.S), FEIN)


z("Handschuhe, lang", "handschuhe", lang)


def senkel(K, ys, b=3, **t):
    """Schnürung nur, wo der Schuh von vorn zu sehen ist."""
    if cs(K.th) < 0.3 or K.sitzt:
        return []
    out = []
    for i, p in enumerate(K.beine):
        x, boden = p["lin"].coords[-1][0] + 3 * sn(K.th), p["lin"].coords[-1][1] + 2
        out += [GL((x - b, y + boden), (x + b, y + boden)).intersection(K.bein_ende(i, -14)) for y in ys]
    return [linien(*out, **t)]


z("Turnschuhe", "schuhe", lambda K: [schuhe(K, -8, WEISS), naht(K, 2.4, -8), *senkel(K, (-5.4, -2.6), w=1.7)])
z("Halbschuhe, Socken", "schuhe", lambda K: [socken(K, -13, -3.4, STREIF), schuhe(K, -4), naht(K, -13, w=1.8)])
z("Stiefel", "schuhe", lambda K: [schuhe(K, -15, FEIN), *senkel(K, (-11, -7.6, -4.2), w=1.8)])
z("Gummistiefel", "schuhe", lambda K: [schuhe(K, -17, WEISS), naht(K, -17, w=2.5), naht(K, -14, w=1.8), naht(K, 2.6)])
z("Schnürschuhe hoch", "schuhe", lambda K: [schuhe(K, -11, RASTER), naht(K, -11, w=2.5)])
