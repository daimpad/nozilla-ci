"""Köpfe für Paket 106 (Klavier, Teppich, Koffer und Löffel (1060 bis 1069)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["afro", "bob-mit-pony", "dutt", "eckige-brille", "fedora", "locs", "melone", "runde-brille", "schiebermuetze", "schnauzer", "strohhut", "vollbart", "zwei-flechtzoepfe", "zwei-knoten"]})
