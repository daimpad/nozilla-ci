"""Szenen und Figurenbilder für Paket 14 (Hackathons, Plattformen, Web).  Aufruf: python3 pakete/p14/quelle.py

SPUR["p14-<effekt>"] ist hier ein Verzeichnis: {name: [Bild, …]}. Jedes Bild ist die Figur mit dem
Fußpunkt bei (0, 0); der Effekt setzt sie selbst an ihren Ort (ipw mit demselben Maß).
"""
import json, os, re, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
BW = bk.BW

def pose(theta=0, arme=("haengend", "haengend"), aus=None, **k):
    t = dict(BW.VORGABE)
    if aus: t.update(BW.pose_teile(aus)); arme = (t["arm_l"], t["arm_r"])
    t.update(theta=theta, arm_l=arme[0], arm_r=arme[1], zeichen_=(), gruen_haken=False, **{} if aus is None else {})
    t.update(k); return t
def zwischen(a, b, e):
    return {n: BW.mische(n, a[n], b[n], e, e, False, b["theta"]) if n in b else a[n] for n in a}
def folge(a, b, n):                 # n Bilder von a nach b, a selbst nicht dabei
    return [zwischen(a, b, BW.KURVEN["haus"](i / n)) for i in range(1, n + 1)]
def gang(theta=90, je=2, **k):       # ein Doppelschritt, jedes je-te Bild
    aus = []
    for i in range(0, 24, je):
        t = dict(BW.VORGABE, **BW.gedreht(BW.Bewegung(R + "/project/bewegung/gehen.json").teile(i), theta))
        t["ort"] = (0.0, 0.0, 0.0); t.update(k); aus.append(t)
    return aus
def zeichne(posen, z, wer=()):
    return [BW.zeichne(dict(t, aussehen=tuple(wer)), bk.KF * z) for t in posen]

z, m, sp = {}, {}, {}
buehne = lambda a, b: {"platte": [a, b], "hoehe": 12}
voll = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
def szenerie(name, tot, **d):
    z["p14-" + name] = sz("p14-" + name, dict({"kamera": voll, "figuren": []}, **d), tot); m["p14-" + name] = mass("p14-" + name, tot)


import math
def beine(lk, lf, rk, rf, hebung=0):     # Knie und Fuß je Bein als (vorn, z), seitlich an der Hüfte
    S = BW.S
    return dict(links=[(-S, 0, 26), (-S, *lk), (-S, *lf)], rechts=[(S, 0, 26), (S, *rk), (S, *rf)], hebung=hebung)
VORN = 24 * math.sqrt(2)                 # eine Einheit nach vorn im Profil, in z-Einheiten
def knie(fuss, hebung, l=14.2):          # Knie vor der Linie von Hüfte zu Fuß
    x, y = fuss[0] * VORN, fuss[1]; hy = 26 + hebung; d = min(math.hypot(x, y - hy), 2 * l - .01)
    mx, my = x / 2, (y + hy) / 2; q = math.sqrt(l * l - d * d / 4); nx, ny = (hy - y) / d, x / d
    return ((mx + nx * q) / VORN, my + ny * q)
def fuege(name, z, wer=(), **d): sp["p14-" + name] = {k: zeichne(v, z, wer) for k, v in d.items()}

# 83 Uhr frisst Pizza
szenerie("uhr", 1.7, buehne=buehne(9, 6), dinge=[
    {"id": "tisch", "ding": "tisch", "ort": [5.6, 0.9, 0]}])
ruhe = pose(315); baut = pose(315, ("zeigen_vorn", "zeigen_vorn"), augen="froh"); jubel = pose(315, aus="freude")
fuege("uhr", 1.7, steht=[ruhe], baut=folge(ruhe, baut, 5), jubel=folge(ruhe, jubel, 6), muede=[pose(315, augen="halb", mund="welle")])

# 84 Prototyp am Montag
szenerie("montag", 1.85, buehne=buehne(7, 6), dinge=[{"id": "tisch", "ding": "tisch", "ort": [2.5, 2.3, 0]}])
for n, th, wer in (("a", 45, ("afro",)), ("b", 315, ("dutt",))):
    r = pose(th, augen="froh", mund="lachen"); j = pose(th, aus="freude"); w = pose(th, ("haengend", "hoch"), augen="froh", mund="lachen")
    fuege("montag-" + n, 1.85, wer, jubel=[r] + folge(r, j, 5), klatscht=folge(j, w, 5))

# 85 Brücke ohne Ufer
r = pose(0); s1 = pose(0, ("haengend", "gestik_tief"), blick_y=.4); j = pose(0, aus="freude")
fuege("bruecke", 1.5, steht=[r], hebt=folge(r, s1, 5), jubel=folge(s1, j, 6), schaut=[pose(45, augen="gross", brauen="hoch", mund="klein"), pose(315, augen="gross", brauen="hoch", mund="klein"), pose(0, augen="gross", brauen="sorge", mund="klein")],
      zuckt=folge(pose(0), pose(0, aus="schulterzucken"), 5))
for n, th, wer in (("l", 45, ("lang-mittelscheitel",)), ("r", 315, ("runde-brille",))):
    r = pose(th); fuege("ufer-" + n, 1.5, wer, steht=[r], winkt=folge(r, pose(th, ("haengend", "winken") if th == 45 else ("winken", "haengend"), augen="gross", mund="staunen"), 5),
        beugt=folge(r, pose(th, lehne=16, augen="gross", brauen="hoch", mund="klein", blick_y=.8), 5), zuckt=folge(r, pose(th, aus="schulterzucken"), 5))

# 86 Vorne hui, hinten Kabel: treten im Profil, Kurbel bei (0.36, 9), Radius 5.6
def tritt(a, heb=6, **k):
    f = lambda w: (0.30 + 5.6 / VORN * math.cos(w), 10 - 5.6 * math.sin(w)); l, r = f(a), f(a + math.pi)
    return pose(90, ([(19, .34, 47), (16, .74, 47)], [(19, .34, 47), (16, .74, 47)]), beine=beine(knie(l, heb), l, knie(r, heb), r, heb), lehne=14, **k)
kreis = [2 * math.pi * i / 16 for i in range(16)]
fuege("kabel", 2.0, tritt=[tritt(a, augen="kneifen", mund="gepresst") for a in kreis], froh=[tritt(a, mund="lachen", augen="froh") for a in kreis],
      matt=[tritt(a, mund="welle", augen="halb", brauen="sorge") for a in kreis])

# 87 Baustelle im Browser: drei Bauleute mit Helm
H = ("bauhelm",)
def zieht(u): return pose(90, ([(19, .30, 60 - 14 * u), (12, .5, 78 - 34 * u)], [(19, .30, 52 - 10 * u), (12, .5, 66 - 32 * u)]), lehne=4 - 16 * u, augen="kneifen" if u > .3 else "punkt", mund="gepresst", beine="kontakt_l")
fuege("bau-a", 1.35, H, zieht=[zieht(i / 6) for i in range(7)], schreck=[dict(zieht(.2), augen="gross", brauen="hoch", mund="staunen")])
def haengt(w, **k):
    d = .30 * w; g = lambda q: [(q, 0, 26)]
    b = beine((d + .12, 14), (d * 1.6 - .1, 3), (-d + .06, 14), (-d * 1.6 - .06, 3))
    return pose(0, ([(24, 0, 72), (15, .1, 90)], [(24, 0, 72), (15, .1, 90)]), beine=b, **k)
def baumelt(w, **k):
    b = {"links": [(-BW.S, 0, 26), (-BW.S - 2 - 4 * w, .1, 14), (-BW.S - 9 * w, 0, 3)], "rechts": [(BW.S, 0, 26), (BW.S + 2 - 4 * w, .1, 14), (BW.S - 9 * w, 0, 3)], "hebung": 0}
    return pose(0, ([(24, 0, 72), (15, .1, 90)], [(24, 0, 72), (15, .1, 90)]), beine=b, **k)
fuege("bau-c", 1.35, H, haengt=[baumelt(w, augen="gross", brauen="sorge", mund="staunen") for w in (-1, -.6, -.2, .2, .6, 1)], ruhig=[baumelt(0, augen="froh")], haelt=folge(pose(0), pose(0, ([(24, 0, 72), (15, .1, 90)], [(24, 0, 72), (15, .1, 90)])), 4))
r = pose(315); g = pose(315, ("hoch", "hoch"), augen="gross", brauen="hoch", mund="staunen")
fuege("bau-b", 1.35, H, steht=[r], hoch=folge(r, g, 5), geht=gang(90, 2, arm_l="zeigen_oben", arm_r="zeigen_oben", augen="gross", mund="staunen"), jubel=folge(r, pose(315, aus="freude"), 5), daumen=folge(pose(0), pose(0, aus="daumen-hoch"), 5))

# 88 Ein Fehler, zwei neue: von hinten drücken, seitlich gehen, am Ende mit dem Rücken an der Wand
druck = [(22, .2, 60), (13, .55, 62)]; r = pose(180); p1 = pose(180, (druck, druck)); p2 = pose(180, ([(22, .3, 58), (13, .8, 60)],) * 2, lehne=10)
weit = [(30, 0, 58), (46, .05, 60)]
fuege("beule", 2.3, steht=[r], drueckt=folge(r, p1, 4) + folge(p1, p2, 4), geht=gang(90, 2, augen="gross", brauen="sorge", mund="klein"), vorn=[pose(0), pose(45), pose(135)],
      lehnt=folge(pose(0), pose(0, (weit, weit), augen="gross", brauen="sorge", mund="gepresst"), 5), froh=[pose(0, (weit, weit), augen="zu", mund="laecheln")], schreck=[pose(0, ("hoch", "hoch"), augen="gross", brauen="hoch", mund="staunen")])

# 113 Ideen als Popcorn
geh = gang(90, 2); r = pose(90)
fuege("popcorn", 1.9, geht=geh, steht=[r], tritt=folge(r, pose(90, beine=beine((.42, 21), (.40, 10), (0, 14), (0, 2)), blick_y=.5), 4), huch=[pose(90, augen="gross", brauen="hoch", mund="staunen")],
      springt=[pose(90, aus="huepfen")], stolz=folge(pose(45), pose(45, aus="stolz"), 5), schwankt=[pose(45, ("willkommen", "willkommen"), augen="gross", mund="lachen", neigung=q) for q in (-4, 0, 4, 0)])

# 115 Sprungturm Startseite: klettern von hinten
def klettert(u):
    s = lambda q: (math.sin(q) + 1) / 2; a, b = s(u), s(u + math.pi); S = BW.S
    arm = lambda q: [(22, .1, 60 + 12 * q), (12, .15, 74 + 18 * q)]
    bein = lambda v, q: [(v, 0, 26), (v * 1.5, .22 + .1 * q, 15 + 7 * q), (v * 1.1, .1, 2 + 11 * q)]
    return pose(180, (arm(a), arm(b)), beine={"links": bein(-S, b), "rechts": bein(S, a), "hebung": 0})
r = pose(0); v = pose(90)
taucht = lambda **k: pose(0, ([(16, 0, 80), (5, .1, 98)],) * 2, **k)
fuege("turm", 1.7, klettert=[klettert(2 * math.pi * i / 12) for i in range(12)], geht=gang(90, 2), schaut=[pose(90, blick_y=-.6, augen="gross", brauen="hoch", mund="klein"), pose(45, augen="gross", brauen="hoch", mund="klein")],
      zuckt=folge(r, pose(0, aus="schulterzucken"), 5), kopf=[taucht(augen="zu", mund="gepresst")], hoch=[taucht(augen="froh", mund="lachen")], taucht_auf=folge(r, pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), 4))

# 124 Alles unter einen Hut
sch = dict(arm_l="zeigen_vorn", arm_r="zeigen_vorn", lehne=16, augen="kneifen", mund="gepresst")
fuege("hut", 1.6, schiebt=gang(90, 2, **sch), staunt=folge(pose(45), pose(45, aus="ueberraschung"), 5), schaut=[pose(45, blick_y=-.8, augen="gross", brauen="hoch", mund="staunen")], zuckt=folge(pose(45), pose(45, aus="schulterzucken"), 5), steht=[pose(90), pose(45)])

t = {k: teil(k) for k in ("waage", "koffer", "waschmaschine")}

# Figuren klein ablegen: Koordinaten in Fünftelpunkten, als Abstand zum Punkt davor. Eine Folge weicher Bögen
# (Endpunkt = Mitte zweier Stützpunkte) steht als „B n“ nur mit ihren Stützpunkten; entpacke() in effekte.js.
ZAHL = r"-?(?:\d+\.?\d*|\.\d+)"
def packe(d):
    q = [(c, [float(x) for x in re.findall(ZAHL, r)]) for c, r in re.findall(r"([A-Za-z])([^A-Za-z]*)", d)]
    if any(c not in "MLQZ" for c, _ in q): return None
    aus, ort = [], [0, 0]
    def p(x, y):
        n = [round(x * 5), round(y * 5)]; r = [n[0] - ort[0], n[1] - ort[1]]; ort[:] = n
        return f"{r[0]} {r[1]}"
    folgen = []
    for c, v in q:                       # aufeinanderfolgende Q in einem Eintrag oder in mehreren
        if c == "Q" and folgen and folgen[-1][0] == "Q": folgen[-1][1].extend(v)
        else: folgen.append((c, list(v)))
    for c, v in folgen:
        P = list(zip(v[::2], v[1::2]))
        if c == "Q":
            i = 0; st, en = P[::2], P[1::2]
            while i < len(st):
                j = i
                while j + 1 < len(st) and all(abs(en[j][k] - (st[j][k] + st[j + 1][k]) / 2) < .12 for k in (0, 1)): j += 1
                aus.append(f"B{j - i + 1} " + " ".join(p(*x) for x in st[i:j + 1]) + " " + p(*en[j])); i = j + 1
        else: aus.append(c + " ".join(p(*x) for x in P))
    return re.sub(r" -", "-", "".join(aus))
def klein(svg):
    svg = re.sub(r' d="([^"]+)"', lambda x: f' p="{packe(x[1])}"' if packe(x[1]) else x[0], svg)
    svg = re.sub(r"(\d+\.\d)\d+", r"\1", svg)
    for a, b in ((' fill="none" stroke="#000000"', "~1"), (' stroke-linecap="round"', "~2"), (' stroke-linejoin="round"', "~3"), (' stroke-width="', "~4"), (' fill="#FFFFFF"', "~5"), (' fill="#000000"', "~6"), ("<path p=", "~7")): svg = svg.replace(a, b)
    return svg
schreibe(HIER, z, m, {}, t)
with open(HIER + "/szenen.js", "a") as d:
    d.write("Object.assign(SPUR," + json.dumps({k: {n: [klein(b) for b in v] for n, v in q.items()} for k, q in sp.items()}, ensure_ascii=False) + ");\n")
print({k: sum(len(v) for v in q.values()) for k, q in sp.items()}, os.path.getsize(HIER + "/szenen.js") // 1024, "KB")
# Übersicht aller Figurenbilder zum Ansehen
if len(sys.argv) > 1:
    o, y = "", 330
    for k, q in sp.items():
        x = 130
        for n, v in q.items():
            for i, b in enumerate(v): o += f'<g transform="translate({x} {y}) scale(.55)">{b}<text y="50" font-size="26" text-anchor="middle">{n if not i else i}</text></g>'; x += 100
        y += 230
    open(sys.argv[1], "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="{y}" style="background:#FFFEE5">{o}</svg>')
