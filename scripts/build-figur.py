#!/usr/bin/env python3
"""Die Hausfigur von nozilla als SVG-Vorlagen.

Schreibt nach project/assets/figur/:

    figur-stehend-{100,072,058,047}.svg   Grundhaltung in vier Größen
    figur-freude-{100,072,058,047}.svg    Arme hoch, Augen zu Bögen
    figur-stehend-gruen-100.svg           die Figur als grüne Stelle eines Bildes
    figur-mimik-{ruhig,...,froh}.svg      der Kopf mit jeder Mimik
    figur-mimik-blick.svg                 alle Mimiken mit drei Blickrichtungen
    figur-konstruktion.svg                alle Maße und Ankerpunkte
    figur-buehne.svg                      die isometrische Bühne mit zwei Figuren

Die Figur stammt aus der Webseite (daimpad/nozilla-net). Dort steht sie
zweimal im Code: groß in `konzept/entwuerfe/sessel.py` (Sessel, Werkzeugrolle,
Leinen los) und klein in `web/src/lib/szenen-bau.ts` (alle übrigen Szenen).
Dieses Skript rechnet nach denselben Formeln. Ändert sich drüben etwas, wird es
hier nachgetragen, nicht umgekehrt: Bei einem Unterschied gilt die Seite
(Auftraggeber, 7. August 2026). Die Beschreibung steht in `FIGUR.md`.

Aufruf:

    python3 scripts/build-figur.py           schreibt die Vorlagen
    python3 scripts/build-figur.py --check   prüft, ob sie aktuell sind
"""
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "project", "assets", "figur")

INK = "#000000"
FL = "#FFFFFF"
SIG = "#00FF9C"
PAPIER = "#FFFEE5"
MONO = "'Space Mono', ui-monospace, monospace"

# ── Maße im Grundmaß 1,0 (Bildpunkte) ───────────────────────────────────────
RX = 18          # halbe Breite des Körpers
HB = 44          # Höhe des Körpers
RUND = 11        # Radius der Schulterrundung
HR = 15          # Radius des Kopfes
UEBER = 3        # so weit sitzt der Kopf in den Körper hinein
BEIN_B = 12      # Breite eines Beins, ohne Umriss
ARM_B = 11       # Breite eines Arms, ohne Umriss
BEIN_R = 0.17    # Beine stehen bei r ± 0,17
HUEFTE = 24      # Unterkante des Körpers über dem Boden
SCHULTER = (0.42, 58)            # r ± 0,42, Höhe 58
HAND = (0.55, 0.1, 34)           # hängend: r ± 0,55, l + 0,1, Höhe 34
HAND_HOCH = (0.85, 0.0, 96)      # Freude: r ± 0,85, Höhe 96
UMRISS = 2.5     # Strich um Körper, Kopf, Arme und Beine, in jeder Größe

GROESSEN = [(1.0, "100"), (0.72, "072"), (0.576, "058"), (0.468, "047")]
MIMIKEN = ["ruhig", "laecheln", "brauen", "staunen", "zu", "froh"]


def f(n):
    """Eine Zahl, so kurz wie möglich, eine Nachkommastelle."""
    s = f"{n:.1f}"
    return s[:-2] if s.endswith(".0") else s


def iso(r, l, z=0.0, k=1.0):
    """Isometrie 2 : 1. Eine Einheit nach rechts unten ist (24, 12), nach
    links unten (−24, 12), z zählt nach oben. Ursprung ist der Fußpunkt."""
    return (k * 24 * (r - l), k * (12 * (r + l) - z))


def glied(punkte, breite, k):
    """Arm oder Bein: eine helle Röhre mit Umriss, als zwei Striche übereinander."""
    d = "M" + " L".join(f"{f(x)},{f(y)}" for x, y in punkte)
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{f(breite * k + 2 * UMRISS)}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{FL}" stroke-width="{f(breite * k)}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


def _bogen(x0, y0, xm, ym, x1, y1, w):
    return (f'<path d="M{f(x0)},{f(y0)} Q{f(xm)},{f(ym)} {f(x1)},{f(y1)}" fill="none" '
            f'stroke="{INK}" stroke-width="{f(w)}" stroke-linecap="round"/>')


def gesicht(cx, cy, hr, mimik="laecheln", blick=0.0, gross=True):
    """Wie `gesicht()` in sessel.py. blick: −1 links bis 1 rechts.
    Unter dem Szenenmaß zeichnen Mund und Brauen mit 1,6 statt 1,8 und 2."""
    w_mund = 1.8 if gross else 1.6
    w_froh = 2.0 if gross else 1.6
    dx = blick * 0.32 * hr
    s = ""
    augen = [cx + dx + q * hr for q in (-0.36, 0.36)]
    if mimik == "froh":
        for ex in augen:
            s += _bogen(ex - 0.17 * hr, cy - 0.06 * hr, ex, cy - 0.3 * hr, ex + 0.17 * hr, cy - 0.06 * hr, w_froh)
        return s + _bogen(cx + dx - 0.44 * hr, cy + 0.22 * hr, cx + dx, cy + 0.72 * hr,
                          cx + dx + 0.44 * hr, cy + 0.22 * hr, w_froh)
    if mimik == "zu":
        for ex in augen:
            s += (f'<path d="M{f(ex - 0.17 * hr)},{f(cy - 0.12 * hr)} L{f(ex + 0.17 * hr)},{f(cy - 0.12 * hr)}" '
                  f'stroke="{INK}" stroke-width="{f(w_froh)}" stroke-linecap="round"/>')
        return s + _bogen(cx + dx - 0.38 * hr, cy + 0.28 * hr, cx + dx, cy + 0.58 * hr,
                          cx + dx + 0.38 * hr, cy + 0.28 * hr, w_mund)
    a = {"staunen": 0.19, "brauen": 0.15, "laecheln": 0.15}.get(mimik, 0.14) * hr
    a = max(a, 1.3)
    for ex in augen:
        s += f'<circle cx="{f(ex)}" cy="{f(cy - 0.12 * hr)}" r="{f(a)}" fill="{INK}"/>'
        if mimik in ("staunen", "brauen"):
            s += _bogen(ex - 0.16 * hr, cy - 0.48 * hr, ex, cy - 0.6 * hr, ex + 0.16 * hr, cy - 0.48 * hr, w_mund)
    if mimik == "staunen":
        return s + (f'<ellipse cx="{f(cx + dx)}" cy="{f(cy + 0.42 * hr)}" rx="{f(0.13 * hr)}" '
                    f'ry="{f(0.17 * hr)}" fill="none" stroke="{INK}" stroke-width="{f(w_mund)}"/>')
    w, y0, y1 = {"brauen": (0.2, 0.36, 0.44), "laecheln": (0.42, 0.24, 0.66)}.get(mimik, (0.38, 0.28, 0.58))
    return s + _bogen(cx + dx - w * hr, cy + y0 * hr, cx + dx, cy + y1 * hr, cx + dx + w * hr, cy + y0 * hr, w_mund)


def kopf(cx, cy, hr):
    return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(hr)}" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}"/>'


def koerper(k, gruen=False):
    """Der Körper mit runden Schultern; unten ein halber Ellipsenbogen. Gibt
    das SVG und die Mitte des Kopfes zurück."""
    bx, by = iso(0, 0, HUEFTE, k)
    rx, hb, rund = RX * k, HB * k, RUND * k
    o = by - hb
    d = (f"M{f(bx - rx)},{f(by)} L{f(bx - rx)},{f(o + rund)} Q{f(bx - rx)},{f(o)} {f(bx - rx + rund)},{f(o)} "
         f"L{f(bx + rx - rund)},{f(o)} Q{f(bx + rx)},{f(o)} {f(bx + rx)},{f(o + rund)} L{f(bx + rx)},{f(by)} "
         f"A{f(rx)} {f(rx / 2)} 0 0 1 {f(bx - rx)},{f(by)} Z")
    svg = (f'<path d="{d}" fill="{SIG if gruen else FL}" stroke="{INK}" stroke-width="{UMRISS}" '
           f'stroke-linejoin="round"/>')
    return svg, (bx, o - HR * k + UEBER * k)


def figur(k=1.0, haltung="stehend", mimik=None, blick=0.0, gruen=False):
    """Die ganze Figur, Fußpunkt bei (0, 0). Zeichenreihenfolge von hinten
    nach vorn: Beine, hinterer Arm, Körper, Kopf, Gesicht, vorderer Arm."""
    if mimik is None:
        mimik = "froh" if haltung == "freude" else "laecheln"
    P = lambda r, l, z: iso(r, l, z, k)
    s = "".join(glied([P(d, 0, 26), P(d, 0, 2)], BEIN_B, k) for d in (-BEIN_R, BEIN_R))
    schulter = lambda seite: P(seite * SCHULTER[0], 0, SCHULTER[1])
    if haltung == "freude":
        hand = lambda seite: P(seite * HAND_HOCH[0], HAND_HOCH[1], HAND_HOCH[2])
    else:
        hand = lambda seite: P(seite * HAND[0], HAND[1], HAND[2])
    s += glied([schulter(-1), hand(-1)], ARM_B, k)
    kb, (hx, hy) = koerper(k, gruen)
    s += kb + kopf(hx, hy, HR * k)
    s += gesicht(hx, hy, HR * k, mimik, blick, gross=k >= 0.9)
    s += glied([schulter(1), hand(1)], ARM_B, k)
    return s


def ausmass(k, haltung="stehend"):
    """Der Rahmen einer Figur: Kreise um alle Punkte mit ihrer halben Breite."""
    P = lambda r, l, z: iso(r, l, z, k)
    pts = []
    for d in (-BEIN_R, BEIN_R):
        for z in (26, 2):
            pts.append((P(d, 0, z), (BEIN_B * k) / 2 + UMRISS))
    h = HAND_HOCH if haltung == "freude" else HAND
    for seite in (-1, 1):
        pts.append((P(seite * SCHULTER[0], 0, SCHULTER[1]), (ARM_B * k) / 2 + UMRISS))
        pts.append((P(seite * h[0], h[1], h[2]), (ARM_B * k) / 2 + UMRISS))
    bx, by = iso(0, 0, HUEFTE, k)
    pts.append(((bx - RX * k, by), UMRISS))
    pts.append(((bx + RX * k, by), UMRISS))
    pts.append(((bx, by + RX * k / 2), UMRISS))
    o = by - HB * k
    hy = o - HR * k + UEBER * k
    pts.append(((bx, hy), HR * k + UMRISS))
    x0 = min(p[0] - r for p, r in pts)
    x1 = max(p[0] + r for p, r in pts)
    y0 = min(p[1] - r for p, r in pts)
    y1 = max(p[1] + r for p, r in pts)
    return x0, y0, x1, y1


def datei(inhalt, x0, y0, w, h, titel, rand=2):
    vb = f"{f(x0 - rand)} {f(y0 - rand)} {f(w + 2 * rand)} {f(h + 2 * rand)}"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{f(w + 2 * rand)}" '
            f'height="{f(h + 2 * rand)}" role="img" aria-label="{titel}">'
            f"<title>{titel}</title>{inhalt}</svg>\n")


def vorlage_figur(k, haltung, gruen=False):
    x0, y0, x1, y1 = ausmass(k, haltung)
    titel = {"stehend": "Hausfigur, stehend", "freude": "Hausfigur, Freude"}[haltung]
    if gruen:
        titel += ", grün"
    return datei(figur(k, haltung, gruen=gruen), x0, y0, x1 - x0, y1 - y0, f"{titel}, Maß {f(k)}")


NAMEN = {"ruhig": "ruhig", "laecheln": "lächeln", "brauen": "neugierig",
         "staunen": "staunen", "zu": "Augen zu", "froh": "froh"}


def vorlage_mimik(mimik):
    r = HR + UMRISS
    return datei(kopf(0, 0, HR) + gesicht(0, 0, HR, mimik), -r, -r, 2 * r, 2 * r,
                 f"Hausfigur, Mimik {NAMEN[mimik]}")


def text(x, y, s, groesse=11, anker="start", gewicht="700", farbe=INK):
    return (f'<text x="{f(x)}" y="{f(y)}" font-family="{MONO}" font-size="{groesse}" '
            f'font-weight="{gewicht}" fill="{farbe}" text-anchor="{anker}">{s}</text>')


def vorlage_mimik_blick():
    """Sechs Mimiken in Zeilen, drei Blickrichtungen in Spalten."""
    zelle, links, oben = 64, 120, 40
    s = f'<rect x="0" y="0" width="{links + 3 * zelle + 16}" height="{oben + 6 * zelle + 8}" fill="{PAPIER}"/>'
    for j, b in enumerate((-1, 0, 1)):
        s += text(links + j * zelle + zelle / 2, 24, f"blick {f(b)}", 10, "middle")
    for i, m in enumerate(MIMIKEN):
        cy = oben + i * zelle + zelle / 2
        s += text(12, cy + 4, NAMEN[m].upper(), 10)
        for j, b in enumerate((-1, 0, 1)):
            cx = links + j * zelle + zelle / 2
            s += kopf(cx, cy, HR * 1.6) + gesicht(cx, cy, HR * 1.6, m, b)
    w, h = links + 3 * zelle + 16, oben + 6 * zelle + 8
    return datei(s, 0, 0, w, h, "Hausfigur, alle Mimiken mit drei Blickrichtungen", 0)


def vorlage_konstruktion():
    """Die Figur im Grundmaß, vierfach vergrößert, mit allen Maßen. Links die
    Ankerpunkte mit Führungslinien, rechts die Höhen, unten die Breite."""
    V = 4
    ox, oy = 470, 440
    X = lambda x: ox + V * x
    Y = lambda y: oy + V * y
    fein = f'stroke="{INK}" stroke-width="1"'
    s = f'<rect x="0" y="0" width="900" height="610" fill="{PAPIER}"/>'
    # Die Bodenlinien der Isometrie durch den Fußpunkt
    for r_, l_, name, anker, dx in ((1.2, 0, "+r", "start", 6), (0, 1.2, "+l", "end", -6)):
        a_, b_ = iso(-r_, -l_), iso(r_, l_)
        s += (f'<path d="M{f(X(a_[0]))},{f(Y(a_[1]))} L{f(X(b_[0]))},{f(Y(b_[1]))}" {fein} '
              f'stroke-dasharray="4 5"/>')
        s += text(X(b_[0]) + dx, Y(b_[1]) + 4, name, 10, anker)
    s += f'<g transform="translate({ox} {oy}) scale({V})">{figur(1.0)}</g>'
    bx, by = iso(0, 0, HUEFTE)
    o = by - HB
    hy = o - HR + UEBER
    # Links: Ankerpunkte, je mit einer Führungslinie zur Beschriftung
    lx = ox - 190
    anker = [
        (iso(-SCHULTER[0], 0, SCHULTER[1]), -262, "Schulter · r ± 0,42 · z 58"),
        ((bx - RX, o + RUND), -222, "Schulterrundung · Radius 11"),
        (iso(-HAND[0], HAND[1], HAND[2]), -160, "Hand · r ± 0,55 · l + 0,1 · z 34"),
        (iso(-BEIN_R, 0, 26), -124, "Hüfte · r ± 0,17 · z 26"),
        ((bx - RX, by), -88, "Unterkante · halbe Ellipse 18 × 9"),
        ((0, 0), 0, "Fußpunkt · (0, 0, 0)"),
    ]
    for (x, y), ly, label in anker:
        s += f'<path d="M{f(X(x))},{f(Y(y))} L{f(lx)},{f(oy + ly)}" {fein}/>'
        s += text(lx - 6, oy + ly + 4, label, 10, "end")
    for (x, y), _, _ in anker:
        s += f'<circle cx="{f(X(x))}" cy="{f(Y(y))}" r="3.5" fill="{SIG}" stroke="{INK}" stroke-width="1.5"/>'
    # Rechts: Höhen. Innere Spalte Körper und Hüfthöhe, äußere Spalte Kopf.
    def senkrecht(x, y0, y1):
        t = f'<path d="M{f(x)},{f(y0)} L{f(x)},{f(y1)}" {fein}/>'
        for y in (y0, y1):
            t += f'<path d="M{f(x - 4)},{f(y)} L{f(x + 4)},{f(y)}" {fein}/>'
        return t
    def hilfslinie(x0, x1, y):
        return f'<path d="M{f(x0)},{f(y)} L{f(x1)},{f(y)}" {fein} stroke-dasharray="2 3"/>'
    k1, k2 = ox + 150, ox + 250
    s += hilfslinie(X(RX) + 4, k1, Y(o)) + hilfslinie(X(RX) + 4, k1, Y(by))
    s += hilfslinie(X(HR) + 4, k2, Y(hy - HR)) + hilfslinie(X(HR) + 4, k2, Y(hy + HR))
    s += senkrecht(k1, Y(o), Y(by)) + senkrecht(k1, Y(by), Y(0))
    s += senkrecht(k2, Y(hy - HR), Y(hy + HR))
    s += text(k1 + 8, (Y(o) + Y(by)) / 2 + 4, "Körper 44 hoch", 10)
    s += text(k1 + 8, (Y(by) + Y(0)) / 2 + 4, "Unterkante z 24", 10)
    s += text(k2 + 8, Y(hy) - 4, "Kopf · Radius 15", 10)
    s += text(k2 + 8, Y(hy) + 12, "3 davon im Körper", 10, gewicht="400")
    # Unten: Breite des Körpers
    yb = oy + 72
    s += f'<path d="M{f(X(-RX))},{f(Y(by) + 6)} L{f(X(-RX))},{f(yb + 4)}" {fein} stroke-dasharray="2 3"/>'
    s += f'<path d="M{f(X(RX))},{f(Y(by) + 6)} L{f(X(RX))},{f(yb + 4)}" {fein} stroke-dasharray="2 3"/>'
    s += f'<path d="M{f(X(-RX))},{f(yb)} L{f(X(RX))},{f(yb)}" {fein}/>'
    s += text(ox, yb + 18, "Körper 36 breit", 10, "middle")
    s += text(30, 34, "HAUSFIGUR · KONSTRUKTION", 12)
    s += text(30, 52, "Grundmaß 1,0 · vierfach vergrößert · Maße in Bildpunkten", 10, gewicht="400")
    s += text(30, 574, "Umriss 2,5 · Arm 11 · Bein 12 · Röhren mit runden Enden", 10, gewicht="400")
    s += text(30, 592, "Isometrie 2 : 1 · eine Einheit r = (24, 12) · l = (−24, 12) · z nach oben", 10, gewicht="400")
    return datei(s, 0, 0, 900, 610, "Hausfigur, Konstruktion mit allen Maßen", 0)


def quader(T, a, b, h, klassen=(INK, FL, FL)):
    """Ein Quader wie Bau.quader() der Webseite: Flächen ohne Kontur, danach
    Umriss als Sechseck und innere Kanten als Y, Strich 3, Gehrung."""
    R, L = (24, 12), (-24, 12)
    pl = lambda *ps: (sum(p[0] for p in ps), sum(p[1] for p in ps))
    aR, bL, H = (R[0] * a, R[1] * a), (L[0] * b, L[1] * b), (0, h)
    links = [pl(T, bL), pl(T, bL, aR), pl(T, bL, aR, H), pl(T, bL, H)]
    rechts = [pl(T, aR), pl(T, aR, bL), pl(T, aR, bL, H), pl(T, aR, H)]
    obenf = [T, pl(T, aR), pl(T, aR, bL), pl(T, bL)]
    umriss = [T, pl(T, aR), pl(T, aR, H), pl(T, aR, bL, H), pl(T, bL, H), pl(T, bL)]
    vorn = pl(T, aR, bL)
    pts = lambda ps: " ".join(f"{f(x)},{f(y)}" for x, y in ps)
    y = (f"M{pts([pl(T, bL)])} L{pts([vorn])} L{pts([pl(T, aR)])} "
         f"M{pts([vorn])} L{pts([pl(T, aR, bL, H)])}")
    return (f'<polygon points="{pts(links)}" fill="{klassen[0]}"/>'
            f'<polygon points="{pts(rechts)}" fill="{klassen[1]}"/>'
            f'<polygon points="{pts(obenf)}" fill="{klassen[2]}"/>'
            f'<polygon points="{pts(umriss)}" fill="none" stroke="{INK}" stroke-width="3" stroke-linejoin="miter"/>'
            f'<path d="{y}" fill="none" stroke="{INK}" stroke-width="3" stroke-linejoin="miter"/>')


def vorlage_buehne():
    """Die Bühne einer Szene: eine Platte 6 × 6, darauf zwei Figuren im
    Szenenmaß 0,72, die eine als grüne Stelle. Punkte auf jeder Einheit."""
    T = (192, 96)
    ip = lambda r, l: (T[0] + 24 * (r - l), T[1] + 12 * (r + l))
    s = f'<rect x="0" y="0" width="384" height="296" fill="{PAPIER}"/>'
    s += quader(T, 6, 6, 12)
    for r in range(1, 6):
        for l in range(1, 6):
            x, y = ip(r, l)
            s += f'<circle cx="{f(x)}" cy="{f(y)}" r="1.3" fill="{INK}"/>'
    for (r, l), gruen in (((2.0, 4.2), False), ((4.4, 2.4), True)):
        x, y = ip(r, l)
        s += f'<g transform="translate({f(x)} {f(y)})">{figur(0.72, gruen=gruen)}</g>'
    s += text(ip(6, 0)[0] + 8, ip(6, 0)[1] + 4, "+r", 10)
    s += text(ip(0, 6)[0] - 8, ip(0, 6)[1] + 4, "+l", 10, "end")
    s += text(16, 24, "BÜHNE · PLATTE 6 × 6 · SZENENMASS 0,72", 10)
    s += text(16, 284, "Eine grüne Stelle je Bild · Kanten 3, auf Gehrung", 9, gewicht="400")
    return datei(s, 0, 0, 384, 296, "Bühne einer Szene mit zwei Hausfiguren", 0)


def alle():
    dateien = {}
    for k, n in GROESSEN:
        dateien[f"figur-stehend-{n}.svg"] = vorlage_figur(k, "stehend")
        dateien[f"figur-freude-{n}.svg"] = vorlage_figur(k, "freude")
    dateien["figur-stehend-gruen-100.svg"] = vorlage_figur(1.0, "stehend", gruen=True)
    for m in MIMIKEN:
        dateien[f"figur-mimik-{m}.svg"] = vorlage_mimik(m)
    dateien["figur-mimik-blick.svg"] = vorlage_mimik_blick()
    dateien["figur-konstruktion.svg"] = vorlage_konstruktion()
    dateien["figur-buehne.svg"] = vorlage_buehne()
    return dateien


def main():
    pruefen = "--check" in sys.argv
    dateien = alle()
    fehler = []
    if pruefen:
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
            print("✗ Vorlagen der Hausfigur:")
            for x in fehler:
                print("  " + x)
            print("  'python3 scripts/build-figur.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(dateien)} Vorlagen der Hausfigur aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/figur/")


if __name__ == "__main__":
    main()
