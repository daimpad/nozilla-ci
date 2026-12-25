"""Figurenbilder für ein Paket: Haltungen, Übergänge, Gang, gepackt abgelegt mit den Orten der Hände.

    b = Bib(); b.neu("steht", [pose(45)]); b.neu("hebt", folge(pose(0), pose(0, ("hoch", "hoch")), 6))
    b.anhaengen(HIER + "/szenen.js", "p7")

SPUR["p7"][name] = [Bild, …], Fußpunkt bei (0, 0), Figur etwa 270 Bildpunkte hoch.
MASS["p7"][name] = [[lx, ly, rx, ry], …]: Hände links und rechts im Bild
"""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from szenenbau import *
BW = bk.BW
Z = bk.KF * 2
UNTEN = ("haengend", "haengend")

def pose(theta=0, arme=UNTEN, aus=None, **k):
    t = dict(BW.VORGABE)
    if aus:
        t.update(BW.pose_teile(aus))
        if arme is UNTEN: arme = (t["arm_l"], t["arm_r"])
    fest = lambda a: a if isinstance(a, str) else tuple(a) if a and a[0] == "zwischen" else [tuple(p) for p in a]
    t.update(theta=theta, arm_l=fest(arme[0]), arm_r=fest(arme[1]), zeichen_=(), gruen_haken=False)
    t.update(k); return t
def zwischen(a, b, e):
    return {n: BW.mische(n, a[n], b[n], e, e, False, b["theta"]) if n in b else a[n] for n in a}
def folge(a, b, n=6):
    """n + 1 Bilder von a nach b, a ist Bild 0"""
    return [a] + [zwischen(a, b, BW.KURVEN["haus"](i / n)) for i in range(1, n + 1)]
def gang(theta=90, je=2, **k):
    """ein Doppelschritt (24 Bilder), jedes je-te Bild"""
    aus = []
    for i in range(0, 24, je):
        t = dict(BW.VORGABE, **BW.gedreht(BW.Bewegung(R + "/project/bewegung/gehen.json").teile(i), theta))
        t["ort"] = (0.0, 0.0, 0.0); t.update(k); aus.append(t)
    return aus

# Figuren klein ablegen, wie in Paket 2: Koordinaten in Fünftelpunkten als Abstand zum Punkt davor; eine Folge
# weicher Bögen steht als „B n“ nur mit ihren Stützpunkten. Zurück: pfad() in effekte.js.
ZAHL = r"-?(?:\d+\.?\d*|\.\d+)"
def packe(d):
    q = [(c, [float(x) for x in re.findall(ZAHL, r)]) for c, r in re.findall(r"([A-Za-z])([^A-Za-z]*)", d)]
    if any(c not in "MLQZ" for c, _ in q): return None
    aus, ort, folgen = [], [0, 0], []
    def p(x, y):
        n = [round(x * 5), round(y * 5)]; r = [n[0] - ort[0], n[1] - ort[1]]; ort[:] = n
        return f"{r[0]} {r[1]}"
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

class Bib:
    def __init__(self): self.b, self.m = {}, {}
    def neu(self, name, posen, wer=()):
        assert name not in self.b, name
        posen = [dict(t, aussehen=tuple(wer)) for t in posen]
        self.b[name] = [klein(BW.zeichne(t, Z)) for t in posen]; self.m[name] = []
        for t in posen:
            h, a, y0 = BW._haende(t, Z), math.radians(t["lehne"]), -26 * Z          # die Lehne dreht den Körper um die Hüfte
            h = [(x * math.cos(a) - (y - y0) * math.sin(a), y0 + x * math.sin(a) + (y - y0) * math.cos(a)) for x, y in h]
            self.m[name].append([round(v) for p in h for v in p])
    def anhaengen(self, pfad, k):
        j = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
        with open(pfad, "a") as d: d.write(f"SPUR[{j(k)}]={j(self.b)};\nMASS[{j(k)}]={j(self.m)};\n")
        print(sum(map(len, self.b.values())), "Figurenbilder,", os.path.getsize(pfad) // 1024, "KB")
