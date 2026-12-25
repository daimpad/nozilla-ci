"""Szenen, Dinge und Köpfe für Paket 14 (Hackathons, Plattformen, Web).  Aufruf: python3 pakete/p14/quelle.py

Die Personen zeichnet effekte.js mit MENSCH; hier stehen nur die Bühnen, drei Dinge und die Merkmale der Köpfe.
"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe

z, m = {}, {}
voll = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
def szenerie(name, tot, **d):
    z["p14-" + name] = sz("p14-" + name, dict({"kamera": voll, "figuren": []}, **d), tot); m["p14-" + name] = mass("p14-" + name, tot)

# 83 Uhr frisst Pizza
szenerie("uhr", 1.7, buehne={"platte": [9, 6], "hoehe": 12}, dinge=[{"id": "tisch", "ding": "tisch", "ort": [5.6, 0.9, 0]}])
# 84 Prototyp am Montag
szenerie("montag", 1.85, buehne={"platte": [7, 6], "hoehe": 12}, dinge=[{"id": "tisch", "ding": "tisch", "ort": [2.5, 2.3, 0]}])

schreibe(HIER, z, m, {}, {k: teil(k) for k in ("waage", "koffer", "waschmaschine")})
koepfe(HIER, {"helm": ("bauhelm",), "dutt": ("dutt",), "afro": ("afro",), "lang": ("lang-mittelscheitel",), "brille": ("runde-brille",)})
