"""Köpfe für Paket 52 (Andere Arten von Nebel).  Aufruf: python3 project/effekte/pakete/p52/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
open(HIER + "/szenen.js", "w").close()
from koepfe import koepfe
koepfe(HIER, {"dutt": ("dutt",), "brille": ("runde-brille",), "hut": ("fedora",), "afro": ("afro",), "zopf": ("ein-zopf-vorn",), "kappe": ("schirmmuetze",), "locken": ("locken-kurz",), "beanie": ("beanie",)})
