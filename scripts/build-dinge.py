#!/usr/bin/env python3
"""Gegenstände für Szenen in der Isometrie 2 : 1 als SVG-Vorlagen.

Schreibt nach project/assets/dinge/:

    ding-<name>.svg          jeder Gegenstand im Szenenmaß, freigestellt
    dinge-uebersicht.svg     alle Gegenstände mit Hausfigur 0,72 zum Größenvergleich
    dinge-links.svg          dieselben nach links vorn („blick“: „links“, ein Spiegelbild)
    dinge-flaechen.svg       die Regeln gegen schwarze Massen, vorher und nachher
    dinge-zustaende.svg      Zustände der Dinge (project/dinge/zustaende.json)
    dinge-leben.svg          Leben im Hintergrund: Läufe der Geräte, Baum und Fahne im Wind

Die Regeln stehen in `DINGE.md`. Kurz: Dinge sind eckig (Kanten 3, Gehrung),
nur Räder sind rund. Die linke Seitenfläche ist Tinte, wenn sie niedrig ist (bis
12 Bildpunkte), sonst trägt sie das Punktraster der Bühne. Was schmaler als 9
Bildpunkte ist, wird eine Linie und kein Körper. Ein Stapel zeigt höchstens drei
Lagen. Zwei Linien laufen im Videomaß nie dichter als 4 Bildpunkte Lücke
nebeneinander: keine Doppellinien.

Zustände: Einige Dinge nehmen Werte an (Zeilen, Marker, Karten, Lagen,
Häkchen). Ihre Vorgaben ergeben genau die Vorlage; die benannten Zustände und
die Regeln für Wechsel stehen in project/dinge/zustaende.json. Werte sind
Zahlen, damit ein Wechsel auf der Hauskurve dazwischen laufen kann
(`zwischen_werte`). Die Figur ist nie grün; das Grün trägt das Ding, um das
es in der Einstellung geht, andere reagieren in Tinte (17. 12. 2026).

Leben im Hintergrund (21. 12. 2026): Einige Geräte leben leise in Schlägen
(LAEUFE, lauf_werte), Baum und Fahne bewegen sich im Wind (wind, wehen, welle).
Ohne diese Werte ergeben sie genau die Vorlage; wann ein Schlag oder eine Böe
liegt, entscheidet build-kamera.py.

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
SPIEGEL = False      # zweite Blickrichtung: das Ding blickt nach links vorn, ein Spiegelbild
                     # (entschieden am 21. 12. 2026, DINGE.md „Zwei Blickrichtungen“)

DEFS = (f'<defs><pattern id="nz-raster" width="{RASTER}" height="{RASTER}" patternUnits="userSpaceOnUse">'
        f'<rect width="{RASTER}" height="{RASTER}" fill="{FL}"/>'
        f'<circle cx="{RASTER / 2}" cy="{RASTER / 2}" r="{PUNKT_R}" fill="{INK}"/></pattern></defs>')


def ip(r, l, z=0.0):
    """Isometrie 2 : 1, eine Einheit r = (24, 12), l = (−24, 12), z nach oben.
    Gespiegelt (SPIEGEL) liegt r links und l rechts: das Ding zeigt nach links vorn."""
    x = SK * 24 * (r - l)
    return (-x if SPIEGEL else x, SK * (12 * (r + l) - z))


def sl(l, l0, l1):
    """Ein l auf einer Fläche r = konst. zwischen l0 und l1, das im Bild seine Seite behält:
    gespiegelt an der Mitte der Fläche, wenn das Ding gespiegelt ist. Für das, was eine
    Leserichtung hat (Häkchen, Zeiger, Zeilen, ein Feld, das von links kommt)."""
    return l0 + l1 - l if SPIEGEL else l


def P(ps):
    return " ".join(f"{f(x)},{f(y)}" for x, y in ps)


def links_fuellung(h, regel=True):
    """Die linke Seitenfläche: niedrig Tinte, hoch Punktraster."""
    if not regel:
        return INK
    m = SK if SK_FUELLUNG is None else SK_FUELLUNG
    return INK if h * m <= DUNKEL_BIS else "url(#nz-raster)"


LUECKE = 4           # kleinste helle Lücke zwischen zwei Linien im Bild (Bildpunkte)


def _schmal(px, kante):
    """Ist eine Fläche im Bild so schmal, dass ihre Kanten zu einer Doppellinie werden?"""
    return px < kante + LUECKE


def quader(r, l, z, a, b, h, oben=FL, rechts=FL, links=None, regel=True, kante=KANTE, schmal=True):
    """Ein Quader mit der hinteren unteren Ecke bei (r, l, z), a entlang r,
    b entlang l, h hoch. Flächen ohne Kontur, danach Umriss und Y-Kanten.
    links ist die Fläche l = b, rechts die Fläche r = a; gespiegelt (SPIEGEL)
    behält jede Fläche ihre Füllung, das Ding ist ein Spiegelbild.

    Keine Doppellinien (21. 12. 2026): Ist eine helle Fläche im Bild schmaler als
    Kante plus LUECKE, bleibt sie weiß und die Kante zu ihr entfällt; der Körper
    zeigt dort nur seinen Umriss. Eine schmale Fläche in Tinte bleibt ein Band."""
    if links is None:
        links = links_fuellung(h, regel)
    A = lambda dr, dl, dz: ip(r + dr, l + dl, z + dz)
    lf = [A(0, b, h), A(a, b, h), A(a, b, 0), A(0, b, 0)]
    rf = [A(a, 0, h), A(a, b, h), A(a, b, 0), A(a, 0, 0)]
    of = [A(0, 0, h), A(a, 0, h), A(a, b, h), A(0, b, h)]
    um = [A(0, 0, h), A(a, 0, h), A(a, 0, 0), A(a, b, 0), A(0, b, 0), A(0, b, h)]
    v = A(a, b, h)
    kanten = [(A(0, b, h), "r"), (A(a, 0, h), "l"), (A(a, b, 0), "z")]
    if schmal and regel:
        k = SK
        q = 24 / math.hypot(24, 12)
        hell = lambda fill: fill != INK
        # schmal: oben in r (a) und in l (b), rechts in l (b) und z (h), links in r (a) und z (h)
        oben_a, oben_b = _schmal(21.47 * a * k, kante), _schmal(21.47 * b * k, kante)
        rechts_b, rechts_h = _schmal(24 * b * k, kante), _schmal(q * h * k, kante)
        links_a, links_h = _schmal(24 * a * k, kante), _schmal(q * h * k, kante)
        weg = set()
        if hell(oben) and oben_b or hell(links) and links_h:
            weg.add("r")
        if hell(oben) and oben_a or hell(rechts) and rechts_h:
            weg.add("l")
        if hell(rechts) and rechts_b or hell(links) and links_a:
            weg.add("z")
        if (links_a or links_h) and links != INK:
            links = FL
        kanten = [x for x in kanten if x[1] not in weg]
    y = "".join(f"M{P([v])} L{P([e])} " for e, _ in kanten).strip()
    s = (f'<polygon points="{P(lf)}" fill="{links}"/>'
         f'<polygon points="{P(rf)}" fill="{rechts}"/>'
         f'<polygon points="{P(of)}" fill="{oben}"/>'
         f'<polygon points="{P(um)}" fill="none" stroke="{INK}" stroke-width="{f(kante)}" stroke-linejoin="miter"/>')
    if y:
        s += f'<path d="{y}" fill="none" stroke="{INK}" stroke-width="{f(kante)}"/>'
    return s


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


def zeilen_r(r, l0, zeilen, wert, w=2, feld=None):
    """Zeilen auf einer Fläche r = konst., linksbündig ab l0 (links im Bild liegt das
    größere l), jede wächst von links nach rechts. Gespiegelt liegt links das kleinere
    l: die Zeilen beginnen am Spiegelbild von l0 in der Fläche feld = (l0, l1) und
    wachsen zum größeren l, damit sie weiter von links nach rechts laufen."""
    s = ""
    if SPIEGEL:
        f0, f1 = feld or (l0 - max(b for _, b in zeilen), l0)
        start = sl(l0, f0, f1)
    for i, (z, b) in enumerate(zeilen):
        a = anteil(wert, i)
        if a > 0.005:
            if SPIEGEL:
                s += strecke([(r, start, z), (r, start + b * a, z)], w)
            else:
                s += strecke([(r, l0, z), (r, l0 - b * a, z)], w)
    return s


# ── Die Dinge. Ursprung (0, 0, 0) ist die hintere untere Ecke der Grundfläche.
#    Rückgabe: SVG, Grundfläche in Einheiten (a, b) und Höhe in Bildpunkten.
#
#    Keine Doppellinien (21. 12. 2026, DINGE.md): Felder, Fächer und Linien auf einer
#    Fläche halten zur Kante und zueinander mindestens 0,15 Einheiten entlang l oder r
#    (wo Platz ist 0,18) und 5 Bildpunkte in der Höhe, oder sie liegen genau auf der Kante. Dünne Bretter
#    (Tafel, Lehne, Leinwand) haben keine Tiefe und zeigen nur ihren Umriss.
UNIT_Z = 29.4        # Bildpunkte Höhe, die eine Einheit entlang r oder l im Raum misst
KAPPA = 0.5523       # Bézier-Näherung eines Viertelkreises


def brett(r, l, z, b, h, fill=FL, w=KANTE):
    """Ein Brett ohne Tiefe auf der Fläche r = konst.: nur der Umriss, keine Doppellinie."""
    return flaeche_r(r, l, z, b, h, fill=fill, w=w)


def punkt_r(r, l, z, b, h):
    """Ein kleines Feld in Tinte ohne Kontur (Leuchte, Griffloch, Taste) auf r = konst."""
    pts = [ip(r, l, z), ip(r, l + b, z), ip(r, l + b, z + h), ip(r, l, z + h)]
    return f'<polygon points="{P(pts)}" fill="{INK}"/>'


def _kreis_d(r, l, z, R, rueck=False):
    """Pfad eines Kreises vom Radius R (Bildpunkte in der Höhe) auf der Fläche r = konst.;
    in der Isometrie eine Ellipse, aus vier Bézierbögen."""
    rho = R / UNIT_Z
    cx, cy = ip(r, l, z)
    ux, uy = (p - q for p, q in zip(ip(r, l + rho, z), (cx, cy)))
    vx, vy = (p - q for p, q in zip(ip(r, l, z + R), (cx, cy)))
    pts = [(ux, uy), (vx, vy), (-ux, -uy), (-vx, -vy)]
    if rueck:
        pts = pts[::-1]
    d = f"M{f(cx + pts[0][0])},{f(cy + pts[0][1])}"
    for i in range(4):
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % 4]
        d += (f" C{f(cx + ax + KAPPA * bx)},{f(cy + ay + KAPPA * by)} "
              f"{f(cx + bx + KAPPA * ax)},{f(cy + by + KAPPA * ay)} {f(cx + bx)},{f(cy + by)}")
    return d + " Z"


def kreis_r(r, l, z, R, w=KANTE, fill=FL):
    """Ein Kreis auf der Fläche r = konst. mit Kontur; w = 0 ohne Kontur."""
    rand = f' stroke="{INK}" stroke-width="{f(w)}"' if w else ""
    return f'<path d="{_kreis_d(r, l, z, R)}" fill="{fill}"{rand}/>'


GROSS = 1.0        # Faktor, um den ein Sinnbild gerade vergrößert gezeichnet wird (_im_mass_der_figur)


def rad_r(r, l, z, R, speichen=0):
    """Rad auf der Fläche r = konst., rund wie ein Kreis im Raum (Auftraggeber,
    21. 12. 2026): der Reifen ein Ring in Tinte, die Felge weiß, die Nabe in Tinte, ohne
    Konturen, damit keine Doppellinien entstehen; ein großes Rad zeigt dazu die Felge.
    Mit Speichen (Fahrrad) ist der Reifen schmal und die Speichen laufen von der Nabe
    zum Reifen."""
    # im Maß der Figur (GROSS) behalten Reifen und Nabe die Stärke des Sinnbilds: keine große Fläche in Tinte
    innen = 1 - (0.14 if speichen else 0.2) / GROSS
    s = (f'<path d="{_kreis_d(r, l, z, R)} {_kreis_d(r, l, z, R * innen, rueck=True)}" '
         f'fill="{INK}" fill-rule="evenodd"/>')
    s += kreis_r(r, l, z, R * innen, w=0)
    if not speichen and R >= 14:
        s += kreis_r(r, l, z, R * 0.5, w=1.5)
    rho = R / UNIT_Z
    for k in range(2 * speichen):
        t = math.pi * k / speichen
        c, si = math.cos(t), math.sin(t)
        s += strecke([(r, l + 0.3 * rho * c, z + 0.3 * R * si),
                      (r, l + innen * rho * c, z + innen * R * si)], 1.5)
    s += kreis_r(r, l, z, max(1.8, R * 0.22 / GROSS), w=0, fill=INK)
    return s


def tisch(regel=True):
    """Tisch: Platte mit Kante in Tinte, vier Beine eingerückt, unten an den kurzen
    Seiten je ein Steg zwischen den Beinen (verfeinert am 21. 12. 2026: die Zarge an
    nur einer Seite las sich als zweite Platte)."""
    s = ""
    for r, l in ((0.12, 0.98), (0.12, 0.12), (1.88, 0.12)):
        s += stab((r, l, 0), (r, l, 19))
    s += stab((0.12, 0.12, 5), (0.12, 0.98, 5), FEIN) + stab((1.88, 0.12, 5), (1.88, 0.98, 5), FEIN)
    s += quader(0, 0, 19, 2, 1.1, 5, regel=regel)
    s += stab((1.88, 0.98, 0), (1.88, 0.98, 19))
    return s, (2, 1.1), 24


def _lehne(r, regel):
    """Lehne als Brett mit Griffloch."""
    return brett(r, 0, 15, 0.8, 23) + brett(r, 0.22, 28, 0.36, 5, w=FEIN)


def stuhl(regel=True):
    """Stuhl: Sitz mit Kante in Tinte, Lehne als Brett mit Griffloch, Beine als Linien."""
    s = stab((0.08, 0.08, 0), (0.08, 0.08, 12)) + stab((0.08, 0.72, 0), (0.08, 0.72, 12))
    s += stab((0.72, 0.08, 0), (0.72, 0.08, 12))
    s += _lehne(0, regel)
    s += quader(0, 0, 12, 0.8, 0.8, 3, regel=regel)
    s += stab((0.72, 0.72, 0), (0.72, 0.72, 12))
    return s, (0.8, 0.8), 38


def stuhl_hinten(regel=True, teil=None):
    """Stuhl von hinten: die Lehne steht vorn (+r), wer sitzt, blickt nach links hinten (−r),
    etwa zur Tafel an der linken Wand oder über den Tisch zu einem Gegenüber. teil: nur „sitz“
    oder nur „lehne“, für eine Szene, in der jemand darauf sitzt (die Figur liegt dazwischen)."""
    s = ""
    if teil != "lehne":
        s += stab((0.08, 0.08, 0), (0.08, 0.08, 12)) + stab((0.08, 0.72, 0), (0.08, 0.72, 12))
        s += stab((0.72, 0.08, 0), (0.72, 0.08, 12))
        s += quader(0, 0, 12, 0.8, 0.8, 3, regel=regel)
        s += stab((0.72, 0.72, 0), (0.72, 0.72, 12))
    if teil != "sitz":
        s += _lehne(0.8, regel)
    return s, (0.8, 0.8), 38


# Worauf eine Figur sitzen kann (FIGUR.md, „Sitzen“): Sitzhöhe im Szenenmaß und die Richtung,
# in die blickt, wer sitzt (theta der Figur; mit "blick": "links" gespiegelt: 360 − theta).
# tiefe: Abstand von der Mitte des Sitzes zur Lehne hin, wo er vom üblichen abweicht (Knie über der Vorderkante).
SITZE = {"stuhl": dict(hoehe=15, theta=45, flaeche=(0.8, 0.8)),
         "stuhl-hinten": dict(hoehe=15, theta=225, flaeche=(0.8, 0.8), lehne_vorn=True, tiefe=0.07)}


def laptop(regel=True):
    """Der Bildschirm zeigt nach rechts vorn, zur hellen Seite; auf dem Unterteil die Tastatur."""
    s = quader(0, 0, 0, 0.65, 0.9, 2, regel=regel)
    deckel = [ip(0, 0, 2), ip(0, 0.9, 2), ip(-0.12, 0.9, 18), ip(-0.12, 0, 18)]
    s += f'<polygon points="{P(deckel)}" fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    inn = [ip(-0.035, 0.16, 6.5), ip(-0.035, 0.74, 6.5), ip(-0.09, 0.74, 14), ip(-0.09, 0.16, 14)]
    s += f'<polygon points="{P(inn)}" fill="{FL}" stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>'
    s += oben(0.18, 0.18, 2, 0.28, 0.54, w=1.5)
    return s, (0.65, 0.9), 18


def laptop_hinten(regel=True):
    """Laptop für alle, die mit dem Gesicht zur Kamera sitzen (stuhl, theta 45): Der Bildschirm zeigt
    nach links hinten zu ihnen, im Bild steht die Rückseite des Deckels, sie verdeckt die Tastatur."""
    s = quader(0, 0, 0, 0.65, 0.9, 2, regel=regel)
    deckel = [ip(0.65, 0, 2), ip(0.65, 0.9, 2), ip(0.77, 0.9, 18), ip(0.77, 0, 18)]
    s += f'<polygon points="{P(deckel)}" fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    s += strecke([(0.713, 0.33, 10.4), (0.713, 0.57, 10.4)], FEIN)
    return s, (0.77, 0.9), 18


def bildschirm(regel=True, zeilen=3.0, haken=0.0, balken=0.0, gruen=False, cursor=False):
    """zeilen: 0 (aus) bis 3; haken: 0 bis 1, ein Feld schiebt sich von links
    über die Zeilen, das Häkchen erscheint am Ende (wie ein Zeichen der Figur).
    Das Feld ist grün, wenn das Ding das Grün tragen darf, sonst weiß.
    balken: 0 bis 1, ein Ladebalken in der Mitte, der Rahmen fein, die Füllung
    in Tinte wächst von links; nur ohne Zeilen, sonst liegen sie übereinander.
    Eine Zahl dazu gibt es nicht (VIDEO.md: Zahlen zählen nie hoch).
    cursor: ein Schreibstrich nach der letzten Zeile (Lauf „cursor“)."""
    s = quader(0.15, 0.3, 0, 0.35, 0.4, 3, regel=regel)
    s += stab((0.33, 0.5, 3), (0.33, 0.5, 10))
    s += quader(0.25, 0, 10, 0.1, 1.0, 22, regel=regel)
    s += zeilen_r(0.35, 0.8, ((26, 0.45), (21, 0.6), (16, 0.35)), zeilen, feld=(0, 1.0))
    if cursor:
        # nach der letzten Zeile (z 16, endet bei l 0,45) mit 0,09 Abstand, 5 hoch
        s += punkt_r(0.35, min(sl(0.24, 0, 1.0), sl(0.36, 0, 1.0)), 13.5, 0.12, 5)
    if balken > 0.005:
        # Rahmen 0,64 breit und 7 hoch; die Füllung hält 0,1 Einheiten und 2 Bildpunkte
        # Abstand zum Rahmen, damit keine Doppellinie entsteht
        lo = min(sl(0.82, 0, 1.0), sl(0.18, 0, 1.0))
        s += flaeche_r(0.35, lo, 17.5, 0.64, 7, w=FEIN)
        b = 0.48 * min(1.0, balken)
        if b > 0.01:
            f0 = min(sl(0.74 - b, 0, 1.0), sl(0.74, 0, 1.0))
            s += punkt_r(0.35, f0, 19.5, b, 3)
    if haken > 0.005:
        b = 0.62 * haken
        lo = min(sl(0.82 - b, 0, 1.0), sl(0.82, 0, 1.0))
        s += flaeche_r(0.35, lo, 15, b, 12, fill=SIG if gruen else FL, w=FEIN)
        if haken >= 0.85:
            s += strecke([(0.35, sl(0.68, 0, 1.0), 21.5), (0.35, sl(0.58, 0, 1.0), 17.5),
                          (0.35, sl(0.4, 0, 1.0), 25)], KANTE)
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
    s += oben(0.22, 0.18, h, 0.32, 0.19, w=1.5)
    return s, (0.75, 0.55), h


def regal(regel=True):
    """Regal mit drei Böden, offen zur hellen rechten Seite: Rückwand und Seiten als
    Bretter, Böden als Flächen. Je Boden eine Reihe Ordner mit Rückenschildern, bündig
    mit der Vorderkante; im mittleren Fach ist Platz frei."""
    s = brett(0, 0, 0, 2.06, 54)
    pts = [ip(0, 2.06, 0), ip(0.6, 2.06, 0), ip(0.6, 2.06, 54), ip(0, 2.06, 54)]
    for z in (0, 18, 36):
        s += oben(0, 0, z, 0.6, 2.06, w=KANTE)
        reihe = 1.4 if z == 18 else 1.75
        s += quader(0.12, 0.15, z, 0.48, reihe, 13, regel=regel, links=FL, kante=FEIN)
        k = 0.15
        while k + 0.35 <= 0.15 + reihe + 1e-9:
            if k > 0.16:
                s += strecke([(0.6, k, z), (0.6, k, z + 13)], 1.5)
            s += strecke([(0.6, k + 0.1, z + 8), (0.6, k + 0.25, z + 8)], FEIN)
            k += 0.35
    s += oben(0, 0, 54, 0.6, 2.06, w=KANTE)
    s += f'<polygon points="{P(pts)}" fill="url(#nz-raster)" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    s += stab((0.6, 0, 0), (0.6, 0, 54))
    return s, (0.6, 2.06), 54


def schrank(regel=True):
    """Schrank mit Sockel, zwei Türen, Griffen und Schlüsselloch."""
    s = quader(0, 0, 0, 0.7, 1.2, 50, regel=regel)
    s += strecke([(0.7, 0, 5), (0.7, 1.2, 5)], FEIN)
    s += strecke([(0.7, 0.6, 5), (0.7, 0.6, 50)], FEIN)
    s += strecke([(0.7, 0.42, 24), (0.7, 0.42, 31)], KANTE)
    s += strecke([(0.7, 0.78, 24), (0.7, 0.78, 31)], KANTE)
    s += punkt_r(0.7, 0.4, 17, 0.04, 3)
    return s, (0.7, 1.2), 50


def server(regel=True, aus=()):
    """Serverschrank mit drei Einschüben, je Lüftung und Leuchte (Tinte, nie grün).
    aus: Höhen z der Einschübe (6, 20, 34), deren Leuchte gerade aus ist (Lauf „lampen“)."""
    s = quader(0, 0, 0, 0.8, 0.8, 48, regel=regel)
    for z in (6, 20, 34):
        s += flaeche_r(0.8, 0.18, z, 0.44, 8, w=FEIN)
        s += strecke([(0.8, 0.5, z + 4), (0.8, 0.3, z + 4)], 1.5)
        if z not in aus:
            s += punkt_r(0.8, 0.54, z + 2.5, 0.05, 3)
    return s, (0.8, 0.8), 48


def haus(regel=True):
    """Satteldach mit First entlang l. Fenster mit Kreuz und Tür mit Klinke auf den
    hellen Flächen, nie auf dem Raster."""
    s = quader(0, 0, 0, 1.6, 2.0, 36, regel=regel)
    A = ip
    dach_l = [A(0, 0, 36), A(0.8, 0, 58), A(0.8, 2.0, 58), A(0, 2.0, 36)]
    dach_r = [A(0.8, 0, 58), A(1.6, 0, 36), A(1.6, 2.0, 36), A(0.8, 2.0, 58)]
    giebel = [A(0, 2.0, 36), A(0.8, 2.0, 58), A(1.6, 2.0, 36)]
    for pts, fill in ((dach_l, FL), (giebel, "url(#nz-raster)"), (dach_r, FL)):
        s += f'<polygon points="{P(pts)}" fill="{fill}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    s += flaeche_r(1.6, 0.8, 0, 0.4, 22, w=FEIN)
    s += strecke([(1.6, 0.88, 11), (1.6, 0.94, 11)], KANTE)
    for l in (0.2, 1.4):
        s += flaeche_r(1.6, l, 14, 0.4, 12, w=FEIN)
        s += strecke([(1.6, l + 0.2, 14), (1.6, l + 0.2, 26)], 1.5)
        s += strecke([(1.6, l, 20), (1.6, l + 0.4, 20)], 1.5)
    return s, (1.6, 2.0), 58


def baum(regel=True, wind=0.0):
    """Stamm als schmaler Körper (eckig), Krone rund, weil sie lebt. wind: 0 bis gut 1,
    die Krone neigt sich um den Fuß des Stamms nach rechts, bei 1 um WIND_GRAD."""
    s = quader(0.4, 0.4, 0, 0.2, 0.2, 30, regel=regel)
    x, y = ip(0.5, 0.5, 40)
    k = rund(x, y, 22 * SK, 20 * SK)
    k += (f'<path d="M{f(x - 10 * SK)},{f(y + 6 * SK)} Q{f(x - 4 * SK)},{f(y - 6 * SK)} {f(x + 8 * SK)},{f(y - 10 * SK)}" '
          f'fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round"/>')
    k += (f'<path d="M{f(x + 4 * SK)},{f(y + 12 * SK)} Q{f(x + 9 * SK)},{f(y + 6 * SK)} {f(x + 13 * SK)},{f(y + 4 * SK)}" '
          f'fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round"/>')
    grad = WIND_GRAD * wind
    if abs(grad) > 1e-4:
        bx, by = ip(0.5, 0.5, 0)
        k = f'<g transform="rotate({f(grad)} {f(bx)} {f(by)})">{k}</g>'
    return s + k, (1.0, 1.0), 62


def pflanze(regel=True):
    """Pflanze im eckigen Topf mit Rand; die Blätter sind rund, weil sie leben. Sie wachsen
    aus der Erde in der Mitte des Topfs und stehen vor seinem hinteren Rand."""
    s = quader(0.04, 0.04, 0, 0.52, 0.52, 10, regel=regel)
    s += quader(0, 0, 10, 0.6, 0.6, 5, regel=regel)
    s += oben(0.15, 0.15, 15, 0.3, 0.3, fill=PAPIER, w=1.5)
    x, y = ip(0.3, 0.3, 15)
    for dx, dy, rx, ry in ((-7, -6, 6, 9), (7, -7, 6, 9), (0, -10, 6, 11)):
        dx, dy, rx, ry = dx * SK, dy * SK, rx * SK, ry * SK
        s += rund(x + dx, y + dy, rx, ry)
        s += (f'<path d="M{f(x + dx)},{f(y + dy + ry - 2 * SK)} L{f(x + dx)},{f(y + dy - ry + 3 * SK)}" '
              f'stroke="{INK}" stroke-width="1.5" stroke-linecap="round"/>')
    return s, (0.6, 0.6), 36


def _staender(r, l0, l1, regel):
    """Zwei Beine mit Fuß quer zum Brett, für Tafel, Pinnwand und Kalender."""
    s = ""
    for l in (l0, l1):
        s += stab((r, l, 0), (r, l, 14)) + stab((r - 0.1, l, 0), (r + 0.18, l, 0))
    return s


def tafel(regel=True, zeilen=3.0, marker=0.0, gruen=False):
    """Tafel auf zwei Beinen mit Ablage. zeilen: 0 bis 3 geschriebene Zeilen; marker: 0
    bis 1, wie weit die mittlere Zeile markiert ist, grün hinter der Zeile oder als
    Rahmen in Tinte."""
    s = _staender(0.12, 0.1, 1.7, regel)
    s += brett(0.12, 0, 14, 1.8, 34)
    s += oben(0.12, 0.12, 14, 0.18, 1.56, w=FEIN)
    if marker > 0.005 and gruen:
        b = 1.08 * marker
        l0, l1 = sl(1.54 - b, 0, 1.8), sl(1.54, 0, 1.8)
        pts = [ip(0.12, l0, 29.5), ip(0.12, l1, 29.5), ip(0.12, l1, 36.5), ip(0.12, l0, 36.5)]
        s += f'<polygon points="{P(pts)}" fill="{SIG}"/>'
    s += zeilen_r(0.12, 1.5, ((40, 0.8), (33, 1.0), (26, 0.6)), zeilen, feld=(0, 1.8))
    if marker > 0.005 and not gruen:
        b = 1.12 * marker
        lo = min(sl(1.56 - b, 0, 1.8), sl(1.56, 0, 1.8))
        s += flaeche_r(0.12, lo, 29.5, b, 7, fill="none", w=FEIN)
    return s, (0.3, 1.8), 48


# ── Dinge für Figuren der Erklärvideos (Dezember 2026). Jedes kann als
#    Erkennungsding neben einer benannten Figur stehen; die Figur hält es nie.

def mappe(regel=True):
    """Berichtsmappe, aufrecht auf der Kante. Rücken zur hellen rechten Seite,
    darauf ein Titelfeld mit Zeile und das Gummiband."""
    s = quader(0, 0, 0, 0.14, 0.85, 26, regel=regel, links=FL)
    s += flaeche_r(0.14, 0.18, 12, 0.36, 9, w=FEIN)
    s += strecke([(0.14, 0.26, 16.5), (0.14, 0.46, 16.5)], 1.5)
    s += strecke([(0.14, 0.69, 0), (0.14, 0.69, 26)], 1.5)
    return s, (0.14, 0.85), 26


def klemmbrett(regel=True):
    """Klemmbrett mit Messbogen, aufrecht. Die Klemme sitzt oben und steht
    über die Kante; der Bogen zeigt einen Kopf und zwei Zeilen."""
    s = quader(0, 0, 0, 0.08, 0.75, 30, regel=regel, links=FL)
    s += flaeche_r(0.08, 0.18, 5, 0.39, 17, w=FEIN)
    z_ = lambda l: sl(l, 0.18, 0.57)        # Zeilen bleiben gespiegelt linksbündig
    s += strecke([(0.08, z_(0.5), 17.5), (0.08, z_(0.3), 17.5)], FEIN)
    for z, b in ((13, 0.26), (9, 0.2)):
        s += strecke([(0.08, z_(0.5), z), (0.08, z_(0.5 - b), z)], 1.5)
    s += quader(0.0, 0.25, 26, 0.14, 0.25, 6, regel=regel, links=FL, kante=FEIN)
    return s, (0.14, 0.75), 32


def koffer(regel=True):
    """Messkoffer: flacher Kasten mit Griff oben, Deckelfuge, zwei
    Verschlüssen und einem Schild auf der langen hellen Seite."""
    s = quader(0, 0, 0, 0.45, 1.0, 20, regel=regel)
    s += strecke([(0.45, 0, 14), (0.45, 1.0, 14)], FEIN)
    for l in (0.2, 0.8):
        s += strecke([(0.45, l, 11), (0.45, l, 17)], KANTE)
    s += flaeche_r(0.45, 0.36, 5, 0.28, 4, w=1.5)
    s += stab((0.22, 0.35, 20), (0.22, 0.35, 26), 2) + stab((0.22, 0.65, 20), (0.22, 0.65, 26), 2)
    s += stab((0.22, 0.35, 26), (0.22, 0.65, 26), 2)
    return s, (0.45, 1.0), 26


def pinnwand(regel=True):
    """Pinnwand auf zwei Beinen. Die Zettel liegen mit Luft nebeneinander, jeder mit
    einer Zeile und einer Nadel in Tinte."""
    s = _staender(0.12, 0.1, 1.7, regel)
    s += brett(0.12, 0, 14, 1.8, 36)
    for l, z, b, h in ((0.18, 34, 0.4, 11), (0.78, 35, 0.38, 10), (1.36, 34, 0.26, 10),
                       (0.3, 19, 0.5, 10), (1.0, 20, 0.5, 9)):
        s += flaeche_r(0.12, l, z, b, h, w=1.5)
        s += strecke([(0.12, l + b - 0.08, z + h - 5), (0.12, l + 0.1, z + h - 5)], 1.5)
        s += punkt_r(0.12, l + b / 2 - 0.025, z + h - 1.5, 0.05, 3)
    return s, (0.3, 1.8), 50


def kuehlschrank(regel=True):
    """Kühlschrank mit Sockel, Gefrierfach, Griffen und einem Zettel an der Tür,
    gehalten von einem Magneten."""
    s = quader(0, 0, 0, 0.8, 0.85, 64, regel=regel)
    s += strecke([(0.8, 0, 5), (0.8, 0.85, 5)], FEIN)
    s += strecke([(0.8, 0, 46), (0.8, 0.85, 46)], FEIN)
    s += strecke([(0.8, 0.18, 50), (0.8, 0.18, 60)], KANTE)
    s += strecke([(0.8, 0.18, 28), (0.8, 0.18, 42)], KANTE)
    s += flaeche_r(0.8, 0.36, 21, 0.34, 15, w=1.5)
    z_ = lambda l: sl(l, 0.36, 0.7)         # Zeilen des Zettels bleiben linksbündig
    s += strecke([(0.8, z_(0.62), 31), (0.8, z_(0.42), 31)], 1.5)
    s += strecke([(0.8, z_(0.62), 26), (0.8, z_(0.48), 26)], 1.5)
    s += punkt_r(0.8, 0.5, 34.5, 0.06, 3)
    return s, (0.8, 0.85), 64


def theke(regel=True):
    """Küchenzeile an der linken Wand: Unterschränke mit Arbeitsplatte, Spüle mit Hahn
    und Wasserkocher; die Fronten zeigen nach rechts vorn."""
    a, b, h = 0.7, 2.4, 30
    s = quader(0, 0, 0, a, b, h - 5, regel=regel)
    s += quader(0, 0, h - 5, a, b, 5, regel=regel)
    s += strecke([(a, 0, 5), (a, b, 5)], FEIN)
    for k in (0.8, 1.6):
        s += strecke([(a, k, 5), (a, k, h - 5)], FEIN)
    for l0 in (0.0, 0.8, 1.6):
        s += strecke([(a, l0 + 0.22, h - 11), (a, l0 + 0.58, h - 11)], KANTE)
    s += oben(0.2, 0.25, h, 0.3, 0.55, fill="url(#nz-raster)", w=FEIN)
    s += strecke([(0.08, 0.52, h), (0.08, 0.52, h + 10), (0.3, 0.52, h + 10)], FEIN)
    s += quader(0.2, 1.75, h, 0.3, 0.3, 14, regel=regel)
    s += strecke([(0.5, 1.9, h + 10), (0.6, 1.9, h + 6)], FEIN)
    return s, (a, b), h + 14


def laterne(regel=True):
    """Straßenlaterne: Sockel, ein Pfosten als Körper (kein Haarstrich: er trägt die Leuchte
    sichtbar), Leuchte mit Glas und Sprosse, darüber ein spitzes Dach."""
    s = quader(0.3, 0.3, 0, 0.4, 0.4, 8, regel=regel)
    s += quader(0.4, 0.4, 8, 0.2, 0.2, 72, regel=regel)
    s += quader(0.28, 0.28, 80, 0.44, 0.44, 13, regel=regel)
    s += strecke([(0.72, 0.5, 80), (0.72, 0.5, 93)], 1.5)
    spitze = ip(0.5, 0.5, 102)
    for pts, fill in (([ip(0.24, 0.76, 93), ip(0.76, 0.76, 93), spitze], links_fuellung(20, regel)),
                      ([ip(0.76, 0.24, 93), ip(0.76, 0.76, 93), spitze], FL)):
        s += f'<polygon points="{P(pts)}" fill="{fill}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    return s, (1.0, 1.0), 102


def bank(regel=True):
    """Parkbank entlang l: Sitz und Lehne als Bretter mit Fugen, Lehne hinten (−r); wer
    sitzt, blickt nach rechts vorn."""
    s = ""
    for l in (0.15, 1.65):
        s += stab((0.55, l, 0), (0.55, l, 14)) + stab((0.08, l, 0), (0.08, l, 34))
    s += quader(0, 0, 14, 0.66, 1.9, 3, regel=regel)
    for r in (0.22, 0.44):
        s += strecke([(r, 0.02, 17), (r, 1.88, 17)], 1.5)
    s += brett(0.03, 0, 23, 1.9, 12)
    s += strecke([(0.03, 0, 29), (0.03, 1.9, 29)], 1.5)
    return s, (0.7, 1.9), 35


# ── Dinge aus dem Gesamtinventar der Serien (21. 12. 2026): was in mehreren Serien
#    vorkommt und noch fehlte. Allgemeine Vorlagen, keiner Serie zugeordnet.

def _zeiger(r, l, z, laenge, phi, w):
    """Ein Zeiger auf einer Fläche r = konst. vom Punkt (l, z), Winkel phi im
    Uhrzeigersinn von oben; die rechte Seite des Zifferblatts liegt bei kleinerem l."""
    ul = (-1 if SPIEGEL else 1) * laenge / UNIT_Z      # gespiegelt liegt rechts das größere l
    return strecke([(r, l, z), (r, l - ul * math.sin(phi), z + laenge * math.cos(phi))], w)


def uhr(regel=True, zeit=10.0, sekunde=None):
    """Wanduhr, eckig: Brett mit Zifferblatt nach rechts vorn, vier Striche für 12, 3,
    6, 9 und zwei Zeiger. Hängt an der linken Wand eines Raums (z um 60).
    zeit: 0 bis 12 Stunden; im Wechsel läuft der große Zeiger einmal je Stunde herum.
    sekunde: 0 bis 59, ein dünner Sekundenzeiger (Lauf „sekunde“); ohne ihn keiner."""
    a, b, h = 0.1, 0.8, 22
    s = quader(0, 0, 0, a, b, h, regel=regel, links=FL)
    lc, zc = 0.4, 11
    for k in range(4):
        phi = k * math.pi / 2
        s += strecke([(a, lc - 5.5 / UNIT_Z * math.sin(phi), zc + 5.5 * math.cos(phi)),
                      (a, lc - 7.5 / UNIT_Z * math.sin(phi), zc + 7.5 * math.cos(phi))], 1.5)
    s += _zeiger(a, lc, zc, 4, zeit / 12 * 2 * math.pi, KANTE)
    s += _zeiger(a, lc, zc, 6.5, (zeit % 1) * 2 * math.pi, FEIN)
    if sekunde is not None:
        s += _zeiger(a, lc, zc, 7, sekunde / 60 * 2 * math.pi, 1.5)
    return s, (a, b), h


def drucker(regel=True, blatt=0.0, gruen=False):
    """Drucker: Kasten mit Papierfach unten vorn, oben der Schlitz. blatt: 0 bis 1, ein Blatt
    steigt aus dem Schlitz (wie der Brief im Postfach); grün als Motiv."""
    a, b, h = 0.8, 1.0, 18
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += flaeche_r(a, 0.18, 0, 0.64, 9, w=FEIN)
    s += strecke([(a, 0.42, 4.5), (a, 0.58, 4.5)], KANTE)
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
    an der linken Wand, und ragt hinten heraus; die helle Seite zeigt Lüftung und Buchse."""
    s = quader(0, 0.25, 2, 0.2, 0.3, 7, regel=regel, kante=FEIN)
    s += quader(0.2, 0, 0, 0.6, 0.8, 11, regel=regel)
    for l in (0.18, 0.36):
        s += strecke([(0.8, l, 3), (0.8, l, 8)], 1.5)
    s += punkt_r(0.8, 0.55, 4, 0.1, 3)
    s += oben(0.38, 0.42, 11, 0.2, 0.18, w=1.5)
    return s, (0.8, 0.8), 11


def leinwand(regel=True, zeilen=3.0):
    """Leinwand auf dem Dreibein, die Fläche zeigt nach rechts vorn; oben der Kasten,
    in den sie sich rollt. zeilen: 0 bis 3, das Bild des Beamers wie auf der Tafel."""
    s = ""
    for p in ((0.0, 0.6), (0.02, 1.3), (0.4, 0.95)):
        s += stab((0.16, 0.95, 14), (p[0], p[1], 0), FEIN)
    s += stab((0.16, 0.95, 14), (0.16, 0.95, 24))
    s += brett(0.16, 0.06, 24, 1.78, 38)
    s += zeilen_r(0.16, 1.54, ((53, 0.9), (46, 1.1), (39, 0.7)), zeilen, feld=(0.06, 1.84))
    s += quader(0.02, 0, 62, 0.14, 1.9, 5, regel=regel)
    return s, (0.4, 1.9), 67


def messgeraet(regel=True):
    """Messgerät: aufrechter Kasten mit Anzeige und zwei Tasten, ohne Linse und ohne
    Mikrofonöffnung. Steht auf dem Tisch (z = 24)."""
    a, b, h = 0.25, 0.5, 24
    s = quader(0, 0, 0, a, b, h, regel=regel, links=FL)
    s += flaeche_r(a, 0.15, 12, 0.2, 8, w=FEIN)
    s += strecke([(a, 0.2, 16), (a, 0.3, 16)], KANTE)
    s += punkt_r(a, 0.17, 5, 0.05, 3) + punkt_r(a, 0.28, 5, 0.05, 3)
    return s, (a, b), h


def papierkorb(regel=True):
    """Papierkorb aus Draht, offen: innen im Raster, Stäbe als feine Linien, ein Blatt
    ragt heraus."""
    a, b, h = 0.5, 0.5, 16
    s = quader(0, 0, 0, a, b, h, oben="url(#nz-raster)", regel=regel)
    for l in (0.17, 0.33):
        s += strecke([(a, l, 0), (a, l, h)], 1.5)
    pts = [ip(0.22, 0.14, h), ip(0.22, 0.34, h), ip(0.16, 0.38, h + 9), ip(0.16, 0.18, h + 9)]
    s += f'<polygon points="{P(pts)}" fill="{FL}" stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>'
    return s, (a, b), h + 9


def tasse(regel=True):
    """Kaffeetasse, eckig wie das Zeichen, innen Kaffee im Raster, der Henkel steht nach
    links hinaus. Steht auf dem Tisch (z = 24)."""
    s = quader(0, 0, 0, 0.36, 0.36, 11, oben="url(#nz-raster)", regel=regel, links=FL)
    s += strecke([(0.1, 0.36, 9.5), (0.1, 0.62, 9.5), (0.1, 0.62, 2.5), (0.1, 0.36, 2.5)], FEIN)
    return s, (0.36, 0.62), 11


def glas(regel=True, etikett=1.0, gruen=False):
    """Einmachglas mit Deckel. etikett: 0 bis 1, das Etikett wächst von links über die
    helle Seite, die Zeile steht, wenn es klebt; grün als Motiv. Ein Glas ohne
    Etikett steht für Daten ohne Beschreibung."""
    a, b, h = 0.5, 0.5, 19
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += quader(0, 0, h, a, b, 5, regel=regel, links=FL)
    if etikett > 0.005:
        w = 0.16 * etikett
        lo = min(sl(0.33 - w, 0, b), sl(0.33, 0, b))      # wächst auch gespiegelt von links
        s += flaeche_r(a, lo, 5, w, 9, fill=SIG if gruen else FL, w=FEIN)
        if etikett >= 0.85:
            s += strecke([(a, sl(0.29, 0, b), 9.5), (a, sl(0.21, 0, b), 9.5)], 1.5)
    return s, (a, b), h + 5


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
    Galgen nach rechts vorn, der Kopf eckig mit Gitter."""
    s = ""
    for p in ((0.0, 0.3), (0.45, 0.05), (0.45, 0.55)):
        s += stab((0.3, 0.3, 8), (p[0], p[1], 0), FEIN)
    s += stab((0.3, 0.3, 0), (0.3, 0.3, 50))
    s += stab((0.3, 0.3, 50), (0.5, 0.3, 54), FEIN)
    s += quader(0.46, 0.2, 50, 0.22, 0.2, 11, regel=regel, links=FL, kante=FEIN)
    s += strecke([(0.68, 0.2, 55.5), (0.68, 0.4, 55.5)], 1.5)
    return s, (0.68, 0.6), 61


def buch(regel=True):
    """Buch, geschlossen und liegend: der Schnitt zeigt nach rechts vorn, oben das
    Titelfeld, das Lesezeichen hängt über den Schnitt."""
    a, b, h = 0.75, 0.55, 9
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += oben(0.22, 0.18, h, 0.3, 0.19, w=1.5)
    s += strecke([(a, 0.24, h), (a, 0.24, 2)], FEIN)
    return s, (a, b), h


def werkbank(regel=True):
    """Werkbank: starke Platte auf vier Beinen, Ablage darunter, Schraubstock vorn
    rechts und eine Werkzeugwand hinten mit Hammer und Schraubendreher."""
    s = brett(0.06, 0, 22, 2.0, 30)
    s += strecke([(0.06, 1.55, 31), (0.06, 1.55, 42)], FEIN)
    s += flaeche_r(0.06, 1.42, 42, 0.26, 5, w=1.5)
    s += strecke([(0.06, 0.9, 31), (0.06, 0.9, 40)], FEIN) + strecke([(0.06, 0.9, 40), (0.06, 0.9, 46)], KANTE)
    s += stab((0.06, 0.4, 31), (0.06, 0.4, 46), FEIN)
    for r, l in ((0.12, 1.9), (0.12, 0.1)):
        s += stab((r, l, 0), (r, l, 22))
    s += quader(0.12, 0.1, 6, 0.66, 1.8, 2, regel=regel)
    s += stab((0.78, 1.9, 0), (0.78, 1.9, 22))
    s += quader(0.06, 0, 22, 0.84, 2.0, 5, regel=regel)
    s += stab((0.78, 0.1, 0), (0.78, 0.1, 22))
    s += quader(0.64, 0.18, 27, 0.26, 0.3, 6, regel=regel, kante=FEIN)
    s += stab((0.9, 0.33, 29.5), (0.95, 0.33, 29.5), FEIN) + strecke([(0.95, 0.24, 29.5), (0.95, 0.42, 29.5)], FEIN)
    return s, (0.95, 2.0), 52


def fahrrad(regel=True):
    """Fahrrad entlang l (Lenker vorn links unten), runde Räder mit Speichen, der Rahmen
    als Linien auf der Fläche r = 0,15."""
    r, k = 0.15, 1.3
    L = lambda l: 0.05 + k * (l - 0.04)
    hv, hh = L(0.45), L(1.55)
    s = rad_r(r, hv, 11 * k, 11 * k, speichen=3) + rad_r(r, hh, 11 * k, 11 * k, speichen=3)
    S, H = (1.22, 29), (0.62, 31)
    for p0, p1 in (((1.55, 11), (1.05, 11)), ((1.05, 11), S), (S, (1.55, 11)),
                   ((1.2, 25), (0.6, 26)), ((1.05, 11), (0.6, 24)), ((0.6, 24), (0.45, 11)), ((0.6, 24), H)):
        s += stab((r, L(p0[0]), p0[1] * k), (r, L(p1[0]), p1[1] * k), FEIN)
    s += kreis_r(r, L(1.05), 11 * k, 3.2, w=0, fill=INK)
    s += oben(0.04, L(1.2), S[1] * k + 2, 0.22, 0.34, w=FEIN)
    s += stab((0.0, L(H[0]), H[1] * k), (0.3, L(H[0]), H[1] * k), FEIN)
    return s, (0.3, L(1.96) + 0.05), 34 * k + 4


def bus(regel=True):
    """Kleinbus der Ferienfahrt, ohne Herstellermerkmal: lang entlang l, die Fahrt geht
    nach links unten (+l). Fenster und Tür auf der hellen Seite, die Scheibe schräg,
    runde Räder. Höher als die Figur, damit sie einsteigen kann."""
    a, z0, oben_z = 1.1, 10, 66
    s = quader(0.05, 0.05, z0, a - 0.05, 2.75, oben_z - z0, regel=regel)
    s += quader(0.05, 2.8, z0, a - 0.05, 0.5, 22, regel=regel)
    scheibe = [ip(0.05, 2.8, oben_z), ip(a, 2.8, oben_z), ip(a, 3.05, z0 + 22), ip(0.05, 3.05, z0 + 22)]
    seite = [ip(a, 2.8, oben_z), ip(a, 3.05, z0 + 22), ip(a, 2.8, z0 + 22)]
    for pts in (scheibe, seite):
        s += f'<polygon points="{P(pts)}" fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    for l in (0.25, 0.83, 1.41):
        s += flaeche_r(a, l, 38, 0.42, 20, w=FEIN)
    s += flaeche_r(a, 2.0, z0, 0.45, 50, w=FEIN)
    s += flaeche_r(a, 2.15, 38, 0.17, 17, w=1.5)
    s += strecke([(a, 2.16, 30), (a, 2.28, 30)], KANTE)
    s += strecke([(a, 0.05, 28), (a, 2.0, 28)], 1.5) + strecke([(a, 2.45, 28), (a, 2.8, 28)], 1.5)
    for lw in (0.6, 2.65):
        s += rad_r(a, lw, 10, 10)
    return s, (a, 3.3), oben_z


def karton(regel=True):
    """Umzugskarton, zugeklebt: Klebeband über die Deckelfuge und die helle Seite herab,
    das Griffloch und eine Zeile für die Aufschrift."""
    s = quader(0, 0, 0, 0.9, 0.7, 26, regel=regel)
    s += strecke([(0, 0.35, 26), (0.9, 0.35, 26), (0.9, 0.35, 17)], FEIN)
    s += punkt_r(0.9, 0.24, 19, 0.06, 4)
    s += strecke([(0.9, 0.12, 8), (0.9, 0.52, 8)], 1.5)
    return s, (0.9, 0.7), 26


def ordner(regel=True):
    """Ein Ordner, aufrecht, Rücken zur hellen Seite: Rückenschild als Band mit Zeile,
    darunter das Griffloch in Tinte."""
    s = quader(0, 0, 0, 0.6, 0.24, 32, regel=regel, links=FL)
    s += strecke([(0.6, 0, 26), (0.6, 0.24, 26)], 1.5) + strecke([(0.6, 0, 16), (0.6, 0.24, 16)], 1.5)
    s += strecke([(0.6, 0.06, 21), (0.6, 0.18, 21)], 1.5)
    s += punkt_r(0.6, 0.09, 6, 0.06, 4)
    return s, (0.6, 0.24), 32


def tasche(regel=True):
    """Aktentasche: Körper mit Klappe, Schloss an der Klappe und Griff."""
    s = quader(0, 0, 0, 0.28, 0.95, 20, regel=regel, links=FL)
    s += strecke([(0.28, 0, 13), (0.28, 0.95, 13)], FEIN)
    s += flaeche_r(0.28, 0.4, 8, 0.15, 5, w=1.5)
    s += stab((0.14, 0.3, 20), (0.14, 0.3, 25), 2) + stab((0.14, 0.65, 20), (0.14, 0.65, 25), 2)
    s += stab((0.14, 0.3, 25), (0.14, 0.65, 25), 2)
    return s, (0.28, 0.95), 25


def werkzeugkiste(regel=True):
    """Werkzeugkiste mit Bügel, Deckelfuge, Verschluss und einem
    Schraubendreher, der oben aus dem Fach ragt."""
    s = quader(0, 0, 0, 0.5, 1.0, 15, regel=regel)
    s += strecke([(0.5, 0, 10), (0.5, 1.0, 10)], FEIN)
    s += punkt_r(0.5, 0.46, 6, 0.08, 4)
    s += stab((0.25, 0.15, 15), (0.25, 0.15, 25), 2) + stab((0.25, 0.85, 15), (0.25, 0.85, 25), 2)
    s += stab((0.25, 0.15, 25), (0.25, 0.85, 25), 2)
    s += stab((0.15, 0.3, 15), (0.15, 0.35, 21), FEIN) + stab((0.15, 0.35, 21), (0.15, 0.38, 25), KANTE)
    return s, (0.5, 1.0), 25


def _rohr(l, z, regel):
    """Ein Rohr des Fernglases entlang r: Okular hinten schmal, Gehäuse, vorn das
    Objektiv rund wie ein Rad (Fassung in Tinte, Glas weiß)."""
    s = quader(0.02, l + 0.07, z + 2, 0.2, 0.22, 9, regel=regel, links=FL, kante=FEIN)
    s += quader(0.22, l, z, 0.72, 0.36, 13, regel=regel, links=FL, kante=FEIN)
    s += kreis_r(0.94, l + 0.18, z + 6.5, 5.2, w=0, fill=INK)
    s += kreis_r(0.94, l + 0.18, z + 6.5, 3.4, w=0)
    return s


def fernglas(regel=True):
    """Fernglas auf einem Dreibein, Blick nach rechts vorn: zwei Rohre mit Okular
    hinten und rundem Objektiv vorn, dazwischen die Brücke in Tinte (neu gezeichnet am
    21. 12. 2026, vorher zwei Kästen ohne Linsen)."""
    s = ""
    for p in ((0.15, 0.7), (0.75, 0.15), (0.8, 0.8)):
        s += stab((p[0], p[1], 0), (0.5, 0.42, 36), 2)
    s += stab((0.5, 0.42, 36), (0.5, 0.42, 42), 3)
    s += _rohr(0.0, 42, regel)
    s += quader(0.4, 0.36, 45, 0.3, 0.12, 8, regel=regel, links=INK, kante=1.5)
    s += _rohr(0.48, 42, regel)
    return s, (0.94, 0.84), 55


def pult(regel=True):
    """Rednerpult: Sockel, schlanker Korpus mit Zeile vorn, Auflage mit Überstand,
    Mikrofon am Schwanenhals zur Rednerseite."""
    s = quader(0, 0, 0, 0.76, 0.85, 5, regel=regel)
    s += quader(0.2, 0.2, 5, 0.36, 0.45, 32, regel=regel)
    s += strecke([(0.56, 0.55, 27), (0.56, 0.3, 27)], 1.5)
    s += quader(0, 0, 37, 0.76, 0.85, 5, regel=regel)
    # Mikrofon: kurzer Hals mitten auf der Auflage, der Kopf in Tinte (klein genug dafür); es
    # bleibt über der Auflage, damit es vor nichts anderem im Raum steht
    s += strecke([(0.38, 0.42, 42), (0.38, 0.42, 51)], 2.5)
    s += quader(0.32, 0.36, 50, 0.12, 0.12, 7, oben=INK, rechts=INK, links=INK, regel=regel, schmal=False)
    return s, (0.76, 0.85), 57


def telefon(regel=True):
    """Tischtelefon auf einem Beistelltisch: Hörer quer auf der Gabel, bündig mit dem
    Gehäuse, die Schnur als Linie über die Tischkante."""
    s = ""
    for r, l in ((0.08, 0.62), (0.08, 0.08), (0.62, 0.08)):
        s += stab((r, l, 0), (r, l, 24))
    s += quader(0, 0, 24, 0.7, 0.7, 3, regel=regel)
    s += stab((0.62, 0.62, 0), (0.62, 0.62, 24))
    s += quader(0.08, 0.08, 27, 0.44, 0.44, 5, regel=regel, links=FL, kante=FEIN)
    s += quader(0.08, 0.08, 32, 0.18, 0.44, 5, regel=regel, links=FL, kante=FEIN)
    s += oben(0.33, 0.2, 32, 0.12, 0.2, fill=INK, w=0)
    s += strecke([(0.52, 0.4, 29), (0.7, 0.5, 27), (0.72, 0.6, 18)], 1.5)
    return s, (0.7, 0.7), 37


def kalender(regel=True):
    """Wandkalender auf dem Ständer: Ringe oben, Kopf, Raster der Tage, ein Tag
    angekreuzt (die grüne Stelle eines Bildes kann dort liegen)."""
    s = _staender(0.12, 0.2, 1.2, regel)
    s += brett(0.12, 0, 14, 1.4, 38)
    s += flaeche_r(0.12, 0.18, 19, 1.04, 22, w=FEIN)
    s += strecke([(0.12, 1.0, 46), (0.12, 0.4, 46)], KANTE)
    for l in (0.44, 0.7, 0.96):
        s += strecke([(0.12, l, 19), (0.12, l, 41)], 1.5)
    for z in (26.33, 33.67):
        s += strecke([(0.12, 0.18, z), (0.12, 1.22, z)], 1.5)
    s += strecke([(0.12, 0.74, 28), (0.12, 0.92, 32)], FEIN) + strecke([(0.12, 0.74, 32), (0.12, 0.92, 28)], FEIN)
    for l in (0.3, 0.7, 1.1):
        s += stab((0.12, l, 49), (0.12, l, 55), 2)
    return s, (0.3, 1.4), 55


def waage(regel=True):
    """Balkenwaage: Sockel, Säule, Balken quer zum Blick, zwei Schalen an
    je zwei Linien. Sie steht im Gleichgewicht."""
    s = quader(0.3, 0.3, 0, 0.5, 0.5, 5, regel=regel)
    s += stab((0.55, 0.55, 5), (0.55, 0.55, 46), 3)
    s += stab((0.55, -0.15, 46), (0.55, 1.25, 46), 3)
    for l in (-0.15, 1.25):
        s += stab((0.55, l, 46), (0.45, l + 0.1, 26), 1.5) + stab((0.55, l, 46), (0.65, l - 0.1, 26), 1.5)
        s += quader(0.4, l - 0.15, 21, 0.3, 0.3, 5, regel=regel)
    s += quader(0.5, 0.5, 45, 0.1, 0.1, 5, regel=regel, links=FL, kante=FEIN)
    return s, (1.0, 1.4), 50


def karteikasten(regel=True, karten=1.0, gezogen=0.0):
    """Karteikasten, offen: innen im Raster, Karten ragen oben heraus, je eine mit
    Reiter; vorn eine Zeile für die Aufschrift und der Griff. karten: 0 bis 1, wie weit die Karten
    aus dem Kasten ragen (0 leer); gezogen: 0 bis 1, die mittlere Karte steigt."""
    s = quader(0, 0, 0, 0.7, 0.7, 18, oben="url(#nz-raster)", regel=regel)
    for i, r in enumerate((0.16, 0.33, 0.5)):
        hoch = 12 * karten + (16 * gezogen if i == 1 else 0)   # Karte 8 und Reiter 4 über dem Rand
        if hoch < 0.05:
            continue
        oben_z = 18 + hoch
        kz = max(18, oben_z - 4)
        if kz > 18:
            pts = [ip(r, 0.1, 18), ip(r, 0.6, 18), ip(r, 0.6, kz), ip(r, 0.1, kz)]
            s += f'<polygon points="{P(pts)}" fill="{FL}" stroke="{INK}" stroke-width="1.5" stroke-linejoin="miter"/>'
        tl = 0.12 + 0.17 * i
        reiter = [ip(r, tl, kz), ip(r, tl + 0.15, kz), ip(r, tl + 0.15, oben_z), ip(r, tl, oben_z)]
        s += f'<polygon points="{P(reiter)}" fill="{FL}" stroke="{INK}" stroke-width="1.5" stroke-linejoin="miter"/>'
    s += strecke([(0.7, 0.45, 11), (0.7, 0.25, 11)], 1.5)
    s += strecke([(0.7, 0.27, 5), (0.7, 0.43, 5)], KANTE)
    return s, (0.7, 0.7), 30 + 16 * gezogen


# ── Dinge für Feld und Hof (Dezember 2026): Feldbuch, Traktor, Wetterstation,
#    Zaun, Postfach, Nest. Allgemeine Vorlagen, keiner Serie zugeordnet.

def feldbuch(regel=True, zeilen=3.0):
    """Feldbuch, aufgeschlagen und flach liegend, mit Stift daneben. Die
    rechte Seite trägt Zeilen; zeilen: 0 bis 3, jede wird von links nach
    rechts geschrieben. Steht meist auf einem Tisch (z = 24)."""
    s = quader(0, 0, 0, 1.05, 0.8, 3, regel=regel)
    s += strecke([(0.525, 0, 3), (0.525, 0.8, 3)], FEIN)
    for i, (l, b) in enumerate(((0.18, 0.36), (0.36, 0.28), (0.54, 0.32))):
        a = anteil(zeilen, i)
        if a > 0.005:
            s += strecke([(sl(0.64, 0.525, 1.05), l, 3), (sl(0.64 + b * a, 0.525, 1.05), l, 3)], 1.5)
    s += stab((1.13, 0.12, 0), (1.25, 0.62, 0), 2)
    return s, (1.25, 0.8), 3


def traktor(regel=True):
    """Traktor in Fahrtrichtung l (Haube vorn links unten), die lange Seite zur
    hellen rechten Seite. Kabine mit Fenster, Haube mit Lüftung und Auspuff, je Seite
    ein großes Hinterrad mit Felge und ein kleines Vorderrad, alle rund; die Räder der
    fernen Seite stehen hinter dem Körper, das vordere schaut unter der Haube hervor."""
    s = rad_r(0.0, 0.45, 15, 15) + rad_r(0.0, 1.62, 8, 8)
    s += quader(0.05, 0.05, 10, 0.7, 0.8, 34, regel=regel)
    s += flaeche_r(0.75, 0.23, 27, 0.44, 11, w=FEIN)
    s += quader(0.2, 0.85, 10, 0.35, 1.05, 14, regel=regel)
    s += strecke([(0.55, 1.2, 15), (0.55, 1.2, 19)], 1.5) + strecke([(0.55, 1.4, 15), (0.55, 1.4, 19)], 1.5)
    s += stab((0.37, 1.2, 24), (0.37, 1.2, 34), 3)
    s += rad_r(0.8, 0.45, 15, 15)
    s += rad_r(0.75, 1.62, 8, 8)
    return s, (0.8, 1.92), 44


def wetterstation(regel=True):
    """Wetterstation: Mast, Wetterhütte mit Lamellen auf der hellen Seite und Dach mit
    Überstand, oben die Windfahne als Pfeil entlang r, Spitze vorn, Fahne hinten
    (verfeinert am 21. 12. 2026: ohne Wolke und Schalenkreuz, die klein wie ein Molekül
    wirkten; Wolken bringt die Stimmung, ORTE.md)."""
    s = stab((0.4, 0.3, 0), (0.4, 0.3, 74), KANTE)
    s += quader(0.48, 0.1, 30, 0.42, 0.42, 20, regel=regel)
    for z in (35, 40, 45):
        s += strecke([(0.9, 0.15, z), (0.9, 0.47, z)], 1.5)
    s += quader(0.43, 0.05, 50, 0.52, 0.52, 3, regel=regel, links=INK, kante=FEIN)
    s += flaeche_l(0.0, 0.3, 74, 0.24, 11, w=FEIN)
    s += stab((0.0, 0.3, 79.5), (0.82, 0.3, 79.5), 2)
    a, b, c = ip(1.0, 0.3, 79.5), ip(0.8, 0.3, 85.5), ip(0.8, 0.3, 73.5)
    s += f'<polygon points="{P([a, b, c])}" fill="{INK}"/>'
    s += stab((0.4, 0.3, 74), (0.4, 0.3, 79.5), 2)
    return s, (1.0, 0.62), 86


def pegel(regel=True):
    """Pegellatte: ein schmales Brett, die breite weiße Seite zeigt nach rechts vorn,
    darauf die Skala als feine Striche (2), jeder zweite lang. Steht im Wasser einer
    Rinne (ORTE.md) oder am Ufer."""
    a, b, h = 0.08, 0.4, 56
    s = quader(0, 0, 0, a, b, h, regel=regel, links=INK)
    for k in range(1, 10):
        z = k * 5.6
        lang = b - 0.12 if k % 2 == 0 else b / 2
        s += strecke([(a, 0, z), (a, lang, z)], FEIN)
    return s, (a, b), h


def zaun(regel=True):
    """Weidezaun entlang l: fünf Pfosten und zwei Latten, alles dünn und
    deshalb Linie."""
    s = ""
    for i in range(5):
        l = 0.1 + i * 0.6
        s += stab((0.1, l, 0), (0.1, l, 24))
    for z in (9, 19):
        s += stab((0.1, 0.0, z), (0.1, 2.6, z), FEIN)
    return s, (0.2, 2.6), 24


def postfach(regel=True, brief=0.0, gruen=False):
    """Postfachanlage: Kasten auf zwei Beinen, auf der hellen Seite zwei mal
    zwei Fächer mit gemeinsamen Linien, jedes mit Namenszeile, oben der Schlitz.
    brief: 0 bis 1, ein Brief steigt aus dem Schlitz; grün, wenn das Postfach
    Motiv der Einstellung ist."""
    s = stab((0.3, 0.15, 0), (0.3, 0.15, 12)) + stab((0.3, 0.85, 0), (0.3, 0.85, 12))
    s += quader(0, 0, 12, 0.6, 1.0, 40, regel=regel)
    s += flaeche_r(0.6, 0.18, 17, 0.64, 30, w=FEIN)
    s += strecke([(0.6, 0.5, 17), (0.6, 0.5, 47)], FEIN) + strecke([(0.6, 0.18, 32), (0.6, 0.82, 32)], FEIN)
    for l in (0.26, 0.58):
        for z in (27, 42):
            s += strecke([(0.6, l + 0.16, z), (0.6, l, z)], 1.5)
    s += strecke([(0.3, 0.6, 52), (0.3, 0.84, 52)], FEIN)
    if brief > 0.005:
        h = 10 * brief
        pts = [ip(0.3, 0.62, 52), ip(0.3, 0.82, 52), ip(0.3, 0.82, 52 + h), ip(0.3, 0.62, 52 + h)]
        s += (f'<polygon points="{P(pts)}" fill="{SIG if gruen else FL}" stroke="{INK}" '
              f'stroke-width="{f(FEIN)}" stroke-linejoin="miter"/>')
    return s, (0.6, 1.0), 52 + 10 * brief


def nest(regel=True, eier=3.0):
    """Bodennest: flacher eckiger Ring aus Halmen (schräge feine Striche auf der hellen
    Seite), die Mulde im Raster, darin ovale Eier. Eier sind rund: In ihnen wächst
    Leben (entschieden am 17. 12. 2026). eier: 0 bis 3."""
    s = quader(0, 0, 0, 0.9, 0.9, 8, regel=regel)
    s += oben(0.2, 0.2, 8, 0.5, 0.5, fill="url(#nz-raster)", w=FEIN)
    for l in (0.12, 0.45):
        s += strecke([(0.9, l, 2.5), (0.9, l + 0.22, 5.5)], 1.5)
    for i, (r, l) in enumerate(((0.38, 0.4), (0.56, 0.44), (0.42, 0.6))):
        a = anteil(eier, i)
        if a > 0.005:
            x, y = ip(r, l, 8)
            rx, ry = 3.6 * SK * a, 4.8 * SK * a
            s += rund(x, y - ry + 1.5 * SK * a, rx, ry)
    return s, (0.9, 0.9), 20


# ── Dinge für Vorspann und Abspann der Erklärfilme (21. 12. 2026). Jedes hat einen
#    Zustand, der die Pointe trägt; der Wechsel läuft auf der Hauskurve in 500 ms.

def _streifen(r, l0, l1, z, h, schraeg, w=0.16, abstand=0.38):
    """Schräge Streifen in Tinte auf einer Leiste der Fläche r = konst., zwischen l0 und
    l1 (l0 < l1), von z bis z + h. Ein Streifen ist ein Band, kein Umriss; an den Enden
    der Leiste wird er beschnitten. schraeg: Versatz entlang l von unten nach oben."""
    s = ""
    l = l0 + 0.12
    while l + w <= l1 - 0.06:
        a0, a1 = l, l + w
        b0, b1 = max(l0, min(l1, a0 - schraeg)), max(l0, min(l1, a1 - schraeg))
        pts = [ip(r, a0, z), ip(r, a1, z), ip(r, b1, z + h), ip(r, b0, z + h)]
        s += f'<polygon points="{P(pts)}" fill="{INK}"/>'
        l += abstand
    return s


def klappe(regel=True, klappe=0.0, zeilen=3.0):
    """Filmklappe auf zwei Beinen: das Brett mit drei Zeilen, darüber zwei Leisten
    mit schrägen Streifen. klappe: 0 (zu, die Leisten liegen bündig) bis 1 (auf,
    die obere Leiste 10 Bildpunkte gehoben). Die Leiste hebt sich gerade und dreht
    nicht: In der Isometrie dreht sich nichts (DINGE.md). zeilen: 0 bis 3."""
    s = _staender(0.12, 0.2, 1.4, regel)
    s += brett(0.12, 0, 14, 1.6, 26)
    s += zeilen_r(0.12, 1.36, ((33, 0.9), (26, 1.12), (19, 0.66)), zeilen, feld=(0, 1.6))
    s += brett(0.12, 0, 40, 1.6, 6)
    s += _streifen(0.12, 0, 1.6, 40, 6, 0.12)
    z = 46 + 10 * klappe
    s += brett(0.12, 0, z, 1.6, 6)
    s += _streifen(0.12, 0, 1.6, z, 6, -0.12)
    return s, (0.3, 1.6), 52 + 10 * klappe


def vorhang(regel=True, offen=0.0):
    """Bühnenportal: zwei Pfosten, ein Balken, dazwischen zwei Vorhangbahnen mit
    Falten, gut eine Figur hoch. offen: 0 (zu, die Bahnen treffen sich in der Mitte) bis 1 (auf, beide
    zur Seite gerafft). Wer dahinter steht, steht bei r 0,1: Das Ding misst 0,5 in r,
    die Bahnen hängen an der Vorderkante, so zeichnet die Kamera es nach der Figur.
    Die Bahnen schieben sich entlang l und drehen nicht."""
    s = quader(0.3, 0, 0, 0.2, 0.2, 80, regel=regel)
    s += quader(0.3, 2.2, 0, 0.2, 0.2, 80, regel=regel)
    breit = 1.0 * (1 - 0.7 * max(0.0, min(1.0, offen)))
    for l0 in (2.2 - breit, 0.2):
        s += brett(0.5, l0, 0, breit, 80)
        n = int(breit / 0.25)
        for i in range(1, n + 1):
            l = l0 + breit * i / (n + 1)
            s += strecke([(0.5, l, 4), (0.5, l, 76)], FEIN)
    s += quader(0.3, 0, 80, 0.2, 2.4, 6, regel=regel)
    return s, (0.5, 2.4), 86


def kloetze(regel=True, kloetze=3.0, gruen=False):
    """Bauklötze: zwei Würfel nebeneinander, ein Brett quer darüber, obenauf ein
    Würfel, der späte Klotz. kloetze: 0 bis 4, jeder Klotz wächst aus seiner
    Grundfläche nach oben, einer nach dem anderen. Der späte Klotz trägt unten rechts
    auf seiner hellen Seite ein kleines Quadrat, grün, wenn das Ding Motiv der Einstellung
    ist, sonst als Rahmen in Tinte."""
    s = ""
    h = 18
    for i, l in ((0, 0.0), (1, 0.75)):
        a = anteil(kloetze, i)
        if a > 0.005:
            s += quader(0, l, 0, 0.6, 0.6, h * a, regel=regel)
    a = anteil(kloetze, 2)
    if a > 0.005:
        s += quader(0, 0, h, 0.6, 1.35, 8 * a, regel=regel)
    a = anteil(kloetze, 3)
    if a > 0.005:
        s += quader(0, 0.375, h + 8, 0.6, 0.6, h * a, regel=regel)
        if a >= 0.85:
            # Ein kleines Quadrat unten rechts auf der hellen Seite: grün als
            # die eine grüne Stelle, sonst ein Rahmen in Tinte. Keine grüne Fläche (VIDEO.md).
            l0 = min(sl(0.47, 0.375, 0.975), sl(0.67, 0.375, 0.975))
            pts = [ip(0.6, l0, h + 11), ip(0.6, l0 + 0.2, h + 11), ip(0.6, l0 + 0.2, h + 16), ip(0.6, l0, h + 16)]
            s += (f'<polygon points="{P(pts)}" fill="{SIG}"/>' if gruen else
                  f'<polygon points="{P(pts)}" fill="{FL}" stroke="{INK}" stroke-width="{f(FEIN)}"/>')
    return s, (0.6, 1.35), 44


def waschmaschine(regel=True, drehung=0.0):
    """Waschmaschine, Front nach rechts vorn: Bedienleiste mit Knopf und Anzeige über einer
    Fuge, das Bullauge rund wie ein Rad (Ring in Tinte ohne Kontur, Glas weiß), darin drei
    Rippen der Trommel. drehung: Winkel der Trommel im Bogenmaß (Lauf „trommel“)."""
    a, b, h = 0.85, 0.9, 38
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += strecke([(a, 0, 29), (a, b, 29)], FEIN)
    s += punkt_r(a, min(sl(0.18, 0, b), sl(0.3, 0, b)), 31.5, 0.12, 3)
    s += punkt_r(a, min(sl(0.45, 0, b), sl(0.75, 0, b)), 32, 0.3, 2.5)
    lc, zc = sl(0.45, 0, b), 15
    s += (f'<path d="{_kreis_d(a, lc, zc, 8.6)} {_kreis_d(a, lc, zc, 6.4, rueck=True)}" '
          f'fill="{INK}" fill-rule="evenodd"/>')
    s += kreis_r(a, lc, zc, 6.4, w=0)
    for k in range(3):
        t = drehung + k * 2 * math.pi / 3
        c, si = math.cos(t), math.sin(t)
        s += strecke([(a, lc + 1.5 / UNIT_Z * c, zc + 1.5 * si),
                      (a, lc + 3.8 / UNIT_Z * c, zc + 3.8 * si)], 1.5)
    return s, (a, b), h


def fahne(regel=True, wehen=0.0, welle=0.0):
    """Fahne am Mast, weht nach rechts (zum kleineren l): vier Bahnen, die sich zur Seite r
    biegen; was sich zur dunklen Seite dreht, liegt im Punktraster, die Falten sind
    Haarlinien. Ohne Wind hängt das freie Ende etwas. wehen: 0 bis 1 hebt das freie Ende
    und vergrößert die Welle, welle (Bogenmaß) schiebt sie weiter."""
    s = quader(0.2, 0.2, 0, 0.2, 0.2, 4, regel=regel)
    s += stab((0.3, 0.3, 4), (0.3, 0.3, 88))
    n, lang, oben_z, hoch = 4, 1.0, 86, 18
    amp = 0.04 + 0.07 * wehen
    haengt = 6 * (1 - wehen)
    sp = []
    for k in range(n + 1):
        u = k / n
        sp.append((0.3 + amp * u * math.sin(welle - 1.4 * k), 0.3 - lang * u, -haengt * u ** 1.5))
    for k in range(n):
        (r0, l0, d0), (r1, l1, d1) = sp[k], sp[k + 1]
        pts = [ip(r0, l0, oben_z + d0), ip(r1, l1, oben_z + d1),
               ip(r1, l1, oben_z - hoch + d1), ip(r0, l0, oben_z - hoch + d0)]
        s += f'<polygon points="{P(pts)}" fill="{"url(#nz-raster)" if r1 - r0 > 0.006 else FL}"/>'
    for k in range(1, n):
        r, l, d = sp[k]
        s += strecke([(r, l, oben_z + d), (r, l, oben_z - hoch + d)], 1.5)
    um = [ip(r, l, oben_z + d) for r, l, d in sp] + [ip(r, l, oben_z - hoch + d) for r, l, d in reversed(sp)]
    s += f'<polygon points="{P(um)}" fill="none" stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>'
    return s, (0.6, 0.6), 90


# ── Für die Orte Vereinsraum, Haus mit Vorplatz, Quartier, Amt und Rathaus (23. 12. 2026,
#    ORTE.md): Bauten im Maß der Figur, Miniaturen für die Übersicht, Einrichtung.

def vieleck(ps, fill=FL, w=KANTE):
    return (f'<polygon points="{P([ip(*p) for p in ps])}" fill="{fill}" stroke="{INK}" '
            f'stroke-width="{f(w)}" stroke-linejoin="miter"/>')


def fenster(r, l, z, b, h, quer=True):
    """Fenster auf der hellen Fläche r = konst.: Rahmen, Kreuz."""
    s = flaeche_r(r, l, z, b, h, fill=PAPIER, w=FEIN)
    s += strecke([(r, l + b / 2, z), (r, l + b / 2, z + h)], 1.5)
    if quer:
        s += strecke([(r, l, z + h * 0.62), (r, l + b, z + h * 0.62)], 1.5)
    return s


def tuer(r, l, z, b, h):
    """Zweiflügelige Eingangstür mit Glas in jedem Flügel und Griffen an der Mitte."""
    s = flaeche_r(r, l, z, b, h, w=KANTE)
    m = l + b / 2
    s += strecke([(r, m, z), (r, m, z + h)], FEIN)
    for x in (l + 0.16, m + 0.16):
        s += flaeche_r(r, x, z + h * 0.44, b / 2 - 0.32, h * 0.46, fill=PAPIER, w=1.5)
    for x in (m - 0.09, m + 0.09):
        s += strecke([(r, x, z + h * 0.24), (r, x, z + h * 0.36)], KANTE)
    return s


def satteldach(a, b, z, first, ziegel=3):
    """Dach mit First entlang l: Giebel vorn links im Raster, helle Dachfläche mit
    wenigen Haarlinien parallel zum First."""
    m = a / 2
    s = vieleck([(0, 0, z), (m, 0, z + first), (m, b, z + first), (0, b, z)])
    s += vieleck([(0, b, z), (m, b, z + first), (a, b, z)], "url(#nz-raster)")
    s += vieleck([(m, 0, z + first), (a, 0, z), (a, b, z), (m, b, z + first)])
    for k in range(1, ziegel + 1):
        t = k / (ziegel + 1)
        s += strecke([(m + (a - m) * t, 0.02, z + first * (1 - t)), (m + (a - m) * t, b - 0.02, z + first * (1 - t))], 1.5)
    return s


def haus_gross(regel=True):
    """Haus im Maß der Figur: ein Geschoss mit Satteldach, Eingang mit Stufe und leerem
    Schild darüber, daneben drei Fenster (je eines für ein Angebot)."""
    a, b, h = 2.6, 6.0, 102
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += satteldach(a, b, h, 40)
    for l in (0.4, 1.65, 2.9):
        s += fenster(a, l, 36, 0.85, 40)
    s += tuer(a, 4.3, 4, 1.3, 76)
    s += flaeche_r(a, 4.2, 86, 1.5, 11, w=FEIN)
    s += quader(a, 4.1, 0, 0.5, 1.7, 4, regel=regel)
    return s, (a + 0.5, b), h + 40


def hauszeile(regel=True):
    """Drei Häuser in einer Zeile im Maß der Figur: ein Dach, je Haus eine Tür mit Stufe und
    ein Fenster, die Häuser trennt eine Haarlinie auf der hellen Wand."""
    a, b, h, n = 2.2, 7.2, 96, 3
    e = b / n
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += satteldach(a, b, h, 36)
    for i in range(n):
        l = i * e
        if i:
            s += strecke([(a, l, 0), (a, l, h)], 1.5)
        s += fenster(a, l + 0.3, 36, 0.8, 38)
        s += tuer(a, l + 1.35, 4, 0.8, 72)
        s += quader(a, l + 1.25, 0, 0.4, 1.0, 4, regel=regel)
    return s, (a + 0.4, b), h + 36


def hof(regel=True):
    """Hofgebäude im Maß der Figur: Scheune mit Satteldach, einem hohen zweiflügeligen Tor mit
    Querriegeln und einer Luke im Giebelfeld darüber, daneben ein Fenster."""
    a, b, h = 2.6, 3.4, 84
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += satteldach(a, b, h, 40, 2)
    s += flaeche_r(a, 1.3, 0, 1.7, 66, w=KANTE)
    s += strecke([(a, 2.15, 0), (a, 2.15, 66)], FEIN)
    for l0 in (1.3, 2.15):
        s += strecke([(a, l0 + 0.08, 18), (a, l0 + 0.77, 18)], 1.5)
        s += strecke([(a, l0 + 0.08, 48), (a, l0 + 0.77, 48)], 1.5)
    s += fenster(a, 0.3, 34, 0.7, 26)
    return s, (a, b), h + 40


def _im_mass_der_figur(fn, k):
    """Ein Sinnbild (im kleinen Maß gezeichnet) k-fach größer, die Striche bleiben fest: so steht
    es im Maß der Figur neben ihr, wie ein Fabelwesen in der Geometrie vergrößert."""
    def gross(regel=True, **kw):
        global SK, GROSS
        alt, SK, GROSS = SK, SK * k, k
        try:
            s, (a, b), h = fn(regel, **kw)
        finally:
            SK, GROSS = alt, 1.0
        return s, (round(a * k, 3), round(b * k, 3)), h * k
    gross.__doc__ = fn.__doc__
    return gross


traktor_gross = _im_mass_der_figur(traktor, 1.9)


def rathaus(regel=True):
    """Rathaus im Maß der Figur: Stufen vor dem Eingang in der Mitte, hohe Fenster zu
    beiden Seiten, Satteldach und ein eckiger Uhrturm auf dem First."""
    a, b, h = 2.6, 6.8, 100
    s = quader(0, 0, 0, a, b, h, regel=regel)
    # Turm hinter der vorderen Dachfläche: sein Fuß verschwindet im Dach
    s += satteldach(a, b, h, 40, 2)
    t0, l0, w, zt, ht = 0.75, 2.85, 1.1, 123, 36
    s += quader(t0, l0, zt, w, w, ht, regel=regel)
    spitze = (t0 + w / 2, l0 + w / 2, zt + ht + 20)
    s += vieleck([(t0, l0 + w, zt + ht), (t0 + w, l0 + w, zt + ht), spitze], "url(#nz-raster)")
    s += vieleck([(t0 + w, l0, zt + ht), (t0 + w, l0 + w, zt + ht), spitze])
    r, lc, zc = t0 + w, l0 + w / 2, zt + ht - 15
    s += flaeche_r(r, lc - 0.37, zc - 11, 0.74, 22, fill=PAPIER, w=FEIN)
    s += _zeiger(r, lc, zc, 6, 10 / 12 * 2 * math.pi, KANTE) + _zeiger(r, lc, zc, 8, 0, FEIN)
    for l in (0.35, 1.45, 4.55, 5.65):
        s += fenster(a, l, 34, 0.8, 50)
    s += strecke([(a, 0, 14), (a, 2.45, 14)], FEIN) + strecke([(a, 4.35, 14), (a, b, 14)], FEIN)
    s += tuer(a, 2.75, 12, 1.3, 74)
    for k, tief in enumerate((0.9, 0.6, 0.3)):
        s += quader(a, 2.45, 4 * k, tief, 1.9, 4, regel=regel)
    return s, (a + 0.9, b), zt + ht + 20


def wohnhaus(regel=True):
    """Miniatur für das Quartier: kleines Haus mit Satteldach, Tür und zwei Fenstern."""
    a, b, h = 1.1, 1.3, 20
    s = quader(0, 0, 0, a, b, h, regel=regel) + satteldach(a, b, h, 14, 0)
    s += punkt_r(a, 0.54, 0, 0.22, 12)
    for l in (0.18, 0.9):
        s += flaeche_r(a, l, 7, 0.22, 7, w=1.5)
    return s, (a, b), h + 14


def _block(b, h, etagen, regel):
    a = 1.1
    s = quader(0, 0, 0, a, b, h, regel=regel)
    n = int((b - 0.2) / 0.42)
    rand = (b - (n * 0.42 - 0.2)) / 2
    for e in range(etagen):
        for k in range(n):
            if e == 0 and k == n // 2:
                s += punkt_r(a, rand + 0.42 * k, 0, 0.22, 11)
                continue
            s += flaeche_r(a, rand + 0.42 * k, 6 + 13 * e, 0.22, 7, w=1.5)
    return s, (a, b), h


def wohnblock(regel=True):
    """Miniatur: Wohnblock mit flachem Dach, drei Geschosse."""
    return _block(2.2, 44, 3, regel)


def hochhaus(regel=True):
    """Miniatur: höheres Haus mit flachem Dach, fünf Geschosse."""
    return _block(1.3, 70, 5, regel)


def _im_wind(krone, r, l, wind):
    """Eine Krone, im Wind um den Fuß ihres Stamms bei (r, l) geneigt, bei 1 um WIND_GRAD."""
    grad = WIND_GRAD * wind
    if abs(grad) <= 1e-4:
        return krone
    x, y = ip(r, l, 0)
    return f'<g transform="rotate({f(grad)} {f(x)} {f(y)})">{krone}</g>'


def baum_klein(regel=True, wind=0.0):
    """Miniatur: Stadtbaum, Stamm als Linie, Krone rund."""
    s = stab((0.25, 0.25, 0), (0.25, 0.25, 8))
    x, y = ip(0.25, 0.25, 15)
    return s + _im_wind(rund(x, y, 8.5 * SK, 8 * SK), 0.25, 0.25, wind), (0.5, 0.5), 23


def baum_gross(regel=True, wind=0.0):
    """Baum im Maß der Häuser: höher als die Figur, Krone aus einem Rund mit zwei Strichen."""
    s = quader(0.62, 0.62, 0, 0.26, 0.26, 54, regel=regel)
    x, y = ip(0.75, 0.75, 84)
    k = SK
    krone = rund(x, y, 38 * k, 36 * k)
    for p in ((-18, 8, -8, -14, 12, -19), (6, 21, 16, 12, 22, 6)):
        krone += (f'<path d="M{f(x + p[0] * k)},{f(y + p[1] * k)} Q{f(x + p[2] * k)},{f(y + p[3] * k)} '
                  f'{f(x + p[4] * k)},{f(y + p[5] * k)}" fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round"/>')
    return s + _im_wind(krone, 0.75, 0.75, wind), (1.5, 1.5), 120


def tresen(regel=True):
    """Ein Platz am Amtsschalter: Tresen mit Trennscheibe an der rechten Seite und Bildschirm von
    hinten (wer berät, sitzt bei −r und blickt nach rechts vorn). Mehrere Plätze stehen bündig
    nebeneinander; jeder ist ein eigenes Ding, damit Figuren davor richtig in der Tiefe liegen."""
    a, b, h = 0.8, 2.0, 36
    s = quader(0.1, 0, 0, a - 0.1, b, h - 5, regel=regel)
    s += strecke([(a, 0, 5), (a, b, 5)], FEIN)
    s += flaeche_r(a, 0.3, 11, b - 0.6, 14, w=1.5)
    s += quader(0, 0, h - 5, a, b, 5, regel=regel)
    # Trennscheibe: Sie zeigt ihre dunkle Seite wie jedes Möbel (Auftraggeber, 25. 12. 2026)
    s += vieleck([(0, 0, h), (a, 0, h), (a, 0, h + 28), (0, 0, h + 28)], links_fuellung(28, regel))
    s += quader(0.16, 0.5, h, 0.26, 0.4, 1.5, regel=regel)
    s += stab((0.29, 0.7, h + 2), (0.29, 0.7, h + 6))
    s += brett(0.29, 0.25, h + 6, 0.9, 17)
    return s, (a, b), h + 28


SEGMENTE = {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc",
            "7": "abc", "8": "abcdefg", "9": "abcdfg"}


def aufrufanzeige(regel=True, nummer=42):
    """Aufrufanzeige an der Wand: die Nummer, die an der Reihe ist, aus geraden Strichen."""
    a, b, h = 0.1, 1.3, 24
    s = quader(0, 0, 0, a, b, h, regel=regel, links=FL)
    w, zh = 0.32, 7
    for n, z in enumerate(f"{nummer:02d}"):
        x0 = 1.05 - n * 0.5                     # linke Kante der Ziffer: das größere l
        pt = lambda u, v: (a, sl(x0 - u * w, 0, b), 5 + v * zh)
        seg = {"a": ((0, 2), (1, 2)), "b": ((1, 2), (1, 1)), "c": ((1, 1), (1, 0)), "d": ((0, 0), (1, 0)),
               "e": ((0, 1), (0, 0)), "f": ((0, 2), (0, 1)), "g": ((0, 1), (1, 1))}
        for k in SEGMENTE[z]:
            s += stab(pt(*seg[k][0]), pt(*seg[k][1]), KANTE)
    return s, (a, b), h


def absperrung(regel=True):
    """Absperrung für die Schlange: zwei Pfosten mit Fuß, dazwischen ein Band."""
    s = ""
    for l in (0.0, 1.9):
        s += quader(0, l, 0, 0.3, 0.3, 3, regel=regel)
    s += brett(0.15, 0.15, 24, 1.9, 6, w=FEIN)
    for l in (0.15, 2.05):
        s += stab((0.15, l, 3), (0.15, l, 34))
    return s, (0.3, 2.2), 34


def stuhlstapel(regel=True):
    """Vier gestapelte Stühle: vier Sitze, eine Lehne, vier Beine."""
    s = stab((0.08, 0.08, 0), (0.08, 0.08, 12)) + stab((0.08, 0.72, 0), (0.08, 0.72, 12))
    s += stab((0.72, 0.08, 0), (0.72, 0.08, 12))
    s += brett(0, 0, 15, 0.8, 44) + brett(0, 0.22, 48, 0.36, 5, w=FEIN)
    for k in range(4):
        s += quader(0, 0, 12 + 7 * k, 0.8, 0.8, 3, regel=regel)
        if k:
            for r, l in ((0.72, 0.08), (0.72, 0.72)):
                s += stab((r, l, 7 + 7 * k + 1), (r, l, 12 + 7 * k), FEIN)
    s += stab((0.72, 0.72, 0), (0.72, 0.72, 12))
    return s, (0.8, 0.8), 59


def garderobe(regel=True):
    """Garderobe an der linken Wand: Leiste mit vier Haken, zwei Jacken und eine Tasche."""
    s = brett(0.02, 0, 62, 2.0, 7)
    for l in (0.3, 0.77, 1.24, 1.7):
        s += strecke([(0.02, l, 62), (0.02, l, 57)], KANTE)
    for l, unten in ((0.36, 24), (1.64, 18)):
        q = lambda dl, z: (0.08, l + dl, z)
        s += vieleck([q(-0.07, 58), q(0.07, 58), q(0.27, 52), q(0.32, 34), q(0.22, 34), q(0.22, unten),
                      q(-0.22, unten), q(-0.22, 34), q(-0.32, 34), q(-0.27, 52)], FL, FEIN)
        s += strecke([q(0, 58), q(0, unten)], 1.5)
    q = lambda dl, z: (0.08, 1.0 + dl, z)
    s += strecke([q(-0.15, 44), q(0.0, 57), q(0.15, 44)], FEIN)
    s += flaeche_r(0.08, 0.8, 30, 0.4, 14, w=FEIN)
    return s, (0.15, 2.0), 69


# ── Dinge aus der Lückenliste der Motivbibliothek (23. 12. 2026): was in mindestens
#    fünf Serien vorkommt und fehlte. Der Inhalt bleibt angedeutet; was man lesen soll,
#    ist eine Einblendung (VIDEO.md §5).

BLICK = (0.6124, 0.6124, 0.5)      # Richtung zum Betrachter in Einheiten (r, l, z)


def _drehkoerper(profil, laenge, achse, winkel, fuell):
    """Ein Prisma, das sich um eine feste Kante dreht (Deckel, Tür). profil: konvexer
    Umriss in der Drehebene als Punkte (x, y) in Einheiten, die Achse geht durch (0, 0);
    achse(x, y, t) legt einen gedrehten Punkt in den Raum (r, l, z in Einheiten), t läuft
    von 0 bis laenge entlang der Achse. fuell(name, i) gibt die Füllung einer Fläche:
    „mantel“ mit der Nummer der Profilkante oder „ende“. Gezeichnet wird, was zum
    Betrachter zeigt; ein konvexer Körper verdeckt sich dabei nicht selbst."""
    c, si = math.cos(winkel), math.sin(winkel)
    dreh = [(x * c - y * si, x * si + y * c) for x, y in profil]
    n = len(dreh)
    raum = lambda p, t: achse(p[0], p[1], t)
    bild = lambda q: ip(q[0], q[1], q[2] * UNIT_Z)
    mitte = [sum(v) / (2 * n) for v in zip(*[raum(p, t) for p in dreh for t in (0, laenge)])]
    flaechen_ = [("mantel", i, [raum(dreh[i], 0), raum(dreh[(i + 1) % n], 0),
                                raum(dreh[(i + 1) % n], laenge), raum(dreh[i], laenge)]) for i in range(n)]
    flaechen_ += [("ende", 0, [raum(p, 0) for p in dreh]), ("ende", 1, [raum(p, laenge) for p in dreh])]
    s = ""
    for name, i, q in flaechen_:
        u, v = [b - a for a, b in zip(q[0], q[1])], [b - a for a, b in zip(q[0], q[2])]
        nn = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
        if sum(a * (b - m) for a, b, m in zip(nn, q[0], mitte)) < 0:
            nn = tuple(-x for x in nn)
        if sum(a * b for a, b in zip(nn, BLICK)) <= 1e-6:
            continue
        s += (f'<polygon points="{P([bild(p) for p in q])}" fill="{fuell(name, i)}" stroke="{INK}" '
              f'stroke-width="{KANTE}" stroke-linejoin="round"/>')
    return s


def _zeile_oben(r0, l, z, b, wert, a, w=1.5):
    """Eine Zeile auf einer liegenden Fläche (Breite a in r), wächst von links nach
    rechts, auch gespiegelt."""
    if wert <= 0.005:
        return ""
    return strecke([(sl(r0, 0, a), l, z), (sl(r0 + b * wert, 0, a), l, z)], w)


def _feld(pts, gruen):
    """Ein Markerfeld: grün ohne Kontur, wenn das Ding Motiv ist, sonst Rahmen in Tinte."""
    if gruen:
        return f'<polygon points="{P(pts)}" fill="{SIG}"/>'
    return f'<polygon points="{P(pts)}" fill="none" stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>'


def _band_r(r, l0, l1, z, dick):
    """Eine starke Zeile auf einer Fläche r = konst.: ein Band in Tinte, dick hoch (z). Eine
    Linie über Kantenstärke gibt es nicht, was stärker sein soll, ist eine Fläche."""
    pts = [ip(r, l0, z - dick / 2), ip(r, l1, z - dick / 2), ip(r, l1, z + dick / 2), ip(r, l0, z + dick / 2)]
    return f'<polygon points="{P(pts)}" fill="{INK}"/>'


def blatt(regel=True, zeilen=0.0, unterschrift=0.0, gruen=False):
    """Blatt oder Formular, liegt auf einem Tisch (z = 24), daneben der Stift. Leer trägt es
    einen Titel, zwei Kästchen und die Linie für die Unterschrift. zeilen: 0 bis 2, die Zeilen
    werden geschrieben; unterschrift: 0 bis 1, der Zug wächst von links über der Linie,
    grün hinterlegt, wenn das Blatt Motiv ist."""
    a, b = 0.72, 0.84
    s = oben(0, 0, 0, a, b, w=KANTE)
    s += _zeile_oben(0.14, 0.15, 0, 0.3, 1, a, KANTE)
    for i, (l, lang) in enumerate(((0.3, 0.3), (0.44, 0.24))):
        r0 = sl(0.17, 0, a)
        q = [ip(r0 - 0.035, l - 0.035, 0), ip(r0 + 0.035, l - 0.035, 0),
             ip(r0 + 0.035, l + 0.035, 0), ip(r0 - 0.035, l + 0.035, 0)]
        s += f'<polygon points="{P(q)}" fill="{INK}"/>'
        s += _zeile_oben(0.29, l, 0, lang, anteil(zeilen, i), a, FEIN)
    if unterschrift > 0.005 and gruen:
        r0, r1 = sorted((sl(0.26, 0, a), sl(0.26 + 0.34 * unterschrift, 0, a)))
        s += _feld([ip(r0, 0.53, 0), ip(r1, 0.53, 0), ip(r1, 0.69, 0), ip(r0, 0.69, 0)], True)
    s += _zeile_oben(0.26, 0.72, 0, 0.34, 1, a, 1.5)
    if unterschrift > 0.005:
        zug = [(0.29, 0.64), (0.35, 0.53), (0.39, 0.64), (0.46, 0.56), (0.49, 0.63), (0.58, 0.6)]
        n = (len(zug) - 1) * min(1.0, unterschrift)
        k = int(n)
        pts = zug[:k + 1]
        if k < len(zug) - 1 and n > k:
            (x0, y0), (x1, y1) = zug[k], zug[k + 1]
            pts = pts + [(x0 + (x1 - x0) * (n - k), y0 + (y1 - y0) * (n - k))]
        if len(pts) > 1:
            s += strecke([(sl(r, 0, a), l, 0) for r, l in pts], FEIN)
    s += stab((a + 0.18, 0.2, 0), (a + 0.18, 0.66, 0), KANTE)
    return s, (a + 0.2, b), 2


def aushang(regel=True, zeilen=3.0, haken=0.0, marker=0.0, gruen=False):
    """Aushang oder Liste, ein Blatt an der Wand (z um 38): Klemme und Kopf in Tinte, bis zu
    drei Zeilen. zeilen: 0 bis 3; haken: 0 bis 3, vor einer Zeile wird aus dem Punkt ein
    Häkchen; marker: 0 bis 1, die zweite Zeile wird markiert."""
    b, h = 1.0, 44
    s = brett(0, 0, 0, b, h)
    s += punkt_r(0, 0.38, h - 2.5, 0.24, 5)
    s += _band_r(0, sl(0.84, 0, b), sl(0.36, 0, b), h - 10, 2.4)
    for i, (z, lang) in enumerate(((25, 0.46), (16, 0.36), (7, 0.42))):
        a = anteil(zeilen, i)
        if i == 1 and marker > 0.005:
            l0, l1 = sorted((sl(0.66, 0, b), sl(0.66 - 0.48 * marker, 0, b)))
            s += _feld([ip(0, l0, z - 4), ip(0, l1, z - 4), ip(0, l1, z + 4), ip(0, l0, z + 4)], gruen)
        s += zeilen_r(0, 0.62, ((z, lang),), a, feld=(0, b))
        if a > 0.005:
            hk = anteil(haken, i)
            if hk > 0.005:
                p = [(0.88, z + 0.5), (0.82, z - 2.2), (0.82 - 0.12 * hk, z - 2.2 + 5 * hk)]
                s += strecke([(0, sl(l, 0, b), zz) for l, zz in p], FEIN)
            else:
                s += punkt_r(0, sl(0.8, 0, b) - 0.03, z - 1.3, 0.06, 2.6)
    return s, (0.02, b), h


def wandkarte(regel=True, orte=3.0, weg=0.0, marker=0.0, gruen=False):
    """Wandkarte zwischen zwei Stäben an einer Schnur (z um 30): Gebiete mit gestrichelten
    Grenzen, ein Fluss, ein Gebiet im Raster. orte: 0 bis 3 Orte als Quadrate; weg: 0 bis 1,
    die Verbindung vom ersten zum letzten Ort wird gezogen; marker: 0 bis 1, eine eckige
    Nadel steigt am dritten Ort auf, grün als Motiv."""
    b, h = 2.0, 46
    X = lambda x: sl(b - x, 0, b)            # x von links nach rechts im Bild, auch gespiegelt
    p = lambda x, z: (0, X(x), z)
    s = strecke([(0, 0.35, h), (0, b / 2, h + 9), (0, b - 0.35, h)], FEIN)
    s += brett(0, 0.08, 0, b - 0.16, h, w=FEIN)
    see = [(0.08, 32), (0.42, 29), (0.62, 37), (0.56, 46), (0.08, 46)]
    s += f'<polygon points="{P([ip(*p(x, z)) for x, z in see])}" fill="url(#nz-raster)"/>'
    s += strecke([p(x, z) for x, z in see[:4]], FEIN)
    fluss = [(0.62, 37), (0.86, 31), (0.8, 23), (1.12, 17), (1.08, 8), (1.3, 0)]
    s += strecke([p(x, z) for x, z in fluss], KANTE)
    for grenze in ([(1.12, 17), (1.45, 23), (1.92, 20)], [(1.45, 23), (1.38, 46)]):
        s += strecke([p(x, z) for x, z in grenze], 1.5, dash="6 5")
    punkte = [(0.36, 9), (1.14, 34), (1.68, 31)]
    lauf = [(0.36, 9), (0.5, 21), (1.14, 34), (1.68, 31)]
    if weg > 0.005:
        teil = [math.hypot(b_[0] - a_[0], (b_[1] - a_[1]) / UNIT_Z) for a_, b_ in zip(lauf, lauf[1:])]
        rest, pts = sum(teil) * min(1.0, weg), [lauf[0]]
        for (a_, b_), t in zip(zip(lauf, lauf[1:]), teil):
            e = min(1.0, rest / t)
            pts.append((a_[0] + (b_[0] - a_[0]) * e, a_[1] + (b_[1] - a_[1]) * e))
            rest -= t * e
            if rest <= 1e-9:
                break
        s += strecke([p(x, z) for x, z in pts], FEIN)
    for i, (x, z) in enumerate(punkte):
        e = anteil(orte, i)
        if e > 0.005:
            d, dz = 0.055 * e, 1.7 * e
            q = [ip(*p(x - d, z - dz)), ip(*p(x + d, z - dz)), ip(*p(x + d, z + dz)), ip(*p(x - d, z + dz))]
            s += f'<polygon points="{P(q)}" fill="{INK}"/>'
    if marker > 0.005:
        x, z = punkte[2]
        hoch = 4.5 * marker
        s += strecke([p(x, z), p(x, z + hoch)], FEIN)
        d, dz = 0.1 * marker, 6 * marker
        q = [ip(*p(x - d, z + hoch)), ip(*p(x + d, z + hoch)), ip(*p(x + d, z + hoch + dz)), ip(*p(x - d, z + hoch + dz))]
        s += (f'<polygon points="{P(q)}" fill="{SIG if gruen else FL}" stroke="{INK}" '
              f'stroke-width="{FEIN}" stroke-linejoin="miter"/>')
    for z in (0, h):
        s += _band_r(0, 0, b, z, 3)
    return s, (0.02, b), h + 9


def _inhalt(r, l, z, b, hoch, gruen):
    """Ein Blatt, das aus einem Behälter steigt, mit einer Zeile."""
    pts = [ip(r, l, z), ip(r, l + b, z), ip(r, l + b, z + hoch), ip(r, l, z + hoch)]
    s = (f'<polygon points="{P(pts)}" fill="{SIG if gruen else FL}" stroke="{INK}" '
         f'stroke-width="{FEIN}" stroke-linejoin="miter"/>')
    if hoch > 9:
        s += strecke([(r, l + b - 0.12, z + hoch - 5), (r, l + 0.14, z + hoch - 5)], FEIN)
    return s


def truhe(regel=True, offen=0.0, inhalt=0.0, gruen=False):
    """Truhe mit gebrochenem (eckigem) Deckel, zwei Bändern und Schloss. offen: 0 bis 1, der
    Deckel dreht um die hintere Kante bis 100°; inhalt: 0 bis 1, ein Blatt steigt aus der
    offenen Truhe, grün als Motiv."""
    a, b, h, d = 0.8, 1.3, 19, 10
    links = links_fuellung(h + d, regel)
    deckel = [(0, 0), (a, 0), (a, 4.5 / UNIT_Z), (a - 0.2, d / UNIT_Z), (0.2, d / UNIT_Z), (0, 4.5 / UNIT_Z)]
    phi = math.radians(100) * offen
    achse = lambda x, y, t: (x, t, h / UNIT_Z + y)
    dk = _drehkoerper(deckel, b, achse, phi, lambda name, i: links if name == "ende" else FL)
    band = lambda x, y, l: (x * math.cos(phi) - y * math.sin(phi), l,
                            h + (x * math.sin(phi) + y * math.cos(phi)) * UNIT_Z)
    s = ""
    if phi >= math.radians(60):
        s += dk
    s += quader(0, 0, 0, a, b, h, oben="url(#nz-raster)" if offen > 0.005 else FL, regel=regel, links=links)
    for l in (0.24, b - 0.24):
        s += strecke([(a, l, 0), (a, l, h)], FEIN)
        for (x0, y0), (x1, y1) in zip(deckel[1:4], deckel[2:5]):
            # ein Band liegt auf dem Deckel, solange seine Fläche zum Betrachter zeigt
            nr, nz = (y1 - y0) * math.cos(phi) + (x1 - x0) * math.sin(phi), \
                     (y1 - y0) * math.sin(phi) - (x1 - x0) * math.cos(phi)
            if nr * BLICK[0] + nz * BLICK[2] > 1e-6:
                dk += strecke([band(x0, y0, l), band(x1, y1, l)], FEIN)
    if inhalt > 0.005:
        s += _inhalt(0.42, 0.35, h, 0.6, 15 * inhalt, gruen)
    if phi < math.radians(60):
        s += dk
    s += flaeche_r(a, b / 2 - 0.13, h - 11, 0.26, 9, w=FEIN)
    s += punkt_r(a, b / 2 - 0.03, h - 8.5, 0.06, 4)
    hoch = h + max(d, a * UNIT_Z * math.sin(phi) + d * math.cos(phi))
    return s, (a, b), max(hoch, h + 15 * inhalt)


def tresor(regel=True, offen=0.0, inhalt=0.0, gruen=False):
    """Tresor auf vier Füßen, die Tür mit Zahlenfeld und Drehkreuz nach rechts vorn.
    offen: 0 bis 1, die Tür dreht um die Kante rechts im Bild bis 95°; innen ein Fachboden.
    inhalt: 0 bis 1, ein Stapel Papier wächst im unteren Fach, grün als Motiv."""
    a, b, h, z0 = 0.75, 1.0, 42, 3
    s = ""
    for r, l in ((0.08, b - 0.08), (a - 0.08, b - 0.08), (a - 0.08, 0.08)):
        s += stab((r, l, 0), (r, l, z0))
    s += quader(0, 0, z0, a, b, h, regel=regel)
    l0, tb, tz, th = 0.14, 0.72, z0 + 5, h - 10
    if offen > 0.005:
        s += flaeche_r(a, l0, tz, tb, th, fill="url(#nz-raster)", w=FEIN)
        if inhalt > 0.005:
            hb = 9 * inhalt
            q = [ip(a, l0 + 0.14, tz), ip(a, l0 + 0.58, tz), ip(a, l0 + 0.58, tz + hb), ip(a, l0 + 0.14, tz + hb)]
            s += (f'<polygon points="{P(q)}" fill="{SIG if gruen else FL}" stroke="{INK}" '
                  f'stroke-width="{FEIN}" stroke-linejoin="miter"/>')
            if hb > 7:
                s += strecke([(a, l0 + 0.14, tz + hb / 2), (a, l0 + 0.58, tz + hb / 2)], 1.5)
        s += strecke([(a, l0, tz + 17), (a, l0 + tb, tz + 17)], KANTE)
    psi = math.radians(95) * offen
    # Tür: Band entlang l ab der Achse bei l0, gedreht nach +r; T(u, z) liegt auf ihr
    T = lambda u, z: ip(a + u * math.sin(psi), l0 + u * math.cos(psi), z)
    tuer = lambda u0, u1, za, zb: [T(u0, za), T(u1, za), T(u1, zb), T(u0, zb)]
    vorn = math.cos(psi) - math.sin(psi) > 0       # sieht man noch die Außenseite?
    s += (f'<polygon points="{P(tuer(0, tb, tz, tz + th))}" fill="{FL}" stroke="{INK}" '
          f'stroke-width="{FEIN if offen < 0.005 else KANTE}" stroke-linejoin="miter"/>')
    li = lambda pts, w: f'<path d="M{" L".join(P([T(u, z)]) for u, z in pts)}" fill="none" stroke="{INK}" stroke-width="{w}"/>'
    if vorn:
        zk = tz + 11
        s += li([(tb / 2 - 0.18, zk), (tb / 2 + 0.18, zk)], KANTE)
        s += li([(tb / 2, zk - 5.5), (tb / 2, zk + 5.5)], KANTE)
        s += (f'<polygon points="{P(tuer(tb / 2 - 0.16, tb / 2 + 0.16, tz + 21, tz + 27))}" fill="{FL}" '
              f'stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>')
        for k in (-0.07, 0.07):
            s += (f'<polygon points="{P(tuer(tb / 2 + k - 0.025, tb / 2 + k + 0.025, tz + 23, tz + 25))}" fill="{INK}"/>')
    else:
        # Innenseite: zwei Riegel an der freien Kante
        for z in (tz + 7, tz + th - 7):
            s += li([(tb - 0.2, z), (tb, z)], KANTE)
    return s, (a + tb * math.sin(psi), b), z0 + h


def tuerschild(regel=True, zeilen=2.0):
    """Türschild an der Wand neben einer Tür (z um 48): oben der Name als starke Zeile,
    darunter die Aufgabe. zeilen: 0 (leer) bis 2."""
    b, h = 0.7, 16
    s = brett(0, 0, 0, b, h)
    if zeilen > 0.005:
        s += _band_r(0, sl(b - 0.15, 0, b), sl(b - 0.15 - 0.4 * anteil(zeilen, 0), 0, b), 10.5, 2.4)
    s += zeilen_r(0, b - 0.15, ((5, 0.28),), anteil(zeilen, 1), FEIN, feld=(0, b))
    return s, (0.02, b), h


def ortsschild(regel=True, zeilen=2.0, marker=0.0, gruen=False):
    """Ortsschild auf zwei Pfosten: oben der Name als starke Zeile, darunter eine feine.
    zeilen: 0 bis 2; marker: 0 bis 1, der Name wird markiert."""
    b, z0, h = 1.7, 34, 26
    s = stab((0.05, 0.25, 0), (0.05, 0.25, z0)) + stab((0.05, b - 0.25, 0), (0.05, b - 0.25, z0))
    s += brett(0.05, 0, z0, b, h)
    if marker > 0.005:
        l0, l1 = sorted((sl(b - 0.26, 0, b), sl(b - 0.26 - 1.18 * marker, 0, b)))
        s += _feld([ip(0.05, l0, z0 + 12), ip(0.05, l1, z0 + 12), ip(0.05, l1, z0 + 21), ip(0.05, l0, z0 + 21)], gruen)
    if zeilen > 0.005:
        s += _band_r(0.05, sl(b - 0.34, 0, b), sl(b - 0.34 - 1.02 * anteil(zeilen, 0), 0, b), z0 + 16.5, 3.4)
    s += zeilen_r(0.05, b - 0.34, ((z0 + 7, 0.62),), anteil(zeilen, 1), FEIN, feld=(0, b))
    return s, (0.1, b), z0 + h


def wegweiser(regel=True, arme=3.0, marker=0.0, gruen=False):
    """Wegweiser: ein Pfosten, bis zu drei Arme mit Spitze. arme: 0 bis 3, jeder wächst aus dem
    Pfosten: der erste nach links vorn, der zweite nach rechts hinten, der dritte nach rechts
    vorn; marker: 0 bis 1, die Zeile des ersten Arms wird markiert, in Tinte wird sie zum Band."""
    r, l, hh = 0.5, 0.75, 80
    s = quader(r - 0.12, l - 0.12, 0, 0.24, 0.24, 4, regel=regel)
    s += stab((r, l, 4), (r, l, hh))

    def arm(dr, dl, z, lang, e, mk=0.0):
        if e <= 0.005:
            return ""
        lang = lang * e
        q = lambda u, zz: ip(r + dr * u, l + dl * u, zz)
        sp = 0.16 * e
        t = (f'<polygon points="{P([q(-0.12, z), q(lang - sp, z), q(lang, z + 5.5), q(lang - sp, z + 11), q(-0.12, z + 11)])}" '
             f'fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>')
        if e > 0.6:
            u0, u1 = 0.1, 0.1 + (lang - 0.42) * (e - 0.6) / 0.4
            if mk > 0.005 and gruen:
                m0, m1 = 0.03, 0.03 + (lang - 0.28) * mk
                t += _feld([q(m0, z + 2.5), q(m1, z + 2.5), q(m1, z + 8.5), q(m0, z + 8.5)], True)
            t += (f'<path d="M{P([q(u0, z + 5.5)])} L{P([q(u1, z + 5.5)])}" stroke="{INK}" '
                  f'stroke-width="{FEIN}"/>')
            if mk > 0.005 and not gruen:
                um = u0 + (u1 - u0) * mk
                t += f'<polygon points="{P([q(u0, z + 4), q(um, z + 4), q(um, z + 7), q(u0, z + 7)])}" fill="{INK}"/>'
        return t

    s += arm(0, -1, 47, 0.95, anteil(arme, 1))
    s += arm(1, 0, 26, 0.95, anteil(arme, 2))
    s += arm(0, 1, 64, 1.05, anteil(arme, 0), marker)
    return s, (1.45, 1.8), hh


def kartenstapel(regel=True, gelegt=0.0, marker=0.0, gruen=False):
    """Kartenstapel auf einem Tisch (z = 24). gelegt: 0 bis 3, Karten gleiten vom Stapel
    und liegen in einer Reihe; bei 3 ist vom Stapel eine Karte übrig, es liegen drei Karten.
    marker: 0 bis 1, die Zeile der mittleren Karte wird markiert, in Tinte wird sie zum Band."""
    a, b, abst, h0 = 0.42, 0.62, 0.6, 10

    def karte(r0, z, mk=0.0):
        t = oben(r0, 0, z, a, b, w=FEIN)
        x = lambda r: r0 + sl(r, 0, a)
        if mk > 0.005 and gruen:
            r1, r2 = sorted((x(0.07), x(0.07 + 0.28 * mk)))
            t += _feld([ip(r1, 0.11, z), ip(r2, 0.11, z), ip(r2, 0.27, z), ip(r1, 0.27, z)], True)
        t += strecke([(x(0.11), 0.19, z), (x(0.31), 0.19, z)], FEIN)
        if mk > 0.005 and not gruen:
            r1, r2 = x(0.11), x(0.11 + 0.2 * mk)
            t += f'<polygon points="{P([ip(r1, 0.14, z), ip(r2, 0.14, z), ip(r2, 0.24, z), ip(r1, 0.24, z)])}" fill="{INK}"/>'
        t += strecke([(x(0.11), 0.36, z), (x(0.25), 0.36, z)], 1.5)
        return t

    h = h0 - 2 * min(gelegt, 2) - 6 * anteil(gelegt, 2)
    s = ""
    if h > 0.6:
        s += quader(0, 0, 0, a, b, h, regel=regel, links=FL, kante=FEIN)
        if h > 6:
            s += strecke([(0, b, h / 2), (a, b, h / 2), (a, 0, h / 2)], 1.5)
    s += karte(0, max(h, 0.0))
    for i in (0, 1):
        e = anteil(gelegt, i)
        if e > 0.005:
            ziel = 2 * abst if i == 0 else abst
            s += karte(ziel * e, h * max(0.0, 1 - 2.2 * e) if e < 1 else 0, marker if i == 1 else 0.0)
    return s, (2 * abst + a if gelegt > 0.005 else a, b), h0


# ── Rest der Lückenliste (24. 12. 2026): was zwei bis vier Serien nennen, dazu die Möbel
#    der Orte Wohnzimmer und Empfang. Auch hier bleibt der Inhalt angedeutet.


def stempel(regel=True, abdruck=0.0, gruen=False):
    """Stempel mit Kissen auf einem Tisch (z = 24): links im Bild ein Blatt mit einer Zeile,
    daneben das Kissen im Raster, rechts der Stempel mit Griff. abdruck: 0 bis 1, der
    Abdruck wächst von links als Feld mit einer Zeile auf dem Blatt, grün als Motiv."""
    a, b = 0.7, 1.9
    l0, l1 = 1.1, 1.9
    X = lambda l: sl(l, l0, l1)
    s = oben(0, l0, 0, a, l1 - l0, w=KANTE)
    s += strecke([(0.14, X(1.76), 0), (0.14, X(1.4), 0)], FEIN)
    if abdruck > 0.005:
        la, lb = sorted((X(1.76), X(1.76 - 0.48 * abdruck)))
        s += _feld([ip(0.3, la, 0), ip(0.3, lb, 0), ip(0.56, lb, 0), ip(0.56, la, 0)], gruen)
        if abdruck >= 0.85:
            s += strecke([(0.43, X(1.66), 0), (0.43, X(1.38), 0)], FEIN)
    s += quader(0.2, 0.02, 0, 0.3, 0.3, 4, regel=regel, links=INK)
    s += quader(0.27, 0.09, 4, 0.16, 0.16, 11, regel=regel, links=FL)
    s += quader(0.1, 0.48, 0, 0.5, 0.46, 3, oben="url(#nz-raster)", regel=regel, links=INK)
    return s, (a, b), 15


def haftnotizen(regel=True, zettel=4.0, marker=0.0, gruen=False):
    """Haftnotizen an der Wand (z um 36): bis zu vier Zettel, jeder mit einer Zeile.
    zettel: 0 bis 4, jeder wächst von seiner oberen Kante; marker: 0 bis 1, der zweite
    Zettel wird von links markiert, grün als Motiv, in Tinte wird seine Zeile zum Band."""
    b, h, w, zh = 1.5, 30, 0.36, 11
    s = ""
    for i, (l, z) in enumerate(((1.1, 18), (0.62, 19), (0.14, 16), (0.7, 2))):
        e = anteil(zettel, i)
        if e <= 0.005:
            continue
        lo = min(sl(l, 0, b), sl(l + w, 0, b))
        s += flaeche_r(0, lo, z + zh * (1 - e), w, zh * e, w=FEIN)
        if e < 0.85:
            continue
        links_, rechts_ = sl(l + w - 0.07, 0, b), sl(l + 0.09, 0, b)
        if i == 1 and marker > 0.005 and gruen:
            m0, m1 = sorted((sl(l + w - 0.03, 0, b), sl(l + w - 0.03 - (w - 0.06) * marker, 0, b)))
            s += _feld([ip(0, m0, z + 2), ip(0, m1, z + 2), ip(0, m1, z + zh - 2), ip(0, m0, z + zh - 2)], True)
        s += strecke([(0, links_, z + 5.5), (0, rechts_, z + 5.5)], 1.5)
        if i == 1 and marker > 0.005 and not gruen:
            ende = links_ + (rechts_ - links_) * marker
            s += f'<polygon points="{P([ip(0, links_, z + 4), ip(0, ende, z + 4), ip(0, ende, z + 7), ip(0, links_, z + 7)])}" fill="{INK}"/>'
    return s, (0.02, b), h


def umschlag(regel=True, offen=0.0, brief=0.0, gruen=False):
    """Briefumschlag auf einem Tisch (z = 24), die Klappe an der hinteren Kante. offen: 0 bis
    1, die Klappe dreht um ihre Kante um 180° nach hinten; brief: 0 bis 1, ein Blatt gleitet
    aus dem offenen Umschlag nach hinten, grün als Motiv."""
    r0, a, b, tief = 0.5, 0.6, 0.95, 0.3
    phi = math.pi * offen
    spitze = (r0 + tief * math.cos(phi), b / 2, tief * math.sin(phi) * UNIT_Z)
    klappe = vieleck([(r0, 0, 0), (r0, b, 0), spitze], FL, FEIN)
    s = klappe if phi > math.pi / 2 else ""
    if brief > 0.005:
        ra = r0 + 0.05 - 0.45 * brief
        pts = [ip(ra, 0.1, 0), ip(r0, 0.1, 0), ip(r0, b - 0.1, 0), ip(ra, b - 0.1, 0)]
        s += (f'<polygon points="{P(pts)}" fill="{SIG if gruen else FL}" stroke="{INK}" '
              f'stroke-width="{FEIN}" stroke-linejoin="miter"/>')
        if brief >= 0.6:
            s += strecke([(ra + 0.14, sl(b - 0.26, 0, b), 0), (ra + 0.14, sl(0.4, 0, b), 0)], 1.5)
    s += oben(r0, 0, 0, a, b, w=KANTE)
    s += strecke([(r0 + a, 0, 0), (r0 + tief, b / 2, 0), (r0 + a, b, 0)], 1.5)
    if phi <= math.pi / 2:
        s += klappe
    return s, (r0 + a, b), 9


def kaffeemaschine(regel=True, kaffee=0.0):
    """Kaffeemaschine für Filterkaffee, steht auf der Küchenzeile: Sockel, Säule hinten,
    Kopf mit Schalter, darunter die Kanne. kaffee: 0 bis 1, der Kaffee steigt in der Kanne
    (Punktraster)."""
    a, b = 0.62, 0.8
    s = quader(0, 0, 0, a, b, 3, regel=regel)
    s += quader(0, 0, 3, 0.2, b, 25, regel=regel)
    s += quader(0.3, 0.2, 3, 0.26, 0.4, 13, regel=regel, links=FL)
    if kaffee > 0.005:
        s += flaeche_r(0.56, 0.2, 3, 0.4, 11 * min(1.0, kaffee), fill="url(#nz-raster)", w=1.5)
    s += quader(0, 0, 28, a, b, 7, regel=regel)
    s += punkt_r(a, 0.34, 30.3, 0.12, 2.6)
    return s, (a, b), 35


def eingangstuer(regel=True, offen=0.0):
    """Eingangstür, frei stehend im Rahmen: für eine Szene ohne Raum, in der jemand
    ankommt, eintritt oder draußen bleibt. offen: 0 bis 1, das Blatt dreht um die Kante
    rechts im Bild um 90° nach vorn; offen reicht es 1,1 Einheiten in den Raum."""
    b, h, t = 1.5, 78, 0.2
    s = quader(0, 0, 0, t, t, h, regel=regel)
    s += quader(0, 0, h, t, b, 6, regel=regel)
    s += quader(0, b - t, 0, t, t, h, regel=regel)
    s += strecke([(t, t, 0), (t, b - t, 0)], FEIN)
    psi = math.pi / 2 * offen
    tb = b - 2 * t
    T = lambda u, z: ip(t + u * math.sin(psi), t + u * math.cos(psi), z)
    feld = lambda u0, u1, za, zb: [T(u0, za), T(u1, za), T(u1, zb), T(u0, zb)]
    s += (f'<polygon points="{P(feld(0, tb, 0, h))}" fill="{FL}" stroke="{INK}" '
          f'stroke-width="{KANTE}" stroke-linejoin="miter"/>')
    for za, zb in ((9, 33), (43, 69)):
        s += (f'<polygon points="{P(feld(0.2, tb - 0.2, za, zb))}" fill="none" stroke="{INK}" '
              f'stroke-width="1.5" stroke-linejoin="miter"/>')
    s += f'<path d="M{P([T(tb - 0.3, 38)])} L{P([T(tb - 0.1, 38)])}" fill="none" stroke="{INK}" stroke-width="{KANTE}"/>'
    return s, (t + tb * math.sin(psi), b), h + 6


def sofa(regel=True):
    """Ein Sitz eines Sofas: Polster bis zum Boden, die Lehne hinten (−r); wer sitzt, blickt
    nach rechts vorn. Mehrere Sitze stehen bündig nebeneinander und geben ein Sofa; jeder
    ist ein eigenes Ding, damit auf jedem jemand sitzen kann."""
    a, b = 0.95, 0.95
    s = quader(0, 0, 0, 0.15, b, 34, regel=regel)
    s += quader(0.15, 0, 0, a - 0.15, b, 15, regel=regel)
    s += strecke([(a, 0, 8), (a, b, 8)], 1.5)
    return s, (a, b), 34


SITZE["sofa"] = dict(hoehe=15, theta=45, flaeche=(0.95, 0.95))


def couchtisch(regel=True):
    """Niedriger Tisch vor dem Sofa: Platte auf vier Beinen."""
    a, b = 0.8, 1.3
    s = ""
    for r, l in ((0.1, b - 0.1), (0.1, 0.1), (a - 0.1, 0.1)):
        s += stab((r, l, 0), (r, l, 10))
    s += quader(0, 0, 10, a, b, 3, regel=regel)
    s += stab((a - 0.1, b - 0.1, 0), (a - 0.1, b - 0.1, 10))
    return s, (a, b), 13


def stehlampe(regel=True):
    """Stehlampe: Fuß, Stange, eckiger Schirm."""
    s = quader(0.1, 0.1, 0, 0.4, 0.4, 3, regel=regel)
    s += stab((0.3, 0.3, 3), (0.3, 0.3, 56))
    s += quader(0.04, 0.04, 56, 0.52, 0.52, 14, regel=regel)
    return s, (0.6, 0.6), 70


def wandbild(regel=True):
    """Bild an der Wand (z um 44): Rahmen, darin eine Landschaft aus zwei Linien."""
    b, h = 1.1, 30
    s = brett(0, 0, 0, b, h)
    s += flaeche_r(0, 0.16, 6, b - 0.32, h - 12, fill=PAPIER, w=1.5)
    s += strecke([(0, b - 0.16, 12), (0, 0.72, 18), (0, 0.5, 13), (0, 0.32, 20), (0, 0.16, 15)], 1.5)
    return s, (0.02, b), h


def empfangstresen(regel=True):
    """Empfangstresen: vorn (+r) die hohe Front mit Schildfeld und Klingel, dahinter die
    Arbeitsplatte mit Bildschirm von hinten. Wer empfängt, sitzt bei −r und blickt nach
    rechts vorn; wer ankommt, steht bei +r davor."""
    a, b = 0.9, 2.4
    s = quader(0, 0, 0, 0.5, b, 24, regel=regel)
    s += quader(0.12, 1.3, 24, 0.24, 0.4, 1.5, regel=regel)
    s += stab((0.24, 1.5, 25.5), (0.24, 1.5, 29))
    s += brett(0.24, 1.05, 29, 0.9, 16)
    s += quader(0.5, 0, 0, a - 0.5, b, 36, regel=regel)
    s += flaeche_r(a, 0.7, 14, 1.0, 12, w=FEIN)
    s += strecke([(a, sl(1.5, 0, b), 20), (a, sl(1.05, 0, b), 20)], 1.5)
    s += quader(0.6, 0.3, 36, 0.2, 0.2, 3, regel=regel, links=INK)
    return s, (a, b), 45


# ── Dinge der Orte Ausstellung, Bücherei, Werkstatt, Haltestelle und Schule (entschieden am
#    24. 12. 2026, DINGE.md). Eckig, Kanten 3 px, linke Seite im Punktraster; rund sind nur die
#    Räder des Bücherwagens.

def vitrine(regel=True):
    """Vitrine: Sockel mit Leiste, darauf ein Glaskasten nur als Umriss, darin ein Stück."""
    a, b, h = 0.9, 1.3, 26
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += strecke([(a, 0, 5), (a, b, 5)], FEIN)
    s += quader(0.24, 0.44, h, 0.42, 0.42, 17, regel=regel, kante=FEIN)
    s += strecke([(0.66, 0.44, h + 11), (0.66, 0.86, h + 11)], 1.5)
    s += quader(0, 0, h, a, b, 34, oben="none", rechts="none", links="none", kante=FEIN, schmal=False)
    return s, (a, b), h + 34


def sockel(regel=True):
    """Sockel mit einem Stück: eine eckige Form aus zwei Körpern, wie ein Pokal oder eine Plastik."""
    s = quader(0, 0, 0, 0.8, 0.8, 30, regel=regel)
    s += strecke([(0.8, 0, 5), (0.8, 0.8, 5)], FEIN)
    s += quader(0.2, 0.2, 30, 0.4, 0.4, 18, regel=regel)
    s += quader(0.08, 0.08, 48, 0.64, 0.64, 14, regel=regel)
    return s, (0.8, 0.8), 62


def stellwand(regel=True):
    """Stellwand auf zwei Füßen: zwei gerahmte Blätter, unter jedem eine Zeile."""
    b, h = 2.4, 56
    s = _staender(0.15, 0.2, b - 0.2, regel)
    s += brett(0.15, 0, 10, b, h)
    for l0 in (0.3, 1.35):
        s += flaeche_r(0.15, l0, 34, 0.75, 24, fill=PAPIER, w=1.5)
        s += strecke([(0.15, l0 + 0.75, 40), (0.15, l0 + 0.45, 48), (0.15, l0 + 0.28, 42), (0.15, l0, 50)], 1.5)
        s += zeilen_r(0.15, l0 + 0.75, ((24, 0.5),), 1.0, feld=(0, b))
    return s, (0.35, b), h + 10


def _buecher(r, l0, z, lang, hoch, regel, schritt=(0.2, 0.26, 0.18, 0.3)):
    """Eine Reihe Bücher bündig mit der Vorderkante: ein Block, die Rücken als Haarlinien in
    ungleichem Abstand."""
    s = quader(r, l0, z, 0.48, lang, hoch, regel=regel, links=FL, kante=FEIN)
    k, i = l0 + schritt[0], 0
    while k < l0 + lang - 0.15:
        s += strecke([(r + 0.48, k, z), (r + 0.48, k, z + hoch)], 1.5)
        i += 1
        k += schritt[i % len(schritt)]
    return s


def buecherregal(regel=True):
    """Bücherregal mit vier Böden, offen zur hellen rechten Seite: je Boden eine Reihe Bücher,
    ungleich lang, in zwei Fächern liegt ein Stapel daneben."""
    a, b, h = 0.6, 2.1, 70
    s = brett(0, 0, 0, b, h)
    seite = [ip(0, b, 0), ip(a, b, 0), ip(a, b, h), ip(0, b, h)]
    for z, lang, stapel in ((0, 1.8, 0), (17, 1.25, 1), (34, 1.6, 0), (51, 1.0, 1)):
        s += oben(0, 0, z, a, b, w=KANTE)
        s += _buecher(0.12, 0.15, z, lang, 13 if z != 34 else 11, regel)
        if stapel:
            s += quader(0.12, 0.15 + lang + 0.2, z, 0.48, 0.42, 6, regel=regel, links=FL, kante=FEIN)
            s += strecke([(0.6, 0.15 + lang + 0.2, z + 3), (0.6, 0.15 + lang + 0.62, z + 3)], 1.5)
    s += oben(0, 0, h, a, b, w=KANTE)
    s += f'<polygon points="{P(seite)}" fill="url(#nz-raster)" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    s += stab((a, 0, 0), (a, 0, h))
    return s, (a, b), h


def buecherwagen(regel=True):
    """Bücherwagen: zwei Böden mit Büchern auf kleinen runden Rädern, hinten ein Griff."""
    a, b = 0.6, 1.2
    s = ""
    for r in (0.06, a - 0.06):
        s += stab((r, 0.04, 8), (r, 0.04, 44))
    s += stab((0.06, 0.04, 44), (a - 0.06, 0.04, 44))
    s += stab((0.06, b - 0.04, 8), (0.06, b - 0.04, 29))
    s += quader(0, 0, 8, a, b, 3, regel=regel)
    s += _buecher(0.06, 0.18, 11, 0.8, 12, regel)
    s += quader(0, 0, 26, a, b, 3, regel=regel)
    s += _buecher(0.06, 0.3, 29, 0.6, 11, regel, (0.22, 0.18, 0.28))
    s += stab((a - 0.06, b - 0.04, 8), (a - 0.06, b - 0.04, 26))
    for l in (0.22, b - 0.22):
        s += rad_r(a, l, 4.5, 4.5)
    return s, (a, b), 44


def werkzeugwand(regel=True):
    """Werkzeugwand an der Wand (z um 30): Lochplatte als Brett, daran Hammer, Säge,
    Schraubenschlüssel und drei Schraubendreher als einfache Formen."""
    b, h = 2.2, 40
    s = brett(0, 0, 0, b, h)
    # Hammer: Stiel und Kopf
    s += strecke([(0, 1.9, 8), (0, 1.9, 29)], KANTE) + punkt_r(0, 1.72, 28, 0.36, 6)
    # Säge: Blatt als Trapez, Griff in Tinte
    s += vieleck([(0, 1.5, 16), (0, 0.95, 19), (0, 0.95, 24), (0, 1.5, 28)], FL, FEIN)
    s += punkt_r(0, 1.5, 15, 0.14, 14)
    # Schraubenschlüssel: Schaft schräg, zwei Mäuler
    s += strecke([(0, 0.72, 10), (0, 0.42, 30)], KANTE)
    s += punkt_r(0, 0.64, 7, 0.16, 5) + punkt_r(0, 0.34, 29, 0.16, 5)
    # Schraubendreher: Griff in Tinte, Klinge als Linie
    for l in (0.95, 1.2, 1.45):
        s += punkt_r(0, l - 0.05, 8, 0.1, 5) + strecke([(0, l, 2), (0, l, 8)], FEIN)
    return s, (0.02, b), h


def hocker(regel=True):
    """Hocker: quadratischer Sitz auf vier Beinen, ohne Lehne; darauf kann eine Figur sitzen."""
    a = 0.7
    s = stab((0.08, 0.08, 0), (0.08, 0.08, 12)) + stab((0.08, a - 0.08, 0), (0.08, a - 0.08, 12))
    s += stab((a - 0.08, 0.08, 0), (a - 0.08, 0.08, 12))
    s += quader(0, 0, 12, a, a, 3, regel=regel)
    s += stab((a - 0.08, a - 0.08, 0), (a - 0.08, a - 0.08, 12))
    return s, (a, a), 15


SITZE["hocker"] = dict(hoehe=15, theta=45, flaeche=(0.7, 0.7))


def geraet(regel=True):
    """Gerät zur Reparatur (z um 24, auf einem Tisch): Gehäuse mit aufgeklapptem Deckel,
    vorn ein Feld mit zwei Zeilen und ein Drehknopf."""
    a, b, h = 0.55, 0.9, 14
    s = brett(0, 0, h, b, 11, w=FEIN)
    s += quader(0, 0, 0, a, b, h, regel=regel)
    s += flaeche_r(a, min(sl(0.4, 0, b), sl(0.74, 0, b)), 3.5, 0.34, 7, w=1.5)
    s += punkt_r(a, min(sl(0.14, 0, b), sl(0.24, 0, b)), 5, 0.1, 4)
    s += oben(0.15, 0.2, h, 0.25, 0.5, fill=PAPIER, w=1.5)
    return s, (a, b), h + 11


def wartehaus(regel=True):
    """Wartehaus der Haltestelle: Rückwand aus Glas mit zwei Sprossen und einem Fahrplan,
    hinten eine Seitenwand, innen eine Bank ohne Lehne, flaches Dach auf zwei Pfosten vorn.
    Offen zur hellen rechten Seite (+r), dort hält der Bus."""
    a, b, h = 1.4, 3.2, 66
    s = stab((0.1, 0.1, 0), (0.1, 0.1, 6)) + stab((0.1, b - 0.1, 0), (0.1, b - 0.1, 6))
    s += flaeche_l(0.1, 0.1, 6, 1.0, h - 6, fill=PAPIER, w=FEIN)
    s += brett(0.1, 0.1, 6, b - 0.2, h - 6, fill=PAPIER)
    for l in (1.1, 2.1):
        s += strecke([(0.1, l, 6), (0.1, l, h)], FEIN)
    # Fahrplan: Blatt mit Kopf und drei Zeilen, links im Bild
    l0, l1 = sorted((sl(2.3, 0, b), sl(2.9, 0, b)))
    s += flaeche_r(0.1, l0, 26, 0.6, 28, w=FEIN)
    s += zeilen_r(0.1, 2.78, ((47, 0.36), (40, 0.3), (34, 0.36), (28 + 4, 0.24)), 4.0, w=1.5, feld=(0, b))
    # Bank
    for l in (0.5, 1.9):
        s += stab((0.3, l, 0), (0.3, l, 14)) + stab((0.7, l, 0), (0.7, l, 14))
    s += quader(0.22, 0.35, 14, 0.56, 1.7, 3, regel=regel)
    # Pfosten vorn, dann das Dach
    s += stab((a - 0.1, 0.1, 0), (a - 0.1, 0.1, h)) + stab((a - 0.1, b - 0.1, 0), (a - 0.1, b - 0.1, h))
    s += quader(0, 0, h, a, b, 5, regel=regel)
    return s, (a, b), h + 5


def haltestellenschild(regel=True):
    """Haltestellenschild: Mast auf einem Fuß, oben eine Tafel mit dem H aus drei geraden
    Strichen, darunter ein kleiner Fahrplan mit zwei Zeilen."""
    s = quader(0.1, 0.1, 0, 0.4, 0.4, 4, regel=regel)
    s += quader(0.2, 0.2, 4, 0.2, 0.2, 52, regel=regel)
    s += flaeche_r(0.4, 0.1, 30, 0.4, 16, w=FEIN)
    s += strecke([(0.4, 0.42, 41), (0.4, 0.18, 41)], 1.5) + strecke([(0.4, 0.42, 35), (0.4, 0.26, 35)], 1.5)
    s += brett(0.4, 0, 56, 0.6, 22)
    for l in (0.18, 0.42):
        s += strecke([(0.4, l, 60), (0.4, l, 74)], KANTE)
    s += strecke([(0.4, 0.18, 67), (0.4, 0.42, 67)], KANTE)
    return s, (0.6, 0.6), 78


def schule(regel=True):
    """Schule im Maß der Figur: zwei Geschosse mit flachem Dach, breite Fenster in zwei
    Reihen, Eingang in der Mitte mit Vordach und Stufe, auf dem Dach ein Aufbau."""
    a, b, h = 2.6, 7.4, 128
    s = quader(0, 0, 0, a, b, h, regel=regel)
    s += quader(0.9, 2.9, h, 1.3, 1.6, 14, regel=regel)
    s += strecke([(a, 0, 64), (a, 2.75, 64)], FEIN) + strecke([(a, 4.65, 64), (a, b, 64)], FEIN)
    for l in (0.4, 1.6, 4.85, 6.05):
        s += fenster(a, l, 26, 0.95, 30)
    for l in (0.4, 1.6, 3.22, 4.85, 6.05):
        s += fenster(a, l, 86, 0.95, 30)
    s += tuer(a, 3.05, 4, 1.3, 68)
    s += quader(a, 2.75, 76, 0.5, 1.9, 4, regel=regel)
    s += quader(a, 2.75, 0, 0.5, 1.9, 4, regel=regel)
    return s, (a + 0.5, b), h + 14


def tischtennisplatte(regel=True):
    """Tischtennisplatte aus Stein: Platte auf zwei Wangen, Mittellinie und Netz als Brett."""
    a, b = 1.5, 2.7
    s = ""
    for l in (0.5, b - 0.8):
        s += quader(0.25, l, 0, a - 0.5, 0.3, 20, regel=regel)
    s += quader(0, 0, 20, a, b, 3, regel=regel)
    s += strecke([(a / 2, 0.02, 23), (a / 2, b - 0.02, 23)], 1.5)
    s += flaeche_l(0, b / 2, 23, a, 7, fill=FL, w=FEIN)
    return s, (a, b), 30


# ── Kalenderblatt und Regionkarte (26. 12. 2026): Frist und Gebiet, die beiden Lücken, die
#    nach dem Ausbau der Bibliothek blieben.


def _ziffern(pt, zahl, x0, y0, w, h, abstand, dick):
    """Eine zweistellige Zahl aus geraden Strichen wie auf der Aufrufanzeige. pt(x, y) legt
    einen Punkt der Fläche (x nach rechts, y nach oben) in den Raum."""
    s = ""
    for n, z in enumerate(f"{zahl:02d}"):
        links_ = x0 + n * (w + abstand) - (0.4 * w if z == "1" else 0)     # die 1 ist nur ein Strich
        q = lambda u, v: pt(links_ + u * w, y0 + v * h / 2)
        seg = {"a": ((0, 2), (1, 2)), "b": ((1, 2), (1, 1)), "c": ((1, 1), (1, 0)), "d": ((0, 0), (1, 0)),
               "e": ((0, 1), (0, 0)), "f": ((0, 2), (0, 1)), "g": ((0, 1), (1, 1))}
        for k in SEGMENTE[z]:
            s += stab(q(*seg[k][0]), q(*seg[k][1]), dick)
    return s


KALENDER_Z = 36      # so hoch hängt das Kalenderblatt; so tief fallen seine Blätter


def kalenderblatt(regel=True, abgerissen=0.0, marker=0.0, gruen=False):
    """Abreißkalender an der Wand (z = 36), das Bild für eine Frist: Kopf in Tinte, darunter
    das Blatt des Tages mit seiner Zahl. abgerissen: 0 bis 3, je Schritt löst sich ein Blatt
    unten von der Wand, fällt und bleibt auf dem Boden liegen; darunter steht der nächste Tag
    (12, 13, 14), am Ende die leere Rückwand. marker: 0 bis 1, die 14 ist der Stichtag, sie
    wird markiert, grün als Motiv, auch wenn sie schon am Boden liegt."""
    b, hoch, kopf = 1.3, 52, 10
    bh = hoch - kopf                         # Höhe eines Blatts in Bildpunkten

    def tagesblatt(i, e):
        """Blatt i beim Fortschritt e: 0 hängt es, 1 liegt es auf dem Boden."""
        phi = math.pi / 2 * min(1.0, e * 1.15) ** 1.5        # von der Wand in die Waagerechte
        ziel_r, ziel_l = (0.4, 1.35, 1.1)[i], (0.3, -0.5, 1.35)[i]
        fall = e * e
        rm = ziel_r * e + math.sin(phi) * bh / UNIT_Z / 2
        zm = bh / 2 * (1 - fall) - KALENDER_Z * fall
        lm = ziel_l * e + 0.22 * math.sin(2 * math.pi * e)
        unten = math.cos(phi) * bh / 2                       # nie unter den Boden
        zm = max(zm, unten - KALENDER_Z)

        def pt(x, y):
            v = y - bh / 2
            return (rm - math.sin(phi) * v / UNIT_Z, lm + sl(b - x, 0, b), zm + math.cos(phi) * v)
        t = vieleck([pt(0, 0), pt(b, 0), pt(b, bh), pt(0, bh)], FL, KANTE)
        if i == 2 and marker > 0.005:
            m1 = 0.16 + (b - 0.32) * marker
            t += _feld([ip(*pt(x, y)) for x, y in ((0.16, 11), (m1, 11), (m1, 36), (0.16, 36))], gruen)
        t += _ziffern(pt, 12 + i, 0.17, 15.5, 0.3, 16, 0.18, KANTE)
        return t + strecke([pt(0.4, 5.5), pt(b - 0.4, 5.5)], FEIN)

    s = brett(0, 0, 0, b, hoch)
    n = int(min(3, abgerissen) + 1e-6)
    rest = min(3, abgerissen) - n
    liegt = "".join(tagesblatt(i, 1.0) for i in range(n))
    if rest > 0.005:
        s += tagesblatt(n + 1, 0.0) if n < 2 else ""
    elif n < 3:
        s += tagesblatt(n, 0.0)
    s += punkt_r(0, 0, bh, b, kopf)
    for l in (0.36, b - 0.36):
        loch = [ip(0, l + dl, bh + dz) for dl, dz in ((-0.05, 3.8), (0.05, 3.8), (0.05, 6.2), (-0.05, 6.2))]
        s += f'<polygon points="{P(loch)}" fill="{FL}"/>'
    s += liegt
    if rest > 0.005:
        s += tagesblatt(n, rest)
    return s, (0.02, b), hoch


REGION = {           # Gemeinden der Regionkarte: Ecken (r, l), gemeinsame Grenzen teilen ihre Ecken
    "nord": [(0.5, 0.0), (1.9, 0.25), (1.8, 1.5), (0.3, 1.2)],
    "ost": [(1.9, 0.25), (3.3, 0.0), (4.4, 0.9), (3.0, 1.7), (1.8, 1.5)],
    "sued": [(4.4, 0.9), (4.1, 2.1), (4.4, 3.0), (3.0, 3.6), (3.0, 1.7)],
    "mitte": [(1.8, 1.5), (3.0, 1.7), (3.0, 3.6), (1.7, 3.3)],
    "west": [(0.3, 1.2), (1.8, 1.5), (1.7, 3.3), (0.6, 3.6), (0.0, 2.3)],
}
REGION_RAND = [(0.5, 0.0), (1.9, 0.25), (3.3, 0.0), (4.4, 0.9), (4.1, 2.1), (4.4, 3.0), (3.0, 3.6),
               (1.7, 3.3), (0.6, 3.6), (0.0, 2.3), (0.3, 1.2)]


def _waende(ecken, z, h, regel):
    """Die sichtbaren Seiten eines Prismas über einem Umriss: zur rechten Seite hell, zur
    linken wie bei jedem Ding dunkel. Der Umriss läuft von oben gesehen r nach l."""
    s = ""
    for (r0, l0), (r1, l1) in zip(ecken, ecken[1:] + ecken[:1]):
        nr, nl = l1 - l0, r0 - r1            # Normale nach außen
        if nr + nl <= 1e-6:
            continue
        s += vieleck([(r0, l0, z), (r1, l1, z), (r1, l1, z + h), (r0, l0, z + h)],
                     FL if nr > nl else links_fuellung(h, regel))
    return s


def _schnitt(poly, fenster_):
    """Schnitt zweier konvexer Vielecke im Bild (Sutherland und Hodgman)."""
    mx = sum(x for x, _ in fenster_) / len(fenster_)
    my = sum(y for _, y in fenster_) / len(fenster_)
    for (ax, ay), (bx, by) in zip(fenster_, fenster_[1:] + fenster_[:1]):
        d = lambda p: (bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax)
        sinn = 1 if d((mx, my)) > 0 else -1
        neu = []
        for p, q in zip(poly, poly[1:] + poly[:1]):
            dp, dq = d(p) * sinn, d(q) * sinn
            if dp >= 0:
                neu.append(p)
            if dp * dq < 0:
                t = dp / (dp - dq)
                neu.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
        poly = neu
        if not poly:
            break
    return poly


def _haeuschen(r, l, z, e):
    """Ein Ort auf der Regionkarte: ein kleines Haus, wächst mit e aus seinem Grund."""
    a, b, h, first = 0.42 * e, 0.5 * e, 8 * e, 7 * e
    r, l, m = r - a / 2, l - b / 2, a / 2
    p = lambda dr, dl, dz: (r + dr, l + dl, z + dz)
    s = vieleck([p(0, b, 0), p(a, b, 0), p(a, b, h), p(m, b, h + first), p(0, b, h)], "url(#nz-raster)", FEIN)
    s += vieleck([p(a, 0, 0), p(a, b, 0), p(a, b, h), p(a, 0, h)], FL, FEIN)
    return s + vieleck([p(m, 0, h + first), p(a, 0, h), p(a, b, h), p(m, b, h + first)], FL, FEIN)


def regionkarte(regel=True, orte=3.0, weg=0.0, gehoben=0.0, luecke=0.0, gruen=False):
    """Eine Region als Platte auf dem Boden, um die Figuren stehen: fünf Gemeinden mit ihren
    Grenzen, ein See mit Abfluss. Sie liegt in der Isometrie wie jedes Ding, eine Draufsicht
    gibt es nicht. orte: 0 bis 3 Häuser; weg: 0 bis 1, die Verbindung über die Orte; gehoben:
    0 bis 1, eine Gemeinde steigt aus der Platte, grün als Motiv; luecke: 0 bis 1, eine
    Gemeinde fehlt, an ihrer Stelle ist ein Loch."""
    h, steig = 8, 13 * gehoben
    s = _waende(REGION_RAND, 0, h, regel) + vieleck([(r, l, h) for r, l in REGION_RAND])
    see = [(0.45, 1.75), (0.95, 1.6), (1.3, 1.95), (1.05, 2.4), (0.5, 2.35)]
    fluss = [(1.05, 2.4), (0.8, 2.38), (0.95, 2.85), (0.86, 3.529), (1.08, 3.469), (1.17, 2.9)]
    s += vieleck([(r, l, h) for r, l in see[:4] + fluss[1:2] + see[4:]], "url(#nz-raster)", FEIN)
    s += f'<polygon points="{P([ip(r, l, h) for r, l in fluss])}" fill="url(#nz-raster)"/>'
    for ufer in (fluss[1:4], [fluss[0], fluss[5], fluss[4]]):
        s += strecke([(r, l, h) for r, l in ufer], FEIN)
    for g in ([(1.9, 0.25), (1.8, 1.5), (0.3, 1.2)], [(4.4, 0.9), (3.0, 1.7), (1.8, 1.5), (1.7, 3.3)],
              [(3.0, 1.7), (3.0, 3.6)]):
        s += strecke([(r, l, h) for r, l in g], FEIN)
    if luecke > 0.005:
        rand = [ip(r, l, h) for r, l in REGION["ost"]]
        grund = _schnitt([ip(r, l, h * (1 - luecke)) for r, l in REGION["ost"]], rand)
        s += f'<polygon points="{P(rand)}" fill="{FL}"/>'
        s += f'<polygon points="{P(grund)}" fill="{INK if luecke > 0.3 else FL}"/>'
        s += f'<polygon points="{P(rand)}" fill="none" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    punkte = [(1.1, 0.72), (3.72, 2.35), (2.35, 2.5)]
    # der Weg: bis zur Grenze der mittleren Gemeinde, auf ihr, dann an ihrer Wand hinab und weiter
    lauf = [(1.1, 0.72, h), (1.42, 1.9, h), (1.76, 2.14, h), (1.76, 2.14, h + steig), (2.35, 2.5, h + steig),
            (3.0, 2.44, h + steig), (3.0, 2.44, h), (3.72, 2.35, h)]
    teil = [math.dist((a[0], a[1], a[2] / UNIT_Z), (c[0], c[1], c[2] / UNIT_Z)) for a, c in zip(lauf, lauf[1:])]

    def strasse(von, bis):
        """Der Weg vom Punkt von zum Punkt bis, so weit er gezogen ist."""
        rest, pts = sum(teil) * weg - sum(teil[:von]), [lauf[von]]
        for a, c, lang in zip(lauf[von:bis], lauf[von + 1:bis + 1], teil[von:bis]):
            if rest <= 1e-9:
                break
            e = min(1.0, rest / lang) if lang > 1e-9 else 1.0
            pts.append(tuple(x + (y - x) * e for x, y in zip(a, c)))
            rest -= lang
        return strecke(pts, KANTE) if len(pts) > 1 else ""

    s += strasse(0, 2)
    if gehoben > 0.005:
        s += _waende(REGION["mitte"], h, steig, regel)
        s += vieleck([(r, l, h + steig) for r, l in REGION["mitte"]], SIG if gruen else FL)
    s += strasse(3, 7)
    for i in (0, 2, 1):                      # von hinten nach vorn
        e = anteil(orte, i)
        if e > 0.005:
            s += _haeuschen(*punkte[i], h + (steig if i == 2 else 0), e)
    return s, (4.4, 3.6), h + 17


DINGE = [
    ("tisch", "Tisch", tisch),
    ("stuhl", "Stuhl", stuhl),
    ("stuhl-hinten", "Stuhl von hinten", stuhl_hinten),
    ("laptop", "Laptop", laptop),
    ("laptop-hinten", "Laptop von hinten", laptop_hinten),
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
    ("klappe", "Filmklappe", klappe),
    ("vorhang", "Vorhang", vorhang),
    ("kloetze", "Bauklötze", kloetze),
    ("waschmaschine", "Waschmaschine", waschmaschine),
    ("fahne", "Fahne", fahne),
    ("haus-gross", "Haus mit Eingang", haus_gross),
    ("rathaus", "Rathaus", rathaus),
    ("hauszeile", "Häuserzeile", hauszeile),
    ("hof", "Hofgebäude", hof),
    ("traktor-gross", "Traktor im Maß der Figur", traktor_gross),
    ("wohnhaus", "Wohnhaus, klein", wohnhaus),
    ("wohnblock", "Wohnblock, klein", wohnblock),
    ("hochhaus", "Hochhaus, klein", hochhaus),
    ("baum-klein", "Stadtbaum, klein", baum_klein),
    ("baum-gross", "Großer Baum", baum_gross),
    ("tresen", "Schalterplatz", tresen),
    ("aufrufanzeige", "Aufrufanzeige", aufrufanzeige),
    ("absperrung", "Absperrung", absperrung),
    ("stuhlstapel", "Stuhlstapel", stuhlstapel),
    ("garderobe", "Garderobe", garderobe),
    ("blatt", "Blatt", blatt),
    ("aushang", "Aushang", aushang),
    ("wandkarte", "Wandkarte", wandkarte),
    ("truhe", "Truhe", truhe),
    ("tresor", "Tresor", tresor),
    ("tuerschild", "Türschild", tuerschild),
    ("ortsschild", "Ortsschild", ortsschild),
    ("wegweiser", "Wegweiser", wegweiser),
    ("kartenstapel", "Kartenstapel", kartenstapel),
    ("stempel", "Stempel mit Kissen", stempel),
    ("haftnotizen", "Haftnotizen", haftnotizen),
    ("umschlag", "Briefumschlag", umschlag),
    ("kaffeemaschine", "Kaffeemaschine", kaffeemaschine),
    ("eingangstuer", "Eingangstür", eingangstuer),
    ("sofa", "Sofa, ein Sitz", sofa),
    ("couchtisch", "Couchtisch", couchtisch),
    ("stehlampe", "Stehlampe", stehlampe),
    ("wandbild", "Wandbild", wandbild),
    ("empfangstresen", "Empfangstresen", empfangstresen),
    ("vitrine", "Vitrine", vitrine),
    ("sockel", "Sockel mit Stück", sockel),
    ("stellwand", "Stellwand", stellwand),
    ("buecherregal", "Bücherregal", buecherregal),
    ("buecherwagen", "Bücherwagen", buecherwagen),
    ("werkzeugwand", "Werkzeugwand", werkzeugwand),
    ("hocker", "Hocker", hocker),
    ("geraet", "Gerät zur Reparatur", geraet),
    ("wartehaus", "Wartehaus", wartehaus),
    ("haltestellenschild", "Haltestellenschild", haltestellenschild),
    ("schule", "Schule", schule),
    ("tischtennisplatte", "Tischtennisplatte", tischtennisplatte),
    ("kalenderblatt", "Kalenderblatt", kalenderblatt),
    ("regionkarte", "Regionkarte", regionkarte),
]


# ── Leben im Hintergrund (entschieden am 21. 12. 2026, DINGE.md) ────────────
# Ein Gerät lebt leise in Schlägen, dazwischen Ruhe; nur Tinte und Weiß, nie grün. Je Lauf
# die Dinge, die ihn kennen, die Länge eines Schlags und der Abstand von Schlag zu Schlag
# (Bilder bei 30 fps). Wann ein Schlag liegt, entscheidet build-kamera.py: nur solange
# sonst nichts geschieht.
LAEUFE = {
    "zeile": {"dinge": ("bildschirm",), "bilder": 27, "takt": 90,
              "text": "die letzte Zeile geht hart weg und schreibt sich in 15 Bildern neu"},
    "cursor": {"dinge": ("bildschirm",), "bilder": 15, "takt": 30,
               "text": "der Schreibstrich nach der letzten Zeile ist 15 Bilder aus"},
    "sekunde": {"dinge": ("uhr",), "bilder": 1, "takt": 30,
                "text": "der Sekundenzeiger springt jede Sekunde hart um 6°"},
    "lampen": {"dinge": ("server",), "bilder": 22, "takt": 54,
               "text": "die Leuchten gehen von oben nach unten kurz aus"},
    "trommel": {"dinge": ("waschmaschine",), "bilder": 60, "takt": 96,
                "text": "die Trommel dreht eine halbe Umdrehung, hält und dreht zurück"},
}
SEKUNDE_AB = 20      # vor dem ersten Schlag steht der Sekundenzeiger auf 20, nicht auf dem Minutenzeiger
WIND_GRAD = 2.5      # so weit neigt sich eine Krone bei voller Böe (Grad), Baum und Kulisse


def stoss(c, hin, halten, zurueck, kurve):
    """0 … 1 … 0: hin auf der Kurve, halten, zurück auf der Kurve; außerhalb 0."""
    if c < 0 or c >= hin + halten + zurueck:
        return 0.0
    if c < hin:
        return kurve(c / hin)
    if c < hin + halten:
        return 1.0
    return 1.0 - kurve((c - hin - halten) / zurueck)


def lauf_werte(lauf, c, n, werte, kurve):
    """Werte eines lebenden Dings in einem Bild: c ist das Bild im laufenden Schlag oder None,
    n die Zahl der Schläge, die bis dahin begonnen haben, werte die Werte aus Zustand und Spur
    (oder None), kurve die Hauskurve."""
    w = dict(werte or {})
    if lauf == "zeile":
        if c is not None:
            neu = 2.0 if c < 12 else 2.0 + kurve(min((c - 12) / 15, 1.0))
            w["zeilen"] = min(w.get("zeilen", 3.0), neu)
    elif lauf == "cursor":
        w["cursor"] = (c is None and w.get("zeilen", 3.0) >= 3 and w.get("haken", 0.0) < 0.005
                       and w.get("balken", 0.0) < 0.005)
    elif lauf == "sekunde":
        w["sekunde"] = (SEKUNDE_AB + n) % 60
    elif lauf == "lampen":
        w["aus"] = tuple(z for k, z in enumerate((34, 20, 6)) if c is not None and 8 * k <= c < 8 * k + 5)
    elif lauf == "trommel":
        w["drehung"] = math.pi * stoss(c, 24, 12, 24, kurve) if c is not None else 0.0
    else:
        raise ValueError(f"unbekannter Lauf „{lauf}“ ({', '.join(LAEUFE)})")
    return w


def im_mass(key, s=2.0, spiegel=False):
    """Ein Ding in der Geometrie um s vergrößert, für das Video s = 2 (VIDEO.md).
    Kanten, Linien und Punktraster bleiben wie im Szenenmaß, Tinte füllt eine linke
    Seitenfläche nur bis DUNKEL_BIS Bildpunkte im Bild. Ein Ding als Bild zu
    vergrößern verdoppelt dagegen alle Striche. Gibt SVG samt Raster, Grundfläche
    (a, b) und Höhe im Bild zurück; Ursprung wie bei den Vorlagen."""
    global SK, SPIEGEL
    fn = {k: fn for k, _, fn in DINGE}[key]
    alt, SK = SK, s
    alt_sp, SPIEGEL = SPIEGEL, spiegel
    try:
        svg, ab, h = fn()
    finally:
        SK, SPIEGEL = alt, alt_sp
    return DEFS + svg, (ab[::-1] if spiegel else ab), h * s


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


def ding_zustand(key, werte=None, s=None, gruen=False, spiegel=False):
    """Ein Ding mit Werten, in der Geometrie um s vergrößert (wie im_mass, ohne
    Raster-Definition). gruen: das Ding trägt das Grün (es ist Motiv der
    Einstellung). spiegel: das Ding zeigt nach links vorn, die Grundfläche ist
    dann (b, a). Gibt SVG, Grundfläche (a, b) und Höhe im Szenenmaß zurück."""
    global SK, SPIEGEL
    kw = dict(werte or {})
    if ZUSTAENDE["dinge"].get(key, {}).get("gruen"):
        kw["gruen"] = gruen
    alt, alt_sp = SK, SPIEGEL
    if s is not None:
        SK = s
    SPIEGEL = spiegel
    try:
        svg, ab, h = FN[key](**kw)
    finally:
        SK, SPIEGEL = alt, alt_sp
    return svg, (ab[::-1] if spiegel else ab), h


def ding_teil(key, teil, s=None, spiegel=False):
    """Ein Teil eines Dings (Stuhl von hinten: „sitz“, „lehne“), gezeichnet wie ding_zustand."""
    global SK, SPIEGEL
    alt, alt_sp = SK, SPIEGEL
    if s is not None:
        SK = s
    SPIEGEL = spiegel
    try:
        svg, ab, h = FN[key](teil=teil)
    finally:
        SK, SPIEGEL = alt, alt_sp
    return svg, (ab[::-1] if spiegel else ab), h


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


def _hauskurve(t):
    """Hauskurve cubic-bezier(.2, 0, 0, 1) für den Bogen (build-bewegung.py rechnet dieselbe)."""
    lo, hi = 0.0, 1.0
    for _ in range(40):
        u = (lo + hi) / 2
        x = 3 * (1 - u) ** 2 * u * 0.2 + u ** 3
        lo, hi = (u, hi) if x < t else (lo, u)
    u = (lo + hi) / 2
    return 3 * (1 - u) * u ** 2 + u ** 3


def leben_bogen():
    """Leben im Hintergrund im Videomaß 2: je Lauf vier Bilder aus einem Schlag, dazu Baum
    und Fahne bei Windstille, halber und voller Böe und in der stärksten Böe (Regen)."""
    m = 2.0
    zellen_breite, zeile = 210, 290
    reihen = []
    for lauf, L in LAEUFE.items():
        key = L["dinge"][0]
        bilder = {"zeile": (None, 3, 18, 22), "cursor": (None, 3, 10, None), "sekunde": (None, None, None, None),
                  "lampen": (2, 10, 18, None), "trommel": (0, 18, 30, 50)}[lauf]
        zellen = []
        for k, c in enumerate(bilder):
            n = k if lauf == "sekunde" else 1
            zellen.append((f"{'ruhe' if c is None else f'bild {c}'}" if lauf != "sekunde" else f"{SEKUNDE_AB + n} s",
                           lauf_werte(lauf, c, n, None, _hauskurve)))
        reihen.append((key, f"{lauf} · {L['text']}", zellen))
    reihen.append(("baum", "wind · die krone neigt sich um den fuß des stamms",
                   [(f"wind {v}", {"wind": v}) for v in (0, 0.5, 1.0, 1.35)]))
    reihen.append(("fahne", "wind · das freie ende hebt sich, die welle wandert",
                   [(f"wind {v}", {"wehen": min(1.0, v), "welle": math.pi * v}) for v in (0, 0.5, 1.0, 1.35)]))
    breite = 60 + 4 * zellen_breite + 80
    hoehe = 50 + len(reihen) * zeile
    s = f'<rect x="0" y="0" width="{f(breite)}" height="{f(hoehe)}" fill="{PAPIER}"/>'
    s += figur.text(20, 26, "DINGE · LEBEN IM HINTERGRUND · VIDEOMASS 2 · NUR AUF WUNSCH JE SZENE", 11)
    for j, (key, titel, zellen) in enumerate(reihen):
        y = 50 + j * zeile + 245
        s += figur.text(20, y - 225, titel.upper(), 10)
        for i, (name, werte) in enumerate(zellen):
            svg, (a, b), h = ding_zustand(key, werte, s=m)
            cx = 150 + i * zellen_breite
            s += f'<g transform="translate({f(cx + 12 * m * (b - a))} {f(y - 12 * m * (a + b))})">{svg}</g>'
            s += figur.text(cx, y + 30, name.upper(), 9, "middle")
    return figur.datei(DEFS + s, 0, 0, breite, hoehe, "Leben im Hintergrund", 0)


def rahmen(a, b, h):
    pts = [ip(0, 0, h), ip(a, 0, 0), ip(0, b, 0), ip(a, b, 0), ip(0, 0, 0), ip(a, 0, h), ip(0, b, h)]
    pts += [ip(-0.2, -0.2, h + 26)]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs) - 26, min(ys) - 6, max(xs) + 26, max(ys) + 6


def vorlage(key, titel, fn):
    s, (a, b), h = fn()
    x0, y0, x1, y1 = rahmen(a, b, h)
    return figur.datei(DEFS + s, x0, y0, x1 - x0, y1 - y0, f"{titel}, Szenenmaß", 0)


# Sinnbilder (DINGE.md, „Maßstab“): im kleinen Maß gezeichnet, kleiner als die Figur. Sie stehen für
# die Sache (ein Haus, ein Baum), nicht als Bau neben einer Person; dafür gibt es das Gegenstück.
SINNBILDER = {"haus": "haus-gross, hauszeile, hof", "baum": "baum-gross", "traktor": "traktor-gross"}
MINIATUREN = ("wohnhaus", "wohnblock", "hochhaus", "baum-klein")     # nur in der Übersicht quartier

BAUTEN = ("haus-gross", "rathaus", "hauszeile", "hof", "schule", "wartehaus")      # im Maß der Figur, zu groß für die Übersicht: eigener Bogen


def bauten_bogen():
    """Die Bauten im Maß der Figur, in beiden Blickrichtungen, je mit der Hausfigur davor."""
    global SPIEGEL
    w, zeile = 1000, 330
    s = f'<rect x="0" y="0" width="{w}" height="{len(BAUTEN) * zeile + 60}" fill="{PAPIER}"/>'
    s += figur.text(20, 26, "BAUTEN · SZENENMASS · DAVOR DIE HAUSFIGUR 0,72 · RECHTS „BLICK“: „LINKS“", 11)
    fn = {k: (t, g) for k, t, g in DINGE}
    for i, key in enumerate(BAUTEN):
        for j, sp in enumerate((False, True)):
            alt, SPIEGEL = SPIEGEL, sp
            try:
                t, (a, b), h = fn[key][1]()
                fx, fy = ip(a + 0.7, b * 0.45, 0)
            finally:
                SPIEGEL = alt
            cx, cy = 250 + j * 500, 60 + i * zeile + h + 10
            s += f'<g transform="translate({cx} {f(cy)})">{t}'
            s += f'<g transform="translate({f(fx)} {f(fy)})">{figur.figur(MASS, theta=0)}</g></g>'
            s += figur.text(cx, 60 + (i + 1) * zeile - 16, fn[key][0].upper(), 9, "middle")
    return figur.datei(DEFS + s, 0, 0, w, len(BAUTEN) * zeile + 60, "Bauten im Maß der Hausfigur", 0)


def uebersicht(spiegel=False):
    """Alle Dinge in zwei Reihen, jeweils mit der Hausfigur 0,72 daneben; gespiegelt
    blicken die Dinge nach links vorn und die Figur steht links von ihnen."""
    global SPIEGEL
    w, zeile = 1320, 190
    zeigen = [x for x in DINGE if x[0] not in BAUTEN]
    reihen = (len(zeigen) + 5) // 6
    s = f'<rect x="0" y="0" width="{w}" height="{reihen * zeile + 60}" fill="{PAPIER}"/>'
    s += figur.text(20, 26, "DINGE · NACH LINKS VORN („blick“: „links“) · SZENENMASS · DANEBEN DIE HAUSFIGUR 0,72"
                    if spiegel else "DINGE · SZENENMASS · DANEBEN DIE HAUSFIGUR 0,72", 11)
    for i, (key, titel, fn) in enumerate(zeigen):
        alt, SPIEGEL = SPIEGEL, spiegel
        try:
            t, (a, b), h = fn()
        finally:
            SPIEGEL = alt
        cx, cy = 70 + (i % 6) * 210, 60 + (i // 6) * zeile + 130
        if spiegel:
            cx += 70
        s += f'<g transform="translate({f(cx)} {f(cy - 12 * (a + b))})">{t}</g>'
        fx = cx - 24 * a - 34 if spiegel else cx + 24 * a + 34
        s += f'<g transform="translate({f(fx)} {f(cy)})">{figur.figur(MASS, theta=45 if spiegel else 315)}</g>'
        s += figur.text(cx - 20 if spiegel else cx + 20, cy + 40, titel.upper(), 9, "middle")
    if spiegel:
        return figur.datei(DEFS + s, 0, 0, w, reihen * zeile + 60, "Alle Dinge nach links vorn mit der Hausfigur", 0)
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
    dateien["dinge-links.svg"] = uebersicht(spiegel=True)
    dateien["dinge-bauten.svg"] = bauten_bogen()
    dateien["dinge-flaechen.svg"] = flaechen()
    dateien["dinge-zustaende.svg"] = zustaende_bogen()
    dateien["dinge-leben.svg"] = leben_bogen()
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
