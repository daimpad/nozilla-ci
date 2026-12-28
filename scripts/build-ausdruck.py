#!/usr/bin/env python3
"""Ausdruck und Gestik der Hausfigur: Baukasten und Vorlagen.

Die Figur kommt unverändert aus scripts/build-figur.py und scripts/kontur.py:
Form, Isometrie, Strich und Farben werden von dort geladen und nicht nachgebaut.
Neu sind nur Teile, die sich kombinieren lassen:

    Augen · Brauen · Mund · Blick (seitlich und senkrecht) · Kopfneigung
    Arme (Haltung je Seite) · Beine · Neigung des Körpers · Zeichen

Ein Ausdruck ist eine benannte Kombination dieser Teile (AUSDRUECKE, GESTEN).
Die sechs Mimiken und zwei Haltungen der Originalfigur stehen als ORIGINAL
darin. Regeln und Grenzen: FIGUR.md, Abschnitt „Ausdruck und Gestik“
(entschieden am 16. Dezember 2026, G-07 bis G-11 im Gesamtinventar der
Erklärvideos).

Seiten heißen wie im Bild bei Blick nach vorn: „rechts“ ist rechts im Bild.
Lagen (seitlich, vorn, z) wie in FIGUR.md: seitlich in Bildpunkten der
Vorderansicht, vorn in Bodeneinheiten, z nach oben, alles im Grundmaß 1,0.

Schreibt nach project/assets/ausdruck/:

    ausdruck-<name>.svg                30 Ausdrücke, Maß 1,0, ganze Figur
    geste-<name>.svg                   23 Gesten, Maß 1,0, ganze Figur
    ausdruck-<name>-portraet.svg       Kopf und Schultern
    ausdruck-<name>-avatar.svg         Avatar mit Rand, ab 32 px lesbar
    ausdruck-uebersicht.svg            alle Ausdrücke und Gesten mit Namen

Aufruf:

    python3 scripts/build-ausdruck.py           schreibt die Vorlagen
    python3 scripts/build-ausdruck.py --check   prüft, ob sie aktuell sind

Andere Repositorien laden diese Datei als Bibliothek (importlib) und setzen
eigene Kombinationen mit figur(**teile) zusammen.
"""
import importlib.util
import math
import os
import sys

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(CI, "project", "assets", "ausdruck")


def lade_figur(ci=CI):
    spec = importlib.util.spec_from_file_location("build_figur", os.path.join(ci, "scripts", "build-figur.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


B = lade_figur()
f, iso, glied, _bogen = B.f, B.iso, B.glied, B._bogen
INK, FL, SIG, PAPIER, UMRISS = B.INK, B.FL, B.SIG, B.PAPIER, B.UMRISS
KO = B.KO
sys.path.insert(0, os.path.join(CI, "scripts"))
import aussehen as AU  # noqa: E402
import blasen as BL  # noqa: E402
import halten as HA  # noqa: E402
RX, HB, HR, KOPF_Z, HUEFTE, BEIN_S = B.RX, B.HB, B.HR, B.KOPF_Z, B.HUEFTE, B.BEIN_S
S2 = math.sqrt(2)
SCHULTER = (15, 0.0, 57)              # Ursprung der Armpunkte in ARME


# ── Gesicht ─────────────────────────────────────────────────────────────────
# Alle Lagen relativ zum Kopfradius hr, Mitte ist die Kopfmitte, wie FIGUR.md.
AUGEN = {
    "punkt": "gefüllter Kreis 0,14 (Grundform)",
    "gross": "gefüllter Kreis 0,19",
    "klein": "gefüllter Kreis 0,09",
    "halb": "halber Kreis unter einem Lid",
    "froh": "Bogen nach oben",
    "sanft": "Bogen nach unten",
    "zu": "Strich",
    "kneifen": "Winkel zur Mitte",
}
AUGEN_R = {"punkt": 0.14, "gross": 0.19, "klein": 0.09}
BRILLE_AUGE, BRILLE_BLICK, BRILLE_BLICK_Y = 0.165, 0.12, 0.25     # große Augen und Blick hinter Gläsern
BART_BLICK_Y = 0.45     # so weit senkt sich der Blick über einem Schnauz- oder Vollbart
RAND_LICHT = 0.17                          # so weit (in hr) bleiben Augen, Brauen und Mund vom Rand des Kopfes weg
BRAUEN = {
    "keine": "ohne",
    "hoch": "Bogen, gehoben (Grundform)",
    "gerade": "Strich",
    "tief": "Strich, gesenkt",
    "sorge": "innen gehoben",
    "aerger": "innen gesenkt",
    "skeptisch": "eine gehoben, eine gesenkt",
}
MUENDER = {
    "ruhig": "flacher Bogen", "laecheln": "breiter Bogen", "klein": "kleiner Bogen",
    "froh": "weiter Bogen", "staunen": "Oval, hoch", "lachen": "offen, weit",
    "sprechen": "offen, klein", "o": "kleines o", "warnen": "Oval, breit",
    "gerade": "Strich", "schief": "schräger Strich", "schmunzeln": "Bogen, einseitig",
    "welle": "Welle", "runter": "Bogen nach unten", "gepresst": "zusammengepresst",
}


def _linie(x0, y0, x1, y1, w, kappe="round"):
    return (f'<path d="M{f(x0)},{f(y0)} L{f(x1)},{f(y1)}" stroke="{INK}" stroke-width="{f(w)}" '
            f'stroke-linecap="{kappe}" fill="none"/>')


def _zahnluecke(mx, Y, B_, hr, seite, strich):
    """Offenes Lachen mit zwei weißen Zähnen, einer Lücke dazwischen und der Zunge. Die Zähne hängen
    an der geschwungenen Oberlippe, sind oben schmaler und unten rund. Zur abgewandten Seite
    (seite, Sinus der Drehung) rückt alles zusammen wie auf einer Rundung."""
    w, y0, bogen, y1, hoch = 0.5, 0.12, 0.09, 1.24, 0.27
    X = lambda u: mx + B_(u) * (1 - 0.3 * seite * u / w)
    lippe = lambda u: Y(y0 + bogen * (1 - (u / w) ** 2))
    P = lambda *p: " ".join(f"{f(a)},{f(b)}" for a, b in p)
    auf = lambda u: lippe(u) - 0.9 * strich    # der Zahn deckt den Strich der Oberlippe, auch wenn er in der Nähe wächst
    s = (f'<path d="M{P((X(-w), Y(y0)))} Q{P((X(0), Y(y0 + 2 * bogen)), (X(w), Y(y0)))} '
         f'Q{P((X(0), Y(y1)), (X(-w), Y(y0)))} Z" fill="{INK}" stroke="{INK}" stroke-width="{f(strich)}" '
         f'stroke-linejoin="round"/>'
         f'<path d="M{P((X(-0.15), Y(0.64)))} Q{P((X(0), Y(0.52)), (X(0.15), Y(0.64)))} '
         f'Q{P((X(0), Y(0.73)), (X(-0.15), Y(0.64)))} Z" fill="{FL}"/>')
    for a, b in ((-0.27, -0.05), (0.05, 0.27)):
        m, oa, ob = (a + b) / 2, a + 0.03, b - 0.03
        u = lippe(m) + hoch * hr
        e = u - 0.13 * hr
        s += (f'<path d="M{P((X(oa), auf(oa)))} L{P((X(a), e))} Q{P((X(a), u), (X(m), u))} '
              f'Q{P((X(b), u), (X(b), e))} L{P((X(ob), auf(ob)))} '
              f'Q{P((X(m), 2 * auf(m) - (auf(oa) + auf(ob)) / 2), (X(oa), auf(oa)))} Z" fill="{FL}"/>')
    return s


def innenbreite(v):
    """Halbe Breite des Kopfes auf der Höhe v (in hr, nach unten), abzüglich Umriss und Licht."""
    return math.sqrt(max(0.0, 1 - v * v)) - RAND_LICHT


def gesicht(cx, cy, hr, augen="punkt", brauen="keine", mund="laecheln", blick=0.0, blick_y=0.0,
            theta=0, gross=True, augen_r=None, glas=None):
    """Wie gesicht() in build-figur.py, aber aus Teilen. blick_y: −1 oben bis
    1 unten, verschiebt das ganze Gesicht senkrecht um 0,22 · hr. glas: Gestell der Brille;
    dann sitzen die Augen hinter seinen Gläsern und der Blick rückt sie darin nur wenig."""
    w_mund = 1.8 if gross else 1.6
    w_froh = 2.0 if gross else 1.6
    dx, dy = blick * 0.32 * hr, blick_y * 0.22 * hr
    t = math.radians(round(theta / 45) * 45)
    al = math.asin(0.36)
    zug = 1 - 0.25 * abs(math.sin(t))
    cm = math.cos(t)
    mx = cx + dx + 0.66 * hr * math.sin(t)
    Y = lambda v: cy + dy + v * hr
    pos = []
    for e in (-al, al):
        c = math.cos(t + e) / math.cos(al)
        if c > 0.13:
            pos.append((cx + dx + hr * math.sin(t + e) * zug, min(c, 1.0)))
    # Der Blick schiebt das Gesicht nie über den Rand des Kopfes: Rückt ein Auge zu nah, rückt das ganze Gesicht zurück
    zurueck = 0.0
    for ex, c in pos:
        platz = innenbreite(-0.12 + blick_y * 0.22) * hr - (AUGEN_R["gross"] if augen == "gross" else 0.15) * hr * max(c, 0.7)
        zurueck = max(zurueck, abs(ex - cx) - platz)
    if zurueck > 0:
        zurueck = math.copysign(zurueck, pos[0][0] + pos[-1][0] - 2 * cx)
        pos, mx = [(ex - zurueck, c) for ex, c in pos], mx - zurueck
    platz = [(ex, c, Y(-0.12), None) for ex, c in pos]
    if glas:
        e = hr / 15.5
        platz = [(cx + (x + 0.6 * blick) * e, min(1.0, 3 * r / 7), cy + (y + 0.7 * blick_y) * e, r * e)
                 for x, y, r in ([] if glas.dunkel else glas.augen(math.degrees(t)))]
        pos = [(x, c) for x, c, _, _ in platz]
    # Brauen sitzen höher, dort ist der Kopf schmaler: Sie rücken gemeinsam zurück und behalten ihren Abstand
    brauen_zurueck = max([abs(ex - cx) + 0.16 * hr * max(c, 0.35) - innenbreite(-0.55 + blick_y * 0.22) * hr for ex, c in pos] + [0.0])
    brauen_zurueck = math.copysign(brauen_zurueck, mx - cx)
    s = ""
    for i, (ex, c, mitte, breit) in enumerate(platz):
        Y = lambda v, m=mitte: m + (v + 0.12) * hr  # noqa: E731
        innen = 1 if mx > ex + 0.01 else -1        # Richtung zur Gesichtsmitte
        if len(pos) == 1:
            innen = 1 if math.sin(t) < 0 else -1
        b = 0.17 * hr * max(c, 0.35)
        if augen in AUGEN_R:
            a = max((augen_r or AUGEN_R[augen]) * hr, 1.3)
            if breit:
                s += f'<ellipse cx="{f(ex)}" cy="{f(mitte)}" rx="{f(min(a, breit))}" ry="{f(a)}" fill="{INK}"/>'
            elif c >= 0.999:
                s += f'<circle cx="{f(ex)}" cy="{f(Y(-0.12))}" r="{f(a)}" fill="{INK}"/>'
            else:
                s += (f'<ellipse cx="{f(ex)}" cy="{f(Y(-0.12))}" rx="{f(a * max(c, 0.7))}" '
                      f'ry="{f(a)}" fill="{INK}"/>')
        elif augen == "froh":
            s += _bogen(ex - b, Y(-0.06), ex, Y(-0.3), ex + b, Y(-0.06), w_froh)
        elif augen == "sanft":
            s += _bogen(ex - b, Y(-0.18), ex, Y(0.04), ex + b, Y(-0.18), w_froh)
        elif augen == "zu":
            s += _linie(ex - b, Y(-0.12), ex + b, Y(-0.12), w_froh)
        elif augen == "halb":
            a = 0.17 * hr
            rx = a * max(c, 0.7)
            s += (f'<path d="M{f(ex - rx)},{f(Y(-0.14))} A{f(rx)} {f(a)} 0 0 0 {f(ex + rx)},{f(Y(-0.14))} Z" '
                  f'fill="{INK}"/>')
            s += _linie(ex - rx * 1.3, Y(-0.14), ex + rx * 1.3, Y(-0.14), w_mund)
        elif augen == "kneifen":
            sp = ex + innen * b * 0.7
            hi = ex - innen * b
            s += (f'<path d="M{f(hi)},{f(Y(-0.25))} L{f(sp)},{f(Y(-0.12))} L{f(hi)},{f(Y(0.01))}" '
                  f'fill="none" stroke="{INK}" stroke-width="{f(w_froh)}" stroke-linecap="round" '
                  f'stroke-linejoin="round"/>')
        # Brauen: Breite ± 0,16 · hr wie im Original, schräg höchstens bis kurz vor den Rand des Kopfes
        bb = 0.16 * hr * max(c, 0.35)
        ex -= brauen_zurueck
        aussen, inn = ex - innen * bb, ex + innen * bb
        art = brauen
        if brauen == "skeptisch":
            art = "hoch_weit" if (i == 0 or len(pos) == 1) else "tief"
        if art == "hoch":
            s += _bogen(ex - bb, Y(-0.48), ex, Y(-0.6), ex + bb, Y(-0.48), w_mund)
        elif art == "hoch_weit":
            s += _bogen(ex - bb, Y(-0.52), ex, Y(-0.7), ex + bb, Y(-0.52), w_mund)
        elif art == "gerade":
            s += _linie(ex - bb, Y(-0.5), ex + bb, Y(-0.5), w_mund)
        elif art == "tief":
            s += _linie(ex - bb, Y(-0.4), ex + bb, Y(-0.4), w_mund)
        elif art == "sorge":
            s += _linie(aussen, Y(-0.42), inn, Y(-0.6), w_mund)
        elif art == "aerger":
            s += _linie(aussen, Y(-0.6), inn, Y(-0.38), w_mund)
    Y = lambda v: cy + dy + v * hr  # noqa: E731
    if cm <= -0.05:
        return s
    q = 1.0 if cm >= 0.999 else max(cm, 0.45)
    # Im Profil und schräg endet auch der Mund vor dem Rand
    platz = max(0.0, innenbreite(0.45 + blick_y * 0.22) - {"laecheln": 0.42, "froh": 0.44, "lachen": 0.4, "ruhig": 0.38}.get(mund, 0.3) * q) * hr
    mx = cx + max(-platz, min(platz, mx - cx))
    B_ = lambda w: w * hr * q
    if mund in ("ruhig", "laecheln", "klein", "froh"):
        w, y0, y1 = {"ruhig": (0.38, 0.28, 0.58), "laecheln": (0.42, 0.24, 0.66),
                     "klein": (0.2, 0.36, 0.44), "froh": (0.44, 0.22, 0.72)}[mund]
        s += _bogen(mx - B_(w), Y(y0), mx, Y(y1), mx + B_(w), Y(y0), w_froh if mund == "froh" else w_mund)
    elif mund == "runter":
        s += _bogen(mx - B_(0.3), Y(0.58), mx, Y(0.28), mx + B_(0.3), Y(0.58), w_mund)
    elif mund in ("staunen", "o", "warnen"):
        rx, ry, y = {"staunen": (0.13, 0.17, 0.42), "o": (0.08, 0.1, 0.44), "warnen": (0.18, 0.13, 0.44)}[mund]
        rx = rx * hr * (1 if cm >= 0.999 else max(cm, 0.7))
        s += (f'<ellipse cx="{f(mx)}" cy="{f(Y(y))}" rx="{f(rx)}" ry="{f(ry * hr)}" fill="none" '
              f'stroke="{INK}" stroke-width="{f(w_mund)}"/>')
    elif mund in ("lachen", "sprechen"):
        w, y0, y1 = {"lachen": (0.4, 0.24, 0.86), "sprechen": (0.26, 0.32, 0.7)}[mund]
        s += (f'<path d="M{f(mx - B_(w))},{f(Y(y0))} L{f(mx + B_(w))},{f(Y(y0))} Q{f(mx)},{f(Y(y1))} '
              f'{f(mx - B_(w))},{f(Y(y0))} Z" fill="{FL}" stroke="{INK}" stroke-width="{f(w_froh)}" '
              f'stroke-linejoin="round"/>')
    elif mund == "keiner":                     # ein Bart verdeckt ihn
        pass
    elif mund == "zahnluecke":                 # nur über aussehen: offener Mund, zwei weiße Zähne
        s += _zahnluecke(mx, Y, B_, hr, math.sin(t), w_froh)
    elif mund == "gerade":
        s += _linie(mx - B_(0.24), Y(0.44), mx + B_(0.24), Y(0.44), w_mund)
    elif mund == "schief":
        s += _linie(mx - B_(0.24), Y(0.5), mx + B_(0.24), Y(0.36), w_mund)
    elif mund == "schmunzeln":
        s += _bogen(mx - B_(0.3), Y(0.4), mx - B_(0.02), Y(0.58), mx + B_(0.3), Y(0.3), w_mund)
    elif mund == "welle":
        x0, w = mx - B_(0.3), B_(0.15)
        s += (f'<path d="M{f(x0)},{f(Y(0.44))} Q{f(x0 + w / 2)},{f(Y(0.36))} {f(x0 + w)},{f(Y(0.44))} '
              f'T{f(x0 + 2 * w)},{f(Y(0.44))} T{f(x0 + 3 * w)},{f(Y(0.44))} T{f(x0 + 4 * w)},{f(Y(0.44))}" '
              f'fill="none" stroke="{INK}" stroke-width="{f(w_mund)}" stroke-linecap="round"/>')
    elif mund == "gepresst":
        w = B_(0.28)
        s += (f'<rect x="{f(mx - w)}" y="{f(Y(0.34))}" width="{f(2 * w)}" height="{f(0.2 * hr)}" '
              f'rx="{f(0.06 * hr)}" fill="{FL}" stroke="{INK}" stroke-width="{f(w_mund)}"/>')
        s += _linie(mx - w, Y(0.44), mx + w, Y(0.44), w_mund, "butt")
    return s


# ── Arme und Beine ──────────────────────────────────────────────────────────
# Je Haltung die Punkte nach der Schulter (seitlich, vorn, z) für den Arm
# rechts im Bild; links wird gespiegelt. Der letzte Punkt ist das Ziel des
# Handgelenks, ein Punkt davor zeigt, wohin der Ellbogen ausweicht. Ober- und
# Unterarm behalten in jeder Haltung ihre Länge (kontur.py, KNOCHEN); liegt das
# Ziel weiter weg, streckt sich der Arm in seine Richtung.
ARME = {
    "haengend":      ("hängend (Original)",          [(24, -0.05, 45), (26.6, 0.09, 31.5)]),
    "hoch":          ("hoch, Freude (Original)",     [(33, 0.1, 84)]),
    "locker":        ("hängend, etwas abgespreizt",  [(28, 0.05, 31)]),
    "zeigen_seite":  ("gestreckt zur Seite",         [(44, 0.05, 63)]),
    "zeigen_oben":   ("gestreckt schräg nach oben",  [(36, 0.05, 78)]),
    "zeigen_unten":  ("gestreckt schräg nach unten", [(37, 0.15, 37)]),
    "zeigen_vorn":   ("gestreckt nach vorn",         [(20, 0.85, 56)]),
    "melden":        ("Unterarm senkrecht hoch",     [(28, 0, 44), (32, 0.05, 71)]),
    "gruessen":      ("schräg hoch, weit",           [(31, 0.1, 82)]),
    "winken":        ("Unterarm hoch",               [(28, 0, 44), (35, 0.05, 68)]),
    "erklaeren":     ("Unterarm vor, Hand offen",    [(22, 0.05, 42), (31, 0.3, 56)]),
    "erklaeren_tief": ("Unterarm vor, tiefer",       [(22, 0.05, 42), (30, 0.3, 50)]),
    "praesentieren": ("Hand offen zur Seite",        [(24, 0.05, 44), (40, 0.1, 47)]),
    "offen":         ("gestreckt, nach außen unten", [(36, 0.22, 39)]),
    "faust":         ("Unterarm senkrecht vor der Brust", [(28, 0, 43), (27.5, 0.2, 60)]),
    "daumen":        ("Unterarm vor dem Körper, Daumen hoch", [(27, 0, 42), (11, 0.35, 50)]),
    "zucken":        ("Unterarme nach außen oben",   [(22, 0, 43), (39, 0.1, 57)]),
    "kinn":          ("Hand am Kinn",                [(20, 0, 42), (9, 0.1, 63)]),
    "verschraenkt":  ("vor der Brust verschränkt",   [(16, 0.2, 44), (-5, 0.36, 47)]),
    "verschraenkt_u": ("verschränkt, unten",         [(16, 0.2, 43), (-5, 0.34, 44)]),
    "hueften":       ("Hand an der Hüfte",           [(44, -0.1, 46), (23, 0.14, 36)]),
    "kopf":          ("Hand am Kopf",                [(31, 0, 68), (20, 0.05, 76)]),
    "hinterkopf":    ("Hand am Hinterkopf",          [(31, 0, 68), (20, -0.05, 76)]),
    "haende_brust":  ("Hände vor dem Mund",          [(19, 0.32, 50), (5, 0.5, 64)]),
    "haende_bauch":  ("Hände vor dem Bauch",         [(22, 0, 42), (13, 0.1, 39)]),
    "ruecken":       ("Hände hinter dem Rücken",     [(13, -0.36, 33)]),
    "willkommen":    ("weit offen, Schulterhöhe",    [(43, 0.15, 64)]),
    "gestik":        ("Hand vor dem Körper, offen",  [(23, 0.05, 43), (29, 0.42, 57)]),
    "gestik_tief":   ("Hand vor dem Körper, tiefer", [(23, 0.1, 42), (19, 0.5, 46)]),
    "ohr":           ("Hand hinter dem Ohr",         [(33, 0.1, 48), (24, 0.0, 72)]),
    "uhr":           ("Unterarm quer, Blick darauf", [(22, 0.15, 44), (8, 0.42, 50)]),
    "steif":         ("gestreckt, steif nach unten", [(31, 0.03, 31)]),
    "abwehr":        ("Unterarme vor, Hände hoch",   [(28, 0.1, 44), (29, 0.3, 63)]),
    "stopp":         ("Unterarm hoch, nach vorn",    [(27, 0.3, 50), (29, 0.6, 66)]),
    "unterarme_vor": ("Unterarm vor, waagerecht",    [(22, 0.15, 44), (17, 0.5, 46)]),
    "knie":          ("Hand auf dem Knie",           [(17, 0.38, 27)]),
    "schwingen_vor": ("beim Gehen vorn",             [(20, 0.29, 32)]),
    "schwingen_zurueck": ("beim Gehen hinten",       [(20, -0.27, 32)]),
}
# Haltungen, die in einer Richtung eigene Punkte brauchen. Ober- und Unterarm sind im Bild immer gleich
# lang (kontur.py, _loese), deshalb zählt hier, wohin die Hand im Bild zeigt.
# Schräg der abgewandte Arm: Hängend liegt er hinter dem Körper, die Hand zeigt den Daumen nicht.
ARME_FERN = {
    "zeigen_vorn": [(32, 0.62, 51)],
    "zeigen_seite": [(40, 0.45, 60)],
    "willkommen": [(40, 0.45, 64)],
    "zeigen_oben": [(40, 0.4, 82)],
    # Der Oberarm geht erst zur Seite, dann der Unterarm hoch: Hals und Schulter bleiben frei, sonst wüchse
    # der Arm aus dem Hals (Auftraggeber, 24. 12. 2026)
    "melden": [(28, 0.1, 40), (35, 0.3, 67)],
    "winken": [(28, 0.1, 40), (38, 0.36, 65)],
    "gruessen": [(28, 0.1, 40), (38, 0.36, 65)],
    "daumen": [(20, 0, 40), (27, 0.6, 46)],
    "hoch": [(38, 0.3, 84)],
    **{n: [(36, 0.1, 66), (23, 0, 70)] for n in ("kopf", "hinterkopf")},
    "abwehr": [(27.2, 0.27, 40), (31.4, 0.4, 52)],
    "hueften": [(29.3, 0.33, 38), (21.9, 0.11, 27)],
    "uhr": [(20, 0, 41), (24, 0.6, 50)],
    "zucken": [(27.9, 0.29, 38.0), (36.4, 0.54, 44.5)],
    "praesentieren": [(24, 0.1, 42), (40, 0.6, 50)],
    "haende_bauch": [(23.8, 0.27, 38.7), (7.5, 0.21, 40.0)],
    **{n: [(23.3, 0.26, 38.1), (6, 0.17, 43)] for n in ("verschraenkt", "verschraenkt_u")},
    "haende_brust": [(28.6, 0.31, 39), (22.2, 0.12, 52)],
    "schwingen_vor": [(20.5, 0.1, 36), (20.5, 0.36, 22)],
    "schwingen_zurueck": [(20.5, -0.05, 36), (20.5, -0.12, 20)],
}
ARME_NAH = {"schwingen_vor": [(24, 0.1, 44), (23, 0.22, 31)],
            # Hand am Kinn: Der Ellbogen hängt vor dem Bauch, die Hand steht unter dem Kinn und lässt das Gesicht frei
            # (Auftraggeber, 25. 12. 2026)
            "kinn": [(11.2, 0.39, 51.6), (7.4, 0.5, 64.4)], "haende_brust": [(15, 0.29, 46.4), (11.5, 0.38, 62.9)],
            **{n: [(25.7, -0.16, 69), (21.1, -0.02, 83.2)] for n in ("kopf", "hinterkopf")}, "haende_bauch": [(22, 0, 43), (6, 0.42, 47)],
            # der nahe Ellbogen steht neben dem Körper: davor sähe der Unterarm verdreht aus (Auftraggeber, 24. 12. 2026)
            "zucken": [(27, -0.25, 44), (38, -0.25, 57)], "abwehr": [(27.7, -0.09, 47.4), (30.6, -0.17, 60.9)],
            "hoch": [(42, 0, 80)], "ohr": [(36, -0.1, 52), (21, -0.1, 81)]}
# Im Profil gehen Gesten nach vorn: Zur Seite zeigten sie auf den Betrachter oder von ihm weg
ARME_PROFIL = {"gestik": [(18, 0.2, 43), (16, 0.75, 55)], "kinn": [(18, 0, 42), (14, 0.5, 64)], "hoch": [(18, 0.3, 48), (14, 0.7, 74)],
               **{n: [(16, -0.6, 62), (12, -0.22, 82)] for n in ("ohr", "kopf", "hinterkopf")}, "daumen": [(20, -0.1, 41), (18, 0.75, 43)],
               "zucken": [(18, 0, 43), (18, 0.75, 52)], "praesentieren": [(18, 0, 43), (18, 0.8, 47)],
               "abwehr": [(18, 0.2, 42), (16, 0.72, 58)], "haende_brust": [(18, 0.2, 42), (12, 0.6, 62)],
               "faust": [(18, 0.05, 42), (16, 0.6, 56)], "stopp": [(18, 0.2, 43), (16, 0.75, 60)],
               "verschraenkt": [(18, 0, 43), (12, 0.45, 47)], "verschraenkt_u": [(18, 0, 43), (12, 0.45, 47)],
               # ein erhobener Arm stünde im Profil wie ein Kamm auf dem Kopf: er geht schräg nach vorn oben
               **{n: [(18, 0.35, 44), (14, 0.78, 68)] for n in ("melden", "zeigen_oben", "winken", "gruessen")}}
ARME_PROFIL_FERN = {"zeigen_seite": [(14, 0.85, 57)], "willkommen": [(14, 0.8, 66)]}
# Von hinten läge ein Arm, der nach vorn geht, hinter dem Kopf und sähe wie eine Ausbuchtung des Kopfes aus: Er geht zur Seite
ARME_RUECK = {"ohr": [(36, 0, 52), (23, 0, 81)], "melden": [(28, 0, 44), (37, -0.28, 67)],
              "winken": [(28, 0, 44), (39, -0.3, 65)], "gruessen": [(28, 0, 44), (39, -0.3, 65)], "stopp": [(30, 0, 46), (40, -0.1, 64)],
              "abwehr": [(30, 0, 46), (40, -0.1, 62)], "hoch": [(42, -0.1, 80)], "gestik": [(26, 0, 44), (38, -0.1, 52)],
              "zucken": [(26, 0, 43), (40, -0.1, 56)], "praesentieren": [(26, 0, 43), (40, -0.1, 47)],
              "zeigen_oben": [(40, -0.1, 78)], **{n: [(22, 0, 42), (12, 0.2, 40)] for n in ("haende_brust", "verschraenkt", "verschraenkt_u")},
              **{n: [(25.7, 0.16, 69), (21.1, 0.02, 83.2)] for n in ("kopf", "hinterkopf")}}
# Schräg von hinten hebt sich der abgewandte Arm neben dem Körper, nicht hinter dem Kopf
ARME_RUECK_FERN = {"hueften": [(31, -0.28, 36.8), (23.6, -0.06, 25.8)], "faust": [(29.9, -0.25, 38.8), (31.7, -0.3, 51.8)],
                   "abwehr": [(28.9, -0.22, 38.8), (33.1, -0.35, 50.8)], "zucken": [(29.6, -0.24, 38.8), (38.1, -0.49, 44.8)],
                   **{n: [(26.2, -0.17, 58.7), (21.7, -0.04, 70.9)] for n in ("kopf", "hinterkopf")},
                   **{n: [(22, 0, 42), (12, 0.2, 40)] for n in ("kinn", "uhr")}}
# Schräg von hinten liegt der nahe Arm sichtbar neben dem Körper, auch wenn die Hand vor Bauch, Brust oder Kinn
# steht; dahinter sähe die Figur aus, als fehlte ihr ein Arm (Auftraggeber, 26. 12. 2026)
ARME_RUECK_NAH = {"haende_bauch": [(21, 0, 42), (17, 0.5, 37)], "verschraenkt": [(22, 0, 43), (15, 0.5, 46)],
                  "verschraenkt_u": [(22, 0, 42), (15, 0.5, 43)], "haende_brust": [(21, 0.05, 44), (14, 0.5, 58)],
                  "kinn": [(21, 0.05, 44), (12, 0.45, 62)], "uhr": [(21, 0, 43), (14, 0.5, 50)]}
# Von vorn zeigte der Unterarm auf den Betrachter: Die Hand geht zur Seite, sonst steht der Ellbogen ab
ARME_VORN = {"unterarme_vor": [(22, 0, 42), (14, 0.3, 42)], "kinn": [(10, 0.3, 42), (4, 0.3, 60)], "gestik_tief": [(22, 0, 42), (33, 0, 42)]}
# Lage einer Haltung, wo die Regel aus FIGUR.md nicht reicht: zwischen
# (nach dem Körper, vor dem Kopf) und vorn (nach dem Gesicht).
ARM_LAGE = {"kopf": "zwischen", "hinterkopf": "zwischen", "ohr": "zwischen", "gestik": "vorn",
            "gestik_tief": "vorn", "hoch": "hinten", "melden": "hinten",
            "gruessen": "hinten", "kinn": "vorn", "verschraenkt": "vorn", "verschraenkt_u": "vorn",
            "haende_brust": "vorn", "haende_bauch": "vorn", "uhr": "vorn", "unterarme_vor": "vorn",
            "faust": "vorn", "daumen": "vorn", "abwehr": "vorn", "erklaeren": "auto"}
# Welche Hand eine Haltung hat (kontur.HAND); ohne Eintrag „locker“.
ARM_HAND = {"faust": "faust", "daumen": "daumen", "verschraenkt": "faust", "verschraenkt_u": "faust",
            "hueften": "huefte", "kinn": "kinn", "melden": "zeigen", "zeigen_seite": "zeigen",
            "zeigen_oben": "zeigen", "zeigen_unten": "zeigen", "zeigen_vorn": "zeigen",
            **{n: "offen" for n in ("hoch", "willkommen", "offen", "praesentieren", "winken", "gruessen",
                                    "erklaeren", "erklaeren_tief", "gestik", "stopp", "abwehr", "zucken")}}
# Haltungen eines Arms, die für den Blick nach rechts gezeichnet sind (der Arm rechts im Bild):
# Blickt die Figur nach links, trägt sie der andere Arm, sonst läge die Hand als Fleck vor dem
# Körper oder der Arm hinter dem Kopf. Zeigen zur Seite, nach vorn und nach unten meinen eine
# Richtung im Bild und bleiben, wo sie sind.
EINARMIG = {"melden", "zeigen_oben", "winken", "gruessen", "faust", "stopp", "daumen", "praesentieren", "uhr",
            "hinterkopf", "kinn"}
# Der andere Arm ruht dabei: Er hängt oder liegt im Sitzen auf dem Schenkel oder im Schoß (build-kamera.py)
RUHEND = {"haengend", "knie", "haende_bauch"}
AM_KOPF = {"kopf", "hinterkopf", "ohr", "haende_brust"}     # das Ziel liegt am Kopf, nicht am Körper

BEINE = {
    # Punkte ab der Hüfte (seitlich, vorn, z) für das Bein rechts im Bild
    "stehen": ("stehend (Original)", None, 0),
    "breit": ("fester Stand", [(8.5, 0, 26), (14, 0, 2)], 0),
    "gehen": ("Schritt", [(8.5, 0, 26), (8.5, -0.2, 2)], 0),
    "tippen": ("Fuß tippt", [(8.5, 0, 26), (9, 0.16, 8)], 0),
    "sitzen": ("sitzend", [(8.2, 0.08, 21), (8.2, 0.62, 21.5), (8.2, 0.66, 2)], KO.SITZ_HEBUNG),
    "huepfen": ("Sprung", [(8.5, 0, 38), (9.5, 0.08, 25), (9, -0.02, 15)], 12),
}
BEIN_HINTEN = {"gehen": [(-8.5, 0, 26), (-8.5, 0.22, 2)]}


def arm_lage(h, tf):
    """hinten, zwischen (vor dem Körper, hinter dem Kopf) oder vorn. Ohne
    Eintrag in ARM_LAGE gilt die Regel aus FIGUR.md: vorn, wenn die Schulter
    zum Betrachter gedreht ist; dazu vorn, wenn Ellbogen oder Hand deutlich vor
    dem Körper liegen. Von hinten liegt alles hinter dem Körper. tf sind die
    Tiefen von Schulter, Ellbogen und Handgelenk."""
    name = h if isinstance(h, str) else None
    lage = ARM_LAGE.get(name, "auto")
    if lage == "auto":
        if tf[0] > 0.02 or (max(tf[1:]) > 0.12 and name not in ("haengend", "locker", "steif", "hoch")):
            lage = "vorn"
        else:
            lage = "hinten"
    if lage == "vorn" and (tf[0] < -0.3 or max(tf[1:]) < -0.05):
        lage = "hinten"               # die Hand liegt hinter dem Körper
    return lage


def _abstand_strecke(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    L2 = dx * dx + dy * dy or 1
    u = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2))
    return math.hypot(a[0] + u * dx - p[0], a[1] + u * dy - p[1])


def deckt_gesicht(pts, k, theta, hx, hy):
    """Liegt ein Arm über einem Auge oder dem Mund? (Bildpunkte)"""
    t = math.radians(round(theta / 45) * 45)
    if math.cos(t) <= -0.05:
        return False
    hr = HR * k
    rad = KO.ARM_R[2] * k + UMRISS
    al = math.asin(0.36)
    zug = 1 - 0.25 * abs(math.sin(t))
    punkte = [(hx + hr * math.sin(t + e) * zug, hy - 0.12 * hr) for e in (-al, al)
              if math.cos(t + e) / math.cos(al) > 0.13]
    punkte.append((hx + 0.66 * hr * math.sin(t), hy + 0.44 * hr))
    return any(_abstand_strecke(p, a, b) < rad + 0.1 * hr for p in punkte for a, b in zip(pts, pts[1:]))


def _armform(h, theta, seite):
    """Eine Haltung als Angabe für kontur.form(): Name aus ARME, eine Liste von
    Punkten oder ein Übergang ("zwischen", a, b, e)."""
    if isinstance(h, tuple) and h and h[0] == "zwischen":
        return KO.uebergang(_armform(h[1], theta, seite), _armform(h[2], theta, seite), h[3])
    if h == "haengend" or isinstance(h, tuple) and h and h[0] == "halten" and h[1] == "tief":
        return B.haengend(theta, seite)
    if isinstance(h, tuple) and h and h[0] == "halten":
        return KO.arm([(x - 1 if x > SCHULTER[0] else x * KO.SCHULTER[0] / SCHULTER[0], v, z)
                       for x, v, z in halte_punkte(*h[1:], theta, seite)], "locker", "halten")
    name = h if isinstance(h, str) else None
    pts, hand = [], ARM_HAND.get(name, "locker")
    t = math.radians(round(theta / 45) * 45)
    fern = seite * math.sin(t) > 0.1
    if abs(math.cos(t)) < 0.1:
        eigen = (ARME_PROFIL_FERN if fern and name in ARME_PROFIL_FERN else ARME_PROFIL).get(name)
    elif math.cos(t) > 0.9:
        eigen = ARME_VORN.get(name)
    elif math.cos(t) > 0.1:
        eigen = (ARME_FERN if fern else ARME_NAH).get(name)
    else:
        nah = abs(math.sin(t)) > 0.1 and not fern
        eigen = (ARME_RUECK_FERN if fern else ARME_RUECK_NAH if nah else {}).get(name) or ARME_RUECK.get(name)
    if eigen:
        h = eigen
        if fern and (name.startswith("schwingen") or name == "haende_bauch"):
            hand = "abgewandt"
        elif name == "daumen":
            hand = "daumen-fern"
    for x, v, z in (ARME[h][1] if isinstance(h, str) else h):
        if name in AM_KOPF:
            pts.append((x, v, z + 1 + KO.KOPF_Z - KOPF_Z))
        else:
            sx, sz = KO.SCHULTER
            pts.append((sx + x - SCHULTER[0] if x > SCHULTER[0] else x - (SCHULTER[0] - sx) * max(x, 0) / SCHULTER[0],
                        v, z - SCHULTER[2] + sz))
    return KO.arm(pts, hand, name or "frei",
                  KO.KNOCHEN_HUEFTE if name == "hueften" else KO.KNOCHEN)


def _lage(name, xy, tf, kopf, theta):
    """Die Lage eines Arms für kontur.form()."""
    if tf[0] < -0.02 and abs(math.sin(math.radians(round(theta / 45) * 45))) > 0.1:
        # Der abgewandte Arm liegt hinter dem Körper, sonst säße seine Schulter auf der Brust. Hält er die Hand
        # vor Bauch oder Brust, geht nur der Unterarm nach vorn: Dahinter sähe er abgeschnitten aus
        # (Auftraggeber, 25. 12. 2026).
        return "kreuzt" if name in ("haende_bauch", "verschraenkt", "verschraenkt_u") and math.cos(math.radians(theta)) > 0.1 else "hinten"
    if name in ("haende_bauch", "unterarme_vor", "daumen", "uhr", "halten") and math.cos(math.radians(round(theta / 45) * 45)) > 0.9:
        return "kreuzt"               # von vorn hängt der Ellbogen neben dem Körper, nur der Unterarm liegt davor
    if math.cos(math.radians(theta)) < -0.3 and name in ("verschraenkt", "verschraenkt_u", "haende_bauch", "haende_brust", "kinn", "uhr", "halten"):
        # von hinten verdeckt der Körper die Hände vor Bauch, Brust und Kinn; schräg liegt der nahe Arm davor
        return "vorn" if tf[0] > 0.02 else "hinten"
    if name in ("kinn", "haengend", "locker", "ohr", "hueften", "schwingen_vor", "schwingen_zurueck") and math.cos(math.radians(round(theta / 45) * 45)) > 0.5:
        return "vorn"
    lage = "vorn" if name in ("ohr", "kopf", "hinterkopf") and tf[0] > 0.02 and (name == "ohr" or abs(math.sin(math.radians(theta))) > 0.9) else arm_lage(name, tf)
    if lage == "vorn" and deckt_gesicht(xy, 1, theta, *kopf):
        return "zwischen"         # ein Arm verdeckt nie Augen oder Mund
    return lage


def _namen(h):
    return {h} if isinstance(h, str) else _namen(h[1]) | _namen(h[2]) if h and h[0] == "zwischen" else {None}


def _arme(arme, theta):
    """Die Hand am Ohr gehört auf die sichtbare Seite: Schräg und im Profil
    tauschen die Arme, wenn der andere hängt. In einem Übergang gilt das für Anfang und Ende je
    für sich: Die Geste hebt sich auf der Seite, auf der sie am Ende steht, und springt nicht."""
    e = {h[3] for h in arme if isinstance(h, tuple) and h and h[0] == "zwischen"}
    if len(e) == 1:
        zw = [h if isinstance(h, tuple) and h and h[0] == "zwischen" else (None, h, h) for h in arme]
        von, nach = _arme(tuple(h[1] for h in zw), theta), _arme(tuple(h[2] for h in zw), theta)
        return tuple(a if a == b else ("zwischen", a, b, *e) for a, b in zip(von, nach))
    s = math.sin(math.radians(round(theta / 45) * 45))
    if abs(s) > 0.1 and "ohr" in _namen(arme[0]) | _namen(arme[1]):
        nah = 0 if s > 0 else 1
        if _namen(arme[nah]) <= RUHEND:
            return arme[1], arme[0]
    an_kopf = {"kinn"} if abs(s) < 0.9 else {"kinn", "hinterkopf"}
    if abs(s) > 0.1 and math.cos(math.radians(theta)) > -0.3 and an_kopf & (_namen(arme[0]) | _namen(arme[1])):      # nur der nahe Arm hebt sich vor dem Körper ab
        nah = 0 if s > 0 else 1
        if _namen(arme[nah]) <= RUHEND:
            return arme[1], arme[0]
        return tuple(arme)
    # Nach links ist das Spiegelbild von nach rechts: Die Geste trägt der Arm auf der Seite, zu
    # der die Figur blickt.
    if abs(s) > 0.1 and _namen(arme[1 if s < 0 else 0]) <= EINARMIG and _namen(arme[0 if s < 0 else 1]) <= RUHEND:
        return arme[1], arme[0]
    if s < -0.1 and _namen(arme[0]) | _namen(arme[1]) == {"gestik", "gestik_tief"}:
        return arme[1], arme[0]
    return tuple(arme)


def arm_punkte(k, theta, haltung, seite, hebung=0.0):
    """Schulter, Ellbogen und Handgelenk im Bild und ihre Tiefe. haltung: Name
    aus ARME, Liste von Punkten oder Übergang."""
    pts, tf = KO.arm_im_bild(_armform(haltung, theta, seite), seite, theta, hebung)
    return [(x * k, y * k) for x, y in pts], tf


def bein_lage(theta, haltung, seite):
    """Die Punkte eines Beins (seitlich, vorn, z). haltung: Name aus BEINE oder
    ein Dict mit Punkten je Seite (für Bewegungen, scripts/build-bewegung.py):
    {"links": [...], "rechts": [...], "hebung": z, "hocker": bool, "vorn": bool}.
    Punkte wie in BEINE in Bodenlage, links mit negativem seitlichem Wert;
    "vorn": ein Bein, das deutlich vor dem Körper liegt, wird davor gezeichnet
    (wie beim Sitzen)."""
    profil = abs(math.cos(math.radians(round(theta / 45) * 45))) < 0.1
    if isinstance(haltung, dict):
        pts = haltung["rechts"] if seite > 0 else haltung["links"]
    elif haltung == "stehen" or haltung == "breit" and profil:      # im Profil deckt ein Bein das andere
        return B.beine_stehend(theta)[0 if seite < 0 else 1]
    elif seite > 0:
        pts = BEINE[haltung][1]
    elif haltung in BEIN_HINTEN:
        pts = BEIN_HINTEN[haltung]
    elif haltung == "tippen":
        pts = [(-8.5, 0, 26), (-8.5, 0, 2)]
    else:
        pts = [(-x, v, z) for x, v, z in BEINE[haltung][1]]
    return tuple(tuple(p) for p in pts)


def bein_punkte(k, theta, haltung, seite):
    """Die Punkte eines Beins im Bild und ihre Tiefe."""
    pp = [KO.punkt(theta, *p) for p in bein_lage(theta, haltung, seite)]
    return [(x * k, y * k) for (x, y), _ in pp], [t for _, t in pp]


# ── Zeichen ─────────────────────────────────────────────────────────────────
# Eckig wie die Dinge, Strich 2,5 wie der Umriss der Figur, Tinte. Nur das
# Häkchen darf die grüne Stelle eines Bildes sein. Was die Figur sagt oder denkt,
# steht in einer Blase (blasen.py, entschieden am 24. 12. 2026): „spricht-frage“,
# „denkt-punkte“ …; frei bleiben die Zeichen am Körper und das Häkchen am Daumen.
ZEICHEN = {
    "frage": "Fragezeichen", "ausruf": "Ausrufezeichen", "punkte": "drei Punkte (denken, warten)",
    "haken": "Häkchen (grün möglich)", "kreuz": "Kreuz", "zickzack": "Zickzack (Spannung)",
    "stress": "Striche um den Kopf", "puste": "Ausatmen", "sprechen": "Sprechstriche",
    "bewegung": "Bewegungsbögen an der Hand", "achtung": "zwei Striche über dem Kopf",
    "tippen": "Striche am Fuß", "sprung": "Striche unter den Füßen",
}
BLASEN = {f"{a}-{i}": f"{BL.ARTEN[a]}, {BL.INHALTE[i]}" for a, i in (
    ("spricht", "frage"), ("spricht", "ausruf"), ("spricht", "haken"), ("spricht", "kreuz"), ("spricht", "zeilen"),
    ("denkt", "frage"), ("denkt", "punkte"))}


def _poly(pts, w=UMRISS, farbe=INK, join="miter", cap="butt"):
    d = "M" + " L".join(f"{f(x)},{f(y)}" for x, y in pts)
    return (f'<path d="{d}" fill="none" stroke="{farbe}" stroke-width="{f(w)}" '
            f'stroke-linejoin="{join}" stroke-linecap="{cap}"/>')


def _punkt(x, y, a):
    """Punkt eines Zeichens. Er wächst mit dem Maß nur bis zur Breite, die zum
    Strich passt (1,84 · Umriss, wie im Maß 1,44); in großen Bildgrößen bleibt
    das Zeichen so eine Linie mit Punkt statt eines dünnen Strichs mit Klotz."""
    a = min(a, 1.84 * UMRISS)
    return f'<rect x="{f(x - a / 2)}" y="{f(y - a / 2)}" width="{f(a)}" height="{f(a)}" fill="{INK}"/>'


def zeichen(name, x, y, k, richtung=1, gruen=False):
    """Ein Zeichen mit Mittelpunkt (x, y). richtung: 1 nach rechts, −1 links."""
    s, a = k, 3.2 * k
    if name == "frage":
        return (_poly([(x - 4.5 * s, y - 5 * s), (x - 4.5 * s, y - 10 * s), (x + 4.5 * s, y - 10 * s),
                       (x + 4.5 * s, y - 2 * s), (x, y), (x, y + 3.5 * s)])
                + _punkt(x, y + 8.5 * s, a))
    if name == "ausruf":
        return _poly([(x, y - 10 * s), (x, y + 3.5 * s)]) + _punkt(x, y + 8.5 * s, a)
    if name == "punkte":
        return "".join(_punkt(x + i * 7 * s, y, a) for i in (-1, 0, 1))
    if name == "haken":
        h = ""
        if gruen:
            h = (f'<rect x="{f(x - 10 * s)}" y="{f(y - 10 * s)}" width="{f(20 * s)}" height="{f(20 * s)}" '
                 f'fill="{SIG}" stroke="{INK}" stroke-width="{UMRISS}"/>')
        return h + _poly([(x - 6 * s, y), (x - 1.5 * s, y + 4.5 * s), (x + 6.5 * s, y - 5 * s)])
    if name == "kreuz":
        return _poly([(x - 6 * s, y - 6 * s), (x + 6 * s, y + 6 * s)]) + _poly([(x - 6 * s, y + 6 * s), (x + 6 * s, y - 6 * s)])
    if name == "zickzack":
        return _poly([(x - 11 * s, y + 3 * s), (x - 5.5 * s, y - 3 * s), (x, y + 3 * s),
                      (x + 5.5 * s, y - 3 * s), (x + 11 * s, y + 3 * s)])
    raise KeyError(name)


def _strahlen(cx, cy, r0, r1, winkel, w=UMRISS):
    s = ""
    for a in winkel:
        t = math.radians(a)
        s += _linie(cx + r0 * math.cos(t), cy + r0 * math.sin(t), cx + r1 * math.cos(t), cy + r1 * math.sin(t),
                    w, "butt")
    return s


def _boegen(cx, cy, radien, von, bis, w=UMRISS):
    s = ""
    for r in radien:
        a0, a1 = math.radians(von), math.radians(bis)
        x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
        x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
        s += (f'<path d="M{f(x0)},{f(y0)} A{f(r)} {f(r)} 0 0 1 {f(x1)},{f(y1)}" fill="none" stroke="{INK}" '
              f'stroke-width="{f(w)}" stroke-linecap="butt"/>')
    return s


# ── Die Figur aus Teilen ────────────────────────────────────────────────────
def _hocker(k):
    """Ein Hocker, eckig, Sitzhöhe 15. Die linke Fläche trägt das Punktraster
    der Bühne (DINGE.md, Regel 1), Kanten 3."""
    a, h = 0.42, KO.SITZ
    P = lambda r, l, z: iso(r - 0.05, l - 0.05, z, k)
    oben = [P(-a, -a, h), P(a, -a, h), P(a, a, h), P(-a, a, h)]
    links = [P(-a, a, h), P(a, a, h), P(a, a, 0), P(-a, a, 0)]
    rechts = [P(a, -a, h), P(a, a, h), P(a, a, 0), P(a, -a, 0)]
    poly = lambda pts: (f'<polygon points="{" ".join(f"{f(x)},{f(y)}" for x, y in pts)}" fill="{FL}" '
                        f'stroke="{INK}" stroke-width="3" stroke-linejoin="miter"/>')
    s = poly(links)
    for i in range(1, 6):
        for j in range(1, 3):
            x, y = P(-a + i * 2 * a / 6, a, h * j / 3)
            s += f'<circle cx="{f(x)}" cy="{f(y)}" r="1.3" fill="{INK}"/>'
    return s + poly(rechts) + poly(oben)


def figur(k=1.0, theta=0, augen="punkt", brauen="keine", mund="laecheln", blick=0.0, blick_y=0.0,
          neigung=0.0, kopf_dz=0.0, arme=("haengend", "haengend"), beine="stehen", lehne=0.0,
          zeichen_=(), merkmal=None, gruen=False, augen_r=None, gruen_haken=False, aussehen=(), haelt=None):
    """Die Figur aus Teilen, Fußpunkt (0, 0). arme = (links, rechts) im Bild.
    neigung: Kopf in Grad (positiv im Uhrzeigersinn), lehne: Körper in Grad zur
    Blickrichtung (sichtbar nur schräg und im Profil). Die Form
    rechnet kontur.py. aussehen: Namen aus scripts/aussehen (Haare,
    Kleidung, Statur …); ohne Angabe ist es die Grundfigur. haelt: ein Ding aus halten.py."""
    if haelt:
        arme = halte_arme(arme, haelt, theta)
    if math.sin(math.radians(theta)) < -0.1:      # nach links ist das Spiegelbild von nach rechts, auch die Neigung des Kopfes
        neigung = -neigung
    if aussehen:
        aussehen = tuple(aussehen)
        if AU.hat_brille(aussehen):           # Augen bleiben ganz im Glas, sonst schneidet sein Rand sie an
            blick, blick_y = (max(-g, min(g, b)) for g, b in ((BRILLE_BLICK, blick), (BRILLE_BLICK_Y, blick_y)))
            if augen == "gross":
                augen, augen_r = "punkt", BRILLE_AUGE
        if AU.baertig(aussehen):              # Der Bart liegt immer unter den Augen, auch beim Blick nach unten
            blick_y = min(blick_y, BART_BLICK_Y)
        with AU.masse(aussehen):
            return _figur(k * AU.skala(aussehen), theta, augen, brauen, AU.mund(aussehen, mund), blick, blick_y, neigung,
                          kopf_dz, arme, beine, lehne, zeichen_, merkmal, augen_r, gruen_haken, aussehen,
                          bartmund=AU.bartmund(aussehen, mund), haelt=haelt)
    return _figur(k, theta, augen, brauen, mund, blick, blick_y, neigung, kopf_dz, arme, beine, lehne, zeichen_, merkmal,
                  augen_r, gruen_haken, haelt=haelt)


def halte_arme(arme, haelt, theta):
    """Die Arme einer Figur, die etwas hält. Ein Ding in einer Hand liegt schräg und im Profil in der nahen, sonst
    verschwände es hinter dem Körper; der andere Arm behält seine Geste."""
    e = HA.HALTEN[haelt]
    griff = ("halten", e["griff"], *e["hand"])
    if e["griff"] == "beide":
        return griff, griff
    frei = next((a for a in arme[::-1] if a not in RUHEND), arme[0])
    return (griff, frei) if math.sin(math.radians(round(theta / 45) * 45)) > 0.1 else (frei, griff)


def halte_punkte(griff, x, z, theta, seite):
    """Ellbogen und Handgelenk eines haltenden Arms, wie in ARME. x ist der Abstand der Hand von der Mitte."""
    if griff == "tief":
        return ARME["haengend"][1]
    t = math.radians(round(theta / 45) * 45)
    if math.cos(t) < -0.9:
        return [(22, 0, 42), (12, 0.2, 40)]           # von hinten verdeckt der Körper die Hände
    if griff == "eine":
        return [(20, 0.05, 42), (x, 0.55, z)]
    # Von vorn steht der Ellbogen weiter außen als die Hand, sonst wiese sie vom Ding weg
    return [(max(22, x + 8), 0, z), (x, 0.4, z - 4 if x < 21 else 36)] if math.cos(t) > 0.9 else [(22, 0.15, 44), (17, 0.5, z)]


def halte_ding(haelt, k, theta, form, arme, hebung):
    """(hinter dem Körper, davor): das Ding in den Händen und die Hände, die es greifen."""
    e, t = HA.HALTEN[haelt], math.radians(round(theta / 45) * 45)
    beide = e["griff"] == "beide"
    seite = 1 if beide else -1 if math.sin(t) > 0.1 else 1
    g = KO._loese(_armform(arme[(seite + 1) // 2], theta, seite), seite, theta)["T"]
    p = HA.Pinsel(KO.punkt, theta, k, f, (g[0], g[1] / KO.EINHEIT, g[2]), UMRISS, seite,
                  wende=HA.WENDE if e.get("flach") and abs(math.cos(t)) < 0.1 else 0)
    if math.cos(t) < -0.9 and not (e.get("breit") or e["griff"] == "tief"):
        return "", ""                 # der Körper verdeckt es ganz
    e["zeichne"](p)
    hinten = math.cos(t) < -0.1 and (beide or abs(math.sin(t)) < 0.1)
    # Von hinten rückt es tiefer: Vorn heißt im Bild auch oben, und neben dem Hals stünden sonst Ecken
    dy = -hebung * k + (HA.HINTEN * k if math.cos(t) < -0.9 and beide else 0)
    ding = f'<g transform="translate(0 {f(dy)})">{"".join(p.aus)}</g>' if dy else "".join(p.aus)
    if hinten:
        return ding, ""
    for s in ([-1, 1] if beide and abs(math.sin(t)) < 0.1 else [-1 if math.sin(t) > 0 else 1] if beide else [seite]):
        ding += (f'<path d="{KO.umriss_pfad(form["handformen"][s].exterior, k)}" fill="{FL}" stroke="{INK}" '
                 f'stroke-width="{UMRISS}" stroke-linejoin="round"/>')
    return "", ding


def kopf_lage(k=1.0, theta=0, neigung=0.0, kopf_dz=0.0, arme=("haengend", "haengend"), beine="stehen", lehne=0.0,
              aussehen=(), **_):
    """Wo eine Blase ansetzt, in den Maßen von figur(): Kopf, Radius, Blickseite, Handgelenke und
    der Überstand von Haar oder Hut. Eine Szene legt ihre Blasen damit über alles andere."""
    if math.sin(math.radians(theta)) < -0.1:
        neigung = -neigung
    aussehen = tuple(aussehen)
    rest = ("punkt", "keine", "ruhig", 0.0, 0.0, neigung, kopf_dz, arme, beine, lehne, (), None, None, False, aussehen, True)
    if aussehen:
        with AU.masse(aussehen):
            return _figur(k * AU.skala(aussehen), theta, *rest)
    return _figur(k, theta, *rest)


def _figur(k, theta, augen, brauen, mund, blick, blick_y, neigung, kopf_dz, arme, beine, lehne, zeichen_, merkmal,
           augen_r, gruen_haken, aussehen=(), _nur_lage=False, bartmund=None, haelt=None):
    t = math.radians(round(theta / 45) * 45)
    frei = isinstance(beine, dict)          # Beine als Punkte (Bewegungen)
    hebung = beine["hebung"] if frei else BEINE[beine][2]
    hocker = beine.get("hocker", False) if frei else beine == "sitzen"
    arme = _arme(arme, theta)
    vorn = beine == "sitzen" or bool(frei and beine.get("vorn"))
    schluessel = (round(theta / 45) * 45 % 360, tuple(_armform(h, theta, s) for h, s in zip(arme, (-1, 1))),
                  tuple(tuple(tuple(p) for p in bein_lage(theta, beine, s)) for s in (-1, 1)),
                  _lage, B.schuhform, B.beinlinie, hebung, vorn, kopf_dz, neigung)
    if aussehen:
        form, koerper = AU.zeichne(schluessel, aussehen, k)
    else:
        form, koerper = KO.form(*schluessel), KO.zeichne(schluessel, k, INK, FL)
    hx, hy = (v * k for v in form["kopf"])
    hr = KO.KOPF_R * k
    hand = {n: (x * k, y * k) for n, (x, y) in form["haende"].items()}
    m_h, m_k, m_kopf = B.merkmal(merkmal, k, theta, form) if merkmal else ("", "", "")
    kopfteil = gesicht(hx, hy, hr, augen, brauen, mund, blick, blick_y, theta, gross=k >= 0.9,
                       augen_r=augen_r, glas=AU.glaeser(aussehen) if aussehen else None) + m_kopf
    if bartmund and math.cos(t) > -0.05:      # im vollen Bart ein schwarzes Rund statt eines gezeichneten Munds
        e = hr / 15.5
        kopfteil += (f'<ellipse cx="{f(hx + 0.72 * hr * math.sin(t))}" cy="{f(hy + 8.6 * e)}" '
                     f'rx="{f(bartmund[0] * e * max(math.cos(t), 0.5))}" ry="{f(bartmund[1] * e)}" fill="{INK}"/>')
    if neigung:
        kopfteil = f'<g transform="rotate({f(neigung)} {f(hx)} {f(hy + hr * 0.95)})">{kopfteil}</g>'
    if hebung and merkmal:                # Merkmale am Körper heben und senken sich mit ihm
        m_h, m_k = (f'<g transform="translate(0 {f(-hebung * k)})">{m}</g>' if m else "" for m in (m_h, m_k))
    d_h, d_v = halte_ding(haelt, k, theta, form, arme, hebung) if haelt else ("", "")
    s = (_hocker(k) if hocker else "") + m_h + d_h + koerper + m_k + d_v + kopfteil
    # Zeichen
    sx = 1 if math.sin(t) >= -0.01 else -1
    # Ein erhobener Arm auf dieser Seite: das Zeichen wechselt die Seite
    if hand[sx][1] < hy and abs(hand[sx][0] - hx) < 2.2 * hr:
        sx = -sx
    zx, zy = hx + sx * 1.35 * hr, hy - 1.3 * hr
    for z in zeichen_:
        if z in ("frage", "ausruf", "punkte", "kreuz"):
            s += zeichen(z, zx + (4 * k if z == "punkte" else 0), zy, k)
        elif z == "haken":
            s += zeichen(z, zx + 2 * k, zy, k, gruen=gruen_haken)
        elif z == "zickzack":
            s += zeichen(z, hx, hy - 1.62 * hr, k)
        elif z == "stress":
            s += _strahlen(hx, hy, 1.3 * hr, 1.68 * hr, (-160, -125, -55, -20))
        elif z == "achtung":
            s += _strahlen(hx, hy, 1.3 * hr, 1.7 * hr, (-110, -70))
        elif z == "puste":
            mx = hx + 0.66 * hr * math.sin(t)
            px = mx + sx * 1.05 * hr
            s += _linie(px, hy + 0.45 * hr, px + sx * 0.5 * hr, hy + 0.45 * hr, UMRISS, "butt")
            s += _linie(px + sx * 0.1 * hr, hy + 0.18 * hr, px + sx * 0.45 * hr, hy + 0.02 * hr,
                        UMRISS, "butt")
        elif z == "sprechen":
            # Hält die Figur dort eine Hand hoch, stehen die Striche darüber
            hand_nah = math.hypot(hand[sx][0] - hx - sx * 1.5 * hr, hand[sx][1] - hy - 0.3 * hr) < 1.2 * hr
            s += _strahlen(hx + sx * 0.35 * hr, hy + (-0.35 if hand_nah else 0.3) * hr, 1.15 * hr, 1.5 * hr,
                           [a if sx > 0 else 180 - a for a in ((-45, -20, 5) if hand_nah else (-25, 5, 35))])
        elif z == "bewegung":
            for seite in (-1, 1):
                if arme[(seite + 1) // 2] in ("winken",):
                    x, y = hand[seite]
                    a0 = -150 if seite < 0 else -70
                    s += _boegen(x, y, (17 * k, 22 * k), a0, a0 + 40)
        elif z == "tippen":
            x, y = bein_punkte(k, theta, beine, 1)[0][-1]
            s += _linie(x + 9 * k, y + 3 * k, x + 15 * k, y + 3 * k, UMRISS, "butt")
            s += _linie(x + 8 * k, y - 3 * k, x + 13 * k, y - 6 * k, UMRISS, "butt")
        elif z == "sprung":
            for xx in (-9, 0, 9):
                s += _linie(xx * k, 4 * k, xx * k, 12 * k, UMRISS, "butt")
    r = lehne * math.sin(t)
    if lehne:
        s = f'<g transform="rotate({f(r)} 0 0)">{s}</g>'
    # Die Blase steht gerade, auch wenn der Körper lehnt
    a = math.radians(r)
    dreh = lambda x, y: (x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a))
    am_kopf = dict(kopf=dreh(hx, hy), hr=hr, sx=1 if math.sin(t) >= -0.01 else -1,
                   haende=[dreh(*p) for p in hand.values()],
                   luft=AU.ueberstand(aussehen)[1] * k if aussehen else 0.0)
    if _nur_lage:
        return am_kopf
    for z in zeichen_:
        if z in BLASEN:
            s += BL.zeichne(z, *am_kopf["kopf"], hr, am_kopf["sx"], am_kopf["haende"], f, INK, FL, SIG, UMRISS,
                            gruen=gruen_haken, luft=am_kopf["luft"])
        elif z not in ZEICHEN:
            raise ValueError(f"unbekanntes Zeichen „{z}“ ({', '.join([*ZEICHEN, *BLASEN])})")
    return s


# ── Benannte Kombinationen ──────────────────────────────────────────────────
def A(gruppe, name, **teile):
    teile.setdefault("arme", ("haengend", "haengend"))
    return dict(gruppe=gruppe, name=name, teile=teile)


ORIGINAL = {
    "ruhig": dict(mund="ruhig"),
    "laecheln": dict(mund="laecheln", augen_r=0.15),
    "brauen": dict(brauen="hoch", mund="klein", augen_r=0.15),
    "staunen": dict(augen="gross", brauen="hoch", mund="staunen"),
    "zu": dict(augen="zu", mund="ruhig"),
    "froh": dict(augen="froh", mund="froh"),
    "freude": dict(augen="froh", mund="froh", arme=("hoch", "hoch")),
}

POS, NACH, KRIT, KOMM = "Positiv", "Nachdenklich und neutral", "Kritisch und negativ", "Kommunikativ"
# Negative Gefühle nur gemäßigt: Die Haltung trägt, das Gesicht bleibt mild,
# kein Zeichen (FIGUR.md, G-07). Höchstens ein Zeichen je Figur (G-11).
AUSDRUECKE = {
    # Positiv
    "freude": A(POS, "Freude", augen="froh", mund="froh", arme=("hoch", "hoch")),
    "begeisterung": A(POS, "Begeisterung", augen="froh", mund="lachen", arme=("hoch", "hoch"),
                      beine="huepfen", zeichen_=("sprung",)),
    "zufriedenheit": A(POS, "Zufriedenheit", augen="sanft", mund="laecheln", neigung=7,
                       arme=("haende_bauch", "haende_bauch")),
    "stolz": A(POS, "Stolz", augen="zu", mund="schmunzeln", blick_y=-0.6, arme=("hueften", "hueften"),
               beine="breit"),
    "neugier": A(POS, "Neugier", theta=45, augen="gross", brauen="hoch", mund="klein", blick_y=0.2, lehne=9),
    "ueberraschung": A(POS, "Überraschung", augen="gross", brauen="hoch", mund="staunen",
                       arme=("abwehr", "abwehr"), zeichen_=("spricht-ausruf",)),
    "erleichterung": A(POS, "Erleichterung", augen="zu", mund="o", blick_y=-0.4, kopf_dz=1.5,
                       arme=("locker", "locker"), zeichen_=("puste",)),
    "zuversicht": A(POS, "Zuversicht", brauen="gerade", mund="schmunzeln", blick_y=-0.4,
                    arme=("haengend", "faust"), beine="breit"),
    # Nachdenklich und neutral
    "nachdenklichkeit": A(NACH, "Nachdenklichkeit", mund="klein", blick=-0.7, blick_y=-0.6,
                          arme=("haengend", "kinn"), zeichen_=("denkt-punkte",)),
    "konzentration": A(NACH, "Konzentration", theta=45, augen="halb", brauen="tief", mund="gerade",
                       blick_y=0.6, arme=("unterarme_vor", "unterarme_vor"), lehne=6),
    "aufmerksamkeit": A(NACH, "Aufmerksamkeit", augen="gross", brauen="hoch", mund="gerade", blick=0.6,
                        arme=("locker", "locker"), zeichen_=("achtung",)),
    "skepsis": A(NACH, "Skepsis", augen="halb", brauen="skeptisch", mund="schief", neigung=-8, blick=0.4,
                 arme=("verschraenkt", "verschraenkt")),
    "unsicherheit": A(NACH, "Unsicherheit", brauen="sorge", mund="welle", neigung=8, blick=-0.3,
                      arme=("haengend", "hinterkopf")),
    "verwunderung": A(NACH, "Verwunderung", brauen="hoch", mund="o", neigung=13, zeichen_=("denkt-frage",)),
    "gleichgueltigkeit": A(NACH, "Gleichgültigkeit", augen="halb", mund="gerade", blick=-0.9, neigung=-4,
                           arme=("ruecken", "ruecken")),
    # Kritisch und negativ
    "frustration": A(KRIT, "Frustration", augen="zu", brauen="aerger", mund="gepresst",
                     arme=("steif", "steif"), beine="breit"),
    "enttaeuschung": A(KRIT, "Enttäuschung", augen="halb", brauen="sorge", mund="runter", blick_y=0.9,
                       kopf_dz=2.5, arme=("haengend", "haengend")),
    "verwirrung": A(KRIT, "Verwirrung", brauen="skeptisch", mund="welle", neigung=-6,
                    arme=("zucken", "zucken"), kopf_dz=2, zeichen_=("denkt-frage",)),
    "besorgnis": A(KRIT, "Besorgnis", brauen="sorge", mund="welle", blick_y=-0.2, neigung=-5,
                   arme=("haende_brust", "haende_brust")),
    "aerger": A(KRIT, "Ärger", theta=45, brauen="aerger", mund="gepresst", lehne=8,
                arme=("faust", "faust"), beine="breit"),
    "ungeduld": A(KRIT, "Ungeduld", augen="halb", brauen="gerade", mund="gerade", blick=0.5, blick_y=0.6,
                  arme=("haengend", "uhr"), beine="tippen", zeichen_=("tippen",)),
    "ueberforderung": A(KRIT, "Überforderung", augen="klein", brauen="sorge", mund="welle",
                        arme=("kopf", "kopf")),
    # Kommunikativ: im Gespräch mit jemandem rechts im Bild (45 Grad)
    "erklaeren": A(KOMM, "Erklären", theta=45, mund="sprechen", arme=("gestik_tief", "gestik"),
                   zeichen_=("spricht-zeilen",)),
    "zuhoeren": A(KOMM, "Zuhören", theta=45, mund="ruhig", brauen="hoch", neigung=9,
                  arme=("haengend", "ohr")),
    "zustimmen": A(KOMM, "Zustimmen", theta=45, augen="froh", mund="laecheln", blick_y=0.7,
                   arme=("haengend", "daumen"), zeichen_=("spricht-haken",)),
    "widersprechen": A(KOMM, "Widersprechen", theta=45, brauen="aerger", mund="gerade", neigung=-6,
                       arme=("haengend", "stopp"), zeichen_=("spricht-kreuz",)),
    "fragen": A(KOMM, "Fragen", theta=45, brauen="hoch", mund="o", arme=("haengend", "melden"),
                zeichen_=("spricht-frage",)),
    "warnen": A(KOMM, "Warnen", theta=45, brauen="aerger", mund="warnen", arme=("haengend", "zeigen_oben"),
                zeichen_=("spricht-ausruf",)),
    "empfehlen": A(KOMM, "Empfehlen", theta=45, mund="laecheln", neigung=6, arme=("haengend", "praesentieren"),
                   zeichen_=("spricht-haken",), gruen_haken=True),
    "kommentieren": A(KOMM, "Kommentieren", mund="sprechen", brauen="hoch", blick=0.5, neigung=6,
                      arme=("haengend", "praesentieren"), zeichen_=("spricht-zeilen",)),
}

G_ZEIGEN, G_GRUSS, G_HAENDE, G_STAND, G_REAKT = ("Zeigen", "Grüßen", "Hände und Arme",
                                                 "Stehen, Gehen, Sitzen", "Reaktionen")
GESTEN = {
    "zeigen-rechts": A(G_ZEIGEN, "Zeigen rechts", mund="ruhig", arme=("haengend", "zeigen_seite"), blick=0.6),
    "zeigen-links": A(G_ZEIGEN, "Zeigen links", mund="ruhig", arme=("zeigen_seite", "haengend"), blick=-0.6),
    "zeigen-oben": A(G_ZEIGEN, "Zeigen oben", mund="ruhig", arme=("haengend", "zeigen_oben"), blick=0.4,
                     blick_y=-0.7),
    "zeigen-unten": A(G_ZEIGEN, "Zeigen unten", mund="ruhig", arme=("haengend", "zeigen_unten"), blick=0.4,
                      blick_y=0.7),
    # Zeigen auf ein Ding links daneben, halb zugewandt (entschieden am 17. 12. 2026): Dinge
    # zeigen ihre Vorderseite nach rechts vorn, die Figur steht rechts davon. Der Blick folgt der
    # Hand nach unten: Dinge sind niedriger als der Kopf (Auftraggeber, 25. 12. 2026).
    "zeigen-ding": A(G_ZEIGEN, "Zeigen auf ein Ding", theta=315, mund="ruhig", arme=("zeigen_vorn", "haengend"),
                     blick=-0.3, blick_y=0.9),
    "begruessen": A(G_GRUSS, "Begrüßen", mund="froh", augen="froh", arme=("willkommen", "willkommen")),
    "winken": A(G_GRUSS, "Winken", mund="laecheln", arme=("haengend", "winken"), zeichen_=("bewegung",)),
    "verabschieden": A(G_GRUSS, "Verabschieden", theta=45, mund="laecheln", augen="froh", beine="gehen",
                       arme=("haengend", "winken"), zeichen_=("bewegung",)),
    "daumen-hoch": A(G_GRUSS, "Daumen hoch", mund="laecheln", augen="froh",
                     arme=("haengend", "daumen"), zeichen_=("haken",), gruen_haken=True),
    "schulterzucken": A(G_HAENDE, "Schulterzucken", brauen="hoch", mund="schief", kopf_dz=2.5,
                        arme=("zucken", "zucken")),
    "arme-verschraenkt": A(G_HAENDE, "Arme verschränkt", mund="ruhig", arme=("verschraenkt", "verschraenkt")),
    "erklaeren": A(G_HAENDE, "Erklärende Hände", mund="sprechen", arme=("gestik_tief", "gestik")),
    "offen-praesentieren": A(G_HAENDE, "Hände offen", mund="laecheln", brauen="hoch", arme=("offen", "offen")),
    "hand-am-kinn": A(G_HAENDE, "Hand am Kinn", theta=315, mund="ruhig", arme=("kinn", "haengend"), blick_y=0.8),
    "aufmerksam-machen": A(G_HAENDE, "Aufmerksam machen", mund="sprechen", brauen="hoch",
                           arme=("haengend", "melden"), zeichen_=("spricht-ausruf",)),
    "praesentieren": A(G_HAENDE, "Präsentieren (neben sich)", theta=45, mund="laecheln",
                       arme=("haengend", "praesentieren"), ding="tafel"),
    "stehen": A(G_STAND, "Stehen (Original)", mund="laecheln", augen_r=0.15),
    "gehen": A(G_STAND, "Gehen", theta=45, mund="laecheln", beine="gehen",
               arme=("schwingen_zurueck", "schwingen_vor")),
    "sitzen": A(G_STAND, "Sitzen", theta=90, mund="laecheln", beine="sitzen"),
    "huepfen": A(G_REAKT, "Hüpfen", augen="froh", mund="lachen", beine="huepfen", arme=("locker", "locker"),
                 zeichen_=("sprung",)),
    "zurueckweichen": A(G_REAKT, "Zurückweichen", theta=90, augen="gross", brauen="hoch", mund="o", lehne=-10,
                        arme=("abwehr", "abwehr")),
    "vorbeugen": A(G_REAKT, "Vorbeugen", theta=90, brauen="hoch", mund="klein", lehne=10),
    "kopf-einziehen": A(G_REAKT, "Kopf einziehen", augen="zu", mund="welle", kopf_dz=3,
                        arme=("haende_brust", "haende_brust")),
}


def teile_von(eintrag):
    """Nur die Teile, die figur() kennt (ding ist eine Angabe für Bögen)."""
    t = dict(eintrag["teile"])
    for x in ("ding",):
        t.pop(x, None)
    return t


def ding_svg(name, x, y, skala):
    """Ein Ding aus project/assets/dinge (Szenenmaß 0,72), Fußpunkt auf (x, y)."""
    import re
    q = open(os.path.join(CI, "project", "assets", "dinge", f"ding-{name}.svg"), encoding="utf-8").read()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', q).group(1).split()]
    innen = re.sub(r"^<svg[^>]*>|</svg>\s*$", "", q.strip())
    innen = re.sub(r"<title>.*?</title>", "", innen)
    return (f'<svg x="{f(x + vb[0] * skala)}" y="{f(y + vb[1] * skala)}" width="{f(vb[2] * skala)}" '
            f'height="{f(vb[3] * skala)}" viewBox="{" ".join(str(v) for v in vb)}" overflow="visible">{innen}</svg>')


# ── Ausgabe ─────────────────────────────────────────────────────────────────
MONO = "'Space Mono', ui-monospace, monospace"
ZILLA = "'Zilla Slab', Georgia, serif"
INTER = "Inter, system-ui, sans-serif"


def text(x, y, s, groesse=11, anker="start", gewicht="700", schrift=MONO, farbe=INK, abstand=None):
    sp = f' letter-spacing="{abstand}"' if abstand else ""
    return (f'<text x="{f(x)}" y="{f(y)}" font-family="{schrift}" font-size="{f(groesse)}" '
            f'font-weight="{gewicht}" fill="{farbe}" text-anchor="{anker}"{sp}>{s}</text>')


def svg_datei(inhalt, w, h, titel, x0=0, y0=0):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{f(x0)} {f(y0)} {f(w)} {f(h)}" '
            f'width="{f(w)}" height="{f(h)}" role="img" aria-label="{titel}"><title>{titel}</title>'
            f'{inhalt}</svg>\n')


def befunde(k=1.0, theta=0, arme=("haengend", "haengend"), beine="stehen", kopf_dz=0.0, neigung=0.0, **_):
    """Geometrische Prüfung einer Kombination: verdeckt ein Arm vor dem Kopf das
    Gesicht, steckt eine Hand im Kopf, kippt der Kopf zu weit?"""
    out = []
    hebung = BEINE[beine][2]
    t = math.radians(round(theta / 45) * 45)
    hx, hy = KO.KOPF_VOR * math.sin(t) * k, -(KOPF_Z + hebung - kopf_dz) * k
    arme = _arme(arme, theta)
    for i, seite in enumerate((-1, 1)):
        pts, tf = arm_punkte(k, theta, arme[i], seite, hebung)
        lage = arm_lage(arme[i], tf)
        if lage == "vorn" and deckt_gesicht(pts, k, theta, hx, hy):
            lage = "zwischen"
        if lage == "vorn" and deckt_gesicht(pts, k, theta, hx, hy):
            out.append(f"Arm {'links' if seite < 0 else 'rechts'} vor dem Gesicht")
        if lage == "zwischen" and math.cos(t) > 0.5 and arm_lage(arme[i], tf) == "vorn":
            out.append(f"Arm {'links' if seite < 0 else 'rechts'} hinter den Kopf gelegt (von vorn)")
    if abs(neigung) > 15:
        out.append("Kopf mehr als 15 Grad geneigt")
    return sorted(set(out))


# ── Ausschnitte und Übergänge ───────────────────────────────────────────────
# Rahmen im Maß 1,0 um den Fußpunkt (x0, y0, Breite, Höhe). Alle Ausdrücke
# passen in „ganz“; „portraet“ und „avatar“ zeigen Kopf und Schultern.
FORMATE = {
    "ganz": (-76, -166, 152, 182),
    "oberkoerper": (-76, -166, 152, 134),
    "portraet": (-36, -122, 72, 72),
    "avatar": (-30, -116, 60, 60),
}


def ausschnitt(teile, fmt, x, y, breite, k=1.0):
    """Die Figur im Rahmen fmt, als eingebettetes SVG an (x, y) mit Breite breite.
    Das Avatar hat einen hellen Grund und einen Rand in Tinte, Ecken eckig."""
    x0, y0, w, h = (v * k for v in FORMATE[fmt])
    hoehe = breite * h / w
    innen = figur(k=k, **teile)
    if fmt == "avatar":
        innen = (f'<rect x="{f(x0)}" y="{f(y0)}" width="{f(w)}" height="{f(h)}" fill="{PAPIER}"/>' + innen
                 + f'<rect x="{f(x0 + 1.5)}" y="{f(y0 + 1.5)}" width="{f(w - 3)}" height="{f(h - 3)}" '
                   f'fill="none" stroke="{INK}" stroke-width="3"/>')
    return (f'<svg x="{f(x)}" y="{f(y)}" width="{f(breite)}" height="{f(hoehe)}" '
            f'viewBox="{f(x0)} {f(y0)} {f(w)} {f(h)}">{innen}</svg>')


def zwischen(a, b, u):
    """Ein Zwischenbild von Ausdruck a nach b (Teile-Dicts), u von 0 bis 1.
    Arme, Kopf und Körper laufen mit der Hauskurve; Gesicht und Zeichen
    wechseln, wenn die Bewegung halb vorbei ist (Augen) bzw. am Ende (Zeichen)."""
    e = u * u * (3 - 2 * u)
    t = dict(b if u >= 0.5 else a)
    for n in ("neigung", "blick", "blick_y", "kopf_dz", "lehne"):
        t[n] = (1 - e) * a.get(n, 0) + e * b.get(n, 0)
    ruhe = ("haengend",) * 2
    t["arme"] = tuple(("zwischen", p, q, e) if p != q else p
                      for p, q in zip(a.get("arme", ruhe), b.get("arme", ruhe)))
    t["zeichen_"] = b.get("zeichen_", ()) if u >= 0.85 else (a.get("zeichen_", ()) if u < 0.15 else ())
    return t


# ── Vorlagen ────────────────────────────────────────────────────────────────
def _schluessel(key):
    return key.replace("_", "-")


def vorlage_uebersicht():
    """Alle Ausdrücke und Gesten in Gruppen, je mit Namen."""
    sp, ze, li, spalten = 128, 188, 180, 8
    zeilen = []
    for gruppen, quelle in ((("Positiv", "Nachdenklich und neutral", "Kritisch und negativ", "Kommunikativ"),
                             AUSDRUECKE), (None, GESTEN)):
        namen = gruppen or list(dict.fromkeys(e["gruppe"] for e in quelle.values()))
        for g in namen:
            e = [x for x in quelle.values() if x["gruppe"] == g]
            for j in range(0, len(e), spalten):
                zeilen.append((g if j == 0 else "", e[j:j + spalten]))
    w, h = li + spalten * sp + 20, 56 + len(zeilen) * ze + 10
    s = f'<rect x="0" y="0" width="{w}" height="{h}" fill="{PAPIER}"/>'
    s += text(20, 26, f"HAUSFIGUR · AUSDRUCK UND GESTIK · {len(AUSDRUECKE)} AUSDRÜCKE · {len(GESTEN)} GESTEN", 11)
    for i, (g, e) in enumerate(zeilen):
        y = 56 + i * ze
        if g:
            s += text(20, y + 20, g.upper(), 9)
        for j, x in enumerate(e):
            cx = li + j * sp + sp / 2
            s += f'<g transform="translate({f(cx)} {f(y + 148)})">{figur(0.9, **teile_von(x))}</g>'
            s += text(cx, y + 176, x["name"].upper(), 7.5, "middle", "400")
    return svg_datei(s, w, h, "Hausfigur, alle Ausdrücke und Gesten")


def alle():
    dateien = {}
    x0, y0, w, h = FORMATE["ganz"]
    for pre, gruppe in (("ausdruck", AUSDRUECKE), ("geste", GESTEN)):
        for key, e in gruppe.items():
            key = _schluessel(key)
            dateien[f"{pre}-{key}.svg"] = svg_datei(figur(k=1.0, **teile_von(e)), w, h,
                                                    f"Hausfigur, {e['name']}, Maß 1,0", x0, y0)
            if pre == "ausdruck":
                t = dict(teile_von(e), theta=0, zeichen_=())
                for fmt in ("portraet", "avatar"):
                    a, b, ww, hh = FORMATE[fmt]
                    dateien[f"{pre}-{key}-{fmt}.svg"] = svg_datei(ausschnitt(t, fmt, a, b, ww), ww, hh,
                                                                  f"Hausfigur, {e['name']}, {fmt}", a, b)
    dateien["ausdruck-uebersicht.svg"] = vorlage_uebersicht()
    return dateien


def main():
    pruefen = "--check" in sys.argv
    dateien = alle()
    if pruefen:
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
            print("✗ Vorlagen Ausdruck und Gestik:")
            for x in fehler:
                print("  " + x)
            print("  'python3 scripts/build-ausdruck.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(dateien)} Vorlagen Ausdruck und Gestik aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/ausdruck/")


if __name__ == "__main__":
    main()
