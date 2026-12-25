"""Gerüst aus einer fertigen Zeichnung: zerlegt das SVG einer Fassung in seine Formen und baut
daraus Teile für geruest.py (entschieden am 18.12.2026).

Jede Form der Zeichnung behält ihren Pfad, ihre Farben und ihre Marken (data-weiss, data-auge …), damit die
Stilregeln aus fassungen.py weiter greifen. Ein Modell sagt je Form, was sie im Raum ist:

    volumen   Körper aus dem Umriss der Vorderansicht (Querschnitte als Ellipsen, Tiefe aus der Breite)
    auf       Aufdruck auf einem Körper (Gesicht, Mund, Muster)
    platte    flache Form im Raum (Arm, Ohr, Flügel, Bein); die Vorderansicht bleibt genau wie gezeichnet
    vor       Form, die aus dem Gesicht ragt (Schnabel, Nase): im Profil nach vorn gedreht
    bild      bleibt, wie sie ist, und wandert mit ihrem Ort (Ding, das zum Betrachter zeigt)
    zeichen   Zeichen neben dem Wesen (Ausruf, Blitz, Regen): hält Abstand zum Rand des Wesens
Augen (Gruppen data-auge mit Glubschauge) werden Kugelaugen auf dem Körper, auf dem sie liegen.

Zeichnungen in Seitenansicht (Tiere) liest das Modell mit seite=True: x der Zeichnung ist dann die Tiefe z
(nach vorn), die Zeichnung zeigt die linke Seite des Tiers bei 90°.
"""
import copy
import math
import re

import geruest as G
from geruest import f, wandle, ellipse_d, zerlege, umlauf, glatt, form, marken

INK, FL, SIG = "#000000", "#FFFFFF", "#00FF9C"
TAG = re.compile(r"<(/?)([a-zA-Z]+)([^>]*?)(/?)>")
GEOM = ("d", "cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "transform", "points")


def attr(a, n):
    m = re.search(rf'(?:^|\s){n}="([^"]*)"', a)
    return m.group(1) if m else None


def ohne(a, namen):
    for n in namen:
        a = re.sub(rf'\s{n}="[^"]*"', "", a)
    return a


def rolle(name, a):
    fill, stroke = (attr(a, "fill") or "").upper(), (attr(a, "stroke") or "").upper()
    w = float(attr(a, "stroke-width") or 0)
    if fill in (FL, SIG) and stroke == INK:
        return "flaeche"
    if fill == "NONE" and stroke == INK:
        return "linie" if w <= 2.3 or name == "rect" else "kontur"
    if fill == "NONE" and stroke == FL:
        return "roehre"
    if fill == INK:
        return "tinte"
    if fill == FL:
        return "glanz"
    return "sonst"


# ── Pfade: alles auf M, L, C, Z ──────────────────────────────────────────────

_ZAHL = re.compile(r"[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")


def _bogen(x1, y1, rx, ry, phi, fa, fs, x2, y2):
    """SVG-Bogen → Liste kubischer Segmente [(c1, c2, p)]."""
    if rx == 0 or ry == 0:
        return [((x1, y1), (x2, y2), (x2, y2))]
    rx, ry = abs(rx), abs(ry)
    p = math.radians(phi)
    cp, sp = math.cos(p), math.sin(p)
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    x1p, y1p = cp * dx + sp * dy, -sp * dx + cp * dy
    lam = x1p ** 2 / rx ** 2 + y1p ** 2 / ry ** 2
    if lam > 1:
        rx, ry = rx * math.sqrt(lam), ry * math.sqrt(lam)
    num = rx ** 2 * ry ** 2 - rx ** 2 * y1p ** 2 - ry ** 2 * x1p ** 2
    den = rx ** 2 * y1p ** 2 + ry ** 2 * x1p ** 2
    co = math.sqrt(max(num / den, 0)) if den else 0
    if fa == fs:
        co = -co
    cxp, cyp = co * rx * y1p / ry, -co * ry * x1p / rx
    cx, cy = cp * cxp - sp * cyp + (x1 + x2) / 2, sp * cxp + cp * cyp + (y1 + y2) / 2

    def ang(ux, uy, vx, vy):
        a = math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
        return a
    t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
    dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
    if not fs and dt > 0:
        dt -= 2 * math.pi
    elif fs and dt < 0:
        dt += 2 * math.pi
    n = max(1, int(math.ceil(abs(dt) / (math.pi / 2) - 1e-9)))
    d = dt / n
    k = 4 / 3 * math.tan(d / 4)
    out = []

    def pt(t):
        x, y = rx * math.cos(t), ry * math.sin(t)
        return (cp * x - sp * y + cx, sp * x + cp * y + cy)

    def ab(t):
        x, y = -rx * math.sin(t), ry * math.cos(t)
        return (cp * x - sp * y, sp * x + cp * y)
    for i in range(n):
        a0, a1 = t1 + d * i, t1 + d * (i + 1)
        p0, p1 = pt(a0), pt(a1)
        d0, d1 = ab(a0), ab(a1)
        out.append(((p0[0] + k * d0[0], p0[1] + k * d0[1]), (p1[0] - k * d1[0], p1[1] - k * d1[1]), p1))
    return out


def norm_d(d):
    """Pfad mit beliebigen Befehlen → absoluter Pfad aus M, L, C, Z."""
    toks = re.findall(r"[MmLlHhVvCcSsQqTtAaZz]|" + _ZAHL.pattern, d)
    out, i = [], 0
    x = y = sx = sy = 0.0
    last_c = last_q = None
    cmd = None
    while i < len(toks):
        t = toks[i]
        if re.match(r"[A-Za-z]", t):
            cmd = t
            i += 1
            if cmd in "Zz":
                out.append("Z")
                x, y = sx, sy
                last_c = last_q = None
                continue
        rel = cmd.islower()
        C = cmd.upper()

        def num(k):
            return float(toks[i + k])
        if C == "M":
            nx, ny = num(0) + (x if rel else 0), num(1) + (y if rel else 0)
            out.append(f"M{f(nx)},{f(ny)}")
            x, y, sx, sy = nx, ny, nx, ny
            i += 2
            cmd = "l" if rel else "L"
            last_c = last_q = None
        elif C == "L":
            x, y = num(0) + (x if rel else 0), num(1) + (y if rel else 0)
            out.append(f"L{f(x)},{f(y)}")
            i += 2
            last_c = last_q = None
        elif C == "H":
            x = num(0) + (x if rel else 0)
            out.append(f"L{f(x)},{f(y)}")
            i += 1
            last_c = last_q = None
        elif C == "V":
            y = num(0) + (y if rel else 0)
            out.append(f"L{f(x)},{f(y)}")
            i += 1
            last_c = last_q = None
        elif C == "C":
            o = (x, y) if rel else (0, 0)
            c1 = (num(0) + o[0], num(1) + o[1])
            c2 = (num(2) + o[0], num(3) + o[1])
            p = (num(4) + o[0], num(5) + o[1])
            out.append(f"C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p[0])},{f(p[1])}")
            x, y = p
            last_c, last_q = c2, None
            i += 6
        elif C == "S":
            o = (x, y) if rel else (0, 0)
            c1 = (2 * x - last_c[0], 2 * y - last_c[1]) if last_c else (x, y)
            c2 = (num(0) + o[0], num(1) + o[1])
            p = (num(2) + o[0], num(3) + o[1])
            out.append(f"C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p[0])},{f(p[1])}")
            x, y = p
            last_c, last_q = c2, None
            i += 4
        elif C in "QT":
            o = (x, y) if rel else (0, 0)
            if C == "Q":
                q = (num(0) + o[0], num(1) + o[1])
                p = (num(2) + o[0], num(3) + o[1])
                i += 4
            else:
                q = (2 * x - last_q[0], 2 * y - last_q[1]) if last_q else (x, y)
                p = (num(0) + o[0], num(1) + o[1])
                i += 2
            c1 = (x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y))
            c2 = (p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1]))
            out.append(f"C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p[0])},{f(p[1])}")
            x, y = p
            last_q, last_c = q, None
        elif C == "A":
            rx, ry, phi, fa, fs = num(0), num(1), num(2), int(num(3)), int(num(4))
            nx, ny = num(5) + (x if rel else 0), num(6) + (y if rel else 0)
            for c1, c2, p in _bogen(x, y, rx, ry, phi, fa, fs, nx, ny):
                out.append(f"C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p[0])},{f(p[1])}")
            x, y = nx, ny
            i += 7
            last_c = last_q = None
        else:
            raise ValueError(f"Pfadbefehl {cmd}")
    return " ".join(out)


# ── Transformationen ─────────────────────────────────────────────────────────

def _mal(A, B):
    a, b, c, d, e, g = A
    a2, b2, c2, d2, e2, g2 = B
    return (a * a2 + c * b2, b * a2 + d * b2, a * c2 + c * d2, b * c2 + d * d2, a * e2 + c * g2 + e, b * e2 + d * g2 + g)


EINS = (1, 0, 0, 1, 0, 0)


def matrix(t):
    M = EINS
    for name, args in re.findall(r"(\w+)\s*\(([^)]*)\)", t or ""):
        v = [float(z) for z in _ZAHL.findall(args)]
        if name == "translate":
            N = (1, 0, 0, 1, v[0], v[1] if len(v) > 1 else 0)
        elif name == "scale":
            N = (v[0], 0, 0, v[1] if len(v) > 1 else v[0], 0, 0)
        elif name == "rotate":
            a = math.radians(v[0])
            R = (math.cos(a), math.sin(a), -math.sin(a), math.cos(a), 0, 0)
            if len(v) == 3:
                N = _mal(_mal((1, 0, 0, 1, v[1], v[2]), R), (1, 0, 0, 1, -v[1], -v[2]))
            else:
                N = R
        elif name == "matrix":
            N = tuple(v)
        else:
            raise ValueError(t)
        M = _mal(M, N)
    return M


def anwenden(M, x, y):
    return (M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5])


# ── Formen der Zeichnung ─────────────────────────────────────────────────────

class Form:
    """Eine Form der Zeichnung mit absolutem Pfad (Transformationen aufgelöst)."""
    gelenke, blick = (), None

    def __init__(self, i, name, a, d, marken_, auge, teil):
        self.i, self.name, self.d, self.marken, self.auge, self.teil = i, name, d, marken_, auge, teil
        self.a = ohne(a, GEOM)
        self.rolle = rolle(name, a)
        P = [p for pts, _ in zerlege(d) for p in pts]
        xs, ys = [p[0] for p in P] or [0], [p[1] for p in P] or [0]
        self.box = (min(xs), min(ys), max(xs), max(ys))
        self.mitte = ((self.box[0] + self.box[2]) / 2, (self.box[1] + self.box[3]) / 2)
        self.zu = "Z" in d

    def svg(self, d=None, mit_auge=True):
        s = f'<path d="{d or self.d}"{self.a}/>'
        for m in reversed(self.marken):
            s = f'<g data-{m}="1">{s}</g>'
        return s

    def __repr__(self):
        b = self.box
        return (f"{self.i:3d} {self.name[:4]:4s} {self.rolle:8s} auge={self.auge if self.auge is not None else '-':>2} "
                f"box=({b[0]:.0f},{b[1]:.0f},{b[2]:.0f},{b[3]:.0f}) {','.join(self.marken)} {self.teil or ''}")


def _als_pfad(name, a):
    g = lambda n, v=0.0: float(attr(a, n) or v)
    if name == "path":
        return norm_d(attr(a, "d"))
    if name == "circle":
        return norm_d(ellipse_d(g("cx"), g("cy"), g("r"), g("r")))
    if name == "ellipse":
        return norm_d(ellipse_d(g("cx"), g("cy"), g("rx"), g("ry")))
    if name == "rect":
        x, y, w, h = g("x"), g("y"), g("width"), g("height")
        return f"M{f(x)},{f(y)} L{f(x + w)},{f(y)} L{f(x + w)},{f(y + h)} L{f(x)},{f(y + h)} Z"
    if name == "polygon":
        z = [float(v) for v in _ZAHL.findall(attr(a, "points"))]
        return "M" + " L".join(f"{f(z[k])},{f(z[k + 1])}" for k in range(0, len(z), 2)) + " Z"
    raise ValueError(name)


def formen(svg):
    """SVG der Zeichnung → [Form] in Malreihenfolge."""
    out = []
    stapel = [(EINS, (), None, None, (), None)]       # (Matrix, Marken, Auge, Teil, Gelenke, Blick)
    augen = 0
    for m in TAG.finditer(svg):
        zu, name, a, leer = m.groups()
        if name == "g":
            if zu:
                stapel.pop()
                continue
            M, mk, au, te, gl, bl = stapel[-1]
            M = _mal(M, matrix(attr(a, "transform")))
            neu = tuple(re.findall(r'data-([a-z-]+)="1"', a))
            neu = tuple(x for x in neu if x not in ("auge",))
            if 'data-auge="1"' in a:
                au = augen
                augen += 1
            te = attr(a, "data-teil") or te
            rg = attr(a, "data-regt")
            if rg:
                # Gelenk aus regt(): Drehpunkt und Verschiebung in die Koordinaten der Zeichnung
                tn, art, werte = rg.split(";")
                v = [float(x) for x in werte.split(",")]
                if art == "d":
                    cx, cy = anwenden(M, v[0], v[1])
                    det = M[0] * M[3] - M[1] * M[2]
                    gl = gl + ((tn, "d", cx, cy, v[2] * (1 if det >= 0 else -1)),)
                else:
                    gl = gl + ((tn, "s", M[0] * v[0] + M[2] * v[1], M[1] * v[0] + M[3] * v[1]),)
            bk = attr(a, "data-blick")
            if bk:
                tn, werte = bk.split(";")
                v = [float(x) for x in werte.split(",")]
                bl = (tn, v[0], v[1])
            stapel.append((M, mk + neu, au, te, gl, bl))
            if leer:
                stapel.pop()
            continue
        if zu or name not in ("path", "circle", "rect", "ellipse", "polygon"):
            continue
        M, mk, au, te, gl, bl = stapel[-1]
        M = _mal(M, matrix(attr(a, "transform")))
        d = _als_pfad(name, a)
        if M != EINS:
            d = wandle(d, lambda x, y: anwenden(M, x, y))
            s = math.sqrt(abs(M[0] * M[3] - M[1] * M[2]))
            w = attr(a, "stroke-width")
            if w and abs(s - 1) > 1e-3:
                a = re.sub(r'stroke-width="[^"]*"', f'stroke-width="{f(float(w) * s)}"', a)
        F = Form(len(out), name, a, d, mk, au, te)
        F.gelenke, F.blick = gl, bl
        out.append(F)
    return out


# ── Körper aus einem Umriss ─────────────────────────────────────────────────

def breiten(d, ys):
    """Halbe Breite und Mitte eines Umrisses auf den Höhen ys (äußerste Schnitte)."""
    P = [p for pts, _ in zerlege(d) for p in pts]
    seg = list(zip(P, P[1:] + P[:1]))
    out = {}
    for y in ys:
        xs = []
        for a, b in seg:
            if (a[1] - y) * (b[1] - y) <= 0 and a[1] != b[1]:
                t = (y - a[1]) / (b[1] - a[1])
                xs.append(a[0] + (b[0] - a[0]) * t)
        out[y] = ((max(xs) - min(xs)) / 2, (max(xs) + min(xs)) / 2) if xs else (0.0, 0.0)
    return out


class Rumpf(G.Koerper):
    """Körper aus Querschnitten [(y, halbe Breite, Mitte x, z vorn, z hinten)]. Der Umriss wird je Ansicht
    zeilenweise gebildet (Ellipsen, gedreht): von vorn ist er genau der gezeichnete Umriss, Einbuchtungen
    in der Höhe bleiben. stil(punkte) → d formt den Umriss nach (Buckel, Zacken)."""

    def __init__(self, schnitte, mach, plus=0.0, marke=None, n=None, stil=None):
        super().__init__(mach, plus, marke, n)
        self.S = sorted(schnitte)
        self.stil = stil

    def schnitt(self, y):
        S = self.S
        if y <= S[0][0]:
            return S[0][1:]
        if y >= S[-1][0]:
            return S[-1][1:]
        for a, b in zip(S, S[1:]):
            if a[0] <= y <= b[0]:
                t = (y - a[0]) / ((b[0] - a[0]) or 1)
                return tuple(a[k] + (b[k] - a[k]) * t for k in (1, 2, 3, 4))

    def anker(self):
        y = (self.S[0][0] + self.S[-1][0]) / 2
        w, xc, vo, hi = self.schnitt(y)
        return (xc, y, (vo + hi) / 2)

    def mitte_x(self, v):
        return self.schnitt(v)[1]

    def punkte(self):
        out = []
        for y, w, xc, vo, hi in self.S:
            zm, d = (vo + hi) / 2, (vo - hi) / 2
            for j in range(24):
                ph = 2 * math.pi * j / 24
                out.append((xc + w * math.cos(ph), y, zm + d * math.sin(ph)))
        return out

    def umriss(self, a):
        L, R = [], []
        gestellt = isinstance(a, G.Gestellt)
        for y, w, xc, vo, hi in self.S:
            zm, dd = (vo + hi) / 2, (vo - hi) / 2
            if gestellt:
                # Rand des Schnitts als Raumpunkte: in Haltung drehen sie mit dem Gelenk
                ph = math.atan2(dd * a.s, w * a.c)
                ex, ez = w * math.cos(ph), dd * math.sin(ph)
                L.append(a.xy((xc - ex, y, zm - ez)))
                R.append(a.xy((xc + ex, y, zm + ez)))
                continue
            Xc = a.p((xc, y, zm))[0]
            r = math.sqrt((w * a.c) ** 2 + (dd * a.s) ** 2)
            L.append((Xc - r, y))
            R.append((Xc + r, y))
        P = L + R[::-1]
        P = [p for k, p in enumerate(P) if k == 0 or math.hypot(p[0] - P[k - 1][0], p[1] - P[k - 1][1]) > 0.02]
        Lg = sum(math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) for k in range(len(P)))
        n = self.n or max(24, int(Lg / 2.5))
        return umlauf(P, n)

    def zeichne(self, a):
        U = self.umriss(a)
        a.merke(U)
        s = self.mach(self.stil(U, a) if self.stil else glatt(U))
        for x in self.auf:
            s += x.zeichne(a)
        return marken(s, self.marke)

    def z_vorn(self, u, v):
        if not self.S[0][0] <= v <= self.S[-1][0]:
            return None
        w, xc, vo, hi = self.schnitt(v)
        if w <= 0:
            return None
        s = 1 - ((u - xc) / w) ** 2
        if s < 0:
            return None
        return (vo + hi) / 2 + (vo - hi) / 2 * math.sqrt(s)


def _rand_suche(self, a, u, v):
    """Wie geruest._rand_suche, mit der Mitte des Körpers auf der Höhe v."""
    k = self.k
    m = k.mitte_x(v) if hasattr(k, "mitte_x") else k.anker()[0]
    sicht = lambda uu: a.zu_mir(k.normale(uu, v)) if k.z_vorn(uu, v) is not None else -1
    if sicht(m) < self.min_sicht:
        return None
    lo, hi = m, u
    for _ in range(22):
        mi = (lo + hi) / 2
        if sicht(mi) >= self.min_sicht:
            lo = mi
        else:
            hi = mi
    z = k.z_vorn(lo, v)
    X, Y, _ = a.p((lo, v, z))
    return (X, Y)


G.Aufdruck._rand = _rand_suche


class RumpfZ(Rumpf):
    """Liegender Körper aus Querschnitten entlang z [(z, halbe Breite x, Mitte y, y oben, y unten)] (Tiere in
    Seitenansicht). Umriss je Ansicht aus den gedrehten Ellipsen der Schnitte (Hülle je Nachbarpaar)."""

    def __init__(self, schnitte, mach, plus=0.0, marke=None, n=None, stil=None, x0=0.0):
        super().__init__(schnitte, mach, plus, marke, n, stil)
        self.x0 = x0

    def anker(self):
        z = (self.S[0][0] + self.S[-1][0]) / 2
        w, ym, yo, yu = self.schnitt(z)
        return (self.x0, (yo + yu) / 2, z)

    def punkte(self):
        out = []
        for z, w, ym, yo, yu in self.S:
            yc, h = (yo + yu) / 2, (yu - yo) / 2
            for j in range(24):
                ph = 2 * math.pi * j / 24
                out.append((self.x0 + w * math.cos(ph), yc + h * math.sin(ph), z))
        return out

    def umriss(self, a):
        """Spaltenweise: je zwei Nachbarschnitte als Hülle ihrer gedrehten Ellipsen, je Spalte X die äußerste
        Ober- und Unterkante. Von der Seite ist das genau der gezeichnete Umriss (Einbuchtungen oben und
        unten bleiben)."""
        ell = []
        for z, w, ym, yo, yu in self.S:
            yc, h = (yo + yu) / 2, (yu - yo) / 2
            ell.append([a.xy((self.x0 + w * math.cos(2 * math.pi * j / 20), yc + h * math.sin(2 * math.pi * j / 20), z))
                        for j in range(20)])
        hull = [G.huelle(e1 + e2) for e1, e2 in zip(ell, ell[1:])]
        X0 = min(p[0] for e in ell for p in e)
        X1 = max(p[0] for e in ell for p in e)
        n = max(30, int((X1 - X0) / 0.8))
        oben, unten = [], []
        for i in range(n + 1):
            X = X0 + 0.01 + (X1 - X0 - 0.02) * i / n
            lo, hi = None, None
            for H in hull:
                ys = []
                for p, q in zip(H, H[1:] + H[:1]):
                    if (p[0] - X) * (q[0] - X) <= 0 and p[0] != q[0]:
                        t = (X - p[0]) / (q[0] - p[0])
                        ys.append(p[1] + (q[1] - p[1]) * t)
                if ys:
                    lo = min(ys) if lo is None else min(lo, min(ys))
                    hi = max(ys) if hi is None else max(hi, max(ys))
            if lo is not None:
                oben.append((X, lo))
                unten.append((X, hi))
        P = oben + unten[::-1]
        Lg = sum(math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) for k in range(len(P)))
        return umlauf(P, self.n or max(40, int(Lg / 2.0)))

    def z_seite(self, z, y, seite=-1):
        """x auf der Oberfläche an (z, y) auf der Seite seite (−1: links, bei 90° zum Betrachter)."""
        w, ym, yo, yu = self.schnitt(z)
        yc, h = (yo + yu) / 2, (yu - yo) / 2
        if h <= 0:
            return None
        s = 1 - ((y - yc) / h) ** 2
        if s < 0:
            return None
        return self.x0 + seite * w * math.sqrt(s)

    def z_vorn(self, u, v):
        return None


class VerbundZ(RumpfZ):
    """Liegender Körper der Seitenzeichnung, der mit seinen Gliedern (geruest.Kugelzug) eine Form bildet: wie
    geruest.Verbund, der Leib aber aus dem Umriss der Zeichnung (Hund: Leib mit Kopf, Beine mit Keule und
    Pfote)."""
    zeichne = G.Verbund.zeichne
    _pfad = G.Verbund._pfad
    _guss = G.Verbund._guss
    guss, GUSS_AB = None, G.Verbund.GUSS_AB

    def binde(self, glieder, hinten=(), kehle=4.0, mehr=0.0, unterlage=None, schlitz=0.0, mach_fern=None):
        self.glieder, self.hinten, self.kehle, self.mehr = list(glieder), list(hinten), kehle, mehr
        self.unterlage, self.schlitz, self.mach_fern = unterlage, schlitz, mach_fern or self.mach
        return self


# ── Gruppen: mehrere Wesen in einer Zeichnung drehen sich je an ihrem Platz ──

class _Versetzt:
    """Ansicht, die um die senkrechte Achse durch (xc, ·, zc) dreht statt durch den Ursprung."""

    def __init__(self, a, xc, zc=0.0):
        self.a, self.xc, self.zc = a, xc, zc
        self.grad, self.c, self.s = a.grad, a.c, a.s

    def p(self, q):
        x, y, z = q[:3]
        X, Y, D = self.a.p((x - self.xc, y, z - self.zc))
        return (X + self.xc, Y, D)

    def xy(self, q):
        X, Y, _ = self.p(q)
        return (X, Y)

    def zu_mir(self, n):
        return self.a.zu_mir(n)

    def merke(self, pts, r=0.0):
        self.a.merke(pts, r)


class Versetzt(G.Teil):
    def __init__(self, teil, xc, zc=0.0):
        self.t, self.xc, self.zc = teil, xc, zc

    def anker(self):
        return self.t.anker()

    def tiefe(self, a):
        if self.hinter is not None:
            return self.hinter.tiefe(G.gestellt(self.hinter, G.basis(a))) - 0.01
        return self.t.tiefe(G.gestellt(self.t, _Versetzt(a, self.xc, self.zc)))

    def zeichne(self, a):
        b = G.gestellt(self.t, _Versetzt(a, self.xc, self.zc))
        z = self.t.zeichne(b)
        if z and isinstance(b, G.Gestellt) and getattr(self.t, "dreht_bild", False):
            z = G.bild_mit(z, b, self.t.anker())
        return z


class _Gruppe:
    def __init__(self, R, xc, zc):
        self.R, self.xc, self.zc = R, xc, zc

    def __enter__(self):
        self.n = len(self.R.T)
        return self

    def __exit__(self, *e):
        T = self.R.T
        neu = [Versetzt(t, self.xc, self.zc) for t in T[self.n:]]
        # hinter-Verweise auf neue Teile umbiegen
        alt = {id(t): v for t, v in zip(T[self.n:], neu)}
        for v in neu:
            h = getattr(v.t, "hinter", None)
            if h is not None and id(h) in alt:
                v.hinter = alt[id(h)]
                v.t.hinter = None
        T[self.n:] = neu


# ── Baukasten ────────────────────────────────────────────────────────────────

class _Teile(list):
    """Liste der Teile: jedes neue Teil bekommt die Gelenke der Formen, aus denen es gerade entsteht."""

    def __init__(self, R):
        super().__init__()
        self.R = R

    def append(self, t):
        if self.R._letzte and not getattr(t, "gelenke", ()):
            t.gelenke = self.R.gelenke_aus(self.R._letzte)
        if self.R._letzte and all("weg" in F.marken for F in self.R._letzte):
            t.weg = True          # Anmerkung 16:18: aus Formen mit der Marke weg, wird nicht gezeichnet
        if self.R._letzte and not hasattr(t, "formen"):
            # Formen, aus denen das Teil entsteht (Nummern und Umriss in der Zeichnung, für Handlungen)
            t.formen = tuple(F.i for F in self.R._letzte if isinstance(getattr(F, "i", None), int))
            t.zbox = (min(F.box[0] for F in self.R._letzte), min(F.box[1] for F in self.R._letzte),
                      max(F.box[2] for F in self.R._letzte), max(F.box[3] for F in self.R._letzte))
        super().append(t)


class Relief:
    """Baut aus den Formen einer Zeichnung die Teile eines Wesens. ns: Bausteine (kreis, pupille, glanz, lid)."""

    def __init__(self, svg, ns, seite=False):
        self.F = formen(svg)
        self.ns, self.seite = ns, seite
        self._letzte = []
        self.T = _Teile(self)
        self.vergeben = set()
        self.koerper = []          # (Rumpf, Formnummer)
        self.zeichen_ = []

    def gruppe(self, xc, zc=0.0):
        """with R.gruppe(xc): Teile drehen sich um die senkrechte Achse bei x = xc (eigener Platz)."""
        return _Gruppe(self, xc, zc)

    # Hilfen
    def __getitem__(self, i):
        return self.F[i]

    def tabelle(self):
        return "\n".join(repr(x) for x in self.F)

    def gelenke_aus(self, Fs):
        """Gelenke (im Raum) der Formen Fs: die Kette, die die meisten tragen (regt() der Zeichnung).
        Vorderzeichnung: Drehung in der Bildebene um die Achse z. Seitenzeichnung (x der Zeichnung = z):
        Drehung um die Achse x, so dass die Bewegung im Profil (90°) genau die der Zeichnung ist."""
        zahl = {}
        for F in Fs:
            gl = getattr(F, "gelenke", ())
            zahl[gl] = zahl.get(gl, 0) + 1
        gl = max(zahl, key=lambda k: (zahl[k], bool(k))) if zahl else ()
        out = []
        for g in gl:
            if g[1] == "d":
                name, _, cx, cy, grad = g
                if self.seite:
                    out.append((name, "d", (0.0, cy, cx), (-1.0, 0.0, 0.0), grad))
                else:
                    out.append((name, "d", (cx, cy, 0.0), (0.0, 0.0, 1.0), grad))
            else:
                name, _, dx, dy = g
                out.append((name, "s", (0.0, dy, dx) if self.seite else (dx, dy, 0.0)))
        return tuple(out)

    def _nimm(self, idx):
        idx = [idx] if isinstance(idx, (int, Form)) else list(idx)
        self._letzte = []
        out = []
        for i in idx:
            if isinstance(i, Form):          # Teilpfad aus teilpfade(): schon vergeben
                out.append(i)
                continue
            if i in self.vergeben:
                raise ValueError(f"Form {i} doppelt vergeben")
            self.vergeben.add(i)
            out.append(self.F[i])
        self._letzte = out
        return out

    def form_wie(self, i, d):
        """Neue Form mit dem Umriss d und der Art der Form i (i bleibt frei): Hals, der in der Zeichnung fehlt."""
        T = copy.copy(self.F[i])
        T.d = norm_d(d)
        P = [p for pts, _ in zerlege(T.d) for p in pts]
        xs, ys = [p[0] for p in P], [p[1] for p in P]
        T.box = (min(xs), min(ys), max(xs), max(ys))
        T.mitte = ((T.box[0] + T.box[2]) / 2, (T.box[1] + T.box[3]) / 2)
        T.zu = True
        return T

    def teilpfade(self, i):
        """Die Teilpfade (je M …) einer Form als eigene Formen: zwei Augen oder Brauen in einem Pfad, damit
        jedes an seiner Seite sitzt (im Profil nur das nahe)."""
        (F,) = self._nimm(i)
        out = []
        for t in re.findall(r"M[^M]*", F.d):
            T = copy.copy(F)
            T.d = t.strip()
            P = [p for pts, _ in zerlege(T.d) for p in pts]
            xs, ys = [p[0] for p in P], [p[1] for p in P]
            T.box = (min(xs), min(ys), max(xs), max(ys))
            T.mitte = ((T.box[0] + T.box[2]) / 2, (T.box[1] + T.box[3]) / 2)
            T.zu = "Z" in T.d
            out.append(T)
        return out

    def mach(self, form_):
        return lambda d: form_.svg(d)

    # Körper
    def volumen(self, i, vorn=0.85, hinten=0.85, z=0.0, tiefe=None, plus=0.0, stil=None, fein=1.5, n=None,
                hinter=None, umriss=None, mit=None):
        """Körper aus dem Umriss der Form i. Tiefe vorn/hinten als Anteil der halben Breite; tiefe(y, w, x)
        → (z vorn, z hinten) ersetzt das. z: Mitte in der Tiefe (Zahl oder Funktion von y). umriss: glatter
        Grundumriss (d), wenn die Form selbst Buckel oder Zacken hat (stil formt sie dann je Ansicht).
        mit: weitere Formen, deren Umriss mit diesem zu einem Körper verschmilzt (Kopf und Rumpf aus einem Guss);
        je Höhe gilt der äußerste Schnitt aller."""
        (F,) = self._nimm(i)
        d = norm_d(umriss) if umriss else F.d
        ds = [d] + [M.d for M in self._nimm(mit)] if mit else [d]
        P = [p for dd in ds for pts, _ in zerlege(dd) for p in pts]
        y0, y1 = min(p[1] for p in P), max(p[1] for p in P)
        k = max(8, int((y1 - y0) / fein))
        ys = [y0 + 0.02 + (y1 - y0 - 0.04) * j / k for j in range(k + 1)]
        B = breiten(d, ys)
        for dd in ds[1:]:
            B2 = breiten(dd, ys)
            for y in ys:
                (w1, c1), (w2, c2) = B[y], B2[y]
                if w2 <= 0.01:
                    continue
                if w1 <= 0.01:
                    B[y] = (w2, c2)
                    continue
                lo, hi = min(c1 - w1, c2 - w2), max(c1 + w1, c2 + w2)
                B[y] = ((hi - lo) / 2, (hi + lo) / 2)
        S = []
        for y in ys:
            w, xc = B[y]
            if w <= 0.01:
                continue
            zz = z(y) if callable(z) else z
            if tiefe:
                vo, hi = tiefe(y, w, xc)
            else:
                vo, hi = zz + vorn * w, zz - hinten * w
            S.append((y, w, xc, vo, hi))
        r = Rumpf(S, self.mach(F), plus=plus, stil=stil, n=n)
        r.form = F
        if hinter is not None:
            r.hinter = hinter
        self.T.append(r)
        self.koerper.append(r)
        return r

    def volumen_seite(self, i, breite=0.8, x0=0.0, plus=0.0, stil=None, fein=1.5, breiten_=None, hinter=None):
        """Seitenansicht: Körper aus dem Umriss der Form i, x der Zeichnung = z. Halbe Breite = breite·halbe Höhe
        oder breiten_(z, h)."""
        (F,) = self._nimm(i)
        z0, z1 = F.box[0], F.box[2]
        k = max(10, int((z1 - z0) / fein))
        zs = [z0 + 0.02 + (z1 - z0 - 0.04) * j / k for j in range(k + 1)]
        H = _hoehen(F.d, zs)
        S = []
        for z in zs:
            if not H[z]:
                continue
            yo, yu = H[z]
            h = (yu - yo) / 2
            if h <= 0.01:
                continue
            w = breiten_(z, h) if breiten_ else breite * h
            S.append((z, w, (yo + yu) / 2, yo, yu))
        r = RumpfZ(S, self.mach(F), plus=plus, stil=stil, x0=x0)
        r.form = F
        if hinter is not None:
            r.hinter = hinter
        self.T.append(r)
        self.koerper.append(r)
        return r

    def verbund(self, nah, fern, d, glieder, kehle=4.0, schlitz=0.0, **k):
        """Leib und Glieder als eine Form (VerbundZ). In der Zeichnung sind es zwei Formen: fern (Leib mit den
        fernen Gliedern) und nah (Leib mit den nahen); d ist der Umriss des Leibs allein, glieder sind
        geruest.Kugelzug. Weiter wie volumen_seite."""
        self._letzte = []
        for g in glieder:
            self.T.append(g)
        leib = self.volumen_seite(self.form_wie(nah, d), **k)
        leib.__class__ = VerbundZ
        leib.binde(glieder, kehle=kehle, schlitz=schlitz, mach_fern=self.mach(self.F[fern]))
        self.vergeben.update((nah, fern))
        return leib

    def auf(self, koerper, idx, min_sicht=0.08, bis=None):
        """Formen als Aufdruck auf einen Körper (Vorderansicht)."""
        for F in self._nimm(idx):
            koerper.aufdruck(F.d, self.mach(F), min_sicht=min_sicht, bis=bis)

    def flach(self, koerper, idx, min_breite=0.5, plus=1.0, ab=0.03, z=None, n=None):
        """Kleine Gesichtsteile (geschlossenes Auge, Mund, Nase) als Ganzes auf der Fläche: sie sitzen an ihrem
        Punkt der Vorderseite und werden zur Seite hin schmaler, höchstens bis min_breite; sie fallen weg,
        wenn die Fläche sich abwendet (statt wie ein Aufdruck zur Linie zu werden). z, n: Tiefe und Normale
        selbst setzen (Brauen über dem Körper)."""
        Fs = self._nimm(idx)
        x0 = min(F.box[0] for F in Fs)
        x1 = max(F.box[2] for F in Fs)
        y0 = min(F.box[1] for F in Fs)
        y1 = max(F.box[3] for F in Fs)
        u, v = (x0 + x1) / 2, (y0 + y1) / 2
        if z is None:
            z = koerper.z_vorn(u, v)
        if z is None:
            z = koerper.anker()[2]
        n = n or koerper.normale(u, v)
        t = Flachdruck(Fs, (u, v, z), n, min_breite, plus, ab)
        self.T.append(t)
        return t

    def auf_seite(self, koerper, idx, beide=True, min_sicht=0.08):
        """Formen der Seitenansicht auf die Seite eines liegenden Körpers (bei beide auch gespiegelt)."""
        for F in self._nimm(idx):
            self._letzte = [F]
            for seite in ((-1, 1) if beide else (-1,)):
                self.T.append(SeitenDruck(koerper, F.d, self.mach(F), seite, min_sicht))

    def platte(self, idx, dreh=None, z=0.0, schwenk=0.0, hinter=None, plus=0.0, x=None, kipp=None, neig=0.0,
               paar=False, paar_hinter=None, gemeinsam=False):
        """Flache Formen im Raum. dreh: Punkt der Zeichnung, der im Raum bei (dreh, z) liegt (Vorgabe: Mitte).
        schwenk: Grad, um die die Form nach hinten geschert wird (nach außen gerichtet: Seite aus der Mitte).
        Seitenansicht: die Platte liegt in der Ebene x = x (Vorgabe 0), x der Zeichnung ist z.
        kipp: (kx) Scherung der Zeichnungs-x in die Tiefe als Faktor (Füße); Seitenansicht: Scherung in die
        Breite. paar (Seitenansicht): zweite Platte mit -kipp auf -x (Schnabel, Flügel, Fühler von vorn als Paar)."""
        Fs = self._nimm(idx)
        out = []
        if gemeinsam and dreh in ("innen", "oben", "unten"):
            # gemeinsam: alle Formen drehen um einen Punkt (Flügelhaut und Streben bleiben eine Fläche)
            P = [p for F in Fs for pts, _ in zerlege(F.d) for p in pts]
            wahl = {"innen": lambda p: abs(p[0]), "oben": lambda p: p[1], "unten": lambda p: -p[1]}[dreh]
            dreh = min(P, key=wahl)[:2]
        for F in Fs:
            self._letzte = [F]          # je Form eine Platte: ihre eigenen Gelenke (Flügel links, rechts)
            if dreh == "innen":
                P = [p for pts, _ in zerlege(F.d) for p in pts]
                d0 = min(P, key=lambda p: abs(p[0]))[:2]
            elif dreh == "oben":
                P = [p for pts, _ in zerlege(F.d) for p in pts]
                d0 = min(P, key=lambda p: p[1])[:2]
            elif dreh == "unten":
                P = [p for pts, _ in zerlege(F.d) for p in pts]
                d0 = max(P, key=lambda p: p[1])[:2]
            else:
                d0 = dreh or F.mitte
            if self.seite:
                xx = x if x is not None else 0.0
                k = kipp if kipp is not None else 0.0
                # neig (Seitenansicht): Scherung der Zeichnungs-y in die Breite (Ohr hängt nach außen)
                p = G.Platte(F.d, d0, (xx, d0[1], d0[0]), (k, 0, 1), (neig, 1, 0), self.mach(F), plus=plus)
                if paar:
                    p2 = G.Platte(F.d, d0, (-xx, d0[1], d0[0]), (-k, 0, 1), (-neig, 1, 0), self.mach(F),
                                  plus=plus - 0.5)
                    if hinter is not None or paar_hinter is not None:
                        # paar_hinter: die zweite Platte liegt auf der fernen Seite (x > 0 ist schräg und im Profil
                        # fern) und gehört hinter den Körper, auch wenn ihr Drehpunkt weiter vorn liegt
                        p2.hinter = paar_hinter if paar_hinter is not None else hinter
                        if paar_hinter is not None:
                            p2.hinter_ab = 1.0
                    self.T.append(p2)
            else:
                sx = 1 if F.mitte[0] >= 0 else -1
                t = math.tan(math.radians(schwenk)) if schwenk else 0.0
                k = kipp if kipp is not None else -sx * t
                zz = z(F) if callable(z) else z
                p = G.Platte(F.d, d0, (d0[0], d0[1], zz), (1, 0, k), (0, 1, neig), self.mach(F), plus=plus)
            if hinter is not None:
                p.hinter = hinter
            self.T.append(p)
            out.append(p)
        return out

    def vor(self, idx, koerper, aus=4.0, drehung=1.0, plus=1.0, dreh=None, profil_gross=1.0):
        """Form, die aus dem Gesicht ragt (Schnabel, Nase): sitzt vor der Fläche, dreht sich im Profil mit
        drehung·Winkel (nach vorn), Drehpunkt dreh (Vorgabe: Mitte oben). profil_gross: so viel größer im
        Profil (stufenlos von vorn bis 90°; Anmerkung 16:18, Schnabel des Pfaus)."""
        Fs = self._nimm(idx)
        x0 = min(F.box[0] for F in Fs)
        x1 = max(F.box[2] for F in Fs)
        y0 = min(F.box[1] for F in Fs)
        y1 = max(F.box[3] for F in Fs)
        p = dreh or ((x0 + x1) / 2, y0)
        z = koerper.z_vorn(*p)
        if z is None:
            z = koerper.anker()[2]
        ort = (p[0], p[1], z + aus)
        n = koerper.normale(*p)

        def mach(X, Y, a, Fs=Fs, p=p):
            if a.grad and a.zu_mir(n) < -0.3:
                return ""
            g = -a.grad * drehung
            k = 1.0 + (profil_gross - 1.0) * min(1.0, abs(a.grad) / 90.0)
            ca, sa = k * math.cos(math.radians(g)), k * math.sin(math.radians(g))
            fn = lambda x, y: (X + (x - p[0]) * ca - (y - p[1]) * sa, Y + (x - p[0]) * sa + (y - p[1]) * ca)
            s = ""
            pts = []
            for F in Fs:
                d = wandle(F.d, fn)
                s += F.svg(d)
                pts += [q[:2] for ps, _ in zerlege(d) for q in ps]
            a.merke(pts)
            return s
        b = G.Bild(ort, mach, plus=plus)
        self.T.append(b)
        return b

    def bild(self, idx, ort=None, plus=0.0, hinter=None, x=0.0, paar=None, paar_plus=-0.5, quetsch=None,
             spreiz=0.0, bis=None, vorn_x=0.0):
        """Formen, die bleiben, wie sie sind, und mit ihrem Ort wandern (ort: Raumpunkt ihrer Mitte).
        quetsch: Breite, auf die sie in der Ansicht von der Kante her schrumpfen (Seitenzeichnung von vorn,
        Vorderzeichnung im Profil); ab 45° volle Breite. spreiz (Seitenzeichnung): von vorn um so viel weiter
        nach außen (Beine, die mit dem Ellbogen seitlich abstehen), ab 45° nicht mehr. bis: ab diesem Winkel
        nicht mehr gezeichnet (das ferne von zwei gleichen Dingen im Profil, Anmerkung 17:15). vorn_x: von vorn
        um so viel verschoben, ab 45° nicht mehr (steht von vorn, wo es gezeichnet ist, im Raum aber an ort;
        Hinterbeine des Widders, Anmerkung 17:13)."""
        Fs = self._nimm(idx)
        x0 = min(F.box[0] for F in Fs)
        x1 = max(F.box[2] for F in Fs)
        y0 = min(F.box[1] for F in Fs)
        y1 = max(F.box[3] for F in Fs)
        m = ((x0 + x1) / 2, (y0 + y1) / 2)
        if ort is None:
            ort = (m[0], m[1], 0.0) if not self.seite else (x, m[1], m[0])

        seite = self.seite

        def mach_fuer(sx):
            def mach(X, Y, a, Fs=Fs, m=m):
                if bis is not None and abs(a.grad) >= bis:
                    return ""
                q = 1.0
                g = abs(a.grad) if seite else 90.0 - abs(a.grad)
                if quetsch is not None:
                    q = quetsch + (1.0 - quetsch) * min(1.0, g / 45.0)
                X = X + sx * spreiz * (1.0 - min(1.0, g / 45.0))
                X = X + vorn_x * (1.0 - min(1.0, abs(a.grad) / 45.0))
                return _mach(X, Y, a, q)
            return mach

        def _mach(X, Y, a, q, Fs=Fs, m=m):
            fn = lambda x, y: ((x - m[0]) * q + X, y - m[1] + Y)
            s, pts = "", []
            for F in Fs:
                d = wandle(F.d, fn)
                s += F.svg(d)
                pts += [q[:2] for ps, _ in zerlege(d) for q in ps]
            a.merke(pts)
            return s
        sx = (1 if ort[0] > 0 else -1) if ort[0] else 0
        b = G.Bild(ort, mach_fuer(sx), plus=plus)
        if hinter is not None:
            b.hinter = hinter
        self.T.append(b)
        if paar:
            # zweites Stück gespiegelt auf der anderen Seite (Seitenansicht: die verdeckten Beine)
            b2 = G.Bild((-ort[0], ort[1], ort[2]), mach_fuer(-sx), plus=plus + paar_plus)
            self.T.append(b2)
        return b

    def zeichen(self, idx, an="rand"):
        """Zeichen neben dem Wesen. an="rand": Abstand zum nächsten Rand des Wesens bleibt; "mitte": über der
        Mitte des Wesens."""
        Fs = [F for F in self._nimm(idx) if "weg" not in F.marken]
        if Fs:
            self.zeichen_.append((Fs, an))

    def zeichen_fn(self, box0=None):
        """Funktion für geruest.zeichne(…, zeichen): setzt die Zeichen relativ zum Rand der Ansicht."""
        if not self.zeichen_:
            return None
        vorn = box0

        def z(box, a):
            x0, y0, x1, y1 = box
            s = ""
            zx0, zx1, zy0 = x0, x1, y0
            for Fs, an in self.zeichen_:
                bx0 = min(F.box[0] for F in Fs)
                bx1 = max(F.box[2] for F in Fs)
                by0 = min(F.box[1] for F in Fs)
                m = (bx0 + bx1) / 2
                V = vorn
                if an == "mitte":
                    dx = (x0 + x1) / 2 - (V[0] + V[2]) / 2
                elif self.seite:
                    # Seitenansicht: Zeichen hält Abstand zum Rand, an dem es in der Zeichnung steht
                    if a.grad >= 60:
                        dx = (x1 - V[2]) if m > (V[0] + V[2]) / 2 else (x0 - V[0])
                    else:
                        dx = (x1 - V[2]) if m > (V[0] + V[2]) / 2 else (x0 - V[0])
                else:
                    dx = (x1 - V[2]) if m > (V[0] + V[2]) / 2 else (x0 - V[0])
                for F in Fs:
                    d = wandle(F.d, lambda x, y: (x + dx, y))
                    s += F.svg(d)
                zx0, zx1, zy0 = min(zx0, bx0 + dx), max(zx1, bx1 + dx), min(zy0, by0)
            return s, (zx0, zx1), zy0
        return z

    def augen(self, koerper=None, plus=1.0, sichtbar=0.12, nur=None, lage=None):
        """Glubschaugen (Gruppen data-auge) als Kugelaugen auf dem Körper, auf dem sie liegen. lage(x, y) →
        Raumpunkt der Mitte (Seitenansicht oder frei stehende Augen, ohne Sichtbarkeitsprüfung)."""
        gruppen = {}
        for F in self.F:
            if F.auge is not None and F.i not in self.vergeben and (nur is None or F.i in nur):
                gruppen.setdefault(F.auge, []).append(F)
        # Lider: Gruppe mit einer weißen Fläche ohne Pupille
        lider = {}
        aug = []
        for g, Fs in gruppen.items():
            ball = [F for F in Fs if F.name in ("circle", "path") and F.rolle == "flaeche" and _ist_kreis(F)]
            pup = [F for F in Fs if F.rolle == "tinte"]
            if ball and pup:
                aug.append((g, Fs, ball[0], pup[0]))
            elif len(Fs) == 1 and Fs[0].rolle == "flaeche":
                lider[g] = Fs[0]
        out = []
        for g, Fs, ball, pup in aug:
            x, y = ball.mitte
            r = (ball.box[2] - ball.box[0]) / 2
            px_, py_ = pup.mitte
            rp = (pup.box[3] - pup.box[1]) / 2
            q = (r - rp - 1.2) or 1
            px, py, k = (px_ - x) / q, (py_ - y) / q, rp / r
            lid = None
            for lg, L in list(lider.items()):
                if math.hypot(L.mitte[0] - x, L.box[1] - (y - r)) < r * 0.4 and abs((L.box[0] + L.box[2]) / 2 - x) < 1:
                    # Sehne des Lids: tiefste Stelle
                    lid = (L.box[3] - y) / r
                    self.vergeben.add(L.i)
                    del lider[lg]
                    break
            for F in Fs:
                self.vergeben.add(F.i)
            k_ = None if lage else (koerper or self.koerper_bei(x, y))
            z = k_.z_vorn(x, y) if k_ is not None else None
            if lage:
                m, n = lage(x, y), None
            elif z is None:
                m, n = (x, y, (k_.anker()[2] if k_ else 0) + r), (0, 0, 1)
            else:
                n = k_.normale(x, y)
                l = math.sqrt(sum(c * c for c in n)) or 1
                rein = r * 0.42
                m = (x - n[0] / l * rein, y - n[1] / l * rein, z - n[2] / l * rein)
            strich = float(attr(ball.a, "stroke-width") or 2.2)
            if self.seite:
                # Blick der Seitenansicht: px zeigt nach vorn (z); von vorn schaut das Auge geradeaus
                pass
            au = G.Kugelauge(m, r, self.ns, px, py, k, lid=lid, plus=plus, sichtbar=sichtbar, strich=strich)
            au.normal = n
            au.blick = next((F.blick for F in Fs if getattr(F, "blick", None)), None)
            self._letzte = Fs
            if k_ is not None:
                au.vor = k_            # das ferne Auge liegt schräg sonst hinter seinem Kopf (Anmerkung 13:46)
            self.T.append(au)
            out.append(au)
        return out

    def koerper_bei(self, x, y):
        """Der zuletzt gezeichnete Körper, dessen Vorderseite an (x, y) liegt."""
        best = None
        for k in self.koerper:
            if not isinstance(k, RumpfZ) and k.z_vorn(x, y) is not None:
                best = k
        return best

    def rest(self):
        return [F for F in self.F if F.i not in self.vergeben]

    def fertig(self):
        r = self.rest()
        if r:
            raise ValueError("nicht vergeben:\n" + "\n".join(repr(F) for F in r))
        return self.T


def _ist_kreis(F):
    w, h = F.box[2] - F.box[0], F.box[3] - F.box[1]
    return F.name == "circle" or (abs(w - h) < 0.5 and F.zu)


def _hoehen(d, xs):
    P = [p for pts, _ in zerlege(d) for p in pts]
    seg = list(zip(P, P[1:] + P[:1]))
    out = {}
    for x in xs:
        ys = []
        for a, b in seg:
            if (a[0] - x) * (b[0] - x) <= 0 and a[0] != b[0]:
                t = (x - a[0]) / (b[0] - a[0])
                ys.append(a[1] + (b[1] - a[1]) * t)
        out[x] = (min(ys), max(ys)) if ys else None
    return out


class SeitenDruck(G.Teil):
    """Form der Seitenansicht auf der Seite eines liegenden Körpers (x der Zeichnung = z)."""

    def __init__(self, koerper, d, mach, seite=-1, min_sicht=0.08, plus=0.5):
        self.k, self.d, self.mach, self.seite, self.min_sicht, self.tiefe_plus = koerper, d, mach, seite, min_sicht, plus

    def anker(self):
        P = [p for pts, _ in zerlege(self.d) for p in pts]
        z = sum(p[0] for p in P) / len(P)
        y = sum(p[1] for p in P) / len(P)
        x = self.k.z_seite(z, y, self.seite)
        return (x if x is not None else self.k.x0 + self.seite * 5, y, z)

    def tiefe(self, a):
        return self.k.tiefe(a) + 0.01 if self.hinter is None else self.hinter.tiefe(a) - 0.01

    def zeichne(self, a):
        # Sichtbar, wenn die Seite zum Betrachter zeigt: Normale (seite, 0, 0) gemischt mit der Lage
        n = (self.seite, 0.0, 0.0)
        sicht = a.zu_mir(n)
        if sicht < self.min_sicht - 0.0:
            return ""
        pts = []

        def fn(zz, y):
            x = self.k.z_seite(zz, y, self.seite)
            if x is None:
                x = self.k.x0 + self.seite * self.k.schnitt(zz)[0] * 0.3
            X, Y = a.xy((x, y, zz))
            pts.append((X, Y))
            return X, Y
        d = wandle(self.d, fn)
        a.merke(pts)
        return self.mach(d)


# ── Umrissstile ──────────────────────────────────────────────────────────────

def _flaeche_signiert(P):
    return sum(P[k - 1][0] * P[k][1] - P[k][0] * P[k - 1][1] for k in range(len(P))) / 2


def _gleich(P, n):
    """n Punkte in gleichem Abstand auf dem geschlossenen Polygon P."""
    L = [0.0]
    for k in range(1, len(P) + 1):
        L.append(L[-1] + math.hypot(P[k % len(P)][0] - P[k - 1][0], P[k % len(P)][1] - P[k - 1][1]))
    out, j = [], 0
    for i in range(n):
        t = L[-1] * i / n
        while L[j + 1] < t:
            j += 1
        a, b = P[j], P[(j + 1) % len(P)]
        u = (t - L[j]) / ((L[j + 1] - L[j]) or 1)
        out.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u))
    return out


def buckel_stil(n0, r_faktor=0.62, start=None):
    """Umriss aus Buckeln wie buckel() des CI: n0 Buckel in der Vorderansicht, je Ansicht nach Umfang."""
    L0 = {}

    def stil(U, a):
        P = [(p[0], p[1]) for p in U]
        if _flaeche_signiert(P) < 0:
            P = P[::-1]
        L = sum(math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) for k in range(len(P)))
        L0.setdefault("v", L if a.grad == 0 else None)
        ref = L0["v"] or L
        n = max(6, round(n0 * L / ref))
        Q = _gleich(_ab_oben(P, start), n)
        d = f"M{f(Q[0][0])},{f(Q[0][1])} "
        for i in range(n):
            x0, y0 = Q[i]
            x1, y1 = Q[(i + 1) % n]
            r = math.hypot(x1 - x0, y1 - y0) * r_faktor
            d += f"A{f(r)} {f(r)} 0 0 1 {f(x1)},{f(y1)} "
        return d + "Z"
    return stil


def zacken_stil(n0, tiefe=4.5, start=None):
    """Umriss mit Stacheln (Kugelfisch): n0 Zacken in der Vorderansicht, je Ansicht nach Umfang; Spitzen
    um tiefe vom Grundumriss nach außen (Richtung von der Mitte)."""
    L0 = {}

    def stil(U, a):
        P = [(p[0], p[1]) for p in U]
        if _flaeche_signiert(P) < 0:
            P = P[::-1]
        L = sum(math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) for k in range(len(P)))
        L0.setdefault("v", L if a.grad == 0 else None)
        ref = L0["v"] or L
        n = max(6, round(n0 * L / ref))
        Q = _gleich(_ab_oben(P, start), 2 * n)
        cx = sum(q[0] for q in Q) / len(Q)
        cy = sum(q[1] for q in Q) / len(Q)
        out = []
        for k, (x, y) in enumerate(Q):
            if k % 2:
                r = math.hypot(x - cx, y - cy) or 1.0
                x, y = x + (x - cx) / r * tiefe, y + (y - cy) / r * tiefe
            out.append(f"{f(x)},{f(y)}")
        return "M" + " L".join(out) + " Z"
    return stil


def _ab_oben(P, start=None):
    """Polygon so drehen, dass es am Punkt beginnt, der start (Winkel in Grad, 0 = rechts, 90 = unten) am
    nächsten liegt (Vorgabe: rechts außen, wie oval_punkte)."""
    cx = sum(p[0] for p in P) / len(P)
    cy = sum(p[1] for p in P) / len(P)
    w = math.radians(start or 0.0)
    k = max(range(len(P)), key=lambda i: (P[i][0] - cx) * math.cos(w) + (P[i][1] - cy) * math.sin(w))
    return P[k:] + P[:k]


class Flachdruck(G.Teil):
    dreht_bild = True

    def __init__(self, Fs, ort, n, min_breite, plus, ab):
        self.Fs, self.ort, self.n, self.min_breite, self.tiefe_plus, self.ab = Fs, ort, n, min_breite, plus, ab

    def anker(self):
        return self.ort

    def zeichne(self, a):
        c = a.zu_mir(self.n) if a.grad else 1.0
        if c < self.ab:
            return ""
        k = max(self.min_breite, min(1.0, c))
        X, Y = a.xy(self.ort)
        u, v = self.ort[0], self.ort[1]
        fn = lambda x, y: (X + (x - u) * k, Y + (y - v))
        s, pts = "", []
        for F in self.Fs:
            d = wandle(F.d, fn)
            s += F.svg(d)
            pts += [q[:2] for ps, _ in zerlege(d) for q in ps]
        a.merke(pts)
        return s
