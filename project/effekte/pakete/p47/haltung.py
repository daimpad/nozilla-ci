"""Figurenbilder mit stehenden Füßen: Beim Beugen biegt sich nur der Körper über der Hüfte, die Beine bleiben, wo sie sind.

kern/posen.py dreht die ganze Figur um den Fußpunkt, dabei heben sich die Sohlen vom Boden. Hier rechnet biege()
jeden Punkt der Zeichnung einzeln um: unter dem Knie gar nicht, über der Hüfte ganz, dazwischen weich."""
import math, re
from posen import *
import posen

HUEFTE, UNTER, UEBER = 26 * Z, 10 * Z, 36 * Z

def biege(x, y, grad):
    u = min(max((-y - UNTER) / (UEBER - UNTER), 0), 1); a = math.radians(grad) * u * u * (3 - 2 * u)
    dx, dy = x, y + HUEFTE
    return dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a) - HUEFTE
def gebeugt(svg, grad):
    if abs(grad) < .05: return svg
    n = lambda v: f"{v:.2f}"
    def teil(m):
        t = m[0]; tag = m[1]
        if tag == "g":
            r = re.search(r'rotate\((\S+) (\S+) (\S+)\)', t)
            if not r: return t
            x, y = biege(float(r[2]), float(r[3]), grad); return t.replace(r[0], f"rotate({r[1]} {n(x)} {n(y)})")
        if tag == "path":
            d = re.search(r' d="([^"]+)"', t)[1]; q = re.findall(r"([A-Za-z])([^A-Za-z]*)", d); aus = []
            if all(c in "MLQCZT" for c, _ in q):
                for c, r in q:
                    v = [float(z) for z in re.findall(posen.ZAHL, r)]
                    aus.append(c + " ".join(",".join(map(n, biege(v[i], v[i + 1], grad))) for i in range(0, len(v), 2)))
                return t.replace(d, "".join(aus))
        if tag == "circle":
            x, y = (float(re.search(rf' c{c}="([^"]+)"', t)[1]) for c in "xy"); x, y = biege(x, y, grad)
            return re.sub(r' cy="[^"]+"', f' cy="{n(y)}"', re.sub(r' cx="[^"]+"', f' cx="{n(x)}"', t))
        if "transform=" in t: raise ValueError(t)
        return t[:-2] + f' transform="rotate({grad:.2f} 0 {-HUEFTE:.1f})"/>'
    return re.sub(r"<(\w+)[^>]*>", teil, svg)

class Bib(posen.Bib):
    def neu(self, name, bilder, wer=()):
        assert name not in self.b, name
        self.b[name], self.m[name] = [], []
        for t in bilder:
            grad = t["lehne"] * math.sin(math.radians(t["theta"])); t = dict(t, aussehen=tuple(wer), lehne=0.0)
            self.b[name].append(klein(gebeugt(BW.zeichne(t, Z), grad)))
            self.m[name].append([round(v) for p in BW._haende(t, Z) for v in biege(*p, grad)])
