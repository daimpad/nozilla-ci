"""Figurenbilder für Effekte: Posen, Übergänge, Gang; gepackt abgelegt.

SPUR["<kürzel>"] ist ein Verzeichnis {name: [Bild, …]}, jedes Bild mit dem Fußpunkt bei (0, 0).
MASS["<kürzel>"] nennt je Bild die Mitte beider Hände [[xl, yl], [xr, yr]] im selben Maß.
Das Packen stammt aus Paket 2 (quelle.py), entpackt wird in effekte.js (figur).
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
HIER = os.path.dirname(os.path.abspath(sys.argv[0]))      # das Paket, dessen quelle.py läuft
from szenenbau import *
BW = bk.BW
H = "haengend"

def pose(theta=0, l=H, r=H, aus=None, **k):
    t = dict(BW.VORGABE)
    if aus: t.update(BW.pose_teile(aus)); l, r = (l if l != H else t["arm_l"]), (r if r != H else t["arm_r"])
    t.update(theta=theta, arm_l=l, arm_r=r, zeichen_=(), gruen_haken=False); t.update(k); return t
def zwischen(a, b, e): return {n: BW.mische(n, a[n], b[n], e, e, False, b["theta"]) if n in b else a[n] for n in a}
def folge(a, b, n): return [zwischen(a, b, BW.KURVEN["haus"](i / n)) for i in range(1, n + 1)]
def gang(theta=90, je=2, **k):          # ein Doppelschritt aus 24 Bildern, jedes je-te
    aus = []
    for i in range(0, 24, je):
        t = dict(BW.VORGABE, **BW.gedreht(BW.Bewegung(R + "/project/bewegung/gehen.json").teile(i), theta))
        t["ort"] = (0.0, 0.0, 0.0); t.update(k); aus.append(t)
    return aus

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

SAETZE, HAENDE = {}, {}
def satz(name, z, wer=(), **posen):
    """Bilder einer Figur ablegen: satz("p4-kopf", 1.6, geht=gang(45), steht=[pose(0)])"""
    k = bk.KF * z; SAETZE[name] = {}; HAENDE[name] = {}
    for n, v in posen.items():
        v = [dict(t, aussehen=tuple(wer) or t.get("aussehen", ())) for t in (v if isinstance(v, list) else [v])]
        SAETZE[name][n] = [klein(BW.zeichne(t, k)) for t in v]
        HAENDE[name][n] = []
        for t in v:
            try: h = BW._haende(t, k); HAENDE[name][n].append([[round(float(c), 1) for c in p[:2]] for p in (h.values() if isinstance(h, dict) else h)])
            except Exception as e: HAENDE[name][n].append(None); print("Hände", name, n, e)
def ablegen(ordner, z, m, teile=None):
    schreibe(ordner, z, dict(m, **HAENDE), {}, teile)
    with open(ordner + "/szenen.js", "a") as d: d.write("Object.assign(SPUR," + json.dumps(SAETZE, ensure_ascii=False) + ");\n")
    print({k: sum(map(len, v.values())) for k, v in SAETZE.items()}, os.path.getsize(ordner + "/szenen.js") // 1024, "KB")
VOLL = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
z, m = {}, {}
def szenerie(name, tot, **d):
    z[name] = sz(name, dict({"kamera": VOLL, "figuren": []}, **d), tot); m[name] = mass(name, tot)
def D(id, r, l, zz=0, ding=None, **k): return dict({"id": id, "ding": ding or id.rstrip("0123456789"), "ort": [r, l, zz]}, **k)
