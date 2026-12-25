"""Figurenbilder und Einzeldinge für Paket 48 (Miteinander).  Aufruf: python3 project/effekte/pakete/p48/quelle.py [bogen.svg]

Neben den Bildern stehen in MASS["p48-<name>"][<haltung>][i] die Orte beider Hände und beider Füße:
[lx, ly, rx, ry, fußLx, fußLy, fußRx, fußRy], im Maß des Bildes, Fußpunkt der Figur bei (0, 0).
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + "/../../kern")
from bauhilfe import *

class Paar(Bau):
    def figur(self, name, z, wer=(), dick=1.5, **posen):
        super().figur(name, z, wer, dick, **posen); k = bk.KF * z; aus = {}
        for n, v in posen.items():
            aus[n] = []
            for t in v:
                d = BW.beine_dict(t["beine"], t["theta"]); a = math.radians(t["lehne"]) * (-1 if math.sin(math.radians(t["theta"])) < -.01 else 1); y0 = -26 * k
                dreh = lambda p: (p[0] * math.cos(a) - (p[1] - y0) * math.sin(a), y0 + p[0] * math.sin(a) + (p[1] - y0) * math.cos(a))
                fuss = [BW.A.bein_punkte(k, t["theta"], d, s)[0][-1] for s in (-1, 1)]
                aus[n].append([round(float(c)) for p in [dreh(h) for h in BW._haende(t, k)] + fuss for c in p])
        self.m[f"{self.nr}-{name}"] = aus

b = Paar("p48")
VOR, HOCH, UNTEN = ("zeigen_vorn",) * 2, ("hoch",) * 2, ("haengend",) * 2
def beine(l, r, hebung=0): return {"links": [(-8.5, 0, 26), *l], "rechts": [(8.5, 0, 26), *r], "hebung": hebung}
def dreht(von, nach, **k):
    """in Achteln über die kürzere Seite, ohne das erste Bild"""
    d = (nach - von + 180) % 360 - 180; s = 45 if d > 0 else -45
    return [pose((von + s * i) % 360, **k) for i in range(1, abs(d) // 45 + 1)]
JUBEL = dict(augen="froh", mund="lachen"); SCHRECK = dict(augen="gross", brauen="hoch", mund="staunen"); MUEHE = dict(augen="kneifen", brauen="sorge", mund="gepresst")

# 322 Ballon an einem Faden
b.figur("ballon-a", 2.1, ("strohhut",), 1.5, haelt=[pose(0, ("steif", "hoch"), mund="laecheln")], schaut=[pose(45, ("steif", "hoch"), mund="laecheln")], los=folge(pose(45, ("steif", "hoch")), pose(45, ("steif", "haengend")), 4),
        geht=gang(90, 2, arm_l="steif"), winkt=gang(90, 2, arm_l="steif", arm_r="winken", augen="froh"))
STRAMPEL = [beine([(-9, .3 * math.sin(i * PI / 4), 14), (-9, .2 * math.sin(i * PI / 4) - .22, 3)], [(9, -.3 * math.sin(i * PI / 4), 14), (9, -.2 * math.sin(i * PI / 4) - .22, 3)]) for PI in (math.pi,) for i in range(8)]
for n, t, wer in (("b", 90, ("zwei-knoten",)), ("c", 270, ("vollbart",))):
    EINE = ("willkommen", "hoch") if n == "b" else ("hoch", "willkommen")     # eine Hand am Seil oder am Fuß
    da = pose(t); st = pose(t, blick_y=-1, neigung=-8 if t == 90 else 8, **SCHRECK); auf = pose(t, HOCH, **SCHRECK)
    b.figur("ballon-" + n, 2.1, wer, 1.5, da=[da], staunt=folge(da, st, 4), duckt=folge(st, dict(st, stauchung=.12, lehne=6), 3), rennt=gang(t, 2, lehne=8, augen="gross", brauen="hoch", mund="o"), springt=[pose(0, EINE, beine=STRAMPEL[2], **SCHRECK)],
            haengt=[pose(0, EINE, beine=x, augen="gross", brauen="sorge", mund="welle") for x in STRAMPEL], packt=folge(pose(0, **SCHRECK), pose(0, EINE, **MUEHE), 4), zieht=folge(pose(0, EINE, **MUEHE), pose(0, EINE, stauchung=.1, **MUEHE), 4), froh=folge(pose(0, EINE, **MUEHE), pose(0, EINE, **JUBEL), 4))

# 355 Das letzte Puzzleteil
b.zeichen("?!§")
for n, t, wer in (("a", 0, ("dutt",)), ("b", 0, ("schnauzer",))):
    hin = pose(180, ("haengend", "zeigen_oben" if n == "a" else "kopf")); rat = pose(0, aus="schulterzucken", brauen="sorge", mund="schief")
    b.figur("puzzle-" + n, 2.1, wer, 1.5, hin=[hin], dreht=[pose(135 if n == "a" else 225), pose(90 if n == "a" else 270), pose(45 if n == "a" else 315), pose(0)], ratlos=folge(pose(0), rat, 5), sucht=folge(pose(90 if n == "a" else 270), pose(90 if n == "a" else 270, lehne=26, mund="klein", brauen="sorge", blick_y=1), 5),
            merkt=folge(pose(90), pose(90, **SCHRECK), 4), weicht=gang(270, 2, mund="klein", augen="gross"), froh=folge(pose(0), pose(0, HOCH, **JUBEL), 5), schaut=[pose(135), pose(180)])
nimmt = pose(0, ("haengend", "haende_bauch"), blick_y=1)
b.figur("puzzle-c", 2.1, ("runde-brille",), 1.5, da=[pose(270)], meldet=folge(pose(270), pose(270, ("haengend", "melden"), mund="sprechen"), 5), wartet=[pose(270, ("haengend", "melden"), mund="ruhig", brauen="sorge")], nimmt=folge(pose(0, ("haengend", "melden")), nimmt, 5), zeigt=folge(nimmt, pose(0, ("haengend", "zeigen_oben"), mund="froh"), 5),
        geht=gang(270, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn"), setzt=folge(pose(270, VOR), pose(225, ("zeigen_oben", "zeigen_oben")), 5), froh=folge(pose(0), pose(0, ("hueften", "hueften"), augen="froh", mund="lachen"), 5))

# 356 Eimerkette mit Lücke
def kette(n, wer, mim, **mehr):
    k = dict(arme=VOR, **mim); weg_ = [pose(270, **k), pose(315, ("gestik_tief",) * 2, **mim), pose(0, ("gestik_tief",) * 2, **mim), pose(45, ("gestik_tief",) * 2, **mim), pose(90, **k)]
    b.figur("eimer-" + n, 2.35, wer, 1.6, reicht=weg_, **mehr)
RUH = dict(mund="ruhig"); schau = pose(90, VOR, **SCHRECK)
kette("a", ("bauhelm",), RUH, froh=folge(pose(45), pose(45, HOCH, **JUBEL), 5), taucht=folge(pose(270, VOR, **RUH), pose(270, VOR, lehne=22, **RUH), 5))
kette("b", ("pferdeschwanz",), RUH, erschrickt=folge(pose(90, VOR, **RUH), dict(schau, blick_y=1), 4), ratlos=folge(pose(45), pose(45, aus="schulterzucken", brauen="sorge"), 5), winkt=folge(pose(90), pose(90, ("haengend", "winken"), mund="lachen", augen="froh"), 5))
kette("c", ("halbglatze",), RUH, leer=folge(pose(270, VOR, **RUH), pose(270, ("haengend", "gestik_tief"), brauen="sorge", mund="schief", blick_y=1), 5), geht=gang(270, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn", mund="laecheln"), giesst=folge(pose(90, VOR), pose(90, VOR, lehne=16, **JUBEL), 6), traegt=gang(90, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn"), froh=folge(pose(45), pose(45, HOCH, **JUBEL), 5))

# 363 Menschenturm: von hinten, die Mauer vor sich
STAND = beine([(-19, 0, 2)], [(19, 0, 2)]); HALT = [(27, 0, 62), (21, 0, 82)]
for n, wer in (("a", ("dutt",)), ("b", ("bommelmuetze",)), ("c", ("afro",))):
    rueck = pose(180); b.figur("turm-" + n, 1.9, wer, 1.4, rueck=[rueck], reckt=folge(rueck, pose(180, HOCH, beine=beine([(-8.5, 0, 6)], [(8.5, 0, 6)])), 4), links=[pose(225), pose(270, mund="klein", brauen="hoch"), pose(315)], rechts=[pose(135), pose(90, mund="klein", brauen="hoch"), pose(45)],
        nickt=[pose(270 if n == "c" else 90, augen="froh")], hockt=folge(rueck, pose(180, HOCH, stauchung=.14), 4), springt=[pose(180, HOCH, beine=beine([(-14, .1, 14), (-13, -.1, 6)], [(14, .1, 14), (13, -.1, 6)]))],
        landet=folge(pose(180, ("willkommen",) * 2, beine=STAND, stauchung=.12), pose(180, beine=STAND), 5), traegt=folge(rueck, dict(pose(180), arm_l=HALT, arm_r=HALT), 5), oben=folge(pose(180, beine=STAND), dict(pose(180, beine=STAND), arm_l=HALT, arm_r=HALT), 5), last=folge(dict(pose(180), arm_l=HALT, arm_r=HALT), dict(pose(180, stauchung=.1), arm_l=HALT, arm_r=HALT), 5),
        sieht=folge(pose(180, beine=STAND), pose(180, ("haengend", "kopf"), beine=STAND), 5), ruft=[pose(135, beine=STAND, **JUBEL), pose(90, beine=STAND, **JUBEL), pose(45, beine=STAND, **JUBEL)] + folge(pose(0, beine=STAND, **JUBEL), pose(0, ("haengend", "zeigen_oben"), beine=STAND, **JUBEL), 5))

# 385 Schritt zur Seite: im Schrägbild
liest = pose(45, ("haengend", "uhr"), blick_y=1, mund="klein")
b.figur("seite", 2.0, ("kopfhoerer",), 1.5, liest=[liest], merkt=folge(liest, pose(45, ("haengend", "gestik_tief"), augen="gross", brauen="hoch", mund="o"), 3), dreht=[pose(0, augen="gross", brauen="hoch", mund="o"), pose(315, augen="gross", mund="klein")], geht=gang(315, 2), schaut=[pose(0), pose(45), pose(90), pose(135)], staunt=folge(pose(90), pose(90, ("haengend", "hinterkopf"), **SCHRECK), 4))

# 406 In fremden Schuhen
BODEN = beine([(-8.5, .5, 27), (-8.5, .82, 2)], [(8.5, .42, 28), (8.5, .74, 2)], -17)      # sitzt auf dem Boden, Knie hoch
schwer = lambda i, v: beine([(-8.5, v[0], v[1])], [(8.5, v[2], v[3])])
# Die Stiefel zeichnet effekte.js. Beide Beine reichen vom Rumpf durch den Schaft bis zum Knöchel, deshalb rechnet
# diese Fassung dieselbe Bahn wie `schritt` in p48Schuhe.zeige (Änderungen gehören in beide).
def stiefel_bahn(f):
    ant = lambda ab, n: min(max((f - ab) / n, 0), 1)
    haus = lambda u: bezier(.2, 0, 0, 1, u)
    def schritt(p, ab, bis, X):
        u = ant(ab, bis - ab)
        if u <= 0: return p
        uu = math.sin(u / .75 * math.pi / 2) * .62 if u < .75 else .62 + .38 * haus((u - .75) / .25)
        hub = 40 * math.sin(u / .72 * math.pi / 2) if u < .72 else 40 * (1 - ((u - .72) / .28) ** 2)
        return (p[0] + (X - p[0]) * uu, p[1] - hub)
    return schritt((600, 827), 64, 88, 760), schritt((560, 837), 96, 122, 920)
def bezier(x1, y1, x2, y2, u):
    a, c = 0, 1
    for _ in range(30):
        t = (a + c) / 2; x = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3
        a, c = (t, c) if x < u else (a, t)
    return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3
def im_stiefel(f, theta, arme, kippt=0, **m):
    """Haltung bei Bild f: Knöchel und Schaftmitte liegen auf den Stiefeln; kippt: der hintere Schaft neigt sich so weit nach vorn"""
    k = bk.KF * 2.4; fern, nah = stiefel_bahn(f); ax, ay = (fern[0] + nah[0]) / 2 - 16, 725; lage = []
    for s, x, (sx, sy) in (("links", -8.5, fern), ("rechts", 8.5, nah)):
        o, v, z = ([c for c in BW.A.KO.punkt(theta, *p)[0]] for p in ((x, 0, 0), (x, 1, 0), (x, 0, 1))); v = [v[i] - o[i] for i in (0, 1)]; z = [z[i] - o[i] for i in (0, 1)]; det = v[0] * z[1] - v[1] * z[0]; pts = [(x, 0, 26)]
        vor = kippt if s == "links" else 0
        for px, py in ((sx - 8 + vor, sy - 92), (sx - 8 + vor, sy - 6)):
            a, b_ = (px - ax) / k - o[0], (py - ay) / k - o[1]; pts.append((x, (a * z[1] - b_ * z[0]) / det, (v[0] * b_ - v[1] * a) / det))
        lage.append(pts)
    return pose(theta, arme, beine={"links": lage[0], "rechts": lage[1], "hebung": 0}, **m)
def geht_schwer(f):
    """Lehnt sich bei jedem Schritt zurück, um den Stiefel zu heben, und kippt beim Aufsetzen nach vorn"""
    ab, n = (64, 24) if f < 96 else (96, 26); u = min((f - ab) / n, 1); stuetz = ((0, 4), (.25, -8), (.65, -8), (.85, 4), (1, 9))
    for (a, l), (c, r) in zip(stuetz, stuetz[1:]):
        if u <= c: return im_stiefel(f, 90, ("schwingen_vor", "schwingen_zurueck"), lehne=l + (r - l) * (u - a) / (c - a), **MUEHE)
b.figur("schuhe-a", 2.4, ("eckige-brille",), 1.65, da=[pose(90)], sieht=folge(pose(90), pose(90, blick_y=1, mund="schmunzeln", brauen="hoch", lehne=5), 4), stolz=[im_stiefel(50, 90, UNTEN, mund="froh")] + folge(im_stiefel(50, 45, UNTEN, mund="froh"), im_stiefel(50, 45, ("hueften",) * 2, mund="froh"), 4),
        steigt=[pose(90, ("willkommen",) * 2, beine=schwer(0, x), mund="klein") for x in ((0, 2, 0, 2), (0, 2, .1, 12), (0, 2, .2, 14), (0, 2, .2, 4), (.1, 12, .1, 2))],
        hebt=[geht_schwer(f) for f in range(64, 129, 2)],
        zieht=[im_stiefel(130, 90, ("ruecken", "zeigen_vorn"), kippt=(l - 10) * .8, lehne=l, **MUEHE) for l in (10, 16, 22, 27, 30)], rudert=[im_stiefel(130, 90, a, kippt=l * .55, lehne=l, **SCHRECK) for a, l in ((("hoch", "zeigen_vorn"), 26), (("zeigen_vorn", "hoch"), 32), (("hoch", "zeigen_vorn"), 38), (HOCH, 46))],
        sitzt=[pose(90, ("haengend", "knie"), beine=BODEN, augen=x, brauen="sorge", mund="schief", blick_y=1) for x in ("punkt", "zu")], schaut=folge(pose(90, ("haengend", "knie"), beine=BODEN, brauen="sorge", mund="schief"), pose(90, ("haengend", "zeigen_vorn"), beine=BODEN, brauen="hoch", mund="laecheln", blick_y=-1), 5))
b.figur("schuhe-c", 2.4, ("eckige-brille",), 1.65, flach=[pose(90, HOCH, **SCHRECK), pose(90, HOCH, augen="zu", mund="welle")], hoch=folge(pose(90, VOR, augen="zu", lehne=40), pose(90, VOR, augen="zu", lehne=20, beine=BODEN), 3))
b.figur("schuhe-b", 2.4, ("ein-zopf-vorn",), 1.65, da=[pose(270)], zeigt=folge(pose(270), pose(270, ("zeigen_unten", "haengend"), mund="sprechen"), 5), skeptisch=[pose(270, ("verschraenkt", "verschraenkt_u"), brauen="skeptisch", mund="schief")], sorgt=folge(pose(270), pose(270, ("abwehr", "abwehr"), **SCHRECK), 4), geht=gang(270, 2, mund="klein", brauen="sorge"), reicht=folge(pose(270), pose(270, ("haengend", "zeigen_vorn"), lehne=14, mund="laecheln"), 5))

# 411 Kaugummi am Schuh
b.figur("gummi", 2.5, ("schirmmuetze",), 1.65, geht=gang(90, 2, mund="laecheln"), schwer=gang(90, 2, lehne=12, brauen="sorge", mund="gepresst"), dreht=folge(pose(90, brauen="skeptisch"), pose(90, lehne=0, brauen="hoch", augen="gross", mund="klein"), 2), schaut=[pose(45, brauen="hoch", augen="gross", mund="klein"), pose(0, brauen="hoch", mund="klein"), pose(315, brauen="hoch", augen="gross", mund="o")],
        sieht=folge(pose(270, brauen="hoch", mund="klein"), pose(270, **SCHRECK), 4), getroffen=[pose(270, HOCH, beine=beine([(-9, .2, 14)], [(9, -.1, 8)]), lehne=l, augen="zu", mund="staunen") for l in (6, 16, 10)], steht=[pose(0, ("haengend", "haengend"), augen=x, brauen="gerade", mund="gerade") for x in ("halb", "zu")])

# 434 Zwei Enden einer Bank
SITZ = dict(beine="sitzen_hocker", merkmal=None)
for n, wer, aussen, innen in (("a", ("locs",), 315, 45), ("b", ("fedora",), 45, 315)):
    s0 = lambda t, a=("knie", "knie"), **k: pose(t, a, beine="sitzen_hocker", **k); schiebt = ("steif", "steif")
    b.figur("bank-" + n, 2.5, wer, 1.65, sitzt=[s0(0, mund="ruhig")], fern=[s0(aussen, mund="ruhig")], blickt=[s0(0, blick=.9 if n == "a" else -.9, mund="ruhig")], schielt=[s0(0, blick=.9 if n == "a" else -.9, brauen="hoch", mund="schmunzeln")], rueckt=folge(s0(0, schiebt, mund="gepresst"), s0(0, schiebt, mund="gepresst", augen="zu", stauchung=-.05), 3),
        nah=[s0(innen, mund="laecheln")], gibt=folge(s0(innen, mund="laecheln"), s0(innen, ("knie", "zeigen_vorn") if n == "a" else ("zeigen_vorn", "knie"), mund="froh"), 6), froh=folge(s0(innen, mund="laecheln"), s0(innen, ("knie", "erklaeren") if n == "a" else ("erklaeren", "knie"), **JUBEL), 5),
        geht=gang(270, 2, mund="ruhig"), steht=[pose(270), pose(315), pose(0)], setzt=folge(pose(0), s0(0, mund="ruhig"), 7))

# 454 Rucksack voller Steine
b.figur("rucksack", 2.15, ("beanie",), 1.55, **{f"g{i}": gang(90, 2, lehne=l, **m) for i, (l, m) in enumerate(((0, dict(mund="laecheln")), (7, dict(mund="ruhig")), (15, dict(brauen="sorge", mund="gepresst")), (23, dict(MUEHE))))}, **{f"s{i}": [pose(90, lehne=l, **m)] for i, (l, m) in enumerate(((0, dict(mund="laecheln")), (7, dict(mund="ruhig")), (15, dict(brauen="sorge", mund="gepresst")), (23, dict(MUEHE))))},
        ruckt=[pose(90, lehne=l, stauchung=s, augen="zu", mund="gepresst") for l, s in ((6, .1), (4, .05))], hoch=folge(pose(90, lehne=23, **MUEHE), pose(90, ("haengend", "hoch"), blick_y=-1, brauen="sorge", mund="schief"), 5), denkt=folge(pose(90), pose(90, ("haengend", "kinn"), mund="schief", brauen="hoch"), 5), idee=folge(pose(90, ("haengend", "kinn")), pose(90, ("haengend", "melden"), mund="lachen", augen="gross", brauen="hoch"), 4),
        buecken=folge(pose(270, VOR), pose(270, VOR, lehne=28, mund="klein"), 4), traegt=[pose(270, VOR, mund="klein"), pose(315, ("gestik_tief",) * 2), pose(0, ("gestik_tief",) * 2), pose(45, ("gestik_tief",) * 2), pose(90, VOR, mund="klein")], legt=folge(pose(90, VOR), pose(90, VOR, lehne=26, mund="klein"), 4),
        steigt=gang(90, 2, mund="froh", augen="froh"), oben=folge(pose(45), pose(45, HOCH, **JUBEL), 5))

# 456 Zwei Regentropfen: wer am Fenster sitzt
KINN = ("haengend", "kinn")
b.figur("regen", 4.6, ("haarreif-mit-schleife",), 2.0, schaut=[pose(90, KINN, blick_y=y, mund="ruhig") for y in (-1, -.5, 0, .5, 1)], gespannt=[pose(90, KINN, blick_y=y, augen="gross", brauen="hoch", mund="klein") for y in (-1, -.5, 0, .5, 1)], froh=folge(pose(90, KINN, blick_y=1, mund="ruhig"), pose(90, KINN, augen="froh", mund="froh"), 5), zu=[pose(90, KINN, augen="zu", mund="ruhig")])
b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)
