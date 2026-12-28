"""Köpfe für Paket 129 (fünf Bilder, die den Szenentexten fehlten, 1268 bis 1272). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["beanie", "locken-kurz", "pferdeschwanz"]})
