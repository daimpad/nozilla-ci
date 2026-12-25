"""Köpfe für Paket 47 (Geld, Amt, Zuständigkeit).  Aufruf: python3 project/effekte/pakete/p47/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe

open(HIER + "/szenen.js", "w", encoding="utf-8").close()
koepfe(HIER, {"dutt": ("dutt",), "bueschel": ("haarbueschel",), "schirm": ("schirmmuetze",), "bommel": ("bommelmuetze",)})
