"""Flur für Paket 24 (Klang und Bühne). Aufruf im Hauptordner: python3 pakete/p24/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *

T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
# Flur für den Blick ins Publikum
z = {}
z["p24-flur"] = sz("p24-flur", {"buehne": {"platte": [10, 10], "hoehe": 12}, "dinge": [{"id": "regal", "ding": "regal", "ort": [1.0, 1.0, 0]}, {"id": "drucker", "ding": "drucker", "ort": [5.6, 1.4, 0]}, {"id": "pflanze", "ding": "pflanze", "ort": [1.0, 6.6, 0]}], "figuren": [], "kamera": T}, 1.6)
schreibe(HIER, z)
open(HIER + "/szenen.js", "a", encoding="utf-8").write("")
