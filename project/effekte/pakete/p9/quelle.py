"""Figurenbilder für Paket 9 (Beteiligung) aus nozilla-ci. Aufruf im Hauptordner: python3 pakete/p9/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from posen import *

schreibe(HIER, {}, teile={})
b = Bib(); H = "haengend"; V = "zeigen_vorn"
froh = dict(augen="froh", mund="lachen"); sorge = dict(augen="gross", brauen="sorge", mund="welle")
b.neu("geht", gang(90)); b.neu("schaut", [pose(t) for t in (0, 45, 90, 135, 180, 225, 270, 315)])
# 67 Megafon verkehrt herum: rufen, sprechen
halt = ([(18, .5, 42), (12, 1.05, 52)], [(18, .5, 40), (12, 1.0, 50)])
b.neu("ruft", [pose(90, halt, mund=m, brauen=q, augen=a, lehne=l) for m, q, a, l in (("lachen", "wut", "kneifen", 6), ("staunen", "wut", "kneifen", 9))])
b.neu("spricht", [pose(90, halt, mund=m) for m in ("laecheln", "lachen")])
# 69 Briefkasten ohne Boden
zettel, oben = [(18, .5, 40), (14, .95, 50)], [(18, .55, 60), (14, .95, 84)]
b.neu("wirft", folge(pose(90, (H, zettel)), pose(90, (H, oben)), 5)); b.neu("wirft2", folge(pose(90, (H, zettel)), pose(90, (H, oben)), 5), ("dutt",))
b.neu("bueckt", folge(pose(90), pose(90, lehne=30, neigung=14, augen="gross", brauen="hoch", mund="klein"), 6)); b.neu("bueckt2", folge(pose(90), pose(90, lehne=30, neigung=14, augen="gross", brauen="hoch", mund="klein"), 6), ("dutt",))
b.neu("ratlos", folge(pose(45), pose(45, aus="schulterzucken"), 5))
# 70 Ehrenamt als Jonglage
tief, hoch = [(22, .3, 36), (26, .8, 40)], [(24, .3, 42), (28, .8, 58)]
b.neu("jongliert", folge(pose(0, (tief, hoch), blick_y=1, **froh) if "blick_y" in BW.VORGABE else pose(0, (tief, hoch), **froh), pose(0, (hoch, tief), **froh), 6))
b.neu("rudert", folge(pose(0, (tief, hoch), lehne=7, **sorge), pose(0, (hoch, tief), lehne=-7, **sorge), 6))
b.neu("ruhig", folge(pose(45, (tief, hoch), **froh), pose(45, (hoch, tief), **froh), 6)); b.neu("ruhig2", folge(pose(45, (tief, hoch), **froh), pose(45, (hoch, tief), **froh), 6), ("dutt",))
b.neu("kommt", gang(90), ("dutt",))
# 100 Zettel werden Dach
for n, w in (("a", ("dutt",)), ("b", ()), ("c", ("schirmmuetze",))):
    b.neu("nass-" + n, folge(pose(0), pose(0, ("kopf", "kopf"), augen="kneifen", mund="welle"), 5), w)
    b.neu("trocken-" + n, folge(pose(0, ("kopf", "kopf"), augen="kneifen", mund="welle"), pose(0, ("offen", "offen") if n == "b" else UNTEN, **froh), 6), w)
# 122 Durchs Raster fallen
for n, w in (("a", ("dutt",)), ("b", ("schirmmuetze",)), ("c", ())):
    b.neu("steht-" + n, folge(pose(45), pose(45, ("hueften", "hueften") if n != "c" else UNTEN, **froh), 5), w)
b.neu("fragt", folge(pose(45), pose(45, aus="schulterzucken"), 5)); b.neu("faellt", [pose(0, ("hoch", "hoch"), augen="gross", brauen="hoch", mund="staunen"), pose(0, ("hoch", "willkommen"), augen="gross", brauen="hoch", mund="staunen")])
# 123 Stein ins Rollen
b.neu("stupst", folge(pose(90), pose(90, (H, [(18, .7, 26), (14, 1.2, 12)]), lehne=30, neigung=4), 6)); b.neu("jubelt", folge(pose(90, **froh), pose(90, ("hoch", "hoch"), **froh), 5)); b.neu("rennt", gang(90, lehne=8, **froh))
# 139 Website zur Anprobe
nah, vor = [(18, .5, 40), (14, .9, 48)], [(18, .7, 44), (14, 1.25, 50)]
b.neu("steckt", folge(pose(90, (H, nah), mund="gerade"), pose(90, (H, vor), mund="gerade"), 4), ("massband",) if "massband" in str(BW.__dict__) else ()); b.neu("saeumt", folge(pose(90, (H, nah), lehne=22, neigung=8), pose(90, (H, vor), lehne=22, neigung=8), 4), ("dutt",))
b.neu("zufrieden", folge(pose(45), pose(45, ("verschraenkt", "verschraenkt"), **froh), 5)); b.neu("zufrieden2", folge(pose(45), pose(45, ("hueften", "hueften"), **froh), 5), ("dutt",))
b.anhaengen(HIER + "/szenen.js", "p9")
