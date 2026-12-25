"""Figurenbilder für Paket 39 (Sommer, Winter, Nacht und Feuer).  Aufruf: python3 project/effekte/pakete/p39/quelle.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haltung import *
H = "haengend"
SCHAUT = dict(augen="gross", brauen="hoch", mund="klein")

# Sprung: in die Knie, abstoßen, Beine anziehen, Füße nach unten, in den Knien landen
def bein(knie, fuss, heb, x=8): return dict(links=[(-x, 0, 26), (-x, *knie), (-x, *fuss)], rechts=[(x, 0, 26), (x, knie[0] + .06, knie[1]), (x, *fuss)], hebung=heb, vorn=False)
HOCKE, STRECKT, ZIEHT, LANDET = bein((.34, 12), (0, 2), -8), bein((.05, 14), (-.03, 2), 1), bein((.5, 20), (.1, 10), 0), bein((.16, 14), (.1, 2), 0)
def sprung(th, unten, oben, **k): return kette(*[pose(th, (a, a), beine=b, lehne=l, **k) for a, b, l in ((unten, HOCKE, 12), (oben, STRECKT, 4), (oben, ZIEHT, 6), (oben, LANDET, 2), (unten, HOCKE, 12))], n=2)

# 366 Lagerfeuer: drei sitzen auf Stämmen, die Hände zum Feuer; rechts steht am Ende jemand auf
WARM = [(20, .4, 46), (18, .8, 56)]; KALT = "haende_brust"; TRAEGT = [(20, .3, 42), (17, .78, 46)]
for n, wer, s in (("a", ("dutt",), 1), ("b", ("vollbart",), 1), ("c", ("haarbueschel",), -1)):
    warm = pose(45 * s, (WARM, WARM), beine=SITZEN, augen="froh", mund="laecheln"); matt = pose(45 * s, (WARM, WARM), beine=SITZEN, mund="ruhig")
    kalt = pose(45 * s, (KALT, KALT), beine=SITZEN, lehne=5, **SORGE); weg = pose(-20 * s, (KALT, KALT), beine=SITZEN, lehne=3, **dict(SORGE, mund="schief")); froh = pose(45 * s, (WARM, WARM), beine=SITZEN, **FROH)
    mehr = {}
    if s < 0:
        steht = ruhe(45); auf = kette(kalt, dict(kalt, theta=0, lehne=0, arm_l=H, arm_r=H), dict(steht, beine="stehen"), n=7)
        mehr = dict(auf=auf, geht=gang(90, 2, mund="ruhig"), greift=kette(ruhe(90), pose(90, ([(20, .4, 32), (17, .8, 24)],) * 2, lehne=13, mund="gepresst"), ruhe(90, (TRAEGT, TRAEGT)), n=5), traegt=gang(90, 2, arm_l=TRAEGT, arm_r=TRAEGT, mund="ruhig"),
            legt=kette(ruhe(90, (TRAEGT, TRAEGT)), pose(90, ([(20, .5, 34), (19, .85, 26)],) * 2, lehne=14, mund="gepresst"), n=6), freut=kette(pose(90, ([(20, .5, 34), (19, .85, 26)],) * 2, lehne=14, mund="gepresst"), pose(45, ("hueften", "hueften"), **FROH), n=7))
    leute("p39feuer-" + n, 2.8, 1.9, wer, warm=warm, matt=kette(warm, matt), kalt=kette(matt, kalt), blickt=kette(kalt, weg), zurueck=kette(weg, kalt), froh=kette(kalt, froh), **mehr)

# 369 Sternbild: eine Person zeigt, die zweite sieht es zuerst nicht
Z1, Z2, Z3 = [(30, .12, 74)], [(28, .3, 80)], [(33, .02, 66)]
s0 = ruhe(45, (H, H), blick_y=-.6); s1 = ruhe(45, (H, Z1), blick_y=-.6, mund="lachen"); s2 = dict(s1, arm_r=Z2); s3 = dict(s1, arm_r=Z3)
leute("p39stern-a", 2.8, 1.9, ("runde-brille",), schaut=s0, eins=kette(s0, s1, s3, n=8), zwei=kette(s3, s1, s2, n=7), drei=kette(s2, s1, s3, n=7), jubelt=kette(s3, pose(45, ("hoch", "hoch"), **FROH)))
u0 = ruhe(45, (H, H), blick_y=-.6, brauen="hoch", mund="klein"); u1 = pose(45, ("hueften", "kinn"), blick_y=-.6, brauen="skeptisch", mund="schief"); u2 = pose(45, ("abwehr", "abwehr"), **STAUNT)
leute("p39stern-b", 2.8, 1.9, ("eine-locke",), schaut=u0, denkt=kette(u0, u1), staunt=kette(u1, u2, n=4), jubelt=kette(u2, pose(45, ("hoch", "hoch"), **FROH)))

# 401 Schneemann: vorn auf dem Schlitten die Erbauerin, rechts wird geklatscht
HUT = [(24, .35, 66), (20, .62, 88)]
a0 = pose(45, (H, HUT), mund="gepresst"); a1 = pose(45, ("hueften", "praesentieren"), **FROH); a2 = pose(-45, (H, H), **SCHAUT)
a3 = pose(45, ("abwehr", "abwehr"), **STAUNT); a4 = pose(45, ("kopf", "kopf"), **SORGE); a5 = pose(45, (H, H), **dict(MUEDE, blick_y=.5))
AB = sprung(-90, H, [(24, .3, 58), (26, .5, 66)], mund="lachen")
leute("p39schnee-a", 2.8, 1.9, ("bommelmuetze",), setzt=kette(a0, dict(a0, arm_r=[(24, .35, 60), (20, .62, 80)]), pose(45, ("offen", "offen"), **FROH)), kehrt=kette(pose(45, ("offen", "offen"), **FROH), ruhe(0, mund="laecheln"), ruhe(-90, mund="laecheln"), AB[0], n=3), springt=AB, stolz=kette(AB[0], ruhe(-90, mund="lachen"), pose(0, (H, H), **FROH), a1, n=3), dreht=kette(a1, dict(a2, theta=0), a2, n=4), erschrickt=kette(a2, dict(a3, theta=0), a3, n=4), rauft=kette(a3, a4), truebe=kette(a4, a5, n=8))
K1, K2 = [(20, .4, 46), (14, .74, 54)], [(20, .3, 46), (17, .5, 54)]
b0 = pose(-45, (K1, K1), **FROH); b1 = pose(-45, (K2, K2), **FROH); b2 = pose(-45, (H, H), **SCHAUT); b3 = pose(-45, ("zucken", "zucken"), brauen="sorge", mund="schief")
leute("p39schnee-b", 2.8, 1.9, ("bob-mit-pony",), klatscht=kette(b0, b1, b0, n=3), stutzt=kette(b0, b2), zuckt=kette(b2, b3), truebe=kette(b3, pose(-45, (H, H), **dict(MUEDE, blick_y=.5))))

# 431 Kerze an Kerze: jede Person hält eine Kerze in der rechten Hand
KERZ = [(20, .35, 46), (17, .75, 52)]; MITTE0 = [(18, .7, 46), (9, .97, 52)]; GIBT = [(22, .5, 48), (24, .82, 56)]
for n, wer in (("a", ("dutt",)), ("b", ("seitenscheitel",)), ("c", ("langer-bart",))):
    still = ruhe(45, (H, KERZ)); dunkel = pose(45, (H, KERZ), **dict(SORGE, augen="punkt")); gibt = ruhe(45, (H, GIBT), lehne=6, mund="laecheln"); links = pose(-45, (KERZ, H), **SCHAUT); nimmt = pose(-45, (GIBT, H), lehne=-5, mund="laecheln"); froh = pose(-45, (KERZ, H), **FROH)
    leute("p39kerze-" + n, 3.1, 2.1, wer, still=still, wartet=dunkel, gibt=kette(still, gibt, n=9), laesst=kette(gibt, dict(still, augen="froh", mund="laecheln"), n=9), links=links, nimmt=kette(links, nimmt, n=9), froh=kette(nimmt, froh, n=9), dreht=kette(froh, dict(still, theta=0, augen="froh", mund="laecheln", arm_l=KERZ, arm_r=H), dict(still, theta=0, augen="froh", mund="laecheln", arm_l=MITTE0, arm_r=MITTE0), n=4), wendet=kette(dict(still, theta=0, augen="froh", mund="laecheln", arm_l=MITTE0, arm_r=MITTE0), dict(still, theta=0, augen="froh", mund="laecheln", arm_l=H, arm_r=KERZ), still, n=4), stolz=kette(still, pose(45, (H, KERZ), **FROH)))

# 437 Schnur an der Sonne
G1, G2 = [(38, .35, 86)], [(30, .35, 58), (34, .5, 70)]
c0 = ruhe(45, (H, H), blick_y=-.6); c1 = ruhe(45, (H, G1), blick_y=-.6, mund="klein"); c2 = pose(45, (H, G2), lehne=3, mund="gepresst", augen="zu"); c3 = ruhe(45, ("hueften", "hueften"), augen="halb", mund="laecheln")
leute("p39schnur", 2.7, 2.0, ("beanie",), schaut=c0, greift=kette(c0, c1, n=7), zieht=kette(c1, c2, n=4), laesst=kette(c2, dict(c1, augen="punkt", mund="laecheln"), n=4), ruht=kette(dict(c1, augen="punkt", mund="laecheln"), c3), gaehnt=kette(c3, pose(45, ("hueften", "kinn"), augen="zu", mund="o"), n=5), zufrieden=kette(pose(45, ("hueften", "kinn"), augen="zu", mund="o"), c3, n=5))

# 442 Handtuch: morgens wirft jemand Tücher, später sucht jemand eine freie Liege
WURF, HAELT = [(26, .75, 70)], [(20, .3, 42), (17, .7, 48)]
leute("p39tuch-a", 2.7, 1.9, ("tolle",), eilt=gang(90, 2, arm_l=HAELT, arm_r=HAELT, lehne=8, augen="halb", mund="schmunzeln"), wirft=gang(90, 2, arm_l=HAELT, arm_r=WURF, lehne=5, augen="halb", mund="lachen"))
d0 = ruhe(45, ("hueften", "hueften")); d1 = pose(45, ("hueften", "hueften"), **SCHAUT); sitz = pose(-45, ("knie", "knie"), beine=SITZEN, **MUEDE)
leute("p39tuch-b", 2.7, 1.9, ("pferdeschwanz",), geht=gang(90, 2, arm_l="hueften", arm_r="hueften", mund="lachen"), sucht=gang(90, 2, arm_l="hueften", arm_r="hueften", **SORGE), stutzt=kette(d0, d1), schaut=kette(d1, dict(d1, theta=-45), n=6), wendet=kette(dict(d1, theta=-45), d1, n=6), setzt=kette(d1, dict(sitz, theta=0), sitz, n=5), sitzt=sitz, seufzt=kette(sitz, dict(sitz, kopf_dz=-1.5, neigung=4), n=6))

# 443 Schnee zum Nachbarn: beide schaufeln, rechts gespiegelt gesetzt
STICHN, STICHF = [(18, .25, 40), (13, .45, 40)], [(20, .5, 34), (22, .85, 25)]; HEBN, HEBF = [(18, .1, 44), (14, .4, 46)], [(22, .5, 46), (24, .8, 58)]; WEITN, WEITF = [(20, .3, 52), (15, .6, 64)], [(26, .5, 62), (28, .75, 82)]
h0 = ruhe(90, (HEBN, STICHF)); h1 = pose(90, (STICHN, STICHF), lehne=13, mund="gepresst"); h2 = pose(90, (HEBN, HEBF), lehne=2, mund="gepresst"); h3 = pose(90, (WEITN, WEITF), lehne=-7, augen="kneifen", mund="warnen")
for n, wer in (("a", ("eine-locke",)), ("b", ("vollbart",))):
    stuetzt = ruhe(45, ("hueften", [(20, .3, 46), (18, .75, 58)]), augen="froh", mund="laecheln"); st1 = pose(45, ("abwehr", [(20, .3, 46), (18, .75, 58)]), **STAUNT); boese = pose(45, ("hueften", [(20, .3, 46), (18, .75, 58)]), brauen="aerger", mund="runter")
    leute("p39schipp-" + n, 2.8, 1.9, wer, steht=stuetzt, sticht=kette(stuetzt, h1, n=5), schippt=kette(h1, h2, h3, h2, h1, n=4), fertig=kette(h1, stuetzt), staunt=kette(stuetzt, st1, n=5), boese=kette(st1, boese), greift=kette(boese, h1, n=5), matt=kette(h1, pose(45, ("hueften", [(20, .3, 46), (18, .75, 58)]), **MUEDE), n=6), kommt=gang(90, 2, arm_r=[(20, .3, 46), (18, .75, 58)], mund="ruhig"))

# 444 Erst mit dem Stock: vorn wird geklopft, zwei folgen
TAST, HOCHS = [(20, .4, 44), (20, .8, 46)], [(20, .4, 50), (20, .8, 60)]
p0 = ruhe(90, (H, TAST)); p1 = pose(90, (H, HOCHS), mund="gepresst"); p2 = pose(90, (H, TAST), lehne=6, mund="gepresst"); p3 = pose(90, ("offen", HOCHS), lehne=-12, **STAUNT); p4 = ruhe(45, (H, TAST), brauen="hoch", mund="schief")
leute("p39eis-a", 2.4, 1.8, ("bommelmuetze",), klopft=kette(p0, p1, p2, p1, p2, p0, n=3), geht=gang(90, 2, arm_r=TAST, mund="ruhig"), schreckt=kette(p2, p3, n=4), denkt=kette(p3, p4), los=kette(p4, p0), winkt=kette(ruhe(-20, (H, TAST)), pose(-20, ("winken", TAST), **FROH)), dreht=kette(p0, dict(p0, theta=20), ruhe(-20, (H, TAST)), n=4))
for n, wer in (("b", ("dutt",)), ("c", ("langer-bart",))):
    w0 = ruhe(45, (H, H)); leute("p39eis-" + n, 2.4, 1.8, wer, wartet=w0, bangt=kette(w0, pose(45, (KALT, KALT), **SORGE), n=5), traut=kette(pose(45, (KALT, KALT), **SORGE), w0), geht=gang(90, 2, arm_l="locker", arm_r="locker", mund="ruhig", blick_y=.6), froh=kette(ruhe(90), pose(45, ("hoch", "hoch"), **FROH)))

# 445 Sandburg mit Graben: links wird geprahlt, rechts gegraben
GRAB = [(20, .35, 26), (17, .75, 13)]
q0 = pose(45, ("hueften", "zeigen_vorn"), **FROH); q1 = pose(0, ("hueften", "hueften"), **FROH); q2 = pose(-45, ("abwehr", "abwehr"), **STAUNT); q3 = pose(45, ("kopf", "kopf"), **SORGE); q4 = pose(45, (H, H), **dict(MUEDE, blick_y=.4))
FAHNE = [(24, .4, 60), (20, .7, 84)]
leute("p39burg-a", 2.7, 1.9, ("seitenscheitel",), steckt=kette(pose(45, (H, FAHNE), mund="gepresst"), pose(45, (H, [(22, .4, 56), (20, .7, 74)]), mund="gepresst"), q1, n=6), lacht=kette(q1, q0), ruht=kette(q0, q1), erschrickt=kette(q1, q2, n=4), springt=sprung(-45, "abwehr", "hoch", **STAUNT), steht=kette(pose(-45, ("abwehr", "abwehr"), beine=HOCKE, lehne=12, **STAUNT), q2, n=4), rauft=kette(q2, dict(q3, theta=0), q3, n=4), truebe=kette(q3, q4, n=7))
g0 = pose(90, (GRAB, GRAB), beine=KNIEN, lehne=6, blick_y=.4); g1 = dict(g0, lehne=11, arm_l=[(20, .3, 24), (15, .6, 8)], arm_r=[(20, .3, 24), (15, .6, 8)]); g2 = dict(g0, lehne=0, arm_l=[(20, .4, 34), (18, .75, 30)], arm_r=[(20, .4, 34), (18, .75, 30)])
leute("p39burg-b", 2.7, 1.9, ("pferdeschwanz",), graebt=kette(g0, g1, g2, g0, n=4), auf=kette(g0, ruhe(90), ruhe(45), n=5), schaut=kette(ruhe(45), pose(45, (KALT, KALT), **SORGE)), froh=kette(pose(45, (KALT, KALT), **SORGE), pose(45, ("hoch", "hoch"), **FROH)), stolz=kette(pose(45, ("hoch", "hoch"), **FROH), pose(45, ("hueften", "praesentieren"), **FROH)))

# 459 Horizont als Rollo: greift unten, hebt an, stößt hoch
UNTEN, MITTE, OBEN = [(20, .45, 30), (18, .8, 20)], [(20, .4, 48), (20, .78, 54)], [(26, .35, 66), (19, .7, 92)]
r0 = ruhe(90); r1 = pose(90, (UNTEN, UNTEN), lehne=13, mund="gepresst"); r2 = pose(90, (MITTE, MITTE), mund="gepresst"); r3 = pose(90, (OBEN, OBEN), augen="kneifen", mund="gepresst"); r4 = pose(45, ("abwehr", "abwehr"), **STAUNT); r5 = pose(45, ("offen", "offen"), **FROH)
leute("p39rollo", 2.9, 2.0, ("haarbueschel",), geht=gang(90, 2, mund="ruhig"), buckt=kette(r0, r1, n=7), hebt=kette(r1, r2, r3, n=9), stoesst=kette(r3, dict(r3, lehne=-4, arm_l="hoch", arm_r="hoch", mund="warnen"), n=3), staunt=kette(dict(r3, arm_l="hoch", arm_r="hoch"), r4), froh=kette(r4, r5))
fertig()
