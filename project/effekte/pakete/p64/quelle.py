"""Figuren für Paket 64 (Kamerafahrten und Räume). Aufruf im Hauptordner: python3 project/effekte/pakete/p64/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe
schreibe(HIER, {})
koepfe(HIER, {n: (n,) for n in ("dutt", "runde-brille", "lockenmaehne", "bommelmuetze", "schirmmuetze", "pferdeschwanz")})
