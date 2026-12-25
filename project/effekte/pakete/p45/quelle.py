"""Figurenbilder für Paket 45 (Messen, Suchen, Sehen).  Aufruf: python3 project/effekte/pakete/p45/quelle.py

Alle Bühnen zeichnet effekte.js selbst. Hier entstehen nur die Haltungen der Figuren,
Fußpunkt bei (0, 0), etwa 300 Bildpunkte hoch: SPUR["p45-…"], Orte der Hände in MASS["p45-…"].
"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from posen import *

SCH = BW.S
def hocke(h, vor=.30):               # Knie gebeugt, Füße bleiben stehen
    return dict(links=[(-SCH, 0, 26), (-SCH, vor, 16 + h / 2), (-SCH, 0, 2)], rechts=[(SCH, 0, 26), (SCH, vor, 16 + h / 2), (SCH, 0, 2)], hebung=h)
def vor(z, v=.9, s=14): return [(s, v, z)]          # Arm nach vorn, Hand in Höhe z
H = "haengend"
def an(a, b, n=5): return folge(a, b, n)
STAUNT = dict(augen="gross", brauen="hoch", mund="staunen")
baender = {}
def satz(k, wer, **posen):
    b = baender[k] = Bib()
    for n, v in posen.items(): b.neu(n, v if isinstance(v, list) else [v], (wer,) if wer else ())

# 327 Zielscheibe: Bogenschuss, Gang, Malen (Raster aus Reichweite mal Höhe), Freude
bogen = pose(90, ([(16, .95, 58)], [(18, -.3, 60), (14, .3, 62)]), mund="gepresst", augen="punkt", brauen="gerade")
los = pose(90, ([(16, .95, 58)], [(16, .25, 58)]), mund="gepresst", brauen="gerade")
steht = pose(90, mund="klein")
malen = lambda v, z: pose(90, (vor(z, v), H), mund="gepresst")
satz("p45-schuetze", "schnauzer", spannt=bogen, los=an(bogen, los, 2), senkt=an(los, steht, 6), geht=gang(90, mund="klein"), greift=an(steht, malen(.8, 40), 5),
     malt=[malen(v, z) for v in (.45, .6, .75, .9) for z in (34, 41, 48, 55, 62, 69, 76, 83)],
     dreht=[pose(45, mund="klein"), pose(0, mund="laecheln")], freut=an(pose(0), pose(0, aus="freude"), 6), stolz=an(pose(0), pose(0, ("hueften", "hueften"), mund="froh", augen="froh"), 6))

# 354 Fernglas: Person mit Glas im Profil nach rechts, zwei Leute von vorn und im Profil nach links
glas = pose(90, (vor(76, .62), vor(76, .62)), mund="klein"); tief = pose(90, (vor(50, .75), vor(50, .75)), mund="schief", brauen="skeptisch")
halb = pose(90, (vor(50, .75), vor(50, .75)), **STAUNT)
satz("p45-amt", "zylinder", schaut=glas, senkt=an(glas, tief, 6), staunt=an(glas, halb, 6), weicht=an(halb, dict(halb, lehne=-9), 4))
satz("p45-frau", "dutt", winkt=an(pose(0, (H, "winken"), mund="froh"), pose(0, (H, [(28, 0, 44), (24, .05, 70)]), mund="froh"), 4),
     dreht=[pose(315, mund="froh")], reicht=an(pose(270, mund="froh"), pose(270, (H, vor(52)), mund="froh"), 6))
satz("p45-mann", "eckige-brille", steht=pose(0, mund="laecheln"), dreht=[pose(315)], winkt=an(pose(315, ("winken", H), mund="froh"), pose(315, ([(28, .1, 44), (26, .2, 70)], H), mund="froh"), 4))

# 360 Sehtest: Brustbild
satz("p45-patient", "haarbueschel", neigt=an(pose(45, mund="welle", brauen="sorge", augen="klein", lehne=5), pose(45, mund="klein", brauen="gerade", augen="klein"), 4),
     sieht=an(pose(45, mund="klein", brauen="gerade", augen="klein"), pose(45, mund="staunen", brauen="hoch", augen="klein"), 4), froh=pose(45, mund="froh", brauen="hoch", augen="klein"))

# 368 Laterne: suchen im Licht
g0 = pose(90, mund="klein", lehne=10, blick_y=.5); sucht = pose(90, ("haengend", vor(62, .5)), beine=hocke(-10), lehne=11, neigung=5, mund="klein", blick_y=.6)
satz("p45-sucher", "bob-mit-pony", geht=gang(90, lehne=10, mund="klein", blick_y=.5), steht=g0, sucht=an(g0, sucht, 6), schwenkt=an(sucht, dict(sucht, lehne=14, neigung=11), 5),
     kratzt=an(pose(0, mund="schief"), pose(0, (H, "hinterkopf"), mund="schief", brauen="sorge"), 5), rand=an(g0, pose(90, (H, vor(76, .45)), mund="klein", brauen="gerade", lehne=6), 5),
     zuckt=an(pose(0, mund="schief"), pose(0, aus="schulterzucken"), 5), aufrecht=pose(45, mund="klein"))

# 378 Maß nehmen
kopf = pose(270, (vor(84, .8), vor(84, .8)), mund="gepresst"); neutral = pose(270, mund="klein")
schuh = pose(270, (vor(20, .95), vor(20, .95)), beine=hocke(-13), lehne=-9, neigung=-8, mund="gepresst")
rad = pose(90, (vor(44, .9), vor(44, .9)), mund="gepresst"); hoch = pose(90, (H, vor(84, .7)), mund="gepresst", blick_y=-.6)
wurf0 = pose(270, (H, [(26, -.4, 62)]), mund="froh"); wurf1 = pose(270, (H, vor(60, .95)), mund="froh", lehne=-6)
satz("p45-schneider", "runde-brille", kopf=kopf, runter=an(kopf, schuh, 6), auf=an(schuh, neutral, 5), geht=gang(90, mund="klein"), rad=an(pose(90, mund="klein"), rad, 5), haus=an(pose(90, mund="klein"), hoch, 5),
     holt=an(pose(270, mund="froh"), wurf0, 5), wirft=an(wurf0, wurf1, 3), stolz=an(wurf1, pose(315, ("hueften", "hueften"), mund="froh", augen="froh"), 6))
satz("p45-kunde", "zwirbelbart", steht=pose(0, mund="gerade"), schielt=pose(0, mund="gerade", blick=.8, brauen="skeptisch"), unten=pose(0, mund="gerade", blick_y=.8, brauen="hoch"),
     schaut=pose(45, mund="schief", brauen="skeptisch"), duckt=an(pose(0, **STAUNT), pose(0, beine=hocke(-4, .1), **STAUNT), 3), froh=an(pose(0, mund="laecheln"), pose(0, aus="schulterzucken", mund="laecheln", brauen="hoch"), 5))

# 398 Schatzkarte: graben, werfen, hochsehen
graebt = pose(90, (vor(26, .8), vor(44, .45)), beine=hocke(-6), lehne=16, mund="gepresst"); wirft = pose(90, (vor(66, .75), vor(56, .3)), lehne=-8, mund="gepresst", brauen="gerade")
satz("p45-graeber", "bauhelm", graebt=an(graebt, wirft, 8), steht=an(wirft, pose(45, mund="klein", brauen="hoch"), 4), schaut=an(pose(45, mund="klein", brauen="hoch"), pose(45, (H, H), blick_y=-.8, **STAUNT), 3),
     zuckt=an(pose(0, blick=.6, blick_y=-.6, **STAUNT), pose(0, aus="schulterzucken", brauen="sorge", mund="schief"), 6))

# 403 Daumen: Person hinter der Stellwand, erst verdeckt
satz("p45-daumen", "monokel", still=pose(315, mund="schmunzeln", blick=-.6), ertappt=an(pose(0, mund="klein"), pose(0, **STAUNT), 3), unschuld=an(pose(0, **STAUNT), pose(0, (H, "hinterkopf"), mund="welle", brauen="sorge", blick=.8), 6))

# 405 Thermometer am Ofen
l0 = pose(270, mund="klein"); fern = pose(270, (H, vor(74, .7)), mund="froh", brauen="hoch")
greift = pose(90, (vor(56, .9), vor(56, .9)), mund="froh"); wind = pose(90, (vor(70, .6), vor(74, .7)), lehne=-15, augen="kneifen", mund="welle", brauen="sorge")
satz("p45-ofen", "", liest=an(l0, fern, 6), hitze=an(pose(315, mund="o", brauen="sorge"), pose(315, ("kopf", H), mund="o", brauen="sorge", augen="halb"), 6), idee=an(pose(0, mund="froh"), pose(0, aus="freude"), 6),
     hut=an(pose(0, mund="froh"), pose(0, ("kopf", "kopf"), mund="froh", augen="froh"), 5))
satz("p45-hut", "strohhut", steht=an(pose(0, ("kopf", "kopf"), mund="froh", augen="froh"), pose(45, mund="froh"), 5), geht=gang(90, mund="froh"), greift=an(pose(90, mund="froh"), greift, 5), wind=an(greift, wind, 5),
     friert=an(pose(0, ("verschraenkt_u", "verschraenkt"), mund="welle", brauen="sorge", augen="gross"), pose(0, ("verschraenkt_u", "verschraenkt"), mund="welle", brauen="sorge", augen="gross", kopf_dz=-2), 2),
     sieht=an(pose(315, ("verschraenkt_u", "verschraenkt"), mund="welle", brauen="skeptisch"), pose(315, ("verschraenkt_u", "verschraenkt"), mund="schief", brauen="skeptisch"), 2))

# 421 Gruppenfoto
satz("p45-gross", "vollbart", steht=pose(45), stellt=an(pose(45), pose(45, ("hueften", H), mund="froh"), 6), foto=pose(0, ("hueften", H), mund="froh", augen="froh"))
satz("p45-locken", "afro", steht=pose(45), stellt=an(pose(45), pose(45, (H, "winken"), mund="froh"), 6), foto=pose(0, (H, "winken"), mund="froh"))
ausl = pose(270, (H, vor(60, .8)), mund="gepresst", augen="punkt", beine=hocke(-3), lehne=-6)
satz("p45-foto", "schirmmuetze", mitte=pose(0, mund="froh"), merkt=an(pose(0, mund="froh"), pose(45, ("haengend", "melden"), mund="o", brauen="hoch"), 5), geht=gang(90, mund="froh"), kehrt=[pose(45), pose(0), pose(315)],
     drueckt=an(pose(270, mund="froh"), ausl, 6), haelt=an(ausl, pose(270, mund="froh"), 6), stutzt=an(pose(270, mund="klein"), pose(270, (H, "kinn"), **STAUNT), 5),
     ich=an(pose(315, mund="staunen", augen="gross", brauen="sorge"), pose(315, ("haende_brust", H), mund="runter", augen="gross", brauen="sorge"), 6))

schreibe(HIER, {}, {}, None, {})
for k, b in baender.items(): b.anhaengen(HIER + "/szenen.js", k)
