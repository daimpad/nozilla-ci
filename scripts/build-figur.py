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
BEIN_B = 10      # Breite eines Beins, ohne Umriss
ARM_B = 11       # Breite eines Arms, ohne Umriss
# Seitliche Lagen in Bildpunkten der Frontansicht, Vorlagen in Einheiten
# (eine Einheit ist 24 · √2 Bildpunkte quer zum Blick). Seit der Blickrichtung
# (Dezember 2026) liegen Schultern, Hände und Beine auf der Achse quer zum
# Blick, nicht mehr auf der r-Achse.
BEIN_S = 8.5                     # Beine bei ± 8,5 seitlich: dazwischen bleibt Luft
SCHRITT = 0.07                   # im Profil steht ein Fuß 0,07 vor, einer 0,07 zurück
HUEFTE = 24      # Unterkante des Körpers über dem Boden
SCHULTER = (15, 57)              # ± 15 seitlich, Höhe 57, in der Schulterrundung
HAND = (24, 0.05, 32)            # hängend: ± 24 seitlich, neben dem Körper, Höhe 32
HAND_HOCH = (21, 0.3, 94)        # Freude: ± 21 seitlich, 0,3 nach vorn, Höhe 94
RICHTUNGEN = [(0, "vorn"), (45, "vorn rechts"), (90, "Profil rechts"), (135, "hinten rechts"),
              (180, "Rücken"), (225, "hinten links"), (270, "Profil links"), (315, "vorn links")]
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


S2 = math.sqrt(2)


def richtung(theta):
    """Blick d und Seite s in (r, l). theta zählt von der Richtung zum
    Betrachter (r + l) aus, positiv nach rechts im Bild; es wird auf 45° gerundet."""
    t = math.radians(round(theta / 45) * 45)
    v, w = (1 / S2, 1 / S2), (1 / S2, -1 / S2)
    d = (math.cos(t) * v[0] + math.sin(t) * w[0], math.cos(t) * v[1] + math.sin(t) * w[1])
    s = (-math.sin(t) * v[0] + math.cos(t) * w[0], -math.sin(t) * v[1] + math.cos(t) * w[1])
    return d, s


def blick_zu(von, nach):
    """Die Richtung von einem Bodenpunkt zu einem anderen, beide in (r, l)."""
    dr, dl = nach[0] - von[0], nach[1] - von[1]
    return math.degrees(math.atan2(dr - dl, dr + dl))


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


def gesicht(cx, cy, hr, mimik="laecheln", blick=0.0, gross=True, theta=0):
    """Wie `gesicht()` in sessel.py, dazu die Richtung: Augen und Mund liegen
    auf der Kugel des Kopfes und wandern mit theta zur Seite. Ab dem Profil
    nach hinten verschwindet erst ein Auge, dann der Mund; von hinten bleibt
    der Kopf leer. blick: −1 links bis 1 rechts, verschiebt nur den Blick.
    Unter dem Szenenmaß zeichnen Mund und Brauen mit 1,6 statt 1,8 und 2."""
    w_mund = 1.8 if gross else 1.6
    w_froh = 2.0 if gross else 1.6
    dx = blick * 0.32 * hr
    t = math.radians(round(theta / 45) * 45)
    al = math.asin(0.36)
    zug = 1 - 0.25 * abs(math.sin(t))   # im Profil rückt das Gesicht vom Rand weg
    augen = []
    for e in (-al, al):
        c = math.cos(t + e) / math.cos(al)
        if c > 0.13:
            augen.append((cx + dx + hr * math.sin(t + e) * zug, min(c, 1.0)))
    cm = math.cos(t)
    mx = cx + dx + 0.66 * hr * math.sin(t)
    quer = lambda b, c: b * max(c, 0.45)
    s = ""
    if mimik == "froh":
        for ex, c in augen:
            b = 0.17 * hr * max(c, 0.35)
            s += _bogen(ex - b, cy - 0.06 * hr, ex, cy - 0.3 * hr, ex + b, cy - 0.06 * hr, w_froh)
        if cm > -0.05:
            b = quer(0.44 * hr, cm)
            s += _bogen(mx - b, cy + 0.22 * hr, mx, cy + 0.72 * hr, mx + b, cy + 0.22 * hr, w_froh)
        return s
    if mimik == "zu":
        for ex, c in augen:
            b = 0.17 * hr * max(c, 0.35)
            s += (f'<path d="M{f(ex - b)},{f(cy - 0.12 * hr)} L{f(ex + b)},{f(cy - 0.12 * hr)}" '
                  f'stroke="{INK}" stroke-width="{f(w_froh)}" stroke-linecap="round"/>')
        if cm > -0.05:
            b = quer(0.38 * hr, cm)
            s += _bogen(mx - b, cy + 0.28 * hr, mx, cy + 0.58 * hr, mx + b, cy + 0.28 * hr, w_mund)
        return s
    a = {"staunen": 0.19, "brauen": 0.15, "laecheln": 0.15}.get(mimik, 0.14) * hr
    a = max(a, 1.3)
    for ex, c in augen:
        if c >= 0.999:
            s += f'<circle cx="{f(ex)}" cy="{f(cy - 0.12 * hr)}" r="{f(a)}" fill="{INK}"/>'
        else:
            s += (f'<ellipse cx="{f(ex)}" cy="{f(cy - 0.12 * hr)}" rx="{f(a * max(c, 0.7))}" '
                  f'ry="{f(a)}" fill="{INK}"/>')
        if mimik in ("staunen", "brauen"):
            b = 0.16 * hr * max(c, 0.35)
            s += _bogen(ex - b, cy - 0.48 * hr, ex, cy - 0.6 * hr, ex + b, cy - 0.48 * hr, w_mund)
    if cm <= -0.05:
        return s
    if mimik == "staunen":
        rx = 0.13 * hr * (1 if cm >= 0.999 else max(cm, 0.7))
        return s + (f'<ellipse cx="{f(mx)}" cy="{f(cy + 0.42 * hr)}" rx="{f(rx)}" '
                    f'ry="{f(0.17 * hr)}" fill="none" stroke="{INK}" stroke-width="{f(w_mund)}"/>')
    w, y0, y1 = {"brauen": (0.2, 0.36, 0.44), "laecheln": (0.42, 0.24, 0.66)}.get(mimik, (0.38, 0.28, 0.58))
    b = w * hr if cm >= 0.999 else quer(w * hr, cm)
    return s + _bogen(mx - b, cy + y0 * hr, mx, cy + y1 * hr, mx + b, cy + y0 * hr, w_mund)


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


def _punkte(k, theta, haltung):
    """Die Ankerpunkte der Glieder in Bildpunkten, mit ihrer Tiefe zum
    Betrachter. seite: −1 links, 1 rechts (in der Frontansicht)."""
    d, sv = richtung(theta)
    q = 1 / (24 * S2)
    def P(seite_px, vor, z):
        r = sv[0] * seite_px * q + d[0] * vor
        l = sv[1] * seite_px * q + d[1] * vor
        return iso(r, l, z, k), (r + l)
    # Im Profil stünden beide Füße hintereinander und zeigten zwei Sohlen
    # übereinander. Ein kleiner Schritt, der mit der Drehung wächst, trennt sie.
    schritt = SCHRITT * abs(math.sin(math.radians(round(theta / 45) * 45)))
    beine = [(P(sp, 0, 26)[1], [P(sp, 0, 26)[0], P(sp, v, 2)[0]])
             for sp, v in ((-BEIN_S, schritt), (BEIN_S, -schritt))]
    beine = [b for _, b in sorted(beine, key=lambda x: x[0])]   # das hintere zuerst
    arme = []
    for seite in (-1, 1):
        sh, tiefe = P(seite * SCHULTER[0], 0, SCHULTER[1])
        h = HAND_HOCH if haltung == "freude" else HAND
        ha = P(seite * h[0], h[1], h[2])[0]
        arme.append((seite, tiefe, [sh, ha]))
    return beine, arme


def figur(k=1.0, haltung="stehend", mimik=None, blick=0.0, gruen=False, theta=0):
    """Die ganze Figur, Fußpunkt bei (0, 0), Blick in Richtung theta (Grad,
    0 vorn, 90 Profil rechts, 180 Rücken). Zeichenreihenfolge nach Tiefe:
    Beine, die Arme hinter dem Körper, Körper, Kopf, Gesicht, die Arme davor.
    Vor dem Körper liegt nur ein Arm, dessen Schulter zum Betrachter gedreht
    ist. Von vorn hängen beide Arme seitlich und beginnen hinter dem Körper,
    damit sie nicht an der Brust kleben. Erhobene Arme liegen immer hinter dem Kopf."""
    if mimik is None:
        mimik = "froh" if haltung == "freude" else "laecheln"
    beine, arme = _punkte(k, theta, haltung)
    hinten, vorn = "", ""
    for seite, tiefe, pts in arme:
        g = glied(pts, ARM_B, k)
        if haltung == "freude":
            hinten += g
        elif tiefe > 0.02:
            vorn += g
        else:
            hinten += g
    s = "".join(glied(b, BEIN_B, k) for b in beine) + hinten
    kb, (hx, hy) = koerper(k, gruen)
    s += kb + kopf(hx, hy, HR * k)
    s += gesicht(hx, hy, HR * k, mimik, blick, gross=k >= 0.9, theta=theta)
    return s + vorn


def ausmass(k, haltung="stehend", theta=0):
    """Der Rahmen einer Figur: Kreise um alle Punkte mit ihrer halben Breite."""
    beine, arme = _punkte(k, theta, haltung)
    pts = [(p, BEIN_B * k / 2 + UMRISS) for b in beine for p in b]
    pts += [(p, ARM_B * k / 2 + UMRISS) for _, _, a in arme for p in a]
    bx, by = iso(0, 0, HUEFTE, k)
    pts += [((bx - RX * k, by), UMRISS), ((bx + RX * k, by), UMRISS), ((bx, by + RX * k / 2), UMRISS)]
    hy = by - HB * k - HR * k + UEBER * k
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


def vorlage_figur(k, haltung, gruen=False, theta=0):
    x0, y0, x1, y1 = ausmass(k, haltung, theta)
    titel = {"stehend": "Hausfigur, stehend", "freude": "Hausfigur, Freude"}[haltung]
    if gruen:
        titel += ", grün"
    if theta:
        titel += ", " + dict(RICHTUNGEN)[theta]
    return datei(figur(k, haltung, gruen=gruen, theta=theta), x0, y0, x1 - x0, y1 - y0,
                 f"{titel}, Maß {f(k)}")


def vorlage_richtungen():
    """Alle acht Richtungen, oben stehend, unten mit Freude."""
    w, h = 8 * 110 + 40, 330
    s = f'<rect x="0" y="0" width="{w}" height="{h}" fill="{PAPIER}"/>'
    s += text(20, 26, "HAUSFIGUR · ACHT RICHTUNGEN", 11)
    for i, (th, name) in enumerate(RICHTUNGEN):
        x = 75 + i * 110
        s += f'<g transform="translate({x} 152)">{figur(1.0, theta=th)}</g>'
        s += text(x, 178, name.upper(), 9, "middle")
        s += text(x, 192, f"{th}°", 9, "middle", "400")
        s += f'<g transform="translate({x} 312)">{figur(1.0, "freude", theta=th)}</g>'
    return datei(s, 0, 0, w, h, "Hausfigur in acht Blickrichtungen, stehend und mit Freude", 0)


def buehne_gruppe(T, n, menschen, tisch=None, gruen_i=None, titel=""):
    """Eine Platte n × n mit Menschen (Ort, Ziel) und einem Quader (r, l, a, b, h).
    Jede Figur schaut zu ihrem Ziel; gezeichnet wird von hinten nach vorn."""
    ip = lambda r, l, z=0: (T[0] + 24 * (r - l), T[1] + 12 * (r + l) - z)
    s = quader(T, n, n, 10)
    dinge = []
    if tisch:
        r, l, a, b, h = tisch
        dinge.append((r + l + a + b - 0.6, quader(ip(r, l, h), a, b, h)))
    for i, (ort, ziel) in enumerate(menschen):
        x, y = ip(*ort)
        th = round(blick_zu(ort, ziel) / 45) * 45 % 360
        dinge.append((ort[0] + ort[1], f'<g transform="translate({f(x)} {f(y)})">'
                                        f'{figur(0.72, gruen=(i == gruen_i), theta=th)}</g>'))
    dinge.sort(key=lambda x: x[0])
    s += "".join(t for _, t in dinge)
    return s + text(T[0], T[1] + 24 * n + 34, titel, 9, "middle")


def vorlage_gruppen():
    """Sieben Gruppen: Wer wohin schaut, und wie sie dann zueinander stehen."""
    c = (2.5, 2.5)
    kreis = [((c[0] + 1.7 * math.cos(math.radians(a)), c[1] + 1.7 * math.sin(math.radians(a))), c)
             for a in (135, 200, 260, 315)]
    gruppen = [
        ((150, 120), [((1.5, 3.5), (3.5, 1.5)), ((3.5, 1.5), (1.5, 3.5))], None, 0, "GESPRÄCH · PROFIL GEGEN PROFIL"),
        ((450, 120), [((1.3, 2.6), (2.6, 2.6)), ((2.6, 1.3), (2.6, 2.6))], (2.0, 2.0, 1.2, 1.2, 22), 1, "AM TISCH · ÜBER ECK"),
        ((750, 120), [((1.2, 1.2), (3.5, 3.5)), ((3.0, 4.0), (1.2, 1.2)), ((4.0, 3.0), (1.2, 1.2))], None, 0, "VORTRAG · EINE VORN, ZWEI VON HINTEN"),
        ((1050, 120), kreis, None, 2, "KREIS · ALLE ZUR MITTE"),
        ((300, 420), [((1.8, 2.8), (4.0, 0.55)), ((3.6, 2.4), (4.0, 0.55))], (3.4, 0.4, 1.2, 0.3, 46), None, "VOR EINER TAFEL · VON HINTEN"),
        ((600, 420), [((1.4, 2.4), (3.6, 2.6)), ((3.6, 2.6), (1.4, 2.4))], None, 0, "GEGENÜBER · VORN UND HINTEN"),
        ((900, 420), [((1.8, 3.2), (4.2, 4.2)), ((3.2, 1.8), (4.2, 4.2))], None, None, "NEBENEINANDER · ZUM BETRACHTER"),
    ]
    s = f'<rect x="0" y="0" width="1200" height="700" fill="{PAPIER}"/>'
    s += text(20, 26, "HAUSFIGUR · GRUPPEN", 11)
    s += text(20, 42, "Jede Figur schaut zu ihrem Ziel · gerundet auf acht Richtungen · Szenenmaß 0,72", 9, gewicht="400")
    for T, m, tisch, g, t in gruppen:
        s += buehne_gruppe(T, 5, m, tisch, g, t)
    return datei(s, 0, 0, 1200, 700, "Hausfigur in sieben Gruppen", 0)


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
    # Der Blick: vorn heißt zum Betrachter, im Bild senkrecht nach unten
    s += f'<path d="M{f(ox)},{f(oy + 46)} L{f(ox)},{f(oy + 84)}" {fein} stroke-dasharray="4 5"/>'
    s += text(ox + 8, oy + 82, "Blick vorn", 10)
    s += f'<g transform="translate({ox} {oy}) scale({V})">{figur(1.0)}</g>'
    bx, by = iso(0, 0, HUEFTE)
    beine, arme = _punkte(1.0, 0, "stehend")
    o = by - HB
    hy = o - HR + UEBER
    # Links: Ankerpunkte, je mit einer Führungslinie zur Beschriftung
    lx = ox - 190
    anker = [
        (arme[0][2][0], -262, "Schulter · seitlich ± 15 · z 57"),
        ((bx - RX, o + RUND), -222, "Schulterrundung · Radius 11"),
        (arme[0][2][1], -160, "Hand · seitlich ± 24 · vorn 0,05 · z 32"),
        (min(beine, key=lambda b: b[0][0])[0], -124, "Hüfte · seitlich ± 8,5 · z 26"),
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
    yb = oy + 102
    s += f'<path d="M{f(X(-RX))},{f(Y(by) + 6)} L{f(X(-RX))},{f(yb + 4)}" {fein} stroke-dasharray="2 3"/>'
    s += f'<path d="M{f(X(RX))},{f(Y(by) + 6)} L{f(X(RX))},{f(yb + 4)}" {fein} stroke-dasharray="2 3"/>'
    s += f'<path d="M{f(X(-RX))},{f(yb)} L{f(X(RX))},{f(yb)}" {fein}/>'
    s += text(ox, yb + 18, "Körper 36 breit", 10, "middle")
    s += text(30, 34, "HAUSFIGUR · KONSTRUKTION", 12)
    s += text(30, 52, "Grundmaß 1,0 · vierfach vergrößert · Maße in Bildpunkten", 10, gewicht="400")
    s += text(30, 574, "Umriss 2,5 · Arm 11 · Bein 10 · Röhren mit runden Enden", 10, gewicht="400")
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
        ziel = (4.4, 2.4) if not gruen else (2.0, 4.2)
        th = round(blick_zu((r, l), ziel) / 45) * 45 % 360
        s += f'<g transform="translate({f(x)} {f(y)})">{figur(0.72, gruen=gruen, theta=th)}</g>'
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
    for th, _ in RICHTUNGEN:
        dateien[f"figur-richtung-{th:03d}.svg"] = vorlage_figur(1.0, "stehend", theta=th)
    dateien["figur-richtungen.svg"] = vorlage_richtungen()
    dateien["figur-gruppen.svg"] = vorlage_gruppen()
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
