"""Szenen und Figurenbilder für Paket 8 (Datenschutz) aus nozilla-ci. Aufruf im Hauptordner: python3 pakete/p8/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from posen import *
from koepfe import koepfe

schreibe(HIER, {}, teile={"p8-" + k: teil(k, 4) for k in ("sofa", "wandbild", "pflanze")})
b = Bib(); b.neu("schaut", [pose(0)])
b.anhaengen(HIER + "/szenen.js", "p8")
koepfe(HIER, {"dutt": ("dutt",), "schirmmuetze": ("schirmmuetze",), "fedora": ("fedora",), "monokel": ("monokel",)})
