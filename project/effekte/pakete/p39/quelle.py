"""Köpfe für Paket 39 (Sommer, Winter, Nacht und Feuer).  Aufruf: python3 project/effekte/pakete/p39/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
from koepfe import koepfe
Bau("p39").fertig(None)

koepfe(HIER, {"dutt": ("dutt",), "bart": ("vollbart",), "busch": ("haarbueschel",), "brille": ("runde-brille",), "locke": ("eine-locke",), "bommel": ("bommelmuetze",), "bob": ("bob-mit-pony",), "zopf": ("pferdeschwanz",)})
