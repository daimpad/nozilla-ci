"""Köpfe für Paket 116 (Schablone, Haus, Taxi und Socke (1160 bis 1169)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["dutt", "melone", "pferdeschwanz", "runde-brille", "schirmmuetze", "tolle", "vollbart"]})
