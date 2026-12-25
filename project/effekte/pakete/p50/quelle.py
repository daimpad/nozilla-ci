"""Figuren für Paket 50 (Kamerafahrt im Stillstand). Aufruf im Hauptordner: python3 project/effekte/pakete/p50/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe
schreibe(HIER, {})
koepfe(HIER, {n: (n,) for n in ("dutt", "runde-brille", "lockenmaehne", "bommelmuetze")})
