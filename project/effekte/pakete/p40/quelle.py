"""Köpfe für Paket 40 (Küche und Tisch). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {"dutt": ("dutt",), "vollbart": ("vollbart",), "runde-brille": ("runde-brille",), "wellen": ("lang-gewellt",)})
    koepfe(HIER, {"dutt": ("dutt",), "vollbart": ("vollbart",), "runde-brille": ("runde-brille",), "knoten": ("zwei-knoten",), "locs": ("locs",)})
    koepfe(HIER, {"dutt": ("dutt",), "vollbart": ("vollbart",), "runde-brille": ("runde-brille",), "halboffen": ("halb-offen",), "locs": ("locs",), "grau": ("grau-gewellt",)})
