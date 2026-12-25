"""Figurenbilder und Dinge für Paket 28 (Zauber und Märchen).  Aufruf: python3 pakete/p28/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_themen import *
ruhe = lambda th=0, **k: pose(th, **dict(dict(mund="ruhig"), **k))
STAUNT = dict(augen="gross", brauen="hoch", mund="staunen")
def kopfschuetteln(th, arme, d=28, **k): return [pose(th + d * x, arme, **k) for x in (.4, .8, 1, .8, .4, 0, -.4, -.8, -1, -.8, -.4, 0)]

# 229 Tischdecke weg
fasst = pose(45, ("zeigen_vorn", "zeigen_vorn"), mund="ruhig"); holt = pose(45, ("zeigen_vorn", "zeigen_vorn"), augen="kneifen", mund="gepresst", lehne=7); ruck = pose(45, ("zeigen_vorn", "zeigen_vorn"), augen="kneifen", mund="gepresst", lehne=-14)
stolz = pose(45, ("haengend", "praesentieren"), augen="froh", mund="lachen")
figuren("p28-decke", 2.9, 2.0, fasst=fasst, holt=folge(fasst, holt), ruck=folge(holt, ruck, 4), stolz=folge(ruck, stolz, 6), schreck=folge(stolz, pose(45, ("kopf", "kopf"), **dict(STAUNT, brauen="sorge"))))

# 230 Zersägtes Ding
figuren("p28-saege", 2.6, 1.9, steht=ruhe(45), bangt=folge(ruhe(45), pose(45, ("haende_brust", "haende_brust"), augen="gross", brauen="sorge", mund="klein")), staunt=folge(pose(45, ("haende_brust", "haende_brust"), augen="gross", brauen="sorge", mund="klein"), pose(45, ("abwehr", "abwehr"), **STAUNT)))

# 231 Hut ohne Boden: abwechselnd greifen und ziehen
za = pose(45, ("zeigen_vorn", "erklaeren_tief"), mund="ruhig"); zb = pose(45, ("erklaeren_tief", "zeigen_vorn"), mund="ruhig")
muede = dict(augen="halb", brauen="sorge", mund="welle")
figuren("p28-hut", 3.0, 2.0, steht=ruhe(45), greift=folge(ruhe(45), za), zug=folge(za, zb, 5) + folge(zb, za, 5), muede=folge(dict(za, **muede), dict(zb, **muede), 5) + folge(dict(zb, **muede), dict(za, **muede), 5),
    schaut=folge(za, pose(45, ("haengend", "zeigen_unten"), augen="gross", brauen="hoch", mund="klein", lehne=12)), gibtauf=folge(pose(45, ("haengend", "zeigen_unten"), augen="gross", brauen="hoch", mund="klein", lehne=12), pose(45, ("kopf", "kopf"), augen="kneifen", brauen="sorge", mund="welle")))

# 232 Hütchenspiel: Person hinter dem Tisch
figuren("p28-huetchen", 3.3, 2.1, steht=ruhe(0), links=folge(ruhe(0), pose(-28, mund="ruhig", augen="gross"), 4), rechts=folge(pose(-28, mund="ruhig", augen="gross"), pose(28, mund="ruhig", augen="gross"), 5),
    hebt=folge(ruhe(0), pose(0, ("erklaeren", "erklaeren"), augen="gross", brauen="hoch", mund="klein")), zuckt=folge(pose(0, ("erklaeren", "erklaeren"), augen="gross", brauen="hoch", mund="klein"), pose(0, ("zucken", "zucken"), augen="punkt", brauen="hoch", mund="schief", schultern=2) if "schultern" in BW.VORGABE else pose(0, ("zucken", "zucken"), brauen="hoch", mund="schief")))

# 233 Verschwindetuch: Person zwischen Tuch und rechtem Rand
figuren("p28-tuch", 2.8, 1.9, steht=ruhe(315), zaubert=folge(ruhe(315), pose(315, ("hoch", "haengend"), augen="froh", mund="laecheln" if "laecheln" in getattr(BW, "MUND", {}) else "ruhig")), staunt=folge(ruhe(315), pose(315, ("abwehr", "abwehr"), **STAUNT)),
    dreht=folge(pose(315, ("abwehr", "abwehr"), **STAUNT), pose(405, ("abwehr", "abwehr"), **STAUNT), 8), zuckt=folge(pose(45, ("abwehr", "abwehr"), **STAUNT), pose(45, ("zucken", "zucken"), augen="froh", mund="lachen")))

# 234 Gedankenlesen
figuren("p28-gedanken", 4.4, 2.7, steht=ruhe(45), redet=folge(ruhe(45), pose(45, ("haengend", "erklaeren"), augen="froh", mund="lachen"), 5), still=folge(pose(45, ("haengend", "erklaeren"), augen="froh", mund="lachen"), ruhe(45), 5), ertappt=folge(ruhe(45), pose(45, ("haengend", "haende_brust"), augen="gross", brauen="sorge", mund="gerade"), 5))

# 258 Dornröschenamt: zwei schlafen am Tresen, eine Person kommt
schlaf = pose(30, augen="zu", mund="o", lehne=9, kopf_dz=-1.5); schlaf2 = pose(330, augen="zu", mund="klein", lehne=-8, kopf_dz=-1)
figuren("p28-schlaf-a", 2.9, 2.0, schlaeft=folge(dict(schlaf, kopf_dz=-.4), schlaf, 6), wach=folge(schlaf, pose(20, ("hoch", "hoch"), augen="kneifen", mund="staunen"), 7), froh=folge(pose(20, ("hoch", "hoch"), augen="kneifen", mund="staunen"), pose(20, ("haengend", "erklaeren"), augen="froh", mund="lachen")))
figuren("p28-schlaf-b", 2.9, 2.0, ("dutt",), schlaeft=folge(dict(schlaf2, kopf_dz=0), schlaf2, 6), wach=folge(schlaf2, pose(0, ("kopf", "haengend"), augen="gross", brauen="hoch", mund="klein"), 6), froh=folge(pose(0, ("kopf", "haengend"), augen="gross", brauen="hoch", mund="klein"), pose(0, ("haengend", "winken"), augen="froh", mund="ruhig")))
figuren("p28-prinz", 2.9, 2.0, ("dreitagebart",), geht=gang(90, 2, mund="ruhig"), steht=ruhe(45), schaut=folge(ruhe(45), pose(45, augen="gross", brauen="hoch", mund="klein")), oeffnet=folge(ruhe(45), pose(45, ("haengend", "zeigen_oben"), mund="gepresst")), froh=folge(pose(45, ("haengend", "zeigen_oben"), mund="gepresst"), pose(0, ("hueften", "hueften"), augen="froh", mund="lachen")))

# 259 Spiegel an der Wand: Person (links) und ihr Spiegelbild (blickt nach links, eigene Meinung)
p0, p1 = ruhe(45), pose(45, ("hueften", "hueften"), augen="froh", mund="lachen")
p2, p3 = pose(45, ("haengend", "praesentieren"), brauen="hoch", mund="ruhig"), pose(45, ("haengend", "haende_brust"), augen="gross", brauen="sorge", mund="klein")
figuren("p28-eitel", 3.4, 2.2, steht=p0, stolz=folge(p0, p1), stutzt=folge(p1, dict(p0, augen="gross", brauen="hoch", mund="klein")), doch=folge(dict(p0, augen="gross", brauen="hoch", mund="klein"), p2), ertappt=folge(p2, p3), sinkt=folge(p3, pose(45, aus="enttaeuschung"), 7))
q1 = pose(315, ("hueften", "hueften"), augen="froh", mund="lachen"); q2 = pose(315, ("verschraenkt", "verschraenkt_u"), augen="halb", brauen="skeptisch", mund="schief"); arme = ("verschraenkt", "verschraenkt_u")
q3 = pose(315, ("haengend", "zeigen_seite"), augen="halb", brauen="hoch", mund="gerade"); q4 = pose(315, ("zucken", "zucken"), brauen="hoch", mund="schief")
figuren("p28-ehrlich", 3.0, 2.0, steht=ruhe(315), stolz=folge(ruhe(315), q1), ernst=folge(q1, q2), nein=kopfschuetteln(315, arme, augen="zu", brauen="hoch", mund="gerade"), zeigt=folge(q2, q3), zuckt=folge(q3, q4))

# 261 Des Kaisers neue Software
for n, wer, arme in (("a", (), ("hoch", "hoch")), ("b", ("dutt",), ("haende_brust", "haende_brust"))):
    e = pose(45, arme, augen="froh", mund="lachen", blick_y=-.2)
    figuren("p28-kaiser-" + n, 2.7, 1.9, wer, steht=ruhe(45), schwaermt=folge(ruhe(45), e), nickt=folge(e, dict(e, kopf_dz=-1.8), 4) + folge(dict(e, kopf_dz=-1.8), e, 4), stutzt=folge(e, pose(45, ("haengend", "haengend"), augen="gross", brauen="hoch", mund="gerade"), 9), denkt=folge(pose(45, ("haengend", "haengend"), augen="gross", brauen="hoch", mund="gerade"), pose(45, ("haengend", "kinn" if n == "a" else "kopf"), brauen="skeptisch", mund="schief")))
figuren("p28-kind", 2.6, 1.9, ("kind",), geht=gang(270, 2, mund="ruhig"), steht=ruhe(315), fragt=folge(ruhe(315), pose(315, ("zeigen_vorn", "haengend"), augen="gross", brauen="hoch", mund="staunen")), wartet=folge(pose(315, ("zeigen_vorn", "haengend"), augen="gross", brauen="hoch", mund="staunen"), pose(315, ("hueften", "hueften"), mund="ruhig")))

# 262 Hase und Igel, ohne Tiere: Läufer nach rechts, nach links gespiegelt
renn = lambda **k: gang(90, 2, lehne=13, **k)
figuren("p28-lauf", 2.7, 1.9, steht=ruhe(90), rennt=renn(augen="punkt", mund="gepresst"), rennt2=renn(**muede), stutzt=folge(dict(ruhe(90), lehne=13), pose(90, ("abwehr", "abwehr"), lehne=-8, **STAUNT), 4), dreht=folge(pose(90, ("abwehr", "abwehr"), lehne=-8, **STAUNT), pose(-90, mund="gepresst"), 5), fertig=folge(dict(ruhe(90), lehne=13, **muede), pose(45, ("knie", "knie"), lehne=17, augen="kneifen", brauen="sorge", mund="o"), 6))

# 264 Flaschengeist: Person links, Geist rechts (nur Oberkörper, der Schweif entsteht in effekte.js)
w0 = ruhe(45); w1 = pose(45, ("haengend", "erklaeren"), mund="lachen"); w2 = pose(45, ("haengend", "haengend"), augen="gross", brauen="hoch", mund="klein")
figuren("p28-wunsch", 2.7, 1.9, steht=w0, wuenscht=folge(w0, w1), stutzt=folge(w1, w2), nein=folge(w2, pose(45, ("abwehr", "abwehr"), brauen="sorge", mund="staunen")), kopf=folge(w2, pose(45, ("kopf", "kopf"), augen="kneifen", brauen="sorge", mund="welle")))
g0 = pose(330, ("verschraenkt", "verschraenkt_u"), augen="zu", mund="ruhig"); g1 = pose(330, ("hoch", "hoch"), augen="froh", mund="lachen"); g2 = pose(330, ("praesentieren", "haengend"), augen="froh", mund="lachen")
figuren("p28-geist", 2.9, 2.0, ("vollbart",), wartet=g0, zaubert=folge(g0, g1), zeigt=folge(g1, g2), zurueck=folge(g2, g0))
teile = {"p28-" + n: bk._ding(n, 5)[0].replace("nz-raster", "server-raster") for n in ("server", "drucker", "pflanze")}
teile["p28-drucker"] = re.sub(r'stroke-width="([\d.]+)"', lambda x: f'stroke-width="{float(x[1]) * 1.9:.1f}"', teile["p28-drucker"])
fertig(teile)
