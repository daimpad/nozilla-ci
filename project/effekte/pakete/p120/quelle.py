"""Köpfe für Paket 120. Szenen und Figuren (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("schiebermuetze", "vollbart", "dutt", "afro", "lang-gewellt", "runde-brille", "zwirbelbart", "schirmmuetze", "kochmuetze", "bob-mit-pony")})
