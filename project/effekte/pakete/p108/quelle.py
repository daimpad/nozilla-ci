"""Köpfe für Paket 108 (Silo, See, Wolke und Brunnen (1080 bis 1089)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["beanie", "bob-mit-pony", "dutt", "fedora", "kinnbart", "locken-kurz", "lockenmaehne", "melone", "pferdeschwanz", "pilzkopf", "schirmmuetze", "seitenscheitel", "stirnband", "strohhut", "tolle", "turban", "walrossbart", "ziegenbart", "zwei-flechtzoepfe", "zwei-knoten", "zylinder"]})
