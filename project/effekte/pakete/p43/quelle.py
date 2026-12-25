"""Köpfe für Paket 43 (Sportplatz und Spielplatz). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("stirnband", "dutt", "runde-brille", "vollbart", "pferdeschwanz", "schiebermuetze", "locken-kurz", "afro", "zwei-knoten", "halbglatze", "lang-gewellt", "zwei-flechtzoepfe", "schirmmuetze", "bommelmuetze", "schnauzer")})
