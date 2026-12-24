#!/usr/bin/env python3
"""Die Hausfigur von nozilla als SVG-Vorlagen.

Schreibt nach project/assets/figur/:

    figur-stehend-{100,072,058,047}.svg   Grundhaltung in vier Größen
    figur-freude-{100,072,058,047}.svg    Arme hoch, Augen zu Bögen
    figur-mimik-{ruhig,...,froh}.svg      der Kopf mit jeder Mimik
    figur-mimik-blick.svg                 alle Mimiken mit drei Blickrichtungen
    figur-konstruktion.svg                alle Maße und Ankerpunkte
    figur-buehne.svg                      die isometrische Bühne mit zwei Figuren

Die Figur stammt aus der Webseite (daimpad/nozilla-net). Dort steht sie
zweimal im Code: groß in `konzept/entwuerfe/sessel.py` (Sessel, Werkzeugrolle,
Leinen los) und klein in `web/src/lib/szenen-bau.ts` (alle übrigen Szenen).
Dieses Skript rechnet nach denselben Formeln. Ändert sich drüben etwas, wird es
hier nachgetragen, nicht umgekehrt: Bei einem Unterschied gilt die Seite
(Auftraggeber, 7. August 2026). Ausgenommen ist die Form der Figur, Fassung
„Gliederfigur“ (Auftraggeber, 24. Dezember 2026, `kontur.py`): Sie gilt hier, die Seite
wird nachgezogen. Die Beschreibung steht in `FIGUR.md`.

Die Figur ist nie grün (Auftraggeber, 17. Dezember 2026). Ältere Skripte, die
noch `gruen=True` übergeben, bekommen eine weiße Figur und einen Hinweis.

Aufruf:

    python3 scripts/build-figur.py           schreibt die Vorlagen
    python3 scripts/build-figur.py --check   prüft, ob sie aktuell sind
"""
import functools
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontur as KO  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "project", "assets", "figur")

INK = "#000000"
FL = "#FFFFFF"
SIG = "#00FF9C"
PAPIER = "#FFFEE5"
MONO = "'Space Mono', ui-monospace, monospace"

# ── Maße im Grundmaß 1,0 (Bildpunkte) ───────────────────────────────────────
# Fassung „Gliederfigur“ (Auftraggeber, 24. Dezember 2026): Kopf, Rumpf, Arme,
# Hände, Beine und Schuhe als eigene Teile mit eigenem Rand. Die Form rechnet
# `kontur.py`; hier stehen Schuh, Beinlage und die Maße, an denen
# Merkmale, Zeichen und andere Skripte sich ausrichten.
HR = KO.KOPF_R   # Radius des Kopfes
KOPF_Z = KO.KOPF_Z  # Höhe der Kopfmitte
RX = 17          # halbe Breite des Körpers an der breitesten Stelle
HB = 44          # Höhe des Körpers bis unter den Kopf
HUEFTE = 24      # Unterkante des Körpers über dem Boden
SCHWUNG = 0.14   # ein gestrecktes Bein biegt sich um diesen Anteil seiner Länge
SCHUH = (0.30, 0.21, 5.2, 0.15)  # halbe Länge, halbe Breite (Einheiten), Höhe (Bildpunkte), Versatz nach vorn
# Seitliche Lagen in Bildpunkten der Frontansicht, Vorlagen in Einheiten
# (eine Einheit ist 24 · √2 Bildpunkte quer zum Blick). Schultern, Hände und
# Beine liegen auf der Achse quer zum Blick.
BEIN_S = 8.5                     # Beine bei ± 8,5 seitlich: dazwischen bleibt Luft
FUSS_SCHRAEG = 10                # Füße in den schrägen Richtungen
SCHRITT = 0.17                   # schräg und im Profil steht ein Fuß 0,17 vor, einer 0,17 zurück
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


# ── Beinlinie und Schuh ─────────────────────────────────────────────────────
# Ein gestrecktes Bein biegt sich leicht (Knie nach vorn), ein Bein mit Gelenk
# läuft in weichen Bögen durch seine Punkte. Der Schuh steht als Körper auf dem
# Boden. Fläche und Umriss rechnet `kontur.py`. `glied()` oben bleibt die gerade
# Röhre für Tiere und Bänder.

def _mitte(a, b, t=0.5):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def _quad_punkte(a, c, b, r):
    """Punkte auf dem quadratischen Bogen a–c–b, so dicht, dass auch der Umriss
    im Abstand r als Streckenzug höchstens 0,15 Bildpunkte vom Bogen abweicht
    (jedes Stück dreht höchstens 12°)."""
    def P(t):
        u = 1 - t
        return (u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1])

    def W(t):
        dx = 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0])
        dy = 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1])
        if abs(dx) + abs(dy) < 1e-9:
            dx, dy = b[0] - a[0], b[1] - a[1]
        return math.atan2(dy, dx)

    out = []
    stapel = [(1.0, P(1.0), W(1.0), 0.0, a, W(0.0), 0)]
    while stapel:
        t1, p1, w1, t0, p0, w0, tiefe = stapel.pop()
        dw = abs((w1 - w0 + math.pi) % (2 * math.pi) - math.pi)
        sehne = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
        if tiefe < 10 and (dw > 0.21 or (sehne + r * dw) * dw / 8 > 0.15):
            tm = (t0 + t1) / 2
            pm, wm = P(tm), W(tm)
            stapel.append((t1, p1, w1, tm, pm, wm, tiefe + 1))
            stapel.append((tm, pm, wm, t0, p0, w0, tiefe + 1))
        else:
            out.append(p1)
    return out


KNIE = 4.5                       # so weit vor und nach dem Knie rundet sich ein gebeugtes Bein


def _linie(punkte, k, theta, r=0.0):
    """Die Mittellinie eines Beins als Streckenzug (Bildpunkte); r ist der
    größte Abstand des Umrisses von ihr."""
    pts = []
    for p in punkte:
        if not pts or math.hypot(p[0] - pts[-1][0], p[1] - pts[-1][1]) > 1e-6:
            pts.append((p[0], p[1]))
    if len(pts) < 2:
        return pts
    d, _ = richtung(theta)
    fx, fy = iso(d[0], d[1], 0, k)
    fl = math.hypot(fx, fy) or 1
    if len(pts) == 2:
        a, b = pts
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
        m = _mitte(a, b)
        vor = (nx * fx + ny * fy) / fl           # wie weit die Senkrechte nach vorn zeigt
        off = SCHWUNG * L * 0.9 * vor            # Knie nach vorn
        pts = [a, (m[0] + nx * off, m[1] + ny * off), b]
    if len(punkte) == 3:                         # Knie: enger Bogen zwischen zwei geraden Stücken
        a, b, c = pts if len(pts) == 3 else (pts[0], _mitte(pts[0], pts[-1]), pts[-1])
        la, lc = math.dist(a, b) or 1, math.dist(b, c) or 1
        w = min(KNIE, la * 0.45, lc * 0.45)
        p = (b[0] + (a[0] - b[0]) * w / la, b[1] + (a[1] - b[1]) * w / la)
        q = (b[0] + (c[0] - b[0]) * w / lc, b[1] + (c[1] - b[1]) * w / lc)
        return [a, p] + _quad_punkte(p, b, q, r) + [c]
    stuetz = [pts[0]] + [_mitte(a, b) for a, b in zip(pts[1:-2], pts[2:-1])] + [pts[-1]]
    linie = [pts[0]]
    for i, c in enumerate(pts[1:-1]):
        linie += _quad_punkte(stuetz[i], c, stuetz[i + 1], r)
    return linie


def _schlank(ring, eps=0.08):
    """Punkte weglassen, die weniger als eps von der Linie ihrer Nachbarn liegen."""
    def dp(pts):
        if len(pts) < 3:
            return pts
        a, b = pts[0], pts[-1]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy)
        weit = [abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / L if L else math.hypot(p[0] - a[0], p[1] - a[1])
                for p in pts[1:-1]]
        i = max(range(len(weit)), key=weit.__getitem__)
        if weit[i] < eps:
            return [a, b]
        return dp(pts[:i + 2])[:-1] + dp(pts[i + 1:])
    if len(ring) < 4:
        return ring
    gegen = max(range(len(ring)), key=lambda i: math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]))
    return dp(ring[:gegen + 1])[:-1] + dp(ring[gegen:] + [ring[0]])[:-1]


def _huelle(pts):
    pts = sorted(set((round(x, 3), round(y, 3)) for x, y in pts))
    kreuz = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    unten, oben = [], []
    for p in pts:
        while len(unten) >= 2 and kreuz(unten[-2], unten[-1], p) <= 0:
            unten.pop()
        unten.append(p)
    for p in reversed(pts):
        while len(oben) >= 2 and kreuz(oben[-2], oben[-1], p) <= 0:
            oben.pop()
        oben.append(p)
    return unten[:-1] + oben[:-1]


@functools.lru_cache(maxsize=None)
def _schuh_form(k, theta):
    a, b, h, vor = SCHUH
    d, sv = richtung(theta)
    fx, fy = iso(d[0], d[1], 0, k)
    sx, sy = iso(sv[0], sv[1], 0, k)
    pts = []
    for i in range(32):
        t = 2 * math.pi * i / 32
        bb = b * (1 + 0.14 * math.cos(t))
        gx = fx * vor + fx * a * math.cos(t) + sx * bb * math.sin(t)
        gy = fy * vor + fy * a * math.cos(t) + sy * bb * math.sin(t) + 2 * k
        pts += [(gx, gy), (gx, gy - h * k)]
    return tuple(_schlank(_huelle(pts)))


def beinlinie(punkte, theta):
    """Mittellinie eines Beins im Grundmaß, für kontur.form(). Im Sitzen liegt der Oberschenkel waagerecht, das
    Knie ist ein enger Bogen und der Unterschenkel steht gerade."""
    return tuple(_linie(punkte, 1.0, theta, 6))


def schuhform(theta):
    """Der Schuh als Körper auf dem Boden: Grundriss eine Ellipse in der
    Isometrie, vorn etwas breiter als an der Ferse, dazu die Höhe. Der Umriss
    ist die Hülle; er sitzt in jeder der acht Richtungen richtig."""
    return _schuh_form(1.0, round(theta / 45) * 45 % 360)


def haengend(theta, seite):
    """Der hängende Arm: der Ellbogen leicht nach hinten, die nahe Hand schräg
    neben, im Profil vor dem Bein, damit keine Beinkante in den Spalt läuft."""
    t = math.radians(round(theta / 45) * 45)
    st, ct = math.sin(t), math.cos(t)
    if abs(ct) < 0.1:                         # im Profil: Ellbogen nach hinten, Unterarm leicht nach vorn
        return KO.arm([(18, -0.2, 45), (18, 0.1, 30)], "haengend", "haengend")
    if abs(ct) > 0.1 and seite * st > 0.1:   # der abgewandte Arm hängt hinter dem Körper und steht gleichmäßig über
        return KO.arm([(21, -0.03, 36), (20.5, 0.05, 19.5)], "abgewandt", "haengend")
    if abs(st) < 0.1:
        return KO.arm([(24, 0, 44), (19.4, 0, 29.5)], "haengend" if ct > 0 else "abgewandt", "haengend")
    return KO.arm([(23, -0.1, 45), (21.4, -0.02, 30)], "haengend" if ct > 0 else "abgewandt", "haengend")


def bein_tausch(theta):
    """In 45°, 225° und 270° steht das andere Bein vorn als sonst. So liegt schräg immer Luft
    zwischen den Schuhen, im Profil steht der nahe Schuh vorn, und links ist das Spiegelbild von
    rechts."""
    return round(theta / 45) * 45 % 360 in (45, 225, 270)


def fuss_seite(theta):
    """Seitliche Lage der Füße: schräg etwas breiter, weil die Achse verkürzt ist."""
    return FUSS_SCHRAEG if round(theta / 45) % 2 else BEIN_S


def beine_stehend(theta):
    """Im Profil stünden beide Füße hintereinander und zeigten zwei Sohlen
    übereinander. Ein kleiner Schritt, der mit der Drehung wächst, trennt sie."""
    v = SCHRITT * (1 if round(theta / 45) % 4 else 0) * (-1 if bein_tausch(theta) else 1)
    b = fuss_seite(theta)
    return tuple(((x * BEIN_S, 0, KO.HUEFTE), (x * b, w, 2)) for x, w in ((-1, v), (1, -v)))


def _lage(haltung, xy, tiefen, kopf, theta):
    """Vorn liegt ein hängender Arm, wenn die Figur nach vorn schaut oder seine
    Schulter zum Betrachter gedreht ist. Erhobene Arme liegen hinter dem Kopf."""
    if haltung != "haengend":
        return "hinten"
    if math.cos(math.radians(round(theta / 45) * 45)) > 0.5:
        return "hinten" if tiefen[0] < -0.02 else "vorn"      # der abgewandte Arm hinter dem Körper
    return "vorn" if tiefen[0] > -0.02 else "hinten"


def _schluessel(haltung, theta):
    """Die Angaben für kontur.form() zu einer Grundhaltung."""
    arme = tuple(KO.arm([(29.6, 0.1, 84.5)], "offen", "hoch") if haltung == "freude" else haengend(theta, s)
                 for s in (-1, 1))
    return (round(theta / 45) * 45 % 360, arme, beine_stehend(theta), _lage, schuhform, beinlinie)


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


def nie_gruen(gruen):
    """Die Figur ist nie grün (17. 12. 2026). gruen=True aus älteren Skripten
    wird mit einem Hinweis übergangen, damit sie weiterlaufen."""
    if gruen and not getattr(nie_gruen, "gemeldet", False):
        print("Hinweis: Die Hausfigur ist nie grün (FIGUR.md, Farbe); gruen=True wird übergangen.",
              file=sys.stderr)
        nie_gruen.gemeldet = True


# ── Merkmale (Dezember 2026, für die Erklärvideos) ──────────────────────────
# Ein benanntes Mitglied eines Ensembles trägt genau ein Merkmal, damit man es
# über Clips wiedererkennt. Merkmale sind Dinge: eckig, Tinte und Weiß, keine
# Haare, keine Kleidung im Ganzen, nichts, was Geschlecht oder Alter zeigt.
# Bänder und Riemen sind Röhren wie die Glieder, nur schmaler.
MERKMALE = ["brille", "kopfhoerer", "ausweis", "muetze", "stift", "schal", "tasche", "rucksack"]
MERKMAL_NAMEN = {"brille": "Brille", "kopfhoerer": "Kopfhörer", "ausweis": "Ausweis am Band",
                 "muetze": "Mütze", "stift": "Stift in der Brusttasche", "schal": "Schal",
                 "tasche": "Umhängetasche", "rucksack": "Rucksack"}
BAND_B = 3.5     # Breite eines Bandes oder Riemens ohne Umriss
FEIN_M = 1.8     # Linien in einem Merkmal (Teilungen, Gläser)


def _band(punkte, k):
    return glied(punkte, BAND_B, k)


def _eck(x, y, w, h, fill=FL, sw=UMRISS):
    return (f'<rect x="{f(x)}" y="{f(y)}" width="{f(max(w, 0.5))}" height="{f(h)}" fill="{fill}" '
            f'stroke="{INK}" stroke-width="{f(sw)}"/>')


def _merkmal_kontur(name, k, theta, form):
    """Mütze, Kopfhörer, Schal, Rucksack und die schräg getragene Tasche: Sie
    folgen Kopfrund und Kontur. Kopfteile zählen von der Kopfmitte in Kopfradien,
    Körperteile in Bildpunkten des Grundmaßes ab dem Boden."""
    t = math.radians(round(theta / 45) * 45)
    st, ct = math.sin(t), math.cos(t)
    q = 1 if st >= 0 else -1                  # Blick nach rechts oder links
    hx, hy = form["kopf"]
    umriss, arme = form["flaeche"], form["arme"]
    K = lambda u, v: (hx + u * HR, hy + v * HR)
    pfad = lambda p: "M" + " L".join(f"{f(x * k)},{f(y * k)}" for x, y in p)

    def vieleck(p):
        return (f'<path d="{pfad(p)} Z" fill="{FL}" stroke="{INK}" stroke-width="{f(UMRISS)}" '
                f'stroke-linejoin="miter"/>')

    def linie(p):
        return f'<path d="{pfad(p)}" fill="none" stroke="{INK}" stroke-width="{f(FEIN_M)}"/>'

    def flaechen(g):
        return "".join(vieleck(list(x.exterior.simplify(0.05).coords)[:-1]) for x in getattr(g, "geoms", [g])
                       if x.geom_type == "Polygon" and x.area > 24)

    def streifen(p, b=1.9):
        return KO.LineString(KO.kurve(p, 10)).buffer(b, cap_style="flat", join_style="round")

    if name == "muetze":
        krone = (vieleck([K(-0.9, -0.55), K(-0.74, -1.2), K(0.74, -1.2), K(0.9, -0.55)])
                 + linie([K(-0.83, -0.84), K(0.83, -0.84)]))
        if ct < -0.3:
            return "", "", krone
        if abs(st) < 0.1:
            schirm = [(-0.8, -0.62), (0.8, -0.62), (0.98, -0.36), (-0.98, -0.36)]
        elif ct > 0.1:
            schirm = [(q * x, y) for x, y in ((-0.1, -0.62), (0.9, -0.62), (1.5, -0.42), (1.34, -0.3), (0.1, -0.38))]
        else:
            schirm = [(q * x, y) for x, y in ((0.1, -0.6), (0.9, -0.6), (1.72, -0.44), (1.72, -0.3), (0.1, -0.38))]
        return "", "", krone + vieleck([K(*p) for p in schirm])
    if name == "kopfhoerer":
        muschel = lambda x, b: vieleck([K(x - b, -0.38), K(x + b, -0.38), K(x + b, 0.34), K(x - b, 0.34)])
        w = 1.07
        rund = lambda b, n: [K(b * math.cos(math.pi * i / n), -w * math.sin(math.pi * i / n)) for i in range(n + 1)]
        if abs(ct) > 0.9:
            return "", "", flaechen(streifen(rund(w, 12), 1.7)) + muschel(-1.04, 0.2) + muschel(1.04, 0.2)
        if abs(ct) < 0.1:
            return "", "", flaechen(streifen([K(0, -0.3), K(0, -0.7), K(0, -1.07)], 1.7)) + muschel(0, 0.23)
        nah = -1 if st * ct > 0 else 1        # drüben verschwindet der Bügel hinter dem Kopf
        drueben = KO.Polygon([K(0, -3), K(-3 * nah, -3), K(-3 * nah, 3), K(0, 3)])
        b = streifen(rund(nah * 0.74, 16), 1.7).difference(drueben.intersection(KO.kreis(hx, hy, HR * 0.965)))
        return "", "", flaechen(max(getattr(b, "geoms", [b]), key=lambda g: g.area)) + muschel(nah * 0.72, 0.23)
    if name == "schal":
        kurve = lambda b, z, tief: [(b * u, -z + tief * (1 - u * u)) for u in [i / 8 - 1 for i in range(17)]]
        ring = vieleck(kurve(11.6, 71.5, 2.6) + kurve(12.8, 65.5, 3.4)[::-1])
        if ct < -0.2:
            return "", ring, ""
        x, b = 7.5 * st + 4.5 * max(ct, 0), 2.9
        ende = (vieleck([(x - b, -64), (x + b, -64), (x + b + 0.8, -45), (x - b + 0.2, -45)])
                + linie([(x - b + 0.2, -48.2), (x + b + 0.7, -48.2)]))
        return "", ende + ring, ""
    if name == "tasche" and abs(ct) < 0.1:    # die Tasche hängt drüben, der Riemen läuft unter dem Arm hindurch
        riemen = KO.LineString([(0, -72), (0, -34)]).buffer(1.9, cap_style="flat").difference(form["arme_ganz"])
        return "", flaechen(max(getattr(riemen, "geoms", [riemen]), key=lambda g: -g.bounds[1])), ""
    if name == "tasche":                      # abgewandte Hüfte: Arm und Hand liegen davor
        riemen = KO.LineString([(-11.6, -75), (15, -34)]).buffer(1.9, cap_style="flat").intersection(umriss)
        beutel = KO.Polygon([(7, -35), (21, -35), (21, -21), (7, -21)])
        klappe = KO.LineString([(7, -30.5), (21, -30.5)]).difference(arme)
        return "", (flaechen(riemen.difference(arme)) + flaechen(beutel.difference(arme))
                    + "".join(linie(g.coords) for g in getattr(klappe, "geoms", [klappe]) if g.length > 1)), ""
    # Rucksack: Sack, überstehende Klappe mit Lasche, aufgesetzte Tasche und Griff,
    # jeder Teil ein Quader in der Isometrie der Dinge
    d, sv = richtung(theta)
    P = lambda x, v, z: KO.punkt(theta, x, v / KO.EINHEIT, z)[0]

    def quader(x, v0, v1, z0, z1, oben=True):
        g = vieleck([P(-x, v0, z1), P(x, v0, z1), P(x, v1, z1), P(-x, v1, z1)])
        waende = [((e * x, v0), (e * x, v1)) for e in (-1, 1) if e * sum(sv) > 0.1]
        if sum(d) < -0.1:
            waende.append(((-x, v1), (x, v1)))
        elif sum(d) > 0.1:
            waende.append(((-x, v0), (x, v0)))
        return (g if oben else "") + "".join(vieleck([P(*a, z0), P(*b, z0), P(*b, z1), P(*a, z1)]) for a, b in waende)

    griff = (f'<path d="{pfad([P(-3.6, -15, 63), P(-3.6, -15, 66.4), P(3.6, -15, 66.4), P(3.6, -15, 63)])}" '
             f'fill="none" stroke="{INK}" stroke-width="{f(UMRISS)}" stroke-linejoin="miter"/>')
    beutel = quader(11, -12, -20.5, 35, 58)
    klappe = quader(12, -11.5, -21.5, 53, 63)
    tasche = quader(6.6, -20.5, -24.6, 39.5, 48.5, ct > -0.9)
    if sum(d) < -0.1:                         # von hinten: die Lasche hält die Klappe über der Tasche
        lasche = vieleck([P(-1.9, -21.5, 50), P(1.9, -21.5, 50), P(1.9, -21.5, 56.5), P(-1.9, -21.5, 56.5)])
        sack = beutel + tasche + klappe + lasche + griff
    else:
        sack = beutel + klappe + griff
    if ct < -0.2:
        return "", sack, ""
    # Träger: gleich breite Bänder über die Schulter, vor der Brust, unter den Arm.
    # Bahnen im Bild (x, Höhe), nach rechts gewandt; für links gespiegelt.
    if abs(st) < 0.1:
        bahnen = [[(e * x, -z) for x, z in ((16.5, 74), (10.8, 63), (7.8, 54), (9.2, 46.5), (20, 40))] for e in (-1, 1)]
    elif abs(ct) < 0.1:
        bahnen = [[(q * x, -z) for x, z in ((-17, 70), (-7, 66.5), (3, 62.5), (8.4, 55), (8, 47.5), (3, 41.5), (-7, 37))]]
    else:
        bahnen = [[(q * x, -z) for x, z in ((-20, 69), (-8, 64), (0.5, 58), (3, 50), (0, 43), (-9, 38.5), (-20, 38))]]
    traeger = [streifen(p) for p in bahnen]
    # Schräg liegt der abgewandte Träger hinter der Rundung. Der nahe endet am Rand des Arms, unter dem er hindurchläuft.
    if abs(st) > 0.1:
        arme = form["arme_ganz"].intersection(KO.Polygon([(-60, -58), (60, -58), (60, 20), (-60, 20)]))
    band = KO.unary_union(traeger).difference(arme.buffer(0.2)).intersection(form["rumpf"])
    if abs(st) > 0.1:                         # hinter dem Arm taucht kein Rest wieder auf
        band = min(getattr(band, "geoms", [band]), key=lambda g: g.bounds[1])
    return sack, flaechen(band), ""


def merkmal(name, k, theta, form):
    """Ein Merkmal zur Figur im Maß k und in Richtung theta. Gibt drei Teile
    zurück: hinter dem Körper, auf dem Körper, auf dem Kopf. form ist das
    Ergebnis von kontur.form(): Bänder enden an der Kontur und unter den Armen."""
    if name in ("kopfhoerer", "muetze", "schal", "rucksack") or name == "tasche" and theta % 360 in (45, 90):
        return _merkmal_kontur(name, k, theta, form)
    t = math.radians(round(theta / 45) * 45)
    st, ct = math.sin(t), math.cos(t)
    bx, by = iso(0, 0, HUEFTE, k)
    o = by - HB * k
    hx, hy = bx + KO.KOPF_VOR * k * st, -KOPF_Z * k
    hr = HR * k
    hinten, koerper, kopf = "", "", ""
    vorn_x = bx + 0.62 * RX * k * st          # Mitte der Vorderseite des Körpers
    breit = max(ct, 0.0) ** 0.5               # Verkürzung zur Seite
    if name == "brille":
        al = math.asin(0.36)
        zug = 1 - 0.25 * abs(st)
        glaeser = []
        for e in (-al, al):
            c = math.cos(t + e) / math.cos(al)
            if c > 0.13:
                glaeser.append(hx + hr * math.sin(t + e) * zug)
        a = 0.27 * hr
        ey = hy - 0.12 * hr
        w = FEIN_M * max(k, 1) / 1.2
        for gx in glaeser:
            gw = a * (1 if abs(st) < 0.1 else 0.75)
            kopf += _eck(gx - gw, ey - 0.8 * a, 2 * gw, 1.6 * a, "none", w)
        if len(glaeser) == 2:
            l, r = sorted(glaeser)
            kopf += _bogen(l + a * 0.9, ey, (l + r) / 2, ey - 0.1 * a, r - a * 0.9, ey, w)
        if abs(st) > 0.5 and glaeser:
            # Bügel zum Ohr: vom äußeren Glas zur Kopfmitte hin
            gx = glaeser[-1] if st < 0 else glaeser[0]
            seite = -1 if st > 0 else 1
            ziel = hx + seite * 0.25 * hr * abs(st)
            kopf += (f'<path d="M{f(gx + seite * a * 0.75)},{f(ey - 0.3 * a)} L{f(ziel)},{f(ey - 0.1 * a)}" '
                     f'stroke="{INK}" stroke-width="{f(w)}"/>')
    elif name == "ausweis":
        if ct > 0.2:
            cy = o + 17 * k
            w = FEIN_M * max(k, 1) / 1.2
            koerper += (f'<path d="M{f(vorn_x - 6.5 * k * breit)},{f(o + 1 * k)} L{f(vorn_x)},{f(cy)} '
                        f'L{f(vorn_x + 6.5 * k * breit)},{f(o + 1 * k)}" fill="none" stroke="{INK}" '
                        f'stroke-width="{f(w)}"/>')
            kw = 11 * k * breit
            koerper += _eck(vorn_x - kw / 2, cy, kw, 8.5 * k)
            koerper += (f'<path d="M{f(vorn_x - kw * 0.3)},{f(cy + 3.4 * k)} L{f(vorn_x + kw * 0.3)},{f(cy + 3.4 * k)} '
                        f'M{f(vorn_x - kw * 0.3)},{f(cy + 5.8 * k)} L{f(vorn_x + kw * 0.1)},{f(cy + 5.8 * k)}" '
                        f'stroke="{INK}" stroke-width="{f(w * 0.8)}"/>')
        elif ct < -0.2:
            koerper += _band([(bx - 6 * k, o + 0.5 * k), (bx + 6 * k, o + 0.5 * k)], k * 0.6)
    elif name == "stift":
        if ct > 0.2:
            px = bx + (0.62 * st - 0.42 * ct) * RX * k
            py = o + 16 * k
            tw = 9 * k * breit
            koerper += (f'<path d="M{f(px + tw * 0.2)},{f(py + 1)} L{f(px + tw * 0.2)},{f(py - 8 * k)}" '
                        f'stroke="{INK}" stroke-width="{f(UMRISS + 2.2 * k)}" stroke-linecap="butt"/>'
                        f'<path d="M{f(px + tw * 0.2)},{f(py + 1)} L{f(px + tw * 0.2)},{f(py - 8 * k + 1.2)}" '
                        f'stroke="{FL}" stroke-width="{f(2.2 * k)}" stroke-linecap="butt"/>')
            koerper += _eck(px - tw / 2, py, tw, 8 * k)
    elif name == "tasche":
        # Die Tasche hängt an der linken Hüfte der Figur (Winkel t + 90°),
        # der Riemen kommt von der rechten Schulter (t − 90°). Der Beutel hängt
        # über die Unterkante des Körpers, damit er auch von der abgewandten
        # Seite hervorschaut.
        a = t + math.pi / 2
        tx = bx + RX * k * math.sin(a) * 0.95
        schulter = bx + 0.7 * RX * k * math.sin(t - math.pi / 2)
        koerper += _band([(schulter, o + 1.5 * k), (tx, by - 7 * k)], k)
        beutel = _eck(tx - 7 * k, by - 8 * k, 14 * k, 13 * k)
        beutel += (f'<path d="M{f(tx - 7 * k)},{f(by - 3.5 * k)} L{f(tx + 7 * k)},{f(by - 3.5 * k)}" '
                   f'stroke="{INK}" stroke-width="{f(FEIN_M)}"/>')
        if math.cos(a) < -0.3:
            hinten += beutel
        else:
            koerper += beutel
    return hinten, koerper, kopf


def figur(k=1.0, haltung="stehend", mimik=None, blick=0.0, gruen=False, theta=0, merkmal_name=None):
    """Die ganze Figur, Fußpunkt bei (0, 0), Blick in Richtung theta (Grad,
    0 vorn, 90 Profil rechts, 180 Rücken): die Form aus `kontur.py`, darauf
    das Gesicht und ein Merkmal."""
    if gruen:
        nie_gruen(gruen)
    if mimik is None:
        mimik = "froh" if haltung == "freude" else "laecheln"
    schluessel = _schluessel(haltung, theta)
    form = KO.form(*schluessel)
    hx, hy = form["kopf"]
    m_hinten, m_koerper, m_kopf = merkmal(merkmal_name, k, theta, form) if merkmal_name else ("", "", "")
    if merkmal_name in ("tasche", "ausweis"):  # Bänder kommen unter dem Kopf hervor
        m_koerper += (f'<circle cx="{f(hx * k)}" cy="{f(hy * k)}" r="{f(HR * k)}" fill="{FL}" stroke="{INK}" '
                      f'stroke-width="{f(UMRISS)}"/>')
    return (m_hinten + KO.zeichne(schluessel, k, INK, FL) + m_koerper
            + gesicht(hx * k, hy * k, HR * k, mimik, blick, gross=k >= 0.9, theta=theta) + m_kopf)


@functools.lru_cache(maxsize=None)
def ausmass(k, haltung="stehend", theta=0):
    """Der Rahmen einer Figur: ihre Kontur mit dem Umriss."""
    x0, y0, x1, y1 = KO.form(*_schluessel(haltung, theta))["flaeche"].bounds
    w = UMRISS / 2
    return x0 * k - w, y0 * k - w, x1 * k + w, y1 * k + w


def datei(inhalt, x0, y0, w, h, titel, rand=2):
    vb = f"{f(x0 - rand)} {f(y0 - rand)} {f(w + 2 * rand)} {f(h + 2 * rand)}"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{f(w + 2 * rand)}" '
            f'height="{f(h + 2 * rand)}" role="img" aria-label="{titel}">'
            f"<title>{titel}</title>{inhalt}</svg>\n")


def vorlage_figur(k, haltung, theta=0):
    x0, y0, x1, y1 = ausmass(k, haltung, theta)
    titel = {"stehend": "Hausfigur, stehend", "freude": "Hausfigur, Freude"}[haltung]
    if theta:
        titel += ", " + dict(RICHTUNGEN)[theta]
    return datei(figur(k, haltung, theta=theta), x0, y0, x1 - x0, y1 - y0,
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


def buehne_gruppe(T, n, menschen, tisch=None, titel=""):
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
                                        f'{figur(0.72, theta=th)}</g>'))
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
    for T, m, tisch, _, t in gruppen:
        s += buehne_gruppe(T, 5, m, tisch, t)
    return datei(s, 0, 0, 1200, 700, "Hausfigur in sieben Gruppen", 0)


def vorlage_merkmal(m):
    x0, y0, x1, y1 = ausmass(1.0)
    return datei(figur(1.0, merkmal_name=m), x0 - 12, y0 - 6, x1 - x0 + 24, y1 - y0 + 8,
                 f"Hausfigur mit Merkmal {MERKMAL_NAMEN[m]}, Maß 1")


def vorlage_merkmale():
    """Acht Merkmale in Zeilen, acht Richtungen in Spalten."""
    sp, ze, li, ob = 96, 132, 190, 56
    w, h = li + 8 * sp + 20, ob + len(MERKMALE) * ze + 20
    s = f'<rect x="0" y="0" width="{w}" height="{h}" fill="{PAPIER}"/>'
    s += text(20, 26, "HAUSFIGUR · MERKMALE · ACHT RICHTUNGEN", 11)
    for j, (th, name) in enumerate(RICHTUNGEN):
        s += text(li + j * sp + sp / 2, 46, f"{th}°", 9, "middle", "400")
    for i, m in enumerate(MERKMALE):
        y = ob + i * ze + 112
        s += text(20, y - 40, MERKMAL_NAMEN[m].upper(), 9)
        for j, (th, _) in enumerate(RICHTUNGEN):
            s += f'<g transform="translate({li + j * sp + sp / 2} {y})">{figur(0.9, theta=th, merkmal_name=m)}</g>'
    return datei(s, 0, 0, w, h, "Hausfigur mit acht Merkmalen in acht Richtungen", 0)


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
    form = KO.form(*_schluessel("stehend", 0))
    (hx, hy), hand = form["kopf"], form["haende"][-1]
    schulter, ellbogen = (-KO.SCHULTER[0], -KO.SCHULTER[1]), KO.arm_im_bild(haengend(0, -1), -1, 0)[0][1]
    rumpf_rand = (-RX, -42)
    beine = [[KO.punkt(0, *p)[0] for p in b] for b in beine_stehend(0)]
    # Links: Ankerpunkte, je mit einer Führungslinie zur Beschriftung
    lx = ox - 190
    anker = [
        (schulter, -262, "Schulter · seitlich ± 14 · z 57"),
        (ellbogen, -222, "Ellbogen · Oberarm 15,6 · Unterarm 13,8"),
        (rumpf_rand, -184, "breiteste Stelle · halbe Breite 16,8 · z 42"),
        (hand, -146, "Handgelenk · Hand: Ballen und Daumen"),
        (beine[0][0], -104, "Hüfte · seitlich ± 8,5 · z 26"),
        (beine[0][1], -40, "Schuh · 0,30 × 0,21 · Höhe 5,2"),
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
    s += hilfslinie(X(7), k1, Y(-KO.HUEFTE)) + hilfslinie(X(11), k1, Y(-67.5))
    s += hilfslinie(X(4), k2, Y(hy - HR)) + hilfslinie(X(HR) + 4, k2, Y(hy)) + hilfslinie(X(18), k2, Y(0))
    s += senkrecht(k1, Y(-67.5), Y(-KO.HUEFTE)) + senkrecht(k1, Y(-KO.HUEFTE), Y(0))
    s += senkrecht(k2, Y(hy - HR), Y(hy)) + senkrecht(k2, Y(hy), Y(0))
    s += text(k1 + 8, (Y(-67.5) + Y(-KO.HUEFTE)) / 2 + 4, "Rumpf bis z 67,5", 10)
    s += text(k1 + 8, (Y(-KO.HUEFTE) + Y(0)) / 2 + 4, "Hüfte z 26", 10)
    s += text(k2 + 8, (Y(hy - HR) + Y(hy)) / 2 + 4, "Kopf · Radius 15,5", 10)
    s += text(k2 + 8, Y(-52), "Kopfmitte z 81,4", 10)
    # Unten: Breite des Körpers
    yb = oy + 102
    for x in (-RX, RX):
        s += f'<path d="M{f(X(x))},{f(Y(4))} L{f(X(x))},{f(yb + 4)}" {fein} stroke-dasharray="2 3"/>'
    s += f'<path d="M{f(X(-RX))},{f(yb)} L{f(X(RX))},{f(yb)}" {fein}/>'
    s += text(ox, yb + 18, "Körper 34 breit", 10, "middle")
    s += text(30, 34, "HAUSFIGUR · KONSTRUKTION", 12)
    s += text(30, 52, "Grundmaß 1,0 · vierfach vergrößert · Maße in Bildpunkten", 10, gewicht="400")
    s += text(30, 574, "Umriss 2,5 · Kopf, Rumpf, Arme, Hände, Beine und Schuhe sind eigene Teile, jedes mit seinem Rand", 10,
              gewicht="400")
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
    Szenenmaß 0,72, beide ohne Grün. Punkte auf jeder Einheit."""
    T = (192, 96)
    ip = lambda r, l: (T[0] + 24 * (r - l), T[1] + 12 * (r + l))
    s = f'<rect x="0" y="0" width="384" height="296" fill="{PAPIER}"/>'
    s += quader(T, 6, 6, 12)
    for r in range(1, 6):
        for l in range(1, 6):
            x, y = ip(r, l)
            s += f'<circle cx="{f(x)}" cy="{f(y)}" r="1.3" fill="{INK}"/>'
    for (r, l), ziel in (((2.0, 4.2), (4.4, 2.4)), ((4.4, 2.4), (2.0, 4.2))):
        x, y = ip(r, l)
        th = round(blick_zu((r, l), ziel) / 45) * 45 % 360
        s += f'<g transform="translate({f(x)} {f(y)})">{figur(0.72, theta=th)}</g>'
    s += text(ip(6, 0)[0] + 8, ip(6, 0)[1] + 4, "+r", 10)
    s += text(ip(0, 6)[0] - 8, ip(0, 6)[1] + 4, "+l", 10, "end")
    s += text(16, 24, "BÜHNE · PLATTE 6 × 6 · SZENENMASS 0,72", 10)
    s += text(16, 284, "Figuren ohne Grün · Kanten 3, auf Gehrung", 9, gewicht="400")
    return datei(s, 0, 0, 384, 296, "Bühne einer Szene mit zwei Hausfiguren", 0)


def alle():
    dateien = {}
    for k, n in GROESSEN:
        dateien[f"figur-stehend-{n}.svg"] = vorlage_figur(k, "stehend")
        dateien[f"figur-freude-{n}.svg"] = vorlage_figur(k, "freude")
    for m in MIMIKEN:
        dateien[f"figur-mimik-{m}.svg"] = vorlage_mimik(m)
    dateien["figur-mimik-blick.svg"] = vorlage_mimik_blick()
    for th, _ in RICHTUNGEN:
        dateien[f"figur-richtung-{th:03d}.svg"] = vorlage_figur(1.0, "stehend", theta=th)
    dateien["figur-richtungen.svg"] = vorlage_richtungen()
    dateien["figur-gruppen.svg"] = vorlage_gruppen()
    dateien["figur-konstruktion.svg"] = vorlage_konstruktion()
    dateien["figur-buehne.svg"] = vorlage_buehne()
    dateien["figur-merkmale.svg"] = vorlage_merkmale()
    for m in MERKMALE:
        dateien[f"figur-merkmal-{m}.svg"] = vorlage_merkmal(m)
    return dateien


def main():
    pruefen = "--check" in sys.argv
    dateien = alle()
    fehler = []
    if pruefen:
        # Der Unterordner aussehen/ gehört zu build-aussehen.py
        vorhanden = {n for n in os.listdir(OUT) if n != "aussehen"} if os.path.isdir(OUT) else set()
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
