"""Köpfe und Hund für Paket 46 (Daten, KI, Geräte).  Aufruf: python3 project/effekte/pakete/p46/quelle.py"""
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from hund import hund
from koepfe import koepfe
from szenenbau import schreibe

# Hund: Lauf in 24 Bildern je Durchlauf, Stand mit fünf Stellungen des Schwanzes
bild = {}
for m in ("froh", "zu"):
    for i in range(24): bild[f"rennt-{m}-{i}"] = hund(m, (i / 24, "galopp"), 10 * math.sin(i / 12 * math.pi))
for m in ("offen", "zu"):
    for i in range(24): bild[f"traegt-{m}-{i}"] = hund(m, (i / 24, "trab"), 5 * math.sin(i / 6 * math.pi), .95)
    for i, a in enumerate((-16, -8, 0, 8, 16)): bild[f"haelt-{m}-{i}"] = hund(m, None, a, .95)
for m in ("offen", "zu", "froh", "staunt"):
    for i, a in enumerate((-16, -8, 0, 8, 16)): bild[f"steht-{m}-{i}"] = hund(m, None, a)
schreibe(HIER, {}, teile={"p46-" + k: v for k, v in bild.items()})
koepfe(HIER, {"stirnband": ("stirnband",), "dutt": ("dutt",), "haarbueschel": ("haarbueschel",), "schirm": ("schirmmuetze",), "bommel": ("bommelmuetze",), "locken": ("locken-kurz",), "zopf": ("ein-zopf-vorn",), "brille": ("runde-brille",)})
