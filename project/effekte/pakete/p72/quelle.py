"""Szenen für Paket 72 (Grundriss, der bezogen wird). Alles zeichnet effekte.js aus den Requisiten in kern/."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe

if __name__ == "__main__":
    schreibe(HIER, {})
