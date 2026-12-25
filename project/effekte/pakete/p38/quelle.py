"""Figurenbilder für Paket 38 (Garten und Wetter).  Aufruf: python3 project/effekte/pakete/p38/quelle.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haltung import *
H = "haengend"

# 339 Gießkanne mit Loch: Die Kanne hängt an der nahen Hand
TRAGT = [(20, .12, 44), (20, .3, 31)]; GIESST = [(20, .35, 46), (16, .78, 50)]; GUCKT = [(20, .35, 50), (15, .72, 66)]
t0, t1 = ruhe(90, (TRAGT, H)), ruhe(90, (GIESST, H), lehne=5); t2 = pose(90, (GIESST, H), lehne=9, augen="gross", brauen="hoch", mund="klein")
t3 = pose(90, (GUCKT, "gestik"), augen="gross", brauen="hoch", mund="klein"); t4 = pose(45, (TRAGT, H), **SORGE); t5 = pose(-45, (H, TRAGT), **STAUNT)
leute("p38giesskanne", 2.9, 2.0, geht=gang(90, 2, arm_l=TRAGT, mund="ruhig"), eilt=gang(90, 2, arm_l=TRAGT, lehne=6, augen="halb", mund="gepresst"), steht=t0, giesst=kette(t0, t1, n=6), stutzt=kette(t1, t2, n=5), senkt=kette(t2, t0, n=5),
    schaut=kette(t2, t3, n=6), dreht=kette(t3, dict(t3, theta=45, arm_l=TRAGT, arm_r=H), dict(t4, theta=0), dict(t4, theta=-45, arm_l=H, arm_r=TRAGT), t5, n=3))

# 340 Vogelscheuche
a0 = pose(90, ("haende_brust", "haende_brust"), **SORGE); a1 = ruhe(90, (H, H), augen="gross", brauen="hoch", mund="klein")
a2 = pose(90, ("zeigen_oben", H), augen="gross", brauen="hoch", mund="klein"); a3 = pose(90, ([(20, .4, 50), (14, .78, 82)], H), brauen="hoch", mund="o")
a4 = pose(0, ("hoch", "praesentieren"), **FROH)
leute("p38scheuche", 3.0, 2.0, bangt=kette(a0, dict(a0, lehne=-4), a0, n=3), schleicht=gang(90, 2, arm_l="haende_brust", arm_r="haende_brust", **SORGE), stutzt=kette(a0, a1), geht=gang(90, 2, augen="gross", brauen="hoch", mund="klein"), greift=kette(a1, a2, a3), hebt=kette(a3, dict(a3, **FROH), a4, n=7))

# 341 Samentütchen: drei Gärten, drei Personen
WURF = [(18, .1, 52), (20, -.45, 66)]; FANG = [(18, .35, 50), (12, .6, 86)]
for n, wer in (("a", ("strohhut",)), ("b", ("dutt",)), ("c", ("vollbart",))):
    h0 = ruhe(45, (H, "erklaeren_tief")); h1 = ruhe(45, (H, H)); aus = pose(45, (H, WURF), lehne=-6, mund="gepresst"); wirft = pose(45, (H, "zeigen_oben"), lehne=8, **FROH)
    links = pose(-45, (FANG, H), augen="gross", brauen="hoch", mund="lachen"); saet = ruhe(45, (H, "zeigen_vorn"), lehne=5, blick_y=.4); staunt = pose(45, (H, "praesentieren"), **FROH)
    leute("p38samen-" + n, 3.0, 2.0, wer, haelt=h0, wirft=kette(h0, aus, wirft, n=5), ruht=kette(wirft, h1), steht=h1, wartet=ruhe(-45), faengt=kette(ruhe(-45), links, n=6), saet=kette(links, dict(h0, theta=0), saet, n=4), schuettelt=kette(saet, dict(saet, lehne=8), saet, n=2), staunt=kette(saet, staunt), zeigt=kette(staunt, pose(45, (H, "hoch"), **FROH)), nimmt=kette(staunt, h0))

# 342 Kompost
k0 = ruhe(45); hebt = ruhe(45, (H, "praesentieren")); hol = pose(45, (H, WURF), lehne=-7, mund="gepresst"); los = pose(45, (H, "zeigen_oben"), lehne=8, mund="gepresst", augen="halb")
s0 = pose(45, aus="enttaeuschung"); w0 = ruhe(45, ("hueften", "hueften")); st1 = pose(45, ("abwehr", "abwehr"), **STAUNT); fr = pose(45, ("hoch", "hoch"), **FROH)
buck = pose(-45, ("zeigen_unten", H), lehne=10, mund="welle", brauen="sorge")
leute("p38kompost", 2.9, 2.0, ("haarbueschel",), truebe=s0, greift=kette(s0, buck, hol, n=5), wirft=kette(hol, los, n=4), nochmal=kette(los, buck, hol, n=5), wartet=kette(los, w0), staunt=kette(w0, st1), jubelt=kette(st1, fr))

# 343 Blitzableiter: links hilft später, in der Mitte trifft es, rechts schaut zu
z0 = ruhe(0); z1 = pose(0, ("hoch", "hoch"), augen="gross", brauen="hoch", mund="staunen", beine="breit"); z2 = pose(0, ("locker", "locker"), **MUEDE)
z3 = pose(0, ("kopf", "kopf"), augen="kneifen", brauen="sorge", mund="gepresst"); z4 = pose(-45, (H, H), augen="gross", brauen="hoch", mund="klein"); z5 = pose(-45, ("hueften", "hueften"), **FROH)
leute("p38blitz-mitte", 2.8, 1.9, steht=z0, zuckt=[z1], rauch=kette(z1, z2, n=5), geht=gang(90, 2, **MUEDE), duckt=kette(z2, z3), schaut=kette(z3, z4), froh=kette(z4, z5))
b0 = ruhe(45); b1 = pose(45, (H, "kinn"), brauen="hoch", mund="klein"); HALT = [(20, .3, 48), (16, .7, 54)]; b2 = ruhe(90, (HALT, "zeigen_vorn"))
leute("p38blitz-links", 2.8, 1.9, ("runde-brille",), steht=b0, denkt=kette(b0, b1), weg=gang(90, 2, mund="ruhig"), traegt=gang(90, 2, arm_l=HALT, arm_r="zeigen_vorn", mund="gepresst"), haelt=b2, stellt=kette(b2, dict(b2, lehne=7, mund="gepresst"), b2, n=4), froh=kette(b2, pose(45, (H, "praesentieren"), **FROH)))
r0 = ruhe(-45); leute("p38blitz-rechts", 2.8, 1.9, ("langer-bart",), steht=r0, erschrickt=kette(r0, pose(-45, ("haende_brust", "haende_brust"), **SORGE), n=4), ruht=kette(pose(-45, ("haende_brust", "haende_brust"), **SORGE), r0), froh=kette(r0, pose(-45, ("daumen", H), **FROH)))

# 344 Siebzig Prozent: links mit Schirm, rechts mit Schwimmreifen (keine Kleidung, FIGUR.md)
SCHIRM = [(20, .25, 46), (14, .62, 56)]
e0 = ruhe(45, (H, SCHIRM)); e1 = pose(45, (H, SCHIRM), augen="gross", brauen="hoch", mund="klein"); e2 = pose(20, ("zucken", SCHIRM), brauen="sorge", mund="schief"); e3 = pose(45, ("hueften", SCHIRM), **FROH)
leute("p38prozent-a", 3.0, 2.0, ("bommelmuetze",), steht=e0, schaut=kette(e0, dict(e0, blick_y=-.5, mund="klein")), stutzt=kette(e0, e1), verlegen=kette(e1, e2), wieder=kette(e2, e0), froh=kette(e0, e3))
f0 = ruhe(-45, ("hueften", "hueften")); f1 = pose(0, ("hoch", "hoch"), **FROH); f2 = pose(0, ("abwehr", "abwehr"), **STAUNT); f3 = pose(0, ("offen", "offen"), **MUEDE)
leute("p38prozent-b", 3.0, 2.0, ("seitenscheitel",), steht=f0, schaut=kette(f0, dict(f0, blick_y=-.5, mund="klein")), jubelt=kette(f0, f1), wippt=kette(f1, dict(f1, kopf_dz=-1.5), f1, n=4), wieder=kette(f1, f0), nass=kette(f0, f2, n=4), truebe=kette(f2, f3))

# 358 Schwall oder Hahn: blickt nach links (gespiegelt gesetzt)
j0 = ruhe(45); j1 = pose(45, ("abwehr", "abwehr"), lehne=-10, **STAUNT); j2 = pose(45, ("offen", "offen"), **MUEDE); j3 = pose(45, (H, "kinn"), brauen="hoch", mund="klein"); j4 = pose(45, (H, "erklaeren"), **FROH)
VOR = [(20, .3, 44), (15, .85, 46)]; DREHT = [(18, .35, 52), (12, .75, 78)]; DREHT2 = [(18, .35, 52), (13, .72, 70)]
j5 = ruhe(90, (H, DREHT)); j6 = ruhe(90, (H, DREHT2)); j7 = pose(45, ("hueften", "praesentieren"), **FROH)
leute("p38hahn", 2.9, 2.0, ("pferdeschwanz",), steht=j0, weicht=kette(j0, j1, n=4), nass=kette(j1, j2), denkt=kette(j2, j3), idee=kette(j3, j4), geht=gang(90, 2, arm_r=VOR, mund="ruhig"), setzt=kette(dict(j5, arm_r=VOR), j5), dreht=kette(j5, j6, j5, j6, n=4), froh=kette(j6, j7))

# 374 Zwei Bäume im Wind
l0 = ruhe(45, (H, "zeigen_vorn")); l1 = pose(45, ("hoch", "hoch"), **dict(STAUNT, brauen="sorge")); l2 = pose(45, ("abwehr", "abwehr"), **STAUNT); l3 = pose(-45, (H, H), augen="gross", brauen="hoch", mund="klein", blick_y=.6)
leute("p38wurzeln", 2.5, 1.8, ("eine-locke",), lehnt=l0, windet=kette(l0, dict(l0, lehne=9, augen="kneifen", mund="gepresst"), n=5), kippt=kette(dict(l0, lehne=9), dict(l1, lehne=12), l1, n=5), schaut=kette(l1, l2), dreht=kette(l2, dict(l3, theta=0), l3, n=4), zeigt=kette(l3, pose(-45, ("praesentieren", H), **FROH)))

# 376 Schirm ohne Stoff: links überreicht, rechts nimmt an (gespiegelt)
AUFHAND = [(20, .3, 46), (15, .7, 48)]; NIMMT = [(20, .35, 48), (15, .75, 54)]
g0 = pose(45, (AUFHAND, "zeigen_vorn"), mund="lachen", augen="froh"); g1 = pose(45, (AUFHAND, "zeigen_vorn"), mund="lachen", augen="froh", lehne=9); g2 = ruhe(45, (H, H)); g3 = pose(45, ("haende_bauch", "haende_bauch"), **FROH)
g4 = pose(0, ("hoch", "hoch"), brauen="hoch", mund="schief")
leute("p38stoff-a", 2.9, 2.0, ("tolle",), haelt=g0, reicht=kette(g0, g1), laesst=kette(g1, g2), klatscht=kette(g2, pose(45, ("unterarme_vor", "unterarme_vor"), **FROH), g3, n=3), ruht=kette(g3, g2), schuetzt=kette(g2, g4))
OBEN = [(20, .4, 45), (16, .85, 54)]
o0 = ruhe(45); o1 = pose(45, (H, "zeigen_vorn"), **FROH); o2 = pose(45, ("hueften", OBEN), **FROH); o3 = pose(45, (H, OBEN), augen="gross", brauen="hoch", mund="klein", blick_y=-.6); o4 = pose(45, (H, OBEN), lehne=-3, **MUEDE)
leute("p38stoff-b", 2.9, 2.0, ("bob-mit-pony",), steht=o0, nimmt=kette(o0, o1), stolz=kette(o1, o2), stemmt=kette(o2, dict(o2, lehne=-5, augen="kneifen", mund="gepresst"), o2, n=3), schaut=kette(o2, o3), traurig=kette(o3, o4))

# 455 Baum für später: dieselbe Person jung, erwachsen, alt; dazu ein Kind
PFLANZT = [(20, .3, 26), (15, .72, 14)]
kn = pose(90, (PFLANZT, PFLANZT), beine=KNIEN, lehne=6, mund="ruhig", blick_y=.4); kd = dict(kn, lehne=10); hoch = ruhe(45)
leute("p38baum-jung", 2.7, 1.9, kniet=kette(kn, kd, kn, n=4), auf=kette(kn, ruhe(90), hoch, n=5), steht=hoch)
leute("p38baum-mittel", 2.7, 1.9, ("vollbart",), steht=kette(hoch, pose(45, (H, "hueften"), blick_y=-.4, mund="ruhig")))
sz = ruhe(20, ("knie", "knie"), beine=SITZEN); al = ruhe(20)
leute("p38baum-alt", 2.7, 1.9, ("langer-bart",), steht=al, setzt=kette(al, sz, n=8), sitzt=sz, schaut=kette(sz, dict(sz, theta=45, augen="froh", mund="lachen")), winkt=kette(dict(sz, theta=45, augen="froh", mund="lachen"), pose(45, ("knie", "winken"), beine=SITZEN, **FROH)))
kc = pose(90, (PFLANZT, PFLANZT), beine=KNIEN, lehne=6, **FROH); TOPF = [(20, .3, 46), (14, .72, 52)]
leute("p38baum-kind", 3.3, 2.0, ("kind",), geht=gang(90, 2, arm_l=TOPF, arm_r=TOPF, mund="lachen"), kniet=kette(ruhe(90, (TOPF, TOPF)), kc, n=6), klopft=kette(kc, dict(kc, lehne=10), kc, n=4))
fertig()
