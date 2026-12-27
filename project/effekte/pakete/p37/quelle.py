"""Merkmale der Figuren für Paket 37 (Straße, Schiene, Fahrzeuge).  Aufruf: python3 project/effekte/pakete/p37/quelle.py

Die Figuren selbst rechnet MENSCH (kern/mensch.js) in effekte.js aus Gelenken, hier entstehen nur Kopfbedeckung, Haar und Brille.
"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe
open(HIER + "/szenen.js", "w", encoding="utf-8").close()
koepfe(HIER, {"locken": ("lockenmaehne",), "schieber": ("schiebermuetze",), "muetze": ("bommelmuetze",), "vollbart": ("vollbart",), "helm": ("fahrradhelm",), "brille": ("runde-brille",), "eckig": ("eckige-brille",), "afro": ("afro",), "schirm": ("schirmmuetze",),
              "hut": ("fedora",), "strohhut": ("strohhut",), "tolle": ("tolle",), "dutt": ("dutt",), "schnauzer": ("schnauzer",), "bauhelm": ("bauhelm",), "schal": ("schal",), "hoerer": ("kopfhoerer",), "zopf": ("pferdeschwanz",)})
