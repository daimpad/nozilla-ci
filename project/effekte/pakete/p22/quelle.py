"""Szenen und Figurenbilder für Paket 22 (Ebenen, Raum, Kamera).  Aufruf: python3 pakete/p22/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figurenbau import *

# 157 Kamerafahrt im Stillstand: mitten im Stolpern
F = Figuren("p22-still", 2.6)
F("stolpert", [pose(90, ("zeigen_vorn", "hoch"), lehne=24, augen="gross", brauen="hoch", mund="staunen", beine="kontakt_l")])
F("faengt", [pose(270, ("zeigen_vorn", "zeigen_vorn"), lehne=-10, augen="gross", brauen="hoch", mund="o", beine="kontakt_r")])

# 167 Ebenen auseinander: Musterszene ist das Büro aus kern/szenen.js

# 170 Schwindelzoom
F = Figuren("p22-schwindel", 3.2)
ruhig = pose(0); schreck = pose(0, "kopf", augen="gross", brauen="sorge", mund="staunen")
F("schreck", [ruhig] + folge(ruhig, schreck, 8))

# 178 Flach und räumlich
F = Figuren("p22-flach", 1.9)
schaut = pose(225); staunt = pose(270, ("haengend", "stopp"), augen="gross", brauen="hoch", mund="o"); froh = pose(0, aus="freude")
F("steht", [pose(225)]); F("staunt", folge(pose(270), staunt, 6)); F("froh", folge(pose(315), pose(315, ("willkommen", "willkommen"), augen="froh", mund="lachen"), 6)); F("dreh", [pose(270), pose(315)])

# 188 Tür zu sich selbst
F = Figuren("p22-tuer", 2.0)
greift = pose(45, ("haengend", "zeigen_vorn"), augen="gross", brauen="hoch", mund="klein")
F("geht", gang(45, 2)); F("greift", [pose(45)] + folge(pose(45), greift, 6))
F("winkt", [zwischen(greift, dict(greift, arm_r="stopp"), i / 4) for i in range(5)])
F("schaut", [dict(greift, theta=0, arm_r="zeigen_seite")])

# 189 Treppe ohne Ende
for th, n in ((45, "r"), (315, "l"), (225, "rz"), (135, "lz")):
    if n == "r": F = Figuren("p22-treppe", 1.35)
    F(n, gang(th, 2))

# 190 Loch zum Mitnehmen
F = Figuren("p22-loch", 1.7)
vor = ("zeigen_unten", "zeigen_unten"); trag = ("zeigen_vorn", "zeigen_vorn")
F("steht", [pose(0)]); F("sieht", [pose(315, blick_y=0.6), pose(270), pose(225), pose(180), pose(135)])
beugt = pose(135, trag, lehne=26); F("beugt", [pose(135)] + folge(pose(135), beugt, 7))
F("hebt", folge(beugt, pose(135, trag), 8)); F("geht", gang(135, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn"))
F("klebt", folge(pose(135, trag), pose(135), 5)); F("frei", gang(135, 2))
F("taucht", [pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), pose(0, "haengend", augen="froh", mund="lachen")]); F("huepft", folge(pose(0, "hoch", augen="froh", mund="lachen"), pose(0), 6))

# 191 Falsche Fallrichtung
F = Figuren("p22-fall", 1.8)
halt = pose(45, ("haengend", "gestik_tief")); duck = pose(45, ("kopf", "gestik_tief"), augen="gross", brauen="hoch", mund="staunen", neigung=-8, stauchung=0.08)
F("haelt", [halt]); F("duckt", folge(halt, duck, 5)); F("dreh", [pose(90, ("haengend", "gestik_tief")), pose(135, ("haengend", "gestik"))])
F("stellt", folge(pose(135, ("haengend", "gestik")), pose(135, ("haengend", "zeigen_vorn")), 6)); F("laesst", folge(pose(135, ("haengend", "zeigen_vorn")), pose(135), 6))
F("vorn", [pose(90), pose(45), pose(0)]); F("zuckt", folge(pose(0), pose(0, aus="schulterzucken"), 6))

# 192 Spiegel mit Verzögerung: Figur blickt zum Spiegel (225), Bild blickt heraus (45)
F = Figuren("p22-spiegel", 1.95)
def spiegelbild(t):
    return dict(t, theta=(270 - t["theta"]) % 360, arm_l=t["arm_r"], arm_r=t["arm_l"], blick=-t["blick"], neigung=-t["neigung"])
st = pose(225)
reihen = {"steht": [st], "winkt": folge(st, pose(225, ("haengend", "winken")), 6) + [pose(225, ("haengend", "gruessen")), pose(225, ("haengend", "winken"))],
    "hoch": folge(st, pose(225, "hoch", augen="froh", mund="lachen"), 6), "dreh": [pose(270), pose(315)], "zuckt": folge(pose(315), pose(315, aus="schulterzucken"), 6)}
for n, v in reihen.items(): F(n, v)
F = Figuren("p22-spiegelbild", 1.95)
for n, v in reihen.items(): F(n, [spiegelbild(t) for t in v])

# 203 Drehbühne
F = Figuren("p22-dreh", 1.75)
F("geht", gang(90, 2)); F("steht", [pose(90), pose(45), pose(0)]); F("vorn", folge(pose(0), pose(0, ("willkommen", "willkommen"), augen="froh", mund="lachen"), 5))

teile = {"p22-" + k: teil(k, 4) for k in ("laterne", "fahrrad", "akten", "karton")}
teile |= {"p22-" + k: teil(k, 2.2) for k in ("rathaus", "haus-gross", "baum-gross")}
schreibe_paket(HIER, {}, {}, teile)
from koepfe import koepfe
koepfe(HIER, {"bob-mit-pony": ("bob-mit-pony",)})
