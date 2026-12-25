"""Hilfen der Pakete 29 bis 31: Szenen und Figurenbilder aus nozilla-ci holen und klein ablegen.

SPUR["pNN-<effekt>"] ist ein Verzeichnis {name: [Bild, …]}. Jedes Bild ist die Figur mit dem Fußpunkt bei (0, 0).
Der Effekt setzt sie selbst an ihren Ort. Packweise wie in Paket 2; figur() in effekte.js packt aus.
"""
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
def folge(a, b, n):
    """n Bilder von a nach b auf der Hauskurve, a selbst nicht dabei"""
    return [zwischen(a, b, BW.KURVEN["haus"](i / n)) for i in range(1, n + 1)]
def gang(theta=90, je=2, **k):
    """ein Doppelschritt, jedes je-te Bild"""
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

class Bau:
    def __init__(self, nr): self.nr, self.z, self.m, self.sp, self.t = nr, {}, {}, {}, {}
    def szene(self, name, tot, **d):
        n = f"{self.nr}-{name}"
        self.z[n] = sz(n, dict({"kamera": [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}], "figuren": []}, **d), tot); self.m[n] = mass(n, tot)
    def figur(self, name, z, wer=(), dick=1.5, **posen):
        """z: Maß wie tot einer Szene; dick: Strich der Figur gegenüber dem CI, damit er zu den Dingen daneben passt"""
        w = lambda svg: re.sub(r'stroke-width="([\d.]+)"', lambda m: f'stroke-width="{float(m[1]) * dick:.1f}"', svg)
        self.sp[f"{self.nr}-{name}"] = {k: [w(BW.zeichne(dict(t, aussehen=tuple(wer)), bk.KF * z)) for t in v] for k, v in posen.items()}
    def ding(self, name, key=None, s=4, zustand=None, gruen=False, links=False):
        """Einzelnes Ding nach TEILE["pNN-<name>"], Ursprung an der hinteren Bodenecke; die Maße (a, b, h) nach MASS"""
        w = bk.D.ZUSTAENDE["dinge"][key or name]["zustaende"][zustand] if zustand else None
        svg, ab, h = bk._ding(key or name, s, w, gruen, links)
        self.t[f"{self.nr}-{name}"] = svg.replace("nz-raster", "server-raster"); self.m[f"{self.nr}-{name}"] = [*ab, h]
    def zeichen(self, text):
        """Umrisse von Zeichen aus Zilla Slab Bold, damit die Bilder keine Schrift laden müssen: {zeichen: [Pfad, Breite]}, Höhe 1000 je Geviert"""
        from fontTools.ttLib import TTFont
        from fontTools.pens.svgPathPen import SVGPathPen
        from fontTools.pens.transformPen import TransformPen
        F = TTFont(R + "/project/fonts/ZillaSlab-Bold.ttf"); G, C, e = F.getGlyphSet(), F.getBestCmap(), 1000 / F["head"].unitsPerEm
        aus = {}
        for c in text:
            p = SVGPathPen(G, ntos=lambda x: str(round(x))); G[C[ord(c)]].draw(TransformPen(p, (e, 0, 0, -e, 0, 0))); aus[c] = [p.getCommands(), round(G[C[ord(c)]].width * e)]
        self.m[self.nr + "-zeichen"] = aus
    def fertig(self, bogen=None, extra=""):
        schreibe(HIER, self.z, self.m, {}, self.t)
        with open(HIER + "/szenen.js", "a") as d:
            d.write("Object.assign(SPUR," + json.dumps({k: {n: [klein(b) for b in v] for n, v in q.items()} for k, q in self.sp.items()}, ensure_ascii=False) + ");\n" + extra)
        print({k: sum(len(v) for v in q.values()) for k, q in self.sp.items()}, os.path.getsize(HIER + "/szenen.js") // 1024, "KB")
        if bogen:                       # Übersicht aller Figurenbilder zum Ansehen
            o, y = "", 330
            for k, q in self.sp.items():
                x = 130
                for n, v in q.items():
                    for i, b in enumerate(v):
                        if i not in (0, len(v) - 1): continue
                        o += f'<g transform="translate({x} {y}) scale(.5)">{b}<text y="60" font-size="30" text-anchor="middle">{n if not i else i}</text></g>'; x += 130
                y += 250
            open(bogen, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="{y}" style="background:#FFFEE5"><rect width="100%" height="100%" fill="#FFFEE5"/>{o}</svg>')
