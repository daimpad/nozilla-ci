"""Köpfe für Paket 121 (Treppe, Teller, Fenster und Markt (1210 bis 1219)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["baskenmuetze", "bauhelm", "bommelmuetze", "dutt", "eine-locke", "halbglatze", "lang-gewellt", "lang-mittelscheitel", "lockenmaehne", "melone", "monokel", "runde-brille", "schiebermuetze", "schirmmuetze", "strohhut", "zwei-flechtzoepfe", "zwei-knoten", "zwirbelbart"]})
