"""Köpfe für Paket 114 (Katalog, Versteck, Zeitstempel und Zerlegen (1140 bis 1149)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["kochmuetze", "locken-kurz", "schiebermuetze", "schirmmuetze", "schnauzer", "stirnband", "zwei-knoten"]})
