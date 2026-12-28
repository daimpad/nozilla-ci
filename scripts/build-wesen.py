#!/usr/bin/env python3
"""Fabelwesen im Erscheinungsbild von nozilla als SVG-Vorlagen.

Schreibt nach project/assets/wesen/:

    wesen-<name>.svg           jedes Wesen im Grundmaß der Hausfigur
    wesen-<name>-gruen.svg     dasselbe Wesen mit seiner grünen Stelle
    wesen-uebersicht.svg       alle Wesen mit Eigenschaft neben der Hausfigur
    wesen-gesichter.svg        jedes Wesen vor und nach dem Wechsel des Gesichts
    wesen-regung.svg           jedes Wesen in Ruhe und im Ausschlag seiner Regung im Stand

Die Regeln stehen in `WESEN.md`. Kurz: Jedes Wesen verkörpert eine
übersteigerte menschliche Eigenschaft und tritt nur mit Zweck auf, nie als
Schmuck. Eigene Regeln gegenüber den Tieren: zwei Augen, Mund, Vorderansicht,
übersteigerte Proportionen. Es bleibt beim CI: Umriss 2,5, feine Linien 1,8,
Weiß, Tinte, eine grüne Stelle, Lebewesen rund, Dinge eckig (Hausregel 31).

Aufruf:

    python3 scripts/build-wesen.py           schreibt die Vorlagen
    python3 scripts/build-wesen.py --check   prüft, ob sie aktuell sind, jedes Wesen außer
                                             OHNE_GESICHT vor dem Wechsel des Gesichts anders aussieht
                                             und jede Regung zu den Teilen ihrer Zeichnung passt
"""
import importlib.util
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "project", "assets", "wesen")

_spec = importlib.util.spec_from_file_location("figur", os.path.join(ROOT, "scripts", "build-figur.py"))
figur = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(figur)

INK, FL, SIG, PAPIER = figur.INK, figur.FL, figur.SIG, figur.PAPIER
UMRISS = figur.UMRISS     # 2,5 wie die Hausfigur
FEIN = 1.8                # feine Linien wie Mund und Brauen der Figur
f = figur.f


# ── Bausteine ────────────────────────────────────────────────────────────────

def flaeche(d, fill=FL, w=UMRISS):
    return (f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{f(w)}" '
            f'stroke-linejoin="round" stroke-linecap="round"/>')


def linie(d, w=FEIN):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{f(w)}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


def kreis(x, y, r, fill=FL, w=UMRISS):
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{fill}" stroke="{INK}" stroke-width="{f(w)}"/>'


def kreis_pfad(x, y, r):
    """Kreis als Pfad aus vier Bézierbögen (für mehrere Kreise in einer Fläche)."""
    c = r * 0.5523
    return (f"M{f(x - r)},{f(y)} C{f(x - r)},{f(y - c)} {f(x - c)},{f(y - r)} {f(x)},{f(y - r)} "
            f"C{f(x + c)},{f(y - r)} {f(x + r)},{f(y - c)} {f(x + r)},{f(y)} "
            f"C{f(x + r)},{f(y + c)} {f(x + c)},{f(y + r)} {f(x)},{f(y + r)} "
            f"C{f(x - c)},{f(y + r)} {f(x - r)},{f(y + c)} {f(x - r)},{f(y)} Z")


def versetzt(d, k, dx=0.0, dy=0.0):
    """Ein Pfad mit absoluten Punkten (M, L, C, Q, Z) im Maß k an einem anderen Ort."""
    n = iter(range(len(d)))
    return re.sub(r"-?\d+(?:\.\d+)?", lambda m: f(float(m.group()) * k + (dy if next(n) % 2 else dx)), d)


def spiegelt(d, sx):
    """Derselbe Pfad, bei sx = −1 an der senkrechten Achse gespiegelt."""
    n = iter(range(len(d)))
    return d if sx > 0 else re.sub(r"-?\d+(?:\.\d+)?", lambda m: m.group() if next(n) % 2 else f(-float(m.group())), d)


def zug(p):
    """Weicher geschlossener Zug durch die Punkte p (Catmull-Rom), wie tierkurve in project/effekte/kern/tiere.js."""
    n = len(p)
    d = f"M{f(p[0][0])},{f(p[0][1])}"
    for i in range(n):
        a, b, c, e = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        d += (f" C{f(b[0] + (c[0] - a[0]) / 6)},{f(b[1] + (c[1] - a[1]) / 6)} "
              f"{f(c[0] - (e[0] - b[0]) / 6)},{f(c[1] - (e[1] - b[1]) / 6)} {f(c[0])},{f(c[1])}")
    return d + " Z"


def pupille(x, y, r):
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{INK}"/>'


def eckig(x, y, w, h, fill=FL, sw=UMRISS):
    return (f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="{fill}" '
            f'stroke="{INK}" stroke-width="{f(sw)}" stroke-linejoin="miter"/>')


def buckel(punkte, r_faktor=0.62):
    """Umriss aus runden Buckeln: je zwei Nachbarpunkte durch einen Bogen nach außen.
    Punkte im Uhrzeigersinn (Bildschirm), geschlossen."""
    d = f"M{f(punkte[0][0])},{f(punkte[0][1])} "
    for i in range(len(punkte)):
        x0, y0 = punkte[i]; x1, y1 = punkte[(i + 1) % len(punkte)]
        r = math.hypot(x1 - x0, y1 - y0) * r_faktor
        d += f"A{f(r)} {f(r)} 0 0 1 {f(x1)},{f(y1)} "
    return d + "Z"


def oval_punkte(cx, cy, rx, ry, n, start=0.0, bis=2 * math.pi, form=2.6):
    """Punkte auf einer Superellipse, im Uhrzeigersinn auf dem Bildschirm."""
    pts = []
    for i in range(n):
        t = start + (bis - start) * i / n
        c, s = math.cos(t), math.sin(t)
        x = cx + rx * math.copysign(abs(c) ** (2 / form), c)
        y = cy + ry * math.copysign(abs(s) ** (2 / form), s)
        pts.append((x, y))
    return pts


def roehre(d, breite):
    """Runde Röhre mit Umriss: erst Tinte, dann Weiß darüber (Schwanz, Arm)."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{f(breite + 2 * UMRISS)}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{FL}" stroke-width="{f(breite)}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


# ── Wechsel des Gesichts (WESEN.md, Abschnitt Bewegung) ──────────────────────
# Ein Wechsel des Gesichts ist eine Bewegung: Pupillen und Lider laufen auf der Hauskurve (u),
# Mund, Brauen und geschlossene Augen wechseln in der Mitte, ein Zeichen steht am Ende (t). Die
# Vorlagen zeigen das Gesicht danach (u = t = 1). Davor schaut das Wesen ruhig nach vorn:
# Pupillen in der Mitte, kein Lid, ein kleiner geschlossener Mund, kein Zeichen.
_GESICHT = [1.0, 1.0]


def mit_gesicht(fn, gruen=False, u=1.0, t=None, regung=None):
    """Zeichnung eines Wesens im Wechsel des Gesichts: u (0 … 1, schon auf der Hauskurve) führt
    Pupillen und Lider, t (0 … 1, die Zeit der Bewegung) wechselt in der Mitte den Mund und
    zeigt am Ende das Zeichen. Ohne t ist t = u. regung: Ausschlag der Teile und Blinzeln in
    diesem Bild ({"a": {teil: −1 … 1}, "zu": bool}, Abschnitt Regung)."""
    alt, alt_r = _GESICHT[:], dict(_REGUNG)
    _GESICHT[:] = [u, u if t is None else t]
    _REGUNG.clear()
    _REGUNG.update(regung or {})
    try:
        return fn(gruen)
    finally:
        _GESICHT[:] = alt
        _REGUNG.clear()
        _REGUNG.update(alt_r)


def wechsel(danach, davor=""):
    """Teile des Gesichts, die in der Mitte des Wechsels umspringen (Mund, Brauen, Augen zu)."""
    return danach if _GESICHT[1] >= 0.5 else davor


def zeichen(svg):
    """Ein Zeichen (!, ?, Z, Wolke, Zittern) steht am Ende des Wechsels."""
    return svg if _GESICHT[1] >= 1 else ""


# ── Regung im Stand (WESEN.md, Abschnitt Regung) ─────────────────────────────
# Im Stand macht jedes Wesen wenige Bewegungen, die für sein Tier typisch sind, im Takt: einen Stoß
# aus wenigen Schlägen (hin und zurück), dann Ruhe. Offene Augen blinzeln ab und zu. Die Zeichnung
# nennt mit regt() die Teile, die sich regen, und wie weit sie drehen oder rücken; REGUNG sagt, in
# welcher Folge und wie oft. build-kamera.py legt die Stöße in den Stand des Wesens und gibt je Bild
# den Ausschlag jedes Teils. Ohne Regung zeichnet alles genau wie die Vorlage.
_REGUNG = {}
ZU_BILDER = 3     # so viele Bilder sind die Augen beim Blinzeln zu


def regt(name, svg, drehen=None, schieben=None):
    """Ein Teil, das sich regt: drehen=(cx, cy, Grad) um einen Punkt oder schieben=(dx, dy). Beim
    Ausschlag a (−1 … 1) dreht oder rückt es um das a-Fache; ohne Ausschlag bleibt es, wie es ist."""
    if "benutzt" in _REGUNG:
        _REGUNG["benutzt"].add(name)
    a = _REGUNG.get("a", {}).get(name, 0.0)
    if not a:
        return svg
    if drehen:
        cx, cy, grad = drehen
        return f'<g transform="rotate({f(grad * a)} {f(cx)} {f(cy)})">{svg}</g>'
    dx, dy = schieben
    return f'<g transform="translate({f(dx * a)} {f(dy * a)})">{svg}</g>'


def takt(name, folge, hin, zurueck, halten=0, abstand=None, zyklus=120, blinzeln=130):
    """Eine Regung: name (was das Wesen tut), folge (je Schlag die Teile; „-teil“ schlägt zur anderen
    Seite), hin, halten, zurueck (Bilder eines Schlags), abstand (Bilder von Schlag zu Schlag,
    mindestens ein Schlag), zyklus (Bilder von Stoß zu Stoß), blinzeln (Bilder von Blinzeln zu
    Blinzeln, 0 ohne)."""
    return {"name": name, "folge": folge, "hin": hin, "halten": halten, "zurueck": zurueck,
            "abstand": abstand or hin + halten + zurueck, "zyklus": zyklus, "blinzeln": blinzeln}


def stoss_bilder(r):
    """So viele Bilder dauert ein Stoß der Regung r."""
    return (len(r["folge"]) - 1) * r["abstand"] + r["hin"] + r["halten"] + r["zurueck"]


def ausschlag(r, c, kurve):
    """Ausschlag der Teile im Bild c eines Stoßes (0 … stoss_bilder − 1): {teil: −1 … 1}. Ein Schlag
    geht in hin Bildern auf der Kurve hinaus, hält, und kommt in zurueck Bildern zurück."""
    a = {}
    for b, teile in enumerate(r["folge"]):
        w = c - b * r["abstand"]
        if not 0 <= w < r["hin"] + r["halten"] + r["zurueck"]:
            continue
        if w < r["hin"]:
            v = kurve(w / r["hin"])
        elif w < r["hin"] + r["halten"]:
            v = 1.0
        else:
            v = 1 - kurve((w - r["hin"] - r["halten"]) / r["zurueck"])
        for t in teile:
            a[t.lstrip("-")] = -v if t.startswith("-") else v
    return a


def ruhig(x, y, b=4.0):
    """Mund vor dem Wechsel: klein, geschlossen, ein leichtes Lächeln."""
    return linie(f"M{f(x - b)},{f(y)} Q{f(x)},{f(y + b * 0.45)} {f(x + b)},{f(y)}")


def glanz(x, y, r=1.3):
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{FL}"/>'


def glubsch(x, y, r, px=0.0, py=0.0, k=0.5, blick=None):
    """Großes Auge: weiß mit Umriss, Pupille k·r, ein Glanzpunkt (nie zwei). px, py: Blick (−1…1).
    blick=(teil, px, py): in der Regung gleitet der Blick dorthin. Beim Blinzeln ist es zu."""
    if _REGUNG.get("zu"):
        return kreis(x, y, r, FL, 2.2) + linie(
            f"M{f(x - r * 0.72)},{f(y + r * 0.1)} Q{f(x)},{f(y + r * 0.55)} {f(x + r * 0.72)},{f(y + r * 0.1)}", 2.2)
    u = _GESICHT[0]
    if u < 1:
        px, py, k = px * u, py * u, 0.5 + (k - 0.5) * u
    if blick:
        if "benutzt" in _REGUNG:
            _REGUNG["benutzt"].add(blick[0])
        a = abs(_REGUNG.get("a", {}).get(blick[0], 0.0))
        px, py = px + (blick[1] - px) * a, py + (blick[2] - py) * a
    rp = r * k
    cx, cy = x + px * (r - rp - 1.2), y + py * (r - rp - 1.2)
    return (kreis(x, y, r, FL, 2.2) + pupille(cx, cy, rp)
            + glanz(cx + rp * 0.38, cy - rp * 0.38, rp * 0.32))


def lid(x, y, r, tief=0.1):
    """Oberlid: deckt das Auge bis tief·r unter der Mitte (schläfrig, verschmitzt). Im Wechsel
    des Gesichts sinkt es vom oberen Rand des Auges herab."""
    u = _GESICHT[0]
    if _REGUNG.get("zu"):
        return ""
    if u < 1:
        tief = -1 + (tief + 1) * u
        if tief <= -0.97:
            return ""
    yy = y + tief * r
    dx = math.sqrt(max(r * r - (yy - y) ** 2, 0))
    return flaeche(f"M{f(x - dx)},{f(yy)} A{f(r)} {f(r)} 0 {1 if tief > 0 else 0} 1 {f(x + dx)},{f(yy)} Z", FL, 2.2)


def froh_auge(x, y, b=4.5, w=2.2):
    """Geschlossenes, glückliches Auge: Bogen nach oben."""
    return linie(f"M{f(x - b)},{f(y + 1)} Q{f(x)},{f(y - b)} {f(x + b)},{f(y + 1)}", w)


def punkt(x, y, r):
    return pupille(x, y, r)


def zehen(x, n=3, r=2.2, y=-2):
    return "".join(kreis(x + (i - (n - 1) / 2) * r * 1.8, y, r) for i in range(n))


def rahmen(x, y, w, h, sw=2.0):
    """Eckiger Rahmen ohne Fläche (Brille, Glas)."""
    return (f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="none" '
            f'stroke="{INK}" stroke-width="{f(sw)}" stroke-linejoin="miter"/>')


def fragezeichen(x, y):
    return (linie(f"M{f(x - 4)},{f(y - 9)} C{f(x - 4)},{f(y - 15)} {f(x + 4)},{f(y - 15)} {f(x + 4)},{f(y - 9)} "
                  f"C{f(x + 4)},{f(y - 5)} {f(x)},{f(y - 5)} {f(x)},{f(y - 1)}", 2.2)
            + pupille(x, y + 3.5, 1.5))


def ausruf(x, y):
    return (f'<path d="M{f(x - 2)},{f(y - 14)} L{f(x + 2)},{f(y - 14)} L{f(x + 1)},{f(y - 3)} L{f(x - 1)},{f(y - 3)} Z" '
            f'fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>' + pupille(x, y + 1.5, 1.6))


def wolke(x, y):
    """Zeichen: kleine Sorgenwolke mit drei Tropfen."""
    s = flaeche(f"M{f(x - 12)},{f(y)} C{f(x - 18)},{f(y)} {f(x - 18)},{f(y - 8)} {f(x - 12)},{f(y - 9)} "
                f"C{f(x - 11)},{f(y - 16)} {f(x - 2)},{f(y - 18)} {f(x + 2)},{f(y - 12)} "
                f"C{f(x + 6)},{f(y - 16)} {f(x + 14)},{f(y - 13)} {f(x + 13)},{f(y - 7)} "
                f"C{f(x + 18)},{f(y - 6)} {f(x + 18)},{f(y)} {f(x + 12)},{f(y)} Z", FL, 2.0)
    for dx in (-7, 0, 7):
        s += linie(f"M{f(x + dx)},{f(y + 4)} L{f(x + dx - 1.5)},{f(y + 8)}", 1.8)
    return s


def topfpflanze(x, y):
    """Kleine Topfpflanze (Ding): Topf eckig, drei Blätter rund."""
    s = ""
    s += linie(f"M{f(x)},{f(y - 12)} L{f(x)},{f(y - 30)} M{f(x)},{f(y - 22)} L{f(x - 7)},{f(y - 30)} "
               f"M{f(x)},{f(y - 24)} L{f(x + 7)},{f(y - 33)}", 2.0)
    for bx, by, r in ((x - 9, y - 33, 5), (x + 9, y - 36, 5), (x, y - 36, 5.5)):
        s += kreis(bx, by, r)
    s += eckig(x - 9, y - 13, 18, 13)
    return s


def lemming(x, y, mimik, gruen=False):
    s = ""
    s += flaeche(f"M{f(x - 9)},{f(y)} C{f(x - 10)},{f(y - 3)} {f(x - 7)},{f(y - 5)} {f(x - 4)},{f(y - 5)} "
                 f"C{f(x - 1)},{f(y - 5)} {f(x)},{f(y - 3)} {f(x - 1)},{f(y)} Z")
    s += flaeche(f"M{f(x + 1)},{f(y)} C{f(x)},{f(y - 3)} {f(x + 2)},{f(y - 5)} {f(x + 5)},{f(y - 5)} "
                 f"C{f(x + 8)},{f(y - 5)} {f(x + 10)},{f(y - 3)} {f(x + 9)},{f(y)} Z")
    s += kreis(x - 9, y - 30, 4) + kreis(x + 9, y - 30, 4)
    s += flaeche(f"M{f(x)},{f(y - 34)} C{f(x + 13)},{f(y - 34)} {f(x + 16)},{f(y - 22)} {f(x + 15)},{f(y - 14)} "
                 f"C{f(x + 14)},{f(y - 6)} {f(x + 8)},{f(y - 3)} {f(x)},{f(y - 3)} C{f(x - 8)},{f(y - 3)} {f(x - 14)},{f(y - 6)} "
                 f"{f(x - 15)},{f(y - 14)} C{f(x - 16)},{f(y - 22)} {f(x - 13)},{f(y - 34)} {f(x)},{f(y - 34)} Z",
                 SIG if gruen else FL)
    if mimik == "froh":
        s += froh_auge(x - 5, y - 21, 3.2) + froh_auge(x + 5, y - 21, 3.2)
        s += linie(f"M{f(x - 4)},{f(y - 13)} C{f(x - 2)},{f(y - 10)} {f(x + 2)},{f(y - 10)} {f(x + 4)},{f(y - 13)}", 1.8)
    else:
        s += glubsch(x - 5, y - 21, 5, 0.3, 0.9, 0.34) + glubsch(x + 5, y - 21, 5, 0.3, 0.9, 0.34)
        s += f'<ellipse cx="{f(x + 1)}" cy="{f(y - 11)}" rx="2.2" ry="2.8" fill="{FL}" stroke="{INK}" stroke-width="1.8"/>'
    s += pupille(x, y - 16, 1.3)
    return s


# ── Wesen ─────────────────────────────────────────────────────────────────────

def echse(gruen=False):
    s = ""
    # wilder Ringelschwanz mit Buckeln
    s += roehre("M-4,-14 C-20,-14 -38,-12 -42,-26 C-45,-37 -36,-43 -30,-39 C-26,-36 -29,-31 -33,-32", 8)
    for fx in (-7, 7):
        for dx in (-4, 0, 4):
            s += kreis(fx + dx, -2, 2.2)
        s += flaeche(f"M{f(fx - 6.5)},-1 C{f(fx - 7)},-5 {f(fx - 4)},-8 {f(fx)},-8 "
                     f"C{f(fx + 4)},-8 {f(fx + 7)},-5 {f(fx + 6.5)},-1 Z")
    # Ärmchen: beide weit raus, rechts winkt
    s += roehre("M-10,-20 C-15,-18 -17,-14 -17,-10", 5)
    s += regt("arm", roehre("M10,-22 C18,-24 26,-30 30,-40", 5), drehen=(10, -22, -18))
    body = SIG if gruen else FL
    s += flaeche("M-11,-5 C-14,-13 -11,-26 0,-27 C11,-26 14,-13 11,-5 C8,-2 -8,-2 -11,-5 Z", body)
    s += linie("M-5,-20 C-7,-15 -6,-9 0,-7.5 C6,-9 7,-15 5,-20")
    # Schopf: fünf Buckel wild durcheinander
    for x, y, r in ((-6, -82, 2.6), (7, -84, 2.8), (2, -91, 2.6), (-2, -86, 3.4), (1, -77, 4.4)):
        s += kreis(x, y, r)
    # riesiger Kopf
    s += flaeche("M-27,-48 C-28,-63 -15,-72 0,-72 C15,-72 28,-63 27,-48 "
                 "C27,-35 15,-29 0,-29 C-15,-29 -27,-35 -27,-48 Z")
    # Glubschaugen, die in verschiedene Richtungen schauen
    s += glubsch(-13, -67, 11.5, -0.2, 0.5, 0.52)
    s += glubsch(13, -67, 11.5, 0.6, -0.3, 0.52)
    # Grinsen mit herausgestreckter Zunge
    s += wechsel(flaeche("M2,-41 C2,-34 5,-31 8,-31 C11,-31 13,-34 12,-41 Z", FL, 2.0)
                 + linie("M7,-39 L7,-34", 1.5)
                 + linie("M-17,-45 C-10,-38 8,-37 18,-46", 2.2), ruhig(0, -43, 7))
    s += pupille(-4, -51, 1.1) + pupille(4, -51, 1.1)
    return s, (-55, -95, 35, 2)


def yeti(gruen=False):
    s = ""
    s += flaeche("M-50,0 C-58,-5 -52,-16 -34,-16 C-16,-16 -12,-5 -16,0 Z")
    s += flaeche("M16,0 C12,-5 16,-16 34,-16 C52,-16 58,-5 50,0 Z")
    pts = oval_punkte(0, -70, 70, 72, 24, form=2.2)
    s += flaeche(buckel(pts, 0.62), SIG if gruen else FL)
    for sx in (-1, 1):
        arm = [(sx * 52, -106), (sx * 66, -98), (sx * 72, -82), (sx * 72, -64), (sx * 68, -48),
               (sx * 59, -42), (sx * 54, -52), (sx * 54, -70), (sx * 52, -88)]
        if sx < 0:
            arm = arm[::-1]
        s += flaeche(buckel(arm, 0.6))
    # Kopf unschuldig schief, Öhrchen, riesige Augen schauen weg, Pfeifmund
    g = ""
    g += kreis(-27, -118, 6) + kreis(27, -118, 6)
    g += flaeche("M-26,-114 C-26,-130 -13,-136 0,-136 C13,-136 26,-130 26,-114 "
                 "C26,-99 13,-92 0,-92 C-13,-92 -26,-99 -26,-114 Z", FL, FEIN + 0.4)
    g += glubsch(-10, -118, 9, 0.95, -0.1, 0.5) + glubsch(10, -118, 9, 0.95, -0.1, 0.5)
    g += linie("M-18,-131 C-14,-134 -8,-134 -4,-132 M4,-132 C8,-134 14,-134 18,-131", 1.8)
    g += wechsel(f'<circle cx="3" cy="-102" r="3" fill="none" stroke="{INK}" stroke-width="2"/>', ruhig(0, -103, 6))
    s += regt("kopf", f'<g transform="rotate(-10 0 -112)">{g}</g>', drehen=(0, -94, 8))
    s += flaeche("M-40,-126 C-50,-128 -56,-132 -58,-136 C-52,-136 -44,-134 -38,-131")
    s += flaeche("M40,-126 C50,-128 56,-132 58,-136 C52,-136 44,-134 38,-131")
    # versteckt sich hinter einer viel zu kleinen Topfpflanze
    s += topfpflanze(0, -18)
    return s, (-76, -146, 76, 3)


def ideenvogel(gruen=False):
    """Geistesblitz: klein, langbeinig, Augen weit auf, Federn stehen, Blitz über dem Kopf."""
    s = ""
    s += linie("M-6,-30 L-8,-3 M6,-30 L8,-3", UMRISS) + zehen(-8, 2, 2.0) + zehen(8, 2, 2.0)
    # Flügel hochgerissen
    s += regt("fluegel_l", flaeche("M-14,-50 C-24,-56 -32,-68 -30,-76 C-24,-72 -18,-64 -12,-58 Z"),
              drehen=(-13, -54, -30))
    s += regt("fluegel_r", flaeche("M14,-50 C24,-56 32,-68 30,-76 C24,-72 18,-64 12,-58 Z"), drehen=(13, -54, 30))
    s += flaeche("M0,-60 C12,-60 18,-50 18,-42 C18,-33 10,-28 0,-28 C-10,-28 -18,-33 -18,-42 "
                 "C-18,-50 -12,-60 0,-60 Z")
    # drei Federn stehen senkrecht wie elektrisiert
    for x, h in ((-7, 14), (0, 18), (7, 14)):
        s += flaeche(f"M{f(x - 2.5)},-90 C{f(x - 3)},{f(-92 - h * 0.6)} {f(x - 1)},{f(-90 - h)} {f(x)},{f(-90 - h)} "
                     f"C{f(x + 1)},{f(-90 - h)} {f(x + 3)},{f(-92 - h * 0.6)} {f(x + 2.5)},-90 Z")
    s += kreis(0, -74, 19)
    s += glubsch(-8, -77, 8.5, 0.2, -0.75, 0.42) + glubsch(8, -77, 8.5, 0.2, -0.75, 0.42)
    # Schnabel offen: „Oh!“
    s += f'<path d="M-4,-65 L4,-65 L0,-60 Z" fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    s += wechsel(f'<path d="M-3,-58 L3,-58 L0,-54 Z" fill="{FL}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/>')
    # der Geistesblitz (eckig, die grüne Stelle)
    s += (f'<path d="M24,-124 L34,-124 L28,-112 L35,-112 L20,-94 L24,-107 L18,-107 Z" '
          f'fill="{SIG if gruen else FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>')
    return s, (-34, -126, 38, 2)


def schnecke(gruen=False):
    s = ""
    s += linie("M-220,-0.5 L-44,-0.5", 1.5)
    body = SIG if gruen else FL
    s += regt("fuehler_l", linie("M31,-46 C26,-56 30,-64 24,-72", UMRISS), drehen=(31, -46, -9))
    s += regt("fuehler_r", linie("M46,-46 C52,-54 50,-62 58,-68", UMRISS), drehen=(46, -46, 9))
    s += flaeche("M-52,0 C-54,-6 -46,-8 -24,-8 L12,-8 C18,-8 20,-16 20,-28 "
                 "C20,-42 28,-50 38,-50 C48,-50 56,-42 56,-28 C56,-14 54,-4 47,0 Z", body)
    for ex, ey, teil, bx, grad in ((23, -78, "fuehler_l", 31, -9), (59, -74, "fuehler_r", 46, 9)):
        s += regt(teil, glubsch(ex, ey, 9, 0, 0.55, 0.5) + lid(ex, ey, 9, 0.35), drehen=(bx, -46, grad))
    # gähnt, dass der ganze Kopf aufgeht
    s += wechsel(f'<ellipse cx="38" cy="-25" rx="6.5" ry="9" fill="{FL}" stroke="{INK}" stroke-width="2.2"/>'
                 + linie("M29,-38 C31,-39.5 34,-39.5 36,-38 M40,-38 C42,-39.5 45,-39.5 47,-38", 1.8), ruhig(38, -28, 6))
    s += zeichen(linie("M68,-96 L77,-96 L68,-87 L77,-87", 2.2))
    x, y = -44, -8
    for w, dx, rot in [(52, 0, 0), (48, 3, 0), (54, -2, 0), (46, 4, 0), (50, 2, 0),
                       (44, 6, 0), (48, 5, 0), (42, 9, 2), (44, 10, 4), (38, 13, 8)]:
        y -= 10
        s += f'<g transform="rotate({rot} {f(x + dx + w / 2)} {f(y + 5)})">' + eckig(x + dx, y, w, 10)
        s += (f'<path d="M{f(x + dx + 4)},{f(y + 5)} L{f(x + dx + w * 0.45)},{f(y + 5)}" '
              f'stroke="{INK}" stroke-width="1.5"/></g>')
    return s, (-222, -112, 80, 2)


def eule(gruen=False):
    s = ""
    s += zehen(-8) + zehen(8)
    # Federohren
    s += flaeche("M-22,-50 C-26,-60 -24,-68 -17,-71 C-15,-64 -12,-59 -9,-57")
    s += flaeche("M22,-50 C26,-60 24,-68 17,-71 C15,-64 12,-59 9,-57")
    # gefalteter Flügel links, rechts der belehrende Federfinger
    s += flaeche("M-24,-34 C-32,-30 -32,-16 -26,-10 C-23,-16 -22,-24 -22,-30")
    s += regt("finger", flaeche("M24,-32 C32,-40 36,-56 33,-68 C28,-66 25,-54 22,-44"), drehen=(23, -36, 14))
    s += flaeche("M0,-64 C19,-64 27,-46 27,-30 C27,-13 15,-4 0,-4 C-15,-4 -27,-13 -27,-30 "
                 "C-27,-46 -19,-64 0,-64 Z", SIG if gruen else FL)
    # Augen: Nase hoch, Lider halb, Blick nach oben
    for ex in (-10.5, 10.5):
        s += glubsch(ex, -40, 9.5, 0.3, -0.75, 0.48) + lid(ex, -40, 9.5, -0.35)
    s += rahmen(-21.5, -51, 22, 21) + rahmen(-0.5, -51, 22, 21)
    s += f'<path d="M-4,-29 L4,-29 L0,-22 Z" fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    # Doktorhut, schief
    hut = (eckig(-11, -68, 22, 7) +
           f'<path d="M-24,-69 L0,-77 L24,-69 L0,-61 Z" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>'
           )
    s += f'<g transform="rotate(-9 0 -66)">{hut}</g>'
    return s, (-34, -82, 37, 2)


def datenhamster(gruen=False):
    s = ""
    s += flaeche("M-12,0 C-14,-4 -10,-7 -6,-7 C-2,-7 0,-4 -1,0 Z") + flaeche("M1,0 C0,-4 2,-7 6,-7 C10,-7 14,-4 12,0 Z")
    s += flaeche("M-13,-5 C-16,-13 -13,-24 0,-25 C13,-24 16,-13 13,-5 C9,-2 -9,-2 -13,-5 Z",
                 SIG if gruen else FL)
    s += roehre("M-9,-17 C-11,-14 -10,-11 -8,-10", 4) + roehre("M9,-17 C11,-14 10,-11 8,-10", 4)
    s += kreis(-12, -60, 5.5) + kreis(12, -60, 5.5)
    s += kreis(-12, -60, 2.4, FL, FEIN) + kreis(12, -60, 2.4, FL, FEIN)
    # Kopf mit prall gefüllten Backentaschen
    s += flaeche("M0,-64 C10,-64 16,-58 17,-50 C30,-48 37,-40 35,-31 C33,-22 22,-19 13,-23 "
                 "C7,-19 -7,-19 -13,-23 C-22,-19 -33,-22 -35,-31 C-37,-40 -30,-48 -17,-50 C-16,-58 -10,-64 0,-64 Z")
    # Ordner und Blätter schauen aus dem Mund
    akten = ""
    for x, y, w, h, rot in ((-9, -34, 9, 12, -18), (0, -35, 10, 12, 14)):
        akten += f'<g transform="rotate({rot} {f(x + w / 2)} {f(y + h / 2)})">{eckig(x, y, w, h, FL, 2.0)}' \
             f'<path d="M{f(x + 2)},{f(y + 3.5)} L{f(x + w - 2)},{f(y + 3.5)} M{f(x + 2)},{f(y + 6.5)} L{f(x + w - 3)},{f(y + 6.5)}" stroke="{INK}" stroke-width="1.2"/></g>'
    s += regt("akten", akten, schieben=(0, 2.2))
    s += glubsch(-7, -51, 6.8, -0.85, 0.1, 0.52) + glubsch(7, -51, 6.8, -0.85, 0.1, 0.52)
    s += linie("M-12,-59.5 C-9,-58 -6,-58 -3,-59 M3,-59 C6,-58 9,-58 12,-59.5", 1.6)
    s += pupille(0, -41.5, 1.7)
    return s, (-38, -68, 38, 2)


def goldfisch(gruen=False):
    s = ""
    s += eckig(-36, -60, 72, 60)
    s += linie("M-36,-50 L36,-50", 1.6)
    # Schwanzflosse und Rückenflosse
    s += regt("flosse", flaeche("M-10,-28 C-18,-36 -26,-40 -28,-34 C-27,-30 -24,-29 -22,-28 C-24,-27 -27,-25 -28,-21 "
                                "C-26,-16 -18,-20 -10,-26 Z"), drehen=(-11, -27, 16))
    s += flaeche("M-6,-38 C-4,-46 4,-48 8,-44 C6,-42 4,-40 4,-38 Z")
    s += flaeche("M4,-28 C4,-38 -4,-42 -6,-42 C-14,-40 -16,-32 -16,-27 C-16,-18 -8,-12 2,-12 "
                 "C14,-12 20,-18 20,-27 C20,-36 14,-42 4,-42 Z", SIG if gruen else FL)
    s += linie("M-4,-36 C-7,-31 -7,-23 -4,-18", 1.6)
    # verwirrt: Augen in zwei Richtungen, Mund rund
    s += glubsch(5, -32, 7, -0.3, -0.8, 0.45) + glubsch(15, -31, 6.4, 0.7, 0.4, 0.45)
    s += wechsel(f'<ellipse cx="14" cy="-20" rx="2.6" ry="3.2" fill="{FL}" stroke="{INK}" stroke-width="2"/>',
                 ruhig(13, -21, 3.5))
    s += zeichen(fragezeichen(26, -76))
    return s, (-38, -92, 38, 2)


def krake(gruen=False):
    s = ""
    arme = ["M-18,-34 C-30,-30 -40,-20 -38,-10 C-37,-4 -30,-4 -31,-9",
            "M-13,-31 C-20,-20 -26,-8 -19,-3 C-14,1 -10,-4 -13,-7",
            "M5,-30 C12,-20 2,-12 8,-4 C11,-1 15,-3 13,-7",
            "M11,-31 C18,-20 24,-10 19,-3",
            "M16,-34 C28,-32 38,-24 38,-14 C38,-6 31,-6 31,-10",
            "M20,-40 C32,-44 42,-50 44,-60 C45,-66 40,-68 38,-63"]
    for n, d in enumerate(arme):
        x0, y0 = (float(v) for v in d[1:].split(" ")[0].split(","))
        s += regt(f"arm{n + 1}", roehre(d, 6), drehen=(x0, y0, 10 if x0 > 0 else -10))
    s += flaeche("M-25,-42 C-27,-63 -14,-76 0,-76 C14,-76 27,-63 25,-42 C25,-34 14,-29 0,-29 "
                 "C-14,-29 -25,-34 -25,-42 Z", SIG if gruen else FL)
    s += glubsch(-10, -53, 9, -0.85, -0.2, 0.46) + glubsch(10, -53, 9, 0.85, 0.3, 0.46)
    s += linie("M-18,-66 C-14,-69 -8,-69 -4,-66 M4,-66 C8,-69 14,-69 18,-66", 1.8)
    s += wechsel(linie("M-7,-38 C-5,-41 -3,-35 -1,-38 C1,-41 3,-35 5,-38 C6,-39.5 7,-39 8,-38", 1.8), ruhig(0, -39, 6))
    return s, (-44, -80, 50, 4)


def papagei(gruen=False):
    s = ""
    unten = zehen(-7) + zehen(7) + linie("M-7,-10 L-7,-4 M7,-10 L7,-4", UMRISS)
    # Federschopf, drei wilde Federn
    for d in ("M-4,-78 C-14,-86 -20,-98 -16,-104 C-10,-100 -6,-90 -2,-80",
              "M0,-79 C-2,-92 2,-104 8,-108 C10,-100 6,-90 3,-79",
              "M4,-78 C12,-88 22,-92 26,-88 C22,-82 14,-78 6,-76"):
        s += flaeche(d)
    # Flügel weit aufgerissen, gefiedert
    for sx in (-1, 1):
        pts = [(sx * 26, -56), (sx * 40, -66), (sx * 52, -62), (sx * 54, -50), (sx * 50, -40), (sx * 40, -34), (sx * 28, -34)]
        if sx < 0:
            pts = pts[::-1]
        s += flaeche(buckel(pts, 0.6))
    s += flaeche("M0,-80 C20,-80 30,-62 30,-44 C30,-22 18,-10 0,-10 C-18,-10 -30,-22 -30,-44 "
                 "C-30,-62 -20,-80 0,-80 Z", SIG if gruen else FL)
    s += glubsch(-11, -60, 9, -0.2, -0.3, 0.36) + glubsch(11, -60, 9, 0.2, -0.3, 0.36)
    # großer Hakenschnabel, weit offen
    s += wechsel(flaeche("M-5,-41 C-4,-33 1,-29 5,-31 C5,-35 2,-39 -5,-41 Z", FL, 2.0))
    s += (f'<path d="M-7,-44 C-7,-53 7,-55 10,-47 C12,-41 9,-35 5,-33 C6,-39 3,-43 -7,-44 Z" '
          f'fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>')
    s += zeichen(ausruf(40, -80))
    return unten + regt("oben", s, schieben=(0, 4)), (-56, -110, 56, 2)


def strauss(gruen=False):
    """Verdrängen: Kopf steckt im Boden, nur ein flacher Hügel."""
    s = ""
    s += linie("M-24,-44 L-28,-24 L-24,-2 M-10,-44 L-8,-24 L-12,-2", UMRISS)
    s += kreis(-28, -24, 3) + kreis(-8, -24, 3)
    s += zehen(-24, 2, 2.2) + zehen(-12, 2, 2.2)
    s += roehre("M0,-62 C14,-82 30,-74 30,-4", 7)
    s += flaeche("M16,0 C18,-7 42,-7 44,0 Z")
    s += linie("M10,-3 L12,-3 M47,-3 L50,-3", 1.8)
    po = "".join(kreis(x, y, r) for x, y, r in ((-42, -64, 5), (-40, -73, 5.5), (-33, -77, 5)))
    po += flaeche(buckel(oval_punkte(-16, -58, 25, 16, 15, form=2.2), 0.62), SIG if gruen else FL)
    s += regt("po", po, drehen=(-6, -48, 6))
    return s, (-48, -86, 52, 2)


def faultier(gruen=False):
    s = ""
    # hängt an der Fristenleiste (Kalender, eckig)
    s += eckig(-40, -112, 80, 11)
    for i in range(1, 8):
        s += f'<path d="M{f(-40 + i * 10)},-112 L{f(-40 + i * 10)},-101" stroke="{INK}" stroke-width="1.4"/>'
    leiste, s = s, ""
    s += roehre("M-12,-66 C-16,-80 -18,-94 -16,-108", 6) + roehre("M12,-66 C16,-80 18,-94 16,-108", 6)
    s += roehre("M-9,-26 C-11,-18 -12,-12 -10,-6", 6) + roehre("M9,-26 C12,-20 14,-14 16,-9", 6)
    s += flaeche("M0,-66 C14,-66 21,-54 21,-42 C21,-30 12,-22 0,-22 C-12,-22 -21,-30 -21,-42 C-21,-54 -14,-66 0,-66 Z",
                 SIG if gruen else FL)
    s += linie("M-10,-40 C-8,-36 -8,-32 -10,-28 M10,-40 C8,-36 8,-32 10,-28", 1.6)
    s += flaeche("M-20,-66 C-20,-78 -11,-83 0,-83 C11,-83 20,-78 20,-66 C20,-56 11,-50 0,-50 C-11,-50 -20,-56 -20,-66 Z")
    s += linie("M-13,-71 C-15,-68 -17,-64 -19,-62 M13,-71 C15,-68 17,-64 19,-62", 1.6)
    for ex in (-7.5, 7.5):
        s += glubsch(ex, -69, 5, 0, 0.4, 0.55) + lid(ex, -69, 5, 0.35)
    s += pupille(0, -62, 1.8)
    s += linie("M-8,-58 C-4,-54 4,-54 8,-58", 2.0)
    return leiste + regt("koerper", s, drehen=(0, -106, 4)), (-42, -114, 42, -4)


def schatzdrache(gruen=False):
    """Wissen horten: umklammert eine verschlossene Truhe, misstrauischer Seitenblick, Schwanz drumherum."""
    s = ""
    # Flügelchen hinter dem Kopf
    s += regt("fluegel_l", flaeche("M-16,-56 C-26,-66 -36,-76 -46,-82 C-46,-74 -44,-69 -40,-66 C-36,-66 -34,-62 -32,-59 "
                                   "C-28,-59 -24,-55 -22,-51 Z"), drehen=(-18, -54, -12))
    s += regt("fluegel_r", flaeche("M16,-56 C26,-66 36,-76 46,-82 C46,-74 44,-69 40,-66 C36,-66 34,-62 32,-59 "
                                   "C28,-59 24,-55 22,-51 Z"), drehen=(18, -54, 12))
    # Schwanz kommt hinter der Truhe hervor und legt sich davor
    s += roehre("M24,-26 C42,-26 46,-8 34,-4 C26,-2 16,-3 8,-4", 6)
    # Truhe (Ding, eckig) mit Schloss
    s += eckig(-30, -34, 60, 32, SIG if gruen else FL)
    s += eckig(-32, -46, 64, 12)
    s += roehre("M34,-4 C26,-2 16,-3 8,-4", 6)
    s += f'<path d="M8,-9 L-1,-4 L8,1 Z" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="round"/>'
    s += f'<path d="M-3,-36 L-3,-41 L3,-41 L3,-36" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linejoin="miter"/>'
    s += eckig(-5.5, -36, 11, 9, FL, 2.2)
    # Hörner, Kopf auf dem Deckel, Krallen umklammern die Kanten
    s += flaeche("M-12,-80 C-16,-86 -16,-92 -12,-95 C-9,-90 -7,-86 -6,-82")
    s += flaeche("M12,-80 C16,-86 16,-92 12,-95 C9,-90 7,-86 6,-82")
    s += flaeche("M-21,-62 C-22,-76 -12,-85 0,-85 C12,-85 22,-76 21,-62 C21,-52 12,-46 0,-46 C-12,-46 -21,-52 -21,-62 Z")
    s += roehre("M-18,-54 C-28,-52 -32,-48 -30,-42", 6) + roehre("M18,-54 C28,-52 32,-48 30,-42", 6)
    for ex in (-8, 8):
        s += glubsch(ex, -68, 7.5, 0.9, 0.3, 0.5) + lid(ex, -68, 7.5, 0.15)
    s += pupille(-3, -58, 1.1) + pupille(3, -58, 1.1)
    s += linie("M-10,-53 C-4,-50 4,-50 10,-53", 2.0)
    s += f'<path d="M3,-51 L7,-52 L5.5,-48 Z" fill="{FL}" stroke="{INK}" stroke-width="1.5" stroke-linejoin="round"/>'
    return s, (-48, -98, 48, 2)


def hydra(gruen=False):
    s = ""
    s += flaeche("M-20,0 C-22,-5 -16,-9 -10,-9 C-4,-9 -2,-5 -3,0 Z") + flaeche("M3,0 C2,-5 4,-9 10,-9 C16,-9 22,-5 20,0 Z")
    links, rechts, mitte = (-12, -34, -6), (12, -34, 6), (0, 4)
    s += regt("kopf_l", roehre("M-12,-34 C-22,-46 -30,-58 -33,-70", 10), drehen=links)
    s += regt("kopf_r", roehre("M12,-34 C22,-46 30,-58 33,-70", 10), drehen=rechts)
    s += regt("kopf_m", roehre("M0,-38 C0,-46 0,-52 0,-58", 8), schieben=mitte)
    s += flaeche("M-26,-10 C-30,-24 -22,-40 0,-40 C22,-40 30,-24 26,-10 C20,-4 -20,-4 -26,-10 Z",
                 SIG if gruen else FL)
    # links: grinst mit Zunge, rechts: gelangweilt, Mitte: Pflaster und ein nachgewachsener Kopf, staunend
    s += regt("kopf_l", kreis(-34, -84, 17)
              + glubsch(-40, -88, 6.2, 0.5, 0.4) + glubsch(-28, -88, 6.2, -0.5, 0.4)
              + wechsel(linie("M-44,-77 C-39,-71 -29,-71 -24,-77", 2.2)
                        + flaeche("M-33,-73 C-33,-66 -27,-66 -27,-73 Z", FL, 1.8), ruhig(-34, -76, 6)), drehen=links)
    s += regt("kopf_r", kreis(34, -84, 17)
              + glubsch(28, -85, 6.2, -0.6, 0.5) + lid(28, -85, 6.2, 0.2)
              + glubsch(40, -85, 6.2, -0.6, 0.5) + lid(40, -85, 6.2, 0.2)
              + wechsel(linie("M28,-75 L40,-76", 2.2), ruhig(34, -76, 6)), drehen=rechts)
    s += regt("kopf_m", eckig(-7, -52, 14, 6, FL, 2.0) + kreis(0, -70, 12)
              + glubsch(-4.5, -72, 5, 0, -0.5, 0.45) + glubsch(4.5, -72, 5, 0, -0.5, 0.45)
              + wechsel(f'<ellipse cx="0" cy="-63.5" rx="1.8" ry="2.2" fill="{FL}" stroke="{INK}" stroke-width="1.6"/>',
                        ruhig(0, -64, 3)), schieben=mitte)
    return s, (-53, -103, 53, 2)


def chamaeleon(gruen=False):
    """Anpassung: nur das Tier, Rücken gewölbt, Helmkopf, Drehaugen in zwei Richtungen, Ringelschwanz."""
    s = ""
    s += roehre("M-22,-24 C-40,-22 -48,-8 -41,-2 C-35,3 -28,-4 -32,-8", 7)
    s += roehre("M-12,-20 C-17,-15 -18,-10 -15,-5", 5.5) + roehre("M8,-20 C11,-15 13,-10 11,-5", 5.5)
    s += zehen(-15, 2, 2.2) + zehen(11, 2, 2.2)
    s += flaeche("M-30,-23 C-27,-37 -14,-47 2,-47 C12,-47 18,-40 18,-30 C18,-22 10,-18 2,-18 "
                 "C-10,-18 -22,-16 -30,-23 Z", SIG if gruen else FL)
    s += flaeche("M6,-40 C3,-54 7,-68 13,-76 C24,-72 40,-62 45,-49 C48,-39 39,-32 27,-32 "
                 "C16,-32 8,-34 6,-40 Z")
    s += glubsch(22, -56, 7.5, -0.7, -0.6, 0.45, blick=("auge_l", 0.75, 0.55))
    s += glubsch(35, -51, 8.5, 0.75, 0.5, 0.45, blick=("auge_r", -0.7, -0.65))
    s += linie("M18,-39 C24,-35 33,-35 41,-41", 2.0)
    return s, (-52, -80, 50, 2)


def lemminge(gruen=False):
    s = ""
    s += f'<path d="M-90,-16 L34,-16 L34,0" fill="none" stroke="{INK}" stroke-width="3" stroke-linejoin="miter"/>'
    s += regt("hinten", lemming(-64, -16, "froh") + lemming(-36, -16, "froh"), schieben=(0, -4))
    vorn = wechsel(lemming(22, -16, "staunen", gruen), lemming(22, -16, "froh", gruen))
    s += f'<g transform="rotate(14 28 -16)">{vorn}</g>'
    s += zeichen(ausruf(42, -52))
    return s, (-90, -68, 48, 2)


def biber(gruen=False):
    s = ""
    s += regt("schwanz", flaeche("M-10,-12 C-28,-10 -44,-12 -48,-20 C-50,-28 -42,-32 -32,-28 C-22,-24 -14,-20 -10,-18 Z")
              + linie("M-44,-24 C-36,-22 -26,-20 -16,-16 M-38,-29 L-36,-17 M-28,-25 L-26,-15", 1.5), drehen=(-11, -15, 16))
    # Damm aus Stöcken (eckig)
    for x, y, w, rot in ((22, -6, 34, 0), (24, -12, 30, -4), (20, -18, 32, 5), (26, -23, 24, -2)):
        s += f'<g transform="rotate({rot} {f(x + w / 2)} {f(y + 2.5)})">{eckig(x, y, w, 5, FL, 2.0)}</g>'
    s += flaeche("M-12,0 C-14,-4 -10,-7 -6,-7 C-2,-7 0,-4 -1,0 Z") + flaeche("M1,0 C0,-4 2,-7 6,-7 C10,-7 14,-4 12,0 Z")
    s += flaeche("M-17,-5 C-21,-17 -17,-34 0,-36 C17,-34 21,-17 17,-5 C12,-1 -12,-1 -17,-5 Z", SIG if gruen else FL)
    s += roehre("M14,-26 C20,-24 24,-20 24,-16", 5) + roehre("M-14,-26 C-19,-23 -20,-19 -19,-15", 5)
    s += kreis(-15, -62, 5) + kreis(15, -62, 5)
    s += kreis(0, -50, 18)
    s += glubsch(-7, -55, 6, 0.4, -0.2, 0.5) + glubsch(7, -55, 6, 0.4, -0.2, 0.5)
    s += f'<ellipse cx="0" cy="-45.5" rx="3.2" ry="2.2" fill="{INK}"/>'
    s += linie("M-11,-42 C-6,-37 6,-37 11,-42", 2.0)
    s += eckig(-4, -40.5, 4, 6.5, FL, 1.8) + eckig(0, -40.5, 4, 6.5, FL, 1.8)
    # Bauhelm (Ding, eckig)
    s += f'<path d="M-15,-63 L-12,-73 L12,-73 L15,-63 Z" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>'
    s += eckig(-21, -64, 42, 3.5, FL, 2.2)
    s += f'<path d="M0,-73 L0,-64" stroke="{INK}" stroke-width="1.6"/>'
    return s, (-50, -76, 58, 2)


def pfau(gruen=False):
    """Selbstdarstellung: Rad aus Federn mit Augenflecken, Brust raus, Augen genießerisch zu."""
    s = ""
    px, py = 0, -32
    rad = ""
    for a in (-78, 78, -52, 52, -26, 26):
        feder = (flaeche("M0,0 C-4,-14 -11,-34 -10,-46 C-9,-56 9,-56 10,-46 C11,-34 4,-14 0,0 Z")
                 + kreis(0, -45, 6, FL, 2.0) + kreis(0, -45, 2.4, FL, 1.8))
        rad += f'<g transform="translate({px} {py}) rotate({a})">{feder}</g>'
    s += regt("rad", rad, drehen=(px, py, 3))
    s += linie("M-5,-10 L-6,-3 M5,-10 L6,-3", UMRISS) + zehen(-6, 3, 1.8) + zehen(6, 3, 1.8)
    s += flaeche("M-13,-10 C-19,-20 -16,-38 0,-40 C16,-38 19,-20 13,-10 C9,-6 -9,-6 -13,-10 Z", SIG if gruen else FL)
    s += linie("M-3,-70 L-6,-80 M0,-70 L0,-82 M3,-70 L6,-80", 1.8)
    s += kreis(-6, -82, 2.4, FL, 1.8) + kreis(0, -84.5, 2.4, FL, 1.8) + kreis(6, -82, 2.4, FL, 1.8)
    s += kreis(0, -56, 15)
    s += wechsel(froh_auge(-6, -59, 3.8) + froh_auge(6, -59, 3.8),
                 glubsch(-6, -59, 4.6) + glubsch(6, -59, 4.6))
    s += f'<path d="M-3.5,-51 L3.5,-51 L0,-47 Z" fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    return s, (-60, -92, 60, 2)


def angsthase(gruen=False):
    s = ""
    # Ohren stocksteif vor Schreck
    s += regt("ohr_l", flaeche("M-9,-60 C-14,-74 -16,-94 -11,-104 C-6,-104 -3,-90 -3,-62 Z")
              + linie("M-10,-70 C-11,-80 -11,-90 -10,-96", 1.6), drehen=(-6, -61, -12))
    s += regt("ohr_r", flaeche("M9,-60 C14,-74 16,-94 11,-104 C6,-104 3,-90 3,-62 Z")
              + linie("M10,-70 C11,-80 11,-90 10,-96", 1.6), drehen=(6, -61, 12))
    s += flaeche("M-16,0 C-20,-4 -16,-8 -8,-8 C-2,-8 -1,-4 -3,0 Z") + flaeche("M3,0 C1,-4 2,-8 8,-8 C16,-8 20,-4 16,0 Z")
    s += flaeche("M-14,-6 C-17,-16 -14,-30 0,-31 C14,-30 17,-16 14,-6 C10,-2 -10,-2 -14,-6 Z", SIG if gruen else FL)
    s += roehre("M-12,-24 C-15,-20 -15,-16 -12,-13", 4.5) + roehre("M12,-24 C15,-20 15,-16 12,-13", 4.5)
    s += kreis(0, -48, 17)
    s += glubsch(-7, -52, 7.5, 0, 0, 0.3) + glubsch(7, -52, 7.5, 0, 0, 0.3)
    s += punkt(0, -43.5, 1.6)
    s += wechsel(linie("M-6,-39 C-4,-41 -2,-37 0,-39 C2,-41 4,-37 6,-39", 1.8)
                 + eckig(-3, -38.5, 3, 4, FL, 1.5) + eckig(0, -38.5, 3, 4, FL, 1.5), ruhig(0, -39.5, 4.5))
    # Zeichen: Zittern
    s += zeichen(linie("M-26,-56 C-24,-54 -28,-50 -26,-48 M26,-56 C28,-54 24,-50 26,-48", 1.8))
    return s, (-30, -106, 30, 2)


def kugelfisch(gruen=False):
    s = ""
    s += flaeche("M-30,-40 C-40,-46 -46,-44 -46,-38 C-46,-32 -40,-30 -30,-36 Z")
    pts = oval_punkte(0, -40, 30, 30, 22, form=2.0)
    s += flaeche(buckel(pts, 0.55), SIG if gruen else FL)
    s += regt("flosse_r", flaeche("M28,-46 C34,-50 38,-48 37,-44 C36,-41 32,-41 29,-42 Z"), drehen=(29, -44, -28))
    s += regt("flosse_l", flaeche("M-28,-46 C-34,-50 -38,-48 -37,-44 C-36,-41 -32,-41 -29,-42 Z"), drehen=(-29, -44, 28))
    # wichtig: Nase hoch, Lider halb, Backen gebläht, Mund gespitzt
    for ex in (-10, 10):
        s += glubsch(ex, -48, 8, 0.2, -0.8, 0.5) + lid(ex, -48, 8, -0.1)
    s += linie("M-19,-60 C-15,-63 -9,-63 -4,-61 M4,-61 C9,-63 15,-63 19,-60", 2.0)
    s += wechsel(f'<ellipse cx="0" cy="-31" rx="2.6" ry="2" fill="{FL}" stroke="{INK}" stroke-width="2"/>',
                 ruhig(0, -32, 5))
    return s, (-48, -74, 40, -4)


def bedenkentraeger(gruen=False):
    s = ""
    s += flaeche("M-26,0 C-30,-4 -26,-9 -16,-9 C-8,-9 -6,-4 -8,0 Z") + flaeche("M8,0 C6,-4 8,-9 16,-9 C26,-9 30,-4 26,0 Z")
    s += roehre("M-22,-22 C-28,-18 -30,-12 -28,-8", 6)
    s += regt("arm", roehre("M22,-24 C28,-30 30,-40 28,-50", 6), drehen=(22, -24, 14))
    s += flaeche("M-28,-10 C-34,-24 -30,-46 -16,-52 C-8,-56 8,-56 16,-52 C30,-46 34,-24 28,-10 "
                 "C20,-3 -20,-3 -28,-10 Z", SIG if gruen else FL)
    # Augen oben auf dem Kopf, Brauen sorgenvoll
    s += kreis(-11, -54, 9.5) + kreis(11, -54, 9.5)
    s += glubsch(-11, -55, 7, 0.2, 0.3, 0.5) + glubsch(11, -55, 7, -0.2, 0.3, 0.5)
    s += wechsel(linie("M-19,-67 C-15,-70 -9,-69 -4,-65 M4,-65 C9,-69 15,-70 19,-67", 2.0)
                 + linie("M-14,-34 C-8,-38 -4,-34 0,-36 C4,-38 8,-34 14,-36", 2.0), ruhig(0, -36, 8))
    s += zeichen(wolke(0, -84))
    return s, (-34, -104, 34, 2)


def erdmaennchen(gruen=False):
    s = ""
    s += eckig(-18, -8, 36, 8)
    s += roehre("M-6,-10 C-12,-12 -18,-12 -22,-16", 5)
    s += flaeche("M-7,-8 C-9,-14 -6,-18 -2,-18 L-2,-8 Z") + flaeche("M7,-8 C9,-14 6,-18 2,-18 L2,-8 Z")
    s += flaeche("M-12,-12 C-15,-30 -14,-54 -10,-62 C-6,-68 6,-68 10,-62 C14,-54 15,-30 12,-12 "
                 "C8,-8 -8,-8 -12,-12 Z", SIG if gruen else FL)
    s += linie("M-6,-46 C-8,-36 -8,-24 -5,-16 M6,-46 C8,-36 8,-24 5,-16", 1.5)
    s += roehre("M-9,-50 C-11,-46 -9,-42 -6,-41", 4) + roehre("M9,-50 C11,-46 9,-42 6,-41", 4)
    s += kreis(-11, -80, 3.6) + kreis(11, -80, 3.6)
    s += flaeche("M-13,-74 C-14,-86 -7,-92 0,-92 C7,-92 14,-86 13,-74 C12,-66 6,-62 0,-62 "
                 "C-6,-62 -12,-66 -13,-74 Z")
    s += f'<ellipse cx="-5.5" cy="-79" rx="5" ry="6" fill="none" stroke="{INK}" stroke-width="1.6"/>'
    s += f'<ellipse cx="5.5" cy="-79" rx="5" ry="6" fill="none" stroke="{INK}" stroke-width="1.6"/>'
    s += (glubsch(-5.5, -79, 4.4, 0.9, -0.3, 0.55, blick=("blick", -0.9, -0.3))
          + glubsch(5.5, -79, 4.4, 0.9, -0.3, 0.55, blick=("blick", -0.9, -0.3)))
    s += punkt(0, -70.5, 1.6)
    s += wechsel(f'<ellipse cx="0" cy="-66" rx="1.6" ry="2" fill="{FL}" stroke="{INK}" stroke-width="1.6"/>',
                 ruhig(0, -66.5, 3))
    return s, (-26, -96, 22, 2)


def suendenbock(gruen=False):
    """Schuldzuweisung: Jemand hat ihm ein Schild umgehängt. Er sieht zur Seite, wer es war; die Ohren hängen."""
    s = ""
    k, dy = 0.3, -79                      # Kopf aus dem Motif „Sündenbock“ (project/effekte/pakete/p55), im Maß der Figur
    kopf = lambda d: versetzt(d, k, 0, dy)
    # Hufe gespalten, Rumpf, Hände auf den Hüften
    for sx in (-1, 1):
        s += flaeche(f"M{sx * 2.5},-14 L{sx * 2.5},-4 C{sx * 2},-1 {sx * 2.5},0 {sx * 5},0 L{sx * 15},0 "
                     f"C{sx * 17},0 {sx * 16.5},-3 {sx * 15},-5 L{sx * 14},-14 Z") + linie(f"M{sx * 9.5},0 L{sx * 9},-6")
    # Arme kommen aus den Schultern: Rumpf und Oberarme sind ein Umriss, nur der Unterarm liegt davor
    leib = ("M-9,-55 C-13,-54.5 -18,-48 -18.5,-41 C-19.5,-33 -19.5,-27 -18.5,-21 C-17,-12 -10,-10 0,-10 "
            "C10,-10 17,-12 18.5,-21 C19.5,-27 19.5,-33 18.5,-41 C18,-48 13,-54.5 9,-55 Z")
    arme = " ".join(spiegelt("M12,-48.6 C20,-47.5 31,-39 30.5,-31.5 C30,-26.5 24,-24.5 11,-24.5", sx) for sx in (-1, 1))
    unten = " ".join(spiegelt("M30.4,-30.5 C29.6,-26.5 24,-24.5 11,-24.5", sx) for sx in (-1, 1))
    strich = lambda d, b, farbe, ende: (f'<path d="{d}" fill="none" stroke="{farbe}" stroke-width="{f(b)}" '
                                        f'stroke-linecap="{ende}" stroke-linejoin="round"/>')
    s += strich(leib, 2 * UMRISS - 0.6, INK, "round") + strich(arme, 5.5 + 2 * UMRISS, INK, "round")
    s += f'<path d="{leib}" fill="{FL}"/>' + strich(unten, 5.5 + 2 * UMRISS, INK, "butt") + strich(arme, 5.5, FL, "round")
    # das Schild (Ding, eckig) an seiner Schnur
    s += linie("M-7,-52 L-10,-31 M7,-52 L10,-31")
    s += eckig(-13, -31, 26, 18, SIG if gruen else FL)
    s += linie("M0,-27.2 L0,-21.4", 3) + pupille(0, -17.2, 1.6)
    rumpf, s = s, ""
    # Ohren hängen, Hörner mit Ringen
    for sx, name in ((-1, "ohr_l"), (1, "ohr_r")):
        o = lambda d: kopf(spiegelt(d, sx))
        s += regt(name, f'<g transform="rotate({24 * sx} {f(sx * 14)} {f(dy - 8)})">'
                  + flaeche(o("M46,-44 C80,-62 122,-60 142,-45 C126,-24 86,-16 46,-16 Z")) + linie(o("M70,-34 C92,-44 108,-46 120,-44"))
                  + "</g>", drehen=(sx * 14, dy - 8, sx * 16))
        s += flaeche(o("M14,-72 C20,-128 52,-168 104,-164 C128,-160 138,-140 132,-122 C112,-138 78,-128 52,-68 Z"))
        s += linie(o("M23,-107 L45,-96 M39,-139 L64,-115 M70,-160 L87,-130"))
    # Bart, Kopf mit schmaler Schnauze, Stirnlocke
    s += flaeche(kopf("M-19,80 C-24,108 -10,116 2,131 C8,116 24,106 19,80 Z"))
    s += flaeche(zug([(x * k, y * k + dy) for x, y in
                      ((0, -86), (40, -80), (62, -50), (60, -8), (45, 34), (43, 66), (29, 92), (0, 100),
                       (-29, 92), (-43, 66), (-45, 34), (-60, -8), (-62, -50), (-40, -80))]))
    s += linie(kopf("M-9,-84 C-5,-72 -5,-62 -9,-54 M8,-85 C10,-74 8,-66 5,-60"))
    for ex in (-9.8, 9.8):
        s += glubsch(ex, dy - 5, 6.2, 0.85, -0.45, 0.5)
    s += wechsel(linie(f"M-16,{f(dy - 13)} C-13,{f(dy - 16)} -9,{f(dy - 17.5)} -5.5,{f(dy - 17)} "
                       f"M16,{f(dy - 13)} C13,{f(dy - 16)} 9,{f(dy - 17.5)} 5.5,{f(dy - 17)}", 2.0))
    s += linie(kopf("M-19,48 C-16,43 -12,43 -8,47 M19,48 C16,43 12,43 8,47"))
    s += wechsel(linie(kopf("M-18,78 C-10,68 8,68 18,74"), 2.0), ruhig(0, dy + 22, 4))
    return rumpf + s, (-46, -131, 46, 2)


def kroete(gruen=False):
    """Kompromiss, der zu schlucken ist: sitzt breit auf dem Teller, das Maul ein Strich, die Lider halb.
    Wenige Linien (Auftraggeber, 28. 12. 2026): Leib und Augenhöcker sind ein Umriss, keine Warzen, keine Drüsen."""
    k, dy = 0.34, -7
    p = lambda punkte, sx=1: [(sx * x * k, y * k + dy) for x, y in punkte]
    o = lambda d, sx=1: versetzt(spiegelt(d, sx), k, 0, dy)
    # Teller (Ding), dahinter nichts
    teller = flaeche("M-66,-8 C-58,-1 -44,0 -30,0 L30,0 C44,0 58,-1 66,-8 Z")
    s, farbe = "", SIG if gruen else FL
    for sx in (-1, 1):
        # Hinterbein angewinkelt, der Fuß schaut als eine Form nach außen
        s += flaeche(o("M84,-14 C96,2 132,4 152,-2 C162,-6 152,-20 134,-30 Z", sx), farbe)
        s += flaeche(zug(p(((66, -70), (96, -92), (130, -86), (150, -56), (142, -22), (112, -8), (78, -12)), sx)), farbe)
    leib = zug(p(((0, -146), (44, -146), (84, -132), (104, -104), (112, -66), (106, -28), (78, -6), (0, -1),
                  (-78, -6), (-106, -28), (-112, -66), (-104, -104), (-84, -132), (-44, -146))))
    hoecker = " ".join(o("M12,-128 C12,-168 28,-190 56,-190 C84,-190 98,-166 92,-120 Z", sx) for sx in (-1, 1))
    s += f'<path d="{leib} {hoecker}" fill="none" stroke="{INK}" stroke-width="{f(2 * UMRISS - 0.6)}" stroke-linejoin="round"/>'
    s += f'<path d="{leib}" fill="{farbe}"/><path d="{hoecker}" fill="{farbe}"/>'
    s += regt("kehle", linie(o("M-50,-74 C-52,-50 -32,-38 0,-38 C32,-38 52,-50 50,-74")), schieben=(0, 2.4))
    for sx in (-1, 1):
        # Vorderbein mit drei runden Zehen
        s += flaeche(o("M84,-58 C94,-42 88,-26 76,-14 C84,2 72,9 62,2 C58,11 46,11 42,2 C32,8 22,0 30,-10 C44,-24 58,-34 58,-56", sx), farbe)
    # Augen in ihren Höckern, die Pupille liegt quer
    for sx in (-1, 1):
        s += glubsch(sx * 53 * k, -153 * k + dy, 8.6, -0.3, 0.1, 0.56) + lid(sx * 53 * k, -153 * k + dy, 8.6, -0.12)
    s += wechsel(linie(o("M-74,-88 C-46,-94 46,-94 74,-88"), 2.2),
                 linie(o("M-74,-96 C-46,-84 46,-84 74,-96"), 2.2))
    s += pupille(-9 * k, -113 * k + dy, 1.1) + pupille(9 * k, -113 * k + dy, 1.1)
    return teller + s, (-68, -76, 68, 2)


def archiveule(gruen=False):
    """Erfahrungswissen: sitzt auf dem Aktenstapel und zeigt mit dem Flügel auf den einen Ordner, um den es geht.
    Wenige Linien (Auftraggeber, 28. 12. 2026, Entwurf B): ein Kreis je Auge, Kopf und Federohren sind ein Umriss."""
    k, dy = 0.32, -24
    o = lambda d, sx=1: versetzt(spiegelt(d, sx), k, 0, dy)
    umriss = lambda punkte: zug([(x * k, y * k + dy) for x, y in punkte])
    # Stapel aus drei Ordnern (Dinge, eckig), der mittlere steht vor
    s = eckig(-33, -8, 62, 8) + eckig(-24, -16, 66, 8, SIG if gruen else FL) + eckig(-31, -24, 60, 8)
    # Schwanz fehlt von vorn, Krallen greifen die Kante, Leib mit drei Brustfedern
    s += flaeche(umriss(((0, -262), (58, -236), (88, -164), (84, -80), (50, -16), (0, -4), (-50, -16), (-84, -80), (-88, -164), (-58, -236))))
    s += zehen(-9, 2, 2.6, dy) + zehen(9, 2, 2.6, dy)
    s += linie(o("M-32,-92 C-24,-78 -12,-78 -4,-92 M4,-92 C12,-78 24,-78 32,-92 M-14,-62 C-6,-48 6,-48 14,-62"))
    s += flaeche(o("M-80,-168 C-118,-130 -114,-60 -64,-22 C-60,-70 -58,-120 -80,-168 Z"))
    s += regt("fluegel", flaeche(o("M76,-172 C150,-144 196,-70 206,34 L178,-10 L174,26 L146,-26 L136,4 L112,-62 C100,-96 84,-118 76,-172 Z")),
              drehen=(24, dy - 52, 9))
    rumpf = s
    # Kopf und Federohren in einem Umriss
    kopf = umriss(((0, -290), (66, -280), (108, -232), (100, -176), (54, -142), (0, -136), (-54, -142), (-100, -176), (-108, -232), (-66, -280)))
    ohren = " ".join(o("M30,-266 L76,-322 L92,-236 Z", sx) for sx in (-1, 1))
    s = (f'<path d="{kopf} {ohren}" fill="none" stroke="{INK}" stroke-width="{f(2 * UMRISS - 0.6)}" stroke-linejoin="round"/>'
         f'<path d="{kopf}" fill="{FL}"/><path d="{ohren}" fill="{FL}"/>')
    for sx in (-1, 1):
        s += glubsch(sx * 42 * k, -206 * k + dy, 12, 0.75, 0.6, 0.5) + lid(sx * 42 * k, -206 * k + dy, 12, -0.5)
    s += f'<path d="{o("M-12,-190 C-4,-200 4,-200 12,-190 L2,-156 Z")}" fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    return rumpf + regt("kopf", s, drehen=(0, dy - 46, 9)), (-40, -130, 70, 2)


def strohmann(gruen=False):
    """Vorgeschoben: Kopf aus Sackleinen, Rock an der Stange, aus Ärmeln und Saum steht Stroh. Er redet, ohne etwas zu sagen."""
    k, dy = 0.3, -70
    o = lambda d: versetzt(d, k, 0, dy)
    halme = lambda x, y, winkel, l, faecher=((-34, 0.8), (-16, 1.05), (2, 0.9), (19, 1.1), (36, 0.75)): linie(" ".join(
        f"M{f(x)},{f(y)} L{f(x + l * q * math.sin(math.radians(a)))},{f(y + l * q * math.cos(math.radians(a)))}"
        for a, q in ((winkel + d, q) for d, q in faecher)))
    s = eckig(-3, -28, 6, 28)                                    # Stange
    s += halme(-10, -27, -8, 9) + halme(11, -27, 9, 9)
    for sx, name in ((-1, "arm_l"), (1, "arm_r")):
        s += regt(name, halme(sx * 45, -61 if sx < 0 else -52, sx * (100 if sx < 0 else 84), 11)
                  + roehre(f"M{sx * 14},-60 C{sx * 24},{-58 if sx < 0 else -50} {sx * 34},{-58 if sx < 0 else -50} {sx * 44},{-61 if sx < 0 else -52}", 8.5),
                  drehen=(sx * 14, -60, sx * -15))
    # Rock mit Aufschlägen, ein Flicken (Ding, eckig) trägt das Grün
    s += flaeche("M-14,-64 C-19,-62 -20,-57 -20,-50 L-21,-27 L21,-27 L20,-50 C20,-57 19,-62 14,-64 Z")
    s += linie("M0,-46 L0,-27 M-10,-64 L-7,-55 L0,-46 L7,-55 L10,-64", 2.0) + pupille(4.5, -41, 1.3) + pupille(4.5, -34, 1.3)
    s += f'<g transform="rotate(-8 -11 -37)">{eckig(-16.5, -42.5, 11, 11, SIG if gruen else FL, FEIN)}</g>'
    s += linie("M-18.6,-36.4 L-15,-36.9 M-7,-38 L-3.6,-38.5 M-12.1,-44.4 L-11.7,-41.2 M-10.6,-33 L-10.1,-29.8")
    rock, s = s, ""
    # Hals mit Stroh, Kopf, Naht, Hut
    s += eckig(-5, dy - 2, 10, 9)
    s += halme(-11, dy - 3, -52, 10, ((-24, 0.9), (4, 1.1), (30, 0.9))) + halme(11, dy - 3, 52, 10, ((-30, 0.9), (-4, 1.1), (24, 0.9)))
    s += flaeche(o("M-46,-8 C-84,-40 -88,-128 -52,-160 C-26,-178 26,-178 52,-160 C88,-128 84,-40 46,-8 C16,4 -16,4 -46,-8 Z"))
    s += linie(o("M-60,-22 C-24,-8 24,-8 60,-22"), 2.0)
    for ex in (-29, 29):
        s += linie(o(f"M{ex - 13},-111 L{ex + 13},-85 M{ex + 13},-111 L{ex - 13},-85"), 2.5)
    s += flaeche(o("M-9,-80 L9,-80 L0,-64 Z"), FL, FEIN)
    s += wechsel(flaeche(o("M-32,-52 C-12,-58 12,-58 32,-52 C28,-26 12,-18 0,-18 C-12,-18 -28,-26 -32,-52 Z"), INK, 2.0),
                 linie(o("M-32,-46 C-12,-34 12,-34 32,-46"), 2.0) + linie(o("M-17,-49 L-17,-32 M0,-46 L0,-28 M17,-49 L17,-32")))
    s += flaeche(o("M-58,-146 C-52,-226 -28,-236 0,-236 C28,-236 52,-226 58,-146 Z"))
    s += flaeche(o("M-130,-146 C-60,-172 60,-172 130,-146 C138,-134 124,-126 110,-130 C50,-150 -50,-150 -110,-130 C-124,-126 -138,-134 -130,-146 Z"))
    return rock + regt("kopf", s, drehen=(0, dy, 5)), (-57, -143, 57, 2)


def gorilla(gruen=False):
    """Imponiergehabe: Brust raus wie zwei Kokosnüsse, trommelt mit den Fäusten darauf, Kinn hoch, Lider halb, Grinsen."""
    s = ""
    # kurze, krumme Beine
    s += flaeche("M-36,0 C-42,-5 -38,-16 -24,-16 C-12,-16 -8,-6 -11,0 Z")
    s += flaeche("M11,0 C8,-6 12,-16 24,-16 C38,-16 42,-5 36,0 Z")
    # Rumpf: breite Schultern, schmal zur Hüfte
    s += flaeche("M-48,-84 C-58,-62 -46,-30 -30,-16 C-18,-8 18,-8 30,-16 C46,-30 58,-62 48,-84 "
                 "C32,-96 -32,-96 -48,-84 Z")
    # aufgeplusterte Brust: zwei Kokosnüsse, getrennt zu sehen, zusammen die grüne Stelle
    s += flaeche(kreis_pfad(-16.6, -64, 16) + " " + kreis_pfad(16.6, -64, 16), SIG if gruen else FL)
    # Arme: kräftig, Ellbogen weit draußen; Unterarm und Faust für sich, die Faust liegt unten an der Brust
    for sx in (-1, 1):
        p = lambda x, y: f"{sx * x},{y}"
        s += flaeche(f"M{p(38, -90)} C{p(56, -95)} {p(73, -80)} {p(71, -62)} C{p(70, -52)} {p(66, -46)} {p(60, -44)} "
                     f"C{p(54, -50)} {p(50, -58)} {p(47, -66)} C{p(50, -71)} {p(47, -78)} {p(38, -82)} Z")
        x = sx * 31
        s += regt("faust_l" if sx < 0 else "faust_r", flaeche(f"M{p(67, -56)} C{p(68, -47)} {p(62, -41)} {p(52, -41)} C{p(46, -41)} {p(40, -43)} {p(34, -46)} "
                      f"L{p(34, -61)} C{p(42, -62)} {p(52, -64)} {p(60, -65)} Z")
              + flaeche(f"M{x - 11},-53 C{x - 12},-62 {x - 6},-65 {x},-65 C{x + 6},-65 {x + 12},-62 {x + 11},-53 "
                        f"C{x + 11},-45 {x + 6},-41 {x},-41 C{x - 6},-41 {x - 11},-45 {x - 11},-53 Z")
              + linie(f"M{x - 6.5},-56 Q{x},-59.5 {x + 6.5},-56 M{x - 7.5},-50 Q{x},-53.5 {x + 7.5},-50", 1.8),
                  drehen=(sx * 64, -52, sx * 18))
    # Kopf mit Scheitelkamm, kleine Ohren
    s += kreis(-33, -110, 6.5) + kreis(33, -110, 6.5)
    s += flaeche("M-32,-106 C-34,-128 -17,-147 0,-149 C17,-147 34,-128 32,-106 "
                 "C32,-90 18,-82 0,-82 C-18,-82 -32,-90 -32,-106 Z")
    # Brauenwulst und Gesicht
    s += flaeche("M-24,-114 C-26,-126 -14,-130 0,-125 C14,-130 26,-126 24,-114 "
                 "C24,-104 16,-98 0,-100 C-16,-98 -24,-104 -24,-114 Z", FL, FEIN + 0.4)
    s += glubsch(-10.5, -116, 8.5, 0, -0.15, 0.5) + glubsch(10.5, -116, 8.5, 0, -0.15, 0.5)
    s += lid(-10.5, -116, 8.5, -0.05) + lid(10.5, -116, 8.5, -0.05)
    # große Schnauze mit Nüstern
    s += flaeche("M-19,-97 C-20,-106 -10,-108 0,-106 C10,-108 20,-106 19,-97 C19,-88 10,-84 0,-84 "
                 "C-10,-84 -19,-88 -19,-97 Z")
    s += f'<ellipse cx="-4.5" cy="-101" rx="2.4" ry="1.7" fill="{INK}"/><ellipse cx="4.5" cy="-101" rx="2.4" ry="1.7" fill="{INK}"/>'
    s += wechsel(flaeche("M-13,-95 C-6,-91 6,-91 13,-95 C11,-88 5,-86.5 0,-86.5 C-5,-86.5 -11,-88 -13,-95 Z", FL, 2.0)
                 + linie("M-6,-93.2 L-6,-88.5 M0,-92.6 L0,-87 M6,-93.2 L6,-88.5", 1.5), ruhig(0, -93, 7))
    # Trommelschläge: kurze Striche außen neben den Ellbogen
    for sx in (-1, 1):
        s += zeichen(linie(f"M{sx*78},-74 L{sx*85},-79 M{sx*80},-62 L{sx*88},-62 M{sx*78},-50 L{sx*85},-45", 2.2))
    return s, (-90, -151, 90, 2)


def gluehwuermchen(gruen=False):
    """Lichtblick: großer leuchtender Po, kleines Gesicht, wenige Linien mit Luft."""
    s = ""
    # Leuchten: fünf kurze Strahlen mit Abstand
    for a in (120, 160, 200, 240, 280):
        c, sn = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += linie(f"M{f(-14 + c * 23)},{f(-30 + sn * 23)} L{f(-14 + c * 29)},{f(-30 + sn * 29)}", 2.2)
    s += kreis(-14, -30, 17, SIG if gruen else FL)
    # ein Flügel, schlicht
    s += regt("fluegel", f'<ellipse cx="-1" cy="-52.5" rx="14" ry="7.5" transform="rotate(-28 -1 -52.5)" fill="{FL}" '
                         f'stroke="{INK}" stroke-width="{UMRISS}"/>', drehen=(9, -57, -22))
    s += kreis(6, -40, 7.5)
    # Fühler mit Punkten
    s += linie("M15,-53 L11,-66 M21,-52 L27,-63", 2.0) + kreis(11, -67.5, 2.4, FL, 2.0) + kreis(27.5, -64.5, 2.4, FL, 2.0)
    s += kreis(18, -44, 10)
    s += pupille(14.5, -45, 2) + pupille(21.5, -45, 2)
    s += glanz(15.2, -45.8, 0.7) + glanz(22.2, -45.8, 0.7)
    s += linie("M14.5,-40 Q18,-37.5 21.5,-40", 1.8)
    return s, (-45, -72, 32, 2)


# Schlüssel, Name, Eigenschaft, Zeichnung, grüne Fassung
WESEN = [
    ("echse", "Echse", "Leichtsinn", echse, True),
    ("yeti", "Yeti im Raum", "das Unausgesprochene", yeti, False),
    ("gorilla", "Gorilla", "Imponiergehabe", gorilla, True),
    ("ideenvogel", "Geistesblitz-Vogel", "Idee, Einfall", ideenvogel, True),
    ("schnecke", "Aktenschnecke", "Langsamkeit", schnecke, True),
    ("eule", "Besserwisser-Eule", "Besserwisserei", eule, True),
    ("datenhamster", "Datenhamster", "Daten horten", datenhamster, True),
    ("goldfisch", "Goldfisch", "Vergesslichkeit", goldfisch, True),
    ("krake", "Krake", "Verzetteln", krake, True),
    ("papagei", "Papagei", "Nachplappern", papagei, True),
    ("strauss", "Strauß", "Verdrängen", strauss, True),
    ("faultier", "Faultier", "Aufschieben", faultier, True),
    ("schatzdrache", "Schatzdrache", "Wissen horten", schatzdrache, True),
    ("hydra", "Hydra", "nachwachsende Probleme", hydra, True),
    ("chamaeleon", "Chamäleon", "Anpassung", chamaeleon, True),
    ("lemminge", "Lemminge", "Mitlaufen", lemminge, True),
    ("biber", "Biber", "Fleiß", biber, True),
    ("pfau", "Pfau", "Selbstdarstellung", pfau, True),
    ("angsthase", "Angsthase", "Angst", angsthase, True),
    ("kugelfisch", "Kugelfisch", "Wichtigtuerei", kugelfisch, True),
    ("bedenkentraeger", "Bedenkenträger", "Bedenken", bedenkentraeger, True),
    ("erdmaennchen", "Erdmännchen", "Neugier", erdmaennchen, True),
    ("suendenbock", "Sündenbock", "Schuldzuweisung", suendenbock, True),
    ("gluehwuermchen", "Glühwürmchen", "Lichtblick", gluehwuermchen, True),
    ("kroete", "Kröte auf dem Teller", "schwer verdaulicher Kompromiss", kroete, True),
    ("archiveule", "Archiveule", "Erfahrungswissen", archiveule, True),
    ("strohmann", "Strohmann", "verdeckte Interessen", strohmann, True),
]

# Regung im Stand je Wesen (Abschnitt Regung): wenige typische Bewegungen im Takt, dann Ruhe.
# Bilder bei 30 fps; ein Stoß dauert stoss_bilder(), danach Ruhe bis zum nächsten nach zyklus Bildern.
REGUNG = {
    "echse": takt("winkt", [["arm"]] * 3, 4, 4, zyklus=120),
    "yeti": takt("wiegt den Kopf zum Pfeifen", [["kopf"], ["-kopf"]], 9, 9, zyklus=150),
    "gorilla": takt("trommelt auf die Brust", [["faust_l"], ["faust_r"]] * 2, 3, 3, zyklus=120),
    "ideenvogel": takt("flattert", [["fluegel_l", "fluegel_r"]] * 3, 3, 3, zyklus=110),
    "schnecke": takt("wiegt die Fühler", [["fuehler_l"], ["fuehler_r"]], 12, 12, zyklus=160),
    "eule": takt("hebt den Federfinger", [["finger"]] * 2, 4, 4, abstand=10, zyklus=130),
    "datenhamster": takt("kaut", [["akten"]] * 4, 3, 3, abstand=7, zyklus=110),
    "goldfisch": takt("schlägt mit der Flosse", [["flosse"], ["-flosse"]] * 2, 4, 4, zyklus=100),
    "krake": takt("wellt die Arme", [[f"arm{n}"] for n in range(1, 7)], 3, 3, zyklus=140),
    "papagei": takt("nickt im Takt", [["oben"]] * 3, 3, 4, abstand=8, zyklus=110),
    "strauss": takt("wackelt mit dem Po", [["po"], ["-po"]] * 2, 3, 3, zyklus=120, blinzeln=0),
    "faultier": takt("schaukelt langsam", [["koerper"], ["-koerper"]], 18, 18, zyklus=170),
    "schatzdrache": takt("schlägt mit den Flügeln", [["fluegel_l", "fluegel_r"]] * 2, 4, 4, abstand=9, zyklus=130),
    "hydra": takt("die Köpfe nicken der Reihe nach", [["kopf_l"], ["kopf_m"], ["kopf_r"]], 5, 5, abstand=11, zyklus=150),
    "chamaeleon": takt("dreht die Augen einzeln", [["auge_l"], ["auge_r"]], 6, 6, halten=14, zyklus=150),
    "lemminge": takt("hüpfen im Gleichschritt", [["hinten"]] * 4, 3, 3, abstand=7, zyklus=110),
    "biber": takt("klatscht mit dem Schwanz", [["schwanz"]] * 2, 4, 2, abstand=9, zyklus=130),
    "pfau": takt("schüttelt das Rad", [["rad"], ["-rad"]] * 3, 2, 2, zyklus=130),
    "angsthase": takt("zuckt mit den Ohren", [["ohr_l"], ["ohr_r"], ["ohr_l", "ohr_r"]], 2, 3, abstand=6, zyklus=100),
    "kugelfisch": takt("surrt mit den Flossen", [["flosse_l", "flosse_r"]] * 4, 2, 2, zyklus=100),
    "bedenkentraeger": takt("hebt den Arm: aber, aber", [["arm"]] * 2, 4, 4, abstand=10, zyklus=130),
    "erdmaennchen": takt("schaut sich um", [["blick"]], 6, 6, halten=24, zyklus=130),
    "suendenbock": takt("lässt die Ohren sinken", [["ohr_l", "ohr_r"]], 8, 8, halten=14, zyklus=130),
    "gluehwuermchen": takt("surrt mit dem Flügel", [["fluegel"]] * 4, 2, 2, zyklus=90, blinzeln=0),
    "kroete": takt("bläht die Kehle", [["kehle"]] * 3, 5, 5, abstand=12, zyklus=120),
    "archiveule": takt("legt den Kopf schief und zeigt", [["kopf"], ["fluegel"]], 7, 7, halten=8, zyklus=140),
    "strohmann": takt("redet mit Armen und Kopf", [["arm_l", "kopf"], ["arm_r", "-kopf"]] * 2, 4, 4, abstand=9, zyklus=120, blinzeln=0),
}


# Wie ein Wesen in einer Szene auftritt (WESEN.md, Abschnitt Bewegung; entschieden am 18. 12. 2026):
# boden steigt aus der weißen Fläche der Bühne auf, hart steht mit einem Schnitt da (nur der Yeti).
# Von der Seite kommt keines mehr. Wo es passt, kommen Wesen, die fliegen oder hängen, von oben
# (in der Szene „von“: „oben“).
AUFTRITT = {key: "hart" if key == "yeti" else "boden" for key, *_ in WESEN}
OBEN = ("ideenvogel", "eule", "papagei", "faultier", "gluehwuermchen")
# Ohne Wechsel des Gesichts: Der Strauß hat den Kopf im Boden, beim Glühwürmchen trägt das Licht
# die Eigenschaft. Alle anderen schauen vorher ruhig nach vorn (mit_gesicht, u = t = 0).
OHNE_GESICHT = ("strauss", "gluehwuermchen")


def vorlage(name, fn, gruen=False):
    s, (x0, y0, x1, y1) = fn(gruen)
    pad = UMRISS
    return figur.datei(s, x0 - pad, y0 - pad, (x1 - x0) + 2 * pad, (y1 - y0) + 2 * pad,
                       f"{name}{', grün' if gruen else ''}", 1)


def uebersicht(k=1.5, breite=1720):
    """Alle Wesen in gleichmäßig gefüllten Reihen, Name und Eigenschaft darunter, vorn die Hausfigur."""
    eintraege = [("HAUSFIGUR", "", (figur.figur(1.0), figur.ausmass(1.0, "stehend")))]
    for key, name, eig, fn, _ in WESEN:
        eintraege.append((name.upper(), eig.upper(), fn(False)))
    return bogen(eintraege, f"FABELWESEN · {len(WESEN)} WESEN NEBEN DER HAUSFIGUR · NAME UND EIGENSCHAFT",
                 "Fabelwesen neben der Hausfigur", k, breite)


def gesichter(k=1.5, breite=1720, luecke=14):
    """Jedes Wesen mit Wechsel des Gesichts zweimal: davor (ruhig) und danach (wie die Vorlage)."""
    eintraege = []
    for key, name, eig, fn, _ in WESEN:
        if key in OHNE_GESICHT:
            continue
        a, (x0, y0, x1, y1) = mit_gesicht(fn, False, 0.0)
        b, _ = fn(False)
        dx = x1 - x0 + luecke
        eintraege.append((name.upper(), "DAVOR · DANACH",
                          (a + f'<g transform="translate({f(dx)} 0)">{b}</g>', (x0, y0, x1 + dx, y1))))
    return bogen(eintraege, f"FABELWESEN · WECHSEL DES GESICHTS · {len(eintraege)} WESEN DAVOR UND DANACH",
                 "Fabelwesen, Wechsel des Gesichts", k, breite)


def hoechster_ausschlag(r):
    """Ausschlag jedes Teils, der in der Regung r vorkommt, ganz hinaus (für Bogen und Prüfung)."""
    a = {}
    for teile in r["folge"]:
        for t in teile:
            a.setdefault(t.lstrip("-"), -1.0 if t.startswith("-") else 1.0)
    return a


def regungen(k=1.5, breite=1720, luecke=14):
    """Jedes Wesen zweimal: in Ruhe und mit allen Teilen seiner Regung ganz hinaus, darunter was es tut."""
    eintraege = []
    for key, name, _, fn, _ in WESEN:
        a, (x0, y0, x1, y1) = fn(False)
        b, _ = mit_gesicht(fn, False, regung={"a": hoechster_ausschlag(REGUNG[key])})
        dx = x1 - x0 + luecke
        eintraege.append((name.upper(), REGUNG[key]["name"].upper(),
                          (a + f'<g transform="translate({f(dx)} 0)">{b}</g>', (x0, y0, x1 + dx, y1))))
    return bogen(eintraege, f"FABELWESEN · REGUNG IM STAND · {len(eintraege)} WESEN IN RUHE UND IM AUSSCHLAG",
                 "Fabelwesen, Regung im Stand", k, breite)


def bogen(eintraege, titel, beschreibung, k=1.5, breite=1720):
    """Einträge (Name, Zeile darunter, (svg, Rahmen)) in gleichmäßig gefüllten Reihen."""
    rand, abstand, kopf = 30, 34, 50
    masse = [max(e[2][1][2] - e[2][1][0], 150 / k) * k for e in eintraege]
    frei = breite - 2 * rand
    n = 1
    while True:
        ziel = (sum(masse) + abstand * (len(masse) - n)) / n
        reihen, reihe, x = [], [], rand
        for e, bx in zip(eintraege, masse):
            if reihe and x + bx / 2 > rand + ziel:
                reihen.append(reihe)
                reihe, x = [], rand
            reihe.append((e, x, bx))
            x += bx + abstand
        reihen.append(reihe)
        if all(r[-1][1] + r[-1][2] <= rand + frei for r in reihen):
            break
        n += 1
    s, y = "", rand + kopf
    for reihe in reihen:
        boden = y + max(-e[2][1][1] for e, _, _ in reihe) * k
        rest = breite - rand - (reihe[-1][1] + reihe[-1][2])
        for e, x, bx in reihe:
            name, eig, (t, (x0, y0, x1, y1)) = e
            mitte = x + rest / 2 + bx / 2
            ox = mitte - (x0 + x1) / 2 * k
            s += f'<g transform="translate({f(ox)} {f(boden)}) scale({f(k)})">{t}</g>'
            s += figur.text(mitte, boden + 24, name, 11, "middle")
            if eig:
                s += figur.text(mitte, boden + 40, eig, 10, "middle", "400")
        y = boden + 84
    h = y - 10
    kopfzeile = figur.text(rand, rand + 6, titel, 13)
    return figur.datei(f'<rect width="{f(breite)}" height="{f(h)}" fill="{PAPIER}"/>' + kopfzeile + s, 0, 0, breite, h,
                       beschreibung, 0)


def alle():
    dateien = {}
    for key, name, _, fn, gruen in WESEN:
        dateien[f"wesen-{key}.svg"] = vorlage(name, fn)
        if gruen:
            dateien[f"wesen-{key}-gruen.svg"] = vorlage(name, fn, gruen=True)
    dateien["wesen-uebersicht.svg"] = uebersicht()
    dateien["wesen-gesichter.svg"] = gesichter()
    dateien["wesen-regung.svg"] = regungen()
    return dateien


def pruefe_gesichter():
    """Die Vorlage ist das Gesicht danach; wer einen Wechsel hat, sieht davor anders aus, wer
    keinen hat (OHNE_GESICHT), gleich. Fehlerliste."""
    fehler = []
    for key, name, _, fn, gruen in WESEN:
        for g in (False, True) if gruen else (False,):
            if mit_gesicht(fn, g, 1.0) != fn(g):
                fehler.append(f"{name}: das Gesicht danach ist nicht die Vorlage")
            gleich = mit_gesicht(fn, g, 0.0) == fn(g)
            if gleich != (key in OHNE_GESICHT):
                fehler.append(f"{name}: {'kein' if gleich else 'ein'} Wechsel des Gesichts, "
                              f"OHNE_GESICHT sagt {'ja' if key in OHNE_GESICHT else 'nein'}")
    return fehler


def pruefe_regung(regung, zeichnungen, mit, name_von):
    """Jede Regung passt zu ihrer Zeichnung: Jedes Teil der Folge regt sich in der Zeichnung, jedes
    Teil der Zeichnung kommt in der Folge vor, ein Schlag ist ganz vorbei, bevor der nächste
    beginnt, und ein Stoß ist kürzer als der Zyklus. Auch für die Tiere (build-tiere.py). Fehlerliste."""
    fehler = []
    for key, fn in zeichnungen:
        name = name_von(key)
        r = regung.get(key)
        if r is None:
            fehler.append(f"{name}: keine Regung in REGUNG")
            continue
        benutzt = set()
        mit(fn, {"benutzt": benutzt})
        folge = set(hoechster_ausschlag(r))
        for t in sorted(folge - benutzt):
            fehler.append(f"{name}: Teil „{t}“ der Regung regt sich in der Zeichnung nicht (regt)")
        for t in sorted(benutzt - folge):
            fehler.append(f"{name}: Teil „{t}“ der Zeichnung kommt in der Regung nicht vor")
        if r["abstand"] < r["hin"] + r["halten"] + r["zurueck"]:
            fehler.append(f"{name}: Abstand {r['abstand']} kürzer als ein Schlag")
        if stoss_bilder(r) >= r["zyklus"]:
            fehler.append(f"{name}: Stoß ({stoss_bilder(r)} Bilder) nicht kürzer als der Zyklus ({r['zyklus']})")
    for key in sorted(set(regung) - {k for k, _ in zeichnungen}):
        fehler.append(f"Regung ohne Zeichnung: {key}")
    return fehler


# Im selben Ordner, aber von scripts/build-fassungen.py und scripts/build-ansichten.py erzeugt und geprüft
ANDERE = {"fassungen", "fassungen.json", "wesen-fassungen.svg", "wesen-ansichten-1.svg", "wesen-ansichten-2.svg"}


def main():
    dateien = alle()
    if "--check" in sys.argv:
        fehler = pruefe_gesichter()
        namen = {key: name for key, name, *_ in WESEN}
        fehler += pruefe_regung(REGUNG, [(key, fn) for key, _, _, fn, _ in WESEN],
                                lambda fn, rg: mit_gesicht(fn, False, regung=rg), namen.get)
        vorhanden = set(os.listdir(OUT)) if os.path.isdir(OUT) else set()
        for name, inhalt in dateien.items():
            pfad = os.path.join(OUT, name)
            if not os.path.exists(pfad):
                fehler.append(f"fehlt: {name}")
            elif open(pfad, encoding="utf-8").read() != inhalt:
                fehler.append(f"nicht aktuell: {name}")
        for name in sorted(vorhanden - set(dateien) - ANDERE):
            fehler.append(f"gehört zu keiner Vorlage: {name}")
        if fehler:
            print("✗ Vorlagen der Fabelwesen:")
            for x in fehler:
                print("  " + x)
            print("  'python3 scripts/build-wesen.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(dateien)} Vorlagen der Fabelwesen aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/wesen/")


if __name__ == "__main__":
    main()
