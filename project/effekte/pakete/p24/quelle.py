"""Szenen, Figuren und Dinge für Paket 24 (Klang und Bühne). Aufruf im Hauptordner: python3 pakete/p24/quelle.py"""
import os, sys, re
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *

T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
TOT = 2.4
z, spur, m = {}, {}, {}
def lose(g): return re.sub(r"translate\([-\d.]+ [-\d.]+\)", "translate(0 0)", g, count=1)
def pose(theta, **e):
    s = sz("p24-pose", {"buehne": {"platte": [4, 4], "hoehe": 12}, "dinge": [], "figuren": [{"id": "a", "ort": [2, 2], "theta": theta, **e}], "kamera": T}, TOT)
    return "".join(lose(x) for x in gruppe(s, "a"))
P = {"steht": pose(0), "rechts": pose(45), "zu": pose(0, mimik="zu"), "staunt": pose(0, mimik="staunen"), "ratlos": pose(0, ausdruck="verwirrung"),
     "zuckt": pose(0, geste="schulterzucken"), "freude": pose(0, ausdruck="freude"), "bueckt": pose(45, geste="vorbeugen"), "ruft": pose(45, ausdruck="warnen"), "zeigt": pose(0, geste="praesentieren"), "seite": pose(45, mimik="staunen")}
# Gang zur Seite: zwölf Bilder eines Schrittzyklus, dazu der Weg im Bild je Zyklus
def gang(name, theta, start):
    sz(name, {"buehne": {"platte": [16, 16], "hoehe": 12}, "bilder": 200, "dinge": [], "kamera": T,
        "figuren": [{"id": "a", "ort": start, "theta": theta, "spur": [{"bewegung": "losgehen", "ab": 10}, {"bewegung": "gehen", "ab": 20, "schleifen": 6}, {"bewegung": "anhalten", "ab": 164}]}]}, TOT)
    g = bk.Szene(f"{SZ}/{name}.json"); b = [gruppe(g.bild(i, name), "a")[0] for i in range(20, 45, 2)]
    # der Weg steckt in der zweiten Verschiebung
    V = r"(<g transform=\"translate\([-\d.]+ [-\d.]+\)\">)<g transform=\"translate\(([-\d.]+) ([-\d.]+)\)\">"
    w = [float(re.search(V, x).group(2)) for x in b]
    m[name] = {"weg": w[-1] - w[0]}; spur[name] = [lose(re.sub(V, r"\1<g>", x, count=1)) for x in b[:-1]]
for t in (90, 270):
    gang(f"p24-gang{t}", t, [7, 7])
m["p24-posen"] = {k: i for i, k in enumerate(P)}
spur["p24-posen"] = list(P.values())
# Flur für den Blick ins Publikum
z["p24-flur"] = sz("p24-flur", {"buehne": {"platte": [10, 10], "hoehe": 12}, "dinge": [{"id": "regal", "ding": "regal", "ort": [1.0, 1.0, 0]}, {"id": "drucker", "ding": "drucker", "ort": [5.6, 1.4, 0]}, {"id": "pflanze", "ding": "pflanze", "ort": [1.0, 6.6, 0]}], "figuren": [], "kamera": T}, 1.6)
teile = {}
for k, s in {"tisch": 5, "laptop": 6, "tasse": 11, "klemmbrett": 8, "karton": 7, "ordner": 9}.items():
    try: teile["p24-" + k] = teil(k, s)
    except Exception as e: print("fehlt", k, e)
schreibe(HIER, z, m, spur, teile)
print(m)
