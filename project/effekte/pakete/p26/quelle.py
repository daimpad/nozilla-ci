"""Szenen und Figurenbilder für Paket 26 (Wetter, Wasser, Natur).  Aufruf: python3 pakete/p26/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_themen import *

# 217 Wetter im Zimmer: drei Arbeitsplätze, eine Person je Tisch
leer = ["tafel", "regal"] + [f"stuhl{i}" for i in range(1, 9)]
d = {"ort": "kursraum", "ohne": leer, "dinge": [x for i, l in enumerate((0.9, 3.2, 5.5)) for x in (
        ding(f"platz{i}", 2.4, l + .55, ding="stuhl"), ding(f"tisch{i}", 3.5, l, ding="tisch", blick="links"), ding(f"laptop{i}", 3.75, l + .5, 24, ding="laptop-hinten"))],
     "figuren": [{"id": k, "sitzt": f"platz{i}"} for i, k in enumerate("abc")]}
szenerie("p26-zimmer", 1.6, **d)
sitzend("p26-zimmer", 1.6, "b", d, ruht={}, hoch={"mimik": "staunen"}, nass={"ausdruck": "enttaeuschung"}, zu={"ausdruck": "frustration"})
sitzend("p26-zimmer", 1.6, "a", d, ruht={}, schaut={"mimik": "brauen"})
sitzend("p26-zimmer", 1.6, "c", d, ruht={}, schaut={"mimik": "staunen"})

# Dinge im Eis
teile = {"p26-" + k: teil(k, 4) for k in ("server", "regal", "karteikasten", "schrank", "tresor")}
fertig(teile)

from koepfe import koepfe
koepfe(HIER, {"dutt": ("dutt",), "schirm": ("schirmmuetze",), "bommel": ("bommelmuetze",), "brille": ("runde-brille",), "haarbueschel": ("haarbueschel",), "schiebermuetze": ("schiebermuetze",), "bart": ("vollbart",), "schirmmuetze": ("schirmmuetze",), "pilzkopf": ("pilzkopf",), "cornrows": ("cornrows",), "wellen": ("lang-gewellt",)})
