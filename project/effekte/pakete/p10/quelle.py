"""Szenen und Figurenbilder für Paket 10 (Zivilgesellschaft und Gemeinwohl).  Aufruf im Hauptordner: python3 pakete/p10/quelle.py [bogen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
b = Bau("p10")
b.zeichen("!?")
VOR = ("zeigen_vorn", "zeigen_vorn"); HOCH = ("hoch", "hoch")

# 71 Unsichtbare Stützen: Miniaturen der Stadt, drei Tragende
for k in ("wohnhaus", "wohnblock", "hochhaus", "baum-klein"): b.ding(k, s=2.9)
b.ding("tasse", s=3)
traegt = pose(0, HOCH, mund="klein"); schwer = pose(0, HOCH, augen="kneifen", brauen="sorge", mund="gepresst", stauchung=.05)
for n, wer in (("a", ("dutt",)), ("c", ("runde-brille",))):
    b.figur("stuetze-" + n, 1.5, wer, 1.4, traegt=folge(traegt, schwer, 5))
ruht = pose(0, ("haengend", "haende_brust"), augen="zu", mund="laecheln")
b.figur("stuetze-b", 1.5, ("schnauzer",), 1.4, los=[traegt] + folge(traegt, ruht, 6), schreck=folge(ruht, pose(0, ("haengend", "haende_brust"), augen="gross", brauen="hoch", mund="o", blick_y=-1), 3), packt=folge(pose(0, ("haengend", "haende_brust"), augen="gross", brauen="hoch", mund="o"), schwer, 5), ok=folge(schwer, traegt, 5))

# 72 Wachsender Kuchen: zwei nehmen, eine sieht zu
for n, t, wer in (("a", 90, ("zwei-knoten",)), ("b", 270, ("vollbart",))):
    da = pose(t, VOR); b.figur("kuchen-" + n, 2.6, wer, 1.8, da=[da], froh=folge(da, pose(t, VOR, augen="froh", mund="lachen"), 4), staunt=folge(da, pose(t, VOR, augen="gross", brauen="hoch", mund="staunen", blick_y=-1, neigung=-8), 5))

# 73 Förderantrag als Hürdenlauf
T = dict(arm_r="zeigen_vorn")
lauf = pose(90, ("haengend", "zeigen_vorn"), lehne=8, mund="klein"); sprung = pose(90, ("ruecken", "zeigen_vorn"), beine="kontakt_l", lehne=10, augen="gross", mund="o")
b.figur("huerde", 1.9, ("stirnband",), 1.5, rennt=gang(90, 2, lehne=9, **T), muede=gang(90, 2, lehne=16, augen="kneifen", mund="welle", brauen="sorge", **T), springt=[sprung], schwer=[pose(90, ("ruecken", "zeigen_vorn"), beine="kontakt_l", lehne=16, augen="kneifen", mund="gepresst")],
        landet=[pose(90, ("ruecken", "zeigen_vorn"), beine="landen", lehne=10, mund="gepresst")], schaut=[pose(90, brauen="skeptisch", mund="schief", blick_y=1)], fragt=folge(pose(45), pose(45, aus="schulterzucken"), 5))

# 102 Staffelstab ohne Hand
b.figur("stab-a", 2.2, ("pferdeschwanz",), 1.6, rennt=gang(90, 2, lehne=8, **T), haelt=[pose(90, ("haengend", "zeigen_vorn"))], fertig=folge(pose(45), pose(45, HOCH, augen="froh", mund="lachen"), 5))
halt = pose(90, ("haengend", "zeigen_vorn"), mund="klein")
b.figur("stab-b", 2.2, ("vollbart",), 1.6, wartet=[pose(90, ("ruecken", "haengend"))], rennt=gang(90, 2, lehne=8, **T), haelt=[halt], sucht=folge(halt, pose(90, ("haengend", "zeigen_vorn"), augen="gross", brauen="hoch", mund="klein", lehne=6), 4),
        los=folge(halt, pose(90, brauen="sorge", mund="klein"), 5), links=[pose(315, brauen="sorge", mund="klein")], rechts=[pose(45, brauen="sorge", mund="klein")], ratlos=folge(pose(45, brauen="sorge", mund="klein"), pose(45, aus="schulterzucken"), 5))

# 103 Brunnen auf dem Platz
b.ding("bank", s=3.2);
p1, p2 = pose(45, VOR, lehne=0, mund="klein"), pose(45, VOR, lehne=20, mund="gepresst")
b.figur("pumpe", 1.6, ("schiebermuetze",), 1.45, pumpt=[p1] + folge(p1, p2, 7), froh=folge(p1, pose(45, VOR, augen="froh", mund="lachen"), 5))
for n, wer in (("a", ("lang-gewellt",)), ("b", ("halbglatze",))):
    leer = pose(225, VOR)
    b.figur("schoepft-" + n, 1.6, wer, 1.45, **{f"g{t}": gang(t, 2, arm_r="zeigen_vorn", arm_l="zeigen_vorn") for t in ((225, 45) if n == "a" else (135, 315))}, taucht=folge(pose(225 if n == "a" else 135, VOR), pose(225 if n == "a" else 135, VOR, lehne=22), 6))

# 104 Flickenteppich: auf jedem Flicken ein Vorhaben
for k in ("pflanze", "buch", "fahrrad", "mikrofon", "werkzeugkiste", "laptop", "glas", "traktor", "wohnhaus", "tischtennisplatte", "nest", "waage"): b.ding("flick-" + k, k, s={"fahrrad": 3.4, "mikrofon": 3.6, "tischtennisplatte": 3, "nest": 5}.get(k, 5))

# 126 Auf Sand gebaut
s0 = pose(270, ("haengend", "haende_brust"), augen="froh"); s1 = pose(270, brauen="hoch", augen="gross", mund="klein", blick_y=1)
b.figur("sand", 2.4, ("fedora",), 1.7, stolz=[s0], merkt=folge(s0, s1, 5), kopf=folge(s1, pose(270, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="welle"), 5), wartet=[pose(315, ("haende_bauch", "haende_bauch"), mund="schief", brauen="skeptisch")])

# 141 Marktplatz aus dem Laptop
for k in ("pflanze", "buch", "werkzeugkiste", "laptop", "glas", "karton"): b.ding("markt-" + k, k, s=2.6)
for n, t, wer in (("a", 90, ("afro",)), ("b", 0, ("bauhelm",)), ("c", 270, ("schmetterlingsbrille",))):
    da = pose(t); b.figur("markt-" + n, 1.4, wer, 1.4, da=[da], gibt=folge(da, pose(t, VOR if t else ("willkommen", "willkommen"), augen="froh", mund="lachen"), 5), winkt=folge(da, pose(t, ("haengend", "winken"), augen="froh", mund="lachen"), 5))
b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)
