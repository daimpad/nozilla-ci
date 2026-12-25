"""Figuren und Dinge für Paket 12 (Open Source und Open Hardware). Aufruf im Hauptordner: python3 pakete/p12/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from figuren_flach import *
schreibe(HIER, {})
RUH = ("haengend", "haengend"); V = {}; b = {}
def P(name, *a, **k): V[name] = pose(*a, **k); b[name] = [V[name]]
def W(a, *ziele):
    for z in ziele: b[f"{a}>{z}"] = folge(V[a], V[z])
for t in (0, 45, 90): P(f"steht{t}", t)
P("freut0", 0, ("hoch", "hoch"), augen="froh", mund="lachen"); P("freut45", 45, ("hoch", "hoch"), augen="froh", mund="lachen")
P("ruehrt0", 0, ("haengend", "unterarme_vor"), blick_y=.5); P("kostet0", 0, ("haengend", "kinn"), augen="zu", mund="o"); P("denkt0", 0, ("haengend", "kinn"), brauen="skeptisch", mund="schief", blick_y=-.5)
P("zeigt0", 0, ("haengend", "zeigen_oben"), mund="lachen"); P("wirft45", 45, ("haengend", "zeigen_vorn"), mund="lachen"); P("salzt0", 0, ("haengend", "zeigen_vorn"), blick_y=.5); P("praesent0", 0, ("praesentieren", "praesentieren"), augen="froh", mund="lachen")
W("steht0", "ruehrt0", "zeigt0", "freut0"); W("ruehrt0", "kostet0", "praesent0"); W("kostet0", "denkt0", "freut0"); W("denkt0", "zeigt0"); W("zeigt0", "ruehrt0"); W("steht45", "wirft45", "freut45")
# Turm: hocken und festhalten
P("haelt90", 90, ("zeigen_vorn", "zeigen_vorn"), beine="sitzen_hocker", lehne=16, brauen="sorge", mund="gepresst"); P("stemmt90", 90, ("zeigen_vorn", "zeigen_vorn"), beine="sitzen_hocker", lehne=24, augen="kneifen", mund="welle"); P("schaut90", 90, ("zeigen_vorn", "zeigen_vorn"), beine="sitzen_hocker", lehne=12, augen="gross", brauen="hoch", mund="staunen", blick_y=-.7)
W("haelt90", "stemmt90", "schaut90"); W("schaut90", "stemmt90"); W("stemmt90", "haelt90")
# Schraube: Werkzeug ansetzen, enttäuscht, zeichnen
P("setzt90", 90, ("haengend", "zeigen_vorn"), blick_y=-.2); P("dreht90", 90, ("zeigen_vorn", "zeigen_vorn"), augen="kneifen", mund="gepresst", lehne=8); P("zuckt45", 45, aus="schulterzucken"); P("denkt45", 45, ("haengend", "kinn"), brauen="skeptisch", mund="schief", blick_y=-.4); P("zeichnet45", 45, ("haengend", "praesentieren"), blick_y=.2, mund="klein")
W("steht90", "setzt90", "dreht90"); W("steht45", "zuckt45", "denkt45", "zeichnet45"); W("denkt45", "zeichnet45")
# Rad: enthüllen, stolz, schieben, umsehen
P("zieht45", 45, ("haengend", "zeigen_seite"), augen="froh", mund="lachen"); P("stolz45", 45, ("hueften", "hueften"), augen="froh", mund="lachen"); P("schiebt90", 90, ("zeigen_vorn", "zeigen_vorn"), lehne=14, augen="kneifen", mund="gepresst", beine="kontakt_l"); P("sieht45", 45, augen="gross", brauen="hoch", mund="klein"); P("zuckt0", 0, aus="schulterzucken")
W("steht45", "zieht45", "sieht45"); W("zieht45", "stolz45"); W("stolz45", "sieht45"); W("steht90", "schiebt90"); W("sieht45", "zuckt45"); W("steht0", "zuckt0")
P("winkt45", 45, ("haengend", "winken"), augen="froh", mund="lachen"); P("winktb45", 45, ("haengend", "melden"), augen="froh", mund="lachen"); W("steht45", "winkt45"); W("winkt45", "winktb45"); b["geht45"] = gang(45)
lege_ab(HIER, "p12", b)
ab = {n: b[n] for n in ("steht45", "steht45>wirft45", "steht45>freut45")}
lege_ab(HIER, "p12-a", ab, ("afro",)); lege_ab(HIER, "p12-b", ab, ("vollbart",))
lege_ab(HIER, "p12-c", {n: b[n] for n in ("steht45", "steht45>winkt45", "winkt45>winktb45")}, ("werkzeugguertel",))
teile(HIER, "p12", {"stuhl": ("stuhl", 7.2, None, False), "baum": ("baum-gross", 3.5, None, False), "zaun": ("zaun", 3.6, None, False), "lampe": ("stehlampe", 8, None, False)})
