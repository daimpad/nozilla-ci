"""Szenen und Figurenbilder für Paket 27 (Küche und Jahrmarkt).  Aufruf: python3 pakete/p27/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_themen import *
ruhe = lambda th=0, **k: pose(th, **dict(dict(mund="ruhig"), **k))

# 226 Toaster, 227 Zwiebel
figuren("p27-toaster", 2.5, 1.9, steht=ruhe(45), beugt=folge(ruhe(45), pose(45, augen="gross", brauen="hoch", mund="klein", lehne=9)), froh=folge(ruhe(45), pose(45, ("hoch", "hoch"), augen="froh", mund="lachen")),
    zweifelt=folge(ruhe(45), pose(45, ("haengend", "kinn"), augen="halb", brauen="skeptisch", mund="schief")))
w = [ruhe(45), pose(45, ("haengend", "zeigen_vorn"), mund="ruhig"), pose(45, ("haengend", "zeigen_vorn"), brauen="sorge", mund="gerade"), pose(45, ("haengend", "zeigen_vorn"), augen="halb", brauen="sorge", mund="welle"), pose(45, ("haende_brust", "haende_brust"), augen="kneifen", brauen="sorge", mund="welle"), pose(45, ("kopf", "kopf"), augen="kneifen", brauen="sorge", mund="lachen")]
figuren("p27-zwiebel", 3.1, 2.1, **{f"w{i}": folge(w[max(i - 1, 0)], w[i]) if i else w[0] for i in range(6)}, froh=folge(w[5], pose(45, ("haengend", "zeigen_vorn"), augen="froh", brauen="sorge", mund="lachen")))

# 235 Glücksrad: Person rechts vom Rad
hofft = pose(315, ("haende_brust", "haende_brust"), augen="gross", brauen="hoch", mund="klein", blick_y=-.4); jubelt = pose(315, ("hoch", "hoch"), augen="froh", mund="lachen")
figuren("p27-rad", 2.6, 1.9, steht=ruhe(315), hofft=folge(ruhe(315), hofft), jubelt=folge(hofft, jubelt, 6), sinkt=folge(jubelt, pose(315, aus="enttaeuschung"), 8))

# 237 Zerrspiegel: Person vor den Spiegeln und ihr Spiegelbild (blickt zu ihr)
def spiegel(name, th, l, r):
    um = lambda a, b: (a, b) if l else (b, a)
    s = ruhe(th); w1 = pose(th, um("haengend", "winken"), augen="froh"); st = pose(th, ("abwehr", "abwehr"), augen="gross", brauen="hoch", mund="staunen"); la = pose(th, ("haende_bauch", "haende_bauch"), augen="froh", mund="lachen")
    figuren(name, 2.6, 1.9, steht=s, winkt=folge(s, w1), staunt=folge(s, st), lacht=folge(s, la))
spiegel("p27-spiegel", 45, True, 0); spiegel("p27-bild", 0, False, 0)

# 238 Achterbahn: Oberkörper im Wagen
figuren("p27-bahn", 1.3, 1.4, faehrt=ruhe(90, arm_r="zeigen_vorn", arm_l="zeigen_vorn"), hoch=folge(ruhe(90), pose(90, ("hoch", "hoch"), augen="gross", brauen="hoch", mund="lachen")), bang=pose(90, ("abwehr", "abwehr"), augen="gross", brauen="hoch", mund="staunen", lehne=-6), froh=pose(90, ("hoch", "hoch"), augen="froh", mund="lachen"))

# 239 Greifautomat: Person am Steuerknüppel
g0 = pose(90, ("haengend", "zeigen_vorn"), mund="ruhig"); g1 = pose(90, ("haengend", "zeigen_vorn"), augen="gross", brauen="hoch", mund="klein", lehne=8)
figuren("p27-greifer", 2.4, 1.8, spielt=g0, gespannt=folge(g0, g1), jubelt=folge(g1, pose(45, ("hoch", "hoch"), augen="froh", mund="lachen")) , sinkt=folge(pose(45, ("hoch", "hoch"), augen="gross", mund="staunen"), pose(45, aus="enttaeuschung"), 8))

# 240 Kartenhaus: zwei halten den Atem an
for n, th, wer in (("a", 45, ()), ("b", 315, ("dutt",))):
    luft = pose(th, ("haende_brust", "haende_brust"), augen="gross", brauen="hoch", mund="gepresst", blick_y=-.4)
    figuren("p27-karten-" + n, 2.1, 1.7, wer, steht=ruhe(th), haelt=folge(ruhe(th), luft), schreck=folge(luft, pose(th, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="staunen")), atmet=folge(luft, pose(th, augen="zu", mund="o", kopf_dz=1.5)))

# 283 Kaffee als Treibstoff
szenerie("p27-kaffee", 2.2, buehne={"platte": [7, 5], "hoehe": 12}, dinge=[ding("tisch", .9, 1.4), ding("server", 4.7, .7)])
figuren("p27-tanker", 2.2, 1.6, steht=ruhe(0), daumen=folge(ruhe(0), pose(0, ("haengend", "daumen"), augen="froh")), schaut=folge(ruhe(45), pose(45, augen="gross", brauen="hoch", mund="klein", blick_y=-.3)), schreck=folge(ruhe(45), pose(45, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="staunen")))
teile = {f"p27-kaffee-{i}": bk._ding("kaffeemaschine", 4.4, {"kaffee": i / 6})[0].replace("nz-raster", "server-raster") for i in range(7)}
fertig(teile)
