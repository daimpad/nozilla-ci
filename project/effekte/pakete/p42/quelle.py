"""Figurenbilder für Paket 42 (Baustelle und Werkstatt).  Aufruf: python3 project/effekte/pakete/p42/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern"); sys.path.insert(0, HIER)
from figuren_griff import *
gross = dict(augen="gross", brauen="hoch", mund="staunen"); froh = dict(augen="froh", mund="lachen"); muerrisch = dict(brauen="aerger", mund="gepresst"); sorge = dict(augen="gross", brauen="sorge", mund="welle")
SITZT = BW.beine_dict("sitzen", 90)                         # ohne den Hocker der Vorlage
HELM = ("bauhelm",)
jubel = pose(0, "hoch", "hoch", **froh); zuckt = pose(0, "zucken", "zucken", brauen="hoch", mund="schief")
wechsel = lambda a, b, n=5: [a] + folge(a, b, n)

# 315 Zelt statt Haus
tippt = lambda a, b, **k: P(90, (31, a), (33, b), beine=SITZT, **k)
griffsatz("p42-zelt-a", 2.6, ("runde-brille",), tippt=[tippt(38, 41, blick_y=.5), tippt(41, 38, blick_y=.5)], schaut=[tippt(39, 39, **gross)], froh=[tippt(38, 41, **froh), tippt(41, 38, **froh)])
zieht = lambda x, q, **k: P(90, (x, 52), (x + 2, 40), lehne=q, **k)
griffsatz("p42-zelt-b", 2.6, HELM, geht=gang(90, 2), greift=wechsel(pose(90), zieht(30, 6), 5), zieht=wechsel(zieht(30, 6), zieht(26, -10, **muerrisch), 5),
    traegt=[dict(g, arm_l=t["arm_l"], arm_r=t["arm_r"]) for t in [P(90, (24, 46), (15, 40))] for g in gang(90, 2)],
    karre=[dict(g, arm_l=t["arm_l"], arm_r=t["arm_r"]) for t in [P(90, (17, 31), (17, 31))] for g in gang(90, 2)],
    kippt=wechsel(P(90, (17, 31), (17, 31)), P(90, (24, 56), (24, 56), lehne=6), 6), staunt=[zieht(30, 6, **gross)])

# 359 Leiter ohne Sprossen: Maß 2,6, Sprossen in Höhe 28, 50, 72, … Einheiten
setzt = lambda z, **k: P(90, (29, z), (22, z + 2), lehne=6 if z < 40 else 0, blick_y=(56 - z) / 60, **k)
halt = P(90, (24, 44), (17, 44))
for n, wer in (("a", ("ein-zopf-vorn",)), ("b", ("vollbart",)), ("c", ("afro",))):
    d = dict(steht=[halt, P(90, (24, 44), (17, 44), blick_y=-.7)], geht=[dict(g, arm_l=halt["arm_l"], arm_r=halt["arm_r"]) for g in gang(90, 2)], leer=[pose(90, blick_y=-.7)], leergeht=gang(90, 2),
             setzt=wechsel(halt, setzt({"a": 30, "b": 50, "c": 72}[n]), 5), froh=wechsel(pose(90, blick_y=-.7), pose(45, "hoch", "hoch", blick_y=-.6, **froh), 5), wirft=wechsel(halt, P(90, (29, 74), (25, 76), blick_y=-.8), 4))
    if n != "c": d.update(klettert=klettert(8, 20), faengt=[P(180, (-20, z), (20, z), tief=0) for z in (44, 66, 86)], ruht=[P(180, (-20, 74), (20, 74), tief=0)], ruht2=[pose(180)])
    if n == "a": d.update(winkt=wechsel(pose(0), jubel, 6), beugt=[pose(0, "haengend", "winken", blick_y=.6, **froh), pose(0, "haengend", "gruessen", blick_y=.6, **froh)])
    griffsatz("p42-leiter-" + n, 2.6, wer, **d)

# 362 Bildhauerei: Meißel in der einen, Hammer in der anderen Hand
hieb = lambda x, y, q=0, **k: P(90, (33, 56), (x, y), lehne=q, brauen="tief", mund="gerade", **k)
aus_ = [hieb(-2, 82, -5), hieb(12, 84, -2), hieb(24, 74, 2), hieb(26, 63, 5)]
griffsatz("p42-stein", 3.0, ("baskenmuetze",), holt=folge(hieb(26, 63, 5), aus_[0], 6), schlaegt=aus_, geht=[dict(g, arm_l=halt["arm_l"], arm_r=halt["arm_r"]) for g in gang(90, 2)], steht=[P(90, (33, 56), (24, 60))],
    denkt=wechsel(P(90, (24, 40), (18, 40)), P(90, "haengend", (12, 58), **dict(gross, mund="klein")), 5), staunt=[pose(90, **gross), pose(90, augen="froh", mund="laecheln")], leer=gang(90, 2, augen="froh"),
    dreht=[pose(45), pose(0), pose(45)], setzt=folge(pose(90, augen="froh"), pose(90, "knie", "knie", beine=SITZT, augen="zu", mund="froh"), 6) + [pose(90, "knie", "knie", beine=SITZT, augen="froh", mund="lachen")])

# 407 Hammer für alles: hinter der Werkbank, der Hammer in der rechten Hand
hm = lambda x, y, q=0, **k: P(45, "haengend", (x, y), lehne=q, tief=.3, pol=(30, .2, 44), **k)
ruht, oben, unten = hm(31, 58), hm(20, 90, -6, brauen="tief", mund="gerade"), hm(35, 58, 8, brauen="tief", mund="gepresst")
griffsatz("p42-hammer", 3.6, ("runde-brille",), ruht=[ruht], froh=[hm(31, 58, **froh)], hebt=wechsel(ruht, oben, 7), schlaegt=[hm(27, 86, 0, brauen="tief", mund="gerade"), hm(33, 74, 4, brauen="tief", mund="gepresst"), unten], loest=folge(unten, ruht, 6),
    stutzt=[hm(31, 58, brauen="skeptisch", mund="schief", blick_y=.7)], zielt=[hm(20, 90, -6, augen="kneifen", brauen="aerger", mund="gepresst")], klebt=[hm(31, 58, augen="zu", mund="welle", brauen="sorge"), hm(31, 58, augen="gross", mund="klein", brauen="sorge"), hm(31, 58, augen="gross", mund="welle", blick_y=.9, brauen="sorge")])

# 416 Gerüst ohne Haus
brett = P(90, (22, 48), (19, 42), blick_y=.6)
griffsatz("p42-geruest-a", 1.85, HELM, geht=[dict(g, arm_l=brett["arm_l"], arm_r=brett["arm_r"]) for g in gang(90, 2)], prueft=[brett, P(90, (22, 48), (29, 62), blick_y=-.2), P(90, (22, 48), (23, 50), blick_y=.6)], zieht=[P(90, (22, 48), (28, 70), blick_y=-.4), P(90, (22, 48), (26, 50))], staunt=[P(90, (22, 48), (19, 42), **gross)], sucht=[P(45, (4, 44), "haengend", **gross)], zuckt=wechsel(pose(0, **gross), zuckt, 5))
griffsatz("p42-geruest-b", 1.85, ("schirmmuetze",), geht=gang(90, 2), ruettelt=[P(90, (30, 58), (27, 46), lehne=3), P(90, (27, 58), (24, 46), lehne=-3)], daumen=wechsel(pose(45), pose(45, aus="daumen-hoch"), 5), staunt=[pose(90, **gross)], schaut=wechsel(pose(45, **gross), P(45, "haengend", (30, 82), blick_y=.4, **gross), 5), kopf=wechsel(pose(0, **gross), pose(0, "haengend", "hinterkopf", brauen="sorge", mund="welle"), 5))

# 417 Loch auf, Loch zu: Schaufel in beiden Händen
sch = lambda a, b, q=0, **k: P(90, a, b, lehne=q, **k)
stich = sch((31, 34), (17, 47), 12, brauen="tief", mund="gerade"); hebt = sch((33, 46), (16, 40), 0, mund="gerade"); wirft = sch((31, 66), (17, 50), -5, mund="o"); bereit = sch((30, 44), (15, 48))
for n, wer in (("a", ("stirnband",)), ("b", ("zwei-flechtzoepfe",))):
    griffsatz("p42-loch-" + n, 2.5, wer, bereit=[bereit], stich=wechsel(bereit, stich, 4), hebt=folge(stich, hebt, 4), wirft=folge(hebt, wirft, 4), zurueck=folge(wirft, bereit, 4), geht=[dict(g, arm_l=bereit["arm_l"], arm_r=bereit["arm_r"]) for g in gang(90, 2)], wischt=wechsel(bereit, P(90, (30, 44), (13, 78), augen="zu", mund="o"), 5))
griffsatz("p42-loch-c", 2.5, ("sonnenbrille",), liegt=[pose(90, "knie", "knie", beine=SITZT, lehne=-24, mund="froh")], trinkt=folge(P(90, "knie", (30, 44), beine=SITZT, lehne=-24, still=True, mund="froh"), P(90, "knie", (22, 66), beine=SITZT, lehne=-24, still=True, mund="o"), 6))

# 418 Klotz im Weg
schiebt = P(90, (31, 50), (29, 46), lehne=13, augen="kneifen", brauen="aerger", mund="gepresst")
tritt = lambda v, z: dict(links=[(-8.5, 0, 26), (-8.5, v * .5, 20), (-8.5, v, z)], rechts=[(8.5, 0, 26), (8.5, 0, 2)], hebung=0)
griffsatz("p42-klotz", 2.2, ("fedora",), geht=gang(90, 2), eilt=gang(90, 2, lehne=8, brauen="tief", mund="gepresst"), stutzt=wechsel(pose(90), pose(90, "zucken", "zucken", **dict(gross, mund="klein")), 5), springt=[pose(90, "schwingen_vor", "schwingen_vor", beine="huepfen", mund="gepresst")],
    tritt=[pose(90, beine=tritt(-.4, 12), **muerrisch), pose(90, "steif", "steif", beine=tritt(.75, 14), lehne=-6, **muerrisch)], weh=[pose(90, "kopf", "kopf", beine=tritt(.35, 16), augen="kneifen", mund="warnen"), pose(90, "hoch", "hoch", beine=tritt(.35, 16), augen="kneifen", mund="warnen")],
    schiebt=wechsel(pose(90), schiebt, 5), verschraenkt=wechsel(pose(90, **muerrisch), pose(45, "verschraenkt", "verschraenkt", **muerrisch), 1), hoch=[pose(45, blick_y=-.9, **gross)], weicht=gang(90, 2, **gross), staunt=wechsel(pose(45, **gross), pose(45, "abwehr", "abwehr", **gross), 4),
    froh=wechsel(pose(45, **gross), pose(45, "hoch", "hoch", **froh), 6), winkt=[pose(0, "haengend", "winken", **froh), pose(0, "haengend", "gruessen", **froh)], hinauf=gang(90, 2, augen="froh", mund="lachen"))

# 419 Klinke ohne Tür
reicht = P(90, (31, 50), (29, 50), **froh); haelt = P(90, (26, 50), (20, 46), augen="froh"); drueck = P(90, (31, 54), (24, 40), brauen="tief", mund="gerade")
griffsatz("p42-klinke-a", 2.8, ("zylinder",), reicht=[reicht], gibt=folge(reicht, pose(90, **froh), 6), traegt=[dict(g, arm_l=t["arm_l"], arm_r=t["arm_r"]) for t in [P(90, (27, 40), (24, 40))] for g in gang(90, 2, **froh)], steht=[P(90, (27, 40), (24, 40), **froh)])
griffsatz("p42-klinke-b", 2.8, ("dutt",), steht=[pose(90)], nimmt=wechsel(pose(90, **gross), P(90, (31, 50), (29, 48), **gross), 6), haelt=[haelt], geht=[dict(g, arm_l=haelt["arm_l"], arm_r=haelt["arm_r"]) for g in gang(90, 2, augen="froh")], setzt=folge(haelt, P(90, "haengend", (31, 56), brauen="tief", mund="gerade"), 5),
    drueckt=folge(P(90, "haengend", (31, 56), brauen="tief", mund="gerade"), P(90, "haengend", (31, 48), lehne=4, augen="kneifen", mund="gepresst"), 3), lauscht=[P(90, "haengend", (31, 56), augen="gross", brauen="skeptisch", mund="klein")], ratlos=[P(45, "haengend", (30, 48), brauen="sorge", mund="schief", blick_y=.6)], zuckt=wechsel(pose(0, "haengend", "praesentieren", brauen="sorge", mund="schief"), zuckt, 4), dreht=[P(90, "haengend", (29, 50), **gross)])

# 452 Leiter an der falschen Wand
plan = P(90, (28, 56), (22, 48), blick_y=.4)
griffsatz("p42-wand", 2.5, ("pferdeschwanz",), plan=[plan, P(90, (28, 56), (22, 48), blick_y=-.8)], zeigt=wechsel(plan, P(90, (28, 56), (31, 78), blick_y=-.8, **froh), 5), geht=gang(90, 2, augen="froh"), dreht=[pose(135)], steht=[pose(180)], klettert=klettert(8, 20), oben=[pose(0), pose(0, "haengend", "haengend", **gross), pose(45, **gross)], schaut=wechsel(pose(45, **gross), pose(45, "haengend", "zeigen_vorn", **gross), 5), kopf=wechsel(pose(45, **gross), pose(0, "kopf", "kopf", **sorge), 6), stolz=[pose(0, "hueften", "hueften", augen="zu", mund="schmunzeln")])

# 462 Wasserwaage
hub = lambda z, q, **k: P(90, (29, z), (31, z), lehne=q, **k)
griffsatz("p42-waage-a", 2.7, ("beanie",), steht=[hub(34, 12)], hebt=folge(hub(34, 12, brauen="aerger", mund="gepresst", augen="kneifen"), hub(62, 0, brauen="aerger", mund="gepresst", augen="kneifen"), 14), froh=[hub(62, 0, **froh)])
griffsatz("p42-waage-b", 2.0, ("locken-kurz",), wankt=[pose(0, "zeigen_seite", "zeigen_unten", **sorge), pose(0, "zeigen_oben", "steif", **sorge)], froh=wechsel(pose(0, "zeigen_seite", "zeigen_unten", **sorge), pose(0, "haende_bauch", "haende_bauch", augen="sanft", mund="froh"), 6))
ablegen(HIER, z, m)
