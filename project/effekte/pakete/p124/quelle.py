"""Köpfe für Paket 124 (Eimer, Hosentasche, Möbelladen und Nagel (1240 bis 1249)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["baskenmuetze", "beanie", "bob-mit-pony", "dutt", "ein-zopf-vorn", "halbglatze", "igel", "kinnbart", "lang-gewellt", "langer-bart", "locken-kurz", "pilzkopf", "runde-brille", "schiebermuetze", "schirmmuetze", "seitenscheitel"]})
