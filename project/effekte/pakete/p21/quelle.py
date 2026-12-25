"""Szenen, Figuren und Dinge für Paket 21 (Zeit und Schnitt). Aufruf im Hauptordner: python3 pakete/p21/quelle.py"""
import os, sys, re
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *

T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
TOT = 2.4
z, spur, m = {}, {}, {}
def lose(g): return re.sub(r"translate\([-\d.]+ [-\d.]+\)", "translate(0 0)", g, count=1)
def pose(theta, **e):
    s = sz("p21-pose", {"buehne": {"platte": [4, 4], "hoehe": 12}, "dinge": [], "figuren": [{"id": "a", "ort": [2, 2], "theta": theta, **e}], "kamera": T}, TOT)
    return "".join(lose(x) for x in gruppe(s, "a"))
P = {"steht": pose(0), "rechts": pose(45), "staunt": pose(0, mimik="staunen"), "ratlos": pose(0, ausdruck="verwirrung"), "zuckt": pose(0, geste="schulterzucken"), "freude": pose(0, ausdruck="freude"),
     "bueckt": pose(45, geste="vorbeugen"), "ruft": pose(45, ausdruck="warnen"), "zeigt": pose(0, geste="praesentieren"), "seite": pose(45, mimik="staunen"), "denkt": pose(45, geste="hand-am-kinn"), "winkt": pose(45, geste="winken"), "froh": pose(45, ausdruck="freude")}
def gang(name, theta, start):
    sz(name, {"buehne": {"platte": [16, 16], "hoehe": 12}, "bilder": 200, "dinge": [], "kamera": T,
        "figuren": [{"id": "a", "ort": start, "theta": theta, "spur": [{"bewegung": "losgehen", "ab": 10}, {"bewegung": "gehen", "ab": 20, "schleifen": 6}, {"bewegung": "anhalten", "ab": 164}]}]}, TOT)
    g = bk.Szene(f"{SZ}/{name}.json"); b = [gruppe(g.bild(i, name), "a")[0] for i in range(20, 44, 2)]
    # der Weg steckt in der zweiten Verschiebung: 140,8 Bildpunkte je Zyklus
    V = r"(<g transform=\"translate\([-\d.]+ [-\d.]+\)\">)<g transform=\"translate\(([-\d.]+) ([-\d.]+)\)\">"
    spur[name] = [lose(re.sub(V, r"\1<g>", x, count=1)) for x in b]
for t in (90, 270): gang(f"p21-gang{t}", t, [7, 7])
m["p21-posen"] = {k: i for i, k in enumerate(P)}; spur["p21-posen"] = list(P.values())
# Nachbilder: eine Figur auf einer freien Platte
z["p21-platz"] = sz("p21-platz", {"buehne": {"platte": [10, 10], "hoehe": 12}, "dinge": [{"id": "schrank", "ding": "schrank", "ort": [1, 1.4, 0]}, {"id": "drucker", "ding": "drucker", "ort": [5.6, 1.4, 0]}], "figuren": [{"id": "a", "ort": [3.4, 7.4], "theta": 45}], "kamera": T}, 1.6)
# Schnitt auf den Schlag: drei Orte ohne Figur, dazu das Büro aus kern
for k, t in (("wohnzimmer", 1.5), ("buecherei", 1.5), ("rathausplatz", 1.5)):
    try: z["p21-" + k] = sz("p21-" + k, {"ort": k, "figuren": [], "kamera": T}, t)
    except Exception as e: print("fehlt", k, repr(e)[:200])
teile = {"p21-tisch": teil("tisch", 5)}
schreibe(HIER, z, m, spur, teile)
print({k: len(v) // 1024 for k, v in z.items()})
