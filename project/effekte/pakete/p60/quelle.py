"""Köpfe für Paket 60 (Fluchtpunkt und tiefe Räume). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("dutt", "locken-kurz", "pferdeschwanz", "vollbart", "runde-brille", "afro", "halbglatze", "ein-zopf-vorn", "locs", "grau-gewellt")})
