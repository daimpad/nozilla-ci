"""Bühne für Paket 6 (Kräfte, Kabel, Figuren); die Figuren zeichnet effekte.js mit MENSCH.  Aufruf: python3 pakete/p6/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
t = {"p6-tasse": teil("tasse", 5)}
ablegen(HIER, {"p6-leer": sz("p6-leer", {"buehne": {"platte": [2, 2], "hoehe": 12}, "dinge": [], "figuren": [], "kamera": VOLL}, 1)}, {}, t)

# Merkmale der beweglichen Figur (MENSCH)
from koepfe import koepfe
koepfe(HIER, {"mittelscheitel": ("lang-mittelscheitel",), "schirmmuetze": ("schirmmuetze",)})
