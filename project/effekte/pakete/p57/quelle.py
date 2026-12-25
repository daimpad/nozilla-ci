"""Köpfe für Paket 57 (Im Anzug mit wechselnden Köpfen).  Aufruf: python3 project/effekte/pakete/p57/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {"p57-dutt": ("dutt",), "p57-knoten": ("zwei-knoten",), "p57-schnauz": ("schnauzer",)})
