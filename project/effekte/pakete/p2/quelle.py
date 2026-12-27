"""Szenen und Köpfe für Paket 2 (Bildschirm, Fenster, Eingabe).  Aufruf: python3 pakete/p2/quelle.py

Die Figuren zeichnet effekte.js selbst mit MENSCH (kern/mensch.js); hier entstehen nur die Szenen und die Köpfe.
"""
import json, os, re, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe

z, m = {}, {}
buehne = lambda a, b: {"platte": [a, b], "hoehe": 12}
voll = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
def szenerie(name, tot, **d):
    z["p2-" + name] = sz("p2-" + name, dict({"kamera": voll, "figuren": []}, **d), tot); m["p2-" + name] = mass("p2-" + name, tot)

# 1 Rückgängig: Tisch mit Tasse, Akten, Laptop
szenerie("tisch", 1.75, buehne=buehne(8, 6), dinge=[
    {"id": "tisch", "ding": "tisch", "ort": [2.6, 1.2, 0]}, {"id": "pflanze", "ding": "pflanze", "ort": [6.4, 0.7, 0]}])

# 23 Alle Bildschirme schauen
dreh = lambda did, r, l, zz=0, **k: dict({"id": did, "ding": did.rstrip("0123456789"), "ort": [r, l, zz]}, **k)
szenerie("augen", 1.8, buehne=buehne(7, 9), dinge=[
    dreh("tisch1", 1.0, 0.4), dreh("bildschirm1", 1.7, 0.45, 24), dreh("leinwand", 0.6, 2.4), dreh("tisch2", 0.6, 5.0), dreh("laptop1", 1.4, 5.1, 24),
    dreh("tisch3", 0.8, 7.2), dreh("bildschirm2", 1.6, 7.25, 24)])

# 25 Passwort-Türsteher
szenerie("tuer", 1.9, buehne=buehne(7, 6), dinge=[dreh("eingangstuer", 1.0, 2.1)])

# 45 Riesiges Suchfeld
szenerie("treffer", 1.6, buehne=buehne(9, 7), dinge=[])

# 60 Update zur Unzeit
szenerie("strasse", 1.5, ort="strasse", ohne=["laterne1", "laterne2", "bank"], kamera=[{"bild": 0, "stufe": "halbtotale", "motive": ["a", "b"]}],
         figuren=[{"id": "a", "ort": [4.6, 5.9], "theta": 45}, {"id": "b", "ort": [6.9, 5.0], "theta": 315}])

t = {k: teil(k) for k in ("waage", "fahrrad", "koffer", "traktor", "waschmaschine")}
t["p2-hocker"] = teil("hocker")
def wesen(name):  # Vorlage eines Fabelwesens aus scripts/build-wesen.py, Füße bei (0, 0)
    import importlib.util
    s = importlib.util.spec_from_file_location("build_wesen", os.path.join(HIER, "../../../../scripts/build-wesen.py")); w = importlib.util.module_from_spec(s); sys.path.insert(0, os.path.join(HIER, "../../../../scripts")); s.loader.exec_module(w)
    return getattr(w, name)()[0]
t["p2-hase"] = wesen("angsthase")

schreibe(HIER, z, m, {}, t)
koepfe(HIER, {"afro": ("afro",), "brille": ("runde-brille",), "dutt": ("dutt",), "glatze": ("halbglatze",)})
