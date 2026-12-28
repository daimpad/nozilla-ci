"""Köpfe für Paket 102 (Rohdaten, Freigabe, neues Öl, Datenschatz, offen als Standard (1020 bis 1029)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["bauhelm", "beanie", "dutt", "kinnbart", "locken-kurz", "melone", "schiebermuetze", "schirmmuetze", "schnauzer", "strohhut", "tolle"]})
