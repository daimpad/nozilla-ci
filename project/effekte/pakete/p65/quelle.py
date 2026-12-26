"""Köpfe der Personen für Paket 65 (Dinge bekommen ein Gesicht).  Aufruf im Hauptordner: python3 pakete/p65/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
from koepfe import koepfe
Bau("p65").fertig(None)
koepfe(HIER, {"dutt": ("dutt",), "brille": ("runde-brille",), "locke": ("eine-locke",), "schnauz": ("schnauzer",), "bob": ("bob-mit-pony",)})
