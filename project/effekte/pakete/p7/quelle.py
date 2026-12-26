"""Szenen und Figurenbilder für Paket 7 (KI) aus nozilla-ci. Aufruf im Hauptordner: python3 pakete/p7/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from posen import *
from koepfe import koepfe

schreibe(HIER, {}, teile={"p7-" + k: teil(k, 4) for k in ("akten",)})
# Der Papagei aus der Bibliothek (Fassung „verfeinert“), Schnabel von zu bis auf, dazu der Blick nach vorn
g = bk.GE.gestalt("papagei", "verfeinert")
pg = [g.zeichne(-45, g.pose_bewegt({"h_schnabel": v, "oben": v}, 0))[0] for v in (0, .35, .7, 1)] + [g.zeichne(w, g.pose_bewegt({}, 0))[0] for w in (0, -30, -15)]
import json
with open(HIER + "/szenen.js", "a") as d: d.write('SPUR["p7-papagei"]=' + json.dumps([re.sub(r"(\d+\.\d\d)\d+", r"\1", x) for x in pg]) + ";\n")
koepfe(HIER, {"dutt": ("dutt",), "locken": ("locken-kurz",)})
