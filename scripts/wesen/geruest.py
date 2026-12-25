"""Gerüst mit Teilen: Fabelwesen und Tiere aus mehreren Winkeln (entschieden am 18.12.2026; Regeln in WESEN.md
und TIERE.md, Abschnitt Ansichten).

Ein Wesen ist eine Liste von Teilen im Raum. x zählt nach rechts, y nach unten (wie im Bild, der Boden
liegt bei 0), z zum Betrachter. Eine Ansicht dreht das Wesen um die senkrechte Achse; theta zählt wie
bei der Hausfigur von der Richtung zum Betrachter aus, positiv nach rechts im Bild (90° = Profil
rechts). Gezeichnet wird ohne Fluchtpunkt: X = x·cos θ + z·sin θ, Tiefe D = −x·sin θ + z·cos θ.

Teile:
    Koerper     Volumen (Ellipsoid, Ei, Querschnitte entlang y oder z, Kapsel aus Kugeln); sein Umriss
                ist die Hülle der gedrehten Fläche, mit Aufdrucken darauf (Gesicht, Mund, Keimlöcher)
    Aufdruck    Pfad aus der Vorderansicht, auf die Vorderseite eines Körpers gelegt; was sich
                wegdreht, fällt weg (im Profil bleibt die halbe Maske, ein Nasenloch)
    Platte      flache Form in einer Ebene im Raum (Flügel, Federn, Ohren), Pfad wird mitgedreht
    Kugelauge   Glubschauge als Kugel: bleibt rund, die Pupille wandert mit dem Blick
    Strang      Linie im Raum (Schnurrhaare, Beine als Strich)
    Bild        Teil, das für jede Ansicht eigens gezeichnet ist (Schnabel im Profil), am Ort im Raum

Die Teile zeichnen mit den Bausteinen des CI (flaeche, linie, glubsch …), so wirken die Stilregeln aus
fassungen.py unverändert (Umriss allein, flächig, Marken data-weiss usw.). Gezeichnet werden 0°, 45°
und 90°; −45° und −90° sind gespiegelt.
"""
import math

from shapely.geometry import Point, Polygon
from shapely.ops import linemerge, unary_union
import re

INF = float("inf")


def f(n):
    s = f"{n:.1f}"
    s = "0" if s in ("-0.0", "0.0") else s
    return s[:-2] if s.endswith(".0") else s


# ── Ansicht ──────────────────────────────────────────────────────────────────

class Ansicht:
    def __init__(self, grad):
        self.grad = grad
        t = math.radians(grad)
        self.c, self.s = math.cos(t), math.sin(t)
        self.box = [INF, INF, -INF, -INF]

    def p(self, q):
        """Raumpunkt → (X, Y, Tiefe)."""
        x, y, z = q[:3]
        return (x * self.c + z * self.s, y, -x * self.s + z * self.c)

    def xy(self, q):
        X, Y, _ = self.p(q)
        return (X, Y)

    def zu_mir(self, n):
        """Wie weit eine Flächennormale zum Betrachter zeigt (−1 … 1)."""
        l = math.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2) or 1
        return (-n[0] * self.s + n[2] * self.c) / l

    def merke(self, pts, r=0.0):
        b = self.box
        for x, y in pts:
            b[0], b[1] = min(b[0], x - r), min(b[1], y - r)
            b[2], b[3] = max(b[2], x + r), max(b[3], y + r)


# ── Gelenke und Haltung (Bewegungen, 18.12.2026) ─────────────────────────────
# Ein Teil kann Gelenke tragen: (name, "d", drehpunkt, achse, grad) dreht um eine Achse im Raum,
# (name, "s", verschiebung) rückt, (name, "k", mitte, (kx, ky, kz)) staucht oder dehnt um eine Mitte
# (Handlungen: aufblasen, ducken, wachsen; beim Ausschlag w wird aus k der Faktor k0 + (k − k0)·w,
# k0 = 1 oder als fünfter Eintrag, etwa 0 für einen Kopf, der nachwächst). Die Haltung POSE nennt je Name den Ausschlag (−1 … 1) wie
# _REGUNG["a"] im CI; "zu" schließt die Augen (Blinzeln). Ohne Haltung zeichnet alles wie zuvor.
# Die Liste der Gelenke eines Teils geht von außen nach innen (der Kopf trägt das Auge).
POSE = {}


def _drehe(v, achse, grad):
    """Vektor v um die Einheitsachse achse um grad drehen (Rodrigues)."""
    t = math.radians(grad)
    c, s = math.cos(t), math.sin(t)
    k = achse
    kv = k[0] * v[0] + k[1] * v[1] + k[2] * v[2]
    kx = (k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0])
    return tuple(v[i] * c + kx[i] * s + k[i] * kv * (1 - c) for i in range(3))


class Gestellt:
    """Ansicht für ein Teil in Haltung: dreht und rückt die Raumpunkte nach seinen Gelenken, dann wie die
    Ansicht darunter (basis)."""

    def __init__(self, a, akt):
        self.basis, self.akt = a, akt
        self.grad, self.c, self.s = a.grad, a.c, a.s

    @property
    def box(self):
        return self.basis.box

    def punkt(self, q):
        q = tuple(q[:3])
        for g, w in reversed(self.akt):          # innen zuerst
            if g[1] == "d":
                _, _, m, achse, grad = g
                v = _drehe((q[0] - m[0], q[1] - m[1], q[2] - m[2]), achse, grad * w)
                q = (m[0] + v[0], m[1] + v[1], m[2] + v[2])
            elif g[1] == "k":
                m, k = g[2], g[3]
                k0 = g[4] if len(g) > 4 else (1.0, 1.0, 1.0)
                q = tuple(m[i] + (q[i] - m[i]) * (k0[i] + (k[i] - k0[i]) * w) for i in range(3))
            else:
                q = (q[0] + g[2][0] * w, q[1] + g[2][1] * w, q[2] + g[2][2] * w)
        return q

    def vektor(self, v):
        v = tuple(v[:3])
        for g, w in reversed(self.akt):
            if g[1] == "d":
                v = _drehe(v, g[3], g[4] * w)
            elif g[1] == "k":
                k0 = g[4] if len(g) > 4 else (1.0, 1.0, 1.0)
                v = tuple(v[i] / max(1e-3, k0[i] + (g[3][i] - k0[i]) * w) for i in range(3))
        return v

    def mass(self):
        """Stauchung, die ein flaches Bild oder ein Auge in dieser Ansicht mitmacht: (sx, sy) im Bild."""
        sx = sy = 1.0
        for g, w in self.akt:
            if g[1] == "k":
                k0 = g[4] if len(g) > 4 else (1.0, 1.0, 1.0)
                k = [max(0.0, k0[i] + (g[3][i] - k0[i]) * w) for i in range(3)]
                sx *= k[0] * abs(self.c) + k[2] * abs(self.s)
                sy *= k[1]
        return sx, sy

    def p(self, q):
        return self.basis.p(self.punkt(q))

    def xy(self, q):
        X, Y, _ = self.p(q)
        return (X, Y)

    def zu_mir(self, n):
        return self.basis.zu_mir(self.vektor(n))

    def merke(self, pts, r=0.0):
        self.basis.merke(pts, r)

    def winkel(self):
        """Drehung, die ein flaches Bild in dieser Ansicht mitmacht (Grad im Bild, beste Drehung der
        abgebildeten Bildachsen)."""
        ex, ey = (self.c, 0.0, self.s), (0.0, 1.0, 0.0)
        A = []
        for e in (ex, ey):
            v = self.vektor(e)
            A.append((v[0] * self.c + v[2] * self.s, v[1]))
        (a, c_), (b, d) = A                 # Spalten: Bild von ex, Bild von ey
        return math.degrees(math.atan2(c_ - b, a + d))


def basis(a):
    return a.basis if isinstance(a, Gestellt) else a


def gestellt(teil, a):
    """Ansicht a für teil in der aktuellen Haltung (a selbst, wenn sich nichts an ihm regt)."""
    gl = getattr(teil, "gelenke", ())
    A = POSE.get("a") or {}
    if not gl or not A:
        return a
    akt = [(g, A.get(g[0], 0.0)) for g in gl]
    if not any(w for _, w in akt):
        return a
    return Gestellt(a, [(g, w) for g, w in akt if w])


# ── Geometrie in der Ebene ───────────────────────────────────────────────────

def huelle(pts):
    """Konvexe Hülle (Monotone Chain), im Uhrzeigersinn auf dem Bildschirm."""
    P = sorted(set((round(x, 3), round(y, 3)) for x, y in pts))
    if len(P) < 3:
        return P
    kreuz = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    unten, oben = [], []
    for p in P:
        while len(unten) >= 2 and kreuz(unten[-2], unten[-1], p) <= 0:
            unten.pop()
        unten.append(p)
    for p in reversed(P):
        while len(oben) >= 2 and kreuz(oben[-2], oben[-1], p) <= 0:
            oben.pop()
        oben.append(p)
    return unten[:-1] + oben[:-1]


def umlauf(pts, n, zu=True):
    """Polygon gleichmäßig in n Punkte teilen."""
    seg = list(zip(pts, pts[1:] + (pts[:1] if zu else [])))
    laengen = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in seg]
    L = sum(laengen) or 1
    out, i, acc = [], 0, 0.0
    schritte = n if zu else n - 1
    for k in range(schritte + (0 if zu else 1)):
        ziel = L * k / schritte
        while i < len(seg) - 1 and acc + laengen[i] < ziel:
            acc += laengen[i]
            i += 1
        a, b = seg[i]
        t = (ziel - acc) / laengen[i] if laengen[i] else 0
        t = min(max(t, 0), 1)
        out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def glatt(pts, zu=True):
    """Pfad durch Punkte (Catmull-Rom als kubische Bézierkurven)."""
    n = len(pts)
    if n < 2:
        return ""
    d = f"M{f(pts[0][0])},{f(pts[0][1])} "
    rng = range(n) if zu else range(n - 1)
    for i in rng:
        p0 = pts[i - 1] if (zu or i > 0) else pts[0]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (zu or i + 2 < n) else pts[-1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p2[0])},{f(p2[1])} "
    return d + ("Z" if zu else "").rstrip()


def mitte(a, b, t=0.5):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def form(pts, zu=True):
    """Wie form() in verfeinert.py: weiche Bögen durch die Kantenmitten, Punkte mit "e" bleiben Ecken."""
    pt = lambda p: f"{f(p[0])},{f(p[1])}"
    n = len(pts)
    ecke = [len(p) > 2 and p[2] == "e" for p in pts]
    P = [(p[0], p[1]) for p in pts]
    if n < 2:
        return ""
    if not zu:
        if n == 2:
            return f"M{pt(P[0])} L{pt(P[1])}"
        d = f"M{pt(P[0])}"
        for i in range(1, n - 1):
            if ecke[i]:
                d += f" L{pt(P[i])}"
            else:
                if ecke[i - 1] and i > 1:
                    d += f" L{pt(mitte(P[i - 1], P[i]))}"
                d += f" Q{pt(P[i])} {pt(mitte(P[i], P[i + 1]) if i < n - 2 else P[i + 1])}"
        if ecke[n - 2]:
            d += f" L{pt(P[-1])}"
        return d
    start = next((i for i in range(n) if ecke[i]), None)
    if start is None:
        d = f"M{pt(mitte(P[-1], P[0]))}"
        for i in range(n):
            d += f" Q{pt(P[i])} {pt(mitte(P[i], P[(i + 1) % n]))}"
        return d + " Z"
    d = f"M{pt(P[start])}"
    for k in range(1, n + 1):
        i = (start + k) % n
        vor = (i - 1) % n
        if ecke[i]:
            d += f" L{pt(P[i])}"
        else:
            if ecke[vor]:
                d += f" L{pt(mitte(P[vor], P[i]))}"
            d += f" Q{pt(P[i])} {pt(mitte(P[i], P[(i + 1) % n]))}"
    return d + " Z"


# ── Pfade lesen ──────────────────────────────────────────────────────────────

ZAHL = re.compile(r"[MLCQZHVmlcqzhv]|-?\d*\.?\d+(?:e-?\d+)?")


def zerlege(d):
    """Pfad (M L H V C Q Z, absolut) → Teilpfade [(punkte, zu)], punkte mit Ecke an jedem Knoten,
    Kurven dicht abgetastet."""
    tok = ZAHL.findall(d)
    i, cmd, cur, start = 0, None, (0.0, 0.0), (0.0, 0.0)
    teile, pts = [], []

    def nimm(k):
        nonlocal i
        v = [float(x) for x in tok[i:i + k]]
        i += k
        return v

    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]
            i += 1
            if cmd in "Zz":
                if pts:
                    teile.append((pts, True))
                pts = []
                cur = start
                continue
        if cmd == "M":
            if pts:
                teile.append((pts, False))
            x, y = nimm(2)
            cur = start = (x, y)
            pts = [(x, y, "e")]
            cmd = "L"
        elif cmd == "L":
            x, y = nimm(2)
            n = max(2, int(math.hypot(x - cur[0], y - cur[1]) / 1.2))
            for k in range(1, n + 1):
                t = k / n
                pts.append((cur[0] + (x - cur[0]) * t, cur[1] + (y - cur[1]) * t) + (("e",) if k == n else ()))
            cur = (x, y)
        elif cmd in "HV":
            v = nimm(1)[0]
            x, y = (v, cur[1]) if cmd == "H" else (cur[0], v)
            n = max(2, int(math.hypot(x - cur[0], y - cur[1]) / 1.2))
            for k in range(1, n + 1):
                t = k / n
                pts.append((cur[0] + (x - cur[0]) * t, cur[1] + (y - cur[1]) * t) + (("e",) if k == n else ()))
            cur = (x, y)
        elif cmd == "C":
            x1, y1, x2, y2, x, y = nimm(6)
            l = (math.hypot(x1 - cur[0], y1 - cur[1]) + math.hypot(x2 - x1, y2 - y1) + math.hypot(x - x2, y - y2))
            n = max(6, int(l / 1.2))
            for k in range(1, n + 1):
                t = k / n
                u = 1 - t
                px = u ** 3 * cur[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x
                py = u ** 3 * cur[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y
                pts.append((px, py) + (("e",) if k == n else ()))
            cur = (x, y)
        elif cmd == "Q":
            x1, y1, x, y = nimm(4)
            l = math.hypot(x1 - cur[0], y1 - cur[1]) + math.hypot(x - x1, y - y1)
            n = max(5, int(l / 1.2))
            for k in range(1, n + 1):
                t = k / n
                u = 1 - t
                px = u * u * cur[0] + 2 * u * t * x1 + t * t * x
                py = u * u * cur[1] + 2 * u * t * y1 + t * t * y
                pts.append((px, py) + (("e",) if k == n else ()))
            cur = (x, y)
        else:
            raise ValueError(f"Befehl {cmd} in {d[:40]}")
    if pts:
        teile.append((pts, False))
    return teile


def wandle(d, fn):
    """Jedes Koordinatenpaar eines Pfads (M L C Q Z, absolut) durch fn(x, y) → (x, y) ersetzen."""
    tok = ZAHL.findall(d)
    out, i, cmd = [], 0, None
    paare = {"M": 1, "L": 1, "C": 3, "Q": 2}
    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]
            out.append(cmd)
            i += 1
            if cmd in "Zz":
                continue
        n = paare[cmd]
        for _ in range(n):
            x, y = fn(float(tok[i]), float(tok[i + 1]))
            out.append(f"{f(x)},{f(y)}")
            i += 2
        if cmd == "M":
            cmd = "L"
    return " ".join(out)


def ellipse_d(cx, cy, rx, ry, grad=0.0):
    """Ellipse als Pfad aus vier Bézierbögen, auf Wunsch gedreht."""
    k = 0.5523
    a = math.radians(grad)
    ca, sa = math.cos(a), math.sin(a)
    P = lambda x, y: (cx + x * ca - y * sa, cy + x * sa + y * ca)
    pts = [P(-rx, 0), P(-rx, -k * ry), P(-k * rx, -ry), P(0, -ry), P(k * rx, -ry), P(rx, -k * ry), P(rx, 0),
           P(rx, k * ry), P(k * rx, ry), P(0, ry), P(-k * rx, ry), P(-rx, k * ry), P(-rx, 0)]
    s = lambda p: f"{f(p[0])},{f(p[1])}"
    d = f"M{s(pts[0])}"
    for j in range(1, 13, 3):
        d += f" C{s(pts[j])} {s(pts[j + 1])} {s(pts[j + 2])}"
    return d + " Z"


def buckel_c(punkte, r_faktor=0.62):
    """Wie buckel() im CI, aber mit Bézierbögen statt A (lässt sich im Raum drehen)."""
    d = f"M{f(punkte[0][0])},{f(punkte[0][1])}"
    n = len(punkte)
    for i in range(n):
        x0, y0 = punkte[i]
        x1, y1 = punkte[(i + 1) % n]
        c = math.hypot(x1 - x0, y1 - y0)
        r = c * r_faktor
        w = 2 * math.asin(min(c / (2 * r), 1))          # Bogenwinkel
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        ux, uy = (x1 - x0) / c, (y1 - y0) / c
        nx, ny = uy, -ux                                   # nach außen (Uhrzeigersinn, Bildschirm)
        h = r * math.cos(w / 2)                            # Mittelpunkt liegt innen
        cx, cy = mx - nx * h, my - ny * h
        k = 4 / 3 * math.tan(w / 4)
        a0 = math.atan2(y0 - cy, x0 - cx)
        a1 = a0 + w
        p1 = (x0 - k * r * math.sin(a0), y0 + k * r * math.cos(a0))
        p2 = (x1 + k * r * math.sin(a1), y1 - k * r * math.cos(a1))
        d += f" C{f(p1[0])},{f(p1[1])} {f(p2[0])},{f(p2[1])} {f(x1)},{f(y1)}"
    return d + " Z"


# ── Teile ────────────────────────────────────────────────────────────────────

def marken(svg, marke):
    for m in (marke or ()):
        svg = f'<g data-{m}="1">{svg}</g>' if svg else ""
    return svg


class Teil:
    tiefe_plus = 0.0
    hinter = None      # Teil, hinter dem dieses immer liegt (zeigt sich nur, wo es übersteht)
    vor = None         # Teil, vor dem dieses mindestens liegt (Auge auf seinem Kopf; Sichtbarkeit über die Normale)
    hinter_ab = 0.0    # hinter gilt erst ab diesem Winkel (fernes Ohr: von vorn gleichrangig mit dem nahen)
    unter = None       # Teil, unter dem dieses liegt, wo es sonst davor läge (Umriss eines Arms unter dem Leib)

    def anker(self):
        raise NotImplementedError

    def tiefe(self, a):
        if self.hinter is not None and abs(a.grad) >= self.hinter_ab:
            # knapp hinter dem Teil; mehrere dahinter in der Reihenfolge ihrer eigenen Tiefe (nahes Ohr vor fernem)
            # hinter darf eine Liste sein (Hals hinter Kopf und Leib): dann hinter dem fernsten davon
            eigen = max(-20.0, min(20.0, a.p(self.anker())[2]))
            H = self.hinter if isinstance(self.hinter, (list, tuple)) else (self.hinter,)
            return min(h.tiefe(gestellt(h, basis(a))) for h in H) - 0.03 + eigen * 0.001
        t = a.p(self.anker())[2] + self.tiefe_plus
        if self.unter is not None:
            # Anmerkung 17:16 (Krake): der Umriss eines nahen Arms liegt unter dem Leib, seine Fläche darüber;
            # so läuft der Arm ohne Kappe in den Leib. Ferne Arme bleiben ganz dahinter.
            tu = self.unter.tiefe(gestellt(self.unter, basis(a)))
            if t > tu:
                t = tu - 0.02 + max(-20.0, min(20.0, t - tu)) * 0.0005
        if self.vor is not None:
            t = max(t, self.vor.tiefe(gestellt(self.vor, basis(a))) + 0.01)
        return t

    def zeichne(self, a):
        raise NotImplementedError


class Koerper(Teil):
    """Volumen mit Umriss aus der Hülle; mach(d) zeichnet den Umriss (flaeche des CI)."""

    def __init__(self, mach, plus=0.0, marke=None, n=None):
        self.mach, self.tiefe_plus, self.marke, self.n = mach, plus, marke, n
        self.auf = []

    def punkte(self):
        return []

    def kugeln(self):
        return []

    def umriss(self, a):
        P = [a.xy(q) for q in self.punkte()]
        for c, r in self.kugeln():
            X, Y = a.xy(c)
            P += [(X + r * math.cos(2 * math.pi * k / 36), Y + r * math.sin(2 * math.pi * k / 36)) for k in range(36)]
        H = huelle(P)
        L = sum(math.hypot(H[i][0] - H[i - 1][0], H[i][1] - H[i - 1][1]) for i in range(len(H)))
        n = self.n or max(16, int(L / 4))
        return umlauf(H, n)

    def aufdruck(self, d, mach, marke=None, min_sicht=0.08, bis=None):
        self.auf.append(Aufdruck(self, d, mach, marke, min_sicht, bis))
        return self

    def zeichne(self, a):
        U = self.umriss(a)
        a.merke(U)
        s = self.mach(glatt(U))
        for x in self.auf:
            s += x.zeichne(a)
        return marken(s, self.marke)

    # Vorderseite: z an der Stelle (u, v) der Vorderansicht
    def z_vorn(self, u, v):
        return None

    def normale(self, u, v):
        e = 0.35
        z0 = self.z_vorn(u, v)
        zu1, zu0 = self.z_vorn(u + e, v), self.z_vorn(u - e, v)
        zv1, zv0 = self.z_vorn(u, v + e), self.z_vorn(u, v - e)
        if None in (z0, zu1, zu0, zv1, zv0):
            # am Rand: Normale zeigt nach außen
            return (u - self.anker()[0], v - self.anker()[1], 0.0)
        return (-(zu1 - zu0) / (2 * e), -(zv1 - zv0) / (2 * e), 1.0)


class Ellipsoid(Koerper):
    """Ellipsoid um m mit Halbachsen (a, b, c); kippe: Drehung in der Bildebene (Grad); spitz: oben
    schmaler (Ei, Anteil); vorn: Ellipsoid nur bis zur Mitte nach hinten (Schale)."""

    def __init__(self, m, r, mach, kippe=0.0, spitz=0.0, plus=0.0, marke=None, n=None):
        super().__init__(mach, plus, marke, n)
        self.m, self.r, self.kippe, self.spitz = m, r, kippe, spitz

    def anker(self):
        return self.m

    def _breite(self, ly):
        return self.r[0] * (1 - self.spitz * max(0.0, -ly / self.r[1]))

    def _welt(self, lx, ly, lz):
        k = math.radians(self.kippe)
        return (self.m[0] + lx * math.cos(k) - ly * math.sin(k), self.m[1] + lx * math.sin(k) + ly * math.cos(k),
                self.m[2] + lz)

    def punkte(self):
        a, b, c = self.r
        out = []
        for i in range(1, 16):
            psi = math.pi * i / 16
            ly = -b * math.cos(psi)
            w = self._breite(ly)
            for j in range(32):
                ph = 2 * math.pi * j / 32
                out.append(self._welt(w * math.sin(psi) * math.cos(ph), ly, c * math.sin(psi) * math.sin(ph)))
        out.append(self._welt(0, -b, 0))
        out.append(self._welt(0, b, 0))
        return out

    def z_vorn(self, u, v):
        k = math.radians(-self.kippe)
        du, dv = u - self.m[0], v - self.m[1]
        lx, ly = du * math.cos(k) - dv * math.sin(k), du * math.sin(k) + dv * math.cos(k)
        w = self._breite(ly)
        s = 1 - (lx / w) ** 2 - (ly / self.r[1]) ** 2
        if s < 0:
            return None
        return self.m[2] + self.r[2] * math.sqrt(s)


class Quer(Koerper):
    """Körper aus Querschnitten entlang y: [(y, halbe Breite, z vorn, z hinten)], Mitte bei x0.
    Jeder Querschnitt ist eine Ellipse; dazwischen wird geradlinig gemittelt."""

    def __init__(self, schnitte, mach, x0=0.0, plus=0.0, marke=None, n=None, fein=3):
        super().__init__(mach, plus, marke, n)
        self.S, self.x0 = sorted(schnitte), x0
        self.fein = fein

    def anker(self):
        ys = [s[0] for s in self.S]
        y = (ys[0] + ys[-1]) / 2
        _, vo, hi = self.schnitt(y)
        return (self.x0, y, (vo + hi) / 2)

    def schnitt(self, y):
        S = self.S
        if y <= S[0][0]:
            return S[0][1:]
        if y >= S[-1][0]:
            return S[-1][1:]
        for a, b in zip(S, S[1:]):
            if a[0] <= y <= b[0]:
                t = (y - a[0]) / ((b[0] - a[0]) or 1)
                return tuple(a[k] + (b[k] - a[k]) * t for k in (1, 2, 3))

    def punkte(self):
        out = []
        y0, y1 = self.S[0][0], self.S[-1][0]
        n = max(12, int((y1 - y0) / self.fein))
        for i in range(n + 1):
            y = y0 + (y1 - y0) * i / n
            w, vo, hi = self.schnitt(y)
            zm, d = (vo + hi) / 2, (vo - hi) / 2
            for j in range(32):
                ph = 2 * math.pi * j / 32
                out.append((self.x0 + w * math.cos(ph), y, zm + d * math.sin(ph)))
        return out

    def z_vorn(self, u, v):
        if not self.S[0][0] <= v <= self.S[-1][0]:
            return None
        w, vo, hi = self.schnitt(v)
        if w <= 0:
            return None
        s = 1 - ((u - self.x0) / w) ** 2
        if s < 0:
            return None
        return (vo + hi) / 2 + (vo - hi) / 2 * math.sqrt(s)


class QuerZ(Koerper):
    """Körper aus Querschnitten entlang z (liegender Leib): [(z, halbe Breite, y oben, y unten)]."""

    def __init__(self, schnitte, mach, x0=0.0, plus=0.0, marke=None, n=None):
        super().__init__(mach, plus, marke, n)
        self.S, self.x0 = sorted(schnitte), x0

    def anker(self):
        z = (self.S[0][0] + self.S[-1][0]) / 2
        _, ob, un = self.schnitt(z)
        return (self.x0, (ob + un) / 2, z)

    def schnitt(self, z):
        S = self.S
        if z <= S[0][0]:
            return S[0][1:]
        if z >= S[-1][0]:
            return S[-1][1:]
        for a, b in zip(S, S[1:]):
            if a[0] <= z <= b[0]:
                t = (z - a[0]) / ((b[0] - a[0]) or 1)
                return tuple(a[k] + (b[k] - a[k]) * t for k in (1, 2, 3))

    def punkte(self):
        out = []
        z0, z1 = self.S[0][0], self.S[-1][0]
        n = max(12, int((z1 - z0) / 2))
        for i in range(n + 1):
            z = z0 + (z1 - z0) * i / n
            w, ob, un = self.schnitt(z)
            ym, h = (ob + un) / 2, (un - ob) / 2
            for j in range(32):
                ph = 2 * math.pi * j / 32
                out.append((self.x0 + w * math.cos(ph), ym + h * math.sin(ph), z))
        return out


class Kapsel(Koerper):
    """Glied aus Kugeln [(Mittelpunkt, Radius)]: Umriss ist die Hülle der Kreise."""

    def __init__(self, kugeln, mach, plus=0.0, marke=None, n=None, anker=None):
        super().__init__(mach, plus, marke, n)
        self.K = kugeln
        self._anker = anker

    def anker(self):
        if self._anker:
            return self._anker
        n = len(self.K)
        return tuple(sum(c[k] for c, _ in self.K) / n for k in range(3))

    def kugeln(self):
        return self.K


class Aufdruck:
    """Pfad aus der Vorderansicht auf der Vorderseite eines Körpers."""

    def __init__(self, koerper, d, mach, marke=None, min_sicht=0.08, bis=None):
        self.k, self.d, self.mach, self.marke, self.min_sicht = koerper, d, mach, marke, min_sicht
        self.bis = bis     # nur bis zu diesem Winkel (darüber zeichnet ein eigenes Bild)

    def zeichne(self, a):
        if self.bis is not None and a.grad >= self.bis:
            return ""
        teile = []
        for pts, zu in zerlege(self.d):
            P = []
            for p in pts:
                u, v = p[0], p[1]
                z = self.k.z_vorn(u, v)
                if z is None:
                    # knapp neben der Fläche: zur Mitte hin suchen
                    m = self.k.anker()
                    for t in (0.98, 0.95, 0.9, 0.85, 0.8):
                        z = self.k.z_vorn(m[0] + (u - m[0]) * t, m[1] + (v - m[1]) * t)
                        if z is not None:
                            break
                    if z is None:
                        z = m[2]
                sicht = a.zu_mir(self.k.normale(u, v)) if a.grad else 1.0
                X, Y, _ = a.p((u, v, z))
                P.append((X, Y, sicht >= self.min_sicht, len(p) > 2))
            if not any(q[2] for q in P):
                continue
            if all(q[2] for q in P):
                teile.append(([(q[0], q[1]) + (("e",) if q[3] else ()) for q in P], zu))
                continue
            # sichtbare Läufe
            laeufe, lauf = [], []
            for q in P:
                if q[2]:
                    lauf.append(q)
                elif lauf:
                    laeufe.append(lauf)
                    lauf = []
            if lauf:
                laeufe.append(lauf)
            if zu:
                # Unsichtbares an den Rand legen, wo die Fläche sich wegdreht: der Aufdruck folgt dem Umriss
                Q = []
                for p, q in zip(pts, P):
                    if q[2]:
                        Q.append(q)
                        continue
                    r = self._rand(a, p[0], p[1])
                    if r is not None:
                        Q.append((r[0], r[1], True, False))
                if len(Q) >= 4:
                    teile.append(([(q[0], q[1]) + (("e",) if q[3] else ()) for q in Q], True))
            else:
                for l in laeufe:
                    if len(l) >= 2:
                        teile.append(([(q[0], q[1]) + (("e",) if q[3] else ()) for q in l], False))
        if not teile:
            return ""
        d = " ".join(form(pts, zu) for pts, zu in teile)
        for pts, _ in teile:
            a.merke([(p[0], p[1]) for p in pts])
        return marken(self.mach(d), self.marke)


def _rand_suche(self, a, u, v):
    """Punkt am Rand der Sichtbarkeit auf derselben Höhe v, zwischen u und der Mitte des Körpers."""
    m = self.k.anker()[0]
    sicht = lambda uu: a.zu_mir(self.k.normale(uu, v)) if self.k.z_vorn(uu, v) is not None else -1
    if sicht(m) < self.min_sicht:
        return None
    lo, hi = m, u          # lo sichtbar, hi nicht
    for _ in range(22):
        mi = (lo + hi) / 2
        if sicht(mi) >= self.min_sicht:
            lo = mi
        else:
            hi = mi
    z = self.k.z_vorn(lo, v)
    X, Y, _ = a.p((lo, v, z))
    return (X, Y)


Aufdruck._rand = _rand_suche


class Platte(Teil):
    """Flache Form: Pfad d aus der Vorderansicht, Drehpunkt dreh (in d) liegt im Raum bei o; eine
    Einheit nach rechts in d ist der Raumvektor u, eine nach unten v."""

    def __init__(self, d, dreh, o, u, v, mach, plus=0.0, marke=None, anker=None):
        self.d, self.dreh, self.o, self.u, self.v = d, dreh, o, u, v
        self.mach, self.tiefe_plus, self.marke, self._anker = mach, plus, marke, anker

    def anker(self):
        return self._anker or self.o

    def raum(self, x, y):
        dx, dy = x - self.dreh[0], y - self.dreh[1]
        return tuple(self.o[k] + dx * self.u[k] + dy * self.v[k] for k in range(3))

    def zeichne(self, a):
        pts = []

        def fn(x, y):
            X, Y = a.xy(self.raum(x, y))
            pts.append((X, Y))
            return X, Y
        d = wandle(self.d, fn)
        a.merke(pts)
        return marken(self.mach(d), self.marke)


class Strang(Teil):
    """Linie im Raum durch Punkte; mach(d) zeichnet sie (linie des CI)."""

    def __init__(self, pts, mach, plus=0.0, marke=None, glatt_=False):
        self.pts, self.mach, self.tiefe_plus, self.marke, self.glatt_ = pts, mach, plus, marke, glatt_

    def anker(self):
        n = len(self.pts)
        return tuple(sum(p[k] for p in self.pts) / n for k in range(3))

    def zeichne(self, a):
        P = [a.xy(p) for p in self.pts]
        a.merke(P)
        if self.glatt_ and len(P) > 2:
            d = glatt(P, zu=False)
        else:
            d = "M" + " L".join(f"{f(x)},{f(y)}" for x, y in P)
        return marken(self.mach(d), self.marke)


def _zu(t):
    """Sind die Augen dieses Teils zu? Alle (POSE „zu“) oder seine Gruppe (POSE „zu_je“: Köpfe der Hydra)."""
    return bool(POSE.get("zu")) or (getattr(t, "gruppe", None) is not None and t.gruppe in POSE.get("zu_je", ()))


def punkt_zu(X, Y, r, strich=1.6):
    """Geschlossenes Punktauge (Loop, Anmerkung 16:18): ein kurzer Bogen nach unten, Strich wie eine Linie
    (im flächigen Stil weiß)."""
    r = max(r, 1.2) * 1.35
    return (f'<path d="M{f(X - r)},{f(Y - r * 0.15)} Q{f(X)},{f(Y + r * 0.75)} {f(X + r)},{f(Y - r * 0.15)}" '
            f'fill="none" stroke="#000000" stroke-width="{f(strich)}" stroke-linecap="round"/>')


class Bild(Teil):
    """Teil, das je Ansicht eigens gezeichnet wird: mach(X, Y, a) → svg am Ort im Raum. punktauge (Radius):
    das Bild ist ein Punktauge und blinzelt mit (POSE „zu“)."""
    dreht_bild = True
    punktauge = None

    def __init__(self, ort, mach, plus=0.0, marke=None, box=None):
        self.ort, self.mach, self.tiefe_plus, self.marke, self.box = ort, mach, plus, marke, box

    def anker(self):
        return self.ort

    def zeichne(self, a):
        X, Y = a.xy(self.ort)
        if self.punktauge and _zu(self):
            s = self.mach(X, Y, a)
            if not s:
                return ""
            a.merke([(X - self.punktauge * 1.4, Y - self.punktauge), (X + self.punktauge * 1.4, Y + self.punktauge)])
            return punkt_zu(X, Y, self.punktauge)
        if self.box:
            x0, y0, x1, y1 = self.box(a)
            a.merke([(X + x0, Y + y0), (X + x1, Y + y1)])
        return marken(self.mach(X, Y, a), self.marke)


class Kugelauge(Teil):
    """Glubschauge als Kugel um m mit Radius r: der Umriss bleibt rund, die Pupille liegt auf einer
    inneren Kugel in Blickrichtung. px, py: Blick wie bei glubsch() (−1 … 1), k: Pupille k·r.
    ns: Bausteine (kreis, pupille, glanz, lid); lid: tief wie bei lid() oder None."""

    def __init__(self, m, r, ns, px=0.0, py=0.0, k=0.5, lid=None, plus=0.0, sichtbar=0.12, strich=2.2):
        self.m, self.r, self.ns, self.px, self.py, self.k = m, r, ns, px, py, k
        self.lid, self.tiefe_plus, self.sichtbar, self.strich = lid, plus, sichtbar, strich
        self.normal = None     # Richtung der Fläche, auf der das Auge sitzt (für die Sichtbarkeit)

    def anker(self):
        return self.m

    blick = None       # (teil, px, py): in der Haltung gleitet der Blick dorthin (glubsch(blick=…) des CI)

    def zeichne(self, a):
        if self.normal and a.grad and a.zu_mir(self.normal) < self.sichtbar:
            return ""
        ns, r = self.ns, self.r
        X, Y = a.xy(self.m)
        if isinstance(a, Gestellt):
            sx, sy = a.mass()
            r = r * math.sqrt(max(sx * sy, 0.0))
            if r < 0.6:
                return ""
        if _zu(self):
            # Blinzeln wie glubsch() des CI: Kreis mit dem geschlossenen Lid als Bogen
            a.merke([(X, Y)], r + 1.2)
            return ns.kreis(X, Y, r, ns.FL, self.strich) + ns.linie(
                f"M{f(X - r * 0.72)},{f(Y + r * 0.1)} Q{f(X)},{f(Y + r * 0.55)} {f(X + r * 0.72)},{f(Y + r * 0.1)}",
                self.strich)
        rp = r * self.k
        px, py = self.px, self.py
        if self.blick:
            w = abs((POSE.get("a") or {}).get(self.blick[0], 0.0))
            px, py = px + (self.blick[1] - px) * w, py + (self.blick[2] - py) * w
        if POSE.get("blick"):
            # Blick aller Augen (Handlung): gleitet mit dem Gewicht bw zu (bx, by)
            bx, by, bw = POSE["blick"]
            px, py = px + (bx - px) * bw, py + (by - py) * bw
        if getattr(self, "gruppe", None) is not None and self.gruppe in POSE.get("blick_je", {}):
            # Blick je Gruppe (Loop, Anmerkung 16:18: Köpfe der Hydra, Augen des Chamäleons)
            bx, by, bw = POSE["blick_je"][self.gruppe]
            px, py = px + (bx - px) * bw, py + (by - py) * bw
        ox, oy = px * (r - rp - 1.2), py * (r - rp - 1.2)
        m = r - rp * 0.85 - 0.6
        oz = math.sqrt(max(m * m - ox * ox - oy * oy, 0.0))
        if isinstance(a, Gestellt):
            ox, oy, oz = a.vektor((ox, oy, oz))
        OX = ox * a.c + oz * a.s
        tiefe = -ox * a.s + oz * a.c
        quer = max(0.0, tiefe / (m or 1))
        rx = rp * (0.72 + 0.28 * quer)
        OX = max(-(r - rx - 1.1), min(r - rx - 1.1, OX))
        oy = max(-(r - rp - 1.1), min(r - rp - 1.1, oy))
        cx, cy = X + OX, Y + oy
        if abs(rx - rp) < 0.05:
            pup = ns.pupille(cx, cy, rp)
        else:
            pup = f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(rp)}" fill="#000000"/>'
        s = (ns.kreis(X, Y, r, ns.FL, self.strich) + pup
             + ns.glanz(cx + rx * 0.38, cy - rp * 0.38, rp * 0.32) + ns.glanz(cx - rx * 0.35, cy + rp * 0.4, rp * 0.16))
        s = f'<g data-auge="1">{s}</g>'
        tief = self.lid
        if POSE.get("lid") is not None and (tief is None or POSE["lid"] > tief):
            tief = POSE["lid"]          # Lider sinken (Handlung): −1 oben, 0 bis zur Mitte
        if tief is not None and tief > -0.97:
            l = ns.lid(X, Y, r, tief)
            w = a.winkel() if isinstance(a, Gestellt) else 0.0
            s += f'<g transform="rotate({f(w)} {f(X)} {f(Y)})">{l}</g>' if l and abs(w) > 0.05 else l
        a.merke([(X, Y)], r + 1.2)
        return s


# ── Wesen ────────────────────────────────────────────────────────────────────

def bild_mit(z, a, ort):
    """Flaches Bild in Haltung: dreht und staucht im Bild um seinen Ort, die Striche bleiben fest."""
    X, Y = a.xy(ort)
    w = a.winkel()
    sx, sy = a.mass()
    if sx < 0.02 or sy < 0.02:
        return ""
    gestaucht = abs(sx - 1) > 0.004 or abs(sy - 1) > 0.004
    if not gestaucht:
        return f'<g transform="rotate({f(w)} {f(X)} {f(Y)})">{z}</g>' if abs(w) > 0.05 else z
    # Striche gleich stark halten: Strichstärke durch die mittlere Stauchung teilen (vector-effect
    # non-scaling-stroke hob auch den Maßstab des Bogens und des Films auf, die Striche wurden dünn)
    m = 1.0 / max(0.35, math.sqrt(sx * sy))

    def fest(el):
        # data-strich nennt die Stärke vor dem Ausgleich: build-kamera.py prüft und hält sie fest
        e = el.group(0)
        w = re.search(r'stroke-width="([0-9.]+)"', e)
        if not w:
            return e
        neu = f'stroke-width="{float(w.group(1)) * m:.3f}"'
        if "data-strich=" not in e:
            neu = f'data-strich="{w.group(1)}" ' + neu
        return e.replace(w.group(0), neu, 1)
    z = re.sub(r"<[^>]+>", fest, z)
    t = f" rotate({f(w)})" if abs(w) > 0.05 else ""
    return (f'<g transform="translate({f(X)} {f(Y)}){t} scale({sx:.3f} {sy:.3f}) translate({f(-X)} {f(-Y)})">'
            f'{z}</g>')


def zeichne(teile, grad, zeichen=None):
    """Alle Teile in einer Ansicht, von hinten nach vorn. Negative Winkel: gespiegelt.
    zeichen(box, a) → (svg, (x0, x1)): Zeichen neben dem Wesen (Trommelschläge, Ausruf), im Bild
    gesetzt. Gibt (svg, (x0, y0, x1, y1))."""
    ov = max((getattr(t, "ohne_vorn", 0) for t in teile), default=0)
    if ov and abs(grad) < ov:
        # Anmerkung 17:12 (Strauß): keine Vorderansicht; ein Hinweis in der Größe der schrägen Ansicht
        _, (x0, y0, x1, y1) = zeichne(teile, ov if grad >= 0 else -ov, zeichen)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        return (f'<text x="{f(cx)}" y="{f(cy)}" font-family="\'Space Mono\', ui-monospace, monospace" font-weight="700" font-size="6" '
                f'letter-spacing="0.7" text-anchor="middle" fill="#000">KEINE</text>'
                f'<text x="{f(cx)}" y="{f(cy + 8)}" font-family="\'Space Mono\', ui-monospace, monospace" font-weight="700" font-size="6" '
                f'letter-spacing="0.7" text-anchor="middle" fill="#000">VORDERANSICHT</text>'), (x0, y0, x1, y1)
    g = abs(grad)
    a = Ansicht(g)
    T = list(teile)
    A = [gestellt(t, a) for t in T]
    reihe = sorted(range(len(T)), key=lambda i: (round(T[i].tiefe(A[i]), 3), i))
    s = ""
    for i in reihe:
        if getattr(T[i], "weg", False):
            continue          # Form mit der Marke weg (Zeichen, Zahn, Zunge …): bleibt im Modell, wird nicht gezeichnet
        sb = getattr(T[i], "nur_da", None)
        if sb is not None and not sb(POSE.get("a") or {}):
            continue          # Teil einer Handlung, das nur zeitweise da ist (neuer Kopf, Span, Regen)
        z = T[i].zeichne(A[i])
        if z and isinstance(A[i], Gestellt) and getattr(T[i], "dreht_bild", False):
            # flaches Bild (Ding, Schnabel, Fuß): dreht und staucht im Bild um seinen Ort mit
            z = bild_mit(z, A[i], T[i].anker())
        s += z
    x0, y0, x1, y1 = a.box
    if zeichen:
        z, (zx0, zx1), *zy = zeichen(a.box, a)
        s += z
        x0, x1 = min(x0, zx0), max(x1, zx1)
        if zy:
            y0 = min(y0, zy[0])
    if grad < 0:
        s = f'<g transform="scale(-1 1)">{s}</g>'
        x0, x1 = -x1, -x0
    return s, (x0, y0, x1, y1)


class Ecken(Koerper):
    """Kantiger kleiner Körper (Ohr): Hülle aus Eckpunkten, Ecken bleiben Ecken (Strich mit runder Verbindung)."""

    def __init__(self, pts, mach, plus=0.0, marke=None):
        super().__init__(mach, plus, marke)
        self.P = pts

    def anker(self):
        n = len(self.P)
        return tuple(sum(p[k] for p in self.P) / n for k in range(3))

    def zeichne(self, a):
        H = huelle([a.xy(p) for p in self.P])
        a.merke(H)
        return marken(self.mach(form([(x, y, "e") for x, y in H])), self.marke)


class Kugelzug(Teil):
    """Glied aus Kugeln entlang einer Linie im Raum [(Punkt, Radius)]: Bein mit Keule, Gelenk und Pfote oder
    Schwanz. Es zeichnet sich nicht selbst, das tut sein Verbund; Gelenke und Lage hat es wie jedes Teil.
    gelenk = (Nummer der Kugel, Grad): ab dieser Kugel knickt das Glied, wenn es sich im Gang hebt (hebt =
    Hub, bei dem es ganz geknickt ist)."""

    def __init__(self, kugeln, gelenk=None, hebt=4.5):
        self.K, self.gelenk, self.hebt = kugeln, gelenk, hebt

    def anker(self):
        n = len(self.K)
        return tuple(sum(q[k] for q, _ in self.K) / n for k in range(3))

    def _kugeln(self):
        if not self.gelenk:
            return self.K
        w = sum((POSE.get("a") or {}).get(g[0], 0.0) for g in getattr(self, "gelenke", ()) if g[0].startswith("g_h"))
        if not w:
            return self.K
        k, grad = self.gelenk
        m = self.K[k][0]
        aus = list(self.K[:k + 1])
        for q, r in self.K[k + 1:]:
            v = _drehe(tuple(q[i] - m[i] for i in range(3)), (-1.0, 0.0, 0.0), grad * min(1.0, w / self.hebt))
            aus.append((tuple(m[i] + v[i] for i in range(3)), r))
        return aus

    def flaeche(self, a):
        """Fläche des Glieds im Bild (Shapely): Hüllen je zweier Kugeln."""
        K = [tuple(a.xy(q)) + (r,) for q, r in self._kugeln()]
        P, n = [], len(K)
        for i in range(n - 1):                 # weich durch die Kugeln (Catmull-Rom), auch im Radius
            p0, p1, p2, p3 = K[max(i - 1, 0)], K[i], K[i + 1], K[min(i + 2, n - 1)]
            for t in (j / 6 for j in range(6)):
                P.append([0.5 * (2 * b + (c - o) * t + (2 * o - 5 * b + 4 * c - d) * t * t
                                 + (3 * b - o - 3 * c + d) * t ** 3) for o, b, c, d in zip(p0, p1, p2, p3)])
        P = [Point(x, y).buffer(max(r, 0.3), 16) for x, y, r in P + [K[-1]]]
        return unary_union([unary_union(pq).convex_hull for pq in zip(P, P[1:])])

    def zeichne(self, a):
        for q, r in self._kugeln():
            a.merke([a.xy(q)], r)
        return ""


class Verbund(QuerZ):
    """Liegender Leib und seine Glieder als eine Form: jedes Glied geht in einer Kehle vom Radius kehle in den
    Leib über, ohne Knick. Ferne Glieder (und was in hinten steht) liegen hinter der Form aus Leib und nahen
    Gliedern. mehr: Zugabe um die Form. unterlage zeichnet
    vor jeder Lage deren kräftige Unterlage (Stil „Umriss allein“). schlitz: im Stil
    „flächig schwarz“ schließen sich Schlitze zwischen den Beinen, die schmaler sind als das Doppelte.
    mach_fern zeichnet die ferne Lage (im grünen Tier bleibt sie weiß).
    guss (Damian, 25.12.2026: der Schwanz geht ohne Linie in den Körper über): Im Profil sind Leib, Schwanz und alle
    Beine ein einziger Umriss. Wo ein nahes Bein vor einem fernen liegt, trennt sie eine Naht (Linie mit offenen
    Enden); in den Flächen guss["ohne"] gibt es keine Naht (Brust der Katze). guss["rand"]: Abstand der Naht vom
    Rand der Form, im Stil „Umriss allein“ 2,5; guss["forme"] verändert den fertigen Umriss (Maul des Hundes),
    guss["schritt"]: Abstand der Stützpunkte, für kleine Bögen enger als 1,6."""

    guss = None
    GUSS_AB = 60          # Grad: ab hier liegt der Schwanz neben dem Leib und nicht hinter ihm

    def __init__(self, schnitte, mach, glieder, hinten=(), kehle=4.0, mehr=0.0, unterlage=None, schlitz=0.0, marke=None,
                 mach_fern=None):
        super().__init__(schnitte, mach, marke=marke)
        self.schlitz, self.mach_fern, self.unterlage = schlitz, mach_fern or mach, unterlage
        self.glieder, self.hinten, self.kehle, self.mehr = list(glieder), list(hinten), kehle, mehr

    def _guss(self, b, leib, fern, nah):
        """Ein Umriss für alles, dazu die Nähte zwischen nahen und fernen Beinen."""
        def form_(teile):
            F = [leib]
            for t in teile:
                g, r = t.flaeche(gestellt(t, b)), getattr(t, "kehle", self.kehle)
                F += [g, unary_union([leib, g]).buffer(r, 24).buffer(-r, 24).intersection(leib.buffer(r * 1.5, 24))]
            F = self.guss.get("forme", lambda F: F)(unary_union(F))
            return F.buffer(self.mehr, 24) if self.mehr else F
        vorn, alles = form_(nah + self.hinten), form_(self.hinten + fern + nah)
        # Ein fernes Bein, das nur als schmaler Streifen hervorsieht, bliebe ein schwarzer Klumpen: Es fällt weg
        streif = alles.difference(vorn)
        alles = unary_union([vorn, streif.buffer(-1.2).buffer(3.0).intersection(streif).buffer(0.02)])
        # schmale Lücken zwischen zwei Beinen schließen sich, dort steht nur die Naht
        alles = unary_union([alles] + [Polygon(r) for G_ in getattr(alles, "geoms", [alles]) for r in G_.interiors
                                       if Polygon(r).area <= 24])
        d = self._pfad(alles)
        s = (self.unterlage(d) if self.unterlage else "") + self.mach(d)
        rand = self.guss.get("rand", 0.0)
        naht = vorn.buffer(rand, 24).boundary.intersection(alles.buffer(rand - 0.5, 24))
        for ohne in self.guss.get("ohne", ()):
            naht = naht.difference(ohne)
        naht = linemerge(naht) if naht.geom_type == "MultiLineString" else naht
        tief = alles.buffer(rand - 1.3, 24)
        for L in getattr(naht, "geoms", [naht]):
            if L.intersection(tief).length > 1.0:          # sonst läuft sie nur im Umriss mit
                n = max(3, int(L.length / 1.6))
                s += self.guss["naht"](glatt([L.interpolate(i / n, normalized=True).coords[0] for i in range(n + 1)], zu=False))
        return s

    def _pfad(self, F):
        d = ""
        for G_ in getattr(F, "geoms", [F]):
            for ring in [G_.exterior] + [r for r in G_.interiors if Polygon(r).area > 24]:
                n = max(16, int(ring.length / (self.guss or {}).get("schritt", 1.6)))
                d += glatt([ring.interpolate(i / n, normalized=True).coords[0] for i in range(n)])
        return d

    def zeichne(self, a):
        b = basis(a)
        U = self.umriss(a)
        a.merke(U)
        leib = Polygon(U).buffer(0)
        m = self.anker()

        def tief(t):
            # schräg liegen beide Vorderbeine und das nahe Hinterbein vorn, im Profil entscheidet die Seite
            x, _, z = t.anker()
            return b.p((x, 0, m[2]))[2] + 0.34 * b.p((m[0], 0, z))[2] - b.p((m[0], 0, m[2]))[2] * 1.34
        fern = [t for t in self.glieder if tief(t) < 0]
        nah = [t for t in self.glieder if t not in fern]
        if self.guss and a.grad >= self.GUSS_AB:
            return marken(self._guss(b, leib, fern, nah) + "".join(x.zeichne(a) for x in self.auf), self.marke)
        s, alles = "", []
        for lage, mach in ((self.hinten + fern, self.mach_fern), (nah, self.mach)):
            F = [leib]
            for t in lage:
                g = t.flaeche(gestellt(t, b))
                r = self.kehle
                zu = unary_union([leib, g]).buffer(r, 24).buffer(-r, 24)
                F += [g, zu.intersection(leib.buffer(r * 1.5, 24))]       # Kehle nur am Leib, nicht im Bein
            alles += F
            d = self._pfad(unary_union(F).buffer(self.mehr, 24) if self.mehr else unary_union(F))
            s += (self.unterlage(d) if self.unterlage else "") + mach(d)
        if self.schlitz:
            s += self.mach(self._pfad(unary_union(alles).buffer(self.schlitz + 1.25, 24).buffer(-self.schlitz - 1.25, 24)))
        for x in self.auf:
            s += x.zeichne(a)
        return marken(s, self.marke)


class Schlauch(Teil):
    """Glied, das zuläuft (Schwanz), entlang einer Mittellinie im Raum: Breite w0 → w1. Der Umriss wird
    in der Ansicht aus der gedrehten Mittellinie gebildet; mach(d) zeichnet ihn (flaeche)."""

    def __init__(self, pts, w0, w1, mach, plus=0.0, marke=None, n=14):
        self.pts, self.w0, self.w1, self.mach, self.tiefe_plus, self.marke, self.n = pts, w0, w1, mach, plus, marke, n

    def anker(self):
        return self.pts[len(self.pts) // 2]

    def zeichne(self, a):
        P = umlauf([a.xy(p) for p in self.pts], self.n, zu=False)
        P = [p for i, p in enumerate(P) if i == 0 or math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.05]
        n = len(P)
        if n < 2:
            return ""
        links, rechts = [], []
        for i, p in enumerate(P):
            t = i / (n - 1)
            q0, q1 = P[max(i - 1, 0)], P[min(i + 1, n - 1)]
            dx, dy = q1[0] - q0[0], q1[1] - q0[1]
            l = math.hypot(dx, dy) or 1
            nx, ny = -dy / l, dx / l
            w = (self.w0 + (self.w1 - self.w0) * t) / 2
            links.append((p[0] + nx * w, p[1] + ny * w))
            rechts.append((p[0] - nx * w, p[1] - ny * w))
        e, v = P[-1], P[-2]
        dx, dy = e[0] - v[0], e[1] - v[1]
        l = math.hypot(dx, dy) or 1
        r = self.w1 / 2
        kappe = [(e[0] + dx / l * r * 0.9 + dy / l * r * 0.6, e[1] + dy / l * r * 0.9 - dx / l * r * 0.6),
                 (e[0] + dx / l * r * 1.05, e[1] + dy / l * r * 1.05),
                 (e[0] + dx / l * r * 0.9 - dy / l * r * 0.6, e[1] + dy / l * r * 0.9 + dx / l * r * 0.6)]
        U = [links[0] + ("e",)] + links[1:] + kappe + rechts[::-1][:-1] + [rechts[0] + ("e",)]
        a.merke([(p[0], p[1]) for p in U])
        return marken(self.mach(form(U)), self.marke)


class Punkt(Teil):
    """Kleiner Punkt auf einer Fläche (Auge eines Tiers): bleibt ein Punkt, im Profil leicht schmaler;
    fällt weg, wenn die Fläche sich abwendet."""

    def __init__(self, koerper, u, v, r, mach, plus=0.0, ry=None, min_sicht=0.1):
        self.k, self.u, self.v, self.r, self.ry, self.mach = koerper, u, v, r, ry or r, mach
        self.tiefe_plus, self.min_sicht = plus, min_sicht

    def anker(self):
        return (self.u, self.v, self.k.z_vorn(self.u, self.v))

    def zeichne(self, a):
        n = self.k.normale(self.u, self.v)
        c = a.zu_mir(n) if a.grad else 1.0
        if c < self.min_sicht:
            return ""
        X, Y = a.xy(self.anker())
        a.merke([(X, Y)], self.r)
        if _zu(self):
            return punkt_zu(X, Y, self.r)
        return self.mach(ellipse_d(X, Y, self.r * max(0.7, min(1.0, c + 0.2)), self.ry))
