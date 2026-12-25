"""Szene und Köpfe für Paket 13 (Bibliothek, Dritte Orte, Musik). Aufruf im Hauptordner: python3 pakete/p13/quelle.py

Die Personen zeichnet effekte.js mit MENSCH; hier stehen nur die Szene von „Psst“ und die Merkmale der Köpfe.
"""
import json, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe
m = json.load(open(R + "/project/motive/ausleihe.json"))
schreibe(HIER, {"ausleihe": sz("ausleihe", {k: m[k] for k in ("ort", "figuren", "dinge", "kamera", "stimmung") if k in m}, 1.5)})
koepfe(HIER, {"afro": ("afro",), "bart": ("vollbart",), "brille": ("runde-brille",)})
