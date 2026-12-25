"""Figurenbilder für Paket 35 (Wasser und Schiffe).  Aufruf: python3 project/effekte/pakete/p35/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
gross = dict(augen="gross", brauen="hoch", mund="staunen")
ernst = dict(augen="kneifen", mund="gepresst")
F = lambda a, b, n=6: folge(a, b, n)
# 326 Mühle
satz("p35-mueller", 1.95, ("kochmuetze",), wartet=[pose(270)], schaut=[pose(270, blick_y=-.7, augen="gross", mund="klein")], kratzt=F(pose(270, augen="gross", mund="klein"), pose(270, "hinterkopf", H, brauen="skeptisch", mund="schief")), geht=gang(270),
     hebt=F(pose(315), pose(0, "hoch", "hoch", blick_y=-.6), 7), froh=F(pose(45), pose(45, "hoch", "hoch", augen="froh", mund="lachen")))
# 333 Fähre
satz("p35-ufer", 1.7, ("bommelmuetze",), steht=[pose(90)], uhr=F(pose(90), pose(90, "uhr", H, blick_y=.5)), seufzt=F(pose(90), pose(90, H, H, augen="zu", mund="welle", lehne=6)), staunt=F(pose(90), pose(90, "haende_brust", H, **gross)), huepft=[pose(90, "hoch", "locker", beine="huepfen", augen="froh", mund="lachen")], hockt=[pose(90, "locker", "locker", beine="landen")])
satz("p35-leger", 1.7, ("dutt",), steht=[pose(90)], uhr=F(pose(90), pose(90, "uhr", H, blick_y=.5, brauen="skeptisch")), idee=F(pose(90), pose(90, "zeigen_oben", H, augen="gross", mund="lachen")), traegt=[pose(90, "unterarme_vor", "unterarme_vor")], wirft=F(pose(90, "unterarme_vor", "unterarme_vor"), pose(90, "zeigen_vorn", "zeigen_vorn", lehne=14), 5), huepft=[pose(90, "unterarme_vor", "unterarme_vor", beine="huepfen")], hockt=[pose(90, "unterarme_vor", "unterarme_vor", beine="landen")], winkt=F(pose(270), pose(270, H, "gruessen", augen="froh", mund="lachen")))
satz("p35-koffer", 1.7, ("fedora",), steht=[pose(90)], uhr=F(pose(90), pose(90, "uhr", H, blick_y=.5)), sitzt=[pose(90, "kinn", "knie", beine="sitzen_hocker", mund="schief")], staunt=F(pose(90, "kinn", "knie", beine="sitzen_hocker"), pose(90, "haende_brust", "knie", beine="sitzen_hocker", **gross)))
# 361 Goldwäsche
G = lambda **k: pose(0, "gestik_tief", "gestik_tief", **k)
satz("p35-gold", 3.9, ("strohhut",), haelt=[G(mund="ruhig", blick_y=.8)], links=F(G(mund="ruhig", blick_y=.8), G(mund="gepresst", blick_y=.8, blick=-.6, lehne=-6)), rechts=F(G(mund="ruhig", blick_y=.8), G(mund="gepresst", blick_y=.8, blick=.6, lehne=6)), staunt=F(G(mund="ruhig", blick_y=.8), G(**dict(gross, blick_y=.7))), froh=F(G(**dict(gross, blick_y=.7)), G(augen="froh", mund="lachen")))
# 367 Leuchtturm
satz("p35-waerter", 1.0, ("vollbart",), steht=[pose(270)], greift=F(pose(270), pose(270, "zeigen_oben", H)), zieht=F(pose(270, "zeigen_oben", H), pose(270, "zeigen_unten", H, lehne=8)), froh=F(pose(270), pose(270, "hoch", "hoch", augen="froh", mund="lachen")))
satz("p35-boot", .95, ("bommelmuetze",), rudert=[pose(90, "zeigen_vorn", "zeigen_vorn", beine="sitzen_hocker")], sucht=[pose(90, H, "ohr", beine="sitzen_hocker", augen="gross", mund="klein")], froh=[pose(90, "hoch", "hoch", beine="sitzen_hocker", augen="froh", mund="lachen")])
# 372 Schiff ohne Steuermann
for k, w in (("a", "dutt"), ("b", "zylinder"), ("c", "kopftuch")):
    satz("p35-deck" + k, 1.15, (w,), winkt=F(pose(0, H, "gruessen", augen="froh", mund="lachen"), pose(0, H, "hoch", augen="froh", mund="lachen"), 6), starr=[pose(0, H, "hoch", **gross)])
# 395 Floß
satz("p35-bastler", 2.0, ("schiebermuetze",), steht=[pose(270)], schaut=[pose(90, "kinn", H, brauen="hoch", blick_y=.3)], idee=F(pose(90, "kinn", H), pose(90, "zeigen_oben", H, augen="gross", mund="lachen")), hebt=F(pose(270, "unterarme_vor", "unterarme_vor", lehne=10), pose(270, "hoch", "hoch", **ernst), 6), traegt=[pose(90, "hoch", "hoch", **ernst)], wirft=F(pose(90, "hoch", "hoch", **ernst), pose(90, "zeigen_vorn", "zeigen_vorn", lehne=12, mund="o"), 4), knotet=[pose(90, "unterarme_vor", "haende_brust", blick_y=.6), pose(90, "haende_brust", "unterarme_vor", blick_y=.6)], geht=gang(90), huepft=[pose(90, "hoch", "hoch", beine="huepfen", **gross)], hockt=[pose(90, "zeigen_vorn", "zeigen_vorn", beine="landen", **gross)], schwankt=[pose(90, "steif", "zeigen_vorn", lehne=q, **gross) for q in (-8, -4, 0, 4, 8)], froh=F(pose(45), pose(45, "hoch", "hoch", augen="froh", mund="lachen")))
# 404 Netz
satz("p35-fischer", 1.6, ("bommelmuetze",), haelt=[pose(90, "unterarme_vor", "unterarme_vor", blick_y=.6)], zieht=F(pose(90, "unterarme_vor", "unterarme_vor", blick_y=.6), pose(90, "haende_brust", "haende_brust", lehne=-12, **ernst)))
satz("p35-schreiber", 1.6, ("runde-brille",), schaut=[pose(270, "unterarme_vor", "unterarme_vor", blick_y=.7)], schreibt=[pose(270, "unterarme_vor", a, blick_y=.5, mund="laecheln") for a in ("unterarme_vor", "gestik_tief", "haende_brust", "gestik_tief")], froh=[pose(0, "gestik_tief", "daumen", augen="froh", mund="laecheln")])
# 432 Dosentelefon
satz("p35-links", 2.2, ("locken-kurz",), ruft=[pose(90, "gruessen", "gruessen", mund=q, augen="kneifen") for q in ("o", "lachen")], steht=[pose(90)], hebt=F(pose(90), pose(90, H, "hoch")), wirft=F(pose(90, H, "hoch"), pose(90, H, "zeigen_vorn", lehne=10), 4), haelt=F(pose(90, H, "zeigen_vorn"), pose(90, H, "haende_brust")), spricht=[pose(90, H, "haende_brust", mund=q) for q in ("sprechen", "o", "lachen", "klein")], froh=[pose(90, H, "haende_brust", augen="froh", mund="lachen")])
satz("p35-rechts", 2.2, ("bob-mit-pony",), horcht=[pose(270, "ohr", H, brauen="hoch", mund="klein")], ratlos=F(pose(315), pose(315, aus="schulterzucken", brauen="sorge")), faengt=F(pose(270), pose(270, "hoch", "hoch", **gross), 5), ans=F(pose(315, H, H), pose(315, "ohr", H, blick=-.5, mund="klein")), froh=F(pose(315, "ohr", H, mund="klein"), pose(315, "ohr", "hoch", augen="froh", mund="lachen")))
# 440 Dampfer
satz("p35-taufe", 1.45, ("melone",), steht=[pose(180)], wirft=F(pose(180), pose(180, "hoch", "hoch"), 5), dreht=[pose(135), pose(90), pose(45), pose(0)], ratlos=F(pose(0), pose(0, aus="schulterzucken", brauen="sorge")))
satz("p35-gast", 1.45, ("lockenmaehne",), klatscht=[pose(180, "haende_brust", "haende_brust"), pose(180, "gestik_tief", "gestik_tief")], schreckt=F(pose(180), pose(180, "hoch", "hoch", lehne=4)))
# 457 Muschel
O = lambda r="ohr", **k: pose(0, H, r, **k)
satz("p35-ohr", 4.3, ("bob-mit-pony",), schaut=[pose(0, H, "haende_brust", blick_y=.6)], hebt=F(pose(0, H, "haende_brust", blick_y=.6), O(brauen="hoch"), 8), lauscht=F(O(brauen="hoch"), O(augen="gross", brauen="hoch", mund="klein", blick=.6)), zu=F(O(augen="gross", brauen="hoch", mund="klein"), O(augen="zu", mund="laecheln", lehne=3)), wiegt=[O(augen="zu", mund="laecheln", lehne=q) for q in (-4, -3, -2, -1, 0, 1, 2, 3, 4)])
ablegen(HIER, z, m)
