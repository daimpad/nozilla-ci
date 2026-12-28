"""Köpfe für Paket 126 (Efeu, Automat, Pfütze und Geige (1260 bis 1266)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["bob-mit-pony", "dutt", "eckige-brille", "halbglatze", "kinnbart", "locken-kurz", "locs", "pferdeschwanz", "runde-brille", "schiebermuetze", "schnauzer", "tolle", "zerzaust", "zwei-flechtzoepfe", "zwei-knoten"]})
