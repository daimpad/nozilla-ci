"""Köpfe für Paket 74 (Leitbilder). Aufruf im Hauptordner: python3 project/effekte/pakete/p74/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe
schreibe(HIER, {})
koepfe(HIER, {n: (n,) for n in ("locken-kurz", "schirmmuetze")})
