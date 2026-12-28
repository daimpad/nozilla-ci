"""Köpfe für Paket 101 (Schürfen, abkratzen, funken, einpflegen, Schublade (1010 bis 1019)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["bauhelm", "dutt", "kinnbart", "kurz", "schiebermuetze", "schirmmuetze", "schnauzer", "strohhut", "tolle", "undercut"]})
