"""Szenen für Paket 25 (Blatt, Rahmen, Spiel). Die Figuren rechnet kern/mensch.js.  Aufruf: python3 pakete/p25/quelle.py [übersicht.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_folge import *
from koepfe import koepfe
z, m, sp = {}, {}, {}
voll = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
def szenerie(name, tot, **d):
    z["p25-" + name] = sz("p25-" + name, dict({"kamera": voll, "figuren": []}, **d), tot); m["p25-" + name] = mass("p25-" + name, tot)

# 307 Durchgestrichen
buehne = lambda a, b: {"platte": [a, b], "hoehe": 12}
szenerie("falsch", 2.0, buehne=buehne(7, 6), dinge=[{"id": "tisch", "ding": "tisch", "ort": [2.2, 1.0, 0]}, {"id": "akten1", "ding": "akten", "ort": [2.4, 1.2, 24]}, {"id": "akten2", "ding": "akten", "ort": [3.3, 1.2, 24]},
    {"id": "akten5", "ding": "akten", "ort": [2.4, 1.2, 39]}, {"id": "akten6", "ding": "akten", "ort": [2.4, 1.2, 54]}, {"id": "akten3", "ding": "akten", "ort": [5.6, 2.9, 0]}, {"id": "akten7", "ding": "akten", "ort": [5.6, 2.9, 15]}, {"id": "akten4", "ding": "akten", "ort": [1.2, 4.2, 0]}],
    figuren=[{"id": "a", "ort": [3.8, 3.9], "theta": 0, "ausdruck": "ueberforderung"}])
szenerie("richtig", 2.0, buehne=buehne(7, 6), dinge=[{"id": "tisch", "ding": "tisch", "ort": [2.2, 1.0, 0]}, {"id": "bildschirm", "ding": "bildschirm", "zustand": "erledigt", "ort": [3.0, 1.1, 24]}, {"id": "pflanze", "ding": "pflanze", "ort": [5.6, 0.8, 0]}],
    figuren=[{"id": "a", "ort": [3.8, 3.9], "theta": 0, "ausdruck": "freude"}])

# 308 Randnotiz
szenerie("tueren", 1.6, buehne=buehne(9, 7), dinge=[{"id": "tuer1", "ding": "eingangstuer", "ort": [0.8, 1.0, 0]}, {"id": "tuer2", "ding": "eingangstuer", "ort": [0.8, 4.4, 0]}])
z["p25-tueren-offen"] = sz("p25-tueren-offen", {"kamera": voll, "figuren": [], "buehne": buehne(9, 7), "dinge": [{"id": "tuer2", "ding": "eingangstuer", "zustand": "offen", "ort": [0.8, 4.4, 0]}]}, 1.6)

# 309 Büroklammer
szenerie("wohnen", 1.7, ort="wohnzimmer", ohne=["couchtisch"]); szenerie("amt", 1.6, ort="amt")

t = {k: teil(k) for k in ("eingangstuer", "stuhl", "stempel", "wohnhaus", "baum-klein", "bildschirm", "tisch")}
ablage(HIER, z, m, sp, t, sys.argv[1] if len(sys.argv) > 1 else None)
koepfe(HIER, {"locken": ("locken-kurz",), "schnauzer": ("schnauzer",)})
