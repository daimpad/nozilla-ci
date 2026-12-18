#!/usr/bin/env python3
"""Verfeinerte Fabelwesen (Zeichnungen der Fassungen „verfeinert“, 18.12.2026).

Jedes Wesen behält Pose, Eigenschaft, Glubschaugen und getrennte Teile aus scripts/build-wesen.py.
Verfeinert wird die Form: Glieder laufen spitz zu und haben Gelenke, Fell und Federn haben Zotteln und
Spitzen statt runder Buckel, Hände und Füße haben Finger, Zehen, Krallen, Köpfe haben Schnauze, Wulst
und Kamm. Strich, Farben und die eine grüne Stelle bleiben CI.

Modul ohne Aufruf; benutzt von fassungen.py (geänderte Zeichnungen in verfeinert_neu.py).
"""
import importlib.util
import math
import os
import random
import sys

CI = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_spec = importlib.util.spec_from_file_location("build_wesen", os.path.join(CI, "scripts", "build-wesen.py"))
WS = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(WS)

INK, FL, SIG, PAPIER = WS.INK, WS.FL, WS.SIG, WS.PAPIER
UMRISS, FEIN = WS.UMRISS, WS.FEIN
f = WS.f
flaeche, linie, kreis, pupille, eckig = WS.flaeche, WS.linie, WS.kreis, WS.pupille, WS.eckig
glubsch, lid, glanz, froh_auge, rahmen = WS.glubsch, WS.lid, WS.glanz, WS.froh_auge, WS.rahmen
wechsel, zeichen, ruhig, regt = WS.wechsel, WS.zeichen, WS.ruhig, WS.regt
kreis_pfad, roehre = WS.kreis_pfad, WS.roehre


# ── Geometrie ────────────────────────────────────────────────────────────────

def pt(p):
    return f"{f(p[0])},{f(p[1])}"


def mitte(a, b, t=0.5):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def dreh(p, c, grad):
    a = math.radians(grad)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a)) + tuple(p[2:])


def drehe(pts, c, grad):
    return [dreh(p, c, grad) for p in pts]


def spiegel(pts):
    return [(-p[0], p[1]) + tuple(p[2:]) for p in pts][::-1]


def schiebe(pts, dx, dy):
    return [(p[0] + dx, p[1] + dy) + tuple(p[2:]) for p in pts]


def bez(p0, p1, p2, p3, t):
    u = 1 - t
    return (u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
            u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1])


def form(pts, zu=True):
    """Pfad durch Stützpunkte: runde Punkte werden zu weichen Bögen (quadratische B-Spline durch die
    Kantenmitten), Punkte mit drittem Wert "e" bleiben Ecken. Nur M, L, Q, Z (build-kamera liest es)."""
    n = len(pts)
    ecke = [len(p) > 2 and p[2] == "e" for p in pts]
    P = [(p[0], p[1]) for p in pts]
    if not zu:
        d = f"M{pt(P[0])}"
        for i in range(1, n - 1):
            nach = mitte(P[i], P[i + 1]) if i < n - 2 or not ecke[n - 1] else P[i + 1]
            if ecke[i]:
                d += f" L{pt(P[i])}"
            else:
                if ecke[i - 1] or i == 1:
                    d += f" L{pt(mitte(P[i - 1], P[i]))}" if i > 1 else ""
                d += f" Q{pt(P[i])} {pt(mitte(P[i], P[i + 1]) if i < n - 2 else P[i + 1])}"
        if ecke[n - 2] or n == 2:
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


def kurve(segmente, n=10):
    """Punkte auf einer Kette kubischer Bézierkurven [(p0, p1, p2, p3), (p3, …), …]."""
    pts = []
    for k, (a, b, c, d) in enumerate(segmente):
        for i in range(0 if k == 0 else 1, n + 1):
            pts.append(bez(a, b, c, d, i / n))
    return pts


def glied(mittellinie, w0, w1, bauch=0.0, spitz=False, anfang_rund=False):
    """Glied, das von w0 auf w1 zuläuft, entlang einer Mittellinie (Punkte). bauch: Muskel in der
    Mitte (Anteil von w0), spitz: endet in einer Spitze statt rund. Gibt Umrisspunkte für form()."""
    n = len(mittellinie)
    links, rechts = [], []
    for i, p in enumerate(mittellinie):
        t = i / (n - 1)
        a, b = mittellinie[max(i - 1, 0)], mittellinie[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        w = (w0 + (w1 - w0) * t + bauch * w0 * math.sin(math.pi * t)) / 2
        if spitz:
            w *= min(1.0, (1 - t) * 3.2)
        links.append((p[0] + nx * w, p[1] + ny * w))
        rechts.append((p[0] - nx * w, p[1] - ny * w))
    # Kappe am Ende
    e, v = mittellinie[-1], mittellinie[-2]
    dx, dy = e[0] - v[0], e[1] - v[1]
    l = math.hypot(dx, dy) or 1
    ux, uy = dx / l, dy / l
    if spitz:
        kappe = [(e[0] + ux * 1.2, e[1] + uy * 1.2, "e")]
    else:
        r = w1 / 2
        kappe = [(e[0] + ux * r * 1.1 - uy * r * 0.7, e[1] + uy * r * 1.1 + ux * r * 0.7),
                 (e[0] + ux * r * 1.1 + uy * r * 0.7, e[1] + uy * r * 1.1 - ux * r * 0.7)]
    s0 = mittellinie[0]
    dx, dy = mittellinie[1][0] - s0[0], mittellinie[1][1] - s0[1]
    l = math.hypot(dx, dy) or 1
    if anfang_rund:
        r = w0 / 2
        anfang = [(s0[0] - dx / l * r * 1.1, s0[1] - dy / l * r * 1.1)]
        rechts_e, links_e = rechts[::-1], links
        return links_e[:1] + links[1:-1] + [links[-1]] + kappe + rechts_e[:-1] + [rechts_e[-1]] + anfang
    links[0] = links[0] + ("e",)
    rechts[0] = rechts[0] + ("e",)
    return links + kappe + rechts[::-1]


def zotteln(umriss, tiefe, lehne=0.35, seed=1, varianz=0.35, spitz=True):
    """Fellrand: zwischen je zwei Punkten des Umrisses (im Uhrzeigersinn) eine Zottel, die nach außen
    zeigt und leicht in Umlaufrichtung lehnt. Tiefe schwankt leicht, damit es gewachsen aussieht."""
    rnd = random.Random(seed)
    cx = sum(p[0] for p in umriss) / len(umriss)
    cy = sum(p[1] for p in umriss) / len(umriss)
    out = []
    n = len(umriss)
    for i in range(n):
        a, b = umriss[i], umriss[(i + 1) % n]
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy) or 1
        nx, ny = dy / l, -dx / l
        m = mitte(a, b)
        if (m[0] - cx) * nx + (m[1] - cy) * ny < 0:
            nx, ny = -nx, -ny
        t = tiefe * (1 + rnd.uniform(-varianz, varianz))
        spitze = (m[0] + nx * t + dx * lehne, m[1] + ny * t + dy * lehne)
        out.append((a[0], a[1], "e"))
        out.append((mitte(a, spitze, 0.5)[0] + nx * t * 0.22, mitte(a, spitze, 0.5)[1] + ny * t * 0.22))
        out.append((spitze[0], spitze[1], "e") if spitz else spitze)
        out.append((mitte(spitze, b, 0.55)[0] - nx * t * 0.05, mitte(spitze, b, 0.55)[1] - ny * t * 0.05))
    return out


def zacken(linie_pts, hoehe, seite=1, varianz=0.0, seed=3, lehne=0.0):
    """Zackenreihe (Kamm, Stacheln) entlang einer offenen Linie: Ecken an Fuß und Spitze."""
    rnd = random.Random(seed)
    out = []
    for i in range(len(linie_pts) - 1):
        a, b = linie_pts[i], linie_pts[i + 1]
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l * seite, dx / l * seite
        h = hoehe * (1 + rnd.uniform(-varianz, varianz))
        m = mitte(a, b)
        out.append((a[0], a[1], "e"))
        out.append((m[0] + nx * h + dx * lehne, m[1] + ny * h + dy * lehne, "e"))
    out.append((linie_pts[-1][0], linie_pts[-1][1], "e"))
    return out


def oval(cx, cy, rx, ry, n, start=-90, bis=270, form_=2.0):
    """Punkte auf einer Superellipse im Uhrzeigersinn (Bildschirm), start/bis in Grad."""
    pts = []
    for i in range(n):
        t = math.radians(start + (bis - start) * i / n)
        c, s = math.cos(t), math.sin(t)
        pts.append((cx + rx * math.copysign(abs(c) ** (2 / form_), c),
                    cy + ry * math.copysign(abs(s) ** (2 / form_), s)))
    return pts


def F(pts, fill=FL, w=UMRISS):
    """Fläche aus Stützpunkten."""
    return flaeche(form(pts), fill, w)


def L(pts, w=FEIN):
    """Offene Linie aus Stützpunkten."""
    return linie(form(pts, zu=False), w)


def tinte(d):
    return f'<path d="{d}" fill="{INK}" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/>'


def pfote(x, y, grad, b=8.0, l=8.0, n=3, krallen=False, daumen=False):
    """Hand oder Pfote vom Gelenk (x, y) in Richtung grad (0 = nach unten): Ballen mit n Fingern,
    feine Linien trennen die Finger, auf Wunsch spitze Krallen und ein abgespreizter Daumen."""
    rf = b / (2 * n)
    pts = [(-b / 2, 0, "e"), (-b * 0.58, l * 0.5)]
    trenn, kr = [], []
    for j in range(n):
        xj = -b / 2 + rf * (2 * j + 1)
        lj = l * (1 - 0.12 * abs(j - (n - 1) / 2))
        pts += [(xj - rf * 0.95, lj - rf * 0.2), (xj - rf * 0.8, lj + rf * 0.75), (xj + rf * 0.8, lj + rf * 0.75)]
        if j < n - 1:
            pts.append((xj + rf, lj - rf * 0.15, "e"))
            trenn.append([(xj + rf, lj - rf * 0.15), (xj + rf * 0.9, lj - rf * 1.6)])
        if krallen:
            kr.append([(xj - rf * 0.45, lj + rf * 0.95, "e"), (xj, lj + rf * 2.7, "e"), (xj + rf * 0.45, lj + rf * 0.95, "e")])
    pts += [(b * 0.58, l * 0.5), (b / 2, 0, "e")]
    if daumen:
        pts.insert(1, (-b * 0.75, l * 0.15))
        pts.insert(2, (-b * 1.05, l * 0.4))
        pts.insert(3, (-b * 0.7, l * 0.62, "e"))
    tr = lambda q: [dreh((x + p[0], y + p[1]) + tuple(p[2:]), (x, y), grad) for p in q]
    s = ""
    for k in kr:
        s += F(tr(k), FL, 1.6)
    s += F(tr(pts))
    for t_ in trenn:
        s += L(tr(t_), 1.4)
    return s


def zehenfuss(x, y, b=12.0, h=6.0, n=3, richtung=0.0):
    """Fuß von vorn auf dem Boden: flacher Ballen, Zehen als Bögen nach vorn (richtung kippt)."""
    rf = b / (2 * n)
    pts = [(x - b / 2 + richtung, y - h, "e")]
    pts.append((x - b / 2 - 1.2, y - h * 0.3))
    for j in range(n):
        xj = x - b / 2 + rf * (2 * j + 1)
        pts += [(xj - rf * 0.95, y - 0.6), (xj - rf * 0.6, y + 0.9), (xj + rf * 0.6, y + 0.9)]
        if j < n - 1:
            pts.append((xj + rf, y - 0.8, "e"))
    pts += [(x + b / 2 + 1.2, y - h * 0.3), (x + b / 2 + richtung, y - h, "e")]
    s = F(pts)
    for j in range(n - 1):
        xj = x - b / 2 + rf * (2 * j + 2)
        s += L([(xj, y - 0.8), (xj, y - 2.6)], 1.3)
    return s


def vogelfuss(x, y, b=7.0, hinten=True):
    """Vogelfuß von vorn: drei Zehen auf dem Boden, Krallen als kurze Spitzen."""
    s = linie(f"M{f(x - b)},{f(y)} L{f(x)},{f(y - 3)} L{f(x + b)},{f(y)} M{f(x)},{f(y - 3)} L{f(x + b * 0.15)},{f(y + 1)}", 2.2)
    return s


def strahl(cx, cy, r0, r1, grad, w=2.2):
    a = math.radians(grad)
    return linie(f"M{f(cx + math.cos(a) * r0)},{f(cy + math.sin(a) * r0)} L{f(cx + math.cos(a) * r1)},{f(cy + math.sin(a) * r1)}", w)


def schuppen(mitte_pts, r, w=1.4):
    """Feine Schuppen-, Feder- oder Fellbögen (offen nach oben) an den gegebenen Punkten."""
    s = ""
    for (x, y) in mitte_pts:
        s += linie(f"M{f(x - r)},{f(y - r * 0.3)} Q{f(x)},{f(y + r * 0.9)} {f(x + r)},{f(y - r * 0.3)}", w)
    return s


def blatt(x, y, grad, l=12.0, b=7.0, ader=True):
    """Spitzes Blatt vom Stiel (x, y) in Richtung grad (0 = nach oben)."""
    pts = [(0, 0, "e"), (b * 0.5, -l * 0.35), (b * 0.35, -l * 0.78), (0, -l, "e"), (-b * 0.35, -l * 0.78), (-b * 0.5, -l * 0.35)]
    pts = [dreh((x + p[0], y + p[1]) + tuple(p[2:]), (x, y), grad) for p in pts]
    s = F(pts, FL, 2.0)
    if ader:
        a, e = dreh((x, y - l * 0.15), (x, y), grad), dreh((x, y - l * 0.7), (x, y), grad)
        s += L([a, e], 1.3)
    return s


def feder(x, y, grad, l, b, schaft=True, w=UMRISS):
    """Einzelne Feder vom Kiel (x, y) in Richtung grad (0 = nach oben): spitz, leicht gebogen."""
    pts = [(-b * 0.25, 0, "e"), (-b * 0.55, -l * 0.4), (-b * 0.3, -l * 0.85), (0.6, -l, "e"), (b * 0.5, -l * 0.6), (b * 0.3, -l * 0.2), (b * 0.25, 0, "e")]
    pts = [dreh((x + p[0], y + p[1]) + tuple(p[2:]), (x, y), grad) for p in pts]
    s = F(pts, FL, w)
    if schaft:
        s += L([dreh((x, y - l * 0.1), (x, y), grad), dreh((x + 0.2, y - l * 0.75), (x, y), grad)], 1.2)
    return s


def flicken(pts, r=2.6, w=1.4):
    """Fellstriche: je zwei kurze, leicht gebogene Striche nebeneinander (x, y, Richtung in Grad)."""
    s = ""
    for (x, y, grad) in pts:
        for dx in (-r * 0.45, r * 0.45):
            a = dreh((x + dx, y - r), (x, y), grad)
            m = dreh((x + dx + r * 0.35, y), (x, y), grad)
            e = dreh((x + dx, y + r), (x, y), grad)
            s += linie(f"M{pt(a)} Q{pt(m)} {pt(e)}", w)
    return s


# ── Die Wesen, verfeinert ────────────────────────────────────────────────────

def echse(gruen=False):
    """Leichtsinn: winkt sorglos, schielt, Zunge raus. Gecko-Füße mit Haftballen, Schwanz läuft spitz zu,
    Kamm aus Zacken statt Kugeln, Augen in Höckern."""
    s = ""
    # Schwanz: dick am Körper, eingerollt, spitz
    schwanz = kurve([((-6, -12), (-20, -7), (-36, -4), (-45, -17)),
                     ((-45, -17), (-52, -28), (-43, -40), (-34, -36)),
                     ((-34, -36), (-28, -33), (-31, -26), (-36, -28))], 8)
    s += F(glied(schwanz, 11, 1.2, spitz=True))
    s += L([(-30, -9), (-40, -11), (-46, -20)], 1.3)
    # Beine gehockt, Füße mit gespreizten Zehen und Haftballen
    for sx in (-1, 1):
        bein = kurve([((sx * 6, -13), (sx * 14, -16), (sx * 18, -9), (sx * 15, -3))], 8)
        s += F(glied(bein, 9, 5.5, bauch=0.2))
        for zx, zy in ((-9, -2), (-5, 1.2), (1, 1.4)):
            ex, ey = sx * 15 + sx * zx * 0.95, zy - 1
            s += linie(f"M{f(sx * 15)},-3 L{f(ex)},{f(ey)}", 2.4) + kreis(ex, ey, 1.9, FL, 1.6)
    body = SIG if gruen else FL
    s += F([(-6, -31), (-12, -25), (-14, -13), (-10, -4.5), (0, -3), (10, -4.5), (14, -13), (12, -25), (6, -31), (0, -33)], body)
    # Ärmchen: links hängt, rechts winkt mit gespreizten Fingern
    arm_l = kurve([((-9, -25), (-15, -22), (-19, -17), (-19, -12))], 6)
    s += F(glied(arm_l, 6, 4.2)) + pfote(-19, -11.5, 12, 6.5, 5, 3)
    arm_r = kurve([((9, -26), (22, -28), (32, -33), (36, -42))], 6)
    s += regt("arm", F(glied(arm_r, 6, 4.4)) + pfote(36.5, -43, 168, 9, 6.5, 4), drehen=(10, -24, -18))
    # Kamm: vier Zacken, wild verschieden hoch, hinter dem Kopf
    kamm = zacken([(-5, -72), (-2.5, -79), (0, -82), (2.5, -79), (5, -72)], 15, seite=1, varianz=0.35, seed=7, lehne=-0.3)
    s += F(kamm + [(5, -62, "e"), (-5, -62, "e")], FL)
    # Kopf: breit, flache Stirn, Kiefer kantig gerundet
    kopf = [(0, -66), (4, -73), (9, -80), (17, -83), (24, -79), (28, -70), (29.5, -60), (28, -50), (23, -41), (15, -34), (6, -31)]
    s += F(kopf + [(0, -30.5)] + spiegel(kopf)[:-1])
    s += kreis(-6, -60.5, 1.0, INK, 0) + kreis(20, -59, 1.0, INK, 0) + kreis(-21, -57, 0.9, INK, 0) + kreis(24, -52, 0.9, INK, 0)
    s += glubsch(-13, -67, 11, -0.2, 0.5, 0.52) + glubsch(13, -67, 11, 0.6, -0.3, 0.52)
    s += pupille(-3.5, -49, 1.1) + pupille(3.5, -49, 1.1)
    zunge = F([(2, -39, "e"), (2.5, -34), (1, -29.5, "e"), (4.5, -32, "e"), (7.5, -29, "e"), (7, -34), (8, -39, "e")], FL, 1.9)
    s += wechsel(zunge + L([(-18, -46), (-8, -39), (8, -39), (19, -47)], 2.2)
                 + L([(-20.5, -48.5), (-17.5, -45.5), (-19.5, -42.5)], 1.4) + L([(21.5, -49.5), (18.5, -46.5), (20.5, -43.5)], 1.4),
                 ruhig(0, -42, 7))
    return s, (-56, -96, 44, 2)


def yeti(gruen=False):
    """Das Unausgesprochene: riesig, zottelig, hält eine viel zu kleine Topfpflanze vor sich und pfeift."""
    s = ""
    koerper = oval(0, -76, 62, 64, 22, form_=2.3)
    s += F(zotteln(koerper, 9, lehne=0.22, seed=4), SIG if gruen else FL)
    s += flicken([(-30, -62, 8), (26, -54, -8), (40, -92, 4), (-42, -96, -4)], 3.2)
    s += zehenfuss(-30, 0, 28, 13, 4, -2) + zehenfuss(30, 0, 28, 13, 4, 2)
    for sx in (-1, 1):
        arm = kurve([((sx * 46, -114), (sx * 76, -100), (sx * 74, -50), (sx * 30, -31))], 5)
        s += F(zotteln(glied(arm, 21, 14), 3.6, lehne=0.2, seed=11 + sx), FL)
    s += topf(0, -14)
    s += pfote(-28, -27, -80, 13, 12, 4) + pfote(28, -27, 80, 13, 12, 4)
    # Kopf: unschuldig schief, Fellkappe, Gesicht ohne Fell, große Augen schauen weg, Pfeifmund
    g = ""
    for sx in (-1, 1):
        horn = kurve([((sx * 14, -128), (sx * 24, -134), (sx * 36, -136), (sx * 40, -152))], 8)
        g += F(glied(horn, 10, 1, spitz=True)) + L([(sx * 24, -138), (sx * 26, -132)], 1.3)
    g += kreis(-25, -110, 6) + kreis(25, -110, 6) + kreis(-25, -110, 2.6, FL, 1.4) + kreis(25, -110, 2.6, FL, 1.4)
    kappe = oval(0, -116, 25, 22, 9, start=-180, bis=0)
    g += F(zotteln(kappe + [(25, -116), (0, -112)], 4.2, lehne=0.3, seed=21, varianz=0.25), FL)
    g += F([(0, -129), (11, -128), (19, -121), (21, -110), (18, -100), (10, -93.5), (0, -92), (-10, -93.5), (-18, -100),
            (-21, -110), (-19, -121), (-11, -128)], FL, FEIN + 0.4)
    g += glubsch(-9, -114, 8.5, 0.95, -0.1, 0.5) + glubsch(9, -114, 8.5, 0.95, -0.1, 0.5)
    g += linie("M-17,-126 C-13,-129 -7,-129 -3,-127 M3,-127 C7,-129 13,-129 17,-126", 1.8)
    g += pupille(-2, -103.5, 1.1) + pupille(2, -103.5, 1.1)
    g += wechsel(f'<circle cx="3" cy="-98" r="2.8" fill="none" stroke="{INK}" stroke-width="2"/>', ruhig(0, -99, 5.5))
    s += regt("kopf", f'<g transform="rotate(-10 0 -112)">{g}</g>', drehen=(0, -94, 8))
    return s, (-84, -154, 84, 3)


def topf(x, y):
    """Viel zu kleine Topfpflanze (Ding): Topf eckig mit Rand, drei spitze Blätter."""
    s = L([(x, y - 14), (x - 0.5, y - 24), (x + 1, y - 31)], 2.0)
    s += blatt(x - 0.5, y - 22, -48, 11, 6.5) + blatt(x + 0.5, y - 25, 42, 12, 7) + blatt(x + 1, y - 31, -6, 13, 7.5)
    s += f'<path d="M{f(x - 7.5)},{f(y - 11)} L{f(x + 7.5)},{f(y - 11)} L{f(x + 6)},{f(y)} L{f(x - 6)},{f(y)} Z" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>'
    s += eckig(x - 9.5, y - 15, 19, 4.5)
    return s


def gorilla(gruen=False):
    """Imponiergehabe: Brust raus wie zwei Kokosnüsse, trommelt mit den Fäusten, Scheitelkamm, Brauenwulst."""
    s = ""
    for sx in (-1, 1):
        bein = kurve([((sx * 20, -30), (sx * 34, -26), (sx * 34, -14), (sx * 27, -6))], 6)
        s += F(glied(bein, 24, 16, bauch=0.1))
        s += zehenfuss(sx * 27, 0, 22, 9, 4, sx * 2)
    s += F([(-30, -98), (-48, -90), (-56, -72), (-50, -44), (-38, -22), (-20, -12), (0, -10), (20, -12), (38, -22),
            (50, -44), (56, -72), (48, -90), (30, -98), (0, -103)])
    s += flaeche(kreis_pfad(-16.6, -64, 16) + " " + kreis_pfad(16.6, -64, 16), SIG if gruen else FL)
    for sx in (-1, 1):
        p = lambda x, y, *e: (sx * x, y) + e
        haar = zacken([p(73, -66), p(74, -57), p(70, -48), p(63, -42)], 6, seite=-sx, varianz=0.3, seed=8, lehne=0.3)
        s += F(haar + [p(60, -56, "e")], FL, 2.0)
        ober = [p(38, -90), p(48, -94), p(60, -91), p(70, -80), p(72, -66), p(70, -55), p(62, -46), p(54, -51),
                p(48, -60), p(47, -68), p(44, -76), p(38, -82)]
        s += F(ober if sx > 0 else ober[::-1])
        s += L([p(46, -91), p(55, -86), p(58, -74), p(56, -66)], 1.5)
        x = sx * 31
        faust = F([(x - 12, -50), (x - 12, -60), (x - 9, -65.5), (x - 4.5, -66.5, "e"), (x, -65.5), (x + 4.5, -66.5, "e"),
                   (x + 9, -65.5), (x + 12, -60), (x + 12, -50), (x + 7, -42), (x, -40.5), (x - 7, -42)])
        faust += L([(x - 4.5, -66), (x - 4.5, -61.5)], 1.4) + L([(x + 4.5, -66), (x + 4.5, -61.5)], 1.4)
        faust += L([(x - 8 * sx, -51), (x - 2 * sx, -55), (x + 5 * sx, -53.5)], 1.6)
        unter = [p(67, -60), p(69, -51), p(63, -43), p(52, -40.5), p(40, -42, "e"), p(36, -58, "e"), p(46, -61), p(58, -64)]
        s += regt("faust_l" if sx < 0 else "faust_r", F(unter if sx > 0 else unter[::-1]) + faust,
                  drehen=(sx * 64, -52, sx * 18))
    for sx in (-1, 1):
        s += kreis(sx * 33, -110, 6.5) + linie(f"M{f(sx * 31)},-113 Q{f(sx * 35)},-111 {f(sx * 32)},-107", 1.4)
    s += F([(0, -153, "e"), (9, -147), (22, -138), (32, -122), (33, -104), (26, -90), (14, -83), (0, -81), (-14, -83),
            (-26, -90), (-33, -104), (-32, -122), (-22, -138), (-9, -147)])
    s += L([(-3, -146), (0, -139), (3, -146)], 1.4)
    s += F([(-25, -112), (-26, -122, "e"), (-14, -128), (0, -123.5, "e"), (14, -128), (26, -122, "e"), (25, -112),
            (16, -100), (0, -101), (-16, -100)], FL, FEIN + 0.4)
    s += glubsch(-10.5, -115, 8.2, 0, -0.1, 0.5) + glubsch(10.5, -115, 8.2, 0, -0.1, 0.5)
    s += lid(-10.5, -115, 8.2, -0.05) + lid(10.5, -115, 8.2, -0.05)
    s += F([(-20, -96), (-17, -104), (-8, -106.5), (0, -104.5), (8, -106.5), (17, -104), (20, -96), (16, -87), (0, -83.5),
            (-16, -87)])
    s += tinte(form([(-7.5, -99.5), (-5, -102.5), (-2, -100.5), (-3.5, -98)])) + tinte(form([(7.5, -99.5), (5, -102.5), (2, -100.5), (3.5, -98)]))
    s += wechsel(F([(-14, -94.5, "e"), (-6, -91), (6, -91), (14, -94.5, "e"), (10, -88.5), (0, -86.2), (-10, -88.5)], FL, 2.0)
                 + linie("M-6,-92.6 L-6,-88.4 M0,-92.2 L0,-87 M6,-92.6 L6,-88.4", 1.5), ruhig(0, -93, 7))
    for sx in (-1, 1):
        s += zeichen(linie(f"M{sx*82},-76 L{sx*89},-81 M{sx*84},-63 L{sx*92},-63 M{sx*82},-50 L{sx*89},-45", 2.2))
    return s, (-94, -155, 94, 2)


def segmente(d):
    """Einfacher Leser für 'M x,y C … C …' (nur absolute M und C) → Bézier-Segmente."""
    import re
    zahlen = [float(z) for z in re.findall(r"-?\d+(?:\.\d+)?", d)]
    p = (zahlen[0], zahlen[1])
    segs, i = [], 2
    while i + 6 <= len(zahlen):
        a, b, c = (zahlen[i], zahlen[i + 1]), (zahlen[i + 2], zahlen[i + 3]), (zahlen[i + 4], zahlen[i + 5])
        segs.append((p, a, b, c))
        p, i = c, i + 6
    return segs


def ideenvogel(gruen=False):
    """Geistesblitz: klein, langbeinig, Augen weit auf, Federn stehen, Blitz über dem Kopf."""
    s = ""
    for sx in (-1, 1):
        s += linie(f"M{f(sx * 6)},-30 L{f(sx * 8.5)},-17 L{f(sx * 7)},-3", UMRISS) + kreis(sx * 8.5, -17, 2.1, FL, 1.8)
        s += vogelfuss(sx * 7, -0.5, 5.5)
    for sx in (-1, 1):
        p = lambda x, y, *e: (sx * x, y) + e
        fl = [p(13, -56, "e"), p(18, -62), p(22, -70), p(25, -81, "e"), p(27, -74, "e"), p(33, -79, "e"), p(32, -71, "e"),
              p(38, -71, "e"), p(33, -64), p(25, -56), p(15, -49, "e")]
        teil = F(fl if sx > 0 else fl[::-1]) + L([p(18, -58), p(24, -63), p(30, -66)], 1.4)
        s += regt("fluegel_l" if sx < 0 else "fluegel_r", teil, drehen=(sx * 13, -54, sx * 30))
    s += F([(0, -61), (10, -59), (17, -51), (18, -41), (13, -31.5), (0, -28.5), (-13, -31.5), (-18, -41), (-17, -51), (-10, -59)])
    s += F(zacken([(-13, -60), (-6, -59), (0, -58.5), (6, -59), (13, -60)], 5, seite=1, varianz=0.3, seed=12) + [(10, -70, "e"), (-10, -70, "e")])
    for g_, x, l in ((-16, -6, 17), (2, 0, 21), (18, 6, 16)):
        s += feder(x, -89, g_, l, 6.5)
    for sx in (-1, 1):
        s += F(zacken([(sx * 16, -79), (sx * 19, -73), (sx * 18, -66)], 3.5, seite=-sx, seed=14) + [(sx * 12, -72, "e")], FL, 2.0)
    s += kreis(0, -74, 19)
    s += glubsch(-8, -77, 8.5, 0.2, -0.75, 0.42) + glubsch(8, -77, 8.5, 0.2, -0.75, 0.42)
    s += tinte(form([(-5, -66, "e"), (5, -66, "e"), (2, -61), (0.5, -58.5, "e"), (-1.5, -61.5)]))
    s += wechsel(F([(-3.5, -59.5, "e"), (3.5, -59.5, "e"), (0, -54.5, "e")], FL, 1.6))
    s += (f'<path d="M23,-128 L35,-128 L29,-117 L37,-117 L28,-106 L32,-106 L18,-90 L23,-103 L18,-103 L24,-115 L19,-115 Z" '
          f'fill="{SIG if gruen else FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>')
    return s, (-40, -130, 42, 3)


def schnecke(gruen=False):
    """Langsamkeit: gähnt unter einem schiefen Aktenturm, Fuß mit gewelltem Saum, Fühler laufen spitz zu."""
    s = ""
    s += linie("M-220,-0.5 L-56,-0.5", 1.5)
    body = SIG if gruen else FL
    s += regt("fuehler_l", F(glied(kurve([((31, -46), (26, -56), (29, -64), (24, -72))], 6), 5.5, 3)), drehen=(31, -46, -9))
    s += regt("fuehler_r", F(glied(kurve([((46, -46), (52, -54), (50, -62), (58, -68))], 6), 5.5, 3)), drehen=(46, -46, 9))
    s += F([(-56, 0, "e"), (-54, -5), (-42, -8.5), (-20, -9), (0, -9), (12, -10.5), (17, -17), (19, -29), (22, -41), (29, -49),
            (38, -51.5), (48, -48.5), (55, -40), (57, -27), (55, -13), (50, -4), (46, 0, "e"), (36, 1.2), (26, -0.6),
            (16, 1.2), (6, -0.6), (-4, 1.2), (-14, -0.6), (-24, 1.2), (-34, -0.6), (-44, 1.2)], body)
    s += L([(19.5, -24), (23, -22.5), (26.5, -23.5)], 1.4) + L([(18.5, -17), (22, -15.5), (25, -16.5)], 1.4)
    for ex, ey, teil, bx, grad in ((23, -78, "fuehler_l", 31, -9), (59, -74, "fuehler_r", 46, 9)):
        s += regt(teil, glubsch(ex, ey, 9, 0, 0.55, 0.5) + lid(ex, ey, 9, 0.35), drehen=(bx, -46, grad))
    s += wechsel(f'<ellipse cx="38" cy="-25" rx="6.5" ry="9" fill="{FL}" stroke="{INK}" stroke-width="2.2"/>'
                 + F([(33.5, -19.5), (38, -22.5), (42.5, -19.5), (38, -17.2)], FL, 1.5)
                 + linie("M29,-38 C31,-39.5 34,-39.5 36,-38 M40,-38 C42,-39.5 45,-39.5 47,-38", 1.8), ruhig(38, -28, 6))
    s += zeichen(linie("M68,-96 L77,-96 L68,-87 L77,-87", 2.2))
    x, y = -44, -8
    for i, (w, dx, rot) in enumerate([(52, 0, 0), (48, 3, -1), (54, -2, 0), (46, 4, 1), (50, 2, 0),
                                      (44, 6, -1), (48, 5, 0), (42, 9, 2), (44, 10, 4), (38, 13, 8)]):
        y -= 10
        g = ""
        if i in (1, 4, 7):
            g += eckig(x + dx + w - 14, y - 3, 9, 3.5, FL, 1.6)
        g += eckig(x + dx, y, w, 10)
        g += (f'<path d="M{f(x + dx + 4)},{f(y + 5)} L{f(x + dx + w * 0.45)},{f(y + 5)}" stroke="{INK}" stroke-width="1.5"/>')
        if i in (0, 3, 6, 9):
            g += f'<path d="M{f(x + dx + w - 7)},{f(y)} L{f(x + dx + w - 7)},{f(y + 10)}" stroke="{INK}" stroke-width="1.5"/>'
        s += f'<g transform="rotate({rot} {f(x + dx + w / 2)} {f(y + 5)})">{g}</g>'
    return s, (-222, -116, 80, 3)


def eule(gruen=False):
    """Besserwisserei: Gesichtsschleier, Federohren aus spitzen Federn, belehrender Federfinger, Fänge mit Krallen."""
    s = ""
    for sx in (-1, 1):
        s += feder(sx * 13, -56, sx * 18, 17, 6.5, schaft=False) + feder(sx * 18, -54, sx * 42, 12, 5.5, schaft=False)
    for x in (-9, 9):
        s += zehenfuss(x, 0, 11, 5, 3)
        for k in (-1, 0, 1):
            s += linie(f"M{f(x + k * 3.6)},1.2 L{f(x + k * 3.6 + 0.9)},3", 1.6)
    fluegel = [(-23, -38, "e"), (-30, -33), (-32, -22), (-30, -11, "e"), (-27.5, -15, "e"), (-26, -8.5, "e"), (-23.5, -13.5, "e"),
               (-21, -9, "e"), (-21, -21), (-22, -31)]
    s += F(fluegel) + L([(-29, -27), (-26, -23), (-23, -24)], 1.4)
    finger = [(22, -46, "e"), (27, -55), (30, -64), (32, -74, "e"), (35.5, -65), (36.5, -61, "e"), (38.5, -56), (37.5, -51, "e"),
              (38.5, -45), (33, -38), (25, -31, "e")]
    s += regt("finger", F(finger) + L([(27, -44), (32, -50), (33, -58)], 1.4), drehen=(23, -36, 14))
    s += flaeche("M0,-64 C19,-64 27,-46 27,-30 C27,-13 15,-4 0,-4 C-15,-4 -27,-13 -27,-30 "
                 "C-27,-46 -19,-64 0,-64 Z", SIG if gruen else FL)
    for x, y in ((-10, -17), (0, -13), (10, -17), (-5, -9), (5, -9)):
        s += linie(f"M{f(x - 2.3)},{f(y - 1.2)} L{f(x)},{f(y + 1.1)} L{f(x + 2.3)},{f(y - 1.2)}", 1.4)
    scheier = [(0, -50, "e"), (6, -54.5), (15, -56), (23, -51), (25.5, -41), (23, -32), (14, -26.5), (5, -26), (0, -21.5, "e")]
    s += F(scheier + spiegel(scheier)[1:-1], FL, FEIN + 0.4)
    for ex in (-10.5, 10.5):
        s += glubsch(ex, -40, 9.5, 0.3, -0.75, 0.48) + lid(ex, -40, 9.5, -0.35)
    s += rahmen(-21.5, -51, 22, 21) + rahmen(-0.5, -51, 22, 21)
    s += tinte(form([(-4, -29.5, "e"), (4, -29.5, "e"), (2, -24), (0, -20.5, "e"), (-1.5, -23.5)]))
    hut = (eckig(-11, -68, 22, 7) +
           f'<path d="M-24,-69 L0,-77 L24,-69 L0,-61 Z" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>')
    s += f'<g transform="rotate(-9 0 -66)">{hut}</g>'
    return s, (-38, -82, 40, 4)


def datenhamster(gruen=False):
    """Daten horten: Backentaschen zum Platzen voll, hält die Akten mit beiden Händchen, Schnurrhaare."""
    s = ""
    s += zehenfuss(-7, 0, 10, 5.5, 3) + zehenfuss(7, 0, 10, 5.5, 3)
    s += flaeche("M-13,-5 C-16,-13 -13,-24 0,-25 C13,-24 16,-13 13,-5 C9,-2 -9,-2 -13,-5 Z", SIG if gruen else FL)
    for sx in (-1, 1):
        ohr = drehe([(sx * 12, -54), (sx * 7, -59), (sx * 8, -65), (sx * 12, -67), (sx * 17, -65), (sx * 18, -59)], (sx * 12, -60), sx * 18)
        s += F(ohr) + F(drehe([(sx * 12, -57), (sx * 9.5, -61), (sx * 12, -64), (sx * 15, -61)], (sx * 12, -60), sx * 18), FL, 1.5)
    s += flaeche("M0,-64 C10,-64 16,-58 17,-50 C30,-48 37,-40 35,-31 C33,-22 22,-19 13,-23 "
                 "C7,-19 -7,-19 -13,-23 C-22,-19 -33,-22 -35,-31 C-37,-40 -30,-48 -17,-50 C-16,-58 -10,-64 0,-64 Z")
    s += flicken([(-24, -36, 70), (24, -36, -70)], 2.2, 1.2)
    s += F([(0, -45.5), (6.5, -43), (7.5, -38.5), (3.5, -35.5), (0, -36.5), (-3.5, -35.5), (-7.5, -38.5), (-6.5, -43)], FL, FEIN)
    akten = ""
    for x, y, w, h, rot in ((-9, -34, 9, 12, -18), (0, -35, 10, 12, 14)):
        akten += f'<g transform="rotate({rot} {f(x + w / 2)} {f(y + h / 2)})">{eckig(x, y, w, h, FL, 2.0)}' \
                 f'<path d="M{f(x + 2)},{f(y + 3.5)} L{f(x + w - 2)},{f(y + 3.5)} M{f(x + 2)},{f(y + 6.5)} L{f(x + w - 3)},{f(y + 6.5)}" stroke="{INK}" stroke-width="1.2"/></g>'
    s += regt("akten", akten, schieben=(0, 2.2))
    s += pfote(-8, -18, 160, 5.5, 4.5, 3) + pfote(8, -18, 200, 5.5, 4.5, 3)
    for sx in (-1, 1):
        for dy, ex in ((-1.5, 19), (1.5, 20), (4.5, 17)):
            s += linie(f"M{f(sx * 8)},{f(-41 + dy * 0.3)} L{f(sx * ex)},{f(-41 + dy * 1.6)}", 1.1)
    s += glubsch(-7, -51, 6.8, -0.85, 0.1, 0.52) + glubsch(7, -51, 6.8, -0.85, 0.1, 0.52)
    s += linie("M-12,-59.5 C-9,-58 -6,-58 -3,-59 M3,-59 C6,-58 9,-58 12,-59.5", 1.6)
    s += tinte(form([(-2, -42.5, "e"), (2, -42.5, "e"), (0, -40.2, "e")]))
    return s, (-41, -70, 41, 2)


def goldfisch(gruen=False):
    """Vergesslichkeit: Schleierschwanz mit Strahlen, Schuppen, Brustflosse; schielt, Fragezeichen."""
    s = ""
    s += eckig(-36, -60, 72, 60)
    s += eckig(-38.5, -63, 77, 4, FL, 2.0)
    s += L([(-36, -50), (-26, -51.2), (-14, -49.6), (-2, -51.2), (10, -49.6), (22, -51.2), (36, -50)], 1.5)
    s += kreis(22, -40, 1.8, FL, 1.4) + kreis(25, -46, 1.3, FL, 1.2)
    flosse = [(-10, -28, "e"), (-15, -35), (-22, -41), (-30, -42), (-31, -36), (-27, -30.5, "e"), (-32, -27), (-32, -21),
              (-25, -14.5), (-17, -18.5), (-10, -25, "e")]
    s += regt("flosse", F(flosse) + L([(-12, -27), (-22, -36), (-27, -39)], 1.2) + L([(-12, -26.5), (-24, -27)], 1.2)
              + L([(-12, -26), (-22, -19), (-27, -18)], 1.2), drehen=(-11, -27, 16))
    s += F([(-7, -38, "e"), (-6, -45), (0, -50), (8, -48, "e"), (5, -44), (4, -39, "e")]) + L([(-4, -40), (-2, -46)], 1.2) + L([(0, -40), (3, -46.5)], 1.2)
    s += flaeche("M4,-28 C4,-38 -4,-42 -6,-42 C-14,-40 -16,-32 -16,-27 C-16,-18 -8,-12 2,-12 "
                 "C14,-12 20,-18 20,-27 C20,-36 14,-42 4,-42 Z", SIG if gruen else FL)
    for x, y in ((-11, -31), (-11, -23), (-7.5, -27), (-14.5, -27)):
        s += linie(f"M{f(x + 1.3)},{f(y - 2.6)} Q{f(x - 1.6)},{f(y)} {f(x + 1.3)},{f(y + 2.6)}", 1.2)
    s += linie("M-3,-37 C-6.5,-31 -6.5,-23 -3,-17", 1.6)
    s += F([(-1, -22, "e"), (-6, -17.5), (-7, -13, "e"), (-2.5, -15.5), (1.5, -19)], FL, 1.8)
    s += glubsch(5, -32, 7, -0.3, -0.8, 0.45) + glubsch(15, -31, 6.4, 0.7, 0.4, 0.45)
    s += wechsel(f'<ellipse cx="15" cy="-20" rx="2.6" ry="3.2" fill="{FL}" stroke="{INK}" stroke-width="2"/>',
                 ruhig(13, -21, 3.5))
    s += zeichen(WS.fragezeichen(26, -78))
    return s, (-40, -94, 40, 2)


def krake(gruen=False):
    """Verzetteln: hoher Mantel mit Flecken, sechs Arme laufen spitz zu, Saugnäpfe an den Spitzen."""
    s = ""
    arme = ["M-18,-34 C-30,-30 -40,-20 -38,-10 C-37,-4 -30,-4 -31,-9",
            "M-13,-31 C-20,-20 -26,-8 -19,-3 C-14,1 -10,-4 -13,-7",
            "M5,-30 C12,-20 2,-12 8,-4 C11,-1 15,-3 13,-7",
            "M11,-31 C18,-20 24,-10 19,-3",
            "M16,-34 C28,-32 38,-24 38,-14 C38,-6 31,-6 31,-10",
            "M20,-40 C32,-44 42,-50 44,-60 C45,-66 40,-68 38,-63"]
    for n, d in enumerate(arme):
        segs = segmente(d)
        pts = kurve(segs, 8)
        x0, y0 = segs[0][0]
        teil = F(glied(pts, 9, 1.4, spitz=True))
        for t in (0.45, 0.6, 0.74):
            i = int(t * (len(pts) - 1))
            a, b = pts[i - 1], pts[i + 1]
            dx, dy = b[0] - a[0], b[1] - a[1]
            l = math.hypot(dx, dy) or 1
            seite = 1 if n in (0, 1, 4, 5) else -1
            w = 9 * (1 - t * 0.75) / 2 * 0.45
            teil += kreis(pts[i][0] - dy / l * w * seite, pts[i][1] + dx / l * w * seite, max(0.9, 1.6 * (1 - t * 0.6)), FL, 1.2)
        s += regt(f"arm{n + 1}", teil, drehen=(x0, y0, 10 if x0 > 0 else -10))
    s += F([(0, -86), (12, -84), (22, -76), (26, -63), (25, -48), (20, -38), (10, -31), (0, -29), (-10, -31), (-20, -38),
            (-25, -48), (-26, -63), (-22, -76), (-12, -84)], SIG if gruen else FL)
    s += kreis(-9, -77, 2.4, FL, 1.4) + kreis(13, -74, 1.8, FL, 1.4) + kreis(3, -81, 1.5, FL, 1.4) + kreis(-17, -68, 1.4, FL, 1.4)
    s += glubsch(-10, -53, 9, -0.85, -0.2, 0.46) + glubsch(10, -53, 9, 0.85, 0.3, 0.46)
    s += linie("M-18,-66 C-14,-69 -8,-69 -4,-66 M4,-66 C8,-69 14,-69 18,-66", 1.8)
    s += wechsel(linie("M-7,-38 C-5,-41 -3,-35 -1,-38 C1,-41 3,-35 5,-38 C6,-39.5 7,-39 8,-38", 1.8), ruhig(0, -39, 6))
    return s, (-44, -88, 50, 4)


def papagei(gruen=False):
    """Nachplappern: kreischt mit offenem Hakenschnabel, Federschopf aus vier Federn, Flügel mit Schwungfedern."""
    unten = ""
    for x in (-7, 7):
        unten += linie(f"M{f(x)},-12 L{f(x)},-4", UMRISS)
        unten += linie(f"M{f(x - 5)},0 L{f(x)},-4 L{f(x + 5)},0 M{f(x - 2)},0.5 L{f(x)},-4 L{f(x + 2)},0.5", 2.0)
    s = ""
    for x, g_, l, b in ((-4, -40, 20, 7), (6, 52, 15, 6), (0, -10, 27, 8), (4, 20, 23, 7.5)):
        s += feder(x, -77, g_, l, b)
    for sx in (-1, 1):
        p = lambda x, y, *e: (sx * x, y) + e
        fl = [p(25, -59, "e"), p(36, -67), p(46, -71), p(55, -69, "e"), p(52, -64.5, "e"), p(60, -61, "e"), p(54, -56, "e"),
              p(60, -50, "e"), p(53, -47, "e"), p(56, -40, "e"), p(48, -40.5, "e"), p(48, -34, "e"), p(40, -36), p(29, -37, "e")]
        s += F(fl if sx > 0 else fl[::-1])
        s += L([p(31, -55), p(41, -60), p(50, -61)], 1.4)
        for a, b in ((p(52, -64.5), p(45, -60)), (p(54, -56), p(46, -53)), (p(53, -47), p(45, -46)), (p(48, -40.5), p(42, -41))):
            s += L([a, b], 1.3)
    s += flaeche("M0,-80 C20,-80 30,-62 30,-44 C30,-22 18,-10 0,-10 C-18,-10 -30,-22 -30,-44 "
                 "C-30,-62 -20,-80 0,-80 Z", SIG if gruen else FL)
    s += glubsch(-12, -61, 8, -0.2, -0.3, 0.36) + glubsch(12, -61, 8, 0.2, -0.3, 0.36)
    s += wechsel(F([(-6, -42), (-5, -34), (0, -29.5), (5, -31.5), (5.5, -36), (2, -40.5)], FL, 2.0)
                 + tinte(form([(-2.5, -38), (0.5, -39.5), (2.5, -36), (0, -34)])))
    s += tinte(form([(-8, -45), (-7.5, -51.5), (0, -54.5), (8, -52), (11.5, -45), (10.5, -37), (6.5, -31, "e"), (6, -36.5),
                     (3, -41.5), (-3, -43.5)]))
    s += L([(-6, -50.5), (0, -52.5), (6.5, -50.5)], 1.3).replace(f'stroke="{INK}"', f'stroke="{FL}"')
    s += zeichen(WS.ausruf(42, -82))
    return unten + regt("oben", s, schieben=(0, 4)), (-62, -108, 62, 2)


def strauss(gruen=False):
    """Verdrängen: Kopf steckt im Boden. Kräftige Schenkel, dünne Läufe, zwei Zehen, flauschiges Gefieder."""
    s = ""
    for x0, xk, xf in ((-22, -27, -24), (-10, -8, -12)):
        s += F(glied(kurve([((x0, -48), (x0 - 2, -40), (xk - 1, -32), (xk, -26))], 5), 9, 4.5, bauch=0.15))
        s += linie(f"M{f(xk)},-26 L{f(xf)},-4", 3.0) + kreis(xk, -26, 3.2)
        s += F([(xf - 7, 0, "e"), (xf - 6, -2.5), (xf - 1, -4.5), (xf + 3, -3.5), (xf + 5.5, -1.5), (xf + 6.5, 0, "e")], FL, 2.2)
        s += L([(xf + 1, -3.5), (xf + 1.5, 0)], 1.3)
    s += F(glied(kurve([((-2, -62), (12, -84), (30, -74), (30, -6))], 10), 9, 5, bauch=0.05))
    s += F([(14, 0, "e"), (17, -5), (24, -7.5), (34, -7.5), (41, -5), (46, 0, "e")])
    s += pupille(9, -2, 0.9) + pupille(50, -2.5, 0.8) + pupille(53, -1, 0.8) + pupille(6.5, -1, 0.7)
    po = ""
    for x, y, g_, l in ((-38, -64, -62, 17), (-36, -70, -38, 19), (-30, -72, -14, 16)):
        po += feder(x, y, g_, l, 11, schaft=False)
    po += F(zotteln(oval(-16, -58, 25, 16, 13), 4, lehne=0.3, seed=31), SIG if gruen else FL)
    po += flicken([(-22, -56, 20), (-8, -62, 10)], 3)
    s += regt("po", po, drehen=(-6, -48, 6))
    return s, (-58, -92, 56, 2)


def faultier(gruen=False):
    """Aufschieben: hängt an der Fristenleiste, lange Sichelkrallen über der Kante, zotteliges Fell, Augenmaske."""
    s = ""
    s += eckig(-40, -112, 80, 11)
    for i in range(1, 8):
        s += f'<path d="M{f(-40 + i * 10)},-112 L{f(-40 + i * 10)},-101" stroke="{INK}" stroke-width="1.4"/>'
    leiste, s = s, ""
    for sx in (-1, 1):
        arm = kurve([((sx * 12, -64), (sx * 17, -80), (sx * 19, -94), (sx * 16, -105))], 5)
        s += F(zotteln(glied(arm, 10, 7.5), 2.6, lehne=-0.25, seed=40 + sx))
        bein = kurve([((sx * 9, -28), (sx * 11, -20), (sx * 13, -14), (sx * (12 + 3 * (sx > 0)), -8))], 5)
        s += F(zotteln(glied(bein, 9, 7), 2.2, lehne=0.25, seed=44 + sx))
        bx = sx * (12 + 3 * (sx > 0))
        for k in (-2, 2):
            s += F([(bx + k - 1.5, -6, "e"), (bx + k - 1.8, -1.5), (bx + k + 0.5, 1.5, "e"), (bx + k + 0.2, -2), (bx + k + 1.6, -6, "e")], FL, 1.6)
    s += F(zotteln(oval(0, -44, 21, 22, 14), 3.2, lehne=0.3, seed=47), SIG if gruen else FL)
    s += flicken([(-9, -40, 6), (9, -34, -6)], 3)
    s += F(zotteln(oval(0, -67, 20, 17, 12), 2.6, lehne=0.3, seed=48, varianz=0.25))
    s += F([(0, -78), (9, -77), (15, -72), (16, -64), (12, -56), (0, -53), (-12, -56), (-16, -64), (-15, -72), (-9, -77)], FL, FEIN)
    for sx in (-1, 1):
        s += F([(sx * 3, -72), (sx * 9, -74), (sx * 13.5, -70), (sx * 15, -62), (sx * 12.5, -60), (sx * 9, -64), (sx * 3.5, -66)][::sx], FL, 1.5)
    for ex in (-7.5, 7.5):
        s += glubsch(ex, -69, 4.8, 0, 0.4, 0.55) + lid(ex, -69, 4.8, 0.35)
    s += tinte(form([(-2.5, -62.5), (2.5, -62.5), (1, -60), (-1, -60)]))
    s += linie("M-7,-58.5 C-3.5,-55.5 3.5,-55.5 7,-58.5", 2.0)
    krallen = ""
    for sx in (-1, 1):
        for k in (-3.2, 0, 3.2):
            x0 = sx * 16 + k
            krallen += F([(x0 - 1.4, -104, "e"), (x0 - 2.2, -110.5), (x0 + 0.2, -115.5), (x0 + 3.2, -114.2, "e"), (x0 + 1.4, -112.6),
                          (x0 + 0.8, -108.5), (x0 + 1.4, -104, "e")], FL, 1.8)
    return leiste + regt("koerper", s + krallen, drehen=(0, -106, 4)), (-42, -118, 42, 2)


def schatzdrache(gruen=False):
    """Wissen horten: umklammert die verschlossene Truhe, Fledermausflügel mit Fingern, Hörner mit Ringen, Pfeilschwanz."""
    s = ""
    for sx in (-1, 1):
        p = lambda x, y, *e: (sx * x, y) + e
        fl = [p(16, -56, "e"), p(25, -68), p(34, -77, "e"), p(48, -87, "e"), p(45, -77), p(47, -69, "e"), p(41, -66),
              p(40, -59, "e"), p(34, -58), p(30, -52, "e"), p(24, -53), p(20, -50, "e")]
        teil = F(fl if sx > 0 else fl[::-1])
        for e in (p(47, -69), p(40, -59), p(30, -52)):
            teil += L([p(34, -77), e], 1.4)
        s += regt("fluegel_l" if sx < 0 else "fluegel_r", teil, drehen=(sx * 18, -54, sx * 12))
    schwanz = kurve([((24, -26), (42, -26), (46, -8), (34, -4))], 8)
    s += F(glied(schwanz, 8, 6.5))
    s += F(zacken([(30, -26.5), (37, -24.5), (42, -19), (44, -12)], 3.5, seite=-1, seed=51) + [(36, -15, "e")], FL, 2.0)
    s += eckig(-30, -34, 60, 32, SIG if gruen else FL)
    s += L([(-19, -34), (-19, -2)], 1.6) + L([(19, -34), (19, -2)], 1.6)
    s += eckig(-32, -46, 64, 12)
    s += L([(-19, -46), (-19, -34)], 1.6) + L([(19, -46), (19, -34)], 1.6)
    s += F(glied(kurve([((34, -4), (26, -2), (18, -3), (10, -4))], 6), 6.5, 4.5))
    s += F([(11, -9.5, "e"), (6, -7.5), (0, -4, "e"), (6, -0.5), (11, 1.5, "e"), (8.5, -4)])
    s += f'<path d="M-3,-36 L-3,-41 L3,-41 L3,-36" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linejoin="miter"/>'
    s += eckig(-5.5, -36, 11, 9, FL, 2.2) + pupille(0, -32.5, 1.3) + L([(0, -32), (0, -29.5)], 1.4)
    for sx in (-1, 1):
        horn = kurve([((sx * 8, -80), (sx * 11, -88), (sx * 17, -92), (sx * 15, -102))], 8)
        s += F(glied(horn, 7.5, 1, spitz=True)) + L([(sx * 8.5, -86.5), (sx * 12.5, -86)], 1.3) + L([(sx * 11.5, -91), (sx * 15.5, -90)], 1.3)
    kopf = [(0, -86), (11, -85), (19, -79), (22, -69), (21, -58), (15, -50.5), (7, -46.5)]
    for sx in (-1, 1):
        s += F(zacken([(sx * 20, -76), (sx * 24, -70), (sx * 24, -62), (sx * 21, -56)], 4, seite=-sx, seed=52) + [(sx * 15, -66, "e")], FL, 2.0)
    s += F(kopf + [(0, -45.5)] + spiegel(kopf)[:-1])
    s += L([(-5, -60.5), (-2.5, -58.5)], 1.8) + L([(5, -60.5), (2.5, -58.5)], 1.8)
    for ex in (-8.5, 8.5):
        s += glubsch(ex, -70, 7, 0.9, 0.3, 0.5) + lid(ex, -70, 7, 0.15)
    s += L([(-16, -79, "e"), (-8, -77.5), (-2, -75, "e")], 1.8) + L([(2, -75, "e"), (8, -77.5), (16, -79, "e")], 1.8)
    s += linie("M-9,-53.5 C-4,-51 4,-51 9,-53.5", 1.8)
    s += f'<path d="M3.5,-52 L7,-52.8 L5.5,-49 Z" fill="{FL}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    for sx in (-1, 1):
        s += F(glied(kurve([((sx * 17, -53), (sx * 26, -53), (sx * 31, -50), (sx * 31, -46))], 5), 7, 6))
        s += pfote(sx * 31, -46, -sx * 6, 8, 5, 3, krallen=True)
    return s, (-52, -105, 52, 3)


def hydra(gruen=False):
    """Nachwachsende Probleme: drei Hälse laufen zu, Köpfe mit Hörnchen; Mitte: Pflaster und ein neuer Kopf, staunend."""
    s = ""
    s += zehenfuss(-11, 0, 15, 8, 3, -1) + zehenfuss(11, 0, 15, 8, 3, 1)
    links, rechts, mitte_ = (-12, -34, -6), (12, -34, 6), (0, 4)
    s += regt("kopf_l", F(glied(kurve([((-12, -30), (-22, -46), (-30, -58), (-33, -72))], 8), 15, 9.5)), drehen=links)
    s += regt("kopf_r", F(glied(kurve([((12, -30), (22, -46), (30, -58), (33, -72))], 8), 15, 9.5)), drehen=rechts)
    s += regt("kopf_m", F(glied(kurve([((0, -36), (0, -44), (0, -50), (0, -58))], 6), 11, 8)), schieben=mitte_)
    s += F(zacken([(-27, -16), (-29, -24), (-25, -32)], 3, seite=1, seed=71) + [(-22, -22, "e")], FL, 2.0)
    s += F(zacken([(25, -32), (29, -24), (27, -16)], 3, seite=1, seed=72) + [(22, -22, "e")], FL, 2.0)
    s += F([(-26, -10), (-29, -24), (-22, -37), (-10, -41), (0, -41.5), (10, -41), (22, -37), (29, -24), (26, -10), (14, -5.5),
            (0, -5), (-14, -5.5)], SIG if gruen else FL)

    def kopf(cx, cy, r):
        hoerner = ""
        for sx in (-1, 1):
            fl = [(cx + sx * r * 0.75, cy - r * 0.55, "e"), (cx + sx * r * 1.25, cy - r * 0.85, "e"), (cx + sx * r * 1.12, cy - r * 0.45),
                  (cx + sx * r * 1.38, cy - r * 0.3, "e"), (cx + sx * r * 1.1, cy - r * 0.05), (cx + sx * r * 1.28, cy + r * 0.25, "e"),
                  (cx + sx * r * 0.85, cy + r * 0.25, "e")]
            hoerner += F(fl, FL, 2.0) + L([(cx + sx * r * 0.9, cy - r * 0.35), (cx + sx * r * 1.15, cy - r * 0.6)], 1.2)
        form_ = [(0, -1), (0.6, -0.9), (0.97, -0.45), (1.02, 0.1), (0.88, 0.62), (0.48, 0.95), (0, 1.02)]
        pts = [(cx + x * r, cy + y * r) for x, y in form_]
        return hoerner + F(pts + spiegel([(x - cx, y) for x, y in pts])[1:-1] if False else pts + [(cx - (x - cx), y) for x, y in pts[::-1]][1:-1])

    s += regt("kopf_l", kopf(-34, -84, 17)
              + glubsch(-40, -88, 6.2, 0.5, 0.4) + glubsch(-28, -88, 6.2, -0.5, 0.4)
              + wechsel(linie("M-44,-77 C-39,-71 -29,-71 -24,-77", 2.2)
                        + flaeche("M-33,-73 C-33,-66 -27,-66 -27,-73 Z", FL, 1.8), ruhig(-34, -76, 6)), drehen=links)
    s += regt("kopf_r", kopf(34, -84, 17)
              + glubsch(28, -85, 6.2, -0.6, 0.5) + lid(28, -85, 6.2, 0.2)
              + glubsch(40, -85, 6.2, -0.6, 0.5) + lid(40, -85, 6.2, 0.2)
              + wechsel(linie("M28,-75 L40,-76", 2.2), ruhig(34, -76, 6)), drehen=rechts)
    s += regt("kopf_m", eckig(-7.5, -53, 15, 7, FL, 2.0) + L([(-4, -53), (-1, -46)], 1.2) + L([(1, -53), (4, -46)], 1.2)
              + kopf(0, -70, 12)
              + glubsch(-4.5, -72, 5, 0, -0.5, 0.45) + glubsch(4.5, -72, 5, 0, -0.5, 0.45)
              + wechsel(f'<ellipse cx="0" cy="-63.5" rx="1.8" ry="2.2" fill="{FL}" stroke="{INK}" stroke-width="1.6"/>',
                        ruhig(0, -64, 3)), schieben=mitte_)
    return s, (-55, -110, 55, 2)


def chamaeleon(gruen=False):
    """Anpassung: Helmkopf, Drehaugen in Kegeln, Rückenkamm, Zangenfüße, eingerollter Schwanz."""
    s = ""
    schwanz = kurve([((-24, -24), (-38, -22), (-48, -10), (-43, -3)), ((-43, -3), (-39, 2), (-31, -1), (-32, -7)),
                     ((-32, -7), (-33, -11), (-38, -10), (-37, -6))], 8)
    s += F(glied(schwanz, 9, 1.5, spitz=True))
    for x0, xm, xf in ((-12, -17, -15), (8, 13, 11)):
        s += F(glied(kurve([((x0, -21), (xm, -17), (xm, -11), (xf, -6))], 5), 6.5, 4.2))
        s += F([(xf - 1, -6, "e"), (xf - 5, -3), (xf - 6, 0), (xf - 3, 0.8), (xf, -2.5, "e"), (xf + 3, 0.8), (xf + 6, 0), (xf + 5, -3),
                (xf + 1, -6, "e")], FL, 2.2)
    s += F(zacken(kurve([((-29, -26), (-24, -38), (-12, -47), (3, -47))], 7), 2.8, seite=-1, seed=61) + [(-2, -40, "e"), (-24, -24, "e")], FL, 2.0)
    s += flaeche("M-30,-23 C-27,-37 -14,-47 2,-47 C12,-47 18,-40 18,-30 C18,-22 10,-18 2,-18 "
                 "C-10,-18 -22,-16 -30,-23 Z", SIG if gruen else FL)
    s += L([(-18, -42), (-15, -33), (-17, -22)], 1.4) + L([(-6, -46), (-4, -35), (-6, -20)], 1.4)
    s += flaeche("M6,-40 C3,-54 7,-68 13,-76 C24,-72 40,-62 45,-49 C48,-39 39,-32 27,-32 "
                 "C16,-32 8,-34 6,-40 Z")
    s += L([(11, -70), (16, -62), (24, -60)], 1.4)
    s += glubsch(22, -56, 7.5, -0.7, -0.6, 0.45, blick=("auge_l", 0.75, 0.55))
    s += glubsch(35, -51, 8.5, 0.75, 0.5, 0.45, blick=("auge_r", -0.7, -0.65))
    s += linie("M16,-39 C22,-36 32,-36 39,-40 C42,-42 44,-41 45,-39", 2.0)
    return s, (-52, -80, 50, 2)


def lemming(x, y, mimik, gruen=False):
    s = zehenfuss(x - 5, y, 7.5, 3.5, 3) + zehenfuss(x + 5, y, 7.5, 3.5, 3)
    for sx in (-1, 1):
        s += kreis(x + sx * 9.5, y - 30, 4.2) + kreis(x + sx * 9.5, y - 29.5, 1.8, FL, 1.3)
    s += F(zotteln(oval(x, y - 18.5, 15, 15.5, 10, start=-60, bis=300), 1.5, lehne=0.3, seed=int(x) % 17 + 80, varianz=0.2), SIG if gruen else FL)
    if mimik == "froh":
        s += froh_auge(x - 5, y - 21, 3.2) + froh_auge(x + 5, y - 21, 3.2)
        s += linie(f"M{f(x - 4)},{f(y - 13)} C{f(x - 2)},{f(y - 10)} {f(x + 2)},{f(y - 10)} {f(x + 4)},{f(y - 13)}", 1.8)
    else:
        s += glubsch(x - 5, y - 21, 5, 0.3, 0.9, 0.34) + glubsch(x + 5, y - 21, 5, 0.3, 0.9, 0.34)
        s += f'<ellipse cx="{f(x + 1)}" cy="{f(y - 11)}" rx="2.2" ry="2.8" fill="{FL}" stroke="{INK}" stroke-width="1.8"/>'
    s += pupille(x, y - 16, 1.3)
    s += pfote(x - 10, y - 12, 25, 4.5, 3.5, 3) + pfote(x + 10, y - 12, -25, 4.5, 3.5, 3)
    return s


def lemminge(gruen=False):
    """Mitlaufen: drei im Gleichschritt, der vorderste schon an der Felskante."""
    s = ""
    s += f'<path d="M-92,-16 L29,-16 L32.5,-12 L30.5,-7.5 L34,-3.5 L33,0" fill="none" stroke="{INK}" stroke-width="3" stroke-linejoin="miter"/>'
    s += regt("hinten", lemming(-64, -16, "froh") + lemming(-36, -16, "froh"), schieben=(0, -4))
    vorn = wechsel(lemming(22, -16, "staunen", gruen), lemming(22, -16, "froh", gruen))
    s += f'<g transform="rotate(14 28 -16)">{vorn}</g>'
    s += zeichen(WS.ausruf(44, -54))
    return s, (-92, -70, 50, 2)


def biber(gruen=False):
    """Fleiß: trägt einen Stock, Bauhelm, Kelle mit Schuppenmuster, Damm mit Rinde und Zweig."""
    s = ""
    kelle = F([(-10, -12, "e"), (-22, -9.5), (-38, -10), (-48, -16), (-50, -24), (-44, -30), (-33, -29), (-22, -24), (-10, -18, "e")])
    for k in range(4):
        x = -44 + k * 8
        kelle += L([(x, -28.5 + k * 0.8), (x + 6, -10.5)], 1.2)
        kelle += L([(x + 9, -28 + k * 0.6), (x + 1, -10.5)], 1.2) if k < 3 else ""
    s += regt("schwanz", kelle, drehen=(-11, -15, 16))
    for x, y, w, rot in ((22, -6, 34, 0), (24, -12, 30, -4), (20, -18, 32, 5), (26, -23, 24, -2)):
        g = eckig(x, y, w, 5, FL, 2.0) + f'<ellipse cx="{f(x + w)}" cy="{f(y + 2.5)}" rx="1.4" ry="2.5" fill="{FL}" stroke="{INK}" stroke-width="1.4"/>'
        s += f'<g transform="rotate({rot} {f(x + w / 2)} {f(y + 2.5)})">{g}</g>'
    s += L([(40, -24), (44, -31), (47, -33)], 1.8) + blatt(47, -33, 60, 8, 5, ader=False)
    s += zehenfuss(-7, 0, 12, 6, 4) + zehenfuss(7, 0, 12, 6, 4)
    s += F([(-17, -5), (-21, -17), (-17, -32), (0, -36), (17, -32), (21, -17), (17, -5), (8, -2), (-8, -2)], SIG if gruen else FL)
    s += flicken([(-12, -12, 15), (13, -26, -15)], 2.4)
    stock = f'<g transform="rotate(-24 0 -20)">{eckig(-22, -23, 44, 6, FL, 2.0)}<path d="M-18,-20 L-6,-20 M4,-20 L14,-20" stroke="{INK}" stroke-width="1.2"/></g>'
    s += stock
    s += F(glied(kurve([((-14, -30), (-19, -27), (-19, -22), (-14, -17))], 5), 6, 5)) + pfote(-12, -17, -110, 6, 4.5, 3)
    s += F(glied(kurve([((14, -30), (19, -31), (21, -27), (18, -24))], 5), 6, 5)) + pfote(17, -24, 110, 6, 4.5, 3)
    s += kreis(-15, -62, 5) + kreis(15, -62, 5) + kreis(-15, -62, 2.2, FL, 1.3) + kreis(15, -62, 2.2, FL, 1.3)
    for sx in (-1, 1):
        s += F(zacken([(sx * 16, -56), (sx * 19, -50), (sx * 17, -43)], 3, seite=-sx, seed=90 + sx) + [(sx * 11, -50, "e")], FL, 2.0)
    s += kreis(0, -50, 18)
    s += F([(0, -49), (7, -47.5), (10, -42.5), (7, -38), (0, -37), (-7, -38), (-10, -42.5), (-7, -47.5)], FL, FEIN)
    s += glubsch(-7, -55, 6, 0.4, -0.2, 0.5) + glubsch(7, -55, 6, 0.4, -0.2, 0.5)
    s += tinte(form([(-3.6, -47), (3.6, -47), (2.2, -44), (0, -43.2), (-2.2, -44)]))
    s += linie("M-8,-41.5 C-4,-38.5 4,-38.5 8,-41.5", 1.8)
    s += eckig(-4, -40.5, 4, 6.5, FL, 1.8) + eckig(0, -40.5, 4, 6.5, FL, 1.8)
    for sx in (-1, 1):
        s += linie(f"M{f(sx * 9)},-44 L{f(sx * 19)},-46 M{f(sx * 9)},-42.5 L{f(sx * 18)},-41", 1.0)
    s += f'<path d="M-15,-63 L-12,-73 L12,-73 L15,-63 Z" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>'
    s += eckig(-21, -64, 42, 3.5, FL, 2.2)
    s += f'<path d="M0,-73 L0,-64 M-6,-72 L-7,-64 M6,-72 L7,-64" stroke="{INK}" stroke-width="1.4"/>'
    return s, (-52, -76, 58, 2)


def pfau(gruen=False):
    """Selbstdarstellung: Rad aus langen Federn mit Augenflecken, dazwischen kurze Federn, Krönchen, Augen genießerisch zu."""
    s = ""
    px, py = 0, -32
    rad = ""
    for a in (-90, 90, -65, 65, -39, 39, -13, 13):
        rad += f'<g transform="translate({px} {py}) rotate({a})">{feder(0, 0, 0, 40, 9, schaft=True)}</g>'
    for a in (-78, 78, -52, 52, -26, 26, 0):
        feder_ = (F([(0, 0, "e"), (-3.5, -16), (-10, -38), (-11, -50), (-6, -59), (0, -61, "e"), (6, -59), (11, -50), (10, -38), (3.5, -16)])
                  + F([(0, -40, "e"), (-6.5, -45), (-7, -51), (-3.5, -55.5), (0, -56), (3.5, -55.5), (7, -51), (6.5, -45)], FL, 1.8)
                  + kreis(0, -49.5, 2.6, FL, 1.6) + L([(0, -4), (0, -38)], 1.2))
        rad += f'<g transform="translate({px} {py}) rotate({a})">{feder_}</g>'
    s += regt("rad", rad, drehen=(px, py, 3))
    for x in (-5, 5):
        s += linie(f"M{f(x)},-10 L{f(x * 1.2)},-3", UMRISS) + L([(x * 1.2 - 0.5, -7), (x * 1.2 - 2.5 * (1 if x > 0 else -1) * -1, -8.5)], 1.6)
        s += vogelfuss(x * 1.2, -0.5, 4.5)
    for sx in (-1, 1):
        s += F([(sx * 9, -34, "e"), (sx * 15, -28), (sx * 16, -18), (sx * 13, -10, "e"), (sx * 11.5, -14, "e"), (sx * 9.5, -9, "e"),
                (sx * 8, -16)][::sx])
    s += F([(-13, -10), (-18, -21), (-15, -33), (-6, -40), (-5, -46), (5, -46), (6, -40), (15, -33), (18, -21), (13, -10), (0, -7)], SIG if gruen else FL)
    for x, y, a in ((-3, -70, -14), (0, -71, 0), (3, -70, 14)):
        e = dreh((x, y - 11), (x, y), a)
        s += L([(x, y), e], 1.6)
        s += F(drehe([(e[0], e[1] + 1, "e"), (e[0] - 2.2, e[1] - 1.5), (e[0], e[1] - 4.5, "e"), (e[0] + 2.2, e[1] - 1.5)], e, a), FL, 1.6)
    s += kreis(0, -56, 15)
    s += F([(-12, -60), (-6, -64.5), (-1.5, -61), (-6, -57.5)], FL, 1.3) + F([(12, -60), (6, -64.5), (1.5, -61), (6, -57.5)], FL, 1.3)
    s += wechsel(froh_auge(-6, -59.5, 3.8) + froh_auge(6, -59.5, 3.8),
                 glubsch(-6, -59.5, 4.6) + glubsch(6, -59.5, 4.6))
    s += tinte(form([(-3.5, -51, "e"), (3.5, -51, "e"), (0.6, -46.5, "e"), (-0.6, -46.5, "e")]))
    return s, (-64, -86, 64, 2)


def angsthase(gruen=False):
    """Angst: Ohren stocksteif mit Innenohr, große Hinterpfoten, Brustflaum, Pfoten an der Brust, Stummelschwanz."""
    s = ""
    for sx, teil in ((-1, "ohr_l"), (1, "ohr_r")):
        ohr = [(sx * 9, -60, "e"), (sx * 13, -72), (sx * 15, -90), (sx * 12, -105), (sx * 8, -103), (sx * 5, -88), (sx * 3, -62, "e")]
        innen = [(sx * 8, -66), (sx * 11, -78), (sx * 11.5, -92), (sx * 10, -99), (sx * 7.5, -90), (sx * 6.5, -74)]
        s += regt(teil, F(ohr[::sx]) + F(innen[::sx], FL, 1.5), drehen=(sx * 6, -61, sx * 12))
    s += zehenfuss(-11, 0, 15, 7, 4, -2) + zehenfuss(11, 0, 15, 7, 4, 2)
    s += flaeche("M-14,-6 C-17,-16 -14,-30 0,-31 C14,-30 17,-16 14,-6 C10,-2 -10,-2 -14,-6 Z", SIG if gruen else FL)
    s += F(glied(kurve([((-11, -26), (-14, -22), (-12, -18), (-6, -18))], 5), 5, 4)) + pfote(-5, -18.5, -100, 5, 3.5, 3)
    s += F(glied(kurve([((11, -26), (14, -22), (12, -18), (6, -18))], 5), 5, 4)) + pfote(5, -18.5, 100, 5, 3.5, 3)
    for sx in (-1, 1):
        s += F(zacken([(sx * 15, -54), (sx * 18, -47), (sx * 16, -40)], 2.8, seite=-sx, seed=103 + sx) + [(sx * 10, -46, "e")], FL, 2.0)
    s += kreis(0, -48, 17)
    s += glubsch(-7, -52, 7.5, 0, 0, 0.3) + glubsch(7, -52, 7.5, 0, 0, 0.3)
    s += tinte(form([(-2, -44.5, "e"), (2, -44.5, "e"), (0, -42.3, "e")])) + L([(0, -42.3), (0, -40.5)], 1.3)
    for sx in (-1, 1):
        s += linie(f"M{f(sx * 4)},-42 L{f(sx * 14)},-44 M{f(sx * 4)},-41 L{f(sx * 13.5)},-39.5", 1.0)
    s += wechsel(linie("M-6,-38.5 C-4,-40.5 -2,-36.5 0,-38.5 C2,-40.5 4,-36.5 6,-38.5", 1.8)
                 + eckig(-3, -38, 3, 4, FL, 1.5) + eckig(0, -38, 3, 4, FL, 1.5), ruhig(0, -39, 4.5))
    s += zeichen(linie("M-26,-56 C-24,-54 -28,-50 -26,-48 M26,-56 C28,-54 24,-50 26,-48", 1.8)
                 + linie("M-30,-60 C-28,-58 -32,-54 -30,-52 M30,-60 C32,-58 28,-54 30,-52", 1.4))
    return s, (-33, -107, 33, 2)


def kugelfisch(gruen=False):
    """Wichtigtuerei: aufgeblasen mit Stacheln, Flossen mit Strahlen, Schmollmund, Nase hoch."""
    s = ""
    schwanz = [(-28, -40, "e"), (-36, -46), (-44, -50, "e"), (-42, -43), (-46, -37, "e"), (-41, -35), (-44, -29, "e"), (-36, -33), (-28, -37, "e")]
    s += F(schwanz) + L([(-31, -39), (-40, -45)], 1.2) + L([(-31, -38.5), (-41, -38)], 1.2) + L([(-31, -38), (-39, -32)], 1.2)
    kreis_ = oval(0, -40, 29, 29, 24)
    stacheln = zacken(kreis_ + [kreis_[0]], 4.2, seite=-1, varianz=0.25, seed=111)
    s += F(stacheln[:-1], SIG if gruen else FL)
    for x, y in ((-14, -58), (-4, -63), (8, -61), (18, -55), (-20, -48)):
        s += kreis(x, y, 1.2, INK, 0)
    for sx, teil in ((1, "flosse_r"), (-1, "flosse_l")):
        fl = [(sx * 27, -46, "e"), (sx * 33, -51, "e"), (sx * 37, -48), (sx * 38.5, -44, "e"), (sx * 36.5, -40.5), (sx * 33, -38.5, "e"), (sx * 28, -41, "e")]
        s += regt(teil, F(fl[::sx]) + L([(sx * 29, -44), (sx * 35, -49)], 1.2) + L([(sx * 29, -43), (sx * 36, -42)], 1.2),
                  drehen=(sx * 29, -44, -sx * 28))
    for ex in (-10, 10):
        s += glubsch(ex, -48, 8, 0.2, -0.8, 0.5) + lid(ex, -48, 8, -0.1)
    s += L([(-19, -60, "e"), (-12, -62.5), (-4, -61, "e")], 2.0) + L([(4, -61, "e"), (12, -62.5), (19, -60, "e")], 2.0)
    s += wechsel(F([(-4, -31.5), (-2.5, -34), (0, -33), (2.5, -34), (4, -31.5), (2.5, -29), (0, -28.5), (-2.5, -29)], FL, 1.9)
                 + L([(-2.5, -31.3), (2.5, -31.3)], 1.3), ruhig(0, -32, 5))
    return s, (-48, -76, 42, -4)


def bedenkentraeger(gruen=False):
    """Bedenken: Kröte mit Warzen und Augenhöckern, hebt den Zeigefinger zum Aber, Schwimmfüße, Sorgenwolke."""
    s = ""
    for sx in (-1, 1):
        x = sx * 17
        s += F([(x - 10, 0, "e"), (x - 11, -3), (x - 6, -8), (x, -9.5), (x + 6, -8), (x + 11, -3), (x + 10, 0, "e"), (x + 6, 1.2),
                (x + 3, -1, "e"), (x, 1.4), (x - 3, -1, "e"), (x - 6, 1.2)])
    s += F(glied(kurve([((-22, -22), (-28, -18), (-30, -12), (-28, -8))], 5), 7, 5)) + pfote(-28, -8, 6, 7, 4, 3)
    finger = (F(glied(kurve([((22, -24), (28, -30), (30, -38), (29, -45))], 5), 7, 5.5))
              + F([(25, -47), (26, -51), (30, -52), (33, -50), (33.5, -46), (31, -43), (27, -43)])
              + F(glied(kurve([((30, -50.5), (30.3, -53), (30.6, -55.5), (31, -58))], 4), 4.2, 3.8))
              + L([(26, -47.5), (31, -47)], 1.3))
    s += regt("arm", finger, drehen=(22, -24, 14))
    s += flaeche("M-28,-10 C-34,-24 -30,-46 -16,-52 C-8,-56 8,-56 16,-52 C30,-46 34,-24 28,-10 "
                 "C20,-3 -20,-3 -28,-10 Z", SIG if gruen else FL)
    for x, y, r in ((-20, -26, 2.0), (-13, -18, 1.4), (19, -22, 1.8), (13, -14, 1.3), (-22, -40, 1.5), (23, -38, 1.4), (0, -12, 1.2)):
        s += kreis(x, y, r, FL, 1.3)
    s += kreis(-11, -54, 9.5) + kreis(11, -54, 9.5)
    s += F([(-24, -46), (-27, -42), (-24, -38), (-20, -41)], FL, 1.5) + F([(24, -46), (27, -42), (24, -38), (20, -41)], FL, 1.5)
    s += glubsch(-11, -55, 7, 0.2, 0.3, 0.5) + glubsch(11, -55, 7, -0.2, 0.3, 0.5)
    s += pupille(-3, -43, 1.0) + pupille(3, -43, 1.0)
    s += wechsel(linie("M-19,-67 C-15,-70 -9,-69 -4,-65 M4,-65 C9,-69 15,-70 19,-67", 2.0)
                 + linie("M-16,-34 C-9,-38 -4,-33 0,-35.5 C4,-38 9,-33 16,-35", 2.0), ruhig(0, -36, 8))
    s += zeichen(WS.wolke(0, -84))
    return s, (-34, -104, 36, 2)


def erdmaennchen(gruen=False):
    """Neugier: steht Wache auf der Kiste, Schwanz stützt, spitze Schnauze, Augenflecken, Bauchfeld, Krallen."""
    s = ""
    s += eckig(-18, -8, 36, 8) + L([(-6, -8), (-6, 0)], 1.4) + L([(7, -8), (7, 0)], 1.4)
    s += F(glied(kurve([((-6, -12), (-12, -13), (-18, -12), (-24, -16))], 6), 6, 2.2))
    s += tinte(form([(-21.5, -13.6), (-24.8, -16.6, "e"), (-23.4, -12.2)]))
    for sx in (-1, 1):
        s += F([(sx * 1.5, -8, "e"), (sx * 1.5, -17), (sx * 6, -18), (sx * 9, -13), (sx * 9.5, -8, "e")][::sx])
        for k in (3.5, 6, 8.5):
            s += linie(f"M{f(sx * k)},-8 L{f(sx * (k + 0.8))},-6", 1.3)
    s += flaeche("M-12,-12 C-15,-30 -14,-54 -10,-62 C-6,-68 6,-68 10,-62 C14,-54 15,-30 12,-12 "
                 "C8,-8 -8,-8 -12,-12 Z", SIG if gruen else FL)
    s += F([(0, -52), (6, -48), (7.5, -34), (6, -18), (0, -14), (-6, -18), (-7.5, -34), (-6, -48)], FL, 1.4)
    for sx in (-1, 1):
        s += F(glied(kurve([((sx * 9, -52), (sx * 12, -48), (sx * 10, -44), (sx * 6, -42))], 5), 4.6, 3.6))
        s += pfote(sx * 5.5, -42, -sx * 10, 4.5, 3.6, 3, krallen=True)
    s += F([(-13, -82), (-15, -78), (-13, -75), (-9.5, -78)]) + F([(13, -82), (15, -78), (13, -75), (9.5, -78)])
    s += F([(0, -93), (8, -91), (13, -84), (13, -76), (9, -70), (4, -66.5), (0, -64.5), (-4, -66.5), (-9, -70), (-13, -76), (-13, -84), (-8, -91)])
    for sx in (-1, 1):
        s += F([(sx * 2, -84), (sx * 7, -86), (sx * 11.5, -82), (sx * 11, -75), (sx * 7, -72.5), (sx * 2.5, -75.5)][::sx], FL, 1.5)
    s += (glubsch(-5.5, -79.5, 4.2, 0.9, -0.3, 0.55, blick=("blick", -0.9, -0.3))
          + glubsch(5.5, -79.5, 4.2, 0.9, -0.3, 0.55, blick=("blick", -0.9, -0.3)))
    s += tinte(form([(-2, -70.5, "e"), (2, -70.5, "e"), (0, -68.2, "e")]))
    s += wechsel(f'<ellipse cx="0" cy="-66" rx="1.4" ry="1.7" fill="{FL}" stroke="{INK}" stroke-width="1.5"/>',
                 ruhig(0, -66.5, 2.6))
    return s, (-27, -97, 22, 2)


def sturer_bock(gruen=False):
    """Sturheit: Arme verschränkt, gespaltene Hufe, gedrehte Hörner mit Ringen, Spitzbart, Ohren waagerecht."""
    s = ""
    for sx in (-1, 1):
        x = sx * 8
        s += F([(x - 6, 0, "e"), (x - 5.5, -4), (x - 3, -7), (x + 3, -7), (x + 5.5, -4), (x + 6, 0, "e"), (x + 0.8, 0, "e"), (x, -3.2, "e"), (x - 0.8, 0, "e")])
    s += F(zotteln(oval(0, -21, 17, 15, 12), 2.2, lehne=0.3, seed=121, varianz=0.25), SIG if gruen else FL)
    s += F(glied(kurve([((-15, -28), (-8, -20), (4, -20), (12, -23))], 6), 6.5, 5.5))
    s += F([(11, -27, "e"), (15, -27), (17.5, -24), (15, -20.5), (11, -20.5, "e"), (13.5, -24, "e")])
    s += F(glied(kurve([((15, -30), (8, -24), (-4, -23), (-12, -24))], 6), 6.5, 5.5))
    s += F([(-11, -27.5, "e"), (-15, -27.5), (-17.5, -24.5), (-15, -21), (-11, -21, "e"), (-13.5, -24.5, "e")])
    koerper, s = s, ""
    for sx in (-1, 1):
        horn = kurve([((sx * 7, -68), (sx * 14, -79), (sx * 28, -78), (sx * 29, -67)),
                      ((sx * 29, -67), (sx * 29.5, -59), (sx * 21, -56), (sx * 19, -62))], 7)
        s += F(glied(horn, 9, 4))
        for t in (0.2, 0.35, 0.5, 0.65):
            i = int(t * (len(horn) - 1))
            a, b = horn[i - 1], horn[i + 1]
            dx, dy = b[0] - a[0], b[1] - a[1]
            l = math.hypot(dx, dy) or 1
            w = (9 + (4 - 9) * t) / 2
            s += L([(horn[i][0] - dy / l * w, horn[i][1] + dx / l * w), (horn[i][0] + dy / l * w, horn[i][1] - dx / l * w)], 1.3)
    s += F([(-5, -40, "e"), (-6, -34), (-3, -30), (0, -24, "e"), (2, -29), (5.5, -33), (5, -40, "e")])
    for sx in (-1, 1):
        s += F([(sx * 13, -59, "e"), (sx * 20, -61.5), (sx * 27, -59, "e"), (sx * 21, -55), (sx * 14, -55.5, "e")][::sx])
        s += L([(sx * 16, -57.5), (sx * 23, -58.5)], 1.2)
    s += F([(0, -72), (9, -70), (15, -63), (15, -53), (12, -45), (8, -39.5), (0, -37.5), (-8, -39.5), (-12, -45), (-15, -53), (-15, -63), (-9, -70)])
    s += wechsel(linie("M-11,-58 L-3,-57 M3,-57 L11,-58", 2.2)
                 + L([(-12, -65, "e"), (-7, -62), (-2, -60.5, "e")], 2.0) + L([(2, -60.5, "e"), (7, -62), (12, -65, "e")], 2.0),
                 glubsch(-7, -57.5, 4.6) + glubsch(7, -57.5, 4.6))
    s += L([(-3.5, -48.5), (-2, -46.5)], 1.6) + L([(3.5, -48.5), (2, -46.5)], 1.6)
    s += wechsel(linie("M-4,-42.5 L4,-42.5", 2.0), ruhig(0, -43, 4))
    return koerper + regt("kopf", s, schieben=(0, 4)), (-36, -82, 36, 2)


def gluehwuermchen(gruen=False):
    """Lichtblick: Leuchtsegmente am Hinterleib, Halsschild über dem Köpfchen, Deckflügel, ein Hautflügel, drei Beinchen."""
    s = ""
    for a in (120, 160, 200, 240, 280):
        s += strahl(-14, -30, 24, 30, a)
    for x0, y0, x1, y1, x2, y2 in ((-2, -32, 1, -26, -1, -21), (4, -33, 8, -27, 7, -22), (9, -35, 14, -30, 15, -25)):
        s += linie(f"M{f(x0)},{f(y0)} L{f(x1)},{f(y1)} L{f(x2)},{f(y2)}", 1.8)
    s += kreis(-14, -30, 17, SIG if gruen else FL)
    s += linie("M-6,-44 C-1,-38 -1,-24 -7,-16", 1.5) + linie("M-1,-40 C2,-34 2,-27 -1,-21", 1.5)
    s += regt("fluegel", f'<ellipse cx="-1" cy="-54" rx="14" ry="7" transform="rotate(-28 -1 -54)" fill="{FL}" '
                         f'stroke="{INK}" stroke-width="{UMRISS}"/>' + L([(10, -58), (-1, -54), (-11, -49)], 1.2), drehen=(9, -57, -22))
    s += F([(1, -36, "e"), (2, -44), (7, -48.5), (12, -46), (12, -38), (8, -33.5)])
    s += F([(4, -46, "e"), (5, -49), (10, -51), (15, -49), (13, -44.5), (8, -43)])
    s += linie("M16,-53 L13,-60 L11,-67 M22,-52 L25,-58 L28,-64", 2.0)
    s += kreis(11, -68.5, 2.4, FL, 2.0) + kreis(28.5, -65.5, 2.4, FL, 2.0)
    s += F([(10, -48), (12, -53), (18, -55), (24, -53), (27.5, -46), (25, -39), (18, -35.5), (11, -38.5), (8.5, -43)], FL, UMRISS)
    s += F([(9.5, -50), (13, -55), (18, -57.5), (24, -55.5), (27, -49.5), (24, -50.5), (18, -52), (12, -50.5)], FL, 1.8)
    s += pupille(14.5, -45, 2) + pupille(21.5, -45, 2)
    s += glanz(15.2, -45.8, 0.7) + glanz(22.2, -45.8, 0.7)
    s += linie("M14.5,-40 Q18,-37.5 21.5,-40", 1.8)
    return s, (-45, -72, 32, 2)


def neu(key):
    return globals()[key.replace("-", "_")]
