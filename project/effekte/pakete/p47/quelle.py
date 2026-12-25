"""Figurenbilder für Paket 47 (Geld, Amt, Zuständigkeit).  Aufruf: python3 project/effekte/pakete/p47/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from haltung import *

schreibe(HIER, {}, teile={})
b = Bib(); H = "haengend"
froh = dict(augen="froh", mund="lachen"); staunt = dict(augen="gross", brauen="hoch", mund="staunen"); sorge = dict(augen="gross", brauen="sorge", mund="welle"); muehe = dict(augen="kneifen", brauen="aerger", mund="gepresst")
A, B, C, D = ("dutt",), ("haarbueschel",), ("schirmmuetze",), ("bommelmuetze",)
an = lambda x, z, y=44: [(20, .35, y), (16, x, z)]           # Hand vor dem Körper: Abstand x, Höhe z

# 313 Kettenglied
zug = (an(1.05, 46), an(1.0, 50))
for n, w in (("k-a", D), ("k-b", ())):
    b.neu(n, [pose(90, zug, lehne=-q, **muehe) for q in (18, 21, 24, 27)], w)
    b.neu(n + "-faellt", folge(pose(90, zug, lehne=-27, **muehe), pose(90, ("hoch", an(.7, 70)), lehne=-34, **staunt), 4), w)
    b.neu(n + "-froh", folge(pose(45, sorge["augen"] and (H, H), **staunt), pose(45, ("hoch", "hoch"), **froh), 6), w)
b.neu("k-geht", gang(90), A)
b.neu("k-schaut", [pose(90, neigung=q, blick_y=.3, mund=m) for q, m in ((0, "laecheln"), (6, "klein"), (10, "klein"))], A)
b.neu("k-greift", folge(pose(90, neigung=6), pose(90, (an(.9, 46), an(.9, 50)), lehne=8, neigung=6, mund="klein"), 5), A)
b.neu("k-loest", folge(pose(90, (an(.9, 46), an(.9, 50)), lehne=8, neigung=6, mund="klein"), pose(90, (an(.9, 46), an(.85, 84)), lehne=-3, **froh), 4), A)
b.neu("k-stolz", folge(pose(90, (an(.9, 46), an(.85, 84)), lehne=-3, **froh), pose(45, ("hueften", an(.5, 88)), **froh), 5), A)

# 316 Regal des Haushalts
tr = (an(.85, 50), an(.85, 52)); hoch = (an(.95, 74), an(.95, 76)); rein = (an(1.25, 74), an(1.25, 76))
b.neu("r-geht", gang(90, arm_l=[tuple(p) for p in tr[0]], arm_r=[tuple(p) for p in tr[1]]), C)
b.neu("r-hebt", folge(pose(90, tr), pose(90, hoch, blick_y=-.4), 6), C); b.neu("r-schiebt", folge(pose(90, hoch, blick_y=-.4), pose(90, rein, lehne=9, mund="gepresst"), 5), C)
b.neu("r-prallt", folge(pose(90, rein, lehne=9, mund="gepresst"), pose(90, hoch, lehne=-14, **staunt), 4), C)
b.neu("r-schaut", folge(pose(90, hoch, lehne=-14, **staunt), pose(90, tr, neigung=-8, blick_y=-.6, brauen="skeptisch", mund="schief"), 6), C)
b.neu("r-freut", folge(pose(90, rein, lehne=9, **froh), pose(45, ("hueften", "hueften"), **froh), 7), C)

# 329 Stadt aus Münzen
lu = an(.8, 62)
b.neu("m-geht", gang(90, arm_r=[tuple(p) for p in lu]), B); b.neu("m-steht", [pose(90, (H, lu)), pose(90, (H, lu), augen="zu"), pose(90, (H, lu), neigung=-14, lehne=-6, augen="gross", brauen="hoch", mund="klein"), pose(90, (H, lu), neigung=-8, lehne=-3)], B)
b.neu("m-beugt", folge(pose(90, (H, lu)), pose(90, (H, an(1.05, 26, 38)), lehne=34, neigung=8, mund="klein"), 8), B)
b.neu("m-findet", folge(pose(90, (H, an(1.05, 26, 38)), lehne=34, neigung=8, mund="klein"), pose(90, ("hoch", an(1.05, 26, 38)), lehne=28, neigung=-4, **froh), 5), B)

# 332 Preisschild ohne Ende
zi = (an(.75, 52), an(1.1, 56))
b.neu("e-greift", folge(pose(90), pose(90, (H, an(1.1, 56)), lehne=5), 6), A)
b.neu("e-zieht", gang(90, arm_l=[tuple(p) for p in zi[0]], arm_r=[tuple(p) for p in zi[1]], augen="gross", brauen="hoch", mund="klein"), A)
b.neu("e-steht", folge(pose(90, zi, augen="gross", brauen="hoch", mund="klein"), pose(90, zi, lehne=-8, **sorge), 5), A)
b.neu("e-matt", folge(pose(90, zi, lehne=-8, **sorge), pose(45, (H, an(.6, 54)), brauen="sorge", mund="schief"), 6), A)

# 382 Der Groschen fällt
b.neu("g-denkt", [pose(315, ("kinn", H), brauen="skeptisch", mund="schief", blick_y=-.4), pose(315, ("kinn", H), augen="zu", brauen="skeptisch", mund="schief"), pose(315, ("kinn", H), brauen="hoch", mund="klein", blick_y=.2)], A)
b.neu("g-merkt", folge(pose(315, ("kinn", H), brauen="hoch", mund="klein"), pose(315, ("zeigen_oben", "hueften"), augen="gross", brauen="hoch", mund="lachen"), 5), A)

# 384 Satzpunkt
b.neu("s-rennt", gang(90, lehne=10, **staunt), B); b.neu("s-rennt2", gang(90, lehne=10, arm_l="hoch", arm_r="hoch", **sorge), D)
for n, w in (("s-steht", B), ("s-steht2", D)): b.neu(n, folge(pose(90, lehne=10, **staunt), pose(45, augen="gross", brauen="hoch", mund="klein"), 5) + folge(pose(45, augen="punkt", mund="laecheln"), pose(45, mund="laecheln"), 1), w)

# 420 Fundbüro für Ideen
gib = an(.9, 54)
b.neu("f-bringt", gang(90, arm_r=[tuple(p) for p in gib]), A); b.neu("f-reicht", folge(pose(90, (H, gib)), pose(90, (H, an(1.15, 58)), lehne=7, **froh), 6), A)
b.neu("f-steht", folge(pose(90, (H, an(1.15, 58)), lehne=7, **froh), pose(90), 6) + [pose(90, neigung=-12, lehne=-4, blick_y=-.5, augen="gross", brauen="hoch", mund="klein"), pose(90, augen="zu")], A)
b.neu("f-dreht", [pose(90), pose(62), pose(34), pose(8)], A)
b.neu("f-fragt", folge(pose(90), pose(45, aus="schulterzucken"), 5), A)
tisch = [(22, .15, 44), (20, .5, 46)]; nimmt = [(30, .3, 48), (42, .6, 50)]; ueber = [(33, .1, 66), (34, .1, 90)]
b.neu("a-steht", [pose(0, (tisch, tisch), blick=q) for q in (-.8, 0, .8)] + [pose(0, (tisch, tisch), augen="zu")], C)
b.neu("a-nimmt", folge(pose(0, (tisch, tisch), blick=-.8), pose(0, (nimmt, tisch), blick=-.9), 5), C)
b.neu("a-traegt", folge(pose(0, (nimmt, tisch), blick=-.9), pose(0, (tisch, ueber), blick=.5, blick_y=-.8, neigung=3), 6), C)
b.neu("a-schiebt", [pose(0, (tisch, ueber), blick=.5, blick_y=-.8, neigung=3, mund="gepresst", augen="kneifen"), pose(0, (tisch, [(32, .1, 68), (30, .1, 96)]), blick=.5, blick_y=-.8, neigung=5, mund="gepresst", augen="kneifen")], C)
b.neu("a-zuckt", folge(pose(0, (tisch, tisch)), pose(0, aus="schulterzucken"), 5), C)

# 447 Geschenk an der Leine
arme = (an(.95, 46), an(.95, 50))
b.neu("l-freut", folge(pose(90, **staunt), pose(90, (an(.7, 66), an(.7, 68)), lehne=6, **froh), 6), B)
b.neu("l-fasst", folge(pose(90, (an(.7, 66), an(.7, 68)), lehne=6, **froh), pose(90, arme, lehne=6, **froh), 5), B)
vorn_ = [(24, .4, 48), (17, .75, 48)]
b.neu("l-dreht", folge(pose(90, arme, **froh), pose(0, (vorn_, vorn_), **froh), 4), B)
b.neu("l-traegt", gang(90, arm_l=[tuple(p) for p in arme[0]], arm_r=[tuple(p) for p in arme[1]], **froh), B)
b.neu("l-ruck", folge(pose(90, arme, **froh), pose(90, arme, lehne=-20, **staunt), 4), B)
b.neu("l-blick", folge(pose(90, arme, lehne=-20, **staunt), pose(90, arme, lehne=-6, augen="gross", brauen="sorge", mund="klein"), 5), B)
b.neu("l-schleift", [pose(90, arme, lehne=q, augen="gross", brauen="sorge", mund="welle") for q in (-14, -18, -22, -18)], B)

# 450 Anzug mit drei Ärmeln
for n, w in (("u-a", A), ("u-b", ())):
    b.neu(n + "-will", folge(pose(45, (H, H)), pose(45, (H, an(.6, 62)), mund="lachen"), 5), w)
    b.neu(n + "-staunt", folge(pose(45), pose(45, **staunt), 3), w)
b.neu("u-geht", gang(90, **froh), A); b.neu("u-kaempft", gang(90), A)
b.neu("u-hoch", [pose(0, ("hoch", "hoch"), **muehe)], A)
b.neu("u-aus", folge(pose(270), pose(315, aus="schulterzucken", brauen="sorge"), 6), A)
b.anhaengen(HIER + "/szenen.js", "p47")
