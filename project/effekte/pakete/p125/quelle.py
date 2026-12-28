"""Köpfe für Paket 125 (Papiertüten, Tresor, Thron und Leiter (1250 bis 1259)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["beanie", "bob-mit-pony", "bommelmuetze", "dutt", "ein-zopf-vorn", "halbglatze", "kopfhoerer", "langer-bart", "pferdeschwanz", "runde-brille", "schiebermuetze", "schirmmuetze", "schnauzer", "seitenscheitel", "stirnband", "vollbart", "zwei-flechtzoepfe", "zwei-knoten"]})
