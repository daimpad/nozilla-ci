"""Figurenbilder für Paket 41 (Haus, Tür, Treppe).  Aufruf: python3 project/effekte/pakete/p41/quelle.py

Alle Figuren stehen auf einer Bühne von vorn und sind nach rechts oder zum Betrachter gezeichnet; nach links spiegelt
effekte.js. MASS["p41-…"][name] nennt die Mitte beider Hände, auch bei geneigtem Körper.
"""
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
import figuren_raum as F

Z = 4 / bk.KF                          # k = 4: eine Figur ist rund 420 Bildpunkte hoch
def hand(t, k=4):
    a, y0, aus = math.radians(t["lehne"]), -26 * k, []
    d = BW.beine_dict(t["beine"], t["theta"])
    for seite, n in ((-1, "arm_l"), (1, "arm_r")):
        p, _ = BW.A.arm_punkte(k, t["theta"], t[n], seite, d["hebung"])
        (ex, ey), (x, y) = p[-2], p[-1]
        q = math.hypot(x - ex, y - ey) or 1
        x, y = x + (x - ex) / q * 4.5 * k, y + (y - ey) / q * 4.5 * k - 0 * k     # vom Handgelenk zur Mitte der Hand
        aus.append([round(x * math.cos(a) - (y - y0) * math.sin(a), 1), round(y0 + x * math.sin(a) + (y - y0) * math.cos(a), 1)])
    return aus
def figuren(name, wer, **posen):
    satz(name, Z, wer, **posen)
    for n, v in posen.items(): F.HAENDE[name][n] = [hand(t) for t in (v if isinstance(v, list) else [v])]

gross = dict(augen="gross", brauen="hoch")
P0, P45, P90, P180 = pose(0), pose(45), pose(90), pose(180)
schau = pose(45, blick_y=-.8, neigung=-8, mund="klein")
schau90 = pose(90, blick_y=-.8, neigung=-12, mund="klein")
def hin(a, b, n=6): return [a] + folge(a, b, n)
def arme(x, v, z, x2=None): return [(18, v * .4, (z + 48) / 2 - 2), (x, v, z)]
staunt45 = pose(45, "abwehr", "abwehr", mund="staunen", **gross)
staunt0 = pose(0, "abwehr", "abwehr", mund="staunen", **gross)
zuckt = pose(0, "zucken", "zucken", brauen="hoch", mund="schief", kopf_dz=2.5)
freut = pose(0, "hoch", "hoch", augen="froh", mund="froh")
winkt = pose(0, H, "winken", augen="froh", mund="froh")
winkt2 = pose(0, H, [(28, 0, 44), (42, .05, 62)], augen="froh", mund="froh")
def geht(**k): return gang(90, 2, **k)
def tief(z=20, l=34, **k): return pose(90, [(16, .6, z)], [(16, .6, z)], lehne=l, mund="ruhig", **k)
hocke = {"links": [(-8.5, 0, 14), (-8.5, .35, 16), (-8.5, .1, 2)], "rechts": [(8.5, 0, 14), (8.5, .35, 16), (8.5, .1, 2)], "hebung": -12, "vorn": False, "hocker": False}
hockt = pose(90, [(16, .6, 20)], [(16, .6, 20)], beine=hocke, lehne=12, mund="ruhig")

# 318 Rohrpost
holt = pose(90, H, [(18, -.2, 62), (16, -.4, 82)], lehne=-7, mund="gerade")
haut = pose(90, H, [(18, .3, 50), (16, .8, 54)], lehne=10, mund="gepresst")
klopf = pose(90, H, [(18, .2, 46), (16, .5, 63)], mund="klein")
figuren("p41-rohr", ("runde-brille",), geht=geht(), klopft=hin(klopf, dict(klopf, arm_r=[(18, .3, 48), (16, .72, 62)]), 3), holt=hin(klopf, holt, 7), haut=hin(holt, haut, 4),
        staunt=hin(haut, dict(staunt45, theta=90, lehne=-8), 6), ab=hin(dict(staunt45, theta=90, lehne=-8), dict(P90, blick_y=0), 6), fragt=hin(P45, dict(zuckt, theta=45), 7), steht=[P90, P45])
tippt = pose(0, "haende_bauch", "haende_bauch", mund="ruhig", blick_y=.7)
hoch = pose(0, [(30, .1, 50), (38, .2, 72)], "haende_bauch", mund="klein")
figuren("p41-post", ("kopfhoerer",), steht=[tippt, dict(tippt, augen="zu")], hebt=hin(tippt, hoch, 7), merkt=hin(hoch, dict(hoch, blick=-.9, **gross), 4),
        ertappt=hin(dict(hoch, blick=-.9, **gross), pose(0, "zucken", "zucken", blick=-.6, brauen="sorge", mund="welle", kopf_dz=2.5), 7))

# 319 Eine Tür für alle: ziehen, schieben
zug = lambda l, **k: pose(90, [(16, .8, 54)], [(16, .8, 54)], lehne=l, beine="gehen", mund="gepresst", brauen="tief", **k)
figuren("p41-zieht", ("schnauzer",), steht=[P90, pose(45, mund="klein")], greift=hin(P90, zug(-4), 6), zieht=hin(zug(-4), zug(-19), 8), laesst=hin(zug(-19), pose(90, mund="o", **gross), 7), buecken=hin(pose(90, mund="o", **gross), hockt, 9), zeigt=hin(P45, dict(zuckt, theta=45), 7), geht=geht())
figuren("p41-oben", ("afro",), geht=geht(), steht=[P90, P45], uhr=hin(P45, pose(45, H, "uhr", mund="gerade", brauen="gerade", blick_y=.6), 7), schaut=hin(P90, pose(90, lehne=9, blick_y=.5, mund="klein"), 6))

# 330 Umzug vor fremdem Schloss
sucht = pose(0, "haende_bauch", "haende_bauch", mund="klein", blick_y=.8)
reckt = pose(90, [(18, .3, 60), (16, .4, 86)], [(18, .3, 60), (15, .35, 88)], blick_y=-.8, neigung=-14, mund="gepresst")
spr = {"links": [(-8.5, 0, 26), (-9, .1, 14), (-9, -.1, 5)], "rechts": [(8.5, 0, 26), (9, .02, 14), (9, -.2, 4)], "hebung": 0, "vorn": False, "hocker": False}
figuren("p41-umzug", ("zwei-knoten",), geht=geht(), ruettelt=hin(P90, zug(-7), 6), klopf=hin(P90, dict(klopf), 6), sucht=hin(P0, sucht, 6), zuckt=hin(sucht, zuckt, 7), schaut=hin(P45, dict(schau, mund="staunen", **gross), 6), reckt=hin(P90, reckt, 7), springt=[dict(reckt, beine=spr)], sinkt=hin(reckt, pose(45, blick_y=-.7, brauen="sorge", mund="runter", kopf_dz=2), 9), steht=[P90, P45])
figuren("p41-pack", ("schirmmuetze",), wartet=[pose(0, "verschraenkt", "verschraenkt", mund="gerade")], schaut=hin(pose(0, "verschraenkt", "verschraenkt", mund="gerade"), pose(0, "verschraenkt", "verschraenkt", blick=-.8, blick_y=-.7, mund="klein", **gross), 4), uhr=hin(P0, pose(0, H, "uhr", mund="gerade", blick_y=.6), 7))

# 364 Sofa im Treppenhaus: Hände tragen in Hüfthöhe oder über dem Kopf
ueber = lambda z=88, **k: pose(90, [(20, .3, 62), (18, .5, z)], [(20, .3, 62), (18, .5, z)], **k)
trag = lambda l=0, z=44, **k: pose(90, [(18, .1, 42), (16, .75, z)], [(18, .1, 42), (16, .75, z)], lehne=l, beine="gehen", mund="gepresst", **k)
for n, w in (("a", "vollbart"), ("b", "pferdeschwanz")):
    figuren("p41-sofa-" + n, (w,), traegt=hin(trag(0), trag(-15, brauen="tief"), 7), schiebt=hin(trag(0), trag(12, brauen="tief"), 7), hebt=hin(trag(0), ueber(88, mund="gepresst", blick_y=-.7), 8), schaut=hin(trag(0), dict(trag(0), blick_y=-.9, neigung=-14, mund="klein", **gross), 5), frei=hin(ueber(88, mund="gepresst", blick_y=-.7), P90, 8), freut=hin(P0, freut, 7), wischt=hin(P0, pose(0, H, "kopf", augen="zu", mund="o"), 7))
kreis = [pose(0, [(28, 0, 48), (30 + 9 * math.cos(w + 2.6), .2, 62 + 11 * math.sin(w + 2.6))], [(28, 0, 48), (30 + 9 * math.cos(w), .2, 62 + 11 * math.sin(w))], mund="sprechen" if i % 6 < 3 else "klein", brauen="hoch", blick_y=.8) for i in range(12) for w in [math.tau * i / 12]]
figuren("p41-sofa-c", ("grosse-brille",), geht=geht(), schaut=hin(P90, pose(90, lehne=12, blick_y=.8, mund="klein"), 6), auf=hin(pose(0, blick_y=.8, mund="klein"), kreis[0], 6), kreist=kreis, freut=hin(P0, pose(0, H, "daumen", augen="froh", mund="froh"), 7))

# 370 Klingelbrett: von hinten vor dem Brett, dann nach oben schauend
taste = lambda x, z, **k: pose(135, H, [(26, .2, 46), (x, .4, z)], **k)
figuren("p41-klingel", ("bommelmuetze",), geht=geht(), steht=[P90, P45, pose(135)], zeigt=hin(P90, pose(90, H, [(18, .3, 50), (16, .72, 66)], mund="klein"), 5), hoch=hin(P90, pose(90, H, [(18, .3, 56), (16, .55, 84)], mund="klein", blick_y=-.6), 6),
        tief=hin(P90, pose(90, H, [(18, .3, 44), (16, .75, 44)], mund="klein", blick_y=.6), 6), kinn=hin(P45, pose(45, H, "kinn", mund="klein"), 7), beide=hin(P90, pose(90, [(18, .3, 58), (16, .55, 86)], [(18, .3, 58), (16, .6, 82)], mund="froh", augen="froh"), 6),
        wischt=hin(pose(90, [(18, .3, 58), (16, .55, 86)], [(18, .3, 58), (16, .6, 82)], mund="froh", augen="froh"), pose(90, [(18, .3, 42), (16, .75, 40)], [(18, .3, 42), (16, .72, 36)], mund="froh", augen="froh", lehne=10), 14),
        staunt=hin(P90, pose(90, "abwehr", "abwehr", lehne=-10, blick_y=-.8, neigung=-10, mund="staunen", **gross), 6), runter=hin(P45, pose(45, blick_y=.9, neigung=8, mund="o", **gross), 6), freut=hin(P45, pose(45, H, "winken", augen="froh", mund="froh", blick_y=.8), 7))
figuren("p41-mieter", ("lockenmaehne",), schaut=[pose(0, blick_y=.8, mund="klein", **gross), pose(0, blick_y=.8, mund="klein", augen="zu", brauen="hoch")])
figuren("p41-keller", ("schiebermuetze",), auf=hin(P0, pose(0, H, "melden", mund="laecheln", blick_y=-.5), 6), winkt=[winkt, winkt2])

# 396 Zugbrücke
kurbel = [pose(90, [(18, .25, 46), (16, .58 + .17 * math.cos(w), 50 + 10 * math.sin(w))], [(18, .25, 46), (16, .58 + .17 * math.cos(w), 50 + 10 * math.sin(w))], lehne=5 + 4 * math.cos(w), mund="gepresst") for i in range(12) for w in [-math.tau * i / 12]]
figuren("p41-burg", ("halbglatze",), steht=[P0, P90, P45], uhr=hin(P0, pose(0, H, "uhr", mund="gerade", blick_y=.6), 7), zuckt=hin(P0, zuckt, 7), geht=geht(), horcht=hin(P90, pose(90, H, "ohr", lehne=8, mund="klein"), 7), sieht=hin(P90, pose(90, blick_y=.3, mund="staunen", lehne=6, **gross), 5), greift=hin(P90, kurbel[0], 6), kurbelt=kurbel, freut=hin(P90, pose(90, "willkommen", "willkommen", augen="froh", mund="froh"), 7))
figuren("p41-gast1", ("fedora",), winkt=[pose(90, H, "winken", mund="sprechen"), pose(90, H, [(18, .3, 46), (14, .6, 74)], mund="klein")], steht=[P90, pose(45, mund="gerade")], ruft=hin(P90, pose(90, "haende_brust", "haende_brust", mund="lachen", blick_y=-.4), 6), freut=hin(P90, pose(90, "hoch", "hoch", augen="froh", mund="froh"), 6), geht=geht(mund="froh"))
figuren("p41-gast2", ("ein-zopf-vorn",), steht=[P90, P45], zuckt=hin(P45, dict(zuckt, theta=45), 7), geht=geht(mund="laecheln"), freut=hin(P90, pose(90, "hoch", "hoch", augen="froh", mund="froh"), 6))

# 410 Männchen vom Schild
figuren("p41-weg", ("strohhut",), steht=[P45, P90], ratlos=hin(pose(45, blick_y=-.7, mund="klein"), pose(45, H, "hinterkopf", blick_y=-.7, brauen="sorge", mund="welle"), 7), staunt=hin(pose(45, blick_y=-.7, mund="klein"), dict(staunt45, blick_y=-.7), 5), folgt=hin(dict(staunt45, blick_y=.2), P90, 6), geht=geht())

# 435 Blankes Fenster: jemand drüben
figuren("p41-drueben", ("pilzkopf",), steht=[P0, P45], merkt=hin(P0, pose(0, blick_y=-.2, mund="o", **gross), 5), winkt=hin(P0, winkt, 6), winken=hin(winkt, winkt2, 5))

# 448 Schlüssel unter der Matte
seh = pose(45, blick=-.9, mund="klein")
hebt = lambda z: pose(90, [(16, .62, z)], [(16, .7, z)], beine=hocke, lehne=16, mund="klein")
schl = pose(90, H, [(18, .3, 46), (16, .72, 53)], mund="schmunzeln")
figuren("p41-matte", ("beanie",), geht=geht(), steht=[P90, P45], schaut=hin(P90, dict(schau90, **gross), 5), sieht=[pose(0, blick=.95, mund="klein"), pose(0, blick=-.95, mund="klein"), P0], buecken=hin(P90, hebt(17), 9), hebt=hin(hebt(17), hebt(32), 6), auf=hin(hebt(32), schl, 9), dreht=hin(schl, dict(schl, arm_r=[(18, .3, 48), (16, .74, 56)]), 4), zurueck=hin(schl, pose(90, "locker", "locker", mund="laecheln"), 6), freut=hin(P0, pose(0, "zucken", "zucken", brauen="hoch", mund="schmunzeln"), 7))

# 453 Schalter beim Nachbarn
drueck = pose(90, H, [(18, .3, 48), (16, .78, 60)], mund="klein")
figuren("p41-schalter", ("tolle",), steht=[P90, P45, P0], hebt=hin(P90, pose(90, H, [(18, .25, 47), (16, .6, 60)], mund="klein"), 6), drueckt=hin(pose(90, H, [(18, .25, 47), (16, .6, 60)], mund="klein"), drueck, 3), schaut=hin(pose(0, mund="klein"), pose(0, blick_y=-.9, brauen="hoch", mund="klein"), 5), zuckt=hin(P0, zuckt, 7), merkt=hin(P90, pose(90, "abwehr", "abwehr", lehne=-7, mund="staunen", **gross), 6))
wach = pose(0, "haende_bauch", "haende_bauch", mund="staunen", **gross)
figuren("p41-nachbar", ("schnauzer",), schlaeft=[pose(0, "haende_bauch", "haende_bauch", augen="zu", mund="o"), pose(0, "haende_bauch", "haende_bauch", augen="zu", mund="klein")], wach=hin(dict(wach, augen="zu", mund="klein"), wach, 3), genervt=hin(wach, pose(315, "hueften", "hueften", brauen="aerger", mund="gepresst", augen="halb"), 7))

if __name__ == "__main__":
    ablegen(HIER, z, m)
