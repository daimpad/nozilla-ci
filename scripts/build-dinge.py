#!/usr/bin/env python3
"""Gegenstände für Szenen in der Isometrie 2 : 1 als SVG-Vorlagen.

Schreibt nach project/assets/dinge/:

    ding-<name>.svg          jeder Gegenstand im Szenenmaß, freigestellt
    dinge-uebersicht.svg     alle Gegenstände mit Hausfigur 0,72 zum Größenvergleich
    dinge-flaechen.svg       die Regeln gegen schwarze Massen, vorher und nachher

Die Regeln stehen in `DINGE.md`. Kurz: Dinge sind eckig (Kanten 3, Gehrung).
Die linke Seitenfläche ist Tinte, wenn sie niedrig ist (bis 12 Bildpunkte),
sonst trägt sie das Punktraster der Bühne. Was schmaler als 9 Bildpunkte ist,
wird eine Linie und kein Körper. Ein Stapel zeigt höchstens drei Lagen.

Aufruf:

    python3 scripts/build-dinge.py           schreibt die Vorlagen
    python3 scripts/build-dinge.py --check   prüft, ob sie aktuell sind
"""
import importlib.util
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "project", "assets", "dinge")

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

DEFS = (f'<defs><pattern id="nz-raster" width="{RASTER}" height="{RASTER}" patternUnits="userSpaceOnUse">'
        f'<rect width="{RASTER}" height="{RASTER}" fill="{FL}"/>'
        f'<circle cx="{RASTER / 2}" cy="{RASTER / 2}" r="{PUNKT_R}" fill="{INK}"/></pattern></defs>')


def ip(r, l, z=0.0):
    """Isometrie 2 : 1, eine Einheit r = (24, 12), l = (−24, 12), z nach oben."""
    return (24 * (r - l), 12 * (r + l) - z)


def P(ps):
    return " ".join(f"{f(x)},{f(y)}" for x, y in ps)


def links_fuellung(h, regel=True):
    """Die linke Seitenfläche: niedrig Tinte, hoch Punktraster."""
    if not regel:
        return INK
    return INK if h <= DUNKEL_BIS else "url(#nz-raster)"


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


def laptop(regel=True):
    """Der Bildschirm zeigt nach rechts vorn, zur hellen Seite."""
    s = quader(0, 0, 0, 0.65, 0.9, 2, regel=regel)
    deckel = [ip(0, 0, 2), ip(0, 0.9, 2), ip(-0.12, 0.9, 17), ip(-0.12, 0, 17)]
    s += f'<polygon points="{P(deckel)}" fill="{FL}" stroke="{INK}" stroke-width="{KANTE}" stroke-linejoin="miter"/>'
    inn = [ip(-0.02, 0.12, 4.5), ip(-0.02, 0.78, 4.5), ip(-0.105, 0.78, 15), ip(-0.105, 0.12, 15)]
    s += f'<polygon points="{P(inn)}" fill="{FL}" stroke="{INK}" stroke-width="{FEIN}" stroke-linejoin="miter"/>'
    s += oben(0.12, 0.12, 2, 0.3, 0.66, w=1.5)
    return s, (0.65, 0.9), 18


def bildschirm(regel=True):
    s = quader(0.2, 0.25, 0, 0.3, 0.5, 2, regel=regel)
    s += stab((0.35, 0.5, 2), (0.35, 0.5, 10))
    s += quader(0.25, 0, 10, 0.1, 1.0, 22, regel=regel)
    s += flaeche_r(0.35, 0.1, 13, 0.8, 16, w=FEIN)
    for z, b in ((24, 0.4), (20, 0.55), (16, 0.3)):
        s += strecke([(0.35, 0.2, z), (0.35, 0.2 + b, z)], 2)
    return s, (0.6, 1.0), 32


def akten(regel=True):
    """Ein Stapel ist ein Körper. Die Lagen sind feine Linien auf den hellen
    Flächen, höchstens drei; Papier wird nie als Bündel dicker Kanten gezeichnet."""
    s = quader(0, 0, 0, 0.75, 0.55, 15, regel=regel, links=FL)
    for z in (5, 10):
        s += strecke([(0, 0.55, z), (0.75, 0.55, z), (0.75, 0, z)], 1.5)
    s += oben(0.15, 0.12, 15, 0.45, 0.3, w=1.5)
    return s, (0.75, 0.55), 15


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
    s = stab((0.5, 0.5, 0), (0.5, 0.5, 26), 5)
    x, y = ip(0.5, 0.5, 40)
    s += rund(x, y, 22, 20)
    s += (f'<path d="M{f(x - 10)},{f(y + 6)} Q{f(x - 4)},{f(y - 6)} {f(x + 8)},{f(y - 10)}" '
          f'fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round"/>')
    return s, (1.0, 1.0), 62


def pflanze(regel=True):
    s = ""
    x, y = ip(0.3, 0.3, 22)
    for dx, dy, rx, ry in ((-7, -2, 6, 9), (7, -3, 6, 9), (0, -9, 6, 10)):
        s += rund(x + dx, y + dy, rx, ry)
        s += (f'<path d="M{f(x + dx)},{f(y + dy + ry - 2)} L{f(x + dx)},{f(y + dy - ry + 3)}" '
              f'stroke="{INK}" stroke-width="1.5" stroke-linecap="round"/>')
    s += quader(0, 0, 0, 0.6, 0.6, 14, regel=regel)
    return s, (0.6, 0.6), 36


def tafel(regel=True):
    s = stab((0.2, 0.1, 0), (0.2, 0.1, 14)) + stab((0.2, 1.7, 0), (0.2, 1.7, 14))
    s += quader(0.1, 0, 14, 0.1, 1.8, 34, regel=regel)
    s += flaeche_r(0.2, 0.12, 17, 1.56, 28, w=FEIN)
    for z, b in ((38, 0.8), (32, 1.0), (26, 0.6)):
        s += strecke([(0.2, 0.3, z), (0.2, 0.3 + b, z)], 2)
    return s, (0.3, 1.8), 48


DINGE = [
    ("tisch", "Tisch", tisch),
    ("stuhl", "Stuhl", stuhl),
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
]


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
    s = f'<rect x="0" y="0" width="{w}" height="{2 * zeile + 60}" fill="{PAPIER}"/>'
    s += figur.text(20, 26, "DINGE · SZENENMASS · DANEBEN DIE HAUSFIGUR 0,72", 11)
    for i, (key, titel, fn) in enumerate(DINGE):
        t, (a, b), h = fn()
        cx, cy = 70 + (i % 6) * 210, 60 + (i // 6) * zeile + 130
        s += f'<g transform="translate({f(cx)} {f(cy - 12 * (a + b))})">{t}</g>'
        s += f'<g transform="translate({f(cx + 24 * a + 34)} {f(cy)})">{figur.figur(MASS, theta=315)}</g>'
        s += figur.text(cx + 20, cy + 40, titel.upper(), 9, "middle")
    return figur.datei(DEFS + s, 0, 0, w, 2 * zeile + 60, "Alle Dinge mit der Hausfigur", 0)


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
    return dateien


def main():
    dateien = alle()
    if "--check" in sys.argv:
        fehler = []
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
        print(f"✓ {len(dateien)} Vorlagen der Dinge aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/dinge/")


if __name__ == "__main__":
    main()
