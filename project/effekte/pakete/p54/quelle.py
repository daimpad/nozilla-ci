"""Zeichen und Köpfe für Paket 54 (Gefangene Daten).  Aufruf im Hauptordner: python3 pakete/p54/quelle.py [bogen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
from koepfe import koepfe
b = Bau("p54")
# Ziffern und Buchstaben als Umrisse, sie sind hier die Wesen
b.zeichen("0123456789aBcDeF")
b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)

# Köpfe der Personen aus MENSCH (510, 511, 513)
koepfe(HIER, {"brille": ("runde-brille",), "schnauz": ("schnauzer",), "dutt": ("dutt",), "locs": ("locs",)})
