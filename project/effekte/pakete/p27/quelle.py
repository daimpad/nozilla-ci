"""Szenen und Figurenbilder für Paket 27 (Küche und Jahrmarkt).  Aufruf: python3 pakete/p27/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_themen import *
from koepfe import koepfe

fertig()
# Merkmal der beweglichen Figur (mensch.js): zweite Person in Achterbahn und Kartenhaus
koepfe(HIER, {"dutt": ("dutt",)})
