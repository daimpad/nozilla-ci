"""Szenen und Dinge für Paket 23 (Massen, Fall, Stoff). Aufruf im Hauptordner: python3 pakete/p23/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe

T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
z, spur, m = {}, {}, {}
# Eisscholle: drei Personen auf einer freien Platte
z["p23-treffen"] = sz("p23-treffen", {"buehne": {"platte": [8, 8], "hoehe": 12}, "dinge": [{"id": "tisch", "ding": "tisch", "ort": [2.9, 3.1, 0]}, {"id": "laptop", "ding": "laptop", "ort": [3.4, 3.2, 24]}, {"id": "pflanze", "ding": "pflanze", "ort": [0.8, 0.9, 0]}],
    "figuren": [{"id": "a", "ort": [2.0, 5.9], "theta": 45}, {"id": "b", "ort": [6.6, 2.6], "theta": 315}, {"id": "c", "ort": [5.8, 6.2], "theta": 0}], "kamera": T}, 1.75)
# Überwucherung: vergessenes Gerät neben Kartons
z["p23-ecke"] = sz("p23-ecke", {"buehne": {"platte": [6, 6], "hoehe": 12}, "dinge": [{"id": "server", "ding": "server", "ort": [1.6, 2.0, 0]}, {"id": "karton", "ding": "karton", "ort": [4.2, 1.6, 0]}], "figuren": [], "kamera": T}, 2.3)
# Gang auf den Betrachter zu, für den Fadenvorhang
sz("p23-vor", {"buehne": {"platte": [16, 16], "hoehe": 12}, "bilder": 200, "dinge": [], "kamera": T,
    "figuren": [{"id": "a", "ort": [7, 7], "theta": 0, "spur": [{"bewegung": "losgehen", "ab": 10}, {"bewegung": "gehen", "ab": 20, "schleifen": 6}, {"bewegung": "anhalten", "ab": 164}]}]}, 1.8)
g = bk.Szene(f"{SZ}/p23-vor.json"); bilder = [*range(20, 44, 2)]
spur["p23-vor"] = [gruppe(g.bild(i, "p23-vor"), "a")[0] for i in [10, *bilder]]
m["p23-vor"] = {"orte": [list(g.fussort("a", i)) for i in [10, *bilder]], "s": bk.S0 * 1.8}
teile = {"p23-" + k: teil(k, s) for k, s in {"stuhl": 4, "telefon": 6}.items()}
schreibe(HIER, z, m, spur, teile)
print(m)
koepfe(HIER, {"locken": ("locken-kurz",)})
