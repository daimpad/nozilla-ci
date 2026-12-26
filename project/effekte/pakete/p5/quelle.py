"""Teile für Paket 5 (Dinge mit Eigenleben); die Figuren zeichnet effekte.js mit MENSCH.  Aufruf: python3 pakete/p5/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
t = {"p5-" + k: teil(k, 2.8) for k in ("tisch", "pflanze", "stuhl", "papierkorb", "tasse", "werkzeugkiste", "regal")}
t["p5-tisch"] = teil("tisch", 3.3)
t["p5-werkzeugkiste"] = teil("werkzeugkiste", 3.2)
t |= {"p5-t-" + k: teil(k, 5) for k in ("tasse", "karteikasten")}
ablegen(HIER, {"p5-leer": sz("p5-leer", {"buehne": {"platte": [2, 2], "hoehe": 12}, "dinge": [], "figuren": [], "kamera": VOLL}, 1)}, {}, t)
