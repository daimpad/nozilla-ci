"""Köpfe für die Beispiele von Paket 67 (Handlung); eine Szene bringt ihre Köpfe selbst mit (scripts/effekte.py)."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {"dutt": ("dutt",)})
