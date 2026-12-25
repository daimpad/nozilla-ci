"""Szenen und Figurenbilder für Paket 19 (Material eines Dings).  Aufruf: python3 pakete/p19/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figurenbau import *
z, m = {}, {}
def szenerie(name, tot, platte, dinge):
    n = "p19-" + name
    z[n] = sz(n, {"buehne": {"platte": platte, "hoehe": 8}, "dinge": dinge, "figuren": [], "kamera": VOLL}, tot); m[n] = mass(n, tot)
D = lambda did, r, l, zz=0, **k: dict({"id": did, "ding": did, "ort": [r, l, zz]}, **k)
szenerie("tisch", 3.3, [4, 4], [D("tisch", 1.7, 1.8), D("tresor", 2.15, 1.85, 24)])
szenerie("pflanze", 5.1, [3, 3], [D("pflanze", 1.5, 1.5)])
szenerie("koffer", 4.4, [3, 3], [D("koffer", 1.5, 1.2)])
szenerie("sofa", 4.4, [3, 3], [D("sofa", 1.0, 1.1)])
szenerie("fahrrad", 2.55, [4, 8], [D("fahrrad", 2.8, 5.0)])
szenerie("rathaus", 1.28, [7, 8], [D("rathaus", 2.4, 1.0)])
szenerie("wegweiser", 3.0, [5, 5], [D("wegweiser", 2.7, 2.5)])
szenerie("haus", 2.4, [6, 5], [D("haus", 3.7, 1.7)])
szenerie("server", 3.7, [4, 4], [D("server", 2.0, 2.3)])
szenerie("postfach", 4.2, [3, 3], [D("postfach", 1.6, 1.5)])
F = Figuren("p19-pust", 2.4)
ruhig = pose(45); holt = pose(45, ("haende_bauch", "haende_bauch"), lehne=-8, augen="zu", mund="klein", stauchung=-0.04)
blaest = pose(45, ("ruecken", "ruecken"), lehne=16, augen="kneifen", mund="o")
F("steht", [ruhig]); F("holt", folge(ruhig, holt, 6)); F("blaest", folge(holt, blaest, 5)); F("froh", folge(pose(45), pose(45, ("haengend", "winken"), augen="froh"), 6))
teile = {"p19-tresor": teil("tresor", 4)}
for k in ("haus", "tresor", "tisch"): print(k, bk._ding(k, 1)[1:3])
schreibe_paket(HIER, z, m, teile)
