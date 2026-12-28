"""Köpfe für Paket 112 (Bedeutung, Schlagworte, Ordnung und Schnüre (1120 bis 1129)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["afro", "baskenmuetze", "bob-mit-pony", "bommelmuetze", "dutt", "halbglatze", "locken-kurz", "pferdeschwanz", "runde-brille", "schirmmuetze", "schnauzer", "seitenscheitel", "walrossbart", "zerzaust", "zwei-flechtzoepfe"]})
