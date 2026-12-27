"""Köpfe für Paket 103 (Einmal erfassen, gemeinsam sammeln, fließen lassen (1030 bis 1039)). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("dutt", "runde-brille", "vollbart", "afro", "schirmmuetze", "pferdeschwanz", "strohhut")})
