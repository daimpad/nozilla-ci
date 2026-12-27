"""Köpfe für Paket 41 (Haus, Tür und Treppe). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("runde-brille", "kopfhoerer", "afro", "dutt", "zwei-knoten", "schirmmuetze", "vollbart", "pferdeschwanz", "grosse-brille", "bommelmuetze", "lockenmaehne",
                                   "schiebermuetze", "halbglatze", "fedora", "ein-zopf-vorn", "strohhut", "locken-kurz", "tolle", "schnauzer", "bob-mit-pony")})
                                   "schiebermuetze", "halbglatze", "fedora", "ein-zopf-vorn", "strohhut", "locken-kurz", "tolle", "schnauzer", "grau-gewellt")})
