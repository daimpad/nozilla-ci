"""Bärte, Brillen und Kopfbedeckungen der Hausfigur, räumlich beschrieben (grund.py)."""

from .grund import *  # noqa: F401,F403
from .haare import TEILE as HAARE, _s, rund, stufe, p3

TEILE = {}


def z(name, *teile, hut=None, **mehr):
    """hut: Höhe des Rands; darüber verdrängt der Hut das Haar."""
    if hut is not None:
        teile[0].hut = hut
    TEILE[name] = dict(kopf=list(teile), **mehr)


bartoben = stufe((0, 0.4), (40, 2), (62, 0.8), (96, -2.6))


def bart(lang, r0=R + 0.5, fuell=INK, strich=0.6, weit=96, spitz_=2.0, oben=bartoben, mund=True, vorn=6):
    """Bart als Hülle um das Kinn; er wird nach unten schmal und rückt nach vorn."""

    def r(y):
        return r0 if y < 5 else r0 * max(0, 1 - ((y - 5) / (lang - 4.6)) ** spitz_) ** 0.5

    def mitte(y):
        return 0 if y < 5 else vorn * (y - 5) / (lang - 5)

    return Schale(
        r,
        lambda a: lang * (1 - 0.0 * abs(a)) - (max(0, abs(a) - 40) / 56) ** 1.2 * (lang - 13) if abs(a) < weit else -40,
        fuell=fuell,
        strich=strich,
        mund=mund,
        ab=oben,
        weich=0.4,
        mitte=mitte,
    )


# Vollbart und langer Bart (Auftraggeber, 26. 12. 2026: „weniger rund, nicht wie eine Maske“): Von schmalen Koteletten
# läuft der Rand über die freie Wange zum Schnauzbart, unten enden wenige kräftige Haarspitzen. Der Mund liegt darunter
# verborgen und zeigt sich nur beim Staunen oder vor Aufregung, als schwarze Öffnung (mund_haar, bartmund())
wange = stufe((0, 4.4), (12, 2.2), (29, 5.6), (45, 8.6), (58, 6.8), (70, 3.4), (80, 0.6), (90, -1.6))


def haarbart(lang, hub, voll, vorn, spitzen=38):
    """lang: Höhe der Spitze am Kinn; hub: wie weit die Haarspitzen vorstehen, spitzen: ihr Abstand in Grad."""

    def r(y):
        u = min(1, max(0, y - 8) / (lang - 8))
        return R + 0.5 - (R + 0.5) * voll * u**1.8

    unten = stufe((0, lang - hub), (30, lang - hub - 0.1 * (lang - 14)), (58, 18 + 0.16 * (lang - 24)), (78, 13), (90, 7))

    def saum(a):
        q = abs(a)
        return unten(a) + hub * (1 - abs(math.sin(math.pi * a / spitzen))) ** 1.25 * min(1, max(0, 88 - q) / 30) if q <= 90 else -40

    return Schale(r, saum, fuell=WEISS, strich=2.5, ab=wange, weich=0.2, mitte=lambda y: vorn * min(1, max(0, y - 5) / (lang - 5)))


def straehnen(b, *l):
    return Rille(*[[(a * q, y) for a, y in z] for z in l for q in (1, -1)], r=b.r, mitte=b.mi, w=2, sicht=60)


vb = haarbart(25.6, 4.6, 0.34, 2.4)
z("Vollbart", vb, straehnen(vb, [(16, 13), (18, 15.4), (18, 18)], [(46, 13), (46, 14.6), (44, 16.4)]), mund_haar=True)
lb = haarbart(38, 6.4, 0.6, 5)
z("Langer Bart", lb, straehnen(lb, [(17, 14), (20, 20), (20, 26)], [(47, 14), (46, 17.6), (44, 21)]), mund_haar=True)
z("Kinnbart", Strang([(0, 12.4, 11.6), (0, 14.6, 13), (0, 17.4, 13.4)], r=(4, 2.8)))
z("Ziegenbart", Strang([(0, 12, 12), (0.6, 17, 13.4), (-1, 26, 13.6)], r=(3.4, 0.4)))
# Schnauzbärte sind Volumen vor der Oberlippe, keine Zeichnung auf dem Kopfrund: Im Profil sitzen sie unter der
# Nase, stehen über den Umriss des Gesichts vor und bleiben so buschig wie von vorn (Auftraggeber, 25. 12. 2026)
zwei = lambda *p: [list(p), [(-x, y, q) for x, y, q in p]]  # noqa: E731
z(
    "Schnauzer",
    Strang(*zwei((0, 2.6, 14.8), (3.6, 2.9, 14), (7.4, 4.2, 11.8), (10.4, 6.2, 8.8), (12, 8.2, 6.4)), r=(2.5, 3.1, 3.1, 2.2, 0.8)),
)
z(
    "Zwirbelbart",
    Strang(*zwei((0, 2.8, 15), (5, 3.4, 13.8), (10.4, 5, 10.4), (14, 2.2, 7.4), (12.8, -0.8, 8)), r=(2.3, 3, 2.3, 1.1, 0.5)),
)
z(
    "Walrossbart",
    Strang(*zwei((0, 2.8, 14.4), (4.6, 4, 13.6), (8.2, 7.6, 10.8), (9, 11.6, 8.6)), r=(3.8, 2.8), fuell=WEISS, strich=2.5),
    mund_zu=True,
)
z(
    "Henriquatre",
    Druck(
        F(
            G((-9, 3), (0, 1.8), (9, 3), (9.8, 10), (6, 17), (0, 19.4), (-6, 17), (-9.8, 10)).difference(
                C(0, 7.6, 6.4, 4)
            ),
            INK,
            0.6,
        ),
        zug=True,
        r=R,
    ),
)
z("Dreitagebart", bart(17.4, r0=R - 0.8, fuell=FEIN, strich=0, vorn=2))
z(
    "Koteletten",
    *[
        Schale(
            lambda y: R + 0.5 if y < 6 else R + 0.5 - (y - 6) * 0.35,
            (lambda a, q=q: 9.6 - ((a * q - 74) / 30) ** 2 * 4 if 48 < a * q < 104 else -40),
            ab=lambda a: -9 + max(0, 74 - abs(a)) * 0.55,
            weich=0.4,
        )
        for q in (-1, 1)
    ]
)
z(
    "Geflochtener Bart",
    bart(17.6),
    Kugel(0, 19.6, 9, 3.6, WEISS, 2, 3),
    Kugel(0, 24, 9.6, 3.2, WEISS, 2, 2.8),
    Kugel(0, 28, 10, 2.8, WEISS, 2, 2.6),
    Strang([(0, 31, 10), (0, 37, 10)], r=(2, 0.3)),
)


def buegel(y=-3, a0=44, w=2):
    return Rille([(a0, y), (68, y - 0.4), (100, y - 0.8)], [(-a0, y), (-68, y - 0.4), (-100, y - 0.8)], w=w)


def brille(*f, y=-3, a0=44, w=2, **kw):
    return [buegel(y, a0, w), Druck(*f, zug=True, rand=True)]


br = lambda *f, n, y=-3, a0=44, w=2, **kw: z(n, *brille(*f, y=y, a0=a0, w=w), **kw)
br(F(beide(C(5.6, -2, 5)), WEISS, 2), linien(GL((-0.8, -2.6), (0.8, -2.6)), w=2), n="Runde Brille")
br(
    F(beide(box(1.4, -6, 11, 1.8)), WEISS, 2.2, hart=True),
    linien(GL((-1.4, -3.4), (1.4, -3.4)), w=2),
    n="Eckige Brille",
    y=-4,
)
br(F(beide(C(6.4, -2.6, 5.9)), WEISS, 2), n="Große Brille", a0=52)
br(
    linien(beide(L((1.6, -2), (3, 1.6), (6.4, 2.4), (9.8, 1.4), (10.8, -2))), w=1.5),
    F(beide(box(1.2, -6.4, 11.4, -4)), INK, 0, hart=True),
    linien(GL((-1.2, -4.4), (1.2, -4.4)), w=2),
    n="Halbrandbrille",
    y=-5,
)
br(
    F(beide(G((1.4, -4), (6, -5.4), (13.4, -9), (11.6, -1), (7, 2), (2.6, 1))), WEISS, 2.2),
    linien(GL((-1.4, -3), (1.4, -3)), w=2),
    n="Schmetterlingsbrille",
    y=-6,
    a0=52,
)
br(
    F(beide(G((1, -5.4), (6, -6), (12, -5.4), (11, 0), (6.4, 2.4), (2, 0))), INK, 1),
    linien(GL((-2, -4.6), (2, -4.6)), w=2),
    linien(GL((4, -4), (7, -1)), GL((-7.4, -4), (-4.4, -1)), w=1.4, farbe=WEISS),
    n="Sonnenbrille",
    y=-4.6,
    a0=46,
)
br(
    F(beide(G((1.4, -0.4), (6, -0.6), (10.6, -0.4), (9.6, 2.4), (6, 3.2), (2.4, 2.4))), WEISS, 1.8),
    linien(GL((-1.4, 0), (1.4, 0)), w=1.8),
    n="Lesebrille",
    y=-0.6,
    a0=40,
    w=1.8,
)
z("Monokel", Druck(F(C(5.6, -2, 5), WEISS, 2), zug=True), Rille([(42, 0), (56, 8), (50, 20)], w=1.5))

dom = lambda r, y0, top, p=2.6, e=0.5: (lambda y: r * max(0, 1 - ((y0 - y) / (y0 - top)) ** p) ** e if y < y0 else r)


def haube(r, y0, top, m=WEISS, p=2.6, s=2.5, e=0.5):
    return Schale(dom(r, y0, top, p, e), lambda a: y0, top, m, s if m != INK else 0.6)


def band(r, y0, y1, m=WEISS, s=2.5):
    return Schale(lambda y: r, lambda a: y1, y0, m, s if m != INK else 0.6)


z("Bommelmütze", haube(16.6, -5, -23.6, WEISS), band(17.6, -10.6, -4.6), Kugel(0, -26, 0, 5, WEISS, 2.5), hut=-5)
z(
    "Beanie",
    haube(17, -4.4, -25.4, INK, 2.2),
    Rille(*[[(a + i * 22.5, -9.4) for i in range(17)] for a in (0,)], r=lambda y: 17, farbe=WEISS),
    hut=-5,
)


def schirm(y, vor, b=12.8, m=INK):
    """Schirm einer Mütze: Er setzt am vorderen Rand an, wo die Mütze um den Kopf liegt, und steht nach vorn."""
    q = [(b, y, 10), (b * 0.98, y - 0.2, 16), (b * 0.62, y - 0.6, vor)]
    return Platte(*[(-x, h, t) for x, h, t in q], *q[::-1], fuell=m)


# Der Schirm steckt unter der Mütze: Zu sehen ist nur, was vorn unter ihr hervorsteht (25. 12. 2026)
z(
    "Schirmmütze",
    schirm(-8.8, 26),
    haube(16.8, -6, -21.4),
    Rille(*[[(a, -6.6), (a, -13), (a, -18), (a, -20.6)] for a in (0, 60, 120, 180, 240, 300)], r=dom(16.8, -6, -21.4)),
    Kugel(0, -21.6, 0, 1.6),
    hut=-6,
)
z(
    "Schiebermütze",
    schirm(-9.6, 27),
    Schale(
        lambda y: 19.4 * max(0, 1 - ((-10 - y) / 11.4) ** 2.6) ** 0.5 if y < -10 else 19.4 - (y + 10) * 0.9,
        lambda a: -7.4,
        -21.4,
        WEISS,
        2.5,
        mitte=lambda y: 1.5,
    ),
    Kugel(0, -21.4, 0, 1.6),
    hut=-7,
)


def krempe(y, r, ry, m=WEISS):
    return Scheibe(y, r, ry, m)


z(
    "Fedora",
    krempe(-9.4, 25, 3.8),
    Schale(
        lambda y: 12.8 - max(0, -10 - y) * 0.12 if y > -21 else 11.5 * max(0, 1 - ((-21 - y) / 4.6) ** 2) ** 0.5,
        lambda a: -9.6,
        -25.4,
        WEISS,
        2.5,
    ),
    Schale(lambda y: 13, lambda a: -10.4, -14.8),
    Rille([(-50, -22), (0, -20.6), (50, -22)], [(130, -22), (180, -20.6), (230, -22)], r=lambda y: 11.4, w=1.8),
    hut=-9,
)
z(
    "Strohhut",
    Scheibe(-10.8, 28, 4.2),
    Schale(
        lambda y: 12.8 * max(0, 1 - ((-11 - y) / 13.6) ** 3) ** 0.5 if y < -11 else 12.8,
        lambda a: -10.8,
        -24.5,
        WEISS,
        2.5,
    ),
    Schale(lambda y: 13.2, lambda a: -11.4, -14.6),
)
z(
    "Zylinder",
    krempe(-8.4, 20, 3.4, INK),
    Schale(lambda y: 11.8 + max(0, -10 - y) * 0.06, lambda a: -8.4, -31),
    Schale(lambda y: 12.2, lambda a: -12.6, -15.4, WEISS, 0),
    hut=-8,
)
z(
    "Melone",
    krempe(-7.4, 19.6, 3.4, INK),
    haube(13.4, -8, -24, INK),
    Rille([(a, -11) for a in range(0, 361, 30)], r=lambda y: 13.4, farbe=WEISS),
    hut=-7,
)
z(
    "Baskenmütze",
    Schale(
        lambda y: 20.6 * max(0, 1 - ((-13 - y) / 9.4) ** 2) ** 0.5 if y < -13 else 20.6 - (y + 13) * 1.0,
        lambda a: -8.4,
        -22.4,
        mitte=lambda y: -2,
    ),
    Strang([(1, -21.6, -2), (2.4, -26, -2)], r=(1.2, 1.1), strich=0.4),
    Rille([(-50, -16), (-20, -17.4), (10, -17)], r=lambda y: 17, farbe=WEISS),
    hut=-8.4,
)
z(
    "Bauhelm",
    haube(17.4, -7, -23.4),
    Grat(dom(17.4, -7, -23.4), -8, -23.4),
    Scheibe(-6.8, 20, 2.8, WEISS, 3),
    hut=-6,
)
z(
    "Fahrradhelm",
    haube(18, -6, -24, WEISS, 2.2),
    *[
        Schale(
            lambda y: dom(18, -6, -24, 2.2)(y), (lambda a, q=q: -10.4 if abs(norm(a - q)) < 7 else -40), -20.4, INK, 0
        )
        for q in range(0, 360, 36)
    ],
    Rille(
        [(86, -5), (70, 6), (30, 15.4), (0, 16.6)],
        [(-86, -5), (-70, 6), (-30, 15.4), (0, 16.6)],
        r=lambda y: 15.6 if y < 6 else 15.6 - (y - 6) * 0.55,
        w=1.8,
    ),
    hut=-6
)
TUCH = [
    Schale(
        lambda y: (
            math.sqrt(max(19.4**2 - y * y, 0))
            if y < 0
            else 19.4 - 3.4 * math.exp(-(((y - 13) / 5) ** 2)) + max(0, y - 14) * 0.24
        ),
        lambda a: 30 + 2 * cs(a),
        -19.4,
        RASTER,
        2.5,
        loch=G((-12, 2), (-11.4, -6), (0, -11.4), (11.4, -6), (12, 2), (8, 11), (0, 14.4), (-8, 11)),
        weich=0.4,
    ),
    Druck(linien(L((-13, 12), (-2, 21), (13, 25))), r=20),
]
tuch = TUCH[0]


def tuch_(m):
    return Schale(tuch.r, tuch.u, tuch.o, m, 2.5, loch=tuch.loch, weich=0.4)


z(
    "Kopftuch",
    tuch_(WEISS),
    Druck(linien(L((-13, 11), (-2, 20), (13, 24)), w=1.8), r=19.6),
    Rille([(110, 22), (180, 17), (250, 22)], r=lambda y: 20, w=1.8),
)
z("Kopftuch, gemustert", tuch_(RASTER), TUCH[1])
z(
    "Turban",
    Schale(
        lambda y: 19.6 * max(0, 1 - ((-13 - y) / 15) ** 2.2) ** 0.5 if y < -13 else 19.6 - (y + 13) * 0.34,
        lambda a: -5.4 - 5 * max(0, cs(a)) ** 3,
        -28,
        WEISS,
        2.5,
    ),
    Rille(
        *[[(a, -7), (a + 24, -14), (a + 60, -21), (a + 100, -26)] for a in range(0, 360, 60)],
        *[[(a, -7), (a - 24, -14), (a - 60, -21), (a - 100, -26)] for a in (0, 180)],
        r=dom(19.4, -13, -28, 2.2),
        w=2
    ),
    hut=-6,
)
z(
    "Kippa",
    Kappe(180, 58, 34, 17.2),
)
z("Stirnband", *HAARE["Zerzaust"]["kopf"], band(18, -10.6, -6, WEISS, 2.2))
reif = Strang([(19.4 * sn(a), -19.6 * cs(a), 2) for a in range(-84, 85, 12)], r=(1.5, 1.5), fuell=WEISS, strich=0)
z(
    "Haarreif mit Schleife",
    *HAARE["Bob mit Pony"]["kopf"],
    reif,
    Platte((9, -17, 6), (3, -23, 5), (3, -13, 7), fuell=WEISS, strich=2.2, weich=False),
    Platte((9, -17, 6), (16, -22, 1), (16.4, -12, 3), fuell=WEISS, strich=2.2, weich=False),
    Kugel(9, -17, 6.4, 2.2, WEISS, 2)
)
z(
    "Kochmütze",
    Schale(lambda y: 12.4, lambda a: -10, -20, WEISS, 2.5),
    Wolke((0, -25, 0, 8), *[(*p3(a, -22, 9.4), 7.6) for a in range(0, 360, 45)], fuell=WEISS, strich=2.5),
    band(14.4, -13, -6.4),
    Rille(*[[(a, -14), (a + 4, -16.6), (a + 5, -19)] for a in range(-30, 330, 60)], r=lambda y: 12.4),
    hut=-6,
)
z(
    "Kopfhörer",
    # Bügel in zwei Hälften: Schräg liegt die ferne hinter dem Kopf, sonst läuft sie über das Auge
    Strang(*[[(q * 18 * sn(a), -19.4 * cs(a), 0) for a in range(0, 89, 11)] for q in (-1, 1)], r=(1.7, 1.7), strich=0),
    *[Kugel(q * 17, 0, 0, 4.2, INK, 0.6, 5.8) for q in (-1, 1)]
)
