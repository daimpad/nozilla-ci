"""Köpfe für Paket 35 (Wasser und Schiffe).  Aufruf: python3 project/effekte/pakete/p35/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
open(HIER + "/szenen.js", "w").close()
from koepfe import koepfe
koepfe(HIER, {"koch": ("kochmuetze",), "bommel": ("bommelmuetze",), "dutt": ("dutt",), "hut": ("fedora",), "stroh": ("strohhut",), "bart": ("vollbart",), "zylinder": ("zylinder",), "tuch": ("kopftuch",), "schieber": ("schiebermuetze",), "brille": ("runde-brille",), "mittelscheitel": ("lang-mittelscheitel",), "locken": ("locken-kurz",), "bob": ("bob-mit-pony",), "melone": ("melone",), "maehne": ("lockenmaehne",), "halboffen": ("halb-offen",), "grau": ("grau-gewellt",)})
