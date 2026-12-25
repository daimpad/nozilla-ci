"""Szenen für Paket 1: python3 pakete/p1/quelle.py (aus dem Hauptordner)"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
K = lambda *m, stufe="totale": [{"bild": 0, "stufe": stufe, "motive": list(m) or ["buehne"]}]
z, m, spur = {}, {}, {}
# Rathausplatz: für das Klappbuch mit Figur, für die Kulisse einmal mit und einmal ohne Rathaus
z["p1platz"] = sz("p1platz", {"ort": "rathausplatz", "ohne": ["bank"], "figuren": [{"id": "a", "ort": [5.9, 4.0], "theta": 0, "geste": "winken"}], "kamera": K()}, 1.3); m["p1platz"] = mass("p1platz", 1.3)
z["p1leer"] = sz("p1leer", {"ort": "rathausplatz", "ohne": ["rathaus", "fahne", "baum", "bank", "laterne"],
    "dinge": [{"id": "tisch", "ding": "tisch", "ort": [1.6, 3.0, 0]}, {"id": "laptop", "ding": "laptop", "ort": [1.9, 3.1, 24]}, {"id": "karton", "ding": "karton", "ort": [0.6, 1.0, 0]}, {"id": "papierkorb", "ding": "papierkorb", "ort": [3.0, 6.6, 0]}],
    "figuren": [{"id": "a", "ort": [1.4, 5.7], "theta": 45, "mimik": "staunen"}], "kamera": K()}, 1.3)
z["p1vor"] = sz("p1vor", {"ort": "vorplatz", "figuren": [], "kamera": K()}, 1.5)
# Über den Rand: langer Steg, rechts wartet etwas, das am Anfang noch außerhalb des Bildes liegt
steg = {"buehne": {"platte": [15, 5], "hoehe": 12}, "bilder": 160,
        "dinge": [{"id": "pflanze", "ding": "pflanze", "ort": [0.5, 0.5, 0]}, {"id": "tisch", "ding": "tisch", "ort": [9.6, 0.5, 0]}, {"id": "laptop", "ding": "laptop", "ort": [9.9, 0.6, 24]}, {"id": "regal", "ding": "regal", "ort": [6.4, 0.3, 0]}, {"id": "server", "ding": "server", "ort": [13.2, 0.6, 0]}],
        "figuren": [{"id": "a", "ort": [1.6, 3.0], "theta": 45, "spur": [{"bewegung": "losgehen", "ab": 10}, {"bewegung": "gehen", "ab": 20, "schleifen": 5}, {"bewegung": "anhalten", "ab": 140}]}],
        "kamera": K()}
z["p1steg"] = sz("p1steg", steg, 1.35)
s = bk.Szene(f"{SZ}/p1steg.json"); spur["p1geh"] = [gruppe(s.bild(i, "p1steg"), "a")[0] for i in range(20, 44)]
m["p1steg"] = {**mass("p1steg", 1.35), "ab": [s.fussort("a", 0), s.fussort("a", 20)]}
schreibe(HIER, z, mass=m, spur=spur)
