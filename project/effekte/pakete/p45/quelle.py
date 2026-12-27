"""Köpfe für Paket 45 (Messen, Suchen, Sehen). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ("schnauzer", "zylinder", "dutt", "eckige-brille", "haarbueschel", "bob-mit-pony", "runde-brille", "zwirbelbart", "bauhelm", "monokel", "strohhut", "vollbart", "afro", "schirmmuetze", "kopftuch", "halbglatze")})
