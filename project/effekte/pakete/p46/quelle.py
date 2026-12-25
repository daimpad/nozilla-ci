"""Figurenbilder für Paket 46 (Daten, KI, Geräte).  Aufruf: python3 project/effekte/pakete/p46/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from haltung import *
from hund import hund

schreibe(HIER, {}, teile={})
b = Bib(); H = "haengend"
froh = dict(augen="froh", mund="lachen"); staunt = dict(augen="gross", brauen="hoch", mund="staunen"); sorge = dict(augen="gross", brauen="sorge", mund="welle")
A, B, C, D = ("dutt",), ("haarbueschel",), ("schirmmuetze",), ("bommelmuetze",)

# 320 Blinder Passagier
greift = [(20, .5, 40), (17, 1.05, 42)]; traegt = [(20, .3, 42), (16, .95, 48)]
b.neu("p-geht", gang(90), B)
b.neu("p-beugt", folge(pose(90), pose(90, (greift, greift), lehne=20, neigung=4, mund="klein"), 6), B)
b.neu("p-hebt", folge(pose(90, (greift, greift), lehne=20, neigung=4, mund="klein"), pose(90, (traegt, traegt), **froh), 6), B)
b.neu("p-staunt", folge(pose(90, (traegt, traegt), **froh), pose(90, (traegt, traegt), lehne=-7, **staunt), 4), B)
b.neu("p-ratlos", folge(pose(90, (traegt, traegt), lehne=-7, **staunt), pose(60, (traegt, traegt), brauen="skeptisch", mund="schief", augen="punkt"), 5), B)

# 323 Klappenschrank: von hinten, sitzend; griff = Orte der stöpselnden Hand
ORTE = [[(20, .1, 62), (12, .3, 88)], [(30, .1, 62), (30, .3, 90)], [(34, .1, 58), (46, .2, 78)], [(30, .1, 50), (44, .2, 62)]]
ruht = [(24, .1, 42), (18, .5, 46)]
for i, o in enumerate(ORTE):
    for s, n in ((0, "l"), (1, "r")):
        ziel = (o, ruht) if s == 0 else (ruht, o)
        b.neu(f"k-{n}{i}", folge(pose(180, (ruht, ruht), beine="sitzen_rueck"), pose(180, ziel, beine="sitzen_rueck", neigung=(4, -4)[s]), 5), A)
b.neu("k-auf", [pose(180, (ruht, ruht), beine="sitzen_rueck"), pose(180, (ruht, ruht), beine="sitzen_rueck", lehne=0, neigung=3)] + folge(pose(180, beine="landen"), pose(180), 4), A)
b.neu("k-streckt", folge(pose(180), pose(180, ("hoch", "hoch"), neigung=-4), 6), A)
b.neu("k-dreht", [pose(t, augen="zu", mund="laecheln") for t in (180, 135, 90)], A); b.neu("k-geht", gang(90, augen="zu"), A)

# 338 Zoll für Daten
tisch = [(22, .15, 44), (20, .5, 46)]
b.neu("z-steht", [pose(0, (tisch, tisch), blick=q, mund="ruhig") for q in (-.8, 0, .8)] + [pose(0, (tisch, tisch), blick=-.8, augen="zu", mund="ruhig")], C)
b.neu("z-fragt", folge(pose(0, (tisch, tisch), blick=-.8, mund="ruhig"), pose(315, ("praesentieren", tisch), blick=-.4, brauen="hoch", mund="sprechen"), 5), C)
b.neu("z-greift", folge(pose(0, (tisch, tisch), blick=-.8, blick_y=.4, mund="ruhig"), pose(0, ([(30, .3, 44), (40, .6, 44)], tisch), blick=-.8, blick_y=.5, mund="klein"), 5), C)
b.neu("z-hebt", folge(pose(0, ([(30, .3, 44), (40, .6, 44)], tisch), blick=-.8, blick_y=.5, mund="klein"), pose(0, ([(34, .2, 60), (34, .3, 78)], tisch), blick=-.8, blick_y=-.3, mund="klein"), 5), C)
vor_l = [(31, .2, 56), (42, .5, 72)]; mitte = [(27, .4, 52), (5, .8, 64)]
b.neu("z-nimmt", folge(pose(0, (tisch, tisch), blick=-.8), pose(0, (vor_l, tisch), blick=-.8, blick_y=.3, mund="klein"), 5), C)
def zug(a, b_, n, **w): return [pose(0, tuple([tuple(x + (y - x) * k / n for x, y in zip(p, r)) for p, r in zip(s, t)] for s, t in zip(a, b_)), blick_y=.4, mund="klein", **w) for k in range(n + 1)]   # Hände auf gerader Bahn
b.neu("z-holt", zug((vor_l, tisch), (mitte, mitte), 5, blick=-.4), C)
b.neu("z-legt", zug((mitte, mitte), (tisch, vor_l), 5, blick=.5), C)
b.neu("z-stempelt", folge(pose(0, (tisch, [(30, .1, 60), (14, .5, 76)]), blick=-.6, mund="ruhig"), pose(0, (tisch, [(24, .3, 44), (-8, .7, 42)]), blick=-.8, blick_y=.5, mund="gepresst"), 4), C)
b.neu("z-winkt", folge(pose(0, (tisch, tisch), blick=.4, **froh), pose(45, (tisch, "praesentieren"), **froh), 6), C)

# 350 Sandförmchen
karte = [(20, .3, 44), (16, .9, 58)]; vor = [(20, .5, 46), (17, 1.1, 60)]
b.neu("s-zeigt", folge(pose(90, (karte, karte)), pose(90, (vor, vor), lehne=6, mund="lachen"), 6), A)
b.neu("s-wartet", folge(pose(90, (vor, vor), lehne=6, mund="lachen"), pose(90, (karte, karte)), 6), A)
b.neu("s-stutzt", folge(pose(90, (karte, karte)), pose(90, (karte, karte), lehne=9, neigung=8, augen="gross", brauen="hoch", mund="klein"), 5), A)
b.neu("s-nochmal", folge(pose(90, (karte, karte), brauen="aerger", mund="gepresst"), pose(90, (vor, vor), lehne=14, brauen="aerger", mund="staunen"), 4), A)
b.neu("s-kratzt", folge(pose(45, ("haengend", karte), brauen="sorge", mund="schief"), pose(45, ("kopf", karte), brauen="sorge", mund="schief"), 6), A)

# 351 Stöckchen holen
wurf0 = [(30, -.1, 60), (30, -.5, 80)]; wurf1 = [(24, .4, 60), (24, 1.1, 74)]
b.neu("h-holt", folge(pose(90, (H, [(22, .2, 44), (18, .6, 52)])), pose(90, (H, wurf0), lehne=-8, mund="lachen"), 6))
b.neu("h-wirft", folge(pose(90, (H, wurf0), lehne=-8, mund="lachen"), pose(90, (H, wurf1), lehne=10, mund="lachen"), 4))
b.neu("h-wartet", folge(pose(90, (H, wurf1), lehne=10, mund="lachen"), pose(90), 7))
b.neu("h-merkt", folge(pose(90), pose(90, (H, H), lehne=-8, **staunt), 5))
b.neu("h-duckt", folge(pose(90, (H, H), lehne=-8, **staunt), pose(90, ("abwehr", "abwehr"), lehne=-14, augen="gross", brauen="sorge", mund="welle"), 5))
b.neu("h-steht", [pose(45, (H, H), augen="gross", brauen="hoch", mund="gerade"), pose(45, (H, H), augen="zu", brauen="hoch", mund="gerade"), pose(0, (H, H), augen="punkt", brauen="hoch", mund="gerade")])
import haltung
def hunde(name, bilder): b.b[name] = [klein(s) for s in bilder]; b.m[name] = [[0, 0, 0, 0] for _ in bilder]
hunde("hund-rennt", [hund("froh", (i / 24, "galopp"), 10 * math.sin(i / 12 * math.pi)) for i in range(24)])
for m in ("offen", "zu"): hunde("hund-traegt-" + m, [hund(m, (i / 24, "trab"), 5 * math.sin(i / 6 * math.pi), .95) for i in range(24)])
for m in ("offen", "zu", "froh", "staunt"): hunde("hund-" + m, [hund(m, None, a) for a in (-16, -8, 0, 8, 16)])
hunde("hund-haelt", [hund("offen", None, a, .95) for a in (-16, -8, 0, 8, 16)])

# 380 Dolmetschende Maschine
b.neu("d-redet", [pose(90, ("gestik", "gestik_tief"), mund="sprechen"), pose(90, ("gestik_tief", "gestik"), mund="staunen"), pose(90, ("gestik", "gestik_tief"), mund="klein"), pose(90, ("gestik_tief", "gestik"), mund="sprechen")], A)
b.neu("d-fertig", folge(pose(90, ("gestik_tief", "gestik"), mund="klein"), pose(90, mund="laecheln"), 6), A)
b.neu("d-nickt", folge(pose(90, mund="laecheln"), pose(90, neigung=20, lehne=5, augen="zu", mund="laecheln"), 5), A)
b.neu("d-schaut", folge(pose(90, mund="laecheln"), pose(90, lehne=7, augen="gross", brauen="hoch", mund="klein"), 5), A)
b.neu("d-hoert", [pose(90), pose(90, augen="zu")], C)
b.neu("d-nimmt", folge(pose(90), pose(90, ([(20, .3, 42), (16, .95, 50)], [(20, .3, 42), (16, .95, 50)]), blick_y=.3, mund="klein"), 6), C)
b.neu("d-stutzt", folge(pose(90, ([(20, .3, 42), (16, .95, 50)], [(20, .3, 42), (16, .95, 50)]), blick_y=.3, mund="klein"), pose(90, ([(20, .3, 44), (16, .9, 52)], [(20, .3, 44), (16, .9, 52)]), neigung=8, lehne=5, blick_y=.3, brauen="skeptisch", mund="schief"), 5), C)
b.neu("d-weicht", folge(pose(90, ([(20, .3, 44), (16, .9, 52)], [(20, .3, 44), (16, .9, 52)]), brauen="skeptisch", mund="schief"), pose(90, ("abwehr", "abwehr"), lehne=-10, **staunt), 5), C)

# 402 Garderobe für Daten
kiste = [(20, .2, 40), (15, .8, 40)]
b.neu("g-bringt", gang(90, arm_l=[tuple(p) for p in kiste], arm_r=[tuple(p) for p in kiste]), A); b.neu("g-geht", gang(90, arm_r=[(20, .2, 42), (16, .7, 52)]), A)
b.neu("g-stellt", folge(pose(90, (kiste, kiste)), pose(90, ([(20, .4, 46), (16, 1.1, 48)],) * 2, lehne=8), 6), A)
b.neu("g-reicht", folge(pose(90), pose(90, (H, [(20, .4, 46), (16, 1.1, 58)]), lehne=5, **froh), 6), A)
b.neu("g-reicht2", folge(pose(90, (H, [(20, .2, 42), (16, .7, 52)])), pose(90, (H, [(20, .4, 46), (16, 1.1, 58)]), lehne=5, **froh), 6), A)
b.neu("g-dreht", [pose(t, (H, [(20, .2, 42), (22, .6, 52)]), **froh) for t in (45, 0, 315)], A)
b.neu("g-schaut", [pose(90), pose(90, neigung=-8, blick_y=-.5), pose(90, augen="zu"), pose(90, **froh)], A)
b.neu("w-steht", [pose(0, (tisch, tisch), blick=q) for q in (-.8, 0, .8)] + [pose(0, (tisch, tisch), augen="zu")], D)
greift_ = [(31, .2, 56), (42, .5, 72)]; oben = [(31, .1, 74), (32, .1, 106)]; nimmt = [(30, .3, 48), (42, .6, 50)]; haengt = [(33, .1, 66), (34, .1, 90)]
b.neu("w-greift", folge(pose(0, (tisch, tisch), blick=-.6), pose(0, (greift_, tisch), blick=-.9, blick_y=.3), 5), D); b.neu("w-hebt", folge(pose(0, (greift_, tisch), blick=-.9, blick_y=.3), pose(0, (oben, tisch), blick=-.5, blick_y=-.9, neigung=4), 5), D)
for n, s in (("l", 0), ("r", 1)):
    zwei = lambda x: (x, tisch) if s == 0 else (tisch, x)
    b.neu("w-nimmt-" + n, folge(pose(0, (tisch, tisch), blick=-.6), pose(0, zwei(nimmt), blick=-.9 if s == 0 else .9, blick_y=.4), 5), D); b.neu("w-haengt-" + n, folge(pose(0, zwei(nimmt), blick_y=.2), pose(0, zwei(haengt), blick=-.5 if s == 0 else .5, blick_y=-.9, neigung=-4 if s == 0 else 4), 5), D)

# 430 Einkaufswagen
griff = [(20, .4, 44), (17, 1.05, 50)]; kurz = [(20, .2, 44), (17, .75, 50)]
b.neu("e-schiebt", gang(90, arm_l=[tuple(p) for p in griff], arm_r=[tuple(p) for p in griff]), B)
b.neu("e-stutzt", folge(pose(90, (griff, griff)), pose(90, (griff, griff), lehne=8, augen="gross", brauen="hoch", mund="klein"), 4), B)
b.neu("e-stemmt", folge(pose(90, (griff, griff), lehne=8, augen="gross", brauen="hoch", mund="klein"), pose(90, (griff, griff), lehne=-24, augen="kneifen", brauen="aerger", mund="gepresst"), 6), B)
b.neu("e-schleift", [pose(90, (griff, griff), lehne=q, augen="kneifen", brauen="aerger", mund="gepresst") for q in (-24, -27, -30, -27)], B)
b.neu("e-gibtauf", folge(pose(90, (griff, griff), lehne=-20, augen="gross", brauen="sorge", mund="welle"), pose(90, (griff, griff), brauen="sorge", mund="schief"), 6), B)
b.neu("e-zuckt", folge(pose(45, brauen="hoch", mund="schief"), pose(45, aus="schulterzucken"), 5), B)

# 436 Pflaster auf dem Bildschirm
klebt = [(20, .3, 50), (15, 1.05, 66)]; haelt = [(20, .2, 44), (16, .7, 54)]
b.neu("f-haelt", folge(pose(90, (haelt, haelt), mund="klein"), pose(90, (klebt, klebt), lehne=6, mund="gepresst"), 6), A)
b.neu("f-drueckt", folge(pose(90, (klebt, klebt), lehne=6, mund="gepresst"), pose(90, (H, klebt), lehne=10, mund="gepresst"), 3), A)
b.neu("f-holt", folge(pose(90, lehne=6, mund="ruhig"), pose(90, ("hueften", "hueften"), lehne=-8, augen="zu", mund="gepresst"), 5), A)
b.neu("f-pustet", folge(pose(90, ("hueften", "hueften"), lehne=-8, augen="zu", mund="gepresst"), pose(90, ("hueften", "hueften"), lehne=16, augen="kneifen", mund="o"), 4), A)
b.neu("f-zufrieden", folge(pose(90, ("hueften", "hueften"), lehne=16, augen="kneifen", mund="o"), pose(60, ("hueften", "hueften"), **froh), 5), A)

# 449 Briefkasten mit Zähnen
br = [(20, .3, 44), (17, .85, 54)]; hin_ = [(20, .5, 52), (15, 1.1, 76)]
b.neu("b-geht", gang(90, arm_r=[tuple(p) for p in br]), B)
b.neu("b-sucht", [pose(90, (H, br)), pose(90, (H, br), neigung=6, blick_y=.2), pose(90, (H, br), augen="zu")], B)
b.neu("b-steckt", folge(pose(90, (H, br)), pose(90, (H, hin_), lehne=8), 6), B)
b.neu("b-erschrickt", folge(pose(90, (H, hin_), lehne=8, **staunt), pose(90, ("abwehr", "abwehr"), lehne=-16, **staunt), 4), B)
b.neu("b-zaehlt", folge(pose(90, ("abwehr", "abwehr"), lehne=-16, **staunt), pose(45, (H, "uhr"), augen="gross", brauen="sorge", mund="welle", blick_y=.4), 6), B)
b.anhaengen(HIER + "/szenen.js", "p46")
