#!/usr/bin/env python3
"""Tiere im Erscheinungsbild von nozilla als SVG-Vorlagen.

Schreibt nach project/assets/tiere/:

    tier-<name>.svg            jedes Tier im Grundmaß, Blick nach rechts
    tier-<name>-gruen.svg      dasselbe Tier als grüne Stelle eines Bildes
    tiere-uebersicht.svg       alle Tiere neben der Hausfigur, im selben Maß
    tiere-gross.svg            alle Tiere dreifach, zum Nachzeichnen
    tiere-regung.svg           jedes Tier in Ruhe und im Ausschlag seiner Regung im Stand

Die Regeln stehen in `TIERE.md`. Kurz: Tiere sind Lebewesen und deshalb rund
wie die Hausfigur (Hausregel 31). Umriss 2,5 mit runden Enden, Flächen weiß,
Linien Tinte. Innen höchstens drei feine Linien (1,8), keine Schraffur und
keine schwarze Fläche außer Auge, Schnabel und Nase. Grün trägt nur der Körper.

Jedes Tier ist im Grundmaß der Hausfigur gezeichnet (Figur 1,0 ist 96 hoch).
Die Größen sind lesbar, nicht naturgetreu: Kleine Tiere sind größer, als sie
wären, damit sie im Szenenmaß 0,72 noch Einzelheiten tragen.

Aufruf:

    python3 scripts/build-tiere.py           schreibt die Vorlagen
    python3 scripts/build-tiere.py --check   prüft, ob sie aktuell sind und jede Regung zu den
                                             Teilen ihrer Zeichnung passt
"""
import importlib.util
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "project", "assets", "tiere")

_spec = importlib.util.spec_from_file_location("figur", os.path.join(ROOT, "scripts", "build-figur.py"))
figur = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(figur)

sys.path.insert(0, os.path.join(ROOT, "scripts", "wesen"))
from modelle_probe import katze_seite  # noqa: E402

INK, FL, SIG, PAPIER = figur.INK, figur.FL, figur.SIG, figur.PAPIER
UMRISS = figur.UMRISS     # 2,5 wie die Hausfigur
FEIN = 1.8                # innere Linien, wie Mund und Brauen der Figur
f = figur.f


# ── Bausteine ────────────────────────────────────────────────────────────────

def flaeche(d, gruen=False, fill=None):
    """Eine Körperfläche: weiß (oder grün), Umriss 2,5, runde Ecken."""
    farbe = fill or (SIG if gruen else FL)
    return (f'<path d="{d}" fill="{farbe}" stroke="{INK}" stroke-width="{UMRISS}" '
            f'stroke-linejoin="round" stroke-linecap="round"/>')


def teil(d):
    """Ein Nebenteil (Ohr, Flügel, Flosse, Schwanz): immer weiß."""
    return flaeche(d, fill=FL)


def linie(d, w=FEIN):
    """Eine feine innere Linie mit runden Enden, ohne Fläche."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{f(w)}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


def strich(d):
    """Ein Strich in Umrissstärke ohne Fläche, für dünne Beine und Fühler."""
    return linie(d, UMRISS)


def auge(x, y, r=1.7):
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{INK}"/>'


def punkt(x, y, r):
    """Eine kleine schwarze Fläche: Nase, Schnabelspitze. Höchstens zwei je Tier."""
    return f'<path d="{punkt_d(x, y, r)}" fill="{INK}"/>'


def punkt_d(x, y, r):
    return (f"M{f(x - r)},{f(y)} A{f(r)} {f(r * 0.8)} 0 1 0 {f(x + r)},{f(y)} "
            f"A{f(r)} {f(r * 0.8)} 0 1 0 {f(x - r)},{f(y)} Z")


# ── Regung im Stand (TIERE.md, Abschnitt Regung; wie build-wesen.py) ───────────
# Ein Tier macht im Stand wenige Bewegungen, die für es typisch sind, im Takt, dann Ruhe. Die
# Zeichnung nennt die Teile mit regt(); REGUNG sagt Folge und Takt (Felder wie takt() in
# build-wesen.py, das build-kamera.py für Wesen und Tiere gleich liest). Tiere blinzeln nicht:
# Ihre Augen sind Punkte.
_REGUNG = {}


def regt(name, svg, drehen=None, schieben=None):
    """Ein Teil, das sich regt: drehen=(cx, cy, Grad) oder schieben=(dx, dy), beim Ausschlag a
    (−1 … 1) um das a-Fache; ohne Ausschlag bleibt es, wie es ist."""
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


def mit_regung(fn, g=False, regung=None):
    """Zeichnung eines Tiers mit dem Ausschlag seiner Teile in einem Bild ({"a": {teil: −1 … 1}})."""
    alt = dict(_REGUNG)
    _REGUNG.clear()
    _REGUNG.update(regung or {})
    try:
        return fn(g)
    finally:
        _REGUNG.clear()
        _REGUNG.update(alt)


def takt(name, folge, hin, zurueck, halten=0, abstand=None, zyklus=120):
    """Wie takt() in build-wesen.py, ohne Blinzeln."""
    return {"name": name, "folge": folge, "hin": hin, "halten": halten, "zurueck": zurueck,
            "abstand": abstand or hin + halten + zurueck, "zyklus": zyklus, "blinzeln": 0}


# ── Die Tiere. Ursprung ist der Bodenpunkt unter der Mitte, Blick nach rechts.
#    y zählt nach unten, der Boden liegt bei 0. Rückgabe: SVG und Rahmen.

def taube(g=False):
    beine = strich("M1,-8 L-1,0 M-4,0 L2,0") + strich("M8,-9 L7,0 M4,0 L10,0")
    s = ""
    # Ein Umriss für Schwanz, Rücken, Kopf und Brust: keine Naht am Hals
    s += flaeche("M-38,-21 C-28,-23 -18,-27 -8,-31 C-2,-33 4,-34 9,-35 "
                 "C11,-41 15,-45 20,-45 C25,-45 28,-42 28,-39 L28,-37 "
                 "C28,-34 25,-31 22,-28 C24,-22 22,-14 14,-10 C6,-7 -6,-8 -16,-12 "
                 "L-38,-17 C-40,-18 -40,-20 -38,-21 Z", g)
    s += f'<path d="M28,-39.6 L33.5,-38 L28,-36.4 Z" fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    s += auge(22.5, -40)
    s += linie("M12,-30 C2,-27 -12,-22 -29,-18")
    s += linie("M3,-24 C-5,-21 -13,-19 -21,-17")
    s += linie("M12,-34 C15,-31 19,-30 22,-31", 1.5)
    return beine + regt("koerper", s, drehen=(5, -9, 10)), (-41, -48, 35, 3)


def spatz(g=False):
    s = strich("M-1,-6 L-2,0 M-5,0 L1,0") + strich("M5,-6 L5,0 M2,0 L8,0")
    s += flaeche("M-30,-20 L-16,-17 C-14,-24 -6,-29 4,-30 C6,-33 9,-36 14,-36 "
                 "C19,-36 22,-33 22,-29 L22,-28 C22,-24 19,-21 17,-19 "
                 "C17,-11 10,-6 1,-6 C-8,-6 -14,-9 -16,-12 L-30,-17 "
                 "C-32,-18 -32,-19 -30,-20 Z", g)
    s += f'<path d="M22,-30.5 L27.5,-28.5 L22,-26.5 Z" fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    s += auge(17, -31, 1.6)
    s += linie("M8,-23 C1,-19 -7,-16 -14,-14")
    s += linie("M6,-29 C8,-26 11,-24 14,-25", 1.5)
    return regt("ganz", s, schieben=(0, -5)), (-33, -39, 29, 3)


def ente(g=False):
    beine = strich("M-1,-7 L-1,0 M-5,0 L3,0") + strich("M7,-7 L7,0 M3,0 L11,0")
    s = flaeche("M-30,-30 C-27,-24 -22,-22 -14,-23 L4,-24 C7,-25 9,-27 9,-30 "
                 "C8,-36 8,-43 12,-47 C16,-51 23,-50 25,-45 L24,-40 "
                 "C22,-37 20,-34 19,-31 C18,-29 18,-28 20,-26 C25,-22 25,-12 14,-8 "
                 "C4,-5 -10,-6 -20,-10 C-28,-14 -32,-22 -30,-30 Z", g)
    s += teil("M23.5,-46 C30,-47 35,-45 36,-42 C36,-40 31,-39 24,-40 Z")
    s += linie("M24,-43 L30,-43", 1.4)
    s += auge(18.5, -43.5)
    s += linie("M8,-21 C0,-21 -10,-19 -18,-14 C-10,-12 0,-13 6,-17")
    return beine + regt("koerper", s, drehen=(3, -7, 4)), (-33, -53, 39, 3)


def hund(g=False):
    # Alle Beine vor dem Körper zeichnen: Er verdeckt ihre oberen Enden, so
    # wachsen sie aus ihm heraus. Die fernen Beine stehen etwas versetzt.
    s = figur.glied([(-19, -26), (-22, -2)], 6, 1) + figur.glied([(11, -26), (12, -2)], 6, 1)
    s += figur.glied([(-14, -26), (-15, -2)], 6, 1) + figur.glied([(17, -26), (18, -2)], 6, 1)
    s += regt("schwanz", teil("M-26,-38 C-32,-41 -35,-48 -33,-54 C-32,-57 -29,-56 -29,-53 C-30,-48 -28,-43 -24,-40 Z"),
              drehen=(-25, -39, 22))
    s += flaeche("M-26,-40 C-18,-42 -4,-41 8,-40 C12,-40 15,-42 17,-46 C19,-54 25,-59 32,-58 "
                 "C36,-57 38,-54 40,-51 L46,-49 C48,-48 48,-44 45,-43 L36,-41 "
                 "C32,-40 28,-38 26,-34 C24,-28 22,-22 16,-20 C8,-19 -2,-23 -12,-22 "
                 "C-22,-21 -28,-25 -28,-32 C-28,-36 -28,-38 -26,-40 Z", g)
    s += teil("M27,-56 C23,-55 21,-50 22,-44 C23,-41 26,-41 27,-44 C28,-48 29,-52 31,-56 Z")
    s += punkt(46, -47, 2.2) + auge(34.5, -52, 1.8)
    s += linie("M38,-43 C40,-42.5 42,-43 43,-44", 1.5)
    return s, (-37, -62, 50, 3)


def katze(g=False):
    s = ""
    s += regt("schwanz", teil("M-21,-26 C-30,-28 -34,-36 -32,-46 C-31,-50 -27,-50 -27,-46 C-28,-39 -25,-33 -19,-31 Z"),
              drehen=(-20, -28, 14))
    # Leib und Beine sind eine Form (Anmerkung 23.12.): Keule, Gelenk, Lauf und Pfote ohne Knick am Leib;
    # dieselbe Form trägt die Katze auf dem Gerüst (scripts/wesen/modelle_probe.py)
    s += katze_seite(lambda d: flaeche(d, g), mehr=1.2, mach_fern=flaeche)
    s += teil("M8,-38 L8.5,-51 Q9,-54.5 11.5,-52.5 L16,-46 C19,-47 23,-47 26,-46 "
              "L30.5,-52.5 Q33,-54.5 33,-51 L33,-38 "
              "C33,-31 28,-28 21,-28 C14,-28 8,-31 8,-38 Z")
    s += auge(17, -40, 1.7) + auge(26, -40, 1.7)
    s += f'<path d="M20,-35.5 L23,-35.5 L21.5,-33.8 Z" fill="{INK}" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/>'
    s += linie("M18,-33 C19.5,-31.5 21.5,-32 21.5,-33.8 C21.5,-32 23.5,-31.5 25,-33")
    s += linie("M28,-35 L35,-36 M28,-33 L35,-32", 1.4)
    return s, (-35, -56, 38, 3)


def igel(g=False):
    beine = figur.glied([(-9, -6), (-10, -1)], 4, 1) + figur.glied([(5, -6), (6, -1)], 4, 1)
    s = ""
    # Die Stacheln sind runde Buckel auf dem Rücken: ein Umriss, kein Strichbündel.
    # Neun Buckel auf einem Halbbogen um (−6, −4).
    cx, cy, rx, ry, n = -6, -4, 19, 19, 9
    pt = lambda a, r=1.0: (cx + rx * r * math.cos(a), cy - ry * r * math.sin(a))
    a0, a1 = math.radians(172), math.radians(28)
    x0, y0 = pt(a0)
    d = f"M{f(x0)},{f(y0)} "
    for i in range(n):
        a = a0 + (a1 - a0) * (i + 1) / n
        am = a0 + (a1 - a0) * (i + 0.5) / n
        mx, my = pt(am, 1.2)
        x, y = pt(a)
        d += f"Q{f(mx)},{f(my)} {f(x)},{f(y)} "
    d += "C14,-12 17,-9 20,-7 C23,-6 23,-3 20,-3 L4,-3 C-6,-2 -20,-2 -24,-4 C-26,-5 -26,-6 -25,-7 Z"
    s += flaeche(d, g)
    s += linie("M-17,-7 C-14,-14 -6,-18 3,-17", 1.6)
    s += linie("M-10,-5 C-6,-10 0,-12 6,-11", 1.6)
    s += linie("M11,-15 C8,-11 8,-7 10,-3.5", 1.6)
    s += punkt(21, -5, 1.8) + auge(15, -9, 1.4)
    return beine + regt("koerper", s, drehen=(-22, -3, -5)), (-28, -30, 24, 2)


def fisch(g=False):
    s = regt("flosse", teil("M-20,-20 L-32,-29 C-34,-30 -35,-28 -34,-26 L-30,-20 L-34,-14 C-35,-12 -34,-10 -32,-11 "
                            "L-20,-20 Z"), drehen=(-21, -20, 16))
    s += teil("M-12,-28 C-10,-36 -2,-40 7,-38 C4,-35 4,-32 6,-30 Z")
    s += flaeche("M-24,-20 C-16,-30 -4,-33 8,-31 C18,-29 24,-24 26,-20 "
                 "C24,-16 18,-11 8,-9 C-4,-7 -16,-10 -24,-20 Z", g)
    s += linie("M12,-29 C9,-25 9,-15 12,-11")
    s += linie("M3,-19 C-1,-17 -4,-14 -5,-11 C-1,-13 3,-15 5,-17", 1.6)
    s += auge(18, -22, 1.8)
    s += linie("M23,-17 C24,-16 25,-16 25.5,-17", 1.4)
    return s, (-36, -42, 28, -7)


def biene(g=False):
    # Zwei Flügel, schräg nach hinten, damit sie nicht als Ohren gelesen werden
    s = regt("fluegel", teil("M-1,-20 C-6,-24 -13,-31 -14,-35 C-15,-39 -10,-39 -7,-35 C-5,-31 -2,-25 -1,-20 Z")
             + teil("M1,-20 C-1,-26 -3,-33 -2,-37 C-1,-41 4,-40 4,-36 C4,-31 3,-25 1,-20 Z"), drehen=(0, -20, 18))
    s += flaeche("M-14,-14 C-14,-20 -8,-22 0,-22 C8,-22 12,-19 12,-14 "
                 "C12,-9 8,-6 0,-6 C-8,-6 -14,-8 -14,-14 Z", g)
    s += linie("M-6,-21.5 C-8,-17 -8,-11 -6,-6.5") + linie("M0,-22 C-2,-17 -2,-11 0,-6")
    s += f'<path d="M-14,-14 L-19,-14" stroke="{INK}" stroke-width="{f(UMRISS)}" stroke-linecap="round"/>'
    s += flaeche("M10,-14 C10,-19 13,-21 17,-21 C21,-21 23,-18 23,-14 C23,-10 21,-8 17,-8 C13,-8 10,-10 10,-14 Z", fill=FL)
    s += auge(19, -15, 1.4)
    s += linie("M18,-21 C19,-25 21,-27 24,-28 M20,-20.5 C22,-24 25,-25 27,-25", 1.4)
    return s, (-21, -42, 29, -4)


def _kiebitz(g, dz, beine):
    """Kiebitz: runder Körper, runder Kopf, lange Federholle. dz senkt alles
    außer den Beinen (brütend sitzt er mit dem Bauch auf dem Boden). Die Holle
    ist ein schmales Nebenteil, das vom Scheitel nach hinten oben schwingt; das
    Brustband ist eine Linie, keine schwarze Fläche."""
    Y = lambda y: f(y + dz)
    s = beine
    s += regt("holle", teil(f"M17,{Y(-59.5)} C13,{Y(-64)} 8,{Y(-68)} 1,{Y(-70)} C-1,{Y(-70.6)} -1.5,{Y(-69)} 0,{Y(-68)} "
                            f"C6,{Y(-66)} 10,{Y(-62)} 13,{Y(-58.5)} Z"), drehen=(15, -59 + dz, -14))
    if beine:
        unten = f"C24,{Y(-38)} 22,{Y(-28)} 12,{Y(-24)} C2,{Y(-20)} -12,{Y(-22)} -20,{Y(-28)} "
    else:
        unten = "C25,-22 25,-6 16,-2 C8,0 -10,0 -20,-5 "
    s += flaeche(f"M-30,{Y(-38)} C-22,{Y(-44)} -10,{Y(-47)} 0,{Y(-46)} C6,{Y(-46)} 9,{Y(-48)} 10,{Y(-52)} "
                 f"C11,{Y(-58)} 15,{Y(-60)} 19,{Y(-60)} C24,{Y(-60)} 27,{Y(-56)} 27,{Y(-52)} L27,{Y(-50)} "
                 f"C27,{Y(-47)} 24,{Y(-45)} 21,{Y(-44)} " + unten +
                 f"L-30,{Y(-35)} C-32,{Y(-36)} -32,{Y(-37)} -30,{Y(-38)} Z", g)
    s += (f'<path d="M27,{Y(-52.6)} L31.5,{Y(-51)} L27,{Y(-49.4)} Z" fill="{INK}" stroke="{INK}" '
          f'stroke-width="1.4" stroke-linejoin="round"/>')
    s += auge(21.5, -54 + dz)
    s += linie(f"M10,{Y(-38)} C2,{Y(-35)} -10,{Y(-33)} -22,{Y(-34)}")
    s += linie(f"M2,{Y(-33)} C-4,{Y(-31)} -10,{Y(-30)} -16,{Y(-30)}")
    s += linie(f"M20.5,{Y(-44.5)} C17.5,{Y(-41)} 17.5,{Y(-37)} 19.5,{Y(-34)}")
    return s


def kiebitz(g=False):
    """Kiebitz, stehend: lange Beine, Federholle."""
    beine = strich("M2,-22 L1,0 M-2,0 L4,0") + strich("M8,-22 L9,0 M6,0 L12,0")
    return _kiebitz(g, 0, beine), (-33, -73, 33, 3)


def kiebitz_bruetend(g=False):
    """Kiebitz, brütend: sitzt mit dem Bauch auf dem Boden, ohne Beine. In einer
    Szene sitzt er im Nest (ding nest, build-dinge.py)."""
    return _kiebitz(g, 16, ""), (-33, -57, 33, 2)

TIERE = [
    ("taube", "Taube", taube),
    ("spatz", "Spatz", spatz),
    ("ente", "Ente", ente),
    ("hund", "Hund", hund),
    ("katze", "Katze", katze),
    ("igel", "Igel", igel),
    ("fisch", "Fisch", fisch),
    ("biene", "Biene", biene),
    ("kiebitz", "Kiebitz", kiebitz),
    ("kiebitz-bruetend", "Kiebitz brütend", kiebitz_bruetend),
]

# Tiere, die in einer Szene von oben kommen können, wo es passt (TIERE.md, Im Film; entschieden am
# 18. 12. 2026); alle anderen steigen aus dem Boden auf
OBEN = ("taube", "spatz", "biene", "kiebitz")


# Regung im Stand je Tier (Abschnitt Regung), Bilder bei 30 fps
REGUNG = {
    "taube": takt("nickt und pickt", [["koerper"]] * 2, 4, 4, abstand=9, zyklus=110),
    "spatz": takt("hüpft", [["ganz"]] * 2, 3, 3, abstand=8, zyklus=100),
    "ente": takt("wackelt mit dem Bürzel", [["koerper"], ["-koerper"]] * 2, 3, 3, zyklus=120),
    "hund": takt("wedelt", [["schwanz"], ["-schwanz"]] * 3, 2, 2, zyklus=90),
    "katze": takt("schwingt den Schwanz", [["schwanz"], ["-schwanz"]], 10, 10, zyklus=140),
    "igel": takt("schnuppert", [["koerper"]] * 3, 2, 3, abstand=6, zyklus=110),
    "fisch": takt("schlägt mit der Flosse", [["flosse"], ["-flosse"]] * 2, 4, 4, zyklus=80),
    "biene": takt("surrt", [["fluegel"]] * 6, 1, 2, zyklus=80),
    "kiebitz": takt("wippt mit der Holle", [["holle"]] * 2, 5, 5, abstand=11, zyklus=130),
    "kiebitz-bruetend": takt("wippt mit der Holle", [["holle"]], 7, 7, zyklus=150),
}


def vorlage(name, titel, fn, gruen=False, k=1.0):
    s, (x0, y0, x1, y1) = fn(gruen)
    pad = UMRISS
    inhalt = f'<g transform="scale({f(k)})">{s}</g>' if k != 1 else s
    return figur.datei(inhalt, x0 * k - pad, y0 * k - pad, (x1 - x0) * k + 2 * pad, (y1 - y0) * k + 2 * pad,
                       f"{titel}{', grün' if gruen else ''}", 1)


def uebersicht(k, titel, dateiname_titel):
    """Alle Tiere nebeneinander auf einer Bodenlinie, links die Hausfigur im selben Maß."""
    rand, abstand = 24, 22 * k
    x = rand + 30 * k
    boden = rand + 40 + 100 * k
    s = f'<g transform="translate({f(x)} {f(boden)}) scale({f(k)})">{figur.figur(1.0)}</g>'
    s += figur.text(x, boden + 18 + 4 * k, "HAUSFIGUR", 9, "middle")
    x += 30 * k + abstand
    for _, name, fn in TIERE:
        t, (x0, y0, x1, y1) = fn()
        x -= x0 * k
        s += f'<g transform="translate({f(x)} {f(boden)}) scale({f(k)})">{t}</g>'
        s += figur.text(x + (x0 + x1) / 2 * k, boden + 18 + 4 * k, name.upper(), 9, "middle")
        x += x1 * k + abstand
    w, h = x + rand, boden + 36 + 4 * k
    kopf = figur.text(rand, rand + 4, titel, 11)
    flaeche_ = f'<rect x="0" y="0" width="{f(w)}" height="{f(h)}" fill="{PAPIER}"/>'
    return figur.datei(flaeche_ + kopf + s, 0, 0, w, h, dateiname_titel, 0)


def hoechster_ausschlag(r):
    """Ausschlag jedes Teils der Regung r ganz hinaus (wie build-wesen.py)."""
    a = {}
    for teile in r["folge"]:
        for t in teile:
            a.setdefault(t.lstrip("-"), -1.0 if t.startswith("-") else 1.0)
    return a


def regungen(k=2.0, spalten=5):
    """Jedes Tier zweimal: in Ruhe und mit allen Teilen seiner Regung ganz hinaus, darunter was es tut."""
    rand, abstand, luecke, kopf = 24, 40, 10, 40
    zellen = []
    for key, name, fn in TIERE:
        a, (x0, y0, x1, y1) = fn()
        b, _ = mit_regung(fn, False, {"a": hoechster_ausschlag(REGUNG[key])})
        dx = x1 - x0 + luecke
        zellen.append((name, REGUNG[key]["name"], a + f'<g transform="translate({f(dx)} 0)">{b}</g>',
                       (x0, y0, x1 + dx, y1)))
    zb = max(z[3][2] - z[3][0] for z in zellen) * k + abstand
    zh = max(z[3][3] - z[3][1] for z in zellen) * k + 56
    s = ""
    for n, (name, was, svg, (x0, y0, x1, y1)) in enumerate(zellen):
        mitte = rand + (n % spalten + 0.5) * zb
        boden = rand + kopf + (n // spalten) * zh + (zh - 56)
        s += f'<g transform="translate({f(mitte - (x0 + x1) / 2 * k)} {f(boden)}) scale({f(k)})">{svg}</g>'
        s += figur.text(mitte, boden + 22, name.upper(), 9, "middle")
        s += figur.text(mitte, boden + 36, was.upper(), 9, "middle", "400")
    w, h = 2 * rand + spalten * zb, rand + kopf + -(-len(zellen) // spalten) * zh
    kopfzeile = figur.text(rand, rand + 4, f"TIERE · REGUNG IM STAND · {len(zellen)} TIERE IN RUHE UND IM AUSSCHLAG", 11)
    return figur.datei(f'<rect x="0" y="0" width="{f(w)}" height="{f(h)}" fill="{PAPIER}"/>' + kopfzeile + s,
                       0, 0, w, h, "Tiere, Regung im Stand", 0)


def pruefe_regung():
    """Jedes Teil der Folge regt sich in der Zeichnung und umgekehrt, ein Schlag ist vorbei, bevor
    der nächste beginnt, ein Stoß ist kürzer als der Zyklus (wie build-wesen.py). Fehlerliste."""
    fehler = []
    for key, name, fn in TIERE:
        r = REGUNG.get(key)
        if r is None:
            fehler.append(f"{name}: keine Regung in REGUNG")
            continue
        benutzt = set()
        mit_regung(fn, False, {"benutzt": benutzt})
        folge = set(hoechster_ausschlag(r))
        fehler += [f"{name}: Teil „{t}“ der Regung regt sich in der Zeichnung nicht" for t in sorted(folge - benutzt)]
        fehler += [f"{name}: Teil „{t}“ der Zeichnung kommt in der Regung nicht vor" for t in sorted(benutzt - folge)]
        if r["abstand"] < r["hin"] + r["halten"] + r["zurueck"]:
            fehler.append(f"{name}: Abstand {r['abstand']} kürzer als ein Schlag")
        if (len(r["folge"]) - 1) * r["abstand"] + r["hin"] + r["halten"] + r["zurueck"] >= r["zyklus"]:
            fehler.append(f"{name}: Stoß nicht kürzer als der Zyklus")
    return fehler


def alle():
    dateien = {}
    for key, titel, fn in TIERE:
        dateien[f"tier-{key}.svg"] = vorlage(key, titel, fn)
        dateien[f"tier-{key}-gruen.svg"] = vorlage(key, titel, fn, gruen=True)
    dateien["tiere-uebersicht.svg"] = uebersicht(1.0, "TIERE · GRUNDMASS NEBEN DER HAUSFIGUR",
                                                 "Alle Tiere neben der Hausfigur im Grundmaß")
    dateien["tiere-gross.svg"] = uebersicht(3.0, "TIERE · DREIFACH",
                                            "Alle Tiere dreifach vergrößert")
    dateien["tiere-regung.svg"] = regungen()
    return dateien


# Im selben Ordner, aber von scripts/build-fassungen.py und scripts/build-ansichten.py erzeugt und geprüft
ANDERE = {"fassungen", "tiere-ansichten.svg"}


def main():
    dateien = alle()
    if "--check" in sys.argv:
        fehler = pruefe_regung()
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
            print("✗ Vorlagen der Tiere:")
            for x in fehler:
                print("  " + x)
            print("  'python3 scripts/build-tiere.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(dateien)} Vorlagen der Tiere aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/tiere/")


if __name__ == "__main__":
    main()
