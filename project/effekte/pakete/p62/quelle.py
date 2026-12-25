"""Szenen und Köpfe für Paket 62 (Szenenwechsel und Effekte).  Aufruf: python3 project/effekte/pakete/p62/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe
T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
# Schneekugel: dasselbe Büro, nach dem Schütteln steht alles woanders. Am Tisch sitzt die Pflanze, in ihrer Ecke steht die Person
z = {"p62-buero": sz("p62-buero", {"ort": "buero", "ohne": ["regal", "pinnwand", "pflanze", "akten"],
    "dinge": [{"id": "bildschirm", "zustand": "an"}, {"id": "brett", "ding": "pinnwand", "ort": [0.3, 0.7, 0]}, {"id": "schrank", "ding": "regal", "ort": [0.3, 3.0, 0]},
              {"id": "topf", "ding": "pflanze", "ort": [3.55, 4.05, 15]}, {"id": "stapel", "ding": "akten", "ort": [6.3, 5.6, 0]}],
    "figuren": [{"id": "a", "ort": [7.0, 1.0], "theta": 0, "ausdruck": "ueberraschung"}], "kamera": T}, 1.6)}
schreibe(HIER, z)
koepfe(HIER, {"brille": ("runde-brille",), "dutt": ("dutt",), "locken": ("locken-kurz",), "kappe": ("schirmmuetze",), "schwanz": ("pferdeschwanz",), "bart": ("vollbart",), "zoepfe": ("zwei-flechtzoepfe",), "bob": ("bob-mit-pony",), "knoten": ("zwei-knoten",), "beanie": ("beanie",)})
