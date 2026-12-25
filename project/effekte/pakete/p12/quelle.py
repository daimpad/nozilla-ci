"""Dinge und Köpfe für Paket 12 (Open Source und Open Hardware). Aufruf im Hauptordner: python3 pakete/p12/quelle.py

Die Personen zeichnet effekte.js mit MENSCH; hier stehen nur die Dinge und die Merkmale der Köpfe.
"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from figuren_flach import teile
from koepfe import koepfe
schreibe(HIER, {})
teile(HIER, "p12", {"stuhl": ("stuhl", 4.3, None, False)})
koepfe(HIER, {"afro": ("afro",), "bart": ("vollbart",)})
