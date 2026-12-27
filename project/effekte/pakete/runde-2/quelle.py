"""Szenen der zweiten Runde: python3 pakete/runde-2/quelle.py (aus dem Hauptordner)"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe
T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
nah = lambda *m: [{"bild": 0, "stufe": "halbtotale", "motive": list(m)}]
buehne = lambda a, b: {"platte": [a, b], "hoehe": 12}
z, m = {}, {}
def szenerie(name, d, tot=1, s=None):
    z[name] = sz(name, d, tot); m[name] = mass(name, s or tot)
# Datenflut: Büro aus dem Kern, hier nur seine Grundflächen
sz("buero", {"ort": "buero", "dinge": [{"id": "bildschirm", "zustand": "an"}], "figuren": [{"id": "a", "sitzt": "stuhl"}], "kamera": T}, 1.6)
m["buero"] = mass("buero", 1.6); m["buero"]["figur"] = m["buero"]["figuren"]["a"]
# Röntgenblick: Keller im Hellen; die Stufe halbtotale vergrößert auf 2
szenerie("lager", {"ort": "keller", "ohne": ["akten", "werkzeugkiste", "karton3"],
    "dinge": [{"id": "truhe", "ding": "truhe", "ort": [4.9, 3.2, 0], "zustand": "zu"}], "figuren": [], "kamera": nah("schrank", "truhe", "karton2")}, 1, 2)
# Riesenstempel
szenerie("platz", {"buehne": buehne(8, 8), "dinge": [
    {"id": "d1", "ding": "pflanze", "ort": [0.5, 6.9, 0]}, {"id": "d2", "ding": "karton", "ort": [5.8, 0.8, 0]}, {"id": "d3", "ding": "server", "ort": [0.8, 2.2, 0]},
    {"id": "d4", "ding": "papierkorb", "ort": [6.4, 3.4, 0]}, {"id": "d5", "ding": "tisch", "ort": [2.6, 0.6, 0]}, {"id": "d6", "ding": "laptop", "ort": [2.9, 0.7, 24]}],
    "figuren": [{"id": "a", "ort": [3.2, 6.9], "theta": 45, "mimik": "staunen"}], "kamera": T}, 1.5)
# Falltür, die Figur einmal erstaunt und einmal ruhig
klappe = {"buehne": buehne(7, 6), "dinge": [{"id": "server", "ding": "server", "ort": [3.6, 2.2, 0]}], "kamera": T}
szenerie("klappe", {**klappe, "figuren": [{"id": "a", "ort": [1.8, 4.4], "theta": 0, "mimik": "staunen", "geste": "schulterzucken"}]}, 1.8)
z["klappe-ruhig"] = sz("klappe-ruhig", {**klappe, "figuren": [{"id": "a", "ort": [1.8, 4.4], "theta": 0}]}, 1.8)
z["buero-dunkel"] = sz("buero-dunkel", {"ort": "buero", "stimmung": "dunkel", "figuren": [{"id": "a", "sitzt": "stuhl"}], "kamera": T}, 1.6)
szenerie("korb", {"buehne": buehne(4, 4), "dinge": [{"id": "korb", "ding": "papierkorb", "ort": [1.6, 1.6, 0]}], "figuren": [], "kamera": T}, 2.6)
z["leinwand"] = sz("leinwand", {"buehne": buehne(6, 6), "dinge": [{"id": "lw", "ding": "leinwand", "ort": [1.2, 1.8, 0], "zustand": "leer"}],
    "figuren": [{"id": "a", "ort": [2.6, 5.0], "theta": 0, "geste": "praesentieren"}], "kamera": nah("lw", "a")})
# Einfrieren: ein Doppelschritt der Figur
z["lauf"] = sz("lauf", {"buehne": buehne(10, 5), "bilder": 160, "dinge": [], "figuren": [{"id": "a", "ort": [1.6, 2.6], "theta": 45, "spur": [
    {"bewegung": "losgehen", "ab": 10}, {"bewegung": "gehen", "ab": 20, "schleifen": 5}, {"bewegung": "anhalten", "ab": 140}]}], "kamera": T}, 1.5)
s = bk.Szene(f"{SZ}/lauf.json")
schreibe(HIER, z, mass=m, spur={"lauf": [gruppe(s.bild(i, "lauf"), "a")[0] for i in range(20, 44)]})
# Aussehen der Person unter dem Riesenstempel, Fassung verboten
koepfe(HIER, {"seitenscheitel": ("seitenscheitel",)})
