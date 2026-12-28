"""Köpfe für Paket 105 (Endpunkte, Pipelines, Engpässe, Durchreichen, Andocken (1050 bis 1059)). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("dutt", "runde-brille", "vollbart", "afro", "bauhelm", "pferdeschwanz", "zwei-knoten", "kochmuetze")})
