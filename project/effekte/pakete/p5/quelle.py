"""Figurenbilder für Paket 5 (Dinge mit Eigenleben).  Aufruf: python3 pakete/p5/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
gross = dict(augen="gross", brauen="hoch", mund="staunen")
# 13 Endlosformular
satz("p5-formular", 1.65, steht=[pose(45)], schreibt=folge(pose(45), pose(45, H, "zeigen_unten", lehne=8), 4), geht=gang(45, 2, arm_r="zeigen_vorn", lehne=12, augen="gross", brauen="sorge", mund="staunen"),
     muede=folge(pose(45), pose(45, "knie", "knie", lehne=16, augen="zu", mund="welle"), 5), schaut=[pose(45, augen="gross", mund="klein")], zuckt=folge(pose(0), pose(0, aus="schulterzucken", brauen="sorge"), 5))
# 14 Niesender Aktenberg
satz("p5-niesen", 1.45, steht=[pose(45)], ohren=folge(pose(45), pose(45, "ohr", "ohr", augen="gross", brauen="sorge", mund="klein"), 5), weht=[pose(45, "hoch", "abwehr", lehne=-22, augen="kneifen", mund="staunen")],
     staunt=folge(pose(45), pose(45, aus="ueberraschung"), 5), daumen=folge(pose(0), pose(0, H, "daumen", augen="froh", mund="lachen"), 5))
# 16 Drucker im Rausch
satz("p5-drucker", 1.45, steht=[pose(45)], schaut=[pose(315)], duckt=folge(pose(315), pose(315, "kopf", "kopf", **gross), 5), abwehr=folge(pose(45), pose(45, "abwehr", "abwehr", lehne=-8, **gross), 5), zuckt=folge(pose(0), pose(0, aus="schulterzucken", brauen="sorge"), 5))
# 21 Falscher Schatten
satz("p5-schatten", 1.55, steht=[pose(45)], pfeift=[pose(45, mund="o", blick_y=-.6)], dreht=[pose(90), pose(135), pose(180)], sieht=[pose(225)], ratlos=folge(pose(45), pose(0, "haengend", "hinterkopf", brauen="skeptisch", mund="schief"), 5))
# 26 Faxgerät als Fossil
a = pose(45, H, "zeigen_unten", lehne=20, mund="ruhig"); b = pose(45, H, "zeigen_vorn", lehne=16, mund="ruhig")
satz("p5-fossil", 1.7, pinselt=[a] + folge(a, b, 5), staunt=folge(a, pose(45, aus="ueberraschung", lehne=-6), 5), liest=folge(pose(45), pose(45, "haende_bauch", "haende_bauch", augen="gross", mund="klein"), 4), freut=folge(pose(45), pose(45, "hoch", "hoch", augen="froh", mund="lachen"), 5))
# 46 Stille Post der Geräte
satz("p5-post", 1.6, wartet=[pose(315)], nimmt=folge(pose(315), pose(315, "zeigen_oben", "zeigen_vorn", augen="froh"), 5), haelt=folge(pose(0), pose(0, "haende_bauch", "haende_bauch", augen="gross", brauen="skeptisch", mund="schief"), 5))
# 57 Streik der Geräte
satz("p5-streik", 1.6, steht=[pose(135)], tippt=folge(pose(135), pose(135, "zeigen_oben", H), 4), stutzt=folge(pose(135), pose(135, "zucken", "zucken"), 5), dreht=[pose(135), pose(90), pose(45), pose(0)], zuckt=folge(pose(0), pose(0, aus="schulterzucken", brauen="sorge"), 5),
     idee=folge(pose(0), pose(0, H, "zeigen_oben", augen="gross", mund="lachen"), 4), geht=gang(225), kommt=gang(45), traegt=gang(45, 2, arm_l="unterarme_vor", arm_r="unterarme_vor"), haelt=[pose(135, "unterarme_vor", "unterarme_vor")], jubelt=folge(pose(135), pose(135, "hoch", "hoch"), 5))
# 58 Daten auf der Flucht
satz("p5-flucht", 1.45, pfeift=[pose(45, "ruecken", "ruecken", mund="o", blick_y=-.6)], steht=[pose(45, "ruecken", "ruecken")], hebt=[pose(45, "ruecken", "ruecken", augen="gross", mund="klein")], dreht=[pose(0), pose(315)], schreck=folge(pose(315), pose(315, "kopf", "kopf", **gross), 5))
# 59 Flüsternde Server
satz("p5-server", 1.65, schreibt=[pose(0, "haende_bauch", "haende_bauch", mund="ruhig", blick_y=.5)], horcht=folge(pose(0), pose(0, "haengend", "ohr", augen="gross", brauen="skeptisch", mund="klein"), 4), seite=[pose(45), pose(90), pose(135)], sieht=[pose(180)], ertappt=folge(pose(180), pose(180, "hueften", "hueften"), 5))
t = {"p5-" + k: teil(k, 2.8) for k in ("tisch", "pflanze", "stuhl", "papierkorb", "tasse", "werkzeugkiste", "regal")}
t["p5-tisch"] = teil("tisch", 3.3)
t["p5-werkzeugkiste"] = teil("werkzeugkiste", 3.2)
t |= {"p5-t-" + k: teil(k, 5) for k in ("tasse", "karteikasten")}
ablegen(HIER, {"p5-leer": sz("p5-leer", {"buehne": {"platte": [2, 2], "hoehe": 12}, "dinge": [], "figuren": [], "kamera": VOLL}, 1)}, {}, t)
