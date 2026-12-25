"""Figurenbilder für Paket 49 (Aufbruch und Notfall).  Aufruf: python3 project/effekte/pakete/p49/quelle.py"""
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_themen import *

def leute(name, z, dick, wer=(), **folgen):
    """figuren() und dazu die Orte der Hände: MASS["p49-…"][folge] = [[lx, ly, rx, ry], …]"""
    figuren(name, z, dick, wer, **folgen); m[name] = {}
    for n, v in folgen.items():
        m[name][n] = []
        for t in v if isinstance(v, list) else [v]:
            k = bk.KF * z; a = math.radians(t["lehne"] * math.sin(math.radians(t["theta"])))          # die Lehne dreht die Figur um den Fußpunkt
            q = [(x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)) for x, y in BW._haende(dict(t, aussehen=tuple(wer)), k)]
            m[name][n].append([round(c) for p in q for c in p])
U = "haengend"
ruhe = lambda th=0, **k: pose(th, **dict(dict(mund="ruhig"), **k))
gross = dict(augen="gross", brauen="hoch")
GRIFF, OBEN = [(15, .8, 36)], [(15, .8, 74)]          # Hände (seitlich, vorn, hoch): nach unten gestreckt, vor dem Gesicht
HOCKE = {"links": [(-8.5, 0, 14), (-8.5, .35, 16), (-8.5, .1, 2)], "rechts": [(8.5, 0, 14), (8.5, .35, 16), (8.5, .1, 2)], "hebung": -12, "vorn": False, "hocker": False}

# 337 Koffer zu: zwei setzen sich auf den Deckel
for n, wer in (("a", ("dutt",)), ("b", ("runde-brille",))):
    s = ruhe(0); sitzt = pose(0, ("knie", "knie"), beine="sitzen_hocker", mund="gepresst", brauen="tief"); fliegt = pose(0, ("hoch", "hoch"), beine="anlauf", mund="staunen", **gross)
    leute("p49-koffer-" + n, 2.35, 1.8, wer, steht=s, huepft=folge(s, pose(0, ("hoch", "hoch"), beine="anlauf", augen="froh", mund="gepresst"), 4), sitzt=sitzt, drueckt=folge(sitzt, pose(0, ("knie", "knie"), beine="sitzen_hocker", augen="kneifen", mund="gepresst", brauen="tief"), 4), fliegt=fliegt,
        landet=folge(pose(0, ("abwehr", "abwehr"), beine="landen", mund="o", **gross), ruhe(0, augen="gross", brauen="hoch", mund="klein"), 5), denkt=folge(ruhe(0, augen="gross", brauen="hoch", mund="klein"), pose(0, (U, "kinn"), augen="punkt", mund="schief"), 5), froh=folge(s, pose(0, (U, "daumen"), augen="froh", mund="lachen"), 5))
    # Der zweite Anlauf: bücken, greifen, ausholen, hineinwerfen (a nach rechts, b nach links)
    th = 90 if n == "a" else 270; tief = pose(th, (GRIFF, GRIFF), beine=HOCKE, lehne=14, mund="ruhig", blick_y=.8); holt = pose(th, (OBEN, OBEN), lehne=-8, mund="gepresst"); wurf = pose(th, ("zeigen_vorn", "zeigen_vorn"), lehne=12, augen="froh", mund="lachen")
    leute("p49-packen-" + n, 2.35, 1.8, wer, geht=gang(th, 2), greift=folge(ruhe(th, mund="klein"), tief, 5), hebt=folge(tief, holt, 5), wirft=folge(holt, wurf, 3))

# 377 Gepäck für den Briefkasten: beladen, dann nur mit dem Brief
schwer = gang(90, 2, lehne=15, arm_l="hoch", arm_r="hoch", augen="kneifen", brauen="sorge", mund="welle"); leicht = gang(90, 2, arm_r="zeigen_vorn", augen="froh", mund="laecheln")
leute("p49-post", 2.1, 1.7, schwer=schwer, leicht=leicht, wirft=folge(ruhe(90, arm_r="zeigen_vorn"), pose(90, (U, "zeigen_seite"), augen="froh", mund="laecheln"), 4), stoehnt=folge(pose(90, ("hoch", "zeigen_vorn"), lehne=15, augen="kneifen", brauen="sorge", mund="welle"), pose(90, ("hoch", "zeigen_vorn"), lehne=15, augen="zu", brauen="sorge", mund="o"), 5),
    froh=folge(ruhe(45), pose(45, (U, "daumen"), augen="froh", mund="lachen"), 5))

# 383 Reißleine
faellt = pose(0, ("hoch", "hoch"), beine="anlauf", mund="staunen", **gross); zieht = pose(0, ("hoch", "haende_brust"), beine="anlauf", augen="kneifen", brauen="sorge", mund="gepresst")
haengt = pose(0, ("haende_brust", "haende_brust"), beine="stehen", augen="zu", mund="gepresst", brauen="sorge")
leute("p49-leine", 2.7, 2, ("zerzaust",), faellt=[faellt, dict(faellt, beine="auslauf")], zieht=folge(faellt, zieht, 4), ruckt=folge(zieht, haengt, 4), schaut=folge(haengt, pose(0, ("hoch", "hoch"), augen="gross", brauen="skeptisch", mund="schief", blick_y=-.9), 5), froh=folge(pose(0, ("hoch", "hoch"), augen="gross", brauen="skeptisch", mund="schief", blick_y=-.9), pose(0, ("hoch", "hoch"), augen="froh", mund="laecheln"), 5))

# 399 Mondlandung: Raumanzug (gezeichnet im Effekt), Nachbar mit Rasenmäher
leute("p49-mond", 2.1, 1.7, steht=ruhe(45, arm_r="zeigen_vorn"), steigt=gang(45, 2, arm_r="zeigen_vorn"), hebt=folge(ruhe(45, arm_r="zeigen_vorn"), pose(45, (U, "zeigen_vorn"), beine="passieren_r", augen="froh", mund="laecheln"), 5), setzt=folge(pose(45, (U, "zeigen_vorn"), beine="passieren_r", augen="froh"), pose(45, (U, "zeigen_vorn"), augen="froh"), 4), pflanzt=folge(ruhe(45, arm_r="zeigen_vorn"), pose(45, ("zeigen_vorn", "zeigen_vorn"), mund="gepresst"), 4),
    gruesst=folge(pose(0), pose(0, (U, "gruessen"), mund="ruhig"), 5), merkt=folge(pose(0, (U, "gruessen"), mund="ruhig"), pose(45, (U, "gruessen"), mund="klein", **gross), 4))
leute("p49-nachbar", 2.1, 1.7, ("schiebermuetze",), maeht=gang(270, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn", mund="ruhig"), schaut=folge(ruhe(270, arm_l="zeigen_vorn", arm_r="zeigen_vorn"), pose(315, ("zeigen_vorn", "zeigen_vorn"), augen="gross", brauen="skeptisch", mund="schief"), 5))

# 400 Start ohne Besatzung
for n, wer in (("a", ("ein-zopf-vorn",)), ("b", ("vollbart",))):
    st = ruhe(270 if n == "a" else 270); auf = pose(315, (U, U), mund="staunen", blick_y=-1, **gross)
    leute("p49-crew-" + n, 2.1, 1.7, wer, geht=gang(270, 2, augen="froh"), steht=ruhe(270), staunt=folge(ruhe(270), auf, 4), ruft=folge(auf, pose(315, ("hoch", "hoch"), mund="lachen", brauen="hoch", augen="gross", blick_y=-1), 4), uhr=folge(auf, pose(0, ("uhr", U), augen="halb", brauen="skeptisch", mund="schief", blick_y=.4), 6), zuckt=folge(auf, pose(0, aus="schulterzucken", brauen="sorge"), 6))

# 415 Seifenblasen und Murmel
bl = pose(45, (U, "zeigen_vorn"), augen="halb", mund="o")
leute("p49-blasen", 2.6, 1.9, ("bob-mit-pony",), pustet=folge(ruhe(45, arm_r="zeigen_vorn"), bl, 4), schaut=folge(bl, pose(45, (U, "zeigen_vorn"), mund="lachen", blick_y=-.8, **gross), 4), schade=folge(pose(45, (U, "zeigen_vorn"), mund="lachen", blick_y=-.8, **gross), pose(45, (U, "locker"), augen="gross", brauen="sorge", mund="klein", blick_y=-.5), 4),
    sieht=folge(pose(45, (U, "locker"), augen="gross", brauen="sorge", mund="klein", blick_y=-.5), pose(45, (U, "zeigen_unten"), mund="laecheln", augen="froh", neigung=10, blick_y=.8), 6))

# 422 Kissen um den Rauchmelder
sitz = pose(315, ("knie", "knie"), beine="sitzen_hocker", mund="ruhig", augen="zu"); ohren = pose(315, ("ohr", "ohr"), beine="sitzen_hocker", augen="kneifen", brauen="aerger", mund="welle")
leute("p49-melder", 2.5, 1.9, ("tolle",), sitzt=sitz, ohren=folge(dict(sitz, augen="gross"), ohren, 4), steigt=gang(270, 2, arm_l="zeigen_vorn", arm_r="zeigen_vorn", brauen="aerger", mund="gepresst"), bindet=[pose(180, ("hoch", "hoch")), pose(180, ("hoch", "melden")), pose(180, ("melden", "hoch"))], zurueck=gang(90, 2, augen="froh", mund="laecheln"),
    ruht=folge(dict(sitz, augen="halb"), dict(sitz, augen="zu", mund="laecheln"), 5), schwitzt=folge(dict(sitz, augen="zu", mund="laecheln"), dict(sitz, augen="gross", brauen="sorge", mund="welle", blick=-.8), 5))

# 423 Feuerwehr ohne Feuer
for n, wer in (("a", ("bauhelm",)), ("b", ("bauhelm",))):
    leute("p49-wehr-" + n, 1.75, 1.5, wer, rennt=gang(90, 2, mund="gepresst"), eilt=gang(270, 2, mund="gepresst"), haelt=folge(ruhe(90, arm_l="zeigen_vorn", arm_r="zeigen_vorn"), pose(90, ("zeigen_vorn", "zeigen_vorn"), lehne=-6, brauen="tief", mund="gepresst"), 4), wundert=folge(pose(90, ("zeigen_vorn", "zeigen_vorn"), lehne=-6, brauen="tief", mund="gepresst"), pose(45, ("zeigen_vorn", "zeigen_vorn"), mund="schief", brauen="skeptisch", augen="gross", blick_y=.7), 5),
        nass=folge(pose(45, ("zeigen_vorn", "zeigen_vorn"), mund="schief", augen="gross"), pose(45, ("abwehr", "abwehr"), augen="kneifen", brauen="sorge", mund="welle"), 3), froh=folge(ruhe(45), pose(45, (U, "daumen"), augen="froh", mund="lachen"), 5))
leute("p49-fenster", 1.75, 1.5, ("lang-gewellt",), schaut=ruhe(0), winkt=[pose(0, (U, "winken"), augen="froh"), pose(0, (U, "gruessen"), augen="froh")], ruft=[pose(0, ("hoch", "hoch"), mund="o", **gross), pose(0, ("winken", "winken"), mund="staunen", **gross)])

# 424 Rettungsring hinter Glas
leute("p49-ring", 2.2, 1.75, ("schirmmuetze",), rennt=gang(90, 1, augen="gross", brauen="sorge", mund="o"), zieht=folge(ruhe(90, arm_l="zeigen_vorn", arm_r="zeigen_vorn"), pose(90, ("zeigen_vorn", "zeigen_vorn"), lehne=-14, augen="kneifen", brauen="tief", mund="gepresst"), 4), liest=folge(ruhe(90), pose(90, (U, "kinn"), augen="halb", brauen="skeptisch", mund="schief", neigung=8), 5), dreht=folge(ruhe(45), pose(0, aus="schulterzucken", brauen="sorge"), 6))
# Aufstieg an der Leiter: Hände abwechselnd an den Holmen, das Knie der anderen Seite hoch
HOCH, TIEF = [(12, .95, 74)], [(12, .95, 50)]
tritt = lambda l, r: {"links": l, "rechts": r, "hebung": 0, "vorn": False, "hocker": False}
stand, knie = (lambda x: [(x, 0, 26), (x, .02, 14), (x, .02, 2)]), (lambda x: [(x, 0, 26), (x, .34, 25), (x, .28, 13)])
griffe = [pose(90, (HOCH, TIEF), beine=tritt(stand(-8.5), knie(8.5)), mund="gepresst", blick_y=-.5), pose(90, (TIEF, HOCH), beine=tritt(knie(-8.5), stand(8.5)), mund="gepresst", blick_y=-.5)]
stufen = [folge(griffe[1], griffe[0], 4), folge(griffe[0], griffe[1], 4)]
leute("p49-nass", 2.2, 1.75, ("vollbart",), ruft=[pose(45, ("hoch", "hoch"), mund="lachen", **gross), pose(45, ("winken", "winken"), mund="o", **gross)], schwimmt=[pose(45, ("zeigen_vorn", "hoch"), mund="gepresst"), pose(45, ("hoch", "zeigen_vorn"), mund="gepresst")], steht=folge(ruhe(45), pose(45, ("hueften", "hueften"), augen="halb", brauen="skeptisch", mund="gerade"), 5),
    klettert=stufen[0] + stufen[1], geht=gang(90, 1, mund="gerade", augen="halb"))

# 461 Eieruhr
for n, th, wer in (("a", 45, ("locken-kurz",)), ("b", 315, ("grosse-brille",))):
    r = [pose(th, ("erklaeren", "offen"), mund="sprechen", brauen="hoch"), pose(th, ("praesentieren", "erklaeren"), mund="lachen"), pose(th, ("offen", "melden"), mund="sprechen", brauen="tief")]
    if n == "b": r = r[1:] + r[:1]
    halt = pose(th, ("melden", "offen"), mund="o", **gross)
    leute("p49-uhr-" + n, 2.8, 2, wer, redet=folge(r[0], r[1], 6) + folge(r[1], r[2], 6) + folge(r[2], r[0], 6), stoppt=folge(r[1], halt, 3), fertig=folge(halt, pose(th, ("haende_bauch", "haende_bauch"), augen="froh", mund="laecheln"), 6))
teile = {}
fertig(teile)
