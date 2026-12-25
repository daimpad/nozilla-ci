"""Szenen und Figurenbilder für Paket 26 (Wetter, Wasser, Natur).  Aufruf: python3 pakete/p26/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_themen import *

# 217 Wetter im Zimmer: drei Arbeitsplätze, eine Person je Tisch
leer = ["tafel", "regal"] + [f"stuhl{i}" for i in range(1, 9)]
d = {"ort": "kursraum", "ohne": leer, "dinge": [x for i, l in enumerate((0.9, 3.2, 5.5)) for x in (
        ding(f"platz{i}", 2.4, l + .55, ding="stuhl"), ding(f"tisch{i}", 3.5, l, ding="tisch", blick="links"), ding(f"laptop{i}", 3.75, l + .5, 24, ding="laptop-hinten"))],
     "figuren": [{"id": k, "sitzt": f"platz{i}"} for i, k in enumerate("abc")]}
szenerie("p26-zimmer", 1.6, **d)
sitzend("p26-zimmer", 1.6, "b", d, ruht={}, hoch={"ausdruck": "ueberraschung"}, nass={"ausdruck": "enttaeuschung"}, zu={"ausdruck": "frustration"})
sitzend("p26-zimmer", 1.6, "a", d, ruht={}, schaut={"mimik": "brauen"})
sitzend("p26-zimmer", 1.6, "c", d, ruht={}, schaut={"mimik": "staunen"})

# 220 Jahreszeiten: wartende Person, der Bart wächst
wartet = pose(45, ("haengend", "kinn"), augen="halb", mund="gerade")
for i, bart in enumerate([(), ("dreitagebart",), ("vollbart",), ("langer-bart",)]):
    figuren(f"p26-jahr{i}", 3.4, 2.1, bart, steht=pose(45, mund="ruhig"), wartet=folge(pose(45, mund="ruhig"), wartet))

# 221 Vulkan im Posteingang
schreck = pose(315, aus="ueberraschung")
figuren("p26-vulkan", 2.3, 1.7, steht=pose(315, mund="ruhig"), schreck=folge(pose(315, mund="ruhig"), schreck),
    deckt=folge(schreck, pose(315, ("kopf", "kopf"), augen="zu", mund="welle", kopf_dz=3, brauen="sorge")))

# 222 Eisberg: Person auf der Spitze, winkt
figuren("p26-eisberg", 1.25, 1.35, steht=pose(0), winkt=folge(pose(0), pose(0, ("haengend", "winken"), augen="froh")), winkt2=pose(0, ("haengend", "gruessen"), augen="froh"))

# 260 Bohnenranke
schlaf = pose(45, augen="zu", mund="o", neigung=12); staunt = pose(45, aus="ueberraschung", blick_y=-.9)
figuren("p26-ranke", 1.9, 1.6, schlaeft=schlaf, atmet=folge(schlaf, pose(45, augen="zu", mund="o", neigung=16, kopf_dz=1.5)), staunt=folge(schlaf, staunt), zeigt=folge(staunt, pose(45, ("haengend", "zeigen_oben"), augen="gross", brauen="hoch", mund="lachen", blick_y=-.9)))

# 271 Tauchgang: Schwimmen im Profil (im Bild gedreht)
schwimm = [pose(90, (a, "hoch"), beine=b, augen="gross", mund="gepresst", blick_y=-.4) for a, b in (("zeigen_vorn", "kontakt_l"), ("schwingen_vor", "passieren_r"), ("schwingen_zurueck", "kontakt_r"), ("gestik_tief", "passieren_l"))]
kr = [t for i in range(4) for t in folge(schwimm[i], schwimm[(i + 1) % 4], 3)]
figuren("p26-tauchen", 2, 1.6, schwimmt=kr, steht=pose(45, mund="ruhig"), merkt=folge(pose(45, mund="ruhig"), pose(45, aus="ueberraschung")), haelt=folge(pose(45, aus="ueberraschung"), pose(45, ("haende_brust", "haende_brust"), augen="gross", mund="gepresst")))

# 272 Flaschenpost
figuren("p26-post-a", 1.7, 1.5, wirft=folge(pose(45, ("haengend", "hoch"), augen="froh"), pose(45, ("haengend", "praesentieren"), augen="froh")), steht=pose(45), winkt=folge(pose(45), pose(45, ("haengend", "winken"), augen="froh")))
figuren("p26-post-b", 1.7, 1.5, ("dutt",), wartet=folge(pose(315, mund="ruhig"), pose(315, ("winken", "haengend"), augen="gross", mund="sprechen", brauen="hoch")), ruft=pose(315, ("hoch", "hoch"), augen="gross", mund="lachen", brauen="hoch"),
    dreht=[pose(0, mund="runter", brauen="sorge"), pose(45, ("haengend", "zeigen_seite"), mund="runter", brauen="sorge")])
figuren("p26-post-c", 1.7, 1.5, ("schnauzer",), steht=pose(315, mund="ruhig"), liest=folge(pose(315, mund="ruhig"), pose(315, ("haende_bauch", "haende_bauch"), augen="halb", brauen="skeptisch", blick_y=.6, mund="keiner")), zuckt=folge(pose(0, mund="keiner"), pose(0, aus="schulterzucken", mund="keiner")))

# 273 Anker
figuren("p26-anker", 2, 1.6, steht=pose(90, ("zeigen_vorn", "zeigen_vorn"), mund="laecheln"), ruck=folge(pose(90, ("zeigen_vorn", "zeigen_vorn"), mund="laecheln"), pose(90, ("abwehr", "abwehr"), lehne=-14, augen="gross", brauen="hoch", mund="staunen")),
    schaut=folge(pose(270, mund="ruhig"), pose(270, ("zucken", "zucken"), brauen="sorge", mund="runter", blick_y=.6)))
teile = {"p26-" + k: teil(k, 4) for k in ("server", "regal", "karteikasten", "schrank", "tresor")}
fertig(teile)
