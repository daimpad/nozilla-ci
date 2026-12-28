"""Köpfe für Paket 110 (Pullover, Umlaut, Teppich und Schrank (1100 bis 1109)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: tuple(n.split("+")) for n in ["bauhelm", "dutt", "eckige-brille", "haarbueschel", "halbglatze", "lang-mittelscheitel", "locken-kurz", "pferdeschwanz", "runde-brille", "schirmmuetze", "stirnband", "walrossbart+strohhut", "zwei-knoten", "zwirbelbart"]})
