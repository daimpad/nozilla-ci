"""Köpfe für Paket 109 (Klingeln, Kaffee, Einmachglas und Tapeten (1090 bis 1099)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: tuple(n.split("+")) for n in ["baskenmuetze", "dutt", "glatze-mit-glanz", "haarreif-mit-schleife", "lang-gewellt", "locken-kurz", "runde-brille", "schiebermuetze", "schirmmuetze", "stirnband", "tolle", "vollbart", "zwei-flechtzoepfe", "zwirbelbart", "zylinder"]})
