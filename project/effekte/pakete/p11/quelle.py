"""Figuren und Dinge für Paket 11 (Open Data, Open Access, Open Science). Aufruf im Hauptordner: python3 pakete/p11/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from figuren_flach import *
schreibe(HIER, {})

RUH = ("haengend", "haengend"); V = {}
def P(name, *a, **k): V[name] = pose(*a, **k)
for t in (0, 45, 90): P(f"steht{t}", t)
P("freut0", 0, ("hoch", "hoch"), augen="froh", mund="lachen"); P("staunt0", 0, ("haende_brust", "haende_brust"), augen="gross", brauen="hoch", mund="staunen")
P("zuckt0", 0, aus="schulterzucken"); P("muede0", 0, aus="enttaeuschung"); P("froh0", 0, augen="froh", mund="lachen")
P("staunt45", 45, aus="ueberraschung"); P("freut45", 45, ("hoch", "hoch"), augen="froh", mund="lachen"); P("schlapp45", 45, aus="enttaeuschung")
P("denkt45", 45, ("haengend", "kinn"), brauen="skeptisch", mund="schief", blick_y=.3); P("zeigt45", 45, ("haengend", "zeigen_vorn"), mund="lachen", augen="froh")
P("hustet45", 45, ("haengend", "kinn"), augen="kneifen", mund="staunen", neigung=8); P("misst45", 45, ("haengend", "praesentieren"))
P("erklaert45", 45, ("gestik_tief", "praesentieren"), mund="sprechen"); P("zeigt0", 0, ("haengend", "zeigen_seite"), mund="sprechen"); P("greift135", 135, ("haengend", "zeigen_vorn")); P("winkt45", 45, ("haengend", "melden"), mund="lachen")
P("greift0", 0, ("haengend", "zeigen_unten"), blick_y=.5); P("wirft0", 0, ("haengend", "zeigen_seite"), mund="lachen"); P("haelt0", 0, ("unterarme_vor", "unterarme_vor"), blick_y=.5)
P("schlaegt0", 0, ("unterarme_vor", "erklaeren"), blick_y=.4); P("schlaegtb0", 0, ("erklaeren", "unterarme_vor"), blick_y=.4); P("liest0", 0, ("haende_brust", "haende_brust"), blick_y=.7, mund="klein", brauen="hoch")
P("kneift0", 0, ("ohr", "ohr"), augen="kneifen", mund="welle"); P("praesent0", 0, ("praesentieren", "praesentieren"), augen="froh", mund="lachen"); P("skeptisch0", 0, ("haengend", "kinn"), brauen="skeptisch", mund="schief")
b = {n: [t] for n, t in V.items()}
def W(a, *ziele):
    for z in ziele: b[f"{a}>{z}"] = folge(V[a], V[z])
W("steht0", "freut0", "staunt0", "zuckt0", "greift0", "haelt0", "wirft0", "praesent0", "skeptisch0", "liest0", "kneift0"); W("staunt0", "zuckt0", "freut0"); W("haelt0", "schlaegt0", "schlaegtb0", "steht0"); W("greift0", "staunt0", "froh0")
W("steht45", "denkt45", "staunt45", "freut45", "misst45", "zeigt45"); W("freut45", "staunt45"); W("staunt45", "hustet45", "schlapp45"); W("hustet45", "schlapp45"); W("denkt45", "zeigt45", "steht45")
for t in (45, 135): b[f"geht{t}"] = gang(t)
b["steht135"] = [pose(135)]; b["steht135>greift135"] = folge(pose(135), V["greift135"])
lege_ab(HIER, "p11", b)
kopf = {"p11-l": ("lockenmaehne",), "p11-m": ("runde-brille",), "p11-k": ("kochmuetze",)}
W2 = {n: b[n] for n in ("steht0", "haelt0", "haelt0>schlaegt0", "haelt0>schlaegtb0", "liest0", "steht0>liest0", "froh0", "kneift0", "steht0>kneift0")}
for k in ("p11-l", "p11-m"): lege_ab(HIER, k, W2, kopf[k])
lege_ab(HIER, "p11-k", {n: b[n] for n in ("steht0", "steht0>greift0", "steht0>wirft0", "steht0>haelt0", "steht0>praesent0", "steht0>staunt0", "staunt0>zuckt0")}, kopf["p11-k"])

teile(HIER, "p11", {"tresor": ("tresor", 7, "offen", False), "baum": ("baum-gross", 3.5, None, False), "tafel": ("tafel", 3.6, "beschrieben", False)})
