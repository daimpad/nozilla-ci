"""Figurenbilder für die Pakete 25 und 15: Haltungen, Übergänge, Gang, gepackte Ablage (aus Paket 2 übernommen)."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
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

def ablage(ordner, z, m, sp, teile, bogen=None):
    """szenen.js schreiben. sp: {effekt: {name: [Bild, …]}}, jedes Bild mit dem Fußpunkt bei (0, 0)."""
    schreibe(ordner, z, m, {}, teile)
    with open(ordner + "/szenen.js", "a") as d:
        d.write("Object.assign(SPUR," + json.dumps({k: {n: [klein(b) for b in v] for n, v in q.items()} for k, q in sp.items()}, ensure_ascii=False) + ");\n")
    print({k: sum(len(v) for v in q.values()) for k, q in sp.items()}, os.path.getsize(ordner + "/szenen.js") // 1024, "KB")
    if bogen:
        o, y = "", 330
        for k, q in sp.items():
            x = 130
            for n, v in q.items():
                for i, b in enumerate(v): o += f'<g transform="translate({x} {y}) scale(.55)">{b}<text y="50" font-size="26" text-anchor="middle">{n if not i else i}</text></g>'; x += 100
            y += 230
        open(bogen, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3200 {y}" width="3200" height="{y}">{o}</svg>')
