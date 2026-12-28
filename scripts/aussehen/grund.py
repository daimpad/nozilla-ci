"""Aussehen der Hausfigur: Werkzeug (FIGUR.md, „Aussehen“).

Jedes Teil ist einmal räumlich beschrieben und wird für jede Richtung und
Haltung gerechnet:

* Kopfteile (Haare, Bärte, Brillen, Hüte) stehen als (x, y, z) in Bildpunkten
  des Grundmaßes ab der Kopfmitte, y nach unten, z nach vorn. Ein Teil gibt für
  einen Drehwinkel Paare (Tiefe, Form): negativ hinter dem Kopf, sonst davor.
* Kleidung sind Zonen des Körpers (Höhe, Anteil des Arms, Abstand vom Fuß);
  Zeichnungen der Vorderansicht (Knöpfe, Kragen) legt `Koerper.druck` auf den
  Rumpf.

Maße y von Körperteilen zählen wie an der stehenden Grundfigur ab dem Fußpunkt.
"""

import math
import os
import sys

from shapely import affinity
from shapely.geometry import LineString, MultiPoint, Point, Polygon, box
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import kontur as KO  # noqa: E402

INK, WEISS = "#000000", "#FFFFFF"
STRICHE = (1.5, 1.8, 2, 2.5, 3)  # erlaubte Strichstärken, in jeder Größe gleich (project/kamera/regeln.json)
# Muster der Kleidung: feste Schritte in Bildpunkten, nur Tinte auf Weiß
# (Stoff trägt keine Streifen, kein Karo und kein anderes besonderes Muster: Auftraggeber, 24. 12. 2026)
RASTER, FEIN = (f"url(#nz-au-{n})" for n in ("punkt", "fein"))
_W = 'patternUnits="userSpaceOnUse"'
MUSTER = {
    "punkt": f'<pattern id="nz-au-punkt" width="6" height="6" {_W}><rect width="6" height="6" fill="#FFFFFF"/>'
    '<circle cx="3" cy="3" r="1.15" fill="#000000"/></pattern>',
    "fein": f'<pattern id="nz-au-fein" width="4.4" height="4.4" {_W}><rect width="4.4" height="4.4" fill="#FFFFFF"/>'
    '<circle cx="2.2" cy="2.2" r="0.85" fill="#000000"/></pattern>',
}
R = KO.KOPF_R
SCHULTER_Z = KO.SCHULTER[1]



def sn(a):
    return math.sin(math.radians(a))


def cs(a):
    return math.cos(math.radians(a))


def dreh(p, th):
    x, y, z = p
    return x * cs(th) + z * sn(th), y, -x * sn(th) + z * cs(th)


def norm(a):
    return (a + 180) % 360 - 180


def C(x, y, r, ry=None):
    p = Point(0, 0).buffer(1, 32)
    return affinity.translate(affinity.scale(p, r, ry or r, origin=(0, 0)), x, y)


def V(*p):
    """Vieleck mit harten Ecken."""
    return Polygon(p).buffer(0)


def G(*p):
    """Geschlossene weiche Form durch die Punkte."""
    q = list(p)
    n = len(q)
    z = KO.kurve([q[-1]] + q + q[:2], 8)
    return Polygon(z[8 : 8 + 8 * n]).buffer(0)


def L(*p):
    """Weiche offene Linie."""
    return LineString(KO.kurve(list(p), 8)) if len(p) > 2 else LineString(p)


def GL(*p):
    return LineString(p)


def spitz(pts, *b):
    """Strähne: weiche Linie mit den Halbmessern b, gleichmäßig über die Länge verteilt (zwei: von b0 nach b1)."""
    l = KO.kurve(list(pts), 8)
    n = len(l) - 1
    b = b if len(b) > 1 else (*b, 0.3)

    def dick(i):
        q = i / n * (len(b) - 1)
        j = min(int(q), len(b) - 2)
        return b[j] + (b[j + 1] - b[j]) * (q - j)

    return unary_union(
        [
            unary_union([Point(*l[i]).buffer(dick(i)), Point(*l[i + 1]).buffer(dick(i + 1))]).convex_hull
            for i in range(n)
        ]
    )


def sp(g):
    return affinity.scale(g, -1, 1, origin=(0, 0))


def beide(g):
    return unary_union([g, sp(g)])


def U(*g):
    return unary_union(list(g))


def ueber(*linie, r=16.8):
    """Der Teil des Kopfes über einer Haarlinie (von links nach rechts)."""
    l = KO.kurve(list(linie), 8)
    return C(0, 0, r).intersection(Polygon([(-40, l[0][1])] + l + [(40, l[-1][1]), (40, -60), (-40, -60)]).buffer(0))


class Form:
    """Eine gezeichnete Form: Fläche und Strich."""

    def __init__(s, g, fuell=INK, strich=2.5, hart=False, farbe=INK, rund=True):
        s.g, s.fuell, s.strich, s.hart, s.farbe, s.rund = g, fuell, strich, hart, farbe, rund

    def svg(s, k, dx=0, dy=0):
        g = affinity.translate(s.g, dx, dy) if dx or dy else s.g
        w = s.strich
        if 0 < w < 1.3:  # kein Haarstrich: die Fläche selbst wird so viel breiter
            g, w = g.buffer(w / 2 / k), 0
        elif w:
            w = 2 if w < 1.9 else min(STRICHE, key=lambda x: abs(x - max(w, 2.3)))  # nichts feiner als 2
        if g.is_empty:
            return ""
        if s.hart:
            g = g.simplify(0.05 / max(k, 0.5))
        teile = [t for t in getattr(g, "geoms", [g])]
        d, zu = [], False
        pf = lambda c, z: (
            ("M" + " L".join(f"{x*k:.1f},{y*k:.1f}" for x, y in (c[:-1] if z else c)) + (" Z" if z else ""))
            if s.hart
            else KO._pfad(c, k, z)
        )
        for t in teile:
            if t.geom_type == "Polygon":
                zu = True
                d += [pf(list(r.coords), True) for r in [t.exterior, *t.interiors] if Polygon(r).area > 0.15]
            elif t.geom_type == "LineString":
                d.append(pf(list(t.coords), False))
        if not d:
            return ""
        strich = (
            f'stroke="{s.farbe}" stroke-width="{w}" stroke-linejoin="{"miter" if s.hart and s.fuell != "none" else "round"}" stroke-linecap="{"round" if s.rund else "butt"}"'
            if w
            else ""
        )
        return f'<path d="{" ".join(d)}" fill="{s.fuell if zu else "none"}" fill-rule="evenodd" {strich}/>'


F = Form


def linien(*g, w=1.8, farbe=INK):
    return Form(U(*g), "none", w, farbe=farbe, hart=True)


def flach(l):
    for x in l:
        if isinstance(x, (list, tuple)):
            yield from flach(x)
        else:
            yield x



class Kugel:
    def __init__(s, x, y, z, r, fuell=INK, strich=0.6, ry=None):
        s.p, s.r, s.f, s.w, s.ry = (x, y, z), r, fuell, strich, ry

    def __call__(s, th):
        x, y, z = dreh(s.p, th)
        yield round(z, 6) - 0.001, Form(C(x, y, s.r, s.ry), s.f, s.w)  # im Profil hinter dem Gesicht, links wie rechts


class Strang:
    """Zopf, Strähne, Schnauzbart: räumliche Mittellinie mit zwei oder mehr Radien. Mehrere Linien werden eine Form."""

    def __init__(s, *linien, r=(4, 0.5), fuell=INK, strich=0.6):
        s.l, s.r, s.f, s.w = linien, r, fuell, strich

    def __call__(s, th):
        q = [[dreh(p, th) for p in l] for l in s.l]
        for vorn in (0, 1):  # was hinter dem Kopf liegt und was davor
            t = [l for l in q if (sum(p[2] for p in l) >= -1e-6) == vorn]
            if t:
                yield vorn * 2 - 1, Form(U(*[spitz([p[:2] for p in l], *s.r) for l in t]), s.f, s.w)


class Schale:
    """Haar, Tuch, Mütze: eine Hülle um den Kopf. unten(a) ist der Saum beim Winkel a
    (0 vorn, ±180 hinten), r(y) der Radius in der Höhe y."""

    def __init__(s, r, unten, oben=-19, fuell=INK, strich=0.6, mund=False, weich=0.8, ab=None, loch=None, mitte=None):
        s.loch = loch
        s.mi = mitte or (lambda y: 0)
        s.r, s.u, s.o, s.f, s.w, s.m, s.weich, s.ab = r, unten, oben, fuell, strich, mund, weich, ab

    def halb(s, th, a0):
        n, st = 45, []

        def spalte(b):
            a = norm(b - th)
            y0, y1 = (s.ab(a) if s.ab else s.o), s.u(a)
            if y1 <= y0:
                return None
            return [
                (s.r(y) * sn(b) + s.mi(y) * sn(th), y) for y in [y0 + (y1 - y0) * (i / 24) ** 1.8 for i in range(25)]
            ]

        sp_ = [spalte(a0 + 180 * i / n) for i in range(n + 1)]
        for p, q in zip(sp_, sp_[1:]):
            if p and q:
                st.append(Polygon(p + q[::-1]).buffer(0.05))
        g = U(*st).buffer(0) if st else Point()
        return g.buffer(s.weich).buffer(-2 * s.weich).buffer(s.weich) if not g.is_empty else g

    def __call__(s, th):
        h = s.halb(th, 90)
        if s.loch and abs(cs(th)) < 0.1:
            for _, f in Druck(F(s.loch, INK, 0), r=s.r(4), zug=True, offen=True)(th):
                h = h.difference(f.g)
        yield -99, Form(h, s.f, s.w)
        g = s.halb(th, -90)
        if s.m and cs(th) > -0.05:
            g = g.difference(C(0.66 * R * sn(th), 6.6, 6.2 * max(cs(th), 0.5), 4.1))
        if s.loch:
            for _, f in Druck(F(s.loch, INK, 0), r=s.r(4), zug=True, offen=True)(th):
                g = g.difference(f.g)
        yield 99, Form(g, s.f, s.w)


def seite(a, mitte):
    """Hinter dem Rand gelegene Punkte an den Rand der Seite, zu der die Zeichnung zeigt."""
    return a if abs(a) <= 90 else 90 * (1 if (mitte if abs(mitte) > 1 else a) > 0 else -1)


def ringe(g):
    for t in getattr(g, "geoms", [g]):
        if t.geom_type == "Polygon":
            yield t.exterior, 1
            for i in t.interiors:
                yield i, -1
        else:
            yield t, 0


class Druck:
    """Zeichnung der Vorderansicht auf dem Kopfrund; zug folgt den Augen im Profil."""

    def __init__(s, *formen, r=None, zug=False, um=0, offen=False):
        s.offen = offen
        s.f, s.r, s.zug, s.um = formen, r, zug, um

    def __call__(s, th):
        for f in s.f:
            teile = []
            mitte = norm(th + s.um)
            for l, art in ringe(f.g):
                n = max(4, int(l.length / 0.7))
                pts, sicht = [], 0
                for i in range(n + (not art)):
                    p = l.interpolate(i / n, normalized=True)
                    rr = s.r or math.sqrt(max(R * R - min(p.y, 14) ** 2, 30))
                    a = math.degrees(math.asin(max(-1, min(1, p.x / rr)))) + mitte
                    if abs(a) < 90:
                        sicht += 1
                    elif not art:
                        pts.append(None)
                        continue
                    a = seite(a, mitte)
                    q = min(1, max(0, (a * (1 if sn(th) >= 0 else -1) - 50) / 40)) if s.offen else 0
                    pts.append((rr * sn(a) * (1 - 0.3 * abs(sn(th)) * (1 - 1.4 * q) if s.zug else 1), p.y))
                if sicht < (n * 0.12 if art else 3):
                    continue
                if art < 0:
                    teile = [U(*teile).difference(Polygon(pts).buffer(0))]
                elif art:
                    teile.append(Polygon(pts).buffer(0))
                else:
                    zug = []
                    for p in pts + [None]:
                        if p:
                            zug.append(p)
                        else:
                            if len(zug) > 1 and LineString(zug).length > min(2.6, 0.6 * l.length):
                                teile.append(LineString(zug))
                            zug = []
            if teile:
                yield 100, Form(U(*teile), f.fuell, f.strich, f.hart, f.farbe, f.rund)


class Gestell:
    """Brille aus starren Gläsern (Auftraggeber, 28. 12. 2026): Ein Glas ist eine feste Scheibe vor dem Gesicht. Es
    verformt sich nicht mit der Rundung des Kopfs, sondern wird zur Seite nur schmaler; im Profil steht allein das nahe
    Glas vor dem Gesicht. Steg und Bügel sind gerade Stücke dazwischen.

    formen: Zeichnung der Vorderansicht; was links der Mitte liegt, gehört zum linken Glas. y: Höhe der Bügel"""

    VOR, WOELB, SCHMAL = 15.6, 0.2, 1.9

    def __init__(s, *formen, y=-3, w=2, auge=None):
        s.y, s.w, s.teile = y, w, []
        for f in formen:
            for g in getattr(f.g, "geoms", [f.g]):
                s.teile.append((1 if g.centroid.x > 0 else -1, g, f))
        x0, y0, x1, y1 = U(*[g for q, g, _ in s.teile if q > 0]).bounds
        s.cx, s.rx, s.auge, s.frei = (x0 + x1) / 2, (x1 - x0) / 2, (y0 + y1) / 2 if auge is None else auge, auge is not None
        s.dunkel = any(f.fuell == INK and g.area > 40 for _, g, f in s.teile)  # Sonnenbrille: kein Auge zu sehen

    def glaeser(s, th):
        """Sichtbare Gläser von hinten nach vorn: (Seite, Mitte x, Streckung quer)."""
        t, aus = math.radians(th), []
        for q in (-1, 1):
            tief = s.VOR * math.cos(t) - q * s.cx * math.sin(t)
            quer = math.cos(t + q * s.WOELB)
            quer = math.copysign(max(abs(quer), s.SCHMAL / s.rx), quer if abs(quer) > 0.05 else q)
            if math.cos(t) > -0.55:  # von schräg hinten verdeckt der Kopf die Gläser
                aus.append((tief, q, q * s.cx * math.cos(t) + s.VOR * math.sin(t), quer))
        aus.sort()
        return [a[1:] for a in (aus[-1:] if abs(math.sin(t)) > 0.9 else aus)]

    def augen(s, th):
        """Platz der Augen: (x, y, halbe Breite) von links nach rechts. Im Profil liegt das Auge hinter dem Glas."""
        if math.cos(math.radians(th)) < -0.2:
            return []
        n = math.sin(math.radians(th))
        rand = 11.8 if s.frei else 99  # über einer Lesebrille bleibt das Auge auf dem Kopf
        rueck = 4.6 * math.copysign(1, n) if abs(n) > 0.9 else 0
        return sorted((max(-rand, min(rand, x - rueck)), s.auge, 1.5 if rueck else min(2.35, s.rx * abs(quer) * 0.48)) for _, x, quer in s.glaeser(th))

    def __call__(s, th):
        g = s.glaeser(th)
        if not g:
            return
        t, yb = math.radians(th), s.y
        zug = lambda *p: linien(LineString(p), w=s.w)  # noqa: E731
        rand = lambda q, x, quer, a: (x + a * s.rx * abs(quer), yb)  # noqa: E731
        if abs(math.sin(t)) > 0.2:
            f = math.copysign(1, math.sin(t))
            yield 100, zug(rand(*g[-1], -f * 0.92), (-f * 14.6 * abs(math.cos(t)), yb - 0.7))
        else:
            for e in g:
                yield 100, zug(rand(*e, e[0] * 0.92), (e[0] * 15.2, yb - 0.5))
        if len(g) > 1:
            a, b = sorted(g, key=lambda e: e[1])
            xa, xb = a[1] + s.rx * abs(a[2]), b[1] - s.rx * abs(b[2])
            if xb - xa > 0.3:
                yield 100, zug((xa, yb + 0.6), ((xa + xb) / 2, yb), (xb, yb + 0.6))
        for q, x, quer in g:
            for seite_, g_, f in s.teile:
                if seite_ == q:
                    h = affinity.translate(affinity.scale(g_, abs(quer), 1, origin=(q * s.cx, 0)), x - q * s.cx, 0)
                    yield 100, Form(h, f.fuell, f.strich, f.hart, f.farbe, f.rund)


class Scheibe:
    """Krempe: ein flacher Ring um den Kopf, leicht von oben gesehen."""

    def __init__(s, y, r, ry, fuell=WEISS, vor=0):
        s.y, s.r, s.ry, s.f, s.v = y, r, ry, fuell, vor

    def __call__(s, th):
        yield 101, Form(C(s.v * sn(th), s.y, s.r, s.ry), s.f, 2.5)


class Grat:
    """Steg über einen Helm von vorn nach hinten: ein Band der Breite 2 b, das hoch über der Hülle r(y) steht.
    Von vorn ist es ein schmaler Streifen, im Profil nur der leicht erhöhte Umriss."""

    def __init__(s, r, unten, oben, b=2.4, hoch=2.4, fuell=WEISS, strich=2.2):
        n, halb = 18, []
        for i in range(n + 1):
            y = unten + (oben + 0.02 - unten) * math.sin(math.pi / 2 * i / n)
            halb.append((y, r(y)))
        s.linie = halb + [(y, -z_) for y, z_ in halb[-2::-1]]
        s.b, s.h, s.f, s.w, s.mitte = b, hoch, fuell, strich, (unten + oben) / 2 + 3

    def __call__(s, th):
        teile = []
        aussen = []
        for i, (y, z_) in enumerate(s.linie):
            q = math.hypot(y - s.mitte, z_) or 1
            h = s.h * min(1, min(i, len(s.linie) - 1 - i) / 6)  # läuft am Rand in die Hülle aus
            aussen.append((y + (y - s.mitte) / q * h, z_ + z_ / q * h))
        for i in range(len(s.linie) - 1):
            ecken = [
                dreh((x, y, z_), th)
                for y, z_ in (s.linie[i], s.linie[i + 1], aussen[i], aussen[i + 1])
                for x in (-s.b, s.b)
            ]
            if sum(p[2] for p in ecken) / 8 > -s.b - 0.1:
                teile.append(MultiPoint([p[:2] for p in ecken]).convex_hull.buffer(0.05))
        if teile:
            yield 100, Form(U(*teile).buffer(0.3).buffer(-0.3), s.f, s.w)


class Wolke:
    """Viele Kugeln als eine Form (Locken, Kranz, Kochmütze); krause zeichnet je Kugel einen Bogen.
    ganz: Was hinter dem Kopf hervorsteht, gehört zur selben Form, statt mit eigenem Rand daneben zu liegen."""

    def __init__(s, *b, fuell=INK, strich=0.6, krause=None, ganz=False):
        s.b, s.f, s.w, s.k, s.ganz = b, fuell, strich, krause, ganz

    def __call__(s, th):
        q = [(dreh(b[:3], th), b[3]) for b in s.b]
        if s.ganz:
            vorn, hinten = (U(Point(), *[C(p[0], p[1], r) for p, r in q if (p[2] >= -0.01) == v]) for v in (1, 0))
            yield 1, Form(U(vorn, hinten.difference(C(0, 0, R))).buffer(0.4).buffer(-0.4), s.f, s.w)
            return
        for v in (0, 1):
            t = [(p, r) for p, r in q if (p[2] >= -0.01) == v]
            if t:
                yield v * 2 - 1, Form(U(*[C(p[0], p[1], r) for p, r in t]).buffer(0.4).buffer(-0.4), s.f, s.w)
        if s.k:
            t = [
                L((p[0] - r * 0.45, p[1] + r * 0.2), (p[0], p[1] - r * 0.35), (p[0] + r * 0.45, p[1] + r * 0.2))
                for p, r in q
                if p[2] > r * 0.8
            ]
            if t:
                yield 1, linien(*t, w=1.6, farbe=s.k)


class Rille:
    """Linien auf einer Hülle: je Linie Punkte (Winkel, Höhe)."""

    def __init__(s, *l, r=None, w=1.6, farbe=INK, mitte=None, sicht=84):
        s.l, s.r, s.w, s.fa, s.mi = l, r or (lambda y: R), w, farbe, mitte or (lambda y: 0)
        s.sicht = sicht  # so weit zur Seite steht eine Linie noch; am Rand drängen sich Linien gleichen Abstands

    def __call__(s, th):
        teile = []
        for l in s.l:
            zug = []
            for a, y in [*KO.kurve([tuple(map(float, p)) for p in l], 8), (None, 0)]:
                if a is not None and abs(norm(a + th)) < s.sicht:
                    zug.append((s.r(y) * sn(a + th) + s.mi(y) * sn(th), y))
                else:
                    if len(zug) > 2:
                        teile.append(LineString(zug))
                    zug = []
        if teile:
            yield 100, linien(*teile, w=s.w, farbe=s.fa)


class Platte:
    """Eine ebene Fläche im Raum (Schirm, Schleife), leicht von oben gesehen."""

    def __init__(s, *p, fuell=INK, strich=0.6, kipp=0.16, weich=True):
        s.p, s.f, s.w, s.k, s.we = p, fuell, strich, kipp, weich

    def __call__(s, th):
        q = [dreh(p, th) for p in s.p]
        z = sum(p[2] for p in q) / len(q)
        g = [(x, y + s.k * z_) for x, y, z_ in q]
        f = (G(*g) if s.we else V(*g)).buffer(0.7)
        yield (99 if z > -1 else -98), Form(f, s.f, s.w)


class Kappe:
    """Ein Kugelausschnitt um die Achse (Winkel, Höhe über dem Horizont), halbe Öffnung in Grad."""

    def __init__(s, a, h, weit, r=17.4, fuell=INK, strich=0.6):
        s.a, s.h, s.o, s.r, s.f, s.w = a, h, weit, r, fuell, strich

    def __call__(s, th):
        ax = (cs(s.h) * sn(s.a), -sn(s.h), cs(s.h) * cs(s.a))
        u = (cs(s.a), 0, -sn(s.a))
        w = (ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0])
        pts = []
        for o in range(0, int(s.o) + 1, 4):
            for t in range(0, 360, 10):
                p = [s.r * (cs(o) * ax[i] + sn(o) * (cs(t) * u[i] + sn(t) * w[i])) for i in range(3)]
                q = dreh(p, th)
                if q[2] > 0:
                    pts.append(q[:2])
        if len(pts) > 5:
            from shapely.geometry import MultiPoint

            yield 99, Form(MultiPoint(pts).convex_hull, s.f, s.w)


# ── Körper ──────────────────────────────────────────────────────────────────
class Koerper:
    """Was Kleidung vom Körper braucht: Umriss, Arme, Beine und Zonen. y zählt wie an der stehenden
    Grundfigur; Hüpfen, Sitzen und lange Beine (hoch) verschieben den Rumpf."""

    def __init__(s, schl, form):
        s.form, s.S, s.kopf, s.th = form, form["flaeche"], form["kopf"], schl[0]
        s.sitzt = bool(schl[7]) if len(schl) > 7 else False
        heb = schl[6] if len(schl) > 6 else 0
        d = KO.SCHULTER[1] - SCHULTER_Z
        s.heb = heb + d
        th = s.th
        s.prof = [(z - d, w, v, r) for z, w, v, r in KO.kurve(KO.RUMPF, 6)]
        li, re_ = [], []
        for z, w, v, r in s.prof:
            li.append((-math.hypot(w * cs(th), (r if sn(th) > 0 else v) * sn(th)), -(z + s.heb)))
            re_.append((math.hypot(w * cs(th), (v if sn(th) > 0 else r) * sn(th)), -(z + s.heb)))
        s.leib = Polygon(li + re_[::-1]).buffer(0)
        s.beine = []
        for pts in schl[2]:
            pp = [KO.punkt(th, *p) for p in pts]
            lin = KO._dicht(schl[5](tuple(p for p, _ in pp), th))
            fx, fy = lin[-1]
            schuh = Polygon([(fx + x, fy + y) for x, y in schl[4](th)]).buffer(1.5)
            ohne = KO.ohne_fuss(pts)  # auf dem Stuhl von hinten endet das Bein am Knie
            ganz = KO._schlauch(lin, KO.BEIN_R[: len(KO.BEIN_R) // 2 + 1]) if ohne else U(KO._schlauch(lin, KO.BEIN_R), schuh)
            s.beine.append(dict(lin=LineString(lin), schuh=schuh, ganz=ganz, tiefe=pp[-1][1], ohne=ohne))
            s.leib = U(s.leib, ganz)
        s.arme = {}
        for a, h in zip(schl[1], (-1, 1)):
            g = KO._loese(a, h, th)
            pp = [KO.punkt(th, h * x, v / KO.EINHEIT, z + heb) for x, v, z in (g["S"], g["E"], g["T"])]
            xy = [p for p, _ in pp]
            lin = KO._dicht(KO._ellbogen(xy))
            hand = KO._faeustling(lin, g["hand"], g["daumen"])
            vorarm = U(KO.unterarm(lin, xy[1]), hand)
            lage = KO.lage_im_bild(schl[3](g["lage"], xy, [t for _, t in pp], s.kopf, th), th, xy, s.kopf, s.sitzt)
            s.arme[h] = dict(
                lage=lage,
                lin=lin,
                xy=xy,
                hand=hand,
                vorarm=vorarm,
                ganz=U(vorarm, KO._schlauch(lin, KO.ARM_R).difference(s.leib)) if lage == "kreuzt" else KO._schlauch(lin, KO.ARM_R).union(hand),
                vorn=lage != "hinten",
            )
        # frei: Arme vor dem Körper unterhalb der Achsel; hoch: erhobene Unterarme vor dem Körper;
        # fern: was von den Armen dahinter übersteht
        vorn = [a for a in s.arme.values() if a["vorn"]]
        s.hoch = U(Point(), *[a["vorarm"] for a in vorn if a["xy"][2][1] < a["xy"][0][1] + 16]).buffer(0.1)
        s.hals = Point().buffer(0)
        s.gehoben = U(
            Point(),
            *[
                a["ganz"] if a["vorn"] else a["ganz"].difference(s.leib)
                for a in s.arme.values()
                if a["xy"][2][1] < a["xy"][0][1] + 8
            ],
        )
        s.frei = U(Point(), *[U(a["ganz"].difference(Point(*a["xy"][0]).buffer(9.5)), a["vorarm"]) for a in vorn])
        s.fern = U(Point(), *[a["ganz"].buffer(0.8).difference(s.leib) for a in s.arme.values() if not a["vorn"]])

    def arm_frei(s):
        return U(s.frei, s.fern)

    def nur(s, h, was):
        """Von einer Form am Arm h, was der Körper nicht verdeckt."""
        return was if s.arme[h]["vorn"] else was.difference(s.leib)

    # Beine: gemessen vom Fuß das Bein hinauf, damit die Zone Gehen, Sitzen und Hüpfen mitmacht
    def bein_ende(s, i, oben, nur=False):
        """Fuß und Schienbein des Beins i bis zur Höhe oben (y an der stehenden Figur)."""
        b = s.beine[i]
        if b["ohne"]:
            return Polygon()
        l = b["lin"]
        lang = max(-oben - 2, 0.6)
        ende = [l.interpolate(max(l.length - lang + j * lang / 8, 0)) for j in range(9)]
        g = U(
            LineString(ende).buffer(12, cap_style="flat").intersection(U(b["ganz"].buffer(2))), b["schuh"].buffer(1.4)
        )
        if oben > -7:  # nur ein Teil des Schuhs
            g = g.intersection(box(-90, l.coords[-1][1] + oben + 2, 90, 90))
        n = s.beine[1 - i]
        if n["tiefe"] > b["tiefe"] + 0.05:
            g = g.difference(n["ganz"].buffer(0.6))
        return g.intersection(s.S).difference(s.frei)

    def fuesse(s, oben=-8.5):
        return U(*[s.bein_ende(i, oben) for i in (0, 1)])

    def bein_naht(s, oben):
        """Quer über beide Beine in der Höhe oben."""
        out = []
        for i, b in enumerate(s.beine):
            if b["ohne"]:
                continue
            l = b["lin"]
            if oben > -7:
                y = l.coords[-1][1] + oben + 2
                q = LineString([(-90, y), (90, y)]).intersection(b["schuh"].union(b["ganz"]))
            else:
                a = max(l.length + oben + 2, 0.5)
                p, n = l.interpolate(a - 0.4), l.interpolate(a + 0.4)
                q = math.dist((p.x, p.y), (n.x, n.y)) or 1
                ux, uy = (n.x - p.x) / q, (n.y - p.y) / q
                q = LineString([(p.x - uy * 12, p.y + ux * 12), (p.x + uy * 12, p.y - ux * 12)]).intersection(
                    b["ganz"].buffer(1)
                )
            n = s.beine[1 - i]
            if n["tiefe"] > b["tiefe"] + 0.05:
                q = q.difference(n["ganz"].buffer(0.6))
            out.append(q)
        return U(*out).intersection(s.S).difference(s.arm_frei())

    def rumpf(s, oben, unten):
        """Körperband zwischen zwei Höhen, ohne die Arme davor; unterhalb der Hüfte folgt es den Beinen."""
        g = s.S.difference(s.arm_frei())
        if unten <= -23:
            return g.intersection(box(-60, oben - s.heb, 60, unten - s.heb))
        return g.intersection(box(-90, oben - s.heb, 90, 90)).difference(s.fuesse(unten))

    def quer(s, y):
        """Eine Naht quer über den Körper."""
        if y > -23:
            return s.bein_naht(y)
        return LineString([(-60, y - s.heb), (60, y - s.heb)]).intersection(s.S.difference(s.arm_frei()))

    def _aermel(s, a, bis):
        n = len(a["lin"])
        m = max(2, int(n * bis))
        g = (
            LineString(a["lin"][:m])
            .buffer(8.5, cap_style="flat")
            .union(Point(*a["lin"][0]).buffer(9))
            .intersection(a["ganz"].buffer(1.2))
        )
        if bis < 0.85:  # der Unterarm vor dem Oberarm trägt keinen kurzen Ärmel
            g = g.difference(U(LineString(a["lin"][m - 1 :]).buffer(5.2, cap_style="flat"), a["hand"]))
        if bis > 0.85:
            (x0, y0), (x1, y1) = a["lin"][m - 2], a["lin"][m - 1]
            q = math.dist((x0, y0), (x1, y1)) or 1
            weit = LineString([(x1, y1), (x1 + (x1 - x0) / q * 30, y1 + (y1 - y0) / q * 30)])
            g = g.difference(
                U(a["hand"].difference(LineString(a["lin"]).buffer(3.4)), weit.buffer(20, cap_style="flat"))
            )
        return g

    def aermel(s, bis):
        return U(*[s.nur(h, s._aermel(a, bis)) for h, a in s.arme.items()]).intersection(s.S)

    def saum(s, bis):
        t = []
        for h, a in s.arme.items():
            n = len(a["lin"])
            m = min(max(2, int(n * bis)), n - 1)
            (x0, y0), (x1, y1) = a["lin"][m - 1], a["lin"][m]
            q = math.dist((x0, y0), (x1, y1)) or 1
            ux, uy = (x1 - x0) / q, (y1 - y0) / q
            t.append(
                s.nur(
                    h,
                    LineString([(x1 - uy * 7.5, y1 + ux * 7.5), (x1 + uy * 7.5, y1 - ux * 7.5)]).intersection(
                        KO._schlauch(a["lin"], KO.ARM_R).buffer(0.6).intersection(a["ganz"].buffer(-0.2))
                    ),
                )
            )
        if bis < 0.85:  # am verkürzten Unterarm läge der kurze Ärmel auf der Hand
            t = [g for g, a in zip(t, s.arme.values()) if g.intersection(a["hand"]).length < 0.5 * g.length]
        return U(*[Point()] + [g for g in t if g.length > 4.5]).intersection(s.S)

    def haende(s):
        return U(
            *[
                s.nur(h, a["hand"].difference(LineString(a["lin"][:-3]).buffer(4)))
                for h, a in s.arme.items()
                if a["vorn"] or a["hand"].difference(s.leib).area > 6
            ]
        ).intersection(s.S)

    def _ring(s, hoehe, bis=True):
        """Sichtbare Linie um den Rumpf; hoehe(p, a): Höhe beim Winkel p am Körper (0 vorn) und a zum Betrachter."""
        out = []
        for a in range(-90, 91, 6):
            p = a - s.th
            y = hoehe(norm(p), a)
            z = max(20.1, min(74.9, -y))
            _, w, v, r = min(s.prof, key=lambda q: abs(q[0] - z))
            tief = math.hypot(w * cs(s.th), (v if a * sn(s.th) > 0 else r) * sn(s.th))
            out.append((tief * sn(a), y - s.heb))
        return s._bis_umriss(out) if bis else out

    def _rand(s, x, y, seite, durch=False):
        """Um wie viel ein Punkt einer Linie um den Hals nach außen rückt, damit er am Umriss liegt.
        durch: Liegt hinter dem Ansatz eines erhobenen Arms noch Schulter, zählt deren Umriss."""
        if abs(x) <= 1:
            return 1.0

        def strecke(weit, in_):
            g = LineString([(0, y), (seite * (abs(x) + weit), y)]).intersection(in_)
            t = [
                q
                for q in getattr(g, "geoms", [g])
                if q.geom_type == "LineString" and not q.is_empty and abs(q.coords[0][0]) < 0.5
            ]
            return abs(t[0].coords[-1][0]) if t else 0

        e = strecke(4.5, s.S.difference(s.gehoben.buffer(0.3)))
        if durch:
            w = strecke(8.5, s.S)
            arm = LineString([(seite * e, y), (seite * w, y)]).intersection(s.gehoben).length
            if e < w < abs(x) + 8.4 and arm < 0.8 * (w - e):
                e = w
        return max(1.0, e / abs(x))

    def _bis_umriss(s, p):
        """Der Hals der Figur ist weicher als das Profil des Rumpfs: Eine Linie um den Hals reicht auf beiden
        Seiten bis an den Umriss, sonst endet ein Kragen davor (Auftraggeber, 24. 12. 2026)."""
        kl, kr = s._rand(*min(p), -1), s._rand(*max(p), 1)
        return [(x * (kr if x > 0 else kl), y) for x, y in p]

    def _kehle(s, x, y, seite):
        """Das Ende einer Linie um den Hals, das neben einem erhobenen Arm frei auf dem Rumpf läge: Es rückt in
        die Kehle zwischen Hals und Schulter, die tiefste Stelle des Umrisses dort. So läuft die Linie von
        Umriss zu Umriss durch (Auftraggeber, 24. 12. 2026: „Linien durchgehend“)."""
        if s.gehoben.is_empty or s.S.exterior.distance(Point(x, y)) < 1.4 or s.gehoben.distance(Point(x, y)) > 3.5:
            return x, y
        ky, tief = s.kopf[1], None
        for i in range(8, int(2 * abs(x)) + 13):
            u = seite * i / 2
            g = LineString([(u, ky), (u, y + 4)]).intersection(s.S)
            t = sorted(q.coords[0][1] for q in getattr(g, "geoms", [g]) if q.geom_type == "LineString" and not q.is_empty)
            t = [v for v in t if v > ky + 0.5]  # der Kopf selbst zählt nicht
            if t and (tief is None or t[0] > tief[1]):
                tief = (u, t[0])
        return tief if tief and tief[1] < y else (x, y)

    def halsausschnitt(s, vorn=5, hinten=1.2, seit=-64, band=0, linie=True, spitz=False, naht=None, kragen=0):
        """Das Muster endet an einer geschwungenen Linie, darüber ist der Hals frei. spitz: zwei gerade
        Kanten bis zur Spitze vorn in der Mitte (Jacke), naht: von dort eine Linie hinab bis zu dieser Höhe.
        kragen: Hemdkragen, ein Linienzug von Umriss zu Umriss mit zwei Zipfeln, die so tief unter der Kerbe
        in der Mitte hängen."""

        # Schräg dreht sich der Ausschnitt nur halb mit dem Körper: Seine tiefste Stelle liegt dann zwischen Mitte
        # und Rand, und beide Enden stehen etwa gleich hoch. Ganz mitgedreht lief er als Band quer über die
        # Brust bis zur Achsel (Auftraggeber, 24. 12. 2026: „das sieht komisch aus“).
        def h(_, a):
            p = norm(a - s.th + 22.5 * sn(2 * s.th))
            return seit + (vorn if cs(p) > 0 else hinten) * cs(p) ** 2

        roh = s._ring(h, bis=False)

        def kurve(hoch=0):
            """Von Umriss zu Umriss über die tiefste Stelle, als Bogen: Die gerechnete Linie knickt am fernen
            Rand, wo der Hals schmaler wird, und endete an einem erhobenen Arm in Zacken."""
            q = [(x, y - hoch) for x, y in roh]
            (xl, yl), (xr, yr), (xt, yt) = q[0], q[-1], max(q, key=lambda t: t[1])
            kl, kr = s._rand(xl, yl, -1, True), s._rand(xr, yr, 1, True)
            xl, xr = xl * kl, xr * kr
            xt = min(max(xt * (xr / q[-1][0] if xt > 0 else xl / q[0][0]), xl), xr)
            (xl, yl), (xr, yr) = s._kehle(xl, yl, -1), s._kehle(xr, yr, 1)
            if kragen and cs(s.th) > -0.02:
                # Der Hemdkragen dreht sich ganz mit dem Körper, an seiner Kerbe hängen Knopfleiste und Krawatte:
                # Ende, Zipfel, Kerbe, Zipfel, Ende. Ein Zipfel am fernen Rand entfällt.
                def am_hals(x, y, grenze):  # ein Punkt der Vorderansicht auf dem Rumpf, wie in druck()
                    _, w, v, r = min(s.prof, key=lambda t: abs(t[0] - max(20.1, min(74.9, -y))))
                    u = max(-1, min(1, x / w))
                    if abs(math.degrees(math.asin(u)) + norm(s.th)) > grenze:
                        return None  # am fernen Rand entfällt der Zipfel, sonst liefe er als zweite Linie am Umriss
                    x = w * u * cs(s.th) + v * math.sqrt(1 - u * u) * sn(s.th)
                    return min(max(x, xl + 1.2), xr - 1.2), y - s.heb - hoch

                yk = seit + vorn
                mitte = [am_hals(x, y, g) for x, y, g in ((-5.5, yk + kragen, 62), (0, yk, 80), (5.5, yk + kragen, 62))]
                mitte = [m for m in mitte if m]
                return [(xl, yl), *mitte, (xr, yr)]
            anker = [(xl, yl), (xt, yt), (xr, yr)]
            if min(xt - xl, xr - xt) < 1.5:
                anker = [anker[0], anker[2]]
            if spitz:
                return anker
            out = []
            for k, ((x0, y0), (x1, y1)) in enumerate(zip(anker, anker[1:])):
                for i in range(25):
                    u = i / 24
                    v = u if len(anker) == 2 else (1 - (1 - u) ** 2 if k == 0 else u * u)  # Parabel um die Tiefe
                    out.append((x0 + (x1 - x0) * u, y0 + (y1 - y0) * v))
            return out

        p = kurve()
        # über den Enden der Linie ist Hals; ein erhobener Arm neben ihr behält sein Muster
        eng = Polygon([(p[0][0], -99), *p, (p[-1][0], -99)]).buffer(0)
        weit = Polygon([(p[0][0] - 9, p[0][1]), *p, (p[-1][0] + 9, p[-1][1]), (24, -99), (-24, -99)]).buffer(0)
        g = U(eng, weit.difference(s.gehoben.buffer(0.3))).intersection(s.S).difference(s.frei.buffer(0.2))
        s.hals = s.hals.union(g)  # hier trägt der Stoff kein Muster, auch nicht am Rand (_schichten)
        g = g.intersection(s.S.buffer(-0.7))
        out = [Form(g, WEISS, 0, hart=True)]
        if linie:
            q = [p] + ([kurve(band)] if band else [])
            if naht is not None and len(p) == 3:  # die Naht der Jacke folgt der Mitte des Körpers
                def mitte(y):
                    _, w, v, r = min(s.prof, key=lambda t: abs(t[0] - max(20.1, min(74.9, -y - s.heb))))
                    return math.hypot(w * cs(s.th), v * sn(s.th)) * sn(s.th)

                (xt, yt), n = p[1], 8
                q.append([(xt + mitte(y) - mitte(yt), y) for y in (yt + (naht - s.heb - yt) * i / n for i in range(n + 1))])
            out.append(
                linien(
                    *[LineString(l).intersection(s.S.difference(s.frei).buffer(0.6)).intersection(s.S) for l in q],
                    w=2.4 if not band else 2.1,
                )
            )
        return out

    def halsband(s, y0, y1, m=WEISS, w=2.5, durchhang=2.6, weit=0.3):
        """Kragen, Schal: ein Ring um den Hals, leicht von oben gesehen."""

        def kante(t):
            y = y0 + (y1 - y0) * t
            p = s._ring(lambda _, a: y)
            r = max(q[0] for q in p) + weit
            l = min(q[0] for q in p) - weit
            c, b = (r + l) / 2, (r - l) / 2
            return [(c + b * sn(a), y - s.heb + durchhang * cs(a)) for a in range(-90, 91, 6)]

        f = lambda a, b: Polygon(kante(a) + kante(b)[::-1]).buffer(0)
        eng = s.S.buffer(weit)  # der Kragen liegt am Hals an und steht nirgends ab
        ganz = f(0, 1).intersection(eng).buffer(-1.8).buffer(1.8).difference(s.hoch)
        return [
            *s.halsausschnitt(1.5, 1.5, seit=y1 - 1.5, linie=False),
            Form(ganz, m, 0),
            Form(ganz, "none", w),
        ]

    def druck(s, *formen, hinten=False):
        """Zeichnung der Vorderansicht (oder des Rückens) auf dem Rumpf."""
        th = s.th + (180 if hinten else 0)
        mitte = norm(th)
        out = []

        def tief(y):
            # zwischen den Stützstellen des Profils gemittelt: Mit der nächsten Stützstelle allein lief eine
            # gerade Kante (Krawatte, Naht) in kleinen Stufen
            z = max(20.1, min(74.9, -y))
            a, b = sorted(sorted(s.prof, key=lambda p: abs(p[0] - z))[:2])
            u = 0 if a[0] == b[0] else max(0, min(1, (z - a[0]) / (b[0] - a[0])))
            return tuple(p + (q - p) * u for p, q in zip(a[1:], b[1:]))

        sicht = s.S.difference(s.frei).buffer(-0.3)
        for f in formen:
            teile = []
            for g in getattr(f.g, "geoms", [f.g]):
                zu = g.geom_type == "Polygon"
                l = g.exterior if zu else g
                n = max(6, int(l.length / 0.8))
                pts, k = [], 0
                for i in range(n + (not zu)):
                    p = l.interpolate(i / n, normalized=True)
                    w, v, r = tief(p.y)
                    u = max(-1, min(1, p.x / w))
                    a = math.degrees(math.asin(u)) + mitte
                    if abs(a) < 90:
                        k += 1
                    elif not zu:
                        pts.append(None)
                        continue
                    a0 = seite(a, mitte) - th
                    pts.append((w * sn(a0) * cs(th) + v * cs(a0) * sn(th) if zu or abs(a) < 90 else None, p.y - s.heb))
                if k < (n * 0.3 if zu else 3):
                    continue
                if zu:
                    teile.append(Polygon(pts).buffer(0))
                else:
                    zug = []
                    for p in pts + [None]:
                        if p:
                            zug.append(p)
                        else:
                            if len(zug) > 1 and LineString(zug).length > min(2.6, 0.6 * l.length):
                                teile.append(LineString(zug))
                            zug = []
            if not teile:
                continue
            if abs(sn(th)) > 0.5:
                # Von der Seite liefe eine Zeichnung als zweite Linie am Umriss entlang: Sie endet davor
                profil = abs(cs(th)) < 0.1
                eng, spitz = s.S.buffer(-2.2 if profil else -1.5), 1.1  # schmaler als der Strich breit ist: zwei Linien aneinander
                if f.fuell == INK and not f.strich:  # Knöpfe stehen ganz im Bild oder gar nicht
                    # auch kein schmaler Rest einer Fläche am fernen Rand (Hosenträger)
                    breit = lambda t: t.area <= 6 or 2 * t.area / t.length > 1.5
                    teile = [
                        t
                        for t in teile
                        if breit(t) and (eng.contains(t) or (t.area > 14 and t.intersection(eng).area > 0.5 * t.area))
                    ]
                elif f.strich:
                    teile = [t.intersection(eng) for t in teile]
                    if f.fuell != "none":
                        teile = [t.buffer(-spitz).buffer(spitz) for t in teile]
                        teile = [max(getattr(t, "geoms", [t]), key=lambda q: q.area) for t in teile if t.area]
                        # kein Rest eines Kragens und kein schmaler Streifen am Rand: Das wären viele kleine Teile
                        teile = [t for t in teile if t.area > 14 and not t.buffer(-1.5).is_empty]
                    elif profil:
                        teile = [U(Point(), *[q for q in getattr(t, "geoms", [t]) if q.length > 9]) for t in teile]
                elif f.fuell == WEISS and profil:
                    teile = [t.buffer(1.4) for t in teile]
                teile = [t for t in teile if t.length > 0]
                if not teile:
                    continue
            g = U(*teile).intersection(sicht)
            if f.fuell != "none" and f.strich:
                out += [
                    Form(g, f.fuell, 0, hart=True),
                    Form(U(*[t.boundary for t in teile]).intersection(sicht), "none", f.strich, hart=True),
                ]
            else:
                out.append(Form(g, f.fuell, f.strich, True, f.farbe, f.rund))
        return out
