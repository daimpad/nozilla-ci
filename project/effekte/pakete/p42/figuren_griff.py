"""Figuren, die etwas halten: Die Hand kommt genau dorthin, wo das Werkzeug ist.

    from figuren_griff import *            (bringt figuren_raum mit)
    P(90, l=(30, 50), r=(36, 44))          Griffpunkte (x nach rechts, y nach oben) in Figureinheiten ab Fußpunkt;
                                           die Figur ist rund 100 Einheiten hoch. Namen aus ARME gehen weiter.
    griffsatz("p42-x", 3, ("bauhelm",), steht=[…])

MASS["p42-x"][name][i] = [[lx, ly, lw], [rx, ry, rw]]: Griffpunkt beider Hände in Bildpunkten und Winkel des Unterarms (Grad),
SPUR wie in figuren_raum. Die Lehne des Körpers ist eingerechnet.
"""
import math
from figuren_raum import *
import figuren_raum as _fr
GRIFF = 6.5                                                 # von der Handwurzel bis in die Faust

def _lehne(t, x, y):
    """Die Lehne dreht die ganze Figur um den Fußpunkt."""
    a = math.radians(t["lehne"] * math.sin(math.radians(round(t["theta"] / 45) * 45)))
    return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
def griffe(t, k=1.0):
    """[links im Bild oder abgewandt, rechts], je (x, y, Winkel des Unterarms); von hinten tauschen die Seiten"""
    d = BW.beine_dict(t["beine"], t["theta"]); aus = []
    for seite in (-1, 1):
        pts, _ = BW.A.arm_punkte(1.0, t["theta"], t["arm_l" if seite < 0 else "arm_r"], seite, d["hebung"])
        (ex, ey), (hx, hy) = pts[-2], pts[-1]; n = math.hypot(hx - ex, hy - ey) or 1
        gx, gy = _lehne(t, hx + (hx - ex) / n * GRIFF, hy + (hy - ey) / n * GRIFF); e = _lehne(t, ex, ey); h = _lehne(t, hx, hy)
        aus.append((gx * k, gy * k, math.degrees(math.atan2(h[1] - e[1], h[0] - e[0]))))
    return aus[::-1] if _hinten(t) else aus
def _hinten(t): return math.cos(math.radians(t["theta"])) < -.1
def _ziel(t, feld, i, ziel, tief, pol):
    """Zwei Unbekannte (im Profil vor und hoch, sonst seitlich und hoch): erst ein Raster, dann immer feiner"""
    profil = abs(math.sin(math.radians(t["theta"]))) > .9
    def fehler(a, z):
        t[feld] = [pol, (16, a, z)] if profil else [pol, (a, tief, z)]
        g = griffe(t)[i]; return math.hypot(g[0] - ziel[0], g[1] + ziel[1])
    ua, uz = (.24, 8) if profil else (8, 8)
    best = min((fehler(a * ua, z * uz), a * ua, z * uz) for a in range(-6, 7) for z in range(0, 14))
    while uz > .05:
        neu_ = min((fehler(best[1] + a * ua, best[2] + z * uz), best[1] + a * ua, best[2] + z * uz) for a in (-1, 0, 1) for z in (-1, 0, 1))
        if neu_[0] < best[0] - 1e-9: best = neu_
        else: ua, uz = ua / 2, uz / 2
    fehler(*best[1:]); return best[0]
def _stand(beine, theta, lehne):
    """Beine bei geneigtem Körper: Die Füße bleiben auf dem Boden"""
    a = math.radians(lehne); d = BW.beine_dict(beine, theta); E = 24 * math.sqrt(2) * .7071 * 1.0
    for s_ in ("links", "rechts"):
        neu_ = [d[s_][0]]
        for x, v, z in d[s_][1:]:
            q = v * E; neu_.append((x, (q * math.cos(a) - z * math.sin(a)) / E, q * math.sin(a) + z * math.cos(a) + (0 if len(neu_) < len(d[s_]) - 1 else .6)))
        d[s_] = neu_
    return d
def P(theta=0, l=H, r=H, tief=.12, pol=None, still=False, **k):
    fest = lambda a: a if isinstance(a, str) else H
    s = math.sin(math.radians(theta)); profil = abs(s) > .9; hinten = math.cos(math.radians(theta)) < -.1
    t = pose(theta, fest(r if hinten else l), fest(l if hinten else r), **k)
    if t["lehne"] and profil and isinstance(t["beine"], str) and t["beine"] in ("stehen", "breit"): t["beine"] = _stand(t["beine"], theta, t["lehne"])
    pol = pol or ((18, -.15, 42) if profil else (28, 0, 42))
    for i, z in enumerate((l, r)):
        if isinstance(z, str): continue
        q = _ziel(t, ("arm_r", "arm_l")[i] if hinten else ("arm_l", "arm_r")[i], i, z, tief, pol)
        if q > 1.5 and not still: print(f"  Griff {'lr'[i]} {z} bei {theta}°: {q:.1f} daneben")
    return t
def P2(a, b, n):
    """n Bilder von a nach b, a selbst nicht dabei; die Arme laufen zwischen den Haltungen"""
    return folge(a, b, n)
def weiter(theta, bilder, **k):
    """Bilder aus Griffpunkten: [(l, r, lehne), …] ohne Zwischenrechnung"""
    return [P(theta, l, r, lehne=q, **k) for l, r, q in bilder]
def griffsatz(name, tot, wer=(), dick=2.0, **posen):
    k = bk.KF * tot; SAETZE[name] = {}; HAENDE[name] = {}
    for n, v in posen.items():
        v = [dict(t, aussehen=tuple(wer)) for t in (v if isinstance(v, list) else [v])]
        w = lambda svg: re.sub(r'stroke-width="([\d.]+)"', lambda m: f'stroke-width="{float(m[1]) * dick:.1f}"', svg)
        SAETZE[name][n] = [klein(w(BW.zeichne(t, k))) for t in v]
        HAENDE[name][n] = [[[round(c, 1) for c in g] for g in griffe(t, k)] for t in v]

# Klettern von hinten: Sprossenabstand SPROSSE Einheiten. Ein Schritt sind n Bilder, der Körper steigt dabei gleichmäßig um eine
# Sprosse; Fuß und Hand am Halt bleiben an ihrer Sprosse. links/rechts wechseln, darum zwei Folgen.
SPROSSE = 22
def _beine(zl, zr, S=8.5):
    def b(s, z): return [(s * S, 0, 26), (s * (S + .42 * z), .1, 14 + z * .72), (s * (S + 1), 0, 2 + z)] if z > 1 else [(s * S, 0, 26), (s * (S + 1), 0, 2 + z)]
    return dict(links=b(-1, zl), rechts=b(1, zr), hebung=0)
def klettert(n=8, breit=19, **k):
    aus = []
    for seite in (0, 1):
        for i in range(n):
            u = i / n; auf, ab = SPROSSE * u, SPROSSE * (1 - u); hoch = math.sin(math.pi * u) * 3
            hl, hr = (90 - auf, 68 + auf) if seite == 0 else (68 + auf, 90 - auf)
            fl, fr = (auf + hoch, ab) if seite == 0 else (ab, auf + hoch)
            aus.append(P(180, (-breit, hl), (breit, hr), tief=0, pol=(36, 0, 60), beine=_beine(fl, fr), **k))
    return aus
