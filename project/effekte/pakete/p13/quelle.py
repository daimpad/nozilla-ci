"""Figuren und Dinge für Paket 13 (Bibliothek, Dritte Orte, Musik). Aufruf im Hauptordner: python3 pakete/p13/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
import json, os, sys
from szenenbau import *
from figuren_flach import *
m = json.load(open(R + "/project/motive/ausleihe.json"))
schreibe(HIER, {"ausleihe": sz("ausleihe", {k: m[k] for k in ("ort", "figuren", "dinge", "kamera", "stimmung") if k in m}, 1.5)})
V = {}; b = {}
def P(name, *a, **k): V[name] = pose(*a, **k); b[name] = [V[name]]
def W(a, *ziele):
    for z in ziele: b[f"{a}>{z}"] = folge(V[a], V[z])
for t in (0, 45, 90, 135): P(f"steht{t}", t)
b["geht45"] = gang(45); b["geht135"] = gang(135)
# Treppe
P("freut135", 135, ("hoch", "hoch")); P("schaut135", 135, ("haengend", "zeigen_oben")); W("steht135", "freut135", "schaut135"); W("schaut135", "freut135")
# Ausleihe
P("stramm0", 0, mund="gerade"); P("meldet0", 0, ("haengend", "melden"), augen="froh", mund="lachen"); P("schielt0", 20, augen="gross", mund="klein"); P("zuckt0", 0, aus="schulterzucken"); W("stramm0", "meldet0", "schielt0"); W("schielt0", "zuckt0"); P("froh45", 45, augen="froh", mund="lachen"); b["gehtfroh45"] = gang(45, augen="froh", mund="lachen")
# Teppich
b["rollt45"] = gang(45, arm_l="zeigen_vorn", arm_r="zeigen_vorn", lehne=14); P("ab45", 45, ("zeigen_vorn", "zeigen_vorn"), lehne=14); P("laedt45", 45, ("hueften", "praesentieren"), augen="froh", mund="lachen"); W("ab45", "laedt45")
P("sitzt45", 45, ("haengend", "haengend"), beine="sitzen_hocker", mund="laecheln"); P("sitztfroh45", 45, ("haengend", "winken"), beine="sitzen_hocker", augen="froh", mund="lachen"); W("sitzt45", "sitztfroh45")
# Psst
P("ruft0", 0, ("haengend", "ruecken"), mund="gerade"); P("psst0", 0, ("haengend", "ruecken"), brauen="hoch", mund="o"); P("still0", 0, ("haengend", "ruecken"), augen="sanft", mund="laecheln")
# Bibliothek der Dinge
P("greift135", 135, ("zeigen_vorn", "zeigen_vorn")); W("steht135", "greift135"); P("legt45", 45, ("praesentieren", "praesentieren"), mund="lachen"); P("stolz45", 45, ("hueften", "hueften"), augen="froh", mund="lachen"); W("steht45", "legt45"); W("steht45", "stolz45")
b["zieht45"] = gang(45, arm_l="ruecken", arm_r="ruecken", lehne=14, augen="kneifen", mund="gepresst"); P("sitztjubel45", 45, ("hoch", "hoch"), beine="sitzen_hocker", augen="froh", mund="lachen"); W("sitzt45", "sitztjubel45")
# Bühne: Arme zeichnet effekte.js selbst
P("spielt0", 0, ("ruecken", "ruecken"), augen="zu", mund="laecheln"); P("wartet0", 20, ("ruecken", "ruecken"), blick_y=-.2, mund="klein", brauen="hoch"); P("jubel0", 0, ("ruecken", "ruecken"), augen="froh", mund="lachen")
for n in ("spielt0", "wartet0", "jubel0"): V["s" + n] = dict(V[n], beine="sitzen_hocker"); b["s" + n] = [V["s" + n]]
P("fragt45", 45, ("haengend", "haende_brust"), augen="gross", brauen="hoch", mund="staunen"); W("steht45", "fragt45")
# Spieldose
P("kurbelt90", 90, ("ruecken", "ruecken"), augen="froh", mund="laecheln")
lege_ab(HIER, "p13", b)
lege_ab(HIER, "p13-a", {n: b[n] for n in ("stramm0", "stramm0>schielt0", "schielt0>zuckt0", "steht135", "geht135", "sitzt45", "sitzt45>sitztfroh45", "sspielt0", "swartet0", "sjubel0", "steht45")}, ("afro",))
lege_ab(HIER, "p13-b", {n: b[n] for n in ("stramm0", "stramm0>schielt0", "schielt0>zuckt0", "spielt0", "wartet0", "jubel0")}, ("vollbart",))
lege_ab(HIER, "p13-c", {n: b[n] for n in ("stramm0", "stramm0>meldet0", "froh45", "gehtfroh45")}, ("runde-brille",))
teile(HIER, "p13", {"laterne": ("laterne", 6, None, False), "tisch": ("tisch", 6, None, False)})
