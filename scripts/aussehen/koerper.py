"""Staturen und Merkmale des Körpers. Staturen ändern Maße aus kontur.py, solange eine Figur gezeichnet wird."""

from .grund import *  # noqa: F401,F403

TEILE = {}
RUMPF, ARM_R, SCHULTER = tuple(KO.RUMPF), tuple(KO.ARM_R), KO.SCHULTER


def z(name, gruppe, **t):
    TEILE[name] = dict(gruppe=gruppe, **t)


def glocke(z_, mitte, breite):
    return math.exp(-(((z_ - mitte) / breite) ** 2))


def breiter(faktor):
    """Rumpf unter dem Hals breiter oder schmaler."""
    return [(a, w * (1 + (faktor - 1) * min(1, max(0, (74 - a) / 14))), v * faktor, r * faktor) for a, w, v, r in RUMPF]


# arm_x: Verschiebung des hängenden Arms nach außen, je Lage (nah, fern) und Drehung
z(
    "Schmal",
    "statur",
    masse=dict(RUMPF=breiter(0.87), SCHULTER=(10, 57.5), ARM_R=tuple(a * 0.84 for a in ARM_R), BEIN_R=(5.4, 4.6, 4.2)),
)
z(
    "Kräftig",
    "statur",
    masse=dict(RUMPF=breiter(1.2), SCHULTER=(13.6, 57.5), ARM_R=tuple(a * 1.14 for a in ARM_R), BEIN_R=(8, 6.6, 5.6)),
    arm_x={("fern", 45): 2.2, ("nah", 180): 0.6},
)
z(
    "Runder Bauch",
    "statur",
    masse=dict(
        SCHULTER=(13, 57.5),
        RUMPF=[
            (
                a,
                w * 1.05 + 5.5 * glocke(a, 36, 11),
                v * 1.05 + 7 * glocke(a, 36, 11),
                r * 1.05 + 1.5 * glocke(a, 36, 11),
            )
            for a, w, v, r in RUMPF
        ],
    ),
    arm_x={("fern", 45): 3, ("nah", 180): 2, ("nah", 135): 2.4, ("fern", 135): -2},
)
z(
    "Breite Schultern",
    "statur",
    masse=dict(
        SCHULTER=(13.8, 57.5),
        ARM_R=(4.7, 4.2, 3.7, 3.2, 2.8),
        RUMPF=[(a, w + 3.4 * glocke(a, 55, 9), v, r) for a, w, v, r in RUMPF],
    ),
    arm_x={("nah", 0): -0.8, ("nah", 180): -1.8, ("fern", 135): -1.6},
)
z(
    "Breite Hüften",
    "statur",
    masse=dict(
        BEIN_R=(8.4, 6.2, 5),
        RUMPF=[(a, w + 5 * glocke(a, 28, 9) - 2.2 * glocke(a, 48, 7), v, r) for a, w, v, r in RUMPF],
    ),
    arm_x={("fern", 135): -7},
)


def ball(z_, v, mitte=38, r=17.5, vor=12.5, weich=2.2):
    """Tiefe nach vorn: ein Ball im Rumpf, weich mit ihm verbunden."""
    b = vor + math.sqrt(max(r * r - (z_ - mitte) ** 2, 0)) if abs(z_ - mitte) < r else 0
    return weich * math.log(math.exp(v / weich) + math.exp(b / weich))


z(
    "Schwanger",
    "statur",
    masse=dict(RUMPF=[(a, w + 2 * glocke(a, 38, 11), ball(a, v), r) for a, w, v, r in KO.kurve(RUMPF, 5)]),
    arm_x={("fern", 45): 5, ("nah", 135): 2, ("fern", 135): -1},
)
z(
    "Rücken gebeugt",
    "statur",
    masse=dict(RUMPF=[(a, w, v + 1.5 * glocke(a, 40, 9), r + 4.4 * glocke(a, 58, 8)) for a, w, v, r in RUMPF]),
)
z("Kind", "statur", skala=0.66, masse=dict(KOPF_R=20, KOPF_Z=84.5))
HOCH = 11  # so viel länger sind die Beine
z(
    "Groß",
    "statur",
    arm_x={("fern", 135): -7},
    masse=dict(
        RUMPF=[(a + HOCH, w * 0.95, v * 0.95, r * 0.95) for a, w, v, r in RUMPF],
        KOPF_Z=KO.KOPF_Z + HOCH,
        HUEFTE=KO.HUEFTE + HOCH,
        SCHULTER=(11.4, 57.5 + HOCH),
        KNOCHEN=(17.4, 16),
    ),
)


# ── Zeichnungen auf dem Kopf ────────────────────────────────────────────────
def kopf(*f, **mehr):
    return dict(kopf=[Druck(*f, zug=True, **mehr)])


z(
    "Sommersprossen",
    "haut",
    **kopf(F(beide(U(*[C(x, y, 0.72) for x, y in ((6, 2.6), (8.4, 1.4), (10.8, 2.6), (8.6, 4), (11.4, 0.2))])), INK, 0))
)
z("Muttermal", "haut", **kopf(F(C(8, 10, 1.1), INK, 0), punkte=True))  # unter dem Mundwinkel, frei vom Mund
z("Wangen", "haut", **kopf(F(beide(C(9.6, 3.4, 3.1)), FEIN, 0)))
z(
    "Falten",
    "haut",
    **kopf(
        linien(
            L((-4.5, -9.4), (0, -10.2), (4.5, -9.4)),
            beide(L((9, 4), (9.9, 6), (9.2, 8.2))),
            w=1.4,
        )
    )
)
z(
    "Narbe",
    "haut",
    **kopf(linien(GL((5, -13), (8.4, -6.4)), GL((4.8, -9.4), (7.8, -11)), GL((6, -7), (9, -8.6)), w=1.5))
)
z(
    "Pflaster",
    "haut",
    **kopf(
        F(affinity.rotate(box(1, -12, 9.6, -8), 20), WEISS, 1.7, hart=True),
        linien(affinity.rotate(U(GL((3.8, -12), (3.8, -8)), GL((6.8, -12), (6.8, -8))), 20, origin=(5.3, -10)), w=1.2),
    )
)
z(
    "Wimpern",
    "augenpartie",
    **kopf(linien(beide(U(L((7.2, -4), (9.2, -6)), L((7.9, -2.8), (10.4, -3.8)), L((5.6, -4.4), (6.4, -6.8)))), w=1.5))
)
z("Buschige Brauen", "augenpartie", **kopf(F(beide(G((2, -6), (3, -8.6), (7, -9.4), (10.4, -7), (7, -6.8))), INK, 0.6)))
z(
    "Eine Braue",
    "augenpartie",
    **kopf(F(G((-10, -6.4), (-5, -8.6), (0, -7.4), (5, -8.6), (10, -6.4), (5, -6.4), (0, -5.6), (-5, -6.4)), INK, 0.4))
)


# ── Zeichnungen auf Armen und Beinen ────────────────────────────────────────
def arm_stueck(K, h, von, bis):
    a = K.arme[h]
    n = len(a["lin"])
    i = int(n * von)
    g = LineString(a["lin"][i : max(i + 2, int(n * bis) + 1)]).buffer(8.5, cap_style="flat").intersection(a["ganz"])
    return K.nur(h, g).intersection(K.S)


def flecken(K):
    vorn = F(
        U(G((-16, -52), (-9, -56), (-4, -51), (-8, -44), (-14, -46)), G((4, -34), (11, -38), (14, -31), (8, -27))),
        FEIN,
        0,
    )
    hinten = F(G((2, -56), (9, -58), (12, -50), (5, -46)), FEIN, 0)
    return [K.druck(vorn), K.druck(hinten, hinten=True), F(arm_stueck(K, 1, 0.55, 0.75), FEIN, 0, hart=True)]


z(
    "Hautflecken",
    "haut",
    kleid=flecken,
    **kopf(F(G((3, -12), (9, -12), (12.4, -6), (9.6, 1), (10, -5)).intersection(C(0, 0, 14.6)), FEIN, 0))
)


def taetowierung(K):
    """Das Muster folgt dem Oberarm: Lage und Richtung kommen aus der Armlinie."""
    a = K.arme[-1]
    l, out = a["lin"], []
    if not a["vorn"]:
        return []
    for v in (0.3, 0.4, 0.5):
        (x0, y0), (x1, y1) = l[int(len(l) * v)], l[int(len(l) * v) + 1]
        q = math.dist((x0, y0), (x1, y1))
        ux, uy = (x1 - x0) / q, (y1 - y0) / q
        p = lambda s, t: (x0 - uy * s + ux * t, y0 + ux * s + uy * t)  # noqa: E731,B023
        out.append(L(p(-3, -0.8), p(0, 1.6), p(3, -0.8)))
    return [linien(U(*out).intersection(a["ganz"]), w=1.8)]


z("Tätowierung", "arm", davor=taetowierung)


def armprothese(K):
    ringe = [F(arm_stueck(K, 1, a, b), INK, 0, hart=True) for a, b in ((0.5, 0.58), (0.72, 0.78), (0.86, 0.93))]
    return [
        F(K.nur(1, K.arme[1]["hand"]).intersection(K.S), FEIN, 0, hart=True),
        F(arm_stueck(K, 1, 0.5, 0.92), WEISS, 0, hart=True),
        *ringe,
    ]


def beinprothese(K):
    # Die Form des Beins ist die Prothese selbst (kontur.bein_radien: Schaft, Absatz, Rohr): Hier stehen nur der
    # Rand des Schafts und das Gelenk über dem Fuß (entschieden am 23. 12. 2026, vorher auf das Bein gezeichnet)
    def band(oben, unten):
        g = K.bein_ende(1, oben).difference(K.bein_ende(1, unten))
        # Splitter am Rand (ein verdecktes Bein im Profil, im Sitzen) sind kein Band
        ganz = lambda t: t.geom_type == "Polygon" and t.area > 4 and t.area > 0.7 * t.convex_hull.area  # noqa: E731
        return U(Point(), *[t for t in getattr(g, "geoms", [g]) if ganz(t)])

    return [F(band(-17.6, -15.6), INK, 0, hart=True)]


z("Armprothese", "prothese", kleid=armprothese)
z("Beinprothese", "prothese", kleid=beinprothese, masse=dict(PROTHESE=1))

# Zähne: offener Mund mit zwei weißen Zähnen (gezeichnet in build-ausdruck.py), nur wo die Figur lacht
TEILE["Zahnlücke"] = dict(gruppe="zaehne", mund="zahnluecke")
