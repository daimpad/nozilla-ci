"""Figurenbilder für Paket 9 (Beteiligung) aus nozilla-ci. Aufruf im Hauptordner: python3 pakete/p9/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from posen import *
from koepfe import koepfe

schreibe(HIER, {}, teile={})
b = Bib(); b.neu("schaut", [pose(0)])
b.anhaengen(HIER + "/szenen.js", "p9")
koepfe(HIER, {"dutt": ("dutt",), "schirmmuetze": ("schirmmuetze",)})
