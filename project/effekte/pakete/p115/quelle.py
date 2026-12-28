"""Köpfe für Paket 115 (Perlen, Treppe, Podest und Ringwurf (1150 bis 1159)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["beanie", "bob-mit-pony", "bommelmuetze", "dutt", "halbglatze", "igel", "kochmuetze", "locken-kurz", "pferdeschwanz", "schnauzer"]})
