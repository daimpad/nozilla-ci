"""Der Hund des CI (scripts/build-tiere.py) im Lauf: dieselbe Form, die Beine schwingen um Hüfte und Schulter."""
import math, sys, os
HIER = os.path.dirname(os.path.abspath(__file__)); CI = os.path.abspath(HIER + "/../../../..")
sys.path[:0] = [CI + "/scripts", CI + "/scripts/wesen"]
import relief
from modelle_probe import HUND_LEIB, Ansicht, Kugelzug, hoehen, hund_breite
import importlib.util
_s = importlib.util.spec_from_file_location("build_tiere", CI + "/scripts/build-tiere.py"); BT = importlib.util.module_from_spec(_s); _s.loader.exec_module(BT)

def _leib(mach, beine):
    zs = [-27.95 + 75.9 * i / 50 for i in range(51)]; h = hoehen(HUND_LEIB, zs)
    s = [(z, hund_breite(z, (h[z][1] - h[z][0]) / 2), (h[z][0] + h[z][1]) / 2, h[z][0], h[z][1]) for z in zs if h[z] and h[z][1] - h[z][0] > .02]
    return relief.VerbundZ(s, mach).binde(beine).zeichne(Ansicht(90))
def _bein(x, z, winkel, heben, hinten):
    """Kette aus Kugeln; winkel schwingt das ganze Bein, heben (0 … 1) zieht die Pfote an"""
    if hinten: k = [(-29.5, .5, 6.6), (-19.5, 2.6, 4.0), (-11.0, -2.6, 2.5), (-3.8, -.6, 2.4), (-2.7, 2.4, 2.7)]
    else: k = [(-29.0, -.4, 5.4), (-19.0, -.6, 3.3), (-10.5, .3, 2.5), (-3.9, 0, 2.4), (-2.7, 2.4, 2.7)]
    a, p = math.radians(winkel), []
    for i, (y, dz, r) in enumerate(k):
        u = [0, .45, .85, 1, 1][i]; b = a * u; dy, d = y + 27, dz
        falte = heben * [0, 0, 3.5, 9, 8][i]; zur = heben * [0, 2, 2, -3, -3][i] * (1 if hinten else 1.2)
        yy, zz = d * -math.sin(b) + dy * math.cos(b), d * math.cos(b) + dy * math.sin(b)
        p.append(((x * (.8 if i == 0 else 1), min(yy - 27 - falte, -2.6 if i > 2 else 0), z + zz + zur), r))
    return Kugelzug(p, gelenk=(2, -26) if hinten else (1, 34))
def hund(phase=None, schwanz=0, maul=False, tief=0):
    """phase: 0 … 1 im Trab oder None im Stand; maul: aufgesperrt um einen Stamm"""
    if phase is None: w = [(0, 0)] * 4
    else:
        w = []
        for v in (0, .5, .5, 0):                          # über Kreuz: hinten fern, hinten nah, vorn fern, vorn nah
            q = (phase + v) % 1; w.append((-26 + 52 * q * 2, 0) if q < .5 else (26 - 52 * (q - .5) * 2, math.sin((q - .5) * 2 * math.pi)))
        w = [(a, h) for a, h in w]
    beine = [_bein(x, z, w[i][0], w[i][1], i < 2) for i, (x, z) in enumerate(((4.6, -20.5), (-4.6, -15.5), (4.6, 10.5), (-4.6, 16.5)))]
    s = f'<g transform="rotate({schwanz:.1f} -25 -39)">' + BT.teil("M-26,-38 C-32,-41 -35,-48 -33,-54 C-32,-57 -29,-56 -29,-53 C-30,-48 -28,-43 -24,-40 Z") + "</g>"
    s += _leib(lambda d: BT.flaeche(d, False), beine)
    s += BT.teil("M27,-56 C23,-55 21,-50 22,-44 C23,-41 26,-41 27,-44 C28,-48 29,-52 31,-56 Z") + BT.punkt(46, -47, 2.2) + BT.auge(34.5, -52, 1.8)
    return s + BT.linie("M33,-42.5 C37,-41.5 41,-42 44,-43.5" if maul else "M38,-43 C40,-42.5 42,-43 43,-44", 1.5)
