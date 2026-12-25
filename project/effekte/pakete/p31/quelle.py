"""Szenen und Figurenbilder für Paket 31 (Detektivgeschichte und Büro).  Aufruf: python3 pakete/p31/quelle.py [uebersicht.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
B = Bau("p31"); f = B.figur
buehne = lambda a, b: {"platte": [a, b], "hoehe": 12}
staunt = dict(augen="gross", brauen="hoch", mund="staunen")
FED = ("fedora",)

# 276 Wand der Hinweise: von hinten, dann der Blick über die Schulter
r = pose(180)
f("wand", 2.3, dick=1.7, steht=[r], zeigt=folge(r, pose(180, ("haengend", "zeigen_oben")), 5), links=folge(r, pose(180, ("zeigen_oben", "haengend")), 5), denkt=folge(r, pose(180, ("hueften", "kopf")), 5),
  dreht=[pose(135), pose(90), pose(45, **staunt)], schreck=folge(pose(0, **staunt), pose(0, aus="ueberraschung"), 5), bild=[pose(0)])

# 277 Umriss am Boden
B.szene("boden", 1.8, buehne=buehne(8, 6), dinge=[])
r = pose(270)
f("spur", 1.8, FED, dick=1.5, geht=gang(90, 2), steht=[pose(90)], schaut=folge(pose(45), pose(45, ("haengend", "gestik"), lehne=8, blick_y=.8, augen="gross", brauen="skeptisch", mund="klein"), 5),
  kinn=folge(pose(45), pose(45, aus="hand-am-kinn"), 5), zuckt=folge(pose(45), pose(45, aus="schulterzucken"), 5))

# 278 Verhörlampe: Profil mit Hut
r = pose(90, brauen="aerger", mund="gerade"); l1 = pose(90, ([(19, .3, 48), (18, .72, 36)],) * 2, lehne=16, brauen="aerger", mund="sprechen")
f("verhoer", 2.4, FED, dick=1.7, steht=[r], lehnt=folge(r, l1, 6), redet=[l1, dict(l1, mund="gerade")], zieht=folge(r, pose(90, ("haengend", [(18, .3, 60), (16, .62, 88)]), brauen="aerger", mund="gerade"), 6),
  staunt=[pose(90, **staunt)])

# 280 Gegenüberstellung: von hinten
r = pose(180)
f("reihe", 2.1, dick=1.7, steht=[r], rechts=folge(r, pose(180, ("haengend", "zeigen_seite")), 5), links=folge(r, pose(180, ("zeigen_seite", "haengend")), 5), kopf=folge(r, pose(180, ("kopf", "kopf")), 5), zuckt=folge(r, pose(180, ("zucken", "zucken")), 5))

# 281 Falsche Fährte
for n, wer in (("a", ("afro",)), ("b", ("runde-brille",)), ("c", ())):
    d = dict(rennt=gang(90, 2, lehne=10, augen="froh", mund="lachen"), geht=gang(90, 2), wirr=gang(90, 2, augen="gross", brauen="sorge", mund="welle"))
    if n == "c":
        r = pose(45); q = pose(45, ("haengend", "gestik_tief"), lehne=12, blick_y=.9, augen="gross", brauen="hoch", mund="klein")
        d.update(steht=[pose(90), r, pose(0), pose(315)], schaut=folge(r, q, 5), hoch=[pose(315, blick_y=-.9, augen="gross", brauen="hoch", mund="klein")], daumen=folge(r, pose(45, aus="daumen-hoch"), 5), wehrt=folge(pose(0), pose(0, ("abwehr", "abwehr"), augen="gross", brauen="sorge", mund="klein"), 5))
    f("faehrte-" + n, 1.6, wer, dick=1.6, **d)

# 282 Besprechung ohne Ende: hinter dem Tisch
e1 = pose(45, ("gestik_tief", "gestik"), mund="sprechen", augen="froh"); e2 = pose(45, ("gestik", "gestik_tief"), mund="lachen", augen="froh")
f("rede", 2.6, ("tolle",), dick=1.8, redet=[e1] + folge(e1, e2, 6), ruhig=[pose(45)])
s1 = pose(0, ([(24, .1, 44), (14, .5, 40)], [(24, .1, 44), (4, .5, 42)]), augen="halb", mund="gerade", blick_y=.8); s2 = dict(s1, arm_r=[(25, .1, 44), (14, .5, 41)])
f("schreibt", 2.6, dick=1.8, schreibt=[s1] + folge(s1, s2, 4), muede=[dict(s1, augen="zu", mund="welle")], schaut=[pose(0, **staunt)])
h = pose(315, augen="halb", mund="gerade"); schl = pose(315, augen="zu", mund="o", lehne=9)
f("hoert", 2.6, ("zwei-knoten",), dick=1.8, hoert=[pose(315)], schlaeft=folge(h, schl, 6), meldet=folge(pose(315), pose(315, ("haengend", "melden"), mund="sprechen", augen="gross"), 5))

# 285 Zettel am Bildschirm
f("zettel", 2.1, ("schirmmuetze",), dick=1.7, geht=gang(90, 2), schaut=[pose(90, blick_y=-.6, augen="gross", brauen="hoch", mund="klein")], froh=folge(pose(45), pose(45, aus="zufriedenheit"), 5), schleicht=gang(90, 2, lehne=12, augen="halb", mund="schmunzeln"))

# 287 Aufzug: unten schickt eine Figur die Idee los, oben prüft eine
r = pose(45, augen="froh"); f("unten", 1.45, ("ein-zopf-vorn",), dick=1.6, steht=[r, pose(45, blick_y=-.8)], schickt=folge(r, pose(45, ("haengend", "zeigen_vorn"), augen="froh", mund="lachen"), 5), haelt=folge(pose(0), pose(0, ("gestik_tief", "gestik_tief"), augen="gross", brauen="sorge", mund="klein", blick_y=.8), 5))
r = pose(315); f("oben", 1.45, ("schnauzer",), dick=1.6, steht=[r], lupe=folge(r, pose(315, ("gestik", "haengend"), lehne=10, augen="gross", brauen="skeptisch", mund="klein", blick_y=.8), 5), nickt=folge(r, pose(315, aus="daumen-hoch"), 5))

# 288 Rolltreppe rückwärts: laufen mit einem Stapel vor dem Bauch
trag = dict(arm_l=[(19, .2, 40), (15, .62, 42)], arm_r=[(19, .2, 40), (15, .62, 42)])
f("treppe", 2.1, ("pferdeschwanz",), dick=1.7, laeuft=gang(90, 2, lehne=12, augen="gross", brauen="sorge", mund="gepresst", **trag), springt=[pose(90, beine="huepfen", augen="gross", mund="staunen", **trag)], froh=gang(90, 2, lehne=12, **trag))

for d, k in (("akten", None), ("karton", None), ("pflanze", None), ("kalender", None), ("tasse", None)): B.ding(d, k)
B.szene("zimmer", 1.75, buehne=buehne(9, 7), dinge=[{"id": "tuer", "ding": "eingangstuer", "ort": [.2, 4.6, 0]}, {"id": "regal", "ding": "regal", "ort": [.3, .4, 0]}, {"id": "tisch", "ding": "tisch", "ort": [5.6, .8, 0]}, {"id": "schirm", "ding": "bildschirm", "ort": [6.3, .85, 24]}, {"id": "pflanze", "ding": "pflanze", "ort": [3.9, .5, 0]}])
B.zeichen("1234")
B.ding("tuer-offen", "eingangstuer", s=4, zustand="offen")
B.fertig(*sys.argv[1:2])
