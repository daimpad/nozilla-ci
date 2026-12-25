"""Szenen, die jedes Paket benutzen darf: python3 kern/quelle.py (aus dem Hauptordner)"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from szenenbau import *
T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
nah = lambda *m: [{"bild": 0, "stufe": "halbtotale", "motive": list(m)}]
tal = json.load(open(R + "/project/motive/tal.json", encoding="utf-8"))
z = {
    "keller": sz("keller", {"ort": "keller", "stimmung": "dunkel", "ohne": ["karton3", "akten", "werkzeugkiste"],
        "dinge": [{"id": "truhe", "ding": "truhe", "ort": [4.7, 2.0, 0], "zustand": "gehoben"}],
        "figuren": [{"id": "a", "ort": [2.6, 4.0], "theta": 0, "ausdruck": "ueberraschung"}], "kamera": nah("a", "truhe")}),
    "server": sz("server", {"buehne": {"platte": [5, 5], "hoehe": 12}, "dinge": [{"id": "server", "ding": "server", "ort": [2, 2, 0]}],
        "figuren": [], "kamera": nah("server")}),
    "buero": sz("buero", {"ort": "buero", "dinge": [{"id": "bildschirm", "zustand": "an"}], "figuren": [{"id": "a", "sitzt": "stuhl"}], "kamera": T}, 1.6),
    "quartier": sz("quartier", {"ort": "quartier", "figuren": [], "kamera": T}, 1.5),
    "tal": sz("tal", {k: tal[k] for k in ("ort", "dinge", "figuren", "kamera") if k in tal}),
}
teile = {k: teil(k, bk.S0 * 2) for k in ("akten", "umschlag", "telefon", "kalender", "ordner", "tasse", "buch", "laptop", "karton", "klemmbrett", "uhr", "pflanze")}
schreibe(HIER, z, teile=teile)
# Der Kern legt SZENEN und TEILE an, die Pakete ergänzen sie
p = HIER + "/szenen.js"; t = open(p, encoding="utf-8").read()
for n in ("SZENEN", "TEILE"): t = re.sub(rf"^Object\.assign\({n},(.*)\);$", rf"const {n}=\1;", t, flags=re.M)
open(p, "w", encoding="utf-8").write(t)
