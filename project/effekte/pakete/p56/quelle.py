"""Köpfe für Paket 56 (Verwandte des Orakels).  Aufruf: python3 project/effekte/pakete/p56/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {"p56-dutt": ("dutt",), "p56-knoten": ("zwei-knoten",), "p56-schnauz": ("schnauzer",), "p56-kappe": ("schirmmuetze",)})
