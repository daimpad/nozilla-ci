"""Köpfe für Paket 119. Szenen und Figuren (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("runde-brille", "schnauzer", "dutt", "afro", "bob-mit-pony", "vollbart", "zwei-knoten", "schirmmuetze", "zwirbelbart", "lang-gewellt")})
