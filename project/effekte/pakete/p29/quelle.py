"""Szenen und Figurenbilder für Paket 29 (Labor, Weltraum, Sport).  Aufruf im Hauptordner: python3 pakete/p29/quelle.py [bogen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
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
b.figur("bahn", 2.7, ("locken-kurz",), 1.7, **{f"r{t}": [pose(t)] for t in (0, 45, 90, 270, 315)}, staunt=folge(pose(0), pose(0, aus="ueberraschung"), 5), winkt=folge(pose(0), pose(0, ("haende_brust", "haende_brust"), augen="froh"), 6))

# 244 Unter dem Mikroskop: drei Personen bei der Arbeit
for k in ("tisch", "karton", "laptop", "stempel", "server", "regal"): b.ding(k, s=3)
b.ding("wagen", "buecherwagen", s=3)
b.figur("mikro", 1.35, (), 1.5, geht=gang(45, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn"), kommt=gang(225, 2), tippt=[pose(315, ("unterarme_vor", "haende_bauch")), pose(315, ("haende_bauch", "unterarme_vor"))],
        stempelt=folge(pose(45, ("haengend", "melden")), pose(45, ("haengend", "zeigen_vorn")), 4))

# 245 Reagenzglas
b.ding("rathaus", s=1.1); b.ding("laptopklein", "laptop", s=5); b.ding("laptop", s=11); b.ding("rathausbild", "rathaus", s=1.5)

# 248 Tauziehen
def ziehen(theta, wer, name):
    r = lambda l, m="gepresst", b="kontakt_l", a="kneifen": pose(theta, VOR, lehne=l, mund=m, augen=a, beine=b)
    b.figur(name, 2.5, wer, 1.7, steht=[pose(theta, VOR, mund="klein")], zieht=[r(-6)] + folge(r(-6), r(-20, b="kontakt_r"), 5), geht=gang(theta, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn", lehne=-12, augen="kneifen", mund="gepresst"),
            fliegt=[pose(theta, VOR, lehne=16, augen="gross", brauen="hoch", mund="staunen", beine="kontakt_l")])
ziehen(90, ("dutt",), "zug-a"); ziehen(270, ("vollbart",), "zug-b"); b.ding("stehlampe", s=3.4)

# 249 Punkttafel
for n, wer in (("a", ("bob-mit-pony",)), ("b", ("eckige-brille",)), ("c", ("schnauzer",))):
    ruht = pose(0, ("haengend", "haengend")); zeigt = pose(0, ("haengend", "hoch"), augen="froh" if n != "c" else "punkt")
    b.figur("jury-" + n, 3.1, wer, 2, ruht=[ruht], zeigt=folge(ruht, zeigt, 5), schaut=[pose(45, ("haengend", "melden"), brauen="skeptisch", mund="schief")],
            merkt=folge(zeigt, pose(0, ("haengend", "hoch"), augen="gross", brauen="hoch", mund="klein", blick=1, blick_y=-1), 3), lacht=folge(zeigt, pose(0, ("hinterkopf", "hoch"), augen="froh", mund="lachen"), 5))

# 250 Tischtennis mit einem Vorgang
b.ding("tisch3", "tisch", s=3)
for n, t, wer in (("a", 90, ("halbglatze",)), ("b", 270, ("pferdeschwanz",))):
    aus_ = pose(t, ("haengend", "faust"), mund="klein"); schlag = pose(t, ("haengend", "zeigen_vorn"), lehne=9, mund="gepresst", augen="kneifen")
    b.figur("tennis-" + n, 2.2, wer, 1.5, ruht=[aus_], schlaegt=folge(aus_, schlag, 4))
b.figur("tennis-c", 2.2, ("wangen",), 1.5, links=[pose(315, ("haende_bauch", "haende_bauch"), mund="klein")], mitte=[pose(0, ("haende_bauch", "haende_bauch"), mund="klein")], rechts=[pose(45, ("haende_bauch", "haende_bauch"), mund="klein")],
        hoch=[pose(0, ("haende_bauch", "haende_bauch"), augen="gross", mund="o", blick_y=-1, brauen="hoch")], zuckt=folge(pose(0, ("haende_bauch", "haende_bauch"), mund="klein"), pose(0, aus="schulterzucken"), 5))

# 251 Hochsprung
steht = pose(45); b.figur("sprung", 1.75, ("stirnband",), 1.45, steht=[steht], schaut=folge(steht, pose(45, augen="gross", brauen="hoch", mund="klein", blick_y=-1), 4), denkt=folge(steht, pose(45, ("haengend", "kinn"), brauen="skeptisch", mund="schief"), 5),
        geht=gang(45, 2), freut=folge(pose(0), pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), 6), vorn=[pose(0)])
b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)
