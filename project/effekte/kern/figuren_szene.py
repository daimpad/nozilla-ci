"""Posen der Hausfigur für die Pakete 16, 17 und 18 (wie in pakete/p2/quelle.py).

Jedes Bild ist die Figur mit dem Fußpunkt bei (0, 0). In den Effekten ersetzt es den Inhalt der
verschobenen Gruppe einer Figur, die in der Szene steht: Ort, Größe und Verdeckung bleiben so richtig.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from szenenbau import *
BW = bk.BW

def pose(theta=0, arme=("haengend", "haengend"), aus=None, **k):
    t = dict(BW.VORGABE)
    if aus: t.update(BW.pose_teile(aus)); arme = (t["arm_l"], t["arm_r"])
    t.update(theta=theta, arm_l=arme[0], arm_r=arme[1], zeichen_=(), gruen_haken=False)
    t.update(k); return t
def zwischen(a, b, e):
    return {n: BW.mische(n, a[n], b[n], e, e, False, b["theta"]) if n in b else a[n] for n in a}
def folge(a, b, n):                  # n Bilder von a nach b, a selbst nicht dabei
    return [zwischen(a, b, BW.KURVEN["haus"](i / n)) for i in range(1, n + 1)]
def gang(theta=90, je=2, **k):       # ein Doppelschritt, jedes je-te Bild
    aus = []
    for i in range(0, 24, je):
        t = dict(BW.VORGABE, **BW.gedreht(BW.Bewegung(R + "/project/bewegung/gehen.json").teile(i), theta))
        t["ort"] = (0.0, 0.0, 0.0); t.update(k); aus.append(t)
    return aus
def zeichne(posen, z, wer=()):
    return [BW.zeichne(dict(t, aussehen=tuple(wer)), bk.KF * z) for t in posen]

TOTALE = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
buehne = lambda a, b: {"platte": [a, b], "hoehe": 12}

class Paket:
    """Sammelt Szenen, Maße und Posen; namen beginnen mit dem Kürzel des Pakets."""
    def __init__(self, kuerzel): self.k, self.z, self.m, self.sp = kuerzel + "-", {}, {}, {}
    def szene(self, name, tot, **d):
        n = self.k + name
        d = dict({"kamera": TOTALE, "figuren": []}, **d)
        self.z[n] = sz(n, d, tot); self.m[n] = mass(n, tot)
    def posen(self, name, tot, wer=(), **q): self.sp[self.k + name] = {k: zeichne(v, tot, wer) for k, v in q.items()}
    def schreibe(self, ordner, teile=None):
        kurz = lambda x: re.sub(r"(\d+\.\d)\d+", r"\1", x)
        schreibe(ordner, self.z, self.m, None, teile)
        with open(ordner + "/szenen.js", "a") as d:
            d.write("Object.assign(SPUR," + json.dumps({k: {n: [kurz(b) for b in v] for n, v in q.items()} for k, q in self.sp.items()}, ensure_ascii=False) + ");\n")
        print(os.path.getsize(ordner + "/szenen.js") // 1024, "KB")
    def bogen(self, datei):          # Übersicht aller Posen zum Ansehen
        o, y = "", 200
        for k, q in self.sp.items():
            x = 90; o += f'<text x="4" y="{y - 150}" font-size="20">{k}</text>'
            for n, v in q.items():
                for i, b in enumerate(v): o += f'<g transform="translate({x} {y}) scale(.55)">{b}<text y="50" font-size="26" text-anchor="middle">{n if not i else i}</text></g>'; x += 110
            y += 200
        open(datei, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="{y}" style="background:#FFFEE5">{o}</svg>')
