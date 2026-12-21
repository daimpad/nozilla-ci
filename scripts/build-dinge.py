#!/usr/bin/env python3
"""Gegenstände für Szenen in der Isometrie 2 : 1 als SVG-Vorlagen.

Schreibt nach project/assets/dinge/:

    ding-<name>.svg          jeder Gegenstand im Szenenmaß, freigestellt
    dinge-uebersicht.svg     alle Gegenstände mit Hausfigur 0,72 zum Größenvergleich
    dinge-flaechen.svg       die Regeln gegen schwarze Massen, vorher und nachher
    dinge-zustaende.svg      Zustände der Dinge (project/dinge/zustaende.json)

Die Regeln stehen in `DINGE.md`. Kurz: Dinge sind eckig (Kanten 3, Gehrung).
Die linke Seitenfläche ist Tinte, wenn sie niedrig ist (bis 12 Bildpunkte),
sonst trägt sie das Punktraster der Bühne. Was schmaler als 9 Bildpunkte ist,
wird eine Linie und kein Körper. Ein Stapel zeigt höchstens drei Lagen.

Zustände: Einige Dinge nehmen Werte an (Zeilen, Marker, Karten, Lagen,
Häkchen). Ihre Vorgaben ergeben genau die Vorlage; die benannten Zustände und
die Regeln für Wechsel stehen in project/dinge/zustaende.json. Werte sind
Zahlen, damit ein Wechsel auf der Hauskurve dazwischen laufen kann
(`zwischen_werte`). Die Figur ist nie grün; das Grün trägt das Ding, um das
es in der Einstellung geht, andere reagieren in Tinte (17. 12. 2026).

Aufruf:

    python3 scripts/build-dinge.py           schreibt die Vorlagen
    python3 scripts/build-dinge.py --check   prüft, ob sie aktuell sind
    python3 scripts/build-dinge.py --video <ordner>
                                             alle Dinge im Videomaß (Maßstab 2,
                                             Striche und Raster bleiben)
"""
import importlib.util
import json
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "project", "assets", "dinge")
ZUSTAENDE = json.load(open(os.path.join(ROOT, "project", "dinge", "zustaende.json"), encoding="utf-8"))

_spec = importlib.util.spec_from_file_location("figur", os.path.join(ROOT, "scripts", "build-figur.py"))
figur = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(figur)

INK, FL, SIG, PAPIER = figur.INK, figur.FL, figur.SIG, figur.PAPIER
f = figur.f
KANTE = 3            # Kanten aller Dinge, wie die Bühne
FEIN = 2             # Linien auf Flächen (Teilungen, Schrift, Fugen)
DUNKEL_BIS = 12      # bis zu dieser Höhe ist die linke Seitenfläche Tinte
RASTER = 6           # Abstand der Punkte im Raster, Radius 1,3 wie die Bodenpunkte
PUNKT_R = 1.3
MASS = 0.72          # Szenenmaß: Dinge stehen neben der Figur 0,72
SK = 1.0             # Vergrößerung der Geometrie (im_mass); Striche und Raster bleiben
SK_FUELLUNG = None   # Maß, nach dem links_fuellung entscheidet; None: SK (die Kamera
                     # setzt in Fahrten das Maß der weiteren Einstellung, build-kamera.py)

DEFS = (f'<defs><pattern id="nz-raster" width="{RASTER}" height="{RASTER}" patternUnits="userSpaceOnUse">'
        f'<rect width="{RASTER}" height="{RASTER}" fill="{FL}"/>'
        f'<circle cx="{RASTER / 2}" cy="{RASTER / 2}" r="{PUNKT_R}" fill="{INK}"/></pattern></defs>')


def ip(r, l, z=0.0):
    """Isometrie 2 : 1, eine Einheit r = (24, 12), l = (−24, 12), z nach oben."""
    return (SK * 24 * (r - l), SK * (12 * (r + l) - z))


def P(ps):
    return " ".join(f"{f(x)},{f(y)}" for x, y in ps)


def links_fuellung(h, regel=True):
    """Die linke Seitenfläche: niedrig Tinte, hoch Punktraster."""
    if not regel:
        return INK
    m = SK if SK_FUELLUNG is None else SK_FUELLUNG
    return INK if h * m <= DUNKEL_BIS else "url(#nz-raster)"


def quader(r, l, z, a, b, h, oben=FL, rechts=FL, links=None, regel=True, kante=KANTE):
    """Ein Quader mit der hinteren unteren Ecke bei (r, l, z), a entlang r,
    b entlang l, h hoch. Flächen ohne Kontur, danach Umriss und Y-Kanten."""
    if links is None:
        links = links_fuellung(h, regel)
    A = lambda dr, dl, dz: ip(r + dr, l + dl, z + dz)
    lf = [A(0, b, h), A(a, b, h), A(a, b, 0), A(0, b, 0)]
    rf = [A(a, 0, h), A(a, b, h), A(a, b, 0), A(a, 0, 0)]
    of = [A(0, 0, h), A(a, 0, h), A(a, b, h), A(0, b, h)]
    um = [A(0, 0, h), A(a, 0, h), A(a, 0, 0), A(a, b, 0), A(0, b, 0), A(0, b, h)]
    v = A(a, b, h)
    y = f"M{P([A(0, b, h)])} L{P([v])} L{P([A(a, 0, h)])} M{P([v])} L{P([A(a, b, 0)])}"
    return (f'<polygon points="{P(lf)}" fill="{links}"/>'
            f'<polygon points="{P(rf)}" fill="{rechts}"/>'
            f'<polygon points="{P(of)}" fill="{oben}"/>'
            f'<polygon points="{P(um)}" fill="none" stroke="{INK}" stroke-width="{f(kante)}" stroke-linejoin="miter"/>'
            f'<path d="{y}" fill="none" stroke="{INK}" stroke-width="{f(kante)}"/>')


def stab(p0, p1, w=KANTE):
    """Was schmaler als 9 Bildpunkte ist, wird eine Linie: Beine, Stangen, Kabel."""
    (x0, y0), (x1, y1) = ip(*p0), ip(*p1)
    return f'<path d="M{f(x0)},{f(y0)} L{f(x1)},{f(y1)}" stroke="{INK}" stroke-width="{f(w)}" stroke-linecap="square"/>'


def strecke(pts, w=FEIN, dash=None):
    d = "M" + " L".join(P([ip(*p)]) for p in pts)
    da = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{f(w)}"{da}/>'


def flaeche_l(r, l, z, a, h, fill=FL, w=FEIN):
    """Ein Rechteck auf einer Fläche, die zur rechten Seite zeigt (Ebene l = konst.)."""
    pts = [ip(r, l, z), ip(r + a, l, z), ip(r + a, l, z + h), ip(r, l, z + h)]
    return f'<polygon points="{P(pts)}" fill="{fill}" stroke="{INK}" stroke-width="{f(w)}" stroke-linejoin="miter"/>'


def flaeche_r(r, l, z, b, h, fill=FL, w=FEIN):
    """Ein Rechteck auf einer Fläche, die zur linken Seite zeigt (Ebene r = konst.)."""
    pts = [ip(r, l, z), ip(r, l + b, z), ip(r, l + b, z + h), ip(r, l, z + h)]
    return f'<polygon points="{P(pts)}" fill="{fill}" stroke="{INK}" stroke-width="{f(w)}" stroke-linejoin="miter"/>'


def oben(r, l, z, a, b, fill=FL, w=FEIN):
    pts = [ip(r, l, z), ip(r + a, l, z), ip(r + a, l + b, z), ip(r, l + b, z)]
    return f'<polygon points="{P(pts)}" fill="{fill}" stroke="{INK}" stroke-width="{f(w)}" stroke-linejoin="miter"/>'


def rund(cx, cy, rx, ry, fill=FL):
    """Rund ist nur, was lebt: die Krone eines Baums, die Blätter einer Pflanze."""
    return (f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" fill="{fill}" '
            f'stroke="{INK}" stroke-width="2.5"/>')


def anteil(wert, i):
    """Wie viel vom i-ten Teil (0, 1, 2 …) bei einem Wert wie 2,4 zu sehen ist."""
    return max(0.0, min(1.0, wert - i))


def zeilen_r(r, l0, zeilen, wert, w=2):
    """Zeilen auf einer Fläche r = konst., jede wächst von links nach rechts."""
    s = ""
    for i, (z, b) in enumerate(zeilen):
        a = anteil(wert, i)
        if a > 0.005:
            s += strecke([(r, l0, z), (r, l0 + b * a, z)], w)
    return s


# ── Die Dinge. Ursprung (0, 0, 0) ist die hintere untere Ecke der Grundfläche.
#    Rückgabe: SVG, Grundfläche in Einheiten (a, b) und Höhe in Bildpunkten.

def tisch(regel=True):
    s = ""
    for r, l in ((0.1, 1.0), (0.1, 0.1), (1.9, 0.1)):
        s += stab((r, l, 0), (r, l, 20))
    s += quader(0, 0, 20, 2, 1.1, 4, regel=regel)
    s += stab((1.9, 1.0, 0), (1.9, 1.0, 20))
    return s, (2, 1.1), 24


def stuhl(regel=True):
    s = stab((0.08, 0.08, 0), (0.08, 0.08, 12)) + stab((0.08, 0.72, 0), (0.08, 0.72, 12))
    s += stab((0.72, 0.08, 0), (0.72, 0.08, 12))
    s += quader(0, 0, 12, 0.12, 0.8, 26, regel=regel, links=FL)
    s += quader(0, 0, 12, 0.8, 0.8, 3, regel=regel)
    s += stab((0.72, 0.72, 0), (0.72, 0.72, 12))
    return s, (0.8, 0.8), 38


def stuhl_hinten(regel=True):
    """Stuhl von hinten: die Lehne steht vorn (+r), wer sitzt, blickt nach links hinten (−r),
    etwa zur Tafel an der linken Wand oder über den Tisch zu einem Gegenüber."""
    s = stab((0.08, 0.08, 0), (0.08, 0.08, 12)) + stab((0.08, 0.72, 0), (0.08, 0.72, 12))
    s += stab((0.72, 0.08, 0), (0.72, 0.08, 12))
    s += quader(0, 0, 12, 0.8, 0.8, 3, regel=regel)
    s += stab((0.72, 0.72, 0), (0.72, 0.72, 12))
    s += quader(0.68, 0, 12, 0.12, 0.8, 26, regel=regel, links=FL)
    s += strecke([(0.8, 0.14, 30), (0.8, 0.66, 30)], FEIN)
    return s, (0.8, 0.8), 38


def laptop(regel=True):
    """Der Bildschirm zeigt nach rechts vorn, zur hellen Seite."""
    s = quader(0, 0, 0, 0.65, 0.9, 2, regel=regel)
    deckel = [ip(0, 0, 2), ip(0, 0.9, 2), ip(-0.12, 0.9, 17), ip(-0.12, 0, 17)]
    s += f'<polygon points="{P(deckel)}" fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    inn = [ip(-0.02, 0.12, 4.5), ip(-0.02, 0.78, 4.5), ip(-0.105, 0.78, 15), ip(-0.105, 0.12, 15)]
    s += f'<polygon points="{P(inn)}" fill="{FL}" stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>'
    s += oben(0.12, 0.12, 2, 0.3, 0.66, w=1.5)
    return s, (0.65, 0.9), 18


def bildschirm(regel=True, zeilen=3.0, haken=0.0, gruen=False):
    """zeilen: 0 (aus) bis 3; haken: 0 bis 1, ein Feld schiebt sich von links
    über die Zeilen, das Häkchen erscheint am Ende (wie ein Zeichen der Figur).
    Das Feld ist grün, wenn das Ding das Grün tragen darf, sonst weiß."""
    s = quader(0.2, 0.25, 0, 0.3, 0.5, 2, regel=regel)
    s += stab((0.35, 0.5, 2), (0.35, 0.5, 10))
    s += quader(0.25, 0, 10, 0.1, 1.0, 22, regel=regel)
    s += flaeche_r(0.35, 0.1, 13, 0.8, 16, w=FEIN)
    s += zeilen_r(0.35, 0.2, ((24, 0.4), (20, 0.55), (16, 0.3)), zeilen)
    if haken > 0.005:
        b = 0.46 * haken
        s += flaeche_r(0.35, 0.73 - b, 15, b, 12, fill=SIG if gruen else FL, w=FEIN)
        if haken >= 0.85:
            s += strecke([(0.35, 0.62, 21.5), (0.35, 0.52, 18), (0.35, 0.36, 25)], KANTE)
    return s, (0.6, 1.0), 32


def akten(regel=True, lagen=3.0):
    """Ein Stapel ist ein Körper. Die Lagen sind feine Linien auf den hellen
    Flächen, höchstens drei; Papier wird nie als Bündel dicker Kanten gezeichnet.
    lagen: 1 bis 3, eine Lage ist 5 hoch; dazwischen wächst die oberste."""
    h = 5 * lagen
    s = quader(0, 0, 0, 0.75, 0.55, h, regel=regel, links=FL)
    for z in (5, 10):
        if z < h - 0.5:
            s += strecke([(0, 0.55, z), (0.75, 0.55, z), (0.75, 0, z)], 1.5)
    s += oben(0.15, 0.12, h, 0.45, 0.3, w=1.5)
    return s, (0.75, 0.55), h


def regal(regel=True):
    """Ein Regal mit drei Böden, offen zur hellen rechten Seite. Die Ordner
    zeigen ihre Rücken mit je einem Schild; die Rückwand bleibt hell."""
    s = quader(0, 0, 0, 0.1, 2.0, 54, regel=regel, links=FL)
    for z in (0, 18, 36):
        s += quader(0.1, 0, z, 0.5, 2.0, 2, regel=regel)
        # Drei Ordner je Boden mit Luft dazwischen; Teile in einem Ding
        # zeichnen mit 2 statt 3, sonst laufen die Kanten zu Schwarz zusammen.
        for i, l in enumerate((0.2, 0.8, 1.4)):
            if regel:
                s += quader(0.12, l, z + 2, 0.4, 0.42, 13, regel=regel, links=FL, kante=FEIN)
                s += flaeche_r(0.52, l + 0.12, z + 5, 0.18, 5, w=1.5)
            else:
                for j in range(3):
                    s += quader(0.12, l + j * 0.16, z + 2, 0.4, 0.14, 13, regel=regel)
    s += quader(0.1, 0, 52, 0.5, 2.0, 2, regel=regel)
    s += quader(0.1, 2.0, 0, 0.5, 0.06, 54, regel=regel)
    return s, (0.6, 2.06), 54


def schrank(regel=True):
    s = quader(0, 0, 0, 0.7, 1.2, 50, regel=regel)
    s += strecke([(0.7, 0.6, 4), (0.7, 0.6, 46)], FEIN)
    s += strecke([(0.7, 0.5, 24), (0.7, 0.5, 30)], KANTE)
    s += strecke([(0.7, 0.7, 24), (0.7, 0.7, 30)], KANTE)
    return s, (0.7, 1.2), 50


def server(regel=True):
    s = quader(0, 0, 0, 0.8, 0.8, 48, regel=regel)
    for z in (8, 18, 28, 38):
        s += flaeche_r(0.8, 0.08, z, 0.64, 7, w=FEIN)
        s += strecke([(0.8, 0.5, z + 3.5), (0.8, 0.62, z + 3.5)], 2)
    return s, (0.8, 0.8), 48


def haus(regel=True):
    """Satteldach mit First entlang l. Fenster und Tür auf den hellen Flächen,
    nie auf dem Raster."""
    s = quader(0, 0, 0, 1.6, 2.0, 36, regel=regel)
    A = ip
    dach_l = [A(0, 0, 36), A(0.8, 0, 58), A(0.8, 2.0, 58), A(0, 2.0, 36)]
    dach_r = [A(0.8, 0, 58), A(1.6, 0, 36), A(1.6, 2.0, 36), A(0.8, 2.0, 58)]
    giebel = [A(0, 2.0, 36), A(0.8, 2.0, 58), A(1.6, 2.0, 36)]
    for pts, fill in ((dach_l, FL), (giebel, "url(#nz-raster)"), (dach_r, FL)):
        s += f'<polygon points="{P(pts)}" fill="{fill}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    s += flaeche_r(1.6, 0.8, 0, 0.4, 22, w=FEIN)
    s += flaeche_r(1.6, 0.2, 14, 0.4, 12, w=FEIN)
    s += flaeche_r(1.6, 1.4, 14, 0.4, 12, w=FEIN)
    return s, (1.6, 2.0), 58


def baum(regel=True):
    """Stamm als schmaler Körper (eckig), Krone rund, weil sie lebt."""
    s = quader(0.4, 0.4, 0, 0.2, 0.2, 30, regel=regel)
    x, y = ip(0.5, 0.5, 40)
    s += rund(x, y, 22 * SK, 20 * SK)
    s += (f'<path d="M{f(x - 10 * SK)},{f(y + 6 * SK)} Q{f(x - 4 * SK)},{f(y - 6 * SK)} {f(x + 8 * SK)},{f(y - 10 * SK)}" '
          f'fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round"/>')
    return s, (1.0, 1.0), 62


def pflanze(regel=True):
    s = ""
    x, y = ip(0.3, 0.3, 22)
    for dx, dy, rx, ry in ((-7, -2, 6, 9), (7, -3, 6, 9), (0, -9, 6, 10)):
        dx, dy, rx, ry = dx * SK, dy * SK, rx * SK, ry * SK
        s += rund(x + dx, y + dy, rx, ry)
        s += (f'<path d="M{f(x + dx)},{f(y + dy + ry - 2 * SK)} L{f(x + dx)},{f(y + dy - ry + 3 * SK)}" '
              f'stroke="{INK}" stroke-width="1.5" stroke-linecap="round"/>')
    s += quader(0, 0, 0, 0.6, 0.6, 14, regel=regel)
    return s, (0.6, 0.6), 36


def tafel(regel=True, zeilen=3.0, marker=0.0, gruen=False):
    """zeilen: 0 bis 3 geschriebene Zeilen; marker: 0 bis 1, wie weit die
    mittlere Zeile markiert ist, grün hinter der Zeile oder als Rahmen in Tinte."""
    s = stab((0.2, 0.1, 0), (0.2, 0.1, 14)) + stab((0.2, 1.7, 0), (0.2, 1.7, 14))
    s += quader(0.1, 0, 14, 0.1, 1.8, 34, regel=regel)
    s += flaeche_r(0.2, 0.12, 17, 1.56, 28, w=FEIN)
    if marker > 0.005 and gruen:
        b = 1.08 * marker
        pts = [ip(0.2, 0.26, 28.5), ip(0.2, 0.26 + b, 28.5), ip(0.2, 0.26 + b, 35.5), ip(0.2, 0.26, 35.5)]
        s += f'<polygon points="{P(pts)}" fill="{SIG}"/>'
    s += zeilen_r(0.2, 0.3, ((38, 0.8), (32, 1.0), (26, 0.6)), zeilen)
    if marker > 0.005 and not gruen:
        s += flaeche_r(0.2, 0.24, 28.5, 1.12 * marker, 7, fill="none", w=FEIN)
    return s, (0.3, 1.8), 48


# ── Dinge für Figuren der Erklärvideos (Dezember 2026). Jedes kann als
#    Erkennungsding neben einer benannten Figur stehen; die Figur hält es nie.

def mappe(regel=True):
    """Berichtsmappe, aufrecht auf der Kante. Rücken zur hellen rechten Seite,
    darauf ein Titelfeld und das Gummiband als zwei Linien."""
    s = quader(0, 0, 0, 0.14, 0.85, 26, regel=regel, links=FL)
    s += flaeche_r(0.14, 0.2, 13, 0.45, 8, w=FEIN)
    s += strecke([(0.14, 0.3, 17), (0.14, 0.55, 17)], 1.5)
    for l in (0.08, 0.77):
        s += strecke([(0.14, l, 1), (0.14, l, 25)], 1.5)
    return s, (0.14, 0.85), 26


def klemmbrett(regel=True):
    """Klemmbrett mit Messbogen, aufrecht. Die Klemme sitzt oben und steht
    etwas vor; der Bogen zeigt einen Kopf und drei Zeilen."""
    s = quader(0, 0, 0, 0.08, 0.75, 30, regel=regel, links=FL)
    s += flaeche_r(0.08, 0.08, 2, 0.59, 23, w=FEIN)
    s += strecke([(0.08, 0.16, 20), (0.08, 0.42, 20)], FEIN)
    for z, b in ((14, 0.48), (10, 0.36), (6, 0.44)):
        s += strecke([(0.08, 0.16, z), (0.08, 0.16 + b, z)], 1.5)
    s += quader(0.0, 0.25, 26, 0.14, 0.25, 6, regel=regel, links=FL, kante=FEIN)
    return s, (0.14, 0.75), 32


def koffer(regel=True):
    """Messkoffer: flacher Kasten mit Griff oben, Deckelfuge, zwei
    Verschlüssen und einem Schild auf der langen hellen Seite."""
    s = quader(0, 0, 0, 0.45, 1.0, 20, regel=regel)
    s += strecke([(0.45, 0, 13), (0.45, 1.0, 13)], FEIN)
    for l in (0.15, 0.79):
        s += flaeche_r(0.45, l, 10, 0.06, 6, w=1.5)
    s += flaeche_r(0.45, 0.36, 3, 0.28, 6, w=1.5)
    s += stab((0.22, 0.35, 20), (0.22, 0.35, 26), 2) + stab((0.22, 0.65, 20), (0.22, 0.65, 26), 2)
    s += stab((0.22, 0.35, 26), (0.22, 0.65, 26), 2)
    return s, (0.45, 1.0), 26


def pinnwand(regel=True):
    """Pinnwand auf zwei Beinen. Die Zettel liegen mit Luft nebeneinander,
    jeder mit einer Zeile; einer steht auf dem Kopf zur Seite versetzt."""
    s = stab((0.2, 0.1, 0), (0.2, 0.1, 14)) + stab((0.2, 1.7, 0), (0.2, 1.7, 14))
    s += quader(0.1, 0, 14, 0.1, 1.8, 36, regel=regel)
    for l, z, b, h in ((0.15, 34, 0.45, 12), (0.7, 36, 0.4, 10), (1.2, 32, 0.45, 14),
                       (0.25, 19, 0.5, 11), (0.9, 18, 0.55, 12)):
        s += flaeche_r(0.2, l, z, b, h, w=1.5)
        s += strecke([(0.2, l + 0.08, z + h - 4), (0.2, l + b - 0.1, z + h - 4)], 1.5)
    return s, (0.3, 1.8), 50


def kuehlschrank(regel=True):
    """Kühlschrank mit Gefrierfach, Griffen und einem Zettel an der Tür
    (gestrichelt wie in der Küche des Jugendtreffs)."""
    s = quader(0, 0, 0, 0.8, 0.85, 64, regel=regel)
    s += strecke([(0.8, 0, 46), (0.8, 0.85, 46)], FEIN)
    s += strecke([(0.8, 0.12, 49), (0.8, 0.12, 60)], KANTE)
    s += strecke([(0.8, 0.12, 28), (0.8, 0.12, 42)], KANTE)
    s += flaeche_r(0.8, 0.32, 24, 0.38, 14, w=1.5)
    s += strecke([(0.8, 0.38, 33), (0.8, 0.62, 33)], 1.5)
    s += strecke([(0.8, 0.38, 29), (0.8, 0.55, 29)], 1.5)
    s += flaeche_r(0.8, 0.47, 37, 0.08, 3, fill=INK, w=1)
    return s, (0.8, 0.85), 64


def theke(regel=True):
    """Küchenzeile an der linken Wand: Unterschränke mit Arbeitsplatte, Spüle und Kocher;
    die Fronten zeigen nach rechts vorn."""
    a, b, h = 0.7, 2.4, 30
    s = quader(0, 0, 0, a, b, h - 3, regel=regel)
    s += quader(0, 0, h - 3, a + 0.06, b, 3, regel=regel, links=INK)
    for k in (0.8, 1.6):
        s += strecke([(a, k, 3), (a, k, h - 7)], FEIN)
    for l0 in (0.12, 0.92, 1.72):
        s += strecke([(a, l0 + 0.1, h - 11), (a, l0 + 0.42, h - 11)], KANTE)
    s += oben(0.12, 0.25, h, 0.44, 0.55, w=FEIN)
    s += strecke([(0.08, 0.52, h), (0.08, 0.52, h + 10), (0.3, 0.52, h + 10)], FEIN)
    s += quader(0.16, 1.75, h, 0.3, 0.3, 14, regel=regel)
    s += strecke([(0.46, 1.9, h + 10), (0.56, 1.9, h + 6)], FEIN)
    return s, (a, b), h + 14


def laterne(regel=True):
    """Straßenlaterne: Mast als schmaler Körper, Leuchte als flacher Kasten mit Glas."""
    s = quader(0.44, 0.44, 0, 0.12, 0.12, 92, regel=regel)
    s += quader(0.25, 0.25, 92, 0.5, 0.5, 4, regel=regel, links=INK)
    s += quader(0.3, 0.3, 82, 0.4, 0.4, 10, regel=regel)
    s += strecke([(0.7, 0.36, 85), (0.7, 0.64, 85)], FEIN)
    return s, (1.0, 1.0), 96


def bank(regel=True):
    """Parkbank entlang l: Sitz und Lehne als Bretter mit Fugen, Lehne hinten (−r); wer
    sitzt, blickt nach rechts vorn."""
    s = ""
    for l in (0.15, 1.65):
        s += stab((0.55, l, 0), (0.55, l, 14)) + stab((0.08, l, 0), (0.08, l, 34))
    s += quader(0, 0, 14, 0.66, 1.9, 3, regel=regel)
    for r in (0.22, 0.44):
        s += strecke([(r, 0.02, 17), (r, 1.88, 17)], 1.5)
    s += quader(0.02, 0, 22, 0.08, 1.9, 13, regel=regel, links=FL)
    s += strecke([(0.1, 0.02, 28.5), (0.1, 1.88, 28.5)], 1.5)
    return s, (0.7, 1.9), 35


# ── Dinge aus dem Gesamtinventar der Serien (21. 12. 2026): was in mehreren Serien
#    vorkommt und noch fehlte. Allgemeine Vorlagen, keiner Serie zugeordnet.

def _zeiger(r, l, z, laenge, phi, w):
    """Ein Zeiger auf einer Fläche r = konst. vom Punkt (l, z), Winkel phi im
    Uhrzeigersinn von oben; die rechte Seite des Zifferblatts liegt bei kleinerem l."""
    ul = laenge / math.hypot(24, 12)
    return strecke([(r, l, z), (r, l - ul * math.sin(phi), z + laenge * math.cos(phi))], w)


def uhr(regel=True, zeit=10.0):
    """Wanduhr, eckig: flacher Kasten mit Zifferblatt nach rechts vorn, vier Striche
    für 12, 3, 6, 9 und zwei Zeiger. Hängt an der linken Wand eines Raums (z um 60).
    zeit: 0 bis 12 Stunden; im Wechsel läuft der große Zeiger einmal je Stunde herum."""
    a, b, h = 0.1, 0.8, 22
    s = quader(0, 0, 0, a, b, h, regel=regel, links=FL)
    s += flaeche_r(a, 0.07, 2.5, 0.66, 17, w=FEIN)
    lc, zc = 0.4, 11
    for k in range(4):
        phi = k * math.pi / 2
        u = 1 / math.hypot(24, 12)
        s += strecke([(a, lc - 6 * u * math.sin(phi), zc + 6 * math.cos(phi)),
                      (a, lc - 8 * u * math.sin(phi), zc + 8 * math.cos(phi))], 1.5)
    s += _zeiger(a, lc, zc, 4.5, zeit / 12 * 2 * math.pi, KANTE)
    s += _zeiger(a, lc, zc, 7, (zeit % 1) * 2 * math.pi, FEIN)
    return s, (a, b), h


def drucker(regel=True, blatt=0.0, gruen=False):
    """Drucker: Kasten mit Papierfach vorn und Bedienfeld, oben der Schlitz. blatt: 0 bis 1,
    ein Blatt steigt aus dem Schlitz (wie der Brief im Postfach); grün als Motiv."""
    a, b, h = 0.8, 1.0, 18
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += flaeche_r(a, 0.15, 3, 0.7, 6, w=FEIN)
    s += strecke([(a, 0.4, 6), (a, 0.6, 6)], KANTE)
    s += flaeche_r(a, 0.12, 11.5, 0.24, 4, w=1.5)
    s += strecke([(0.45, 0.25, h), (0.45, 0.75, h)], FEIN)
    if blatt > 0.005:
        hb = 14 * blatt
        pts = [ip(0.45, 0.3, h), ip(0.45, 0.7, h), ip(0.45, 0.7, h + hb), ip(0.45, 0.3, h + hb)]
        s += (f'<polygon points="{P(pts)}" fill="{SIG if gruen else FL}" stroke="{INK}" '
              f'stroke-width="{f(FEIN)}" stroke-linejoin="miter"/>')
        if hb > 8:
            s += strecke([(0.45, 0.62, h + hb - 4), (0.45, 0.4, h + hb - 4)], 1.5)
    return s, (a, b), h + 14 * blatt


def projektor(regel=True):
    """Beamer von hinten auf dem Tisch (z = 24): das Objektiv zeigt nach −r, zur Leinwand
    an der linken Wand, und ragt hinten heraus; die helle Seite zeigt Lüftung und Buchsen."""
    s = quader(0, 0.45, 2, 0.24, 0.25, 6, regel=regel, kante=FEIN)
    s += quader(0.2, 0, 0, 0.6, 0.8, 9, regel=regel)
    for l in (0.12, 0.2, 0.28):
        s += strecke([(0.8, l, 2), (0.8, l, 7)], 1.5)
    s += flaeche_r(0.8, 0.5, 3, 0.1, 3, w=1.5) + flaeche_r(0.8, 0.64, 3, 0.1, 3, w=1.5)
    s += oben(0.3, 0.5, 9, 0.14, 0.2, w=1.5)
    return s, (0.8, 0.8), 9


def leinwand(regel=True, zeilen=3.0):
    """Leinwand auf dem Dreibein, die Fläche zeigt nach rechts vorn; oben der Kasten,
    in den sie sich rollt. zeilen: 0 bis 3, das Bild des Beamers wie auf der Tafel."""
    s = ""
    for p in ((0.0, 0.6), (0.02, 1.3), (0.4, 0.95)):
        s += stab((0.16, 0.95, 14), (p[0], p[1], 0), FEIN)
    s += stab((0.16, 0.95, 14), (0.16, 0.95, 24))
    pts = [ip(0.16, 0.06, 24), ip(0.16, 1.84, 24), ip(0.16, 1.84, 62), ip(0.16, 0.06, 62)]
    s += f'<polygon points="{P(pts)}" fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    s += zeilen_r(0.16, 0.3, ((53, 0.9), (46, 1.1), (39, 0.7)), zeilen)
    s += quader(0.08, 0, 62, 0.14, 1.9, 5, regel=regel)
    return s, (0.4, 1.9), 67


def messgeraet(regel=True):
    """Messgerät: kleiner aufrechter Kasten mit Anzeige und zwei Tasten, ohne Linse
    und ohne Mikrofonöffnung. Steht auf dem Tisch (z = 24) oder in der Hand eines Bilds."""
    a, b, h = 0.25, 0.45, 22
    s = quader(0, 0, 0, a, b, h, regel=regel, links=FL)
    s += flaeche_r(a, 0.06, 12, 0.33, 7, w=FEIN)
    s += strecke([(a, 0.12, 15.5), (a, 0.3, 15.5)], KANTE)
    s += flaeche_r(a, 0.08, 4, 0.1, 4, w=1.5) + flaeche_r(a, 0.26, 4, 0.1, 4, w=1.5)
    return s, (a, b), h


def papierkorb(regel=True):
    """Papierkorb, offen: oben die Öffnung mit Rand, ein Blatt ragt heraus."""
    a, b, h = 0.5, 0.5, 16
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += oben(0.06, 0.06, h, 0.38, 0.38, w=FEIN)
    pts = [ip(0.22, 0.14, h), ip(0.22, 0.34, h), ip(0.16, 0.38, h + 9), ip(0.16, 0.18, h + 9)]
    s += f'<polygon points="{P(pts)}" fill="{FL}" stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>'
    return s, (a, b), h + 9


def tasse(regel=True):
    """Kaffeetasse, eckig wie das Zeichen, der Henkel steht nach links hinaus. Steht auf dem
    Tisch (z = 24)."""
    s = quader(0, 0, 0, 0.36, 0.36, 11, regel=regel, links=FL)
    s += oben(0.06, 0.06, 11, 0.24, 0.24, w=1.5)
    s += strecke([(0.1, 0.36, 9.5), (0.1, 0.62, 9.5), (0.1, 0.62, 2.5), (0.1, 0.36, 2.5)], FEIN)
    return s, (0.36, 0.62), 11


def glas(regel=True, etikett=1.0, gruen=False):
    """Einmachglas mit Deckel. etikett: 0 bis 1, das Etikett wächst von links über die
    helle Seite, die Zeilen stehen, wenn es klebt; grün als Motiv. Ein Glas ohne
    Etikett steht für Daten ohne Beschreibung."""
    a, b, h = 0.4, 0.4, 18
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += quader(0.03, 0.03, h, 0.34, 0.34, 4, regel=regel, links=FL, kante=FEIN)
    if etikett > 0.005:
        w = 0.26 * etikett
        s += flaeche_r(a, 0.33 - w, 5, w, 8, fill=SIG if gruen else FL, w=FEIN)
        if etikett >= 0.85:
            s += strecke([(a, 0.28, 10), (a, 0.12, 10)], 1.5)
    return s, (a, b), h + 4


def namensschild(regel=True):
    """Namensschild auf dem Tisch (z = 24): ein gefalteter Aufsteller, die Seite mit
    der Zeile zeigt nach rechts vorn."""
    hinten = [ip(0.1, 0, 9), ip(0.1, 0.6, 9), ip(0, 0.6, 0), ip(0, 0, 0)]
    vorn = [ip(0.1, 0, 9), ip(0.1, 0.6, 9), ip(0.2, 0.6, 0), ip(0.2, 0, 0)]
    seite = [ip(0, 0.6, 0), ip(0.2, 0.6, 0), ip(0.1, 0.6, 9)]
    s = ""
    for pts, fill in ((hinten, FL), (seite, INK), (vorn, FL)):
        s += f'<polygon points="{P(pts)}" fill="{fill}" stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>'
    s += strecke([(0.15, 0.45, 4.5), (0.15, 0.15, 4.5)], 1.5)
    return s, (0.2, 0.6), 9


def mikrofon(regel=True):
    """Mikrofon am Ständer neben der Figur (sie hält nichts): Dreibein, Stange, kurzer
    Galgen nach rechts vorn, der Kopf eckig."""
    s = ""
    for p in ((0.0, 0.3), (0.45, 0.05), (0.45, 0.55)):
        s += stab((0.3, 0.3, 8), (p[0], p[1], 0), FEIN)
    s += stab((0.3, 0.3, 0), (0.3, 0.3, 50))
    s += stab((0.3, 0.3, 50), (0.5, 0.3, 54), FEIN)
    s += quader(0.46, 0.2, 50, 0.22, 0.2, 11, regel=regel, links=FL, kante=FEIN)
    s += strecke([(0.68, 0.24, 57), (0.68, 0.36, 57)], 1.5) + strecke([(0.68, 0.24, 54), (0.68, 0.36, 54)], 1.5)
    return s, (0.68, 0.6), 61


def buch(regel=True):
    """Buch, geschlossen und liegend: die Seiten zeigen nach rechts vorn zwischen
    den Deckeln, oben das Titelfeld, das Lesezeichen hängt heraus."""
    a, b, h = 0.75, 0.55, 7
    s = quader(0, 0, 0, a, b, h, regel=regel)
    for z in (1.5, 5.5):
        s += strecke([(a, 0.04, z), (a, b - 0.02, z)], 1.5)
    s += oben(0.2, 0.12, h, 0.3, 0.3, w=1.5)
    s += strecke([(a, 0.12, 5.5), (a, 0.12, -1)], FEIN)
    return s, (a, b), h


def werkbank(regel=True):
    """Werkbank: starke Platte auf vier Beinen, Ablage darunter, Schraubstock vorn
    rechts und eine Werkzeugwand hinten mit Hammer und Schraubendreher."""
    wand = [ip(0.06, 0, 22), ip(0.06, 2.0, 22), ip(0.06, 2.0, 52), ip(0.06, 0, 52)]
    s = f'<polygon points="{P(wand)}" fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    s += strecke([(0.06, 1.55, 30), (0.06, 1.55, 46)], FEIN)
    s += flaeche_r(0.06, 1.42, 44, 0.26, 5, w=1.5)
    s += strecke([(0.06, 0.9, 30), (0.06, 0.9, 46)], FEIN)
    s += flaeche_r(0.06, 0.86, 46, 0.08, 4, w=1.5)
    s += stab((0.06, 0.4, 32), (0.06, 0.4, 47), FEIN)
    for r, l in ((0.12, 1.9), (0.12, 0.1)):
        s += stab((r, l, 0), (r, l, 22))
    s += quader(0.12, 0.1, 6, 0.66, 1.8, 2, regel=regel)
    s += stab((0.78, 1.9, 0), (0.78, 1.9, 22))
    s += quader(0.06, 0, 22, 0.84, 2.0, 5, regel=regel)
    s += stab((0.78, 0.1, 0), (0.78, 0.1, 22))
    s += quader(0.62, 0.18, 27, 0.26, 0.3, 6, regel=regel, kante=FEIN)
    s += stab((0.88, 0.33, 29), (0.95, 0.33, 29), FEIN) + strecke([(0.95, 0.24, 29), (0.95, 0.42, 29)], FEIN)
    return s, (0.95, 2.0), 52


def fahrrad(regel=True):
    """Fahrrad entlang l (Lenker vorn links unten), Räder achteckig wie beim Traktor,
    der Rahmen als Linien auf der Fläche r = 0,15."""
    r, k = 0.15, 1.3
    L = lambda l: 0.05 + k * (l - 0.04)
    hv, hh = L(0.45), L(1.55)
    s = _vieleck_r(r, hv, 11 * k, 0.41 * k, 11 * k) + _vieleck_r(r, hh, 11 * k, 0.41 * k, 11 * k)
    for lw in (hv, hh):
        s += _vieleck_r(r, lw, 11 * k, 0.07 * k, 2 * k, w=1.5)
    S, H = (1.22, 29), (0.62, 31)
    for p0, p1 in (((1.55, 11), (1.05, 11)), ((1.05, 11), S), (S, (1.55, 11)),
                   ((1.2, 25), (0.6, 26)), ((1.05, 11), (0.6, 24)), ((0.6, 24), (0.45, 11)), ((0.6, 24), H)):
        s += stab((r, L(p0[0]), p0[1] * k), (r, L(p1[0]), p1[1] * k), FEIN)
    s += quader(0.04, L(1.12), S[1] * k, 0.22, 0.3, 4, regel=regel, kante=1.5)
    s += stab((0.0, L(H[0]), H[1] * k), (0.3, L(H[0]), H[1] * k), FEIN)
    return s, (0.3, L(1.96) + 0.05), 34 * k + 4


def bus(regel=True):
    """Kleinbus der Ferienfahrt, ohne Herstellermerkmal: lang entlang l, die Fahrt geht
    nach links unten (+l). Fenster und Tür auf der hellen Seite, die Scheibe schräg,
    Räder achteckig. Höher als die Figur, damit sie einsteigen kann."""
    a, z0, oben_z = 1.1, 10, 66
    s = quader(0.05, 0.05, z0, a - 0.05, 2.75, oben_z - z0, regel=regel)
    s += quader(0.05, 2.8, z0, a - 0.05, 0.5, 22, regel=regel)
    scheibe = [ip(0.05, 2.8, oben_z), ip(a, 2.8, oben_z), ip(a, 3.15, z0 + 22), ip(0.05, 3.15, z0 + 22)]
    seite = [ip(a, 2.8, oben_z), ip(a, 3.15, z0 + 22), ip(a, 2.8, z0 + 22)]
    for pts in (scheibe, seite):
        s += f'<polygon points="{P(pts)}" fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    for l in (0.2, 0.75, 1.3):
        s += flaeche_r(a, l, 40, 0.43, 18, w=FEIN)
    s += flaeche_r(a, 1.95, 14, 0.5, 46, w=FEIN)
    s += flaeche_r(a, 2.03, 40, 0.34, 15, w=1.5)
    s += strecke([(a, 2.03, 30), (a, 2.15, 30)], KANTE)
    s += strecke([(a, 0.05, 22), (a, 1.95, 22)], 1.5) + strecke([(a, 2.45, 22), (a, 3.3, 22)], 1.5)
    for lw in (0.55, 2.75):
        s += _vieleck_r(a, lw, 10, 0.37, 10)
        s += _vieleck_r(a, lw, 10, 0.12, 3.5, w=FEIN)
    return s, (a, 3.3), oben_z


def karton(regel=True):
    """Umzugskarton, zugeklebt: Klebeband über die Deckelfuge und die helle
    Seite herab, dazu das Griffloch."""
    s = quader(0, 0, 0, 0.9, 0.7, 26, regel=regel)
    s += strecke([(0, 0.35, 26), (0.9, 0.35, 26), (0.9, 0.35, 17)], FEIN)
    s += flaeche_r(0.9, 0.22, 7, 0.26, 4, w=FEIN)
    return s, (0.9, 0.7), 26


def ordner(regel=True):
    """Ein Ordner, aufrecht, Rücken zur hellen Seite: Rückenschild und
    Griffloch (eckig, Dinge sind eckig)."""
    s = quader(0, 0, 0, 0.6, 0.24, 32, regel=regel, links=FL)
    s += flaeche_r(0.6, 0.05, 15, 0.14, 13, w=1.5)
    s += strecke([(0.6, 0.08, 23), (0.6, 0.16, 23)], 1.5)
    s += flaeche_r(0.6, 0.08, 5, 0.08, 6, w=1.5)
    return s, (0.6, 0.24), 32


def tasche(regel=True):
    """Aktentasche: Körper mit Klappe, Schloss und Griff."""
    s = quader(0, 0, 0, 0.28, 0.95, 20, regel=regel, links=FL)
    s += strecke([(0.28, 0, 13), (0.28, 0.95, 13)], FEIN)
    s += flaeche_r(0.28, 0.4, 9, 0.15, 6, w=1.5)
    s += stab((0.14, 0.3, 20), (0.14, 0.3, 25), 2) + stab((0.14, 0.65, 20), (0.14, 0.65, 25), 2)
    s += stab((0.14, 0.3, 25), (0.14, 0.65, 25), 2)
    return s, (0.28, 0.95), 25


def werkzeugkiste(regel=True):
    """Werkzeugkiste mit Bügel, Deckelfuge, Verschluss und einem
    Schraubendreher, der oben aus dem Fach ragt."""
    s = quader(0, 0, 0, 0.5, 1.0, 15, regel=regel)
    s += strecke([(0.5, 0, 10), (0.5, 1.0, 10)], FEIN)
    s += flaeche_r(0.5, 0.43, 5, 0.14, 3, w=1.5)
    s += stab((0.25, 0.15, 15), (0.25, 0.15, 25), 2) + stab((0.25, 0.85, 15), (0.25, 0.85, 25), 2)
    s += stab((0.25, 0.15, 25), (0.25, 0.85, 25), 2)
    s += stab((0.12, 0.35, 15), (0.12, 0.6, 21), 2)
    s += quader(0.08, 0.58, 20, 0.08, 0.12, 4, regel=regel, links=FL, kante=1.5)
    return s, (0.5, 1.0), 25


def fernglas(regel=True):
    """Fernglas auf einem Dreibein, beide Rohre eckig, Blick nach rechts vorn."""
    s = ""
    for p in ((0.1, 0.5), (0.5, 0.1), (0.55, 0.6)):
        s += stab((p[0], p[1], 0), (0.4, 0.4, 26), 2)
    s += stab((0.4, 0.4, 26), (0.4, 0.4, 30), 3)
    s += quader(0.1, 0.18, 30, 0.6, 0.18, 9, regel=regel, links=FL, kante=FEIN)
    s += quader(0.1, 0.44, 30, 0.6, 0.18, 9, regel=regel, links=FL, kante=FEIN)
    s += quader(0.25, 0.36, 33, 0.2, 0.08, 4, regel=regel, links=FL, kante=1.5)
    return s, (0.7, 0.62), 39


def pult(regel=True):
    """Rednerpult: Korpus mit Schild vorn, überstehende Auflage, Mikrofon am
    Schwanenhals zur Rednerseite."""
    s = quader(0, 0.05, 0, 0.6, 0.7, 38, regel=regel)
    s += quader(-0.08, 0, 38, 0.76, 0.8, 4, regel=regel)
    s += flaeche_r(0.6, 0.22, 14, 0.36, 14, w=FEIN)
    s += strecke([(0.6, 0.3, 23), (0.6, 0.5, 23)], 1.5)
    s += stab((0.1, 0.4, 42), (0.1, 0.4, 48), 2) + stab((0.1, 0.4, 48), (0.3, 0.4, 56), 2)
    s += quader(0.28, 0.35, 55, 0.1, 0.1, 5, regel=regel, links=FL, kante=1.5)
    return s, (0.76, 0.85), 60


def telefon(regel=True):
    """Tischtelefon auf einem Beistelltisch: Hörer quer auf der Gabel,
    Tastenfeld vorn, die Schnur als Linie über die Tischkante."""
    s = ""
    for r, l in ((0.08, 0.62), (0.08, 0.08), (0.62, 0.08)):
        s += stab((r, l, 0), (r, l, 24))
    s += quader(0, 0, 24, 0.7, 0.7, 3, regel=regel)
    s += stab((0.62, 0.62, 0), (0.62, 0.62, 24))
    s += quader(0.12, 0.12, 27, 0.48, 0.46, 6, regel=regel, links=FL, kante=FEIN)
    s += quader(0.14, 0.08, 33, 0.14, 0.54, 4, regel=regel, links=FL, kante=FEIN)
    s += oben(0.36, 0.2, 33, 0.18, 0.3, w=1.5)
    s += strecke([(0.6, 0.5, 29), (0.7, 0.55, 26), (0.72, 0.6, 18)], 1.5)
    return s, (0.7, 0.7), 37


def kalender(regel=True):
    """Wandkalender auf dem Ständer: Ringe oben, Raster der Tage, ein Tag
    angekreuzt (die grüne Stelle eines Bildes kann dort liegen)."""
    s = stab((0.2, 0.2, 0), (0.2, 0.2, 14)) + stab((0.2, 1.2, 0), (0.2, 1.2, 14))
    s += quader(0.1, 0, 14, 0.1, 1.4, 38, regel=regel)
    s += flaeche_r(0.2, 0.1, 16, 1.2, 26, w=FEIN)
    for l in (0.4, 0.7, 1.0):
        s += strecke([(0.2, l, 16), (0.2, l, 37)], 1.5)
    for z in (23, 30, 37):
        s += strecke([(0.2, 0.1, z), (0.2, 1.3, z)], 1.5)
    s += strecke([(0.2, 0.75, 31), (0.2, 0.95, 36)], 2) + strecke([(0.2, 0.75, 36), (0.2, 0.95, 31)], 2)
    for l in (0.3, 0.7, 1.1):
        s += stab((0.2, l, 50), (0.2, l, 55), 2)
    return s, (0.3, 1.4), 55


def waage(regel=True):
    """Balkenwaage: Sockel, Säule, Balken quer zum Blick, zwei Schalen an
    je zwei Linien. Sie steht im Gleichgewicht."""
    s = quader(0.3, 0.3, 0, 0.5, 0.5, 5, regel=regel)
    s += stab((0.55, 0.55, 5), (0.55, 0.55, 46), 3)
    s += stab((0.55, -0.15, 46), (0.55, 1.25, 46), 3)
    for l in (-0.15, 1.25):
        s += stab((0.55, l, 46), (0.45, l + 0.1, 26), 1.5) + stab((0.55, l, 46), (0.65, l - 0.1, 26), 1.5)
        s += quader(0.4, l - 0.15, 24, 0.3, 0.3, 2, regel=regel)
    s += quader(0.5, 0.5, 46, 0.1, 0.1, 4, regel=regel, links=FL, kante=FEIN)
    return s, (1.0, 1.4), 50


def karteikasten(regel=True, karten=1.0, gezogen=0.0):
    """Karteikasten, offen: Karten ragen oben heraus, je eine mit Reiter;
    vorn ein Schildhalter und der Griff. karten: 0 bis 1, wie weit die Karten
    aus dem Kasten ragen (0 leer); gezogen: 0 bis 1, die mittlere Karte steigt."""
    s = quader(0, 0, 0, 0.7, 0.7, 18, regel=regel)
    s += oben(0.06, 0.06, 18, 0.58, 0.58, w=1.5)
    for i, r in enumerate((0.16, 0.3, 0.44)):
        hoch = 12 * karten + (16 * gezogen if i == 1 else 0)   # Karte 8 und Reiter 4 über dem Rand
        if hoch < 0.05:
            continue
        oben_z = 18 + hoch
        kz = max(18, oben_z - 4)
        if kz > 18:
            pts = [ip(r, 0.1, 18), ip(r, 0.6, 18), ip(r, 0.6, kz), ip(r, 0.1, kz)]
            s += f'<polygon points="{P(pts)}" fill="{FL}" stroke="{INK}" stroke-width="1.5" stroke-linejoin="miter"/>'
        tl = 0.14 + 0.15 * i
        reiter = [ip(r, tl, kz), ip(r, tl + 0.14, kz), ip(r, tl + 0.14, oben_z), ip(r, tl, oben_z)]
        s += f'<polygon points="{P(reiter)}" fill="{FL}" stroke="{INK}" stroke-width="1.5" stroke-linejoin="miter"/>'
    s += flaeche_r(0.7, 0.2, 8, 0.3, 6, w=1.5)
    s += strecke([(0.7, 0.28, 4), (0.7, 0.42, 4)], KANTE)
    return s, (0.7, 0.7), 30 + 16 * gezogen


# ── Dinge für Feld und Hof (Dezember 2026): Feldbuch, Traktor, Wetterstation,
#    Zaun, Postfach, Nest. Allgemeine Vorlagen, keiner Serie zugeordnet.

def feldbuch(regel=True, zeilen=3.0):
    """Feldbuch, aufgeschlagen und flach liegend, mit Stift daneben. Die
    rechte Seite trägt Zeilen; zeilen: 0 bis 3, jede wird von links nach
    rechts geschrieben. Steht meist auf einem Tisch (z = 24)."""
    s = quader(0, 0, 0, 1.1, 0.8, 3, regel=regel)
    s += strecke([(0.55, 0, 3), (0.55, 0.8, 3)], FEIN)
    for i, (l, b) in enumerate(((0.16, 0.4), (0.34, 0.32), (0.52, 0.36))):
        a = anteil(zeilen, i)
        if a > 0.005:
            s += strecke([(0.66, l, 3), (0.66 + b * a, l, 3)], 1.5)
    s += stab((1.25, 0.15, 0), (1.25, 0.65, 0), 2)
    return s, (1.25, 0.8), 3


def _vieleck_r(r, l, z, rl, rz, n=8, fill=FL, w=KANTE):
    """Ein eckiges Rad auf einer Fläche r = konst.: Vieleck mit n Ecken um (l, z),
    rl Einheiten entlang l, rz Bildpunkte hoch. Dinge sind eckig, auch Räder."""
    pts = [ip(r, l + rl * math.cos(math.pi * (2 * k + 1) / n), z + rz * math.sin(math.pi * (2 * k + 1) / n))
           for k in range(n)]
    return f'<polygon points="{P(pts)}" fill="{fill}" stroke="{INK}" stroke-width="{f(w)}" stroke-linejoin="miter"/>'


def traktor(regel=True):
    """Traktor in Fahrtrichtung l (Haube vorn links unten), die lange Seite zur
    hellen rechten Seite. Kabine mit Fenster, Haube mit Auspuff, ein großes
    Hinterrad und ein kleines Vorderrad, beide achteckig mit Nabe."""
    s = quader(0.05, 0.05, 10, 0.7, 0.8, 34, regel=regel)
    s += flaeche_r(0.75, 0.15, 28, 0.6, 12, w=FEIN)
    s += quader(0.15, 0.85, 10, 0.5, 1.05, 14, regel=regel)
    s += strecke([(0.65, 1.15, 14), (0.65, 1.15, 20)], 1.5) + strecke([(0.65, 1.35, 14), (0.65, 1.35, 20)], 1.5)
    s += stab((0.4, 1.2, 24), (0.4, 1.2, 34), 3)
    s += _vieleck_r(0.8, 0.45, 15, 0.56, 15)
    s += _vieleck_r(0.8, 0.45, 15, 0.16, 4.5, w=FEIN)
    s += _vieleck_r(0.75, 1.62, 8, 0.3, 8)
    s += _vieleck_r(0.75, 1.62, 8, 0.1, 2.8, w=FEIN)
    return s, (0.8, 1.92), 44


def wetterstation(regel=True):
    """Wetterstation: Mast mit Wetterhütte (Lamellen als feine Linien),
    Windmesser mit drei Schalen oben, darüber eine Wolke. Die Wolke ist ein
    Ding und deshalb eckig: drei Blöcke wie Stufen, ohne Tiefe, mit Tropfen."""
    s = stab((0.3, 0.3, 0), (0.3, 0.3, 66), KANTE)
    s += quader(0.05, 0.05, 30, 0.5, 0.5, 18, regel=regel)
    for z in (35, 40, 45):
        s += strecke([(0.55, 0.12, z), (0.55, 0.48, z)], 1.5)
    for (r, l) in ((0.0, 0.3), (0.55, 0.05), (0.55, 0.55)):
        s += stab((0.3, 0.3, 66), (r, l, 66), 2)
        s += quader(r - 0.05, l - 0.05, 64, 0.1, 0.1, 5, regel=regel, links=FL, kante=1.5)
    x, y = ip(0.3, 0.3, 86)
    k = SK
    pts = [(-20, 4), (20, 4), (20, -6), (14, -6), (14, -11), (4, -11), (4, -13), (-12, -13), (-12, -6), (-20, -6)]
    d = " ".join(f"{f(x + px * k)},{f(y + py * k)}" for px, py in pts)
    s += f'<polygon points="{d}" fill="{FL}" stroke="{INK}" stroke-width="{f(FEIN)}" stroke-linejoin="miter"/>'
    for dx in (-10, 0, 10):
        s += (f'<path d="M{f(x + dx * k)},{f(y + 8 * k)} L{f(x + (dx - 1.5) * k)},{f(y + 13 * k)}" '
              f'stroke="{INK}" stroke-width="1.5"/>')
    return s, (0.6, 0.6), 100


def pegel(regel=True):
    """Pegellatte: ein schmales Brett, die breite weiße Seite zeigt nach rechts vorn,
    darauf die Skala als feine Striche (2), jeder zweite lang. Steht im Wasser einer
    Rinne (ORTE.md) oder am Ufer; die schmale linke Seite ist Tinte."""
    a, b, h = 0.08, 0.4, 56
    s = quader(0, 0, 0, a, b, h, regel=regel, links=INK)
    for k in range(1, 10):
        z = k * 5.6
        lang = b - 0.08 if k % 2 == 0 else b / 2
        s += strecke([(a, 0.04, z), (a, 0.04 + lang, z)], FEIN)
    return s, (a, b), h


def zaun(regel=True):
    """Weidezaun entlang l: fünf Pfosten und zwei Latten, alles dünn und
    deshalb Linie. Der Pfostenkopf ist ein kleines Quadrat."""
    s = ""
    for i in range(5):
        l = 0.1 + i * 0.6
        s += stab((0.1, l, 0), (0.1, l, 24))
    for z in (9, 19):
        s += stab((0.1, 0.0, z), (0.1, 2.6, z), FEIN)
    return s, (0.2, 2.6), 24


def postfach(regel=True, brief=0.0, gruen=False):
    """Postfachanlage: Kasten auf zwei Beinen, auf der hellen Seite zwei mal
    zwei Fächer mit Luft dazwischen, jedes mit Nummernschild.
    brief: 0 bis 1, ein Brief steigt aus dem Schlitz des oberen rechten
    Fachs; grün, wenn das Postfach Motiv der Einstellung ist."""
    s = stab((0.3, 0.15, 0), (0.3, 0.15, 12)) + stab((0.3, 0.85, 0), (0.3, 0.85, 12))
    s += quader(0, 0, 12, 0.6, 1.0, 40, regel=regel)
    for l in (0.12, 0.56):
        for z in (16, 33):
            s += flaeche_r(0.6, l, z, 0.32, 14, w=FEIN)
            s += flaeche_r(0.6, l + 0.09, z + 8, 0.14, 3, w=1.5)
    s += strecke([(0.6, 0.6, 49.5), (0.6, 0.84, 49.5)], FEIN)
    if brief > 0.005:
        h = 10 * brief
        pts = [ip(0.6, 0.62, 49.5), ip(0.6, 0.82, 49.5), ip(0.6, 0.82, 49.5 + h), ip(0.6, 0.62, 49.5 + h)]
        s += (f'<polygon points="{P(pts)}" fill="{SIG if gruen else FL}" stroke="{INK}" '
              f'stroke-width="{f(FEIN)}" stroke-linejoin="miter"/>')
    return s, (0.6, 1.0), 52 + 7.5 * brief


def nest(regel=True, eier=3.0):
    """Bodennest: flacher eckiger Ring aus Halmen (zwei feine Linien auf der
    hellen Seite), in der Mulde ovale Eier. Eier sind rund: In ihnen wächst
    Leben (entschieden am 17. 12. 2026). eier: 0 bis 3."""
    s = quader(0, 0, 0, 0.9, 0.9, 8, regel=regel)
    s += oben(0.15, 0.15, 8, 0.6, 0.6, w=FEIN)
    for z in (3, 5.5):
        s += strecke([(0.9, 0.08, z), (0.9, 0.5, z)], 1.5)
    for i, (r, l) in enumerate(((0.36, 0.38), (0.56, 0.42), (0.4, 0.6))):
        a = anteil(eier, i)
        if a > 0.005:
            x, y = ip(r, l, 8)
            rx, ry = 3.6 * SK * a, 4.8 * SK * a
            s += rund(x, y - ry + 1.5 * SK * a, rx, ry)
    return s, (0.9, 0.9), 20


DINGE = [
    ("tisch", "Tisch", tisch),
    ("stuhl", "Stuhl", stuhl),
    ("stuhl-hinten", "Stuhl von hinten", stuhl_hinten),
    ("laptop", "Laptop", laptop),
    ("bildschirm", "Bildschirm", bildschirm),
    ("akten", "Aktenstapel", akten),
    ("regal", "Regal mit Ordnern", regal),
    ("schrank", "Schrank", schrank),
    ("server", "Server", server),
    ("haus", "Haus", haus),
    ("baum", "Baum", baum),
    ("pflanze", "Pflanze", pflanze),
    ("tafel", "Tafel", tafel),
    ("mappe", "Berichtsmappe", mappe),
    ("klemmbrett", "Klemmbrett", klemmbrett),
    ("koffer", "Messkoffer", koffer),
    ("pinnwand", "Pinnwand", pinnwand),
    ("kuehlschrank", "Kühlschrank", kuehlschrank),
    ("karton", "Umzugskarton", karton),
    ("ordner", "Ordner", ordner),
    ("tasche", "Aktentasche", tasche),
    ("werkzeugkiste", "Werkzeugkiste", werkzeugkiste),
    ("fernglas", "Fernglas", fernglas),
    ("pult", "Rednerpult", pult),
    ("telefon", "Telefon", telefon),
    ("kalender", "Kalender", kalender),
    ("waage", "Waage", waage),
    ("karteikasten", "Karteikasten", karteikasten),
    ("feldbuch", "Feldbuch", feldbuch),
    ("traktor", "Traktor", traktor),
    ("wetterstation", "Wetterstation", wetterstation),
    ("zaun", "Zaun", zaun),
    ("postfach", "Postfach", postfach),
    ("nest", "Nest", nest),
    ("pegel", "Pegellatte", pegel),
    ("theke", "Küchenzeile", theke),
    ("laterne", "Laterne", laterne),
    ("bank", "Bank", bank),
    ("uhr", "Wanduhr", uhr),
    ("drucker", "Drucker", drucker),
    ("projektor", "Beamer", projektor),
    ("leinwand", "Leinwand", leinwand),
    ("messgeraet", "Messgerät", messgeraet),
    ("papierkorb", "Papierkorb", papierkorb),
    ("tasse", "Tasse", tasse),
    ("glas", "Einmachglas", glas),
    ("namensschild", "Namensschild", namensschild),
    ("mikrofon", "Mikrofon", mikrofon),
    ("buch", "Buch", buch),
    ("werkbank", "Werkbank", werkbank),
    ("fahrrad", "Fahrrad", fahrrad),
    ("bus", "Kleinbus", bus),
]


def im_mass(key, s=2.0):
    """Ein Ding in der Geometrie um s vergrößert, für das Video s = 2 (VIDEO.md).
    Kanten, Linien und Punktraster bleiben wie im Szenenmaß, Tinte füllt eine linke
    Seitenfläche nur bis DUNKEL_BIS Bildpunkte im Bild. Ein Ding als Bild zu
    vergrößern verdoppelt dagegen alle Striche. Gibt SVG samt Raster, Grundfläche
    (a, b) und Höhe im Bild zurück; Ursprung wie bei den Vorlagen."""
    global SK
    fn = {k: fn for k, _, fn in DINGE}[key]
    alt, SK = SK, s
    try:
        svg, ab, h = fn()
    finally:
        SK = alt
    return DEFS + svg, ab, h * s


# ── Zustände ────────────────────────────────────────────────────────────────
FN = {k: fn for k, _, fn in DINGE}


def zustand_werte(key, name):
    """Die Werte eines benannten Zustands aus project/dinge/zustaende.json."""
    return dict(ZUSTAENDE["dinge"][key]["zustaende"][name])


def zwischen_werte(a, b, e):
    """Werte zwischen zwei Zuständen beim Fortschritt e (nach der Kurve)."""
    return {n: a[n] + (b[n] - a[n]) * e for n in a}


def traegt_gruen(key, werte):
    """Zeigt das Ding in diesen Werten etwas, das grün sein kann?"""
    teil = ZUSTAENDE["dinge"].get(key, {}).get("gruen")
    return bool(teil) and werte.get(teil, 0) > 0.005


def ding_zustand(key, werte=None, s=None, gruen=False):
    """Ein Ding mit Werten, in der Geometrie um s vergrößert (wie im_mass, ohne
    Raster-Definition). gruen: das Ding trägt das Grün (es ist Motiv der
    Einstellung). Gibt SVG, Grundfläche (a, b) und Höhe im Szenenmaß zurück."""
    global SK
    kw = dict(werte or {})
    if ZUSTAENDE["dinge"].get(key, {}).get("gruen"):
        kw["gruen"] = gruen
    alt = SK
    if s is not None:
        SK = s
    try:
        return FN[key](**kw)
    finally:
        SK = alt


def pruefe_zustaende():
    """Zustände passen zu den Dingen: der Grundzustand ergibt die Vorlage, Werte
    liegen in ihren Grenzen, jeder Zustand nennt alle Werte."""
    fehler = []
    for key, d in ZUSTAENDE["dinge"].items():
        if key not in FN:
            fehler.append(f"Zustände für unbekanntes Ding {key}")
            continue
        if d["grund"] not in d["zustaende"]:
            fehler.append(f"{key}: Grundzustand {d['grund']} fehlt")
        elif ding_zustand(key, zustand_werte(key, d["grund"])) != FN[key]():
            fehler.append(f"{key}: Grundzustand {d['grund']} ergibt nicht die Vorlage")
        for name, werte in d["zustaende"].items():
            if set(werte) != set(d["werte"]):
                fehler.append(f"{key}.{name}: Werte {sorted(werte)} statt {sorted(d['werte'])}")
            for n, v in werte.items():
                lo, hi = d["werte"].get(n, (0, 0))
                if not lo <= v <= hi:
                    fehler.append(f"{key}.{name}: {n} = {v} außerhalb {lo}–{hi}")
        if d.get("gruen") and d["gruen"] not in d["werte"]:
            fehler.append(f"{key}: Grün an unbekanntem Wert {d['gruen']}")
    return fehler


def zustaende_bogen():
    """Jedes Ding mit Zuständen in einer Reihe; Zustände mit Grün zweimal: in
    Tinte (das Ding ist nicht Motiv) und grün (das Ding ist Motiv). Im Videomaß 2."""
    m = 2.0
    zellen_breite, zeile = 190, 250
    reihen = []
    for key, d in ZUSTAENDE["dinge"].items():
        zellen = []
        for name, werte in d["zustaende"].items():
            zellen.append((name, werte, False))
            if traegt_gruen(key, werte):
                zellen.append((name + " · motiv", werte, True))
        reihen.append((key, zellen))
    breite = 60 + max(len(z) for _, z in reihen) * zellen_breite + 60
    hoehe = 50 + len(reihen) * zeile
    s = f'<rect x="0" y="0" width="{f(breite)}" height="{f(hoehe)}" fill="{PAPIER}"/>'
    s += figur.text(20, 26, "DINGE · ZUSTÄNDE · VIDEOMASS 2 · WECHSEL AUF DER HAUSKURVE, 500 MS", 11)
    for j, (key, zellen) in enumerate(reihen):
        titel = {k: t for k, t, _ in DINGE}[key]
        y = 50 + j * zeile + 200
        s += figur.text(20, y - 180, titel.upper(), 10)
        for i, (name, werte, gruen) in enumerate(zellen):
            svg, (a, b), h = ding_zustand(key, werte, s=m, gruen=gruen)
            cx = 150 + i * zellen_breite
            s += f'<g transform="translate({f(cx + 12 * m * (b - a))} {f(y - 12 * m * (a + b))})">{svg}</g>'
            s += figur.text(cx, y + 30, name.upper(), 9, "middle")
    return figur.datei(DEFS + s, 0, 0, breite, hoehe, "Zustände der Dinge", 0)


def rahmen(a, b, h):
    pts = [ip(0, 0, h), ip(a, 0, 0), ip(0, b, 0), ip(a, b, 0), ip(0, 0, 0), ip(a, 0, h), ip(0, b, h)]
    pts += [ip(-0.2, -0.2, h + 26)]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs) - 26, min(ys) - 6, max(xs) + 26, max(ys) + 6


def vorlage(key, titel, fn):
    s, (a, b), h = fn()
    x0, y0, x1, y1 = rahmen(a, b, h)
    return figur.datei(DEFS + s, x0, y0, x1 - x0, y1 - y0, f"{titel}, Szenenmaß", 0)


def uebersicht():
    """Alle Dinge in zwei Reihen, jeweils mit der Hausfigur 0,72 daneben."""
    w, zeile = 1320, 190
    reihen = (len(DINGE) + 5) // 6
    s = f'<rect x="0" y="0" width="{w}" height="{reihen * zeile + 60}" fill="{PAPIER}"/>'
    s += figur.text(20, 26, "DINGE · SZENENMASS · DANEBEN DIE HAUSFIGUR 0,72", 11)
    for i, (key, titel, fn) in enumerate(DINGE):
        t, (a, b), h = fn()
        cx, cy = 70 + (i % 6) * 210, 60 + (i // 6) * zeile + 130
        s += f'<g transform="translate({f(cx)} {f(cy - 12 * (a + b))})">{t}</g>'
        s += f'<g transform="translate({f(cx + 24 * a + 34)} {f(cy)})">{figur.figur(MASS, theta=315)}</g>'
        s += figur.text(cx + 20, cy + 40, titel.upper(), 9, "middle")
    return figur.datei(DEFS + s, 0, 0, w, reihen * zeile + 60, "Alle Dinge mit der Hausfigur", 0)


def flaechen():
    """Vorher und nachher: dieselben Dinge mit Tinte auf jeder linken Fläche
    und nach den Regeln (Raster ab 12 hoch, dünne Teile als Linie, drei Lagen)."""
    w, h = 1100, 330
    s = f'<rect x="0" y="0" width="{w}" height="{h}" fill="{PAPIER}"/>'
    for j, (regel, titel) in enumerate(((False, "VORHER · JEDE LINKE FLÄCHE TINTE"),
                                        (True, "NACHHER · RASTER AB 12 HOCH, DÜNNES ALS LINIE"))):
        ox = 40 + j * 540
        s += figur.text(ox, 30, titel, 10)
        for k, (fn, dx) in enumerate(((regal, 80), (server, 260), (schrank, 380))):
            t, (a, b), hh = fn(regel)
            s += f'<g transform="translate({ox + dx} {120 - 12 * (a + b) + 40})">{t}</g>'
        if not regel:
            # Der alte Stapel: zehn dünne Lagen, Linien dicht an dicht
            for i in range(10):
                s += f'<g transform="translate({ox + 440} 230)">{quader(0, 0, i * 3, 0.75, 0.55, 3, regel=False)}</g>'
        else:
            s += f'<g transform="translate({ox + 440} 230)">{akten(True)[0]}</g>'
    s += figur.text(40, h - 20, "Linke Fläche über 12 hoch: Punktraster wie die Bühne · "
                    "unter 9 breit: Linie statt Körper · Stapel: höchstens drei Lagen", 9, gewicht="400")
    return figur.datei(DEFS + s, 0, 0, w, h, "Regeln gegen schwarze Massen, vorher und nachher", 0)


def alle():
    dateien = {f"ding-{key}.svg": vorlage(key, titel, fn) for key, titel, fn in DINGE}
    dateien["dinge-uebersicht.svg"] = uebersicht()
    dateien["dinge-flaechen.svg"] = flaechen()
    dateien["dinge-zustaende.svg"] = zustaende_bogen()
    return dateien


def video(ordner, s=2.0):
    """Alle Dinge im Videomaß als ding-<name>.svg nach ordner (nicht ins Repository)."""
    global SK
    os.makedirs(ordner, exist_ok=True)
    alt, SK = SK, s
    try:
        for key, titel, fn in DINGE:
            inhalt = vorlage(key, titel, fn).replace(f"{titel}, Szenenmaß", f"{titel}, Video, Maßstab {f(s)}")
            with open(os.path.join(ordner, f"ding-{key}.svg"), "w", encoding="utf-8") as fh:
                fh.write(inhalt)
    finally:
        SK = alt
    print(f"{len(DINGE)} Dinge im Videomaß nach {ordner}")


def main():
    if "--video" in sys.argv:
        video(sys.argv[sys.argv.index("--video") + 1])
        return
    dateien = alle()
    if "--check" in sys.argv:
        fehler = pruefe_zustaende()
        vorhanden = set(os.listdir(OUT)) if os.path.isdir(OUT) else set()
        for name, inhalt in dateien.items():
            pfad = os.path.join(OUT, name)
            if not os.path.exists(pfad):
                fehler.append(f"fehlt: {name}")
            elif open(pfad, encoding="utf-8").read() != inhalt:
                fehler.append(f"nicht aktuell: {name}")
        for name in sorted(vorhanden - set(dateien)):
            fehler.append(f"gehört zu keiner Vorlage: {name}")
        if fehler:
            print("✗ Vorlagen der Dinge:")
            for x in fehler:
                print("  " + x)
            print("  'python3 scripts/build-dinge.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(dateien)} Vorlagen der Dinge aktuell, "
              f"{sum(len(d['zustaende']) for d in ZUSTAENDE['dinge'].values())} Zustände geprüft")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/dinge/")
    fehler = pruefe_zustaende()
    for x in fehler:
        print("✗ " + x)
    if fehler:
        sys.exit(1)


if __name__ == "__main__":
    main()
