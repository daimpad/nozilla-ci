"""Figurenbilder für Paket 36 (Berge und Wege).  Aufruf: python3 project/effekte/pakete/p36/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
gross = dict(augen="gross", brauen="hoch", mund="staunen")
ernst = dict(augen="kneifen", mund="gepresst")
F = lambda a, b, n=6: folge(a, b, n)
# 317 Trampelpfad
for k, w in (("a", "fedora"), ("b", "dutt"), ("c", "bommelmuetze")):
    satz("p36-weg" + k, 1.35, (w,), quer=gang(90), hin=gang(45), auf=gang(135), steht=[pose(90)], sieht=[pose(45, blick_y=.5, brauen="hoch")], froh=F(pose(45), pose(45, "hoch", "hoch", augen="froh", mund="lachen")))
# 325 Funkelnder Abzweig, 334 Seilbahn
for k, w in (("a", "strohhut"), ("b", "locken-kurz"), ("c", "runde-brille")):
    satz("p36-gruppe" + k, 1.75, (w,), geht=gang(90), steht=[pose(90)], staunt=F(pose(90), pose(90, "haende_brust", "haende_brust", **gross)), eilt=gang(90, augen="gross", mund="lachen", brauen="hoch"), horcht=F(pose(90, **gross), pose(270, aus="ueberraschung")), zurueck=gang(270, brauen="sorge", mund="schief"), froh=[pose(90, augen="froh")])
satz("p36-lader", 1.6, ("schirmmuetze",), legt=F(pose(90, "unterarme_vor", "unterarme_vor"), pose(90, "zeigen_vorn", "zeigen_vorn", lehne=8)), wartet=[pose(90, "hueften", "hueften", mund="schief", brauen="skeptisch")], stau=F(pose(90), pose(45, "kopf", "kopf", **dict(gross, brauen="sorge"))), froh=F(pose(45), pose(45, "hoch", "hoch", augen="froh", mund="lachen")))
satz("p36-leser", 1.6, ("bob-mit-pony",), wartet=[pose(270, "uhr", H, blick_y=.4)], nimmt=F(pose(270, "unterarme_vor", "unterarme_vor"), pose(270, "zeigen_vorn", "zeigen_vorn", lehne=8)), froh=F(pose(315), pose(315, "hoch", "hoch", augen="froh", mund="lachen")))
# 335 Wanderkarte
K = lambda **k: pose(90, "unterarme_vor", "unterarme_vor", **k)
satz("p36-karte", 2.35, ("strohhut",), geht=gang(90, arm_l="unterarme_vor", arm_r="unterarme_vor", blick_y=.5), wankt=[K(lehne=q, **gross) for q in (0, 6, 12, 16, 12, 6, 0, -6, -10, -6, 0)], schaut=[K(blick_y=.9, augen="gross", mund="klein")], prueft=[K(blick_y=.5, brauen="skeptisch", mund="schief")], zeichnet=[pose(90, "unterarme_vor", a, blick_y=.5, mund="gepresst") for a in ("unterarme_vor", "gestik_tief", "haende_brust", "gestik_tief")], froh=[K(augen="froh", mund="laecheln")])
# 365 Brücke
satz("p36-links", 1.7, ("bauhelm",), schiebt=[pose(90, "zeigen_vorn", "zeigen_vorn", lehne=q, **ernst) for q in (4, 8, 12, 8)], geht=gang(90), staunt=F(pose(90), pose(90, "haende_brust", H, blick_y=.5, **gross)), ratlos=F(pose(45), pose(45, aus="schulterzucken", brauen="sorge")), misst=[pose(90, "zeigen_vorn", "zeigen_vorn", blick_y=.5, **dict(mund="gepresst"))], froh=F(pose(90), pose(90, H, "gruessen", augen="froh", mund="lachen")))
satz("p36-rechts", 1.7, ("dutt",), schiebt=[pose(270, "zeigen_vorn", "zeigen_vorn", lehne=q, **ernst) for q in (4, 8, 12, 8)], geht=gang(270), staunt=F(pose(270), pose(270, H, "haende_brust", blick_y=-.4, **gross)), ratlos=F(pose(315), pose(315, aus="schulterzucken", brauen="sorge")), misst=[pose(270, "zeigen_vorn", "zeigen_vorn", mund="gepresst")], froh=F(pose(270), pose(270, "gruessen", H, augen="froh", mund="lachen")))
# 379 Navi
N = lambda th=90, **k: pose(th, H, "haende_brust", **k)
satz("p36-navi", 1.9, ("lockenmaehne",), geht=gang(90, arm_r="haende_brust", blick_y=.4), stutzt=F(N(blick_y=.4), N(lehne=-6, **gross)), geraet=[N(blick_y=.6, brauen="skeptisch", mund="schief")], see=[N(blick_y=0, brauen="hoch", mund="klein")], entscheidet=F(N(brauen="skeptisch"), pose(90, H, H, mund="laecheln")), auf=gang(135), quer=gang(90), hin=gang(45), froh=F(pose(45), pose(45, H, "daumen", augen="froh", mund="laecheln")))
# 393 Gipfel
satz("p36-gipfel", 2.0, ("bommelmuetze",), geht=gang(90, arm_r="haende_brust"), steckt=F(pose(90, "hoch", "hoch"), pose(90, "gestik_tief", "gestik_tief", lehne=12, **ernst)), jubelt=F(pose(45), pose(45, "hoch", "hoch", augen="froh", mund="lachen")), dreht=[pose(90), pose(135), pose(180)], haengt=[pose(180, lehne=0)], kratzt=F(pose(180), pose(180, "hinterkopf", H)), los=gang(90))
# 394 Seilschaft
for k, w in (("a", "bauhelm"), ("b", "zwei-knoten"), ("c", "vollbart")):
    satz("p36-seil" + k, 1.6, (w,), geht=gang(90, arm_l="haende_bauch", arm_r="haende_bauch"), stemmt=F(pose(90, "haende_bauch", "haende_bauch"), pose(90, "haende_bauch", "haende_bauch", lehne=16, beine="breit", **ernst), 4), blick=[pose(270, "haende_bauch", "haende_bauch", **gross)], faellt=[pose(90, "hoch", "hoch", beine="huepfen", **gross)], haengt=[pose(90, "hoch", "hoch", beine="huepfen", augen="gross", mund="welle", brauen="sorge")], froh=[pose(90, "haende_bauch", "gruessen", augen="froh", mund="lachen")])
# 397 Wetterhahn
satz("p36-dach", 1.9, ("schiebermuetze",), links=[pose(315, "knie", "knie", beine="sitzen_hocker", blick_y=-.3, augen="gross")], mitte=[pose(0, "knie", "knie", beine="sitzen_hocker", mund="schief", blick=-.7), pose(0, "knie", "knie", beine="sitzen_hocker", mund="schief", blick=.7)], rechts=[pose(45, "knie", "knie", beine="sitzen_hocker", blick_y=-.2, mund="ruhig")], zeigt=F(pose(45, "knie", "knie", beine="sitzen_hocker"), pose(45, "knie", "zeigen_vorn", beine="sitzen_hocker", augen="froh", mund="laecheln")))
# 433 Nebel
satz("p36-nebel", 2.3, ("beanie",), geht=gang(90, arm_r="gestik_tief", blick_y=.4), steht=[pose(90, H, "gestik_tief", augen="gross", mund="klein", blick_y=.4)], tastet=F(pose(90, H, "gestik_tief", augen="gross", mund="klein", blick_y=.4), pose(90, "gestik", "zeigen_vorn", augen="gross", mund="klein", blick_y=.4, lehne=5)), froh=F(pose(90), pose(45, H, "hoch", augen="froh", mund="lachen")))
ablegen(HIER, z, m)
