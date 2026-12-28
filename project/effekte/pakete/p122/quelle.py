"""Köpfe für Paket 122 (Kuchen, Bühne, Teig und Haltestelle (1220 bis 1229)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["afro", "bob-mit-pony", "dutt", "eckige-brille", "fedora", "haarbueschel", "kochmuetze", "locken-kurz", "schirmmuetze", "tolle", "vollbart", "zwei-knoten", "zylinder"]})
