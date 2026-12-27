"""Köpfe der Personen für Paket 70 (Szenen mit eigenem Ablauf).  Aufruf: python3 project/effekte/pakete/p70/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe

open(HIER + "/szenen.js", "w", encoding="utf-8").close()
koepfe(HIER, {"kappe": ("schirmmuetze",), "dutt": ("dutt",), "bueschel": ("haarbueschel",), "glatze": ("halbglatze",), "band": ("stirnband",), "scheitel": ("seitenscheitel",)})
