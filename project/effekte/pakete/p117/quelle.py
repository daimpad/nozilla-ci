"""Köpfe für Paket 117 (Saftpresse, Würfel, Allee und Reißverschluss (1170 bis 1179)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["afro", "bob-mit-pony", "dutt", "grau-gewellt", "halbglatze", "kinnbart", "locken-kurz", "runde-brille", "schirmmuetze", "strohhut"]})
