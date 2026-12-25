"""Figurenbilder für ein Paket: Haltungen, Übergänge und Gänge aus nozilla-ci, gepackt nach SPUR[<kennung>].

SPUR[kennung][name] = [{b: gepacktes SVG, h: [linke Hand, rechte Hand]}, …], Fußpunkt bei (0, 0), Maß 3.
Gezeichnet wird mit fig() aus hilfen.js. Jede Richtung nach links entsteht dort durch Spiegeln.
"""
import json, os, re
from szenenbau import bk, R
BW = bk.BW; Z = 3

def pose(theta=0, arme=("haengend", "haengend"), aus=None, **k):
    t = dict(BW.VORGABE)
    if aus: t.update(BW.pose_teile(aus)); arme = (t["arm_l"], t["arm_r"])
    t.update(theta=theta, arm_l=arme[0], arm_r=arme[1], zeichen_=(), gruen_haken=False)
    t.update(k); return t
def zwischen(a, b, e):
    return {n: BW.mische(n, a[n], b[n], e, e, False, b["theta"]) if n in b else a[n] for n in a}
def folge(a, b, n=4):                # n Bilder von a nach b, a selbst nicht dabei
    return [zwischen(a, b, BW.KURVEN["haus"](i / n)) for i in range(1, n + 1)]
def gang(theta=45, je=2, **k):       # ein Doppelschritt, jedes je-te Bild
    aus = []
    for i in range(0, 24, je):
        t = dict(BW.VORGABE, **BW.gedreht(BW.Bewegung(R + "/project/bewegung/gehen.json").teile(i), theta))
        t["ort"] = (0.0, 0.0, 0.0); t.update(k); aus.append(t)
    return aus

ZAHL = r"-?(?:\d+\.?\d*|\.\d+)"
def packe(d):                        # Schreibweise wie in Paket 2: Fünftelpunkte, Abstände, B n für Folgen weicher Bögen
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

def lege_ab(ordner, kennung, bilder, wer=()):
    """bilder: {name: [Haltung, …]}; an szenen.js angehängt."""
    aus = {}
    for n, l in bilder.items():
        aus[n] = [dict(b=klein(BW.zeichne(dict(t, aussehen=tuple(t.get("wer", wer))), bk.KF * Z)), h=[[round(v) for v in p] for p in BW._haende(t, bk.KF * Z)]) for t in l]
    with open(ordner + "/szenen.js", "a") as d: d.write(f"Object.assign(SPUR,{{{json.dumps(kennung)}:{json.dumps(aus, ensure_ascii=False)}}});\n")
    print(kennung, sum(map(len, aus.values())), "Figurenbilder,", os.path.getsize(ordner + "/szenen.js") // 1024, "KB")

def teile(ordner, vor, dinge):
    """dinge: {name: (ding, maß, zustand oder None, spiegel)}; TEILE[vor-name], Maße [a, b, h, s] in MASS[vor-teile]."""
    t, m = {}, {}
    for n, (d, s, zu, sp) in dinge.items():
        svg, (a, b), h = bk._ding(d, s, bk.D.ZUSTAENDE["dinge"][d]["zustaende"][zu] if zu else None, False, sp)
        t[vor + "-" + n] = re.sub(r"(\d+\.\d)\d+", r"\1", svg.replace("nz-raster", "server-raster")); m[n] = [a, b, h, s]
    with open(ordner + "/szenen.js", "a") as f: f.write(f"Object.assign(TEILE,{json.dumps(t, ensure_ascii=False)});\nObject.assign(MASS,{json.dumps({vor + '-teile': m})});\n")
