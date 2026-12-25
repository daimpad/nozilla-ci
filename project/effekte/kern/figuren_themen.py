"""Figurenbilder für ein Paket: Posen aus den Teilen der Hausfigur, gepackt abgelegt.
Jedes Bild steht mit dem Fußpunkt bei (0, 0); figur() in effekte.js packt es wieder aus."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
HIER = os.path.dirname(os.path.abspath(sys.argv[0]))      # das Paket, dessen quelle.py läuft
from szenenbau import *
BW = bk.BW

def pose(theta=0, arme=("haengend", "haengend"), aus=None, **k):
    t = dict(BW.VORGABE)
    if aus: t.update(BW.pose_teile(aus)); arme = (t["arm_l"], t["arm_r"])
    t.update(theta=theta, arm_l=arme[0], arm_r=arme[1], zeichen_=(), gruen_haken=False)
    t.update(k); return t
def zwischen(a, b, e):
    return {n: BW.mische(n, a[n], b[n], e, e, False, b["theta"]) if n in b else a[n] for n in a}
def folge(a, b, n=5):                # n Bilder von a nach b, a selbst nicht dabei
    return [zwischen(a, b, BW.KURVEN["haus"](i / n)) for i in range(1, n + 1)]
def gang(theta=90, je=2, **k):       # ein Doppelschritt, jedes je-te Bild
    aus = []
    for i in range(0, 24, je):
        t = dict(BW.VORGABE, **BW.gedreht(BW.Bewegung(R + "/project/bewegung/gehen.json").teile(i), theta))
        t["ort"] = (0.0, 0.0, 0.0); t.update(k); aus.append(t)
    return aus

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

sp = {}
def figuren(name, z, dick, wer=(), **folgen):
    """Alle Folgen eines Effekts. Zum letzten Bild jeder Folge kommt ein Lidschlag („name~“)."""
    aus = {}
    for n, v in folgen.items():
        v = v if isinstance(v, list) else [v]
        paare = [(n, v)]
        if v[-1]["augen"] in ("punkt", "gross", "klein", "halb") and abs(v[-1]["theta"] - 180) > 50: paare.append((n + "~", [dict(v[-1], augen="zu")]))
        for m, w in paare:
            aus[m] = [klein(re.sub(r'stroke-width="([\d.]+)"', lambda x: f'stroke-width="{round(float(x[1]) * dick, 1)}"', BW.zeichne(dict(t, aussehen=tuple(wer)), bk.KF * z))) for t in w]
    sp[name] = aus

TOTALE = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
def ding(did, r, l, zz=0, ding=None, **k): return dict({"id": did, "ding": ding or did.rstrip("0123456789"), "ort": [r, l, zz]}, **k)
z, m = {}, {}
def szenerie(name, tot, **d):
    z[name] = sz(name, dict({"kamera": TOTALE, "figuren": []}, **d), tot); m[name] = mass(name, tot)
def sitzend(name, tot, fid, d, **arten):
    """Bilder einer sitzenden Figur: je Art die Felder der Figur; Liste ihrer Gruppen (Körper und Beine getrennt)."""
    aus = {}
    for n, felder in arten.items():
        e = json.loads(json.dumps(d)); [x.update(felder) for x in e["figuren"] if x["id"] == fid]
        aus[n] = [klein(g) for g in gruppe(sz(name + "-" + n, dict({"kamera": TOTALE}, **e), tot), fid)]
    sp[name + "-" + fid] = aus

def fertig(teile=None):
    schreibe(HIER, z, m, {}, teile)
    with open(HIER + "/szenen.js", "a") as d: d.write("Object.assign(SPUR," + json.dumps(sp, ensure_ascii=False) + ");\n")
    print({k: sum(len(v) for v in q.values()) for k, q in sp.items()}, os.path.getsize(HIER + "/szenen.js") // 1024, "KB")
    if len(sys.argv) > 1:                # Übersicht aller Figurenbilder
        o, y = "", 330
        for k, q in sp.items():
            x = 130
            for n, v in q.items():
                if n.endswith("~"): continue
                for i, b in enumerate(v): o += f'<g transform="translate({x} {y}) scale(.4)">{b}<text y="50" font-size="26" text-anchor="middle">{n if not i else i}</text></g>'; x += 80
            y += 200
        open(sys.argv[1], "w").write(o)
