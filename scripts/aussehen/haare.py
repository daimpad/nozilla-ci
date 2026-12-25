"""Frisuren der Hausfigur, räumlich beschrieben (grund.py). Schlüssel ist der Name im Baukasten."""

import math
import random

from .grund import *  # noqa: F401,F403

TEILE = {}


def z(name, *teile):
    TEILE[name] = dict(gruppe="haare", kopf=list(teile))


rund = lambda d: (lambda y: math.sqrt(max((R + d) ** 2 - y * y, 0)) if y < 0 else R + d)


def stufe(*paare):
    """Saum über den Winkel, links und rechts gleich: (Winkel, Höhe), dazwischen weich."""

    def u(a):
        a = abs(a)
        for (a0, y0), (a1, y1) in zip(paare, paare[1:]):
            if a <= a1:
                t = max(0, (a - a0) / (a1 - a0))
                t = t * t * (3 - 2 * t)
                return y0 + (y1 - y0) * t
        return paare[-1][1]

    return u


# Haaransatz rundum; über der Stirn so hoch, dass eine Brille frei darunter steht (Auftraggeber, 24. 12. 2026)
ansatz = stufe((0, -11.6), (50, -10.6), (70, -3), (96, 3), (180, 8))


# Offenes Haar steht so weit vom Kopf, dass schräg neben dem Gesicht ein Streifen Haar frei bleibt und
# nicht zwei Linien dicht nebeneinander (Auftraggeber, 24. 12. 2026): Umriss des Kopfs, 2 Einheiten Licht, Umriss
BOB, LANG = 20.2, 19.8


def bobr(y):
    return math.sqrt(max(BOB**2 - y * y, 0)) if y < 0 else BOB + min(y, 12) * 0.06


def langr(y):
    return math.sqrt(max(LANG**2 - y * y, 0)) if y < 0 else LANG + min(y, 30) * 0.13


LOCKEN = [
    *[
        Kugel(18 * cs(e) * sn(a), -18 * sn(e), 18 * cs(e) * cs(a), 5.8)
        for e, n in ((74, 4), (48, 9), (22, 12))
        for a in [360 / n * (i + 0.5) for i in range(n)]
        if not (e < 30 and abs(norm(a)) < 70)
    ],
    *[
        Kugel((19 + (y > 0) * 1.4) * sn(a), y, (19 + (y > 0) * 1.4) * cs(a), 5.8)
        for y in (2, 11, 20)
        for a in range(92, 270, 29)
    ],
    Schale(rund(2.4), ansatz, -17.9),
    Schale(lambda y: 17, stufe((0, -30), (84, -30), (88, 20), (180, 22)), -5),
]
kurz = lambda d=1.8, m=INK, s=0.6: Schale(rund(d), ansatz, -(R + d), m, s)
um = lambda a0, a1, n: [a0 + (a1 - a0) * i / (n - 1) for i in range(n)]
p3 = lambda a, y, r: (r * sn(a), y, r * cs(a))
kug = lambda a, h, r: (r * cs(h) * sn(a), -r * sn(h), r * cs(h) * cs(a))  # Winkel, Höhe über dem Horizont
z(
    "Haarbüschel",
    Strang(
        [(0, -14, 0), (-1, -20, 0), (-6, -25, 2)],
        [(0.5, -14, 0), (1, -21, 0), (0, -28, -2)],
        [(1, -14, 0), (3, -20, 0), (8, -23.5, -5)],
        r=(2.3, 0.3),
    ),
)
z(
    "Eine Locke",
    Strang(
        [(0, -15, 4), (-1, -21, 5), (4, -25.5, 6), (8, -22, 6), (5, -18.5, 6), (2.5, -21.5, 6)], r=(1.3, 1.2), strich=0
    ),
)
z("Kurz", kurz())


def scheitel(a):
    """Saum des Seitenscheitels: vorn vom Scheitel nach beiden Seiten fallend, im Nacken rundum gleich tief."""
    if a > -22:
        return -15.6 + 8 * _s((a + 20) / 90) + 9 * _s((a - 55) / 45) + 6.6 * _s((a - 100) / 70)
    return -15.6 + 9 * _s((-22 - a) / 30) + 9 * _s((-60 - a) / 40) + 5.6 * _s((-100 - a) / 70)


def _s(u):
    u = max(0, min(1, u))
    return u * u * (3 - 2 * u)


z(
    "Seitenscheitel",
    Schale(lambda y: rund(3)(y) if y < 0 else R + 3 - 0.42 * y, scheitel, -18.4),
    Rille([(-22, -14), (-34, -16.4), (-58, -17.6)], r=rund(3), farbe=WEISS, sicht=50),
)
z("Stoppelschnitt", Schale(rund(-1), ansatz, -14.4, FEIN, 0))
kranz = [(*p3(a, y, 15.6), 3.8) for a in um(68, 292, 11) for y in (-3.4, 2.2)]


def haarkranz(a):
    """Höhen des Haarkranzes unter der Glatze, von der Schläfe bis in den Nacken. Der obere Saum senkt sich nach
    hinten, wie man eine Glatze von schräg oben sieht: Ein Band gleicher Höhe sähe von hinten wie ein Balken aus
    (Auftraggeber, 25. 12. 2026)."""
    x = min(a, 360 - a)
    hoch, tief = -5 + 8 * _s((x - 100) / 70), 1 + 9.6 * _s((x - 98) / 34)
    return [hoch + (tief - hoch) * i / 3 for i in range(4)]


z(
    "Halbglatze",
    Wolke(
        *[(*p3(a, y, math.sqrt(16**2 - y * y)), 3.8) for a in um(96, 264, 11) for y in haarkranz(a)],
        fuell=WEISS,
        strich=2.5,
        ganz=True,
    ),
    Druck(linien(L((4.6, -11.6), (8.4, -8.8)), w=1.6)),
)
z(
    "Überkämmt",
    Wolke(*kranz),
    Rille(
        [(-72, -6), (-40, -10.6), (10, -11), (70, -6)],
        [(-76, -8), (-40, -12.6), (20, -13), (74, -8)],
        [(-80, -10), (-40, -14), (30, -14.2), (80, -9.4)],
        r=rund(0),
        w=1.8,
    ),
)


def lock(r, k):
    return [
        (*kug(a, h, r), k)
        for h, n, ab in ((80, 3, 0), (50, 8, 0), (24, 11, 62), (0, 12, 84))
        for a in [360 / n * (i + 0.5) for i in range(n)]
        if abs(norm(a)) > ab
    ]


z(
    "Locken kurz",
    Schale(rund(1.6), lambda a: ansatz(a) - 4, -(R + 1.6), WEISS, 2.5),  # endet unter den Locken, keine Ecke darunter
    Wolke(*lock(16.4, 5), fuell=WEISS, strich=2.5, krause=INK),
)
z(
    "Afro",
    Kugel(0, -6, -11, 23),
    *[
        Kugel(23 * sn(a) * cs(b), -6 - 23 * cs(a), -11 + 23 * sn(a) * sn(b), 3.4)
        for a in range(0, 121, 15)
        for b in range(0, 360, 30)
        if not (23 * sn(a) * sn(b) > 11 + (6 - 12 * (cs(a) < 0.3)) and cs(a) < 0.85) and not (a > 100 and sn(b) > -0.4)
    ],
    # hoher Ansatz, frei über einer Brille (Auftraggeber, 24. 12. 2026: „die Linien sind zu stark aneinander“)
    Schale(rund(1.8), stufe((0, -12.6), (58, -11.6), (82, -4), (100, 3), (180, 8)), -17.3, weich=0.15)
)
z("Bob mit Pony", Schale(bobr, stufe((0, -6.4), (78, -6.2), (83, 16.4), (180, 16.4)), -BOB))
z(
    "Lang, Mittelscheitel",
    Schale(langr, stufe((0, -14.6), (30, -9.6), (74, -4), (82, 31), (180, 33)), -LANG),
    Rille([(0, -LANG + 0.2), (0, -17), (0, -14.6)], r=langr, farbe=WEISS, sicht=40),  # nur von vorn
)
wellr = lambda y: langr(y) + 1.2 * math.sin(y / 2.3) * min(1, max(0, (y + 12) / 12))
z(
    "Lang, gewellt",
    Schale(wellr, stufe((0, -15), (30, -9.6), (74, -4), (82, 31), (180, 33)), -LANG),
    Rille(
        *[[(a + 5 * (-1) ** i, -8 + i * 5.4) for i in range(8)] for a in (84, 112, 140, 168, 196, 224, 252, 276)],
        r=lambda y: langr(y),
        w=1.8
    ),
)
z(
    "Pferdeschwanz",
    Schale(rund(1.6), ansatz, -17.1),
    Strang([(0, -9, -15), (0, -13, -25), (1, -2, -29), (0, 10, -25), (1, 19, -28)], r=(4.8, 0.5)),
    Kugel(0, -9.4, -17.6, 3.2, WEISS, 2.2),
)
z(
    "Dutt",
    Schale(rund(1.6), ansatz, -17.1),
    Kugel(0, -18, -13, 7.8),
)
z(
    "Zwei Knoten",
    kurz(1.6),
    Kugel(-14, -17.6, -3, 6.8),
    Kugel(14, -17.6, -3, 6.8),
    Rille([(0, -12), (0, -15.6), (0, -17)], [(180, 4), (180, -6), (180, -16.6)], r=rund(1.6), farbe=WEISS),
)
z(
    "Zwei Flechtzöpfe",
    Schale(rund(2), stufe((0, -13), (35, -10), (60, -4), (85, 5), (180, 9)), -17.5, WEISS, 2.5),
    *[Kugel(q * (17.6 + i * 0.6), 8 + i * 5.2, 0, 4.2 - 0.2 * i, WEISS, 2.2, 3.5) for q in (-1, 1) for i in range(5)],
    *[Strang([(q * 20.4, 32, 0), (q * 21, 39, 0)], r=(2.6, 0.5)) for q in (-1, 1)]
)
z(
    "Ein Zopf vorn",
    # An der Seite des Zopfs reicht das Haar bis an sein erstes Glied, der Zopf wächst daraus hervor
    # (Auftraggeber, 24. 12. 2026: „hängt nicht an den Haaren am Kopf“)
    Schale(rund(2), lambda a: max(ansatz(a), 9.5 - 16 * _s((abs(norm(a - 100)) - 10) / 26)), -17.5, WEISS, 2.5),
    Rille(
        [(-20, -14), (-60, -13), (-120, -14)],
        [(10, -12), (50, -12), (90, -6)],
        [(150, -14), (165, -4), (180, 4)],
        r=rund(2),
        w=1.7,
    ),
    *[Kugel(17.4 - i * 0.7, 7 + i * 5.2, 1 + i * 2.4, 4.2 - 0.2 * i, WEISS, 2.2, 3.5) for i in range(6)],
    Strang([(13.4, 37, 14.6), (12.6, 44, 15)], r=(2.6, 0.5))
)
z(
    "Irokese",
    Schale(rund(0.0), ansatz, -15.4, FEIN, 0),
    Strang(
        *[
            [(0, -13 * cs(b), 13 * sn(b)), (0, -31 * cs(b) + (6 if b < -60 else 0), 27 * sn(b))]
            for b in (-82, -66, -50, -34, -18, -2, 14, 30)
        ],
        r=(3.8, 0.6)
    ),
)
z(
    "Igel",
    kurz(1.6),
    Strang(
        *[
            [kug(a, h, 14.6), kug(a, h, 25.4)]
            for h, n, ab in ((88, 1, 0), (62, 6, 0), (36, 10, 0), (10, 11, 78))
            for a in [360 / n * i for i in range(n)]
            if abs(norm(a)) >= ab
        ],
        r=(3.2, 0.2)
    ),
)
# Eine Welle über der Stirn, die nach oben und zur Seite steigt und nach hinten in das kurze Haar ausläuft:
# eine Form ohne Knoten an der Spitze (Auftraggeber, 25. 12. 2026: Frisuren schließen ab)
z(
    "Tolle",
    kurz(1.6),
    Strang(
        [(-12, -10.5, 7), (-6, -17, 11), (3, -21, 11), (12, -22.5, 7)],
        [(-9, -11, 4), (-2, -18, 5), (6, -20, 3), (9, -17, -6)],
        r=(4.4, 3),
    ),
    Rille([(-26, -14.6), (4, -17.4), (26, -20.6)], r=lambda y: 17, w=1.8, farbe=WEISS, sicht=44),
)
zufall = random.Random(4)
z(
    "Locs",
    *[
        Strang([kug(a, 30, 16), p3(a, 4, 20 + d), p3(a, 19 + d, 21 + d)], r=(2.4, 2.1), strich=0.6)
        for d in (0, 2.4)
        for a in um(78 + d * 5, 282 - d * 5, 10)
    ],
    kurz(2.4),
    # ohne weiße Scheitel (Auftraggeber, 24. 12. 2026: „Linien weg“): Die Stränge selbst gliedern das Haar
)
z(
    "Cornrows",
    *[Strang([p3(a, 2, 15), p3(a, 12, 17), p3(a, 22, 16)], r=(1.9, 1.2)) for a in um(95, 265, 8)],
    kurz(1.1),
    Rille(
        *[[(a, ansatz(a) + 0.6), (a, -12), (a, -16)] for a in range(-150, 181, 30)],
        r=rund(1.1),
        farbe=WEISS,
        w=2,
        sicht=66
    )
)
z(
    "Pilzkopf",
    Schale(
        lambda y: 22 * max(0, 1 - ((-5 - y) / 19) ** 2.4) ** 0.5 if y < -5 else 22 - (y + 5) * 0.5,
        lambda a: -3.4 + 2.4 * (1 - cs(a)) / 2,
        -24,
        WEISS,
        2.5,
    ),
    Rille(*[[(a, -6), (a, -14), (a + 8, -20)] for a in range(0, 360, 40)], r=lambda y: 20, w=1.7),
)
z(
    "Undercut",
    Schale(rund(-1), ansatz, -14.4, FEIN, 0),
    Schale(
        rund(4),
        lambda a: -9.6 + (11 * _s((a - 30) / 50) if a > 0 and a < 130 else 11 * _s((160 - a) / 30) if a >= 130 else 0),
        -19.4,
    ),
    Rille([(-30, -15), (20, -15), (60, -9)], r=rund(4), farbe=WEISS),
)
z(
    "Zerzaust",
    kurz(2),
    Strang(
        *[
            [kug(a, h, 14.6), kug(a + zufall.uniform(-16, 16), h + zufall.uniform(-12, 12), zufall.uniform(23, 28))]
            for h, n, ab in ((80, 3, 0), (50, 8, 0), (22, 10, 60), (2, 11, 84))
            for a in [360 / n * (i + 0.4) for i in range(n)]
            if abs(norm(a)) >= ab
        ],
        r=(3.4, 0.2)
    ),
    Strang(*[[(x, -11, 12), (x + d, -5.8, 15)] for x, d in ((-6, 2), (0, -2.4), (5, 2.6))], r=(2.4, 0.2)),
)
z(
    "Grau, gewellt",
    Schale(
        lambda y: rund(3.8)(y) + 0.8 * math.sin(y / 1.7),
        lambda a: ansatz(a) + 1.4 * math.sin(math.radians(a * 7)),
        -19.2,
        WEISS,
        2.5,
    ),
    Rille(
        *[
            [(a - 14, y), (a, y - 2.6), (a + 14, y), (a + 26, y - 2)]
            for a, y in (
                (-40, -12),
                (10, -14),
                (70, -9),
                (110, -3),
                (150, -12),
                (190, -4),
                (230, -11),
                (270, -5),
                (310, -10),
            )
        ],
        r=rund(3.6),
        w=1.7
    ),
)
z(
    "Halb offen",
    Schale(langr, stufe((0, -12.6), (34, -8), (74, -2), (82, 27), (180, 28)), -LANG),
    Kugel(0, -20, -8, 5.8),
    Rille([(62, -6), (110, -12), (160, -16)], [(-62, -6), (-110, -12), (-160, -16)], r=langr, farbe=WEISS),
)
# Vorn und über den Schläfen kurz, im Nacken lang: eine Hülle mit einem durchgehenden Saum, die unter dem
# Kopf dem Nacken folgt, ohne Zacken und Strähnen (Auftraggeber, 24. 12. 2026: „Haare sehen komisch aus“)
z(
    "Vokuhila",
    Schale(
        lambda y: rund(2.4)(y) if y < 0 else R + 2.4 - 1.6 * _s(y / 14) + 2.6 * _s((y - 14) / 12),
        stufe((0, -12), (46, -10.4), (72, -2), (88, 5), (112, 21), (180, 25)),
        -(R + 2.4),
    ),
)
z("Lockenmähne", *LOCKEN[-2:], Wolke(*[(*q.p, q.r) for q in LOCKEN[:-2]], krause=WEISS))
z("Glatze mit Glanz", Druck(linien(L((4.6, -11.6), (8.4, -8.8), (10.4, -5.6)), w=1.8)))
