"""Köpfe für Paket 100 (Erheben, abgreifen, einspeisen, harvesten, bereitstellen (1000 bis 1009)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["afro", "beanie", "bommelmuetze", "dutt", "eckige-brille", "kurz", "locken-kurz", "runde-brille", "schiebermuetze", "schnauzer", "seitenscheitel", "tolle"]})
