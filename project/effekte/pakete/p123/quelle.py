"""Köpfe für Paket 123 (Zug, Kaktus, Wegweiser und Klinken (1230 bis 1239)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["bauhelm", "bommelmuetze", "dutt", "halbglatze", "locken-kurz", "pferdeschwanz", "runde-brille", "schirmmuetze", "seitenscheitel", "stirnband", "strohhut", "zerzaust"]})
