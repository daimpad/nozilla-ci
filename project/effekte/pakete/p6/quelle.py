"""Figurenbilder für Paket 6 (Kräfte, Kabel, Figuren).  Aufruf: python3 pakete/p6/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
gross = dict(augen="gross", brauen="hoch", mund="staunen")
# 4 Kopieren und Einfügen
satz("p6-kopie", 1.7, steht=[pose(0)], schaut=[pose(45, augen="gross", mund="klein")], ratlos=folge(pose(45), pose(0, "haengend", "hinterkopf", brauen="skeptisch", mund="schief"), 5), zeigt=folge(pose(270), pose(270, "zeigen_oben", H, augen="froh"), 5))
# 5 Riesenschalter
satz("p6-schalter", 1.6, steht=[pose(225)], hockt=[pose(0, H, H, beine="landen")], haengt=[pose(0, "hoch", "hoch", beine="haengend" if False else "huepfen", augen="kneifen", mund="gepresst")], haengt2=[pose(0, "hoch", "hoch", beine="stehen", augen="gross", brauen="sorge", mund="gerade")],
     jubelt=folge(pose(0), pose(0, "hoch", "hoch", augen="froh", mund="lachen"), 5), schaut=[pose(315, "hueften", "hueften")])
# 6 Kabelsalat
zieh = dict(augen="kneifen", mund="gepresst")
satz("p6-kabel", 1.5, steht=[pose(45)], greift=folge(pose(45), pose(45, "zeigen_vorn", "zeigen_vorn"), 5), zieht=folge(pose(45, "zeigen_vorn", "zeigen_vorn"), pose(45, "zeigen_vorn", "zeigen_vorn", lehne=-20, **zieh), 5), geht=gang(45, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn", lehne=-18, **zieh),
     schreck=folge(pose(45, "zeigen_vorn", "zeigen_vorn", **gross), pose(45, "kopf", "kopf", **gross), 5), versteckt=folge(pose(0), pose(0, "ruecken", "ruecken", mund="o", blick_y=-.6), 4))
# 28 Roboter beim Amt
S = dict(beine="sitzen_hocker")
satz("p6-amt", 1.45, sitzt=[pose(315, "knie", "knie", **S)], rechts=folge(pose(315, "knie", "knie", **S), pose(0, "knie", "knie", augen="gross", brauen="hoch", mund="klein", **S), 4), links=folge(pose(315, "knie", "knie", **S), pose(270, "knie", "knie", augen="gross", brauen="hoch", mund="klein", **S), 4),
     nickt=[pose(0, "knie", "knie", mund="laecheln", **S)], winkt=folge(pose(270, "knie", "knie", **S), pose(270, "knie", "gruessen", augen="froh", mund="lachen", **S), 4))
# 33 Marionettenfäden
arm = [pose(45), pose(45, H, "locker", augen="gross"), pose(45, H, "stopp", **gross), pose(45, H, "hoch", **gross)]
beide = [pose(45, "locker", "hoch", **gross), pose(45, "stopp", "hoch", **gross), pose(45, "hoch", "hoch", **gross)]
satz("p6-faden", 1.55, steht=[pose(45)], stutzt=[pose(45, augen="gross", mund="klein")], kratzt=folge(pose(45), pose(45, "hinterkopf", H, brauen="skeptisch", mund="schief"), 4), arm=folge(pose(45), pose(45, H, "hoch", **gross), 14), beide=folge(pose(45, H, "hoch", **gross), pose(45, "hoch", "hoch", **gross), 14))
# 34 Doppelgänger
def paar(n): return {
  "steht": [pose(0)], "winkt": folge(pose(0), pose(0, H, "gruessen", augen="froh", mund="lachen"), 6), "zeigt": folge(pose(0), pose(0, "zeigen_oben", H), 6), "zuckt": folge(pose(0), pose(0, aus="schulterzucken"), 6)}
o = dict(steht=[pose(0)], seite=[pose(45), pose(90)], sieht=[pose(90)], blick=[pose(90, **gross)], winkt=folge(pose(90), pose(90, H, "gruessen", augen="froh", mund="lachen"), 6), zeigt=folge(pose(90), pose(90, H, "zeigen_oben"), 6), hueften=folge(pose(90), pose(90, "hueften", "hueften", brauen="skeptisch"), 6), weicht=gang(90, 2, arm_l="abwehr", arm_r="abwehr", lehne=-10, **gross), abwehr=[pose(90, "abwehr", "abwehr", lehne=-10, **gross)])
d = dict(steht=[pose(270)], geht=gang(270), winkt=folge(pose(270), pose(270, H, "gruessen", augen="gross", mund="gerade"), 6), zeigt=folge(pose(270), pose(270, "zeigen_unten", H, augen="gross", mund="lachen"), 6), hueften=folge(pose(270), pose(270, "kopf", "hueften", augen="gross", mund="laecheln"), 6), grinst=folge(pose(270), pose(270, "abwehr", "zeigen_oben", augen="gross", mund="lachen"), 6))
satz("p6-ich", 1.75, **o); satz("p6-du", 1.75, **d)
# 48 Wolke mit Keller
satz("p6-wolke", 1.6, steht=[pose(180)], staunt=folge(pose(180), pose(180, aus="ueberraschung"), 5), zeigt=folge(pose(180), pose(180, "zeigen_oben", H), 5), dreht=[pose(135), pose(90), pose(45)], zuckt=folge(pose(0), pose(0, aus="schulterzucken", mund="schief"), 5))
# 50 Zu großes Gerät
A = dict(arm_l="zeigen_vorn", arm_r="zeigen_vorn")
satz("p6-geraet", 1.45, steht=[pose(45)], schiebt=gang(45, 2, lehne=18, augen="kneifen", mund="gepresst", **A), drueckt=folge(pose(45, "zeigen_vorn", "zeigen_vorn"), pose(45, "zeigen_vorn", "zeigen_vorn", lehne=22, **zieh), 4), prallt=[pose(45, "abwehr", "abwehr", lehne=-14, **gross)], muede=folge(pose(45), pose(45, "knie", "knie", lehne=16, augen="zu", mund="welle"), 5), zuckt=folge(pose(0), pose(0, aus="schulterzucken", brauen="sorge"), 5))
satz("p6-verein", 1.45, steht=[pose(225)], winkt=folge(pose(270), pose(270, H, "gruessen", augen="froh"), 5), schreck=folge(pose(270), pose(270, "kopf", "kopf", **gross), 5), weicht=[pose(270, "abwehr", "abwehr", lehne=-14, **gross)])
t = {"p6-lampe": teil("stehlampe", 4.2), "p6-pflanze": teil("pflanze", 3.0), "p6-tisch": teil("tisch", 3.0), "p6-werkzeug": teil("werkzeugkiste", 2.8), "p6-tasse": teil("tasse", 5)}
ablegen(HIER, {"p6-leer": sz("p6-leer", {"buehne": {"platte": [2, 2], "hoehe": 12}, "dinge": [], "figuren": [], "kamera": VOLL}, 1)}, {}, t)
