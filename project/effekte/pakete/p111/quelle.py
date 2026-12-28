"""Köpfe für Paket 111 (Schlüssel, Museum, Fähnchen und Wollknäuel (1110 bis 1119)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: tuple(n.split("+")) for n in ["afro", "baskenmuetze", "bauhelm", "beanie", "bob-mit-pony", "bommelmuetze", "dutt", "fedora", "haarbueschel", "halbglatze", "kochmuetze", "locken-kurz", "melone", "pferdeschwanz", "schirmmuetze", "schnauzer", "seitenscheitel", "strohhut", "zerzaust", "zwei-flechtzoepfe", "zwei-knoten"]})
