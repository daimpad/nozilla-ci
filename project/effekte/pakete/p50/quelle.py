"""Figuren für Paket 50 (Kamerafahrt im Stillstand). Aufruf im Hauptordner: python3 project/effekte/pakete/p50/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe
import re
# Der Goldfisch kommt aus der Vorlage der Fabelwesen, ohne sein Becken
fisch = re.sub(r"^<svg[^>]*><title>.*?</title>|</svg>\s*$", "", open(HIER + "/../../../assets/wesen/fassungen/goldfisch-verfeinert.svg", encoding="utf-8").read())
naht = fisch.index('<path d="M-10,-28')
schreibe(HIER, {}, teile={"p50-fisch": fisch[naht:]})
koepfe(HIER, {n: (n,) for n in ("dutt", "runde-brille", "lockenmaehne", "bommelmuetze")})
