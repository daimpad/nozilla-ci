"""Köpfe für Paket 77 (Fäden, Bahnen und Bildschirme). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {"dutt": ("dutt",), "locken": ("locken-kurz",), "brille": ("runde-brille",), "zopf": ("pferdeschwanz",)})
