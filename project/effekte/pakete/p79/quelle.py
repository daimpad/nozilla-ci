"""Hund für Paket 79 (Tiere, Schaufenster, Haushalt).  Aufruf: python3 project/effekte/pakete/p79/quelle.py"""
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HIER + "/../../kern", HIER + "/../p46"]
from hund import hund
from szenenbau import schreibe

# Lauf in 24 Bildern je Durchlauf, Stand mit drei Stellungen des Schwanzes
bild = {}
for i in range(24):
    bild[f"rennt-{i}"] = hund("froh", (i / 24, "galopp"), 10 * math.sin(i / 12 * math.pi))
    bild[f"bringt-{i}"] = hund("offen", (i / 24, "galopp"), 8 * math.sin(i / 12 * math.pi), .95)
    bild[f"traegt-{i}"] = hund("offen", (i / 24, "trab"), 5 * math.sin(i / 6 * math.pi), .95)
for i, a in enumerate((-14, 0, 14)):
    bild[f"haelt-{i}"] = hund("offen", None, a, .95)
    for m in ("offen", "zu", "froh", "staunt"): bild[f"steht-{m}-{i}"] = hund(m, None, a)
schreibe(HIER, {}, teile={"p79-" + k: v for k, v in bild.items()})
