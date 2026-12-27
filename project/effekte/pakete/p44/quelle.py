"""Köpfe für Paket 44 (Bühne und Jahrmarkt). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("dutt", "vollbart", "afro", "schirmmuetze", "runde-brille")})
