"""Figuren und Dinge für Paket 11 (Open Data, Open Access, Open Science). Aufruf im Hauptordner: python3 pakete/p11/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from figuren_flach import *
from koepfe import koepfe
schreibe(HIER, {})
teile(HIER, "p11", {"tresor": ("tresor", 7, "offen", False)})
koepfe(HIER, {"lockenmaehne": ("lockenmaehne",), "runde-brille": ("runde-brille",), "kochmuetze": ("kochmuetze",)})
