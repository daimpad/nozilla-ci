"""Szenen und Figurenbilder für Paket 7 (KI) aus nozilla-ci. Aufruf im Hauptordner: python3 pakete/p7/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from posen import *
from koepfe import koepfe

schreibe(HIER, {}, teile={"p7-" + k: teil(k, 4) for k in ("akten",)})
b = Bib(); H = "haengend"
# 93 Orakel
b.neu("schaut", [pose(135), pose(180), pose(225), pose(270), pose(315), pose(0), pose(45), pose(90)])
b.neu("liest", folge(pose(315), pose(315, (H, H), blick_y=.8, neigung=-8, augen="gross", brauen="hoch", mund="klein"), 4))
b.neu("ueberfordert", folge(pose(315), pose(315, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="welle"), 6))
b.anhaengen(HIER + "/szenen.js", "p7")

# Der Papagei aus der Bibliothek (Fassung „verfeinert“), Schnabel von zu bis auf, dazu der Blick nach vorn
g = bk.GE.gestalt("papagei", "verfeinert")
pg = [g.zeichne(-45, g.pose_bewegt({"h_schnabel": v, "oben": v}, 0))[0] for v in (0, .35, .7, 1)] + [g.zeichne(w, g.pose_bewegt({}, 0))[0] for w in (0, -30, -15)]
import json
with open(HIER + "/szenen.js", "a") as d: d.write('SPUR["p7-papagei"]=' + json.dumps([re.sub(r"(\d+\.\d\d)\d+", r"\1", x) for x in pg]) + ";\n")
koepfe(HIER, {"dutt": ("dutt",), "locken": ("locken-kurz",)})
