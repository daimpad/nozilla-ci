"""Köpfe für Paket 28 (Zauber und Märchen): Alle Figuren rechnet kern/mensch.js.  Aufruf: python3 pakete/p28/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe
open(HIER + "/szenen.js", "w").close()
koepfe(HIER, {"dutt": ("dutt",), "bart": ("vollbart",), "schnauzer": ("schnauzer",), "stoppeln": ("dreitagebart",)})
