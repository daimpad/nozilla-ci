"""Szenen für Paket 3 (Linie, Lupe, Ordnung) aus nozilla-ci. Aufruf im Hauptordner: python3 pakete/p3/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *

T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
z, m, spur = {}, {}, {}

# 7 Faden ziehen: Rathaus auf freier Platte, dazu der Gang der Figur (auch für 53)
z["p3-rathaus"] = sz("p3-rathaus", {"buehne": {"platte": [10, 8], "hoehe": 12}, "dinge": [{"id": "rathaus", "ding": "rathaus", "ort": [0.6, 0.8, 0]}],
    "figuren": [], "kamera": T}, 1.2)
GANG = {"buehne": {"platte": [14, 5], "hoehe": 12}, "bilder": 200, "dinge": [], "kamera": T,
    "figuren": [{"id": "a", "ort": [1.6, 2.6], "theta": 45, "spur": [{"bewegung": "losgehen", "ab": 10}, {"bewegung": "gehen", "ab": 20, "schleifen": 6}, {"bewegung": "anhalten", "ab": 164}]}]}
sz("p3-gang", GANG, 1.2)
g = bk.Szene(f"{SZ}/p3-gang.json")
spur["p3-gang"] = [gruppe(g.bild(i, "p3-gang"), "a")[0] for i in [*range(10, 44), *range(164, 180)]]
m["p3-gang"] = {"orte": [list(g.fussort("a", i)) for i in [*range(10, 45), *range(164, 180)]], "s": 2.4}

# 24 Verschwindende Dinge: Wohnzimmer, Figur mit offenen, geschlossenen und erstaunten Augen
for k, e in (("", {}), ("-zu", {"mimik": "zu"}), ("-staunt", {"mimik": "staunen"})):
    s = sz("p3-zimmer" + k, {"ort": "wohnzimmer", "figuren": [{"id": "a", "ort": [4.6, 4.0], "theta": 0, **e}], "kamera": T}, 1.7)
    if k: spur["p3-zimmer" + k] = gruppe(s, "a")
    else: z["p3-zimmer"] = s

# 41 Schieberegler
z["p3-sitzung"] = sz("p3-sitzung", {"ort": "sitzungsraum", "figuren": [], "kamera": T}, 1.5)

# 52 Daumenabdruck: kleine Häuser und Bäume
teile = {"p3-" + k: teil(k, 4) for k in ("wohnhaus", "baum-klein")}
schreibe(HIER, z, m, spur, teile)
print(m["p3-gang"]["orte"][0], m["p3-gang"]["orte"][34], m["p3-gang"]["orte"][-1], {k: len(v) // 1024 for k, v in z.items()}, {k: sum(map(len, v)) // 1024 for k, v in spur.items()})
