"""Köpfe für Paket 49 (Aufbruch und Notfall).  Aufruf: python3 project/effekte/pakete/p49/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe
from szenenbau import schreibe
schreibe(HIER, {})
koepfe(HIER, {"dutt": ("dutt",), "brille": ("runde-brille",), "zopf": ("ein-zopf-vorn",), "vollbart": ("vollbart",), "schieber": ("schiebermuetze",), "bob": ("bob-mit-pony",),
              "tolle": ("tolle",), "helm": ("bauhelm",), "schirm": ("schirmmuetze",), "locken": ("locken-kurz",), "zerzaust": ("zerzaust",), "schwanz": ("pferdeschwanz",)})
