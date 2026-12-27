"""Köpfe für Paket 82. Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("runde-brille", "schnauzer", "locken-kurz", "bob-mit-pony", "kopftuch", "pferdeschwanz", "dutt",)})
