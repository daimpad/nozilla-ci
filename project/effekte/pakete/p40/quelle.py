"""Figuren für Paket 40 (Küche und Tisch). Aufruf im Hauptordner: python3 pakete/p40/quelle.py

Die Szenen zeichnet effekte.js selbst. Von hier kommen die Körper aus nozilla-ci: ohne Arme, auf Wunsch
ohne Beine. Arme und Beine setzt effekte.js im Bild an, damit keine Hand danebengreift."""
import json, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from figuren_flach import *

A = BW.A; KO = A.KO
O = dict(beine={"links": [(-8.5, 0, 24), (-8.5, 0, 22), (-8.5, 0, 22)], "rechts": [(8.5, 0, 24), (8.5, 0, 22), (8.5, 0, 22)], "hebung": 0, "hocker": False})
MIENE = {
    "ruhig": {}, "ernst": dict(mund="gerade"), "froh": dict(augen="froh", mund="lachen"),
    "staunt": dict(augen="gross", brauen="hoch", mund="staunen"), "sorge": dict(brauen="sorge", mund="welle"),
    "muehe": dict(augen="kneifen", mund="gepresst"), "rauf": dict(blick_y=-.7, brauen="hoch", mund="o"),
    "runter": dict(blick_y=.7, mund="gerade"), "sagt": dict(mund="sprechen"), "zweifel": dict(brauen="skeptisch", mund="schief"),
    "zu": dict(augen="zu", mund="laecheln"), "links": dict(blick=-.6, mund="gerade"), "rechts": dict(blick=.6, mund="gerade"),
}
def _hinten(*a): return "hinten"
def haltung(name):
    """90froh: Richtung und Miene, davor L ohne Beine, G gehend (12 Bilder)"""
    art = name[0] if name[0] in "LG" else ""; r = name[len(art):]; th = int("".join(c for c in r if c.isdigit())); mi = dict(MIENE[r[len(str(th)):] or "ruhig"])
    if "rauf" in name and th in (45, 90): mi["neigung"] = -16
    if "runter" in name and th in (45, 90): mi["neigung"] = 14
    if art == "G": return gang(th, **mi)
    return [pose(th, **mi, **(O if art == "L" else {}))]
def koerper(kennung, namen, wer=()):
    alt = A._lage, KO.STUMMEL; A._lage, KO.STUMMEL = _hinten, 1e9        # ein Arm hinter dem Körper fällt damit weg
    try: lege_ab(HIER, kennung, {n: [dict(t, arm_l="haengend", arm_r="haengend") for t in haltung(n)] for n in namen.split()}, wer)
    finally: A._lage, KO.STUMMEL = alt

if __name__ == "__main__":
    schreibe(HIER, {})
    k = bk.KF * 3
    schuh = {str(t): [[round(x * k, 1), round(y * k, 1)] for x, y in BW.B.schuhform(t)] for t in (0, 45, 90)}
    with open(HIER + "/szenen.js", "a") as d: d.write("Object.assign(MASS," + json.dumps({"p40-schuh": schuh}) + ");\n")
    koerper("p40", "0froh 0muehe 0rechts 0ruhig 0runter 0sorge 0staunt 0zu 45ernst 45froh 45muehe 45runter 45sagt 45staunt 45zweifel L45ernst L45froh L45muehe L45ruhig L45sorge L45staunt L45zweifel", ())
    koerper("p40-a", "0froh 0links 0muehe 0rechts 0runter 0sorge 0staunt 45ernst 45froh 45runter 45sagt 45staunt 45zweifel G90froh", ("dutt",))
    koerper("p40-b", "0froh 0links 0muehe 0rechts 0ruhig 0runter 0sorge 0staunt 45ernst 45froh 90ernst 90froh 90zu G90froh G90muehe G90ruhig L0links L0sorge L45ernst L45muehe L45ruhig L45sorge L45staunt L45zweifel L90muehe", ("vollbart",))
    koerper("p40-c", "0froh 45ernst 45froh 45muehe 45ruhig 45sorge 45staunt 45zu 45zweifel", ("runde-brille",))
