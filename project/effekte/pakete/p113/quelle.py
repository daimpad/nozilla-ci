"""Köpfe für Paket 113 (Kennung, Herkunft, Lizenz und Ort (1130 bis 1139)). Szenen und Figur (kern/mensch.js) zeichnet effekte.js."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {n: (n,) for n in ["dutt", "halbglatze", "kopftuch-gemustert", "kurz", "langer-bart", "locken-kurz", "runde-brille", "schiebermuetze", "schirmmuetze", "schnauzer", "strohhut", "zwei-knoten"]})
