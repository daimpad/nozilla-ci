"""Figurenbilder für Paket 37 (Straße, Schiene, Fahrzeuge).  Aufruf: python3 project/effekte/pakete/p37/quelle.py

Alles steht in der Seitenansicht. Wer sitzt, tritt oder schraubt, bekommt Füße und Hände auf den Punkt gesetzt:
griff(h, a, fuesse, haende) rechnet Knie und Lehne aus. Maße in Einheiten der Figur (Höhe rund 98), x nach vorn, z hoch.
"""
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
V = 24 * math.sqrt(2)                                  # eine Bodeneinheit nach vorn, im Profil

def zurueck(x, z, a):                                  # Punkt im Bild -> Punkt vor dem Neigen des Körpers um den Fußpunkt
    a = math.radians(a); return x * math.cos(a) - z * math.sin(a), x * math.sin(a) + z * math.cos(a)
def knie(h, f, l=12.6):                                # Knie nach vorn, Ober- und Unterschenkel gleich lang
    dx, dz = f[0] - h[0], f[1] - h[1]; d = max(math.hypot(dx, dz), .1); b = math.sqrt(max(l * l - d * d / 4, 0))
    return (h[0] + f[0]) / 2 - dz / d * b, (h[1] + f[1]) / 2 + dx / d * b
def griff(h, a, fuesse=None, haende=None, breit=5, theta=90, **k):
    """h Höhe der Hüfte vor dem Neigen, a Neigung in Grad, fuesse [(x, z) links, rechts], haende ebenso (None: Name aus arme)"""
    t = pose(theta, lehne=a, **k); heb = h - 26
    if fuesse:
        b = dict(hebung=heb, vorn=k.get("vorn", False))
        for name, s, f in (("links", -1, fuesse[0]), ("rechts", 1, fuesse[1])):
            x, z = zurueck(*f, a); y = s * breit; f2 = (x, z - y / 2); kn = knie((0, h), f2)
            b[name] = [(y, 0, h), (y, kn[0] / V, kn[1]), (y, f2[0] / V, f2[1])]
        t["beine"] = b
    t.pop("vorn", None)
    if haende:
        for name, s, p in (("arm_l", -1, haende[0]), ("arm_r", 1, haende[1])):
            if p is None: continue
            x, z = zurueck(*p, a); t[name] = [(11, x / V, z - heb - s * 5.5)]
    return t
Z4 = 4 / 1.44                                          # alle Figuren im Maß 4: rund 390 Bildpunkte hoch
HOCH = ("hoch", "hoch")
satz_roh = satz
def satz(name, zz, wer, **posen):                      # wie im Kern, aber die Handpunkte in MASS stehen dort, wo die Hände im Bild sind
    satz_roh(name, zz, wer, **posen)
    for n, bilder in posen.items():
        for i, t in enumerate(bilder):
            b = t.get("beine"); heb = b.get("hebung", 0) if isinstance(b, dict) else 0
            a = math.radians((t.get("lehne") or 0) * math.sin(math.radians(t.get("theta", 90)))); c, q = math.cos(a), math.sin(a)
            HAENDE[name][n][i] = [[round(x * c - (y + heb * 4) * q, 1), round(x * q + (y + heb * 4) * c, 1)] for x, y in HAENDE[name][n][i]]
froh = dict(augen="froh", mund="lachen"); schreck = dict(augen="gross", brauen="hoch", mund="staunen"); streng = dict(augen="kneifen", brauen="tief", mund="gepresst")
sorge = dict(augen="gross", brauen="sorge", mund="welle")

# Radfahren: Tretlager bei (11, 15), Kurbel 4,6, Griff bei (37, 51)
TL, KU, GR = (11, 15), 4.6, (37, 51)
def tritt(i, n=16, a=14, griffe=(GR, GR), **k):
    w = 2 * math.pi * i / n
    return griff(34, a, [(TL[0] + KU * math.cos(w + q), TL[1] - KU * math.sin(w + q)) for q in (math.pi, 0)], griffe, **k)
def runde(n=16, **k): return [tritt(i, n, **k) for i in range(n)]

# 438 Stützräder
satz("p37-rad", Z4, ("fahrradhelm",), tritt=runde(), schwer=runde(brauen="sorge", mund="ruhig"), froh=runde(**froh))
unten = [(20, .62, 40)]
laeuft = gang(90, 2, lehne=8, arm_l="unterarme_vor", arm_r="unterarme_vor")
schraubt = [dict(t, lehne=22, arm_l=[(11, (20 + 2.5 * math.cos(i * math.pi / 3)) / V, 38 + 2.5 * math.sin(i * math.pi / 3))], arm_r=[(11, (22 + 5 * math.cos(i * math.pi / 3)) / V, 30 + 5 * math.sin(i * math.pi / 3))], mund="gepresst") for i, t in enumerate(gang(90, 2))]
satz("p37-helfer", Z4, ("runde-brille",), rennt=laeuft, schraubt=schraubt, richtet=[zwischen(schraubt[2 + j], laeuft[2 + j], (j + 1) / 6) for j in range(5)],
     steht=[pose(90, "haengend", "unterarme_vor")], jubelt=folge(pose(90, "haengend", "unterarme_vor"), pose(45, "hoch", "unterarme_vor", **froh), 6))

# 336 Tandem: zwei Rücken an Rücken
for name, wer in (("p37-t1", ("bommelmuetze",)), ("p37-t2", ("vollbart",))):
    satz(name, Z4, wer, tritt=runde(**streng), froh=runde(**froh), sitzt=[tritt(0, mund="ruhig")], keucht=[tritt(0, a=22, augen="zu", brauen="sorge", mund="o")],
         schaut=folge(tritt(0, a=22, augen="zu", brauen="sorge", mund="o"), tritt(0, theta=45, griffe=(None, None), a=6, augen="gross", brauen="hoch", mund="klein"), 5),
         dreht=[pose(t, mund="ruhig") for t in (90, 45, 0, 315, 270)], hebt=folge(pose(45), pose(45, "haengend", "erklaeren", augen="gross", brauen="hoch", mund="o"), 5))

# 349 Fahrschule: hinten im Wagen, Sitz bei 26, Pedal vorn
def fahr(p=0, a=-6, **k): return griff(20, a, [(24, 5), (24 + 5 * p, 9 - 3 * p)], vorn=True, **dict(dict(l="haende_bauch", r="haende_bauch"), **k))
satz("p37-lehrer", Z4, ("schnauzer",), sitzt=[fahr(l="knie", r="knie")], zeigt=folge(fahr(l="knie", r="knie"), fahr(l="knie", r="zeigen_vorn", a=2, **schreck), 5),
     bremst=folge(fahr(l="knie", r="zeigen_vorn", a=2, **schreck), fahr(1, a=-14, l="stopp", r="stopp", **streng), 4), ruckt=folge(fahr(1, a=-14, l="stopp", r="stopp", **streng), fahr(1, a=12, l="stopp", r="stopp", **schreck), 4),
     atmet=folge(fahr(1, a=12, l="stopp", r="stopp", **schreck), fahr(1, a=-6, l="knie", r="haende_brust", augen="zu", mund="o"), 8))
satz("p37-kind", Z4, ("kind",), rennt=gang(90, 2, lehne=10, arm_l="zeigen_vorn", arm_r="zeigen_vorn", augen="froh", mund="lachen"),
     buecken=folge(pose(90, "zeigen_vorn", "zeigen_vorn"), pose(90, "unterarme_vor", "unterarme_vor", lehne=24), 6), haelt=folge(pose(90, "unterarme_vor", "unterarme_vor", lehne=24), pose(45, "haende_bauch", "haende_bauch", augen="gross", mund="klein"), 6),
     geht=gang(270, 2, arm_l="haende_bauch", arm_r="haende_bauch", augen="froh"))

# 331 Probefahrt, 439 Reifenwechsel: wer lenkt, ist nur im Fenster zu sehen
def lenkt(a=-4, **k): return griff(20, a, [(24, 5), (26, 7)], ((24, 45), (25, 43)), vorn=True, **k)
satz("p37-fahrer1", Z4, ("tolle",), stolz=[lenkt(augen="froh", mund="schmunzeln")], schreck=folge(lenkt(augen="froh", mund="schmunzeln"), lenkt(10, **schreck), 4), gas=[lenkt(8, **streng)], schaut=folge(lenkt(8, **streng), griff(20, 0, [(24, 5), (26, 7)], theta=45, l="kinn", r="haengend", vorn=True, augen="gross", brauen="sorge", mund="welle"), 5))
satz("p37-fahrer2", Z4, ("strohhut",), lenkt=[lenkt()], blinzelt=[lenkt(augen="zu")], winkt=folge(lenkt(), griff(20, -2, [(24, 5), (26, 7)], theta=45, l="haengend", r="winken", vorn=True, **froh), 5))
satz("p37-beifahr", Z4, ("dutt",), sitzt=[griff(20, -4, [(24, 5), (26, 7)], theta=90, l="knie", r="knie", vorn=True)], reicht=[griff(20, 0, [(24, 5), (26, 7)], theta=t, l=a, r=a, vorn=True, mund="gepresst") for t, a in ((90, "knie"), (45, "haende_bauch"), (0, "haende_bauch"), (315, "unterarme_vor"), (270, "unterarme_vor"), (270, "zeigen_vorn"))], froh=[griff(20, -4, [(24, 5), (26, 7)], l="knie", r="hoch", vorn=True, **froh)])
# hockt am Trittbrett, Rad in Griffweite
def hockt(w=0, r=6, a=16, rad=(30, 22), **k): return griff(20, a, [(-7, 2), (8, 2)], [(rad[0] + r * math.cos(w), rad[1] + r * math.sin(w)), (rad[0] - r * math.cos(w), rad[1] - r * math.sin(w))], **k)
satz("p37-schraub", Z4, ("schirmmuetze",), haelt=[hockt(1.2, mund="ruhig")], dreht=[hockt(math.pi * i / 6, **dict(mund="gepresst")) for i in range(12)], zieht=folge(hockt(1.2, 9), hockt(1.2, 9, a=4, rad=(25, 28), **streng), 5),
     langt=folge(hockt(1.2, 9, a=4, rad=(25, 28)), griff(24, 0, [(-7, 2), (8, 2)], [None, (25, 80)], l="ruecken", mund="o", augen="gross"), 6), steht=folge(griff(24, 0, [(-7, 2), (8, 2)], [None, (25, 80)], l="ruecken", mund="o", augen="gross"), pose(45, "daumen", "haengend", **froh), 6))

# 357 Parkuhr
satz("p37-bau", Z4, ("bauhelm",), rennt=gang(90, 2, lehne=14, arm_l="unterarme_vor", arm_r="unterarme_vor", augen="gross", brauen="sorge", mund="o"),
     muede=gang(90, 2, lehne=20, arm_l="unterarme_vor", arm_r="unterarme_vor", augen="kneifen", brauen="sorge", mund="welle"), baut=folge(pose(90, "unterarme_vor", "unterarme_vor"), pose(90, "zeigen_vorn", "zeigen_vorn", mund="gepresst"), 5),
     horcht=folge(pose(90, "zeigen_vorn", "zeigen_vorn"), pose(45, "haengend", "ohr", **schreck), 4), wirft=folge(pose(90, "haengend", "unterarme_vor"), pose(90, "haengend", "zeigen_vorn", lehne=4), 4),
     sucht=folge(pose(90, "haengend", "zeigen_vorn"), pose(45, "hueften", "hueften", **sorge), 5), leer=folge(pose(45, "hueften", "hueften", **sorge), pose(45, "zucken", "zucken", augen="gross", brauen="sorge", mund="runter"), 5),
     traegt=folge(pose(45, "zucken", "zucken", augen="gross", brauen="sorge", mund="runter"), pose(270, "haengend", "haengend", neigung=0, augen="halb", brauen="sorge", mund="runter"), 6))

# 409 Ampel
satz("p37-wartet", Z4, ("fedora",), steht=[pose(90, mund="ruhig")], tippt=[pose(90, mund="ruhig", beine="tippen")], links=folge(pose(90, mund="ruhig"), pose(45, mund="ruhig", augen="gross"), 3), rechts=[pose(315, mund="ruhig", augen="gross")], uhr=folge(pose(45, mund="ruhig"), pose(45, "uhr", "haengend", mund="gerade", blick_y=.8), 5),
     geht=gang(90, 2, **froh), starr=[pose(90, "schwingen_vor", "schwingen_zurueck", beine=dict(links=[(-5, 0, 26), (-5, 2 / V, 14), (-5, 0, 2)], rechts=[(5, 0, 26), (5, 11 / V, 23), (5, 14 / V, 11)], hebung=0, vorn=True), **schreck)])

# 441 Bahnsteig
satz("p37-gast", Z4, ("schal",), rennt=gang(90, 2, lehne=12, arm_r="haengend", augen="gross", brauen="sorge", mund="o"), geht=gang(90, 2, arm_r="haengend", augen="froh"), steht=[pose(90)],
     ruft=folge(pose(90), pose(90, "haengend", "zeigen_vorn", **schreck), 4), sinkt=folge(pose(90, "haengend", "zeigen_vorn", **schreck), pose(45, "haengend", "haengend", augen="halb", brauen="sorge", mund="runter", neigung=6), 6), froh=[pose(45, **froh)])
satz("p37-gast2", Z4, ("kopfhoerer",), geht=gang(90, 2, augen="froh"), froh=[pose(90, **froh)])
stab = [(16, 22 / V, 47)]                              # die rechte Hand hält die ganze Zeit die Stange
def bahner(theta=45, l="haengend", r=stab, **k): return pose(theta, l, r, **k)
oben = dict(blick_y=-.7, mund="gepresst")
satz("p37-bahn", Z4, ("schirmmuetze",), steht=[bahner()], geht=gang(90, 2, arm_r=stab), schaut=[bahner(blick_y=-.7, augen="gross", brauen="hoch", mund="klein")],
     stellt=folge(bahner(), bahner(r=[(16, 17 / V, 72)], **oben), 8), froh=folge(bahner(), bahner(l="daumen", **froh), 6))

# 460 Tube: unter dem Arm, beide Hände pressen
def presst(p, t, **k): return dict(t, lehne=6 + 6 * p, arm_l=[(11, 23 / V, 42 - 3 * p)], arm_r=[(11, 22 / V, 41 + 3 * p)], **k)
for name, wer in (("p37-tube1", ("bauhelm",)), ("p37-tube2", ("pferdeschwanz",))):
    satz(name, Z4, wer, geht=[presst(.5 + .5 * math.sin(i * math.pi / 6), t, mund="gepresst") for i, t in enumerate(gang(90, 2))], presst=[presst(i / 5, pose(90, **streng)) for i in range(6)],
         leer=folge(presst(1, pose(90, **streng)), pose(90, "zeigen_vorn", "haengend", lehne=4, **schreck), 5), schaut=[presst(0, pose(90, **schreck))], froh=folge(pose(90), pose(45, "haengend", "hoch", **froh), 6), gibt=folge(pose(90), pose(90, "haengend", "zeigen_vorn", **froh), 5), steht=[pose(90, mund="ruhig")])

# 328 Zug: wer am Halt steht und eine Anmerkung mitgibt
for name, wer in (("p37-halt1", ("eckige-brille",)), ("p37-halt2", ("afro",))):
    satz(name, Z4, wer, wartet=[pose(270, "unterarme_vor", "haengend")], gibt=folge(pose(270, "unterarme_vor", "haengend"), pose(270, "zeigen_vorn", "haengend", lehne=8, mund="gepresst"), 5), winkt=[pose(315, "winken", "haengend", **froh)])
satz("p37-lok", Z4, ("schirmmuetze",), lenkt=[lenkt()], blinzelt=[lenkt(augen="zu")])
ablegen(HIER, z, m)
