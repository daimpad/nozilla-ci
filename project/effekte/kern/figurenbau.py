"""Figurenbilder für Spezialeffekte: Haltungen aus der Bewegungsbibliothek von nozilla-ci, gepackt nach SPUR.

    from figurenbau import *        (bringt szenenbau mit)
    F = Figuren("p22-name", tot=1.6)
    F("steht", [pose(45)]); F("jubelt", folge(pose(45), pose(45, aus="freude"), 6))
    schreibe_paket(ordner, szenen, mass, teile)

Jedes Bild ist die Figur mit dem Fußpunkt bei (0, 0). MASS[<name>] = {tot, s, h: {bild: [[lx, ly, rx, ry], …]}}
nennt dazu den Ort der Hände.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from szenenbau import *
import szenenbau as _sb
BW = bk.BW

def pose(theta=0, arme=None, aus=None, **k):
    t = dict(BW.VORGABE)
    if aus: t.update(BW.pose_teile(aus))
    if arme: t["arm_l"], t["arm_r"] = (arme, arme) if isinstance(arme, str) else arme
    t.update(theta=theta, zeichen_=(), gruen_haken=False); t.update(k)
    return t
def zwischen(a, b, e):
    return {n: BW.mische(n, a[n], b[n], e, e, False, b["theta"]) if n in b else a[n] for n in a}
def folge(a, b, n):                  # n Bilder von a nach b, a selbst nicht dabei
    return [zwischen(a, b, BW.KURVEN["haus"](i / n)) for i in range(1, n + 1)]
def gang(theta=90, je=2, **k):       # ein Doppelschritt am Ort
    aus = []
    for i in range(0, 24, je):
        t = dict(BW.VORGABE, **BW.gedreht(BW.Bewegung(R + "/project/bewegung/gehen.json").teile(i), theta))
        t["ort"] = (0.0, 0.0, 0.0); t.update(k); aus.append(t)
    return aus

SAMMLUNG, HAENDE = {}, {}
class Figuren:
    def __init__(self, name, tot, wer=()):
        self.name, self.tot, self.wer = name, tot, tuple(wer); SAMMLUNG[name] = {}; HAENDE[name] = {"tot": tot, "s": bk.S0 * tot, "h": {}}
    def __call__(self, bild, posen):
        k = bk.KF * self.tot
        SAMMLUNG[self.name][bild] = [klein(BW.zeichne(dict(t, aussehen=self.wer), k)) for t in posen]
        HAENDE[self.name]["h"][bild] = [[round(v, 1) for p in BW._haende(t, k) for v in p] for t in posen]

# Koordinaten in Fünftelpunkten, als Abstand zum Punkt davor; eine Folge weicher Bögen steht als „B n“
ZAHL = r"-?(?:\d+\.?\d*|\.\d+)"
def packe(d):
    q = [(c, [float(x) for x in re.findall(ZAHL, r)]) for c, r in re.findall(r"([A-Za-z])([^A-Za-z]*)", d)]
    if any(c not in "MLQZ" for c, _ in q): return None
    aus, ort = [], [0, 0]
    def p(x, y):
        n = [round(x * 5), round(y * 5)]; r = [n[0] - ort[0], n[1] - ort[1]]; ort[:] = n
        return f"{r[0]} {r[1]}"
    folgen = []
    for c, v in q:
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

def schreibe_paket(ordner, szenen, mass_=None, teile=None):
    schreibe(ordner, szenen, {**(mass_ or {}), **HAENDE}, {}, teile)
    with open(ordner + "/szenen.js", "a") as d:
        d.write("Object.assign(SPUR," + json.dumps(SAMMLUNG, ensure_ascii=False) + ");\n")
    print({k: sum(len(v) for v in q.values()) for k, q in SAMMLUNG.items()}, os.path.getsize(ordner + "/szenen.js") // 1024, "KB")

VOLL = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
