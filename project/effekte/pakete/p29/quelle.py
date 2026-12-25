"""Szenen und Figurenbilder für Paket 29 (Labor, Weltraum, Sport).  Aufruf im Hauptordner: python3 pakete/p29/quelle.py [bogen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
from koepfe import koepfe
b = Bau("p29")
b.zeichen("012369!?")
VOR = ("zeigen_vorn", "zeigen_vorn")

# 241 Start mit Countdown: Schrank mit Tür nach links vorn, Zuschauer im Profil
b.ding("schrank", s=3.9, links=True); b.ding("ordner", s=4); b.ding("pflanze", s=4)
schaut = pose(90, augen="punkt", mund="klein"); hoch = pose(90, augen="gross", brauen="hoch", mund="staunen", blick_y=-1, neigung=-8)
b.figur("start", 1.75, ("runde-brille",), 1.4, ruhig=[schaut], duckt=folge(schaut, pose(90, ("kopf", "kopf"), augen="zu", mund="gepresst", lehne=-6), 5), hoch=folge(schaut, hoch, 5),
        zuckt=folge(pose(45), pose(45, aus="schulterzucken"), 5))

# 242 Umlaufbahn
for k in ("telefon", "kalender", "ordner", "tasse", "pflanze", "buch", "umschlag"): b.ding(k)

# 244 Unter dem Mikroskop: drei Personen bei der Arbeit
for k in ("tisch", "karton", "laptop", "stempel", "server", "regal"): b.ding(k, s=3)
b.ding("wagen", "buecherwagen", s=3)
b.figur("mikro", 1.35, (), 1.5, geht=gang(45, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn"), kommt=gang(225, 2), tippt=[pose(315, ("unterarme_vor", "haende_bauch")), pose(315, ("haende_bauch", "unterarme_vor"))],
        stempelt=folge(pose(45, ("haengend", "melden")), pose(45, ("haengend", "zeigen_vorn")), 4))



# 249 Punkttafel
for n, wer in (("a", ("bob-mit-pony",)), ("b", ("eckige-brille",)), ("c", ("schnauzer",))):
    ruht = pose(0, ("haengend", "haengend")); zeigt = pose(0, ("haengend", "hoch"), augen="froh" if n != "c" else "punkt")
    b.figur("jury-" + n, 3.1, wer, 2, ruht=[ruht], zeigt=folge(ruht, zeigt, 5), schaut=[pose(45, ("haengend", "melden"), brauen="skeptisch", mund="schief")],
            merkt=folge(zeigt, pose(0, ("haengend", "hoch"), augen="gross", brauen="hoch", mund="klein", blick=1, blick_y=-1), 3), lacht=folge(zeigt, pose(0, ("hinterkopf", "hoch"), augen="froh", mund="lachen"), 5))

# 250 Tischtennis mit einem Vorgang
b.ding("tisch3", "tisch", s=3)

b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)

# Köpfe der Figuren aus MENSCH (242, 248, 250, 251)
koepfe(HIER, {"locken": ("locken-kurz",), "dutt": ("dutt",), "vollbart": ("vollbart",), "schnauz": ("schnauzer",), "schwanz": ("pferdeschwanz",), "glatze": ("halbglatze",), "band": ("stirnband",)})
