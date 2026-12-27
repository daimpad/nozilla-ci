"""Szenen, Figuren und Dinge für Paket 21 (Zeit und Schnitt). Aufruf im Hauptordner: python3 pakete/p21/quelle.py"""
import os, sys, re
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *

T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
TOT = 2.4
z, spur, m = {}, {}, {}
# Nachbilder: eine Figur auf einer freien Platte
z["p21-platz"] = sz("p21-platz", {"buehne": {"platte": [10, 10], "hoehe": 12}, "dinge": [{"id": "schrank", "ding": "schrank", "ort": [1, 1.4, 0]}, {"id": "drucker", "ding": "drucker", "ort": [5.6, 1.4, 0]}], "figuren": [{"id": "a", "ort": [3.4, 7.4], "theta": 45}], "kamera": T}, 1.6)
teile = {}
schreibe(HIER, z, m, spur, teile)
print({k: len(v) // 1024 for k, v in z.items()})
from koepfe import koepfe

# Köpfe der Figuren aus MENSCH
from koepfe import koepfe
koepfe(os.path.dirname(os.path.abspath(__file__)), {"wellen": ("grau-gewellt",)})
koepfe(HIER, {"bob": ("bob-mit-pony",), "locs": ("locs",), "dutt": ("dutt",)})
