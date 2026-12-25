"""Szenen und Figurenbilder für Paket 4 (Räume, Kamera, Maßstab).  Aufruf: python3 pakete/p4/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *

# 18 Raum auf dem Kopf
szenerie("p4-kopf", 1.55, ort="wohnzimmer")
gross = dict(augen="gross", brauen="hoch", mund="staunen")
satz("p4-kopf-a", 1.55, geht=gang(45), zurueck=gang(225), wende=[pose(90), pose(135), pose(180)], wende2=[pose(270), pose(315), pose(0)], steht=[pose(45)])
# 19 Stadt aus Tasten
satz("p4-tasten", 1.0, geht=gang(45), steht=[pose(45)], staunt=folge(pose(45), pose(45, aus="ueberraschung"), 4), duckt=folge(pose(45), pose(45, aus="kopf-einziehen"), 4))
# 20 Tür ins Weite
satz("p4-weite", 1.6, steht=[pose(135)], zieht=folge(pose(135), pose(135, "zeigen_vorn", "zeigen_vorn"), 5), weht=folge(pose(135), pose(135, "abwehr", "abwehr", lehne=-10), 5),
     dreht=[pose(90), pose(45), pose(0)], staunt=folge(pose(0), pose(0, aus="begeisterung"), 5), geht=gang(135), winkt=folge(pose(0), pose(0, H, "winken", augen="froh"), 4))
# 22 Wände rücken näher
eng = pose(0, aus="kopf-einziehen", augen="gross", brauen="sorge", mund="welle"); druck = pose(0, "abwehr", "abwehr", augen="kneifen", brauen="sorge", mund="gepresst")
unruhig = pose(0, augen="gross", brauen="sorge", mund="klein")
satz("p4-waende", 1.6, steht=[pose(0)], schaut=[pose(315, augen="gross", brauen="hoch", mund="klein"), pose(45, augen="gross", brauen="hoch", mund="klein"), unruhig], duckt=folge(unruhig, eng, 6), drueckt=folge(eng, druck, 5), atmet=folge(eng, pose(0, aus="erleichterung"), 6))
# 29 Im Inneren des Geräts: sortieren, vom Band ins Fach dahinter
nimmt = pose(0, "unterarme_vor", "unterarme_vor", mund="ruhig"); wirft = pose(0, "unterarme_vor", "hoch", mund="ruhig", augen="froh"); wirft2 = pose(0, "hoch", "unterarme_vor", mund="ruhig", augen="froh")
satz("p4-innen", 1.45, a=[nimmt] + folge(nimmt, wirft, 5), b=[nimmt] + folge(nimmt, wirft2, 5))
satz("p4-traeger", 1.45, geht=gang(45, 2, arm_l="unterarme_vor", arm_r="unterarme_vor", mund="ruhig"))
# 31 Netz unter dem Boden
K = ["wohnhaus", "wohnblock", "hochhaus", "baum-klein"]
dinge = [D("h0", .8, .8, ding="hochhaus"), D("h1", 3.6, .7, ding="wohnblock"), D("h2", 6.6, .8, ding="wohnhaus"), D("h3", 9.2, .7, ding="hochhaus"),
         D("h4", .8, 3.9, ding="wohnhaus"), D("h5", 3.7, 3.8, ding="wohnhaus"), D("h6", 9.1, 3.6, ding="wohnblock"),
         D("h7", .8, 6.9, ding="wohnblock"), D("h8", 3.6, 7.1, ding="wohnhaus"), D("h9", 6.5, 7.0, ding="hochhaus"), D("h10", 9.2, 7.1, ding="wohnhaus")]
dinge += [D(f"b{i}", *p, ding="baum-klein") for i, p in enumerate([(2.5, 2.6), (5.6, 2.5), (8.4, 2.6), (2.5, 5.9), (8.3, 5.9), (5.4, 5.8)])]
szenerie("p4-stadt", 1.05, buehne={"platte": [11, 9], "hoehe": 12}, dinge=dinge)
satz("p4-netz", 0.62, steht=[pose(45)], staunt=folge(pose(45), pose(45, aus="ueberraschung"), 5), schaut=[pose(45, "knie", "knie", lehne=18, augen="gross", mund="staunen")])
# 32 Zeitraffer: dieselbe Person, nur der Bart wächst
for i, wer in enumerate(((), ("dreitagebart",), ("vollbart",), ("langer-bart",))):
    satz(f"p4-zeit{i}", 1.6, wer, steht=[pose(0, mund="ruhig")], zu=[pose(0, augen="zu", mund="ruhig")], **({"nimmt": folge(pose(0, mund="ruhig"), pose(0, "haende_bauch", "haende_bauch", augen="froh", mund="froh"), 6)} if i == 3 else {}))
# 36 Raum ohne Tür
ruhe = pose(45); schreck = pose(315, aus="ueberraschung"); tastet = pose(225, "zeigen_vorn", "zeigen_vorn"); tastet2 = pose(225, "zeigen_oben", "zeigen_vorn")
satz("p4-ohnetuer", 1.6, steht=[ruhe], pfeift=[pose(45, blick_y=-.6, mund="o")], dreht=[pose(0), pose(315), pose(270), pose(225)], schreck=folge(pose(315), schreck, 5), geht=gang(225),
     tastet=folge(pose(225), tastet, 5) + folge(tastet, tastet2, 4), zuckt=folge(pose(0), pose(0, aus="schulterzucken", brauen="sorge"), 5), weg=gang(45))
# 43 Kippende Bühne
for n, wer in (("a", ("dutt",)), ("b", ("runde-brille",))):
    satz("p4-kipp-" + n, 1.45, wer, steht=[pose(0)], rudert=folge(pose(0), pose(0, "hoch", "zeigen_seite", **gross), 5) + folge(pose(0, "hoch", "zeigen_seite", **gross), pose(0, "zeigen_seite", "hoch", **gross), 5),
         leer=folge(pose(45), pose(45, aus="schulterzucken"), 5), jubelt=folge(pose(0), pose(0, "hoch", "hoch", **gross), 5), duckt=folge(pose(315), pose(315, "abwehr", "abwehr", **gross), 5))
# 49 Schreibtisch als Landschaft
satz("p4-wandern", 1.0, geht=gang(45), steht=[pose(45)], schaut=folge(pose(45), pose(45, H, "ohr", augen="gross", mund="klein"), 4), jubelt=folge(pose(45), pose(45, "hoch", "hoch", augen="froh", mund="lachen"), 5))
# 51 Stadt im Karton
satz("p4-karton", 1.7, steht=[pose(90)], hoch=[pose(90, blick_y=-.8, augen="gross", mund="staunen")], beugt=folge(pose(90), pose(90, "knie", "knie", lehne=16, augen="gross", mund="staunen"), 6), zeigt=folge(pose(90, lehne=6), pose(90, H, "zeigen_vorn", lehne=6, augen="froh", mund="lachen"), 5))
satz("p4-winzig", 0.62, winkt=folge(pose(315), pose(315, "winken", H, augen="froh"), 5))

t = {"p4-" + k: teil(k, w) for k, w in dict(laptop=11, tasse=22).items()}
t |= {"p4-akten%d" % i: teil("akten", w) for i, w in ((1, 15), (2, 10))}
t |= {"p4-buch": teil("buch", 15), "p4-laptop-gross": teil("laptop", 17), "p4-klammer": teil("umschlag", 9)}
t |= {"p4-" + k: teil(k, 2.0) for k in ("wohnhaus", "wohnblock", "hochhaus", "baum-klein")}
t |= {"p4-m-" + k: teil(k, 3.0) for k in ("regal", "stuhl", "pflanze", "karton", "tisch", "karteikasten", "bildschirm", "laptop", "akten")}
t |= {"p4-bus": teil("bus", .62)}
t |= {"p4-k-" + k: teil(k, 2.9) for k in ("karton", "pflanze", "akten", "stuhl", "koffer", "buch", "ordner", "server")}
ablegen(HIER, z, m, t)
