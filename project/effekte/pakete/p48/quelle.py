"""Figurenbilder und Einzeldinge für Paket 48 (Miteinander).  Aufruf: python3 project/effekte/pakete/p48/quelle.py [bogen.svg]

Neben den Bildern stehen in MASS["p48-<name>"][<haltung>][i] die Orte beider Hände und beider Füße:
[lx, ly, rx, ry, fußLx, fußLy, fußRx, fußRy], im Maß des Bildes, Fußpunkt der Figur bei (0, 0).
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + "/../../kern")
from bauhilfe import *
from koepfe import koepfe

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

b.zeichen("?!§")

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

# 456 Zwei Regentropfen: wer am Fenster sitzt
KINN = ("haengend", "kinn")
b.figur("regen", 4.6, ("haarreif-mit-schleife",), 2.0, schaut=[pose(90, KINN, blick_y=y, mund="ruhig") for y in (-1, -.5, 0, .5, 1)], gespannt=[pose(90, KINN, blick_y=y, augen="gross", brauen="hoch", mund="klein") for y in (-1, -.5, 0, .5, 1)], froh=folge(pose(90, KINN, blick_y=1, mund="ruhig"), pose(90, KINN, augen="froh", mund="froh"), 5), zu=[pose(90, KINN, augen="zu", mund="ruhig")])
b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)

# Köpfe der Figuren aus MENSCH (322, 355, 356, 406, 411, 434, 454)
koepfe(os.path.dirname(os.path.abspath(__file__)), {"scheitel": ("seitenscheitel",), "bob": ("bob-mit-pony",), "stroh": ("strohhut",), "knoten": ("zwei-knoten",), "bart": ("vollbart",), "dutt": ("dutt",), "schnauz": ("schnauzer",), "brille": ("runde-brille",), "helm": ("bauhelm",), "schwanz": ("pferdeschwanz",), "glatze": ("halbglatze",), "eckig": ("eckige-brille",), "zopf": ("ein-zopf-vorn",), "kappe": ("schirmmuetze",), "locs": ("locs",), "fedora": ("fedora",), "beanie": ("beanie",)})
koepfe(os.path.dirname(os.path.abspath(__file__)), {"stroh": ("strohhut",), "knoten": ("zwei-knoten",), "bart": ("vollbart",), "dutt": ("dutt",), "schnauz": ("schnauzer",), "brille": ("runde-brille",), "helm": ("bauhelm",), "schwanz": ("pferdeschwanz",), "glatze": ("halbglatze",), "eckig": ("eckige-brille",), "zopf": ("ein-zopf-vorn",), "kappe": ("schirmmuetze",), "locs": ("locs",), "fedora": ("fedora",), "beanie": ("beanie",), "zerzaust": ("zerzaust",), "grau": ("grau-gewellt",), "locken": ("locken-kurz",), "undercut": ("undercut",)})
