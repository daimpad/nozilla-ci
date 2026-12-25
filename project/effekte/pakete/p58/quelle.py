"""Köpfe für Paket 58 (Stoff und Handarbeit).  Aufruf: python3 project/effekte/pakete/p58/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe
open(os.path.join(HIER, "szenen.js"), "w", encoding="utf-8").close()
koepfe(HIER, {"p58-dutt": ("dutt",), "p58-schnauzer": ("schnauzer",), "p58-zopf": ("pferdeschwanz",), "p58-brille": ("runde-brille",), "p58-afro": ("afro",), "p58-zerzaust": ("zerzaust",)})
