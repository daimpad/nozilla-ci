"""Szenen und Figurenbilder für Paket 2 (Bildschirm, Fenster, Eingabe).  Aufruf: python3 pakete/p2/quelle.py

SPUR["p2-<effekt>"] ist hier ein Verzeichnis: {name: [Bild, …]}. Jedes Bild ist die Figur mit dem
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
    z["p2-" + name] = sz("p2-" + name, dict({"kamera": voll, "figuren": []}, **d), tot); m["p2-" + name] = mass("p2-" + name, tot)

# 1 Rückgängig: Tisch mit Tasse, Akten, Laptop
szenerie("tisch", 1.75, buehne=buehne(8, 6), dinge=[
    {"id": "tisch", "ding": "tisch", "ort": [2.6, 1.2, 0]}, {"id": "pflanze", "ding": "pflanze", "ort": [6.4, 0.7, 0]}])
ruhig = pose(45); froh = pose(45, ("haengend", "willkommen"), augen="froh", mund="lachen")
schreck = pose(45, aus="ueberraschung")
sp["p2-rueckgaengig"] = {k: zeichne(v, 1.75) for k, v in dict(steht=[ruhig], schwung=folge(ruhig, froh, 6), schreck=folge(froh, schreck, 5)).items()}

# 3 Ewiger Ladebalken: schieben im Profil
sch = dict(arm_l="zeigen_vorn", arm_r="zeigen_vorn", mund="gerade")
steht = pose(90, ("zeigen_vorn", "zeigen_vorn"), lehne=12, augen="kneifen", mund="gepresst", beine="kontakt_l")
stemmt = pose(90, ("zeigen_vorn", "zeigen_vorn"), lehne=24, augen="kneifen", mund="gepresst", beine="kontakt_r")
schaut = pose(0, augen="gross", brauen="hoch", mund="klein"); muede = pose(0, aus="erleichterung")
sp["p2-ladebalken"] = {k: zeichne(v, 1.75) for k, v in dict(
    geht=gang(90, 2, lehne=8, **sch), stemmt=[steht] + folge(steht, stemmt, 5),
    schaut=[schaut, pose(0, aus="schulterzucken")], rutscht=[pose(90, ("zeigen_vorn", "zeigen_vorn"), lehne=-10, augen="gross", brauen="hoch", mund="staunen", beine="kontakt_l")]).items()}

# 23 Alle Bildschirme schauen
dreh = lambda did, r, l, zz=0, **k: dict({"id": did, "ding": did.rstrip("0123456789"), "ort": [r, l, zz]}, **k)
szenerie("augen", 1.8, buehne=buehne(7, 9), dinge=[
    dreh("tisch1", 1.0, 0.4), dreh("bildschirm1", 1.7, 0.45, 24), dreh("leinwand", 0.6, 2.4), dreh("tisch2", 0.6, 5.0), dreh("laptop1", 1.4, 5.1, 24),
    dreh("tisch3", 0.8, 7.2), dreh("bildschirm2", 1.6, 7.25, 24)])
zweifel = pose(0, aus="skepsis")
sp["p2-augen"] = {k: zeichne(v, 1.8) for k, v in dict(
    geht=gang(90, 2), steht=[pose(90)], dreh=[pose(135), pose(180), pose(225)], links=[pose(315), pose(270)], vorn=[pose(0), pose(45)], zweifel=folge(pose(0), zweifel, 5)).items()}

# 25 Passwort-Türsteher
szenerie("tuer", 1.9, buehne=buehne(7, 6), dinge=[dreh("eingangstuer", 1.0, 2.1)])
redet = pose(45, ("haengend", "praesentieren"), mund="sprechen"); fleht = pose(45, ("haende_brust", "haende_brust"), augen="gross", brauen="sorge", mund="sprechen")
sp["p2-tuersteher"] = {k: zeichne(v, 1.6) for k, v in dict(
    steht=[pose(90)], redet=folge(pose(90), pose(90, ("haengend", "praesentieren"), mund="sprechen"), 5),
    fleht=folge(pose(90), pose(90, ("haende_brust", "haende_brust"), augen="gross", brauen="sorge", mund="sprechen"), 5),
    zuckt=folge(pose(0), pose(0, aus="schulterzucken"), 5)).items()}

# 27 Videokonferenz: drei Personen, je Annehmen (von links), Halten, Weitergeben (nach rechts)
for n, wer in (("a", ("afro",)), ("b", ("runde-brille",)), ("c", ("dutt",))):
    nimmt = pose(315, ("zeigen_seite", "haengend")); haelt = pose(0, ("haende_bauch", "haende_bauch"), augen="froh"); gibt = pose(45, ("haengend", "zeigen_seite"))
    sp["p2-konferenz-" + n] = {k: zeichne(v, 3, wer) for k, v in dict(
        ruht=[pose(0)], links=folge(pose(315), nimmt, 5), haelt=folge(pose(0), haelt, 4), rechts=folge(pose(45), gibt, 5), schaut=[pose(45), pose(315)]).items()}

# 35 Tippen ohne Hand
staunt = pose(315, aus="ueberraschung")
sp["p2-geistertasten"] = {k: zeichne(v, 1.75) for k, v in dict(
    steht=[pose(315)], schaut=[pose(315, augen="gross", brauen="hoch", mund="klein")], staunt=folge(pose(315), staunt, 5),
    kopf=folge(pose(315), pose(315, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="welle"), 5)).items()}

# 45 Riesiges Suchfeld
ruft = pose(45, ("haengend", "melden"), augen="punkt", mund="sprechen", blick_y=-0.6)
duckt = pose(0, aus="kopf-einziehen")
sp["p2-suchfeld"] = {k: zeichne(v, 1.6) for k, v in dict(
    steht=[pose(0)], ruft=folge(pose(45), ruft, 5), duckt=folge(pose(0), duckt, 5), zuckt=folge(duckt, pose(0, aus="schulterzucken"), 6)).items()}
szenerie("treffer", 1.6, buehne=buehne(9, 7), dinge=[])

# 47 Einwilligungswand: Figur von hinten
sp["p2-wand"] = {k: zeichne(v, 1.6) for k, v in dict(
    steht=[pose(180)], schaut=[pose(135), pose(225)], zuckt=folge(pose(180), pose(180, ("zucken", "zucken")), 5), geht=gang(180, 2), quer=gang(90, 2)).items()}

# 60 Update zur Unzeit
szenerie("strasse", 1.5, ort="strasse", ohne=["laterne1", "laterne2", "bank"], kamera=[{"bild": 0, "stufe": "halbtotale", "motive": ["a", "b"]}],
         figuren=[{"id": "a", "ort": [4.6, 5.9], "theta": 45}, {"id": "b", "ort": [6.9, 5.0], "theta": 315}])
e1 = pose(45, ("gestik_tief", "gestik"), mund="sprechen", augen="froh"); e2 = pose(45, ("gestik", "gestik_tief"), mund="klein")
hoert = pose(315); wartet = pose(315, aus="skepsis"); winkt = pose(315, ("winken", "haengend"), augen="gross", brauen="hoch", mund="staunen")
sp["p2-update"] = {k: zeichne(v, 2) for k, v in dict(
    redet=[e1] + folge(e1, e2, 6), starr=[dict(zwischen(e1, e2, .3), augen="halb", mund="schief")],
    hoert=[hoert], wartet=folge(hoert, wartet, 5), winkt=folge(hoert, winkt, 5) + folge(winkt, pose(315, ("melden", "haengend"), augen="gross", brauen="hoch", mund="staunen"), 3),
    zuckt=folge(hoert, pose(315, aus="schulterzucken"), 5)).items()}

t = {k: teil(k) for k in ("waage", "fahrrad", "koffer", "traktor", "waschmaschine")}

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
