"""Köpfe der Personen für Paket 78 (Strategie, Hackathon, Karte).  Aufruf: python3 project/effekte/pakete/p78/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
from koepfe import koepfe
Bau("p78").fertig(None)
koepfe(HIER, {"pilzkopf": ("pilzkopf",), "cornrows": ("cornrows",), "wellen": ("lang-gewellt",), "locs": ("locs",), "bob": ("bob-mit-pony",), "tolle": ("tolle",)})
