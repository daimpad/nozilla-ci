"""Köpfe für Paket 36 (Berge und Wege).  Aufruf: python3 project/effekte/pakete/p36/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
open(HIER + "/szenen.js", "w").close()
from koepfe import koepfe
koepfe(HIER, {"hut": ("fedora",), "dutt": ("dutt",), "bommel": ("bommelmuetze",), "melone": ("melone",), "locken": ("locken-kurz",), "brille": ("runde-brille",), "schirm": ("schirmmuetze",), "bob": ("bob-mit-pony",), "stroh": ("strohhut",), "helm": ("bauhelm",), "maehne": ("lockenmaehne",), "knoten": ("zwei-knoten",), "bart": ("vollbart",), "schieber": ("schiebermuetze",), "beanie": ("beanie",)})
