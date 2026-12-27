"""Figurenmerkmale für Paket 38 (Garten und Wetter).  Aufruf: python3 project/effekte/pakete/p38/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe
from szenenbau import schreibe

schreibe(HIER, {}, teile={})
koepfe(HIER, {"strohhut": ("strohhut",), "dutt": ("dutt",), "vollbart": ("vollbart",), "haarbueschel": ("haarbueschel",), "runde-brille": ("runde-brille",), "langer-bart": ("langer-bart",), "bommelmuetze": ("bommelmuetze",),
              "seitenscheitel": ("seitenscheitel",), "pferdeschwanz": ("pferdeschwanz",), "eine-locke": ("eine-locke",), "bob-mit-pony": ("bob-mit-pony",), "tolle": ("tolle",), "kind": ("kind",), "locs": ("locs",), "halboffen": ("halb-offen",)})
