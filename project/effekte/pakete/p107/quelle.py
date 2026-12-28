"""Köpfe für Paket 107 (Zaun, Sand, Kekse und Hocker (1070 bis 1079)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["baskenmuetze", "bommelmuetze", "grau-gewellt", "igel", "kochmuetze", "kopftuch", "seitenscheitel", "stirnband", "zerzaust", "ziegenbart", "zwei-flechtzoepfe"]})
