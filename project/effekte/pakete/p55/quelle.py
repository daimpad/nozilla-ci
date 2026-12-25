"""Köpfe für Paket 55 (Verwandte des Amtsschimmels).  Aufruf: python3 project/effekte/pakete/p55/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe

open(HIER + "/szenen.js", "w", encoding="utf-8").close()
koepfe(HIER, {"brille": ("runde-brille",), "dutt": ("dutt",)})
