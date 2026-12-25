"""Szenen und Figurenbilder für Paket 7 (KI) aus nozilla-ci. Aufruf im Hauptordner: python3 pakete/p7/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from posen import *

schreibe(HIER, {}, teile={"p7-" + k: teil(k, 4) for k in ("akten",)})
b = Bib(); H = "haengend"
# 61 Papagei: die Figur redet, wundert sich
b.neu("redet", folge(pose(45), pose(45, (H, "praesentieren"), mund="sprechen"), 5))
b.neu("freut", folge(pose(45), pose(45, ("haende_brust", "haende_brust"), augen="froh", mund="lachen"), 5))
b.neu("zweifelt", folge(pose(45), pose(45, aus="skepsis"), 5))
# 63 Haube, 93 Orakel
b.neu("hebt", folge(pose(225), pose(225, ("hoch", "hoch")), 8))
b.neu("ratlos", folge(pose(0), pose(0, aus="schulterzucken"), 6))
b.neu("schaut", [pose(135), pose(180), pose(225), pose(270), pose(315), pose(0), pose(45), pose(90)])
b.neu("liest", folge(pose(315), pose(315, (H, H), blick_y=.8, neigung=-8, augen="gross", brauen="hoch", mund="klein"), 4))
b.neu("ueberfordert", folge(pose(315), pose(315, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="welle"), 6))
# 125 Heiße Luft: Vortrag, Festhalten, Baumeln, zwei im Publikum von hinten
b.neu("vortrag", folge(pose(45, (H, "gestik_tief"), mund="sprechen"), pose(45, ("gestik_tief", "zeigen_oben"), mund="lachen", augen="froh"), 6))
haengt = dict(augen="gross", brauen="hoch", mund="staunen")
bein = lambda q: dict(links=[(-8.5, 0, 26), (-8.5 - 2 * q, .06 * q, 14), (-8.5 - 4 * q, -.12 * q, 1)], rechts=[(8.5, 0, 26), (8.5 - 2 * q, -.06 * q, 14), (8.5 - 4 * q, .12 * q, 1)], hebung=0, vorn=False)
b.neu("haengt", [pose(0, ([(-14, .1, 98)], [(14, .1, 98)]) if 0 else ("hoch", "hoch"), beine=bein(q), **haengt) for q in (-1, -.5, 0, .5, 1)])
b.neu("publikum1", folge(pose(180), pose(180, kopf_dz=1.5, neigung=-9), 4), ("dutt",))
b.neu("publikum2", folge(pose(180), pose(180, ("haengend", "zeigen_oben"), neigung=9), 5), ("locken-kurz",))
# 135 Bibliothek: Gang nach rechts, greift ins Regal, zuckt
b.neu("geht", gang(90))
b.neu("greift", folge(pose(135), pose(135, (H, "zeigen_oben")), 6))
# 142 Automat: ziehen nach links (gespiegelt nach rechts gezeichnet)
zv = ("zeigen_vorn", "zeigen_vorn")
b.neu("zieht", folge(pose(90, zv, lehne=-6, augen="punkt", mund="gerade", beine="kontakt_l"), pose(90, zv, lehne=-24, augen="kneifen", mund="gepresst", beine="kontakt_r"), 6))
b.neu("froh", folge(pose(45), pose(45, ("hoch", "hoch"), augen="froh", mund="lachen"), 6))
b.anhaengen(HIER + "/szenen.js", "p7")

# Der Papagei aus der Bibliothek (Fassung „verfeinert“), Schnabel von zu bis auf, dazu der Blick nach vorn
g = bk.GE.gestalt("papagei", "verfeinert")
pg = [g.zeichne(-45, g.pose_bewegt({"h_schnabel": v, "oben": v}, 0))[0] for v in (0, .35, .7, 1)] + [g.zeichne(0, g.pose_bewegt({}, 0))[0]]
import json
with open(HIER + "/szenen.js", "a") as d: d.write('SPUR["p7-papagei"]=' + json.dumps([re.sub(r"(\d+\.\d\d)\d+", r"\1", x) for x in pg]) + ";\n")
