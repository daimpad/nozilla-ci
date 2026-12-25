"""Szenen und Figurenbilder für Paket 8 (Datenschutz) aus nozilla-ci. Aufruf im Hauptordner: python3 pakete/p8/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from posen import *

schreibe(HIER, {}, teile={"p8-" + k: teil(k, 4) for k in ("sofa", "stehlampe", "couchtisch", "wandbild", "pflanze")})
b = Bib(); H = "haengend"; V = "zeigen_vorn"
b.neu("schaut", [pose(t) for t in (0, 45, 90, 135, 180, 225, 270, 315)])
# 64 Haus aus Glas
froh = dict(augen="froh", mund="lachen")
b.neu("tanzt", folge(pose(45, ("hoch", "gestik_tief"), lehne=6, neigung=8, **froh), pose(45, ("gestik_tief", "hoch"), lehne=-6, neigung=-8, **froh), 6))
b.neu("schreck", folge(pose(45), pose(45, aus="ueberraschung"), 3))
b.neu("bedeckt", folge(pose(0, aus="ueberraschung"), pose(0, ("haende_bauch", "haende_bauch"), augen="gross", brauen="sorge", mund="welle"), 5) + [pose(0, ("haende_bauch", "haende_bauch"), augen="gross", brauen="sorge", mund="welle", blick=q) for q in (-1, 1)])
b.neu("kommt-r", gang(225, 3), ("dutt",)); b.neu("kommt-l", gang(135, 3), ("schirmmuetze",))
b.neu("gafft-r", folge(pose(225), pose(225, (H, H), lehne=9, neigung=-9), 3), ("dutt",)); b.neu("gafft-l", folge(pose(135), pose(135, (H, H), lehne=9, neigung=9), 3), ("schirmmuetze",))
# 65 Krümelspur
keks, mundnah = [(18, .2, 43), (16, .75, 52)], [(18, .2, 43), (14, .55, 63)]
b.neu("geht-keks", gang(90, arm_r=keks)); b.neu("beisst", gang(90, arm_r=mundnah, mund="staunen"))
b.neu("dreht", [pose(45, (H, "gestik")), pose(0, (H, "erklaeren")), pose(315, ("erklaeren", H), augen="gross", brauen="hoch", mund="klein")])
b.neu("sucht", gang(90, lehne=20, neigung=12, arm_r=[(18, .5, 40), (14, .95, 34)], mund="gerade", brauen="skepsis"), ("fedora",))
b.neu("tarnt", [pose(90, (V, V), mund="gerade"), pose(90, (V, V), augen="gross", mund="klein", kopf_dz=2)], ("fedora",))
# 96 Schlüsselbund: gehen, ziehen, verschnaufen
b.neu("geht", gang(90)); hinten = [(18, -.5, 46), (14, -.95, 44)]
b.neu("schleppt", gang(90, lehne=10, arm_l=hinten, mund="gerade")); b.neu("zerrt", gang(90, lehne=24, arm_l=hinten, arm_r=hinten, augen="kneifen", mund="gepresst"))
b.neu("schnauft", folge(pose(45), pose(45, aus="erleichterung"), 4) + folge(pose(45, aus="erleichterung"), pose(45, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="welle"), 6))
# 97 Schredder
b.neu("legt", folge(pose(90), pose(90, (V, V)), 5)); b.neu("zufrieden", folge(pose(45), pose(45, ("verschraenkt", "verschraenkt"), augen="froh"), 5))
b.neu("ratlos", folge(pose(45), pose(45, aus="schulterzucken"), 5)); b.neu("kopf", folge(pose(45, aus="ueberraschung"), pose(45, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="welle"), 6))
# 98 Maskenball: mit der Lupe, zeigt
b.neu("lupe", gang(90, arm_r=keks), ("monokel",)); b.neu("zeigt", folge(pose(90, (H, keks)), pose(90, (H, V), mund="lachen"), 5), ("monokel",))
b.anhaengen(HIER + "/szenen.js", "p8")
