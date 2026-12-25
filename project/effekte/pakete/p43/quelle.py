"""Figurenbilder für Paket 43 (Sportplatz und Spielplatz).  Aufruf: python3 project/effekte/pakete/p43/quelle.py"""
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *

POSEN, _satz = {}, satz
def satz(name, z, wer=(), **p): POSEN[name] = p; _satz(name, z, wer, **p)

S_ = BW.B.BEIN_S
def bein(lk, lf, rk, rf, heb=0.0):
    """Beinlage im Profil: Knie und Fuß je Bein als (vor, z), dazu die Hebung der Hüfte"""
    return dict(links=[(-S_, 0, 26), (-S_, *lk), (-S_, *lf)], rechts=[(S_, 0, 26), (S_, *rk), (S_, *rf)], hebung=heb)
def spiegel(b): return dict(links=[(-x, v, z) for x, v, z in b["rechts"]], rechts=[(-x, v, z) for x, v, z in b["links"]], hebung=b["hebung"])
def reihe(*p, n=3):
    """geschlossene Folge durch alle Haltungen, je n Bilder"""
    return [zwischen(a, b, i / n) for a, b in zip(p, p[1:] + p[:1]) for i in range(n)]
def rundum(t0, schritt, n, **k): return [pose((t0 + schritt * i) % 360, **k) for i in range(n)]

# Laufen (Sprint): Kontakt, Flug, Kontakt, Flug; Arme gegengleich gebeugt
L1 = bein((0.35, 17), (0.62, 5), (-0.12, 14), (-0.62, 13), 0)
L2 = bein((0.05, 13), (-0.05, 1.5), (0.3, 16), (-0.1, 12), -1.5)
L3 = bein((-0.1, 13), (-0.55, 4), (0.62, 21), (0.42, 9), 3)
A1, A2 = [(18, -0.55, 44), (16, -0.2, 36)], [(18, 0.12, 42), (16, 0.7, 54)]
def lauf(theta, **k):
    p = [pose(theta, A1, A2, beine=L1, **k), pose(theta, A1, A2, beine=L2, **k), pose(theta, A2, A1, beine=L3, **k)]
    q = [dict(t, beine=spiegel(t["beine"]), arm_l=t["arm_r"], arm_r=t["arm_l"]) for t in p]
    return reihe(*p, *q, n=2)

def froh(theta, **k): return pose(theta, "hoch", "hoch", augen="froh", mund="lachen", **k)
GRIFF = {}
def griffe(name, z, posen, hand=1):
    """Ort einer Hand zum Fußpunkt mit gelehntem Körper (_haende kennt die Lehne nicht)"""
    k, aus = bk.KF * z, []
    for t in posen:
        x, y = BW._haende(t, k)[hand][:2]; a, y0 = math.radians(t["lehne"]) * math.sin(math.radians(t["theta"])), -26 * k
        aus.append([round(float(x * math.cos(a) - (y - y0) * math.sin(a)), 1), round(float(y0 + x * math.sin(a) + (y - y0) * math.cos(a)), 1)])
    GRIFF[name] = aus
GROSS = dict(augen="gross", brauen="hoch")

# 324 Sprint auf der Langstrecke
start = pose(90, [(18, 0.3, 36), (16, 0.55, 26)], [(18, -0.5, 40), (16, -0.75, 34)], beine=bein((0.45, 16), (0.35, 2), (-0.05, 13), (-0.6, 3), -6), lehne=26, mund="gepresst", brauen="tief")
rennt = lauf(90, lehne=12, mund="gepresst", brauen="tief")
steht45 = pose(45)
satz("p43-sprint", 1.55, ("stirnband",), start=[start], los=folge(start, rennt[0], 4), rennt=rennt, bremst=[pose(90, A1, A2, beine="kontakt_l", lehne=-10, augen="gross", mund="lachen")],
     jubelt=folge(steht45, froh(45), 5), sinkt=folge(froh(45), pose(45, mund="klein", **GROSS), 7), schaut=folge(pose(45, mund="klein", **GROSS), pose(90, mund="klein", blick_y=-.35, **GROSS), 4),
     kopf=folge(pose(90, mund="klein", blick_y=-.35, **GROSS), pose(90, "kopf", H, mund="welle", brauen="sorge", augen="gross", blick_y=-.35), 6))

# 352 Stuhltanz andersherum
for n, w in (("a", ("dutt",)), ("b", ("runde-brille",)), ("c", ("vollbart",))):
    da = pose(0); sitz = pose(0, "haende_bauch", "haende_bauch", beine="sitzen_hocker", augen="froh", mund="laecheln")
    satz("p43-stuhl-" + n, 2.05, w, **{f"g{t}": gang(t, 3) for t in range(0, 360, 45)}, setzt=folge(da, sitz, 5), steht=[da, pose(0, mund="klein", brauen="sorge")],
         zuckt=folge(da, pose(0, "zucken", "zucken", mund="schief", brauen="hoch"), 4), froh=folge(sitz, dict(sitz, arm_l="hoch", arm_r="hoch", mund="lachen"), 5), laedt=folge(sitz, dict(sitz, arm_r="praesentieren", mund="lachen"), 5))

# 390 Elfmeter ohne Tor
aus = bein((-0.05, 13), (-0.1, 2), (-0.35, 17), (-0.95, 19), 0)
schuss = bein((0.05, 13), (-0.05, 2), (0.42, 22), (0.95, 21), 1)
kick = [pose(90, A2, A1, beine=aus, lehne=10, mund="gepresst"), pose(90, A1, A2, beine=schuss, lehne=-10, mund="gepresst")]
satz("p43-elf", 2.5, ("pferdeschwanz",), steht=[pose(90, "hueften", "hueften", mund="klein", brauen="tief")], rennt=lauf(90, lehne=9, mund="gepresst", brauen="tief"), schiesst=folge(rennt[0] | dict(mund="gepresst"), kick[0], 2) + folge(kick[0], kick[1], 3),
     jubelt=folge(kick[1], froh(90, beine="stehen"), 5), springt=[froh(90, beine=bein((0.2, 14), (0, 3), (0.25, 14), (0.05, 4), 0))], stutzt=folge(froh(90), pose(90, mund="o", **GROSS), 6), kopf=folge(pose(90, mund="o", **GROSS), pose(90, "kopf", H, mund="welle", augen="gross", brauen="sorge"), 5))
breit = pose(270, "willkommen", "willkommen", beine="landen", mund="gepresst", brauen="tief", lehne=8)
satz("p43-hueter", 2.5, ("schiebermuetze",), wartet=[breit], schaut=folge(breit, pose(315, mund="o", **GROSS), 5), dreht=folge(pose(45, mund="o", **GROSS), pose(45, "zucken", "zucken", mund="schief", brauen="hoch"), 5))

# 391 Schiedsrichter am Ball
pfeife = [(18, 0.25, 44), (13, 0.5, 60)]
satz("p43-schiri", 2.5, ("locken-kurz",), steht=[pose(90)], pfeift=folge(pose(90), pose(90, pfeife, "melden", mund="o"), 4), geht=gang(90, 2), zurueck=gang(270, 2), stolz=[pose(90, "hueften", "hueften", mund="klein", brauen="tief")],
     legt=folge(pose(90), pose(90, [(18, 0.5, 34), (16, 0.75, 18)], [(18, 0.5, 34), (16, 0.75, 18)], beine=bein((0.4, 14), (0.15, 2), (0.35, 13), (0.0, 2), -9), lehne=34, blick_y=.4), 6),
     rennt=lauf(90, lehne=9, mund="gepresst", brauen="tief"), schiesst=folge(lauf(90)[0], kick[0], 2) + folge(kick[0], kick[1], 3), jubelt=folge(kick[1], pose(45, "haende_brust", "hoch", mund="o", augen="froh"), 6),
     dreht=folge(pose(45, "haende_brust", "hoch", mund="o", augen="froh"), froh(45), 5))
for n, w in (("a", ("afro",)), ("b", ("zwei-knoten",))):
    da = pose(90, mund="laecheln"); baff = pose(90, mund="staunen", **GROSS)
    satz("p43-spieler-" + n, 2.5, w, rennt=lauf(90, lehne=9), steht=[pose(90, beine="landen", lehne=4, mund="klein"), da], staunt=folge(da, baff, 4), zuckt=folge(baff, pose(45, "zucken", "zucken", mund="schief", brauen="sorge"), 5), kopf=folge(baff, pose(90, "kopf", H, mund="welle", augen="gross", brauen="sorge"), 5))

# 392 Zwei Trainer
for n, w, t in (("l", ("halbglatze",), 45), ("r", ("lang-gewellt",), 315)):
    weit, eng = ("zeigen_seite", "hueften") if t == 315 else ("hueften", "zeigen_seite"), None
    r_ = pose(t, "faust", "faust", mund="klein", brauen="tief"); z_ = pose(t, *( (("zeigen_seite"), "hueften") if t == 45 else ("hueften", "zeigen_seite") ), mund="lachen", brauen="aerger")
    innen = pose(t, *(("hueften", "zeigen_vorn") if t == 45 else ("zeigen_vorn", "hueften")), mund="lachen", brauen="aerger")
    satz("p43-trainer-" + n, 2.55, w, ruhig=[pose(t, "hueften", "hueften", mund="klein", brauen="tief")], ruft=folge(pose(t, "hueften", "hueften", mund="klein", brauen="tief"), innen, 4))
satz("p43-dreht", 2.3, ("dutt",), steht=[pose(0)], geht90=lauf(90, lehne=6), geht270=lauf(270, lehne=6), rund=[pose(45 * i, [(26, 0, 44), (40, 0.05, 50)], [(26, 0, 44), (40, 0.05, 50)], mund="o", augen="gross", beine="stehen") for i in range(8)],
     wankt=reihe(pose(0, "abwehr", "zeigen_seite", lehne=0, neigung=-9, augen="kneifen", mund="welle"), pose(0, "zeigen_seite", "abwehr", neigung=9, augen="kneifen", mund="welle"), n=6),
     ratlos=folge(pose(0, "abwehr", "abwehr", augen="kneifen", mund="welle"), pose(0, "zucken", "zucken", mund="schief", brauen="sorge"), 6))

# 425 Wippe
greift = [(18, 0.35, 38), (12, 0.55, 28)]
sitzt = pose(270, greift, greift, beine="sitzen_hocker", mund="klein", brauen="sorge")
satz("p43-wippe-a", 1.8, ("dutt",), haengt=reihe(sitzt, dict(sitzt, beine=bein((0.68, 21.5), (0.82, 4), (0.55, 21.5), (0.3, 4), BW.A.KO.SITZ_HEBUNG)), dict(sitzt, beine=bein((0.68, 21.5), (0.45, 3), (0.55, 21.5), (0.72, 5), BW.A.KO.SITZ_HEBUNG)), n=5),
     staunt=[dict(sitzt, augen="gross", brauen="hoch", mund="o")], jubelt=folge(sitzt, dict(sitzt, arm_l="hoch", arm_r="hoch", augen="froh", mund="lachen", brauen="keine"), 5))
for n, w in (("b", ("runde-brille",)), ("c", ("afro",))):
    hock = pose(270, "schwingen_zurueck", "schwingen_zurueck", beine="landen", lehne=12, mund="gepresst")
    flug = pose(270, "hoch", "hoch", beine=bein((0.4, 18), (0.2, 8), (0.3, 17), (0.0, 8), 0), mund="o", augen="gross")
    ho, mi, un, ab_ = [(18, 0.3, 72), (14, 0.5, 96)], [(20, 0.4, 44), (14, 0.6, 62)], [(22, 0.0, 38), (17, 0.35, 24)], [(18, 0.4, 30), (15, 0.7, 8)]
    zug = [pose(270, ho, ho, beine=bein((0.05, 13), (-0.1, 1), (-0.05, 13), (-0.25, 2), 0), mund="gepresst", blick_y=-.4), pose(270, mi, mi, beine=bein((0.4, 17), (0.1, 6), (0.0, 13), (-0.3, 3), 0), mund="gepresst", brauen="tief"),
           pose(270, un, un, beine=bein((0.45, 20), (0.3, 8), (0.05, 14), (-0.3, 4), 0), mund="gepresst", brauen="tief"), pose(270, ab_, ab_, beine=bein((0.5, 16), (0.2, 2), (0.45, 15), (0.05, 2), -11), lehne=20, mund="gepresst")]
    steigt = [zug[0]] + [zwischen(a, b, i / 5) for a, b in zip(zug, zug[1:]) for i in range(1, 6)]
    griffe("wippe", 1.8, steigt)
    satz("p43-wippe-" + n, 1.8, w, steigt=steigt, steht=folge(zug[3], pose(270, "zeigen_seite", "zeigen_seite", augen="gross", mund="klein"), 5), geht=gang(270, 2), hockt=folge(pose(270), hock, 3), fliegt=[flug], landet=folge(dict(hock, lehne=8), pose(270, "zeigen_seite", "zeigen_seite", augen="gross", mund="klein"), 4),
         schwankt=[pose(270, "abwehr", "abwehr", beine="landen", augen="gross", mund="o", lehne=10)], jubelt=folge(pose(270), froh(270), 5))

# 426 Schaukel
halt = [(18, 0.35, 46), (12, 0.8, 57)]
def sch(beine, lehne, **k): return pose(90, halt, halt, beine=beine, lehne=lehne, **k)
VORN = bein((0.68, 22), (1.05, 16), (0.62, 22), (1.0, 14), BW.A.KO.SITZ_HEBUNG); HINT = bein((0.62, 21), (0.3, 3), (0.55, 21), (0.2, 4), BW.A.KO.SITZ_HEBUNG)
ruht = sch(HINT, 0, mund="klein")
satz("p43-schaukel", 2.3, ("zwei-flechtzoepfe",), schwung=[zwischen(sch(HINT, 2, augen="froh", mund="lachen"), sch(VORN, -5, augen="froh", mund="lachen"), i / 8) for i in range(9)],
     lahm=[zwischen(ruht, sch(bein((0.66, 21), (0.6, 5), (0.6, 21), (0.5, 5), BW.A.KO.SITZ_HEBUNG), -3, mund="klein"), i / 4) for i in range(5)], ruck=folge(ruht, sch(VORN, 4, augen="kneifen", mund="gepresst", neigung=12), 3))
auf = pose(90, [(18, 0.1, 44), (16, 0.45, 54)], [(18, 0.1, 44), (16, 0.45, 54)], beine="stehen", mund="klein", brauen="tief")
stoss = pose(90, [(18, 0.55, 46), (15, 1.05, 50)], [(18, 0.55, 46), (15, 1.05, 50)], beine=bein((0.4, 15), (0.42, 2), (-0.15, 13), (-0.5, 2), -3), lehne=7, mund="gepresst", brauen="tief")
tipp = pose(90, H, [(18, 0.45, 46), (15, 0.9, 50)], mund="laecheln")
schub = dict(tipp, arm_r=[(18, 0.55, 46), (15, 1.05, 50)], lehne=5, beine=bein((0.35, 14), (0.35, 2), (-0.1, 13), (-0.35, 2), -2))
STUPS = folge(pose(90, mund="klein", brauen="hoch"), tipp, 5) + folge(tipp, schub, 6)
griffe("stoss", 2.3, folge(auf, stoss, 3)); griffe("stups", 2.3, STUPS)
satz("p43-anschub", 2.3, ("schirmmuetze",), wartet=[auf], stoesst=folge(auf, stoss, 3), zurueck=folge(stoss, auf, 6), prallt=folge(stoss, pose(90, "abwehr", "abwehr", beine="kontakt_l", lehne=-14, augen="gross", brauen="hoch", mund="o"), 3), geht=gang(270, 2), vor=gang(90, 2),
     kratzt=folge(auf, pose(90, "kopf", H, mund="schief", brauen="skeptisch"), 5), guckt=folge(pose(90, "kopf", H, mund="schief", brauen="skeptisch"), pose(90, mund="klein", brauen="hoch"), 5), tippt=STUPS, laesst=folge(schub, pose(90, mund="laecheln"), 5), froh=folge(pose(90, mund="laecheln"), pose(90, "hueften", "hueften", augen="froh", mund="lachen"), 6))

# 427 Schach gegen sich selbst
def schach(t):
    """denkt; nimmt: Hand an die Figur; setzt: vorgelehnt mit einem Schritt"""
    v = 1 if t == 90 else -1
    def arm(a, **k): return pose(t, *((H, a) if v > 0 else (a, H)), mund="klein", **k)
    denk = arm("kinn", brauen="tief", blick_y=.4) if v < 0 else pose(t, "kinn", H, mund="klein", brauen="tief", blick_y=.4)
    n_ = arm([(18, 0.5, 60), (14, 1.0, 70)], lehne=5, blick_y=.4)
    s_ = arm([(18, 0.55, 62), (14, 1.05, 74)], lehne=13, blick_y=.4, beine=bein((0.4, 15), (0.45, 2), (-0.1, 13), (-0.4, 2), -3))
    return denk, folge(denk, n_, 6), folge(n_, s_, 6)
(dl, nl, sl), (dr, nr, sr) = schach(90), schach(270)
for n, p, h in (("nimmtL", nl, 1), ("setztL", sl, 1), ("nimmtR", nr, 0), ("setztR", sr, 0)): griffe(n, 2.6, p, h)
satz("p43-schach", 2.6, ("runde-brille",), denktL=[dl], nimmtL=nl, setztL=sl, weichtL=folge(sl[-1], dl, 6), denktR=[dr], nimmtR=nr, setztR=sr, weichtR=folge(sr[-1], dr, 6), rechts=lauf(90, lehne=8, mund="klein"), links=lauf(270, lehne=8, mund="klein"),
     baff=folge(sl[-1], pose(90, "abwehr", "abwehr", mund="o", **GROSS), 4), jubelt=folge(pose(90, "abwehr", "abwehr", mund="o", **GROSS), froh(45), 5), sinkt=folge(froh(90), pose(90, mund="klein", **GROSS), 6), zuckt=folge(pose(90, mund="klein", **GROSS), pose(45, "zucken", "zucken", mund="schief", brauen="hoch"), 6))

# 428 Papierdrachen
hebt = pose(90, [(18, 0.4, 60), (14, 0.55, 84)], [(18, 0.4, 60), (14, 0.55, 84)], mund="laecheln", blick_y=-.5)
satz("p43-drachen-a", 2.0, ("bommelmuetze",), haelt=[hebt], laesst=folge(hebt, pose(90, "willkommen", "willkommen", mund="klein", blick_y=-.5, augen="gross"), 4), schaut=folge(pose(90, mund="klein", blick_y=-.5, augen="gross"), pose(90, mund="welle", brauen="sorge", blick_y=.4), 6),
     hoch=folge(pose(90, mund="welle", brauen="sorge", blick_y=.4), pose(90, mund="staunen", blick_y=-.7, **GROSS), 5), jubelt=folge(pose(90, mund="staunen", blick_y=-.7, **GROSS), dict(froh(90), blick_y=-.5), 6))
fasst = pose(270, [(18, 0.35, 44), (15, 0.6, 48)], [(18, 0.3, 48), (15, 0.7, 56)], mund="klein", brauen="tief", lehne=2)
satz("p43-drachen-b", 2.0, ("locken-kurz",), geht=gang(270, 2), buecktsich=folge(pose(270), pose(270, [(18, 0.5, 30), (16, 0.7, 8)], [(18, 0.5, 30), (16, 0.7, 8)], beine=bein((0.4, 14), (0.15, 2), (0.35, 13), (0.0, 2), -10), lehne=28, blick_y=.4), 6),
     hebtauf=folge(pose(270, [(18, 0.5, 30), (16, 0.7, 8)], [(18, 0.5, 30), (16, 0.7, 8)], beine=bein((0.4, 14), (0.15, 2), (0.35, 13), (0.0, 2), -10), lehne=28, blick_y=.4), fasst, 6),
     zieht=folge(fasst, dict(fasst, lehne=-10, beine=bein((0.35, 14), (0.5, 2), (0.0, 13), (-0.3, 2), -3), blick_y=-.5, mund="gepresst"), 5), haelt=folge(dict(fasst, lehne=-10, beine=bein((0.35, 14), (0.5, 2), (0.0, 13), (-0.3, 2), -3), blick_y=-.5, mund="gepresst"), dict(fasst, lehne=-5, blick_y=-.6, augen="froh", mund="lachen", brauen="keine"), 6))

# 429 Trockenschwimmen: die Figur liegt bäuchlings, das Bild wird im Effekt um 90 Grad gedreht
vorn, seit, brust = [(18, 0.4, 66), (12, 0.72, 84)], [(26, 0.25, 58), (38, 0.5, 56)], [(18, 0.4, 48), (10, 0.42, 62)]
ST = bein((0.0, 13), (0.0, 1), (0.0, 13), (0.0, 1), 0); AN = bein((0.3, 14), (-0.25, 11), (0.3, 14), (-0.22, 12), 0)
def zugb(a, b, **k): return pose(90, a, a, beine=b, neigung=-34, **k)
for n, w in (("a", ("runde-brille",)), ("b", ("dutt",)), ("c", ("schnauzer",))):
    satz("p43-schwimmt-" + n, 1.75, w, zug=reihe(zugb(vorn, ST, mund="gepresst"), zugb([(18, 0.7, 56), (18, 0.95, 58)], ST, mund="gepresst"), zugb(brust, AN, mund="o"), n=6), schaut=folge(zugb(vorn, ST), pose(90, [(18, 0.9, 52), (16, 1.0, 46)], [(18, 0.9, 52), (16, 1.0, 46)], beine=ST, neigung=-58, mund="staunen", **GROSS), 5))
for n in ("buecktsich", "hebtauf", "zieht", "haelt"): griffe("drachen-" + n, 2.0, POSEN["p43-drachen-b"][n])
HAENDE["p43-griff"] = GRIFF
ablegen(HIER, z, m)
