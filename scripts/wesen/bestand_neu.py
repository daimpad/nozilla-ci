"""Geänderte Zeichnungen aus nozilla-ci (scripts/build-wesen.py) für die Fassungen.

Wird von fassungen.py im Namensraum von build-wesen.py ausgeführt: flaeche, linie, kreis, glubsch,
wechsel, zeichen, regt … sind die Bausteine des CI. Jede Funktion ist eine Kopie der Zeichnung aus
dem CI mit den Anmerkungen des Auftraggebers vom 18.12.2026. Gruppen mit data-… markieren Teile
für die Stilregeln in fassungen.py:

    data-weiss         bleibt im flächigen Stil, wie es gezeichnet ist (weiß mit Tinte)
    data-weisskontur   Fläche im flächigen Stil Tinte mit weißem Umriss
    data-tinte         Linie außerhalb der Gestalt: bleibt im flächigen Stil Tinte
"""


def gruppe(marke, svg):
    return f'<g data-{marke}="1">{svg}</g>' if svg else ""


def yeti(gruen=False, arm_innen=0):
    """Wie im CI, ohne die Topfpflanze vor dem Bauch. arm_innen rückt die Arme zur Mitte (Umriss allein:
    die Linie der Arme liegt dann frei innerhalb der Silhouette)."""
    s = ""
    s += flaeche("M-50,0 C-58,-5 -52,-16 -34,-16 C-16,-16 -12,-5 -16,0 Z")
    s += flaeche("M16,0 C12,-5 16,-16 34,-16 C52,-16 58,-5 50,0 Z")
    pts = oval_punkte(0, -70, 70, 72, 24, form=2.2)
    s += flaeche(buckel(pts, 0.62), SIG if gruen else FL)
    for sx in (-1, 1):
        arm = [(sx * (x - arm_innen), y) for x, y in ((52, -106), (66, -98), (72, -82), (72, -64), (68, -48),
                                                       (59, -42), (54, -52), (54, -70), (52, -88))]
        if sx < 0:
            arm = arm[::-1]
        # Anmerkung 09:43: in Umriss allein beide Arme mit ihrer Linie (Marke strich);
        # 11:18: im flächigen Stil mit weißem Umriss (Marke weisskontur)
        s += gruppe("weisskontur", gruppe("strich", flaeche(buckel(arm, 0.6))))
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
    return s, (-76, -146, 76, 3)


# ── Kokosnuss: eiförmig, an der Spitze schmaler, drei Keimlöcher ─────────────────────────────

def _glatt(pts):
    """Geschlossener Pfad durch Punkte (Catmull-Rom als kubische Bézierkurven)."""
    n = len(pts)
    d = f"M{f(pts[0][0])},{f(pts[0][1])} "
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p2[0])},{f(p2[1])} "
    return d + "Z"


def _dreh(x, y, cx, cy, grad):
    a = math.radians(grad)
    return (cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a))


def kokos_umriss(cx, cy, grad, b=14.2, h=17.2):
    pts = []
    for i in range(16):
        t = 2 * math.pi * i / 16
        y = h * math.sin(t)
        x = b * math.cos(t) * (1 - 0.13 * max(0.0, -math.sin(t)))   # oben (y < 0) schmaler: Spitze
        pts.append(_dreh(x, y, cx, cy, grad))
    return _glatt(pts)


def kokos_zeichnung(cx, cy, grad, b=14.2, h=17.2):
    """Die drei Keimlöcher im Dreieck, oben, wo die Fäuste sie nicht verdecken (ohne Rippen: mit ihnen
    las sich die Nuss als Kaffeebohne)."""
    s = ""
    for x, y, r in ((-3.4, -8.6, 2.1), (3.4, -8.6, 2.1), (0.0, -3.4, 2.0)):
        px, py = _dreh(x, y, cx, cy, grad)
        s += f'<ellipse cx="{f(px)}" cy="{f(py)}" rx="{f(r)}" ry="{f(r * 1.15)}" transform="rotate({f(grad)} {f(px)} {f(py)})" fill="{INK}"/>'
    return s


def gorilla(gruen=False):
    """Wie im CI, mit Kokosnüssen statt Kreisen. Flächig: Kokosnüsse und Mund weiß, Gesicht und
    Schnauze mit weißem Umriss, Trommelschläge in Tinte."""
    s = ""
    s += flaeche("M-36,0 C-42,-5 -38,-16 -24,-16 C-12,-16 -8,-6 -11,0 Z")
    s += flaeche("M11,0 C8,-6 12,-16 24,-16 C38,-16 42,-5 36,0 Z")
    s += flaeche("M-48,-84 C-58,-62 -46,-30 -30,-16 C-18,-8 18,-8 30,-16 C46,-30 58,-62 48,-84 "
                 "C32,-96 -32,-96 -48,-84 Z")
    # zwei Kokosnüsse, die Spitzen leicht nach innen, zusammen die grüne Stelle
    nuesse = flaeche(kokos_umriss(-16.4, -64, 14) + " " + kokos_umriss(16.4, -64, -14), SIG if gruen else FL)
    nuesse += kokos_zeichnung(-16.4, -64, 14) + kokos_zeichnung(16.4, -64, -14)
    s += gruppe("weiss", nuesse)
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
    s += kreis(-33, -110, 6.5) + kreis(33, -110, 6.5)
    s += flaeche("M-32,-106 C-34,-128 -17,-147 0,-149 C17,-147 34,-128 32,-106 "
                 "C32,-90 18,-82 0,-82 C-18,-82 -32,-90 -32,-106 Z")
    s += gruppe("weisskontur", flaeche("M-24,-114 C-26,-126 -14,-130 0,-125 C14,-130 26,-126 24,-114 "
                                       "C24,-104 16,-98 0,-100 C-16,-98 -24,-104 -24,-114 Z", FL, FEIN + 0.4))
    s += glubsch(-10.5, -116, 8.5, 0, -0.15, 0.5) + glubsch(10.5, -116, 8.5, 0, -0.15, 0.5)
    s += lid(-10.5, -116, 8.5, -0.05) + lid(10.5, -116, 8.5, -0.05)
    s += gruppe("weisskontur", flaeche("M-19,-97 C-20,-106 -10,-108 0,-106 C10,-108 20,-106 19,-97 C19,-88 10,-84 0,-84 "
                                       "C-10,-84 -19,-88 -19,-97 Z"))
    s += f'<ellipse cx="-4.5" cy="-101" rx="2.4" ry="1.7" fill="{INK}"/><ellipse cx="4.5" cy="-101" rx="2.4" ry="1.7" fill="{INK}"/>'
    s += gruppe("weiss", wechsel(flaeche("M-13,-95 C-6,-91 6,-91 13,-95 C11,-88 5,-86.5 0,-86.5 C-5,-86.5 -11,-88 -13,-95 Z", FL, 2.0)
                                 + linie("M-6,-93.2 L-6,-88.5 M0,-92.6 L0,-87 M6,-93.2 L6,-88.5", 1.5), ruhig(0, -93, 7)))
    for sx in (-1, 1):
        s += gruppe("tinte", zeichen(linie(f"M{sx*78},-74 L{sx*85},-79 M{sx*80},-62 L{sx*88},-62 M{sx*78},-50 L{sx*85},-45", 2.2)))
    return s, (-90, -151, 90, 2)


def kugelfisch(gruen=False):
    """Wie im CI; der gespitzte Mund bleibt im flächigen Stil weiß. Anmerkung 11:31: Schwanz als Flosse
    (Fächer mit eingezogener Kante und zwei Strahlen, im flächigen Stil weiß) statt eines runden Klumpens."""
    s = ""
    s += flaeche("M-27,-41 L-45,-52 C-41.5,-45 -41.5,-35 -45,-28 L-27,-38 Z")
    s += linie("M-31,-40.6 L-41,-46.5 M-31,-38.4 L-41,-33.5", 1.8)
    pts = oval_punkte(0, -40, 30, 30, 22, form=2.0)
    s += flaeche(buckel(pts, 0.55), SIG if gruen else FL)
    # Anmerkung 16:18: Seitenflossen mit weißen Linien angedeutet (je zwei Strahlen am Ende der Zeichnung)
    s += regt("flosse_r", flaeche("M28,-46 C34,-50 38,-48 37,-44 C36,-41 32,-41 29,-42 Z"), drehen=(29, -44, -28))
    s += regt("flosse_l", flaeche("M-28,-46 C-34,-50 -38,-48 -37,-44 C-36,-41 -32,-41 -29,-42 Z"), drehen=(-29, -44, 28))
    for ex in (-10, 10):
        s += glubsch(ex, -48, 8, 0.2, -0.8, 0.5) + lid(ex, -48, 8, -0.1)
    s += linie("M-19,-60 C-15,-63 -9,-63 -4,-61 M4,-61 C9,-63 15,-63 19,-60", 2.0)
    s += gruppe("weiss", wechsel(f'<ellipse cx="0" cy="-31" rx="2.6" ry="2" fill="{FL}" stroke="{INK}" stroke-width="2"/>',
                                 ruhig(0, -32, 5)))
    s += regt("flosse_r", linie("M31,-44.6 L35.6,-47.8 M31,-43.6 L36.2,-42.2", 1.5), drehen=(29, -44, -28))
    s += regt("flosse_l", linie("M-31,-44.6 L-35.6,-47.8 M-31,-43.6 L-36.2,-42.2", 1.5), drehen=(-29, -44, 28))
    return s, (-48, -74, 40, -4)


def datenhamster_flaechig(gruen=False):
    """Wie im CI, dazu Nase und Mund, die im flächigen Stil weiß erscheinen (Linien und Tinte werden dort weiß)."""
    s = ""
    s += flaeche("M-12,0 C-14,-4 -10,-7 -6,-7 C-2,-7 0,-4 -1,0 Z") + flaeche("M1,0 C0,-4 2,-7 6,-7 C10,-7 14,-4 12,0 Z")
    s += flaeche("M-13,-5 C-16,-13 -13,-24 0,-25 C13,-24 16,-13 13,-5 C9,-2 -9,-2 -13,-5 Z",
                 SIG if gruen else FL)
    s += roehre("M-9,-17 C-11,-14 -10,-11 -8,-10", 4) + roehre("M9,-17 C11,-14 10,-11 8,-10", 4)
    s += kreis(-12, -60, 5.5) + kreis(12, -60, 5.5)
    s += kreis(-12, -60, 2.4, FL, FEIN) + kreis(12, -60, 2.4, FL, FEIN)
    s += flaeche("M0,-64 C10,-64 16,-58 17,-50 C30,-48 37,-40 35,-31 C33,-22 22,-19 13,-23 "
                 "C7,-19 -7,-19 -13,-23 C-22,-19 -33,-22 -35,-31 C-37,-40 -30,-48 -17,-50 C-16,-58 -10,-64 0,-64 Z")
    akten = ""
    for x, y, w, h, rot in ((-9, -34, 9, 12, -18), (0, -35, 10, 12, 14)):
        akten += f'<g transform="rotate({rot} {f(x + w / 2)} {f(y + h / 2)})">{eckig(x, y, w, h, FL, 2.0)}' \
             f'<path d="M{f(x + 2)},{f(y + 3.5)} L{f(x + w - 2)},{f(y + 3.5)} M{f(x + 2)},{f(y + 6.5)} L{f(x + w - 3)},{f(y + 6.5)}" stroke="{INK}" stroke-width="1.2"/></g>'
    s += regt("akten", akten, schieben=(0, 2.2))
    s += glubsch(-7, -51, 6.8, -0.85, 0.1, 0.52) + glubsch(7, -51, 6.8, -0.85, 0.1, 0.52)
    s += linie("M-12,-59.5 C-9,-58 -6,-58 -3,-59 M3,-59 C6,-58 9,-58 12,-59.5", 1.6)
    # Nase als kleines Dreieck, darunter der Hamstermund wie ein w
    s += f'<path d="M-3,-44 L3,-44 L0,-40.8 Z" fill="{INK}" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/>'
    s += linie("M0,-40.8 L0,-38.6 M-4.6,-37.4 C-3,-35.6 -0.8,-36 0,-38.6 C0.8,-36 3,-35.6 4.6,-37.4", 1.8)
    # Anmerkung 17:16: Schnurrhaare wie beim verfeinerten (flächig weiß), drei je Seite
    for sx in (-1, 1):
        for dy, ex in ((-1.5, 19), (1.5, 20), (4.5, 17)):
            s += linie(f"M{f(sx * 8)},{f(-41 + dy * 0.3)} L{f(sx * ex)},{f(-41 + dy * 1.6)}", 1.1)
    return s, (-38, -68, 38, 2)


def wolke_mit_regen(x, y):
    """Wie wolke() im CI; die Tropfen bleiben im flächigen Stil Tinte (sie liegen auf dem Papier)."""
    s = flaeche(f"M{f(x - 12)},{f(y)} C{f(x - 18)},{f(y)} {f(x - 18)},{f(y - 8)} {f(x - 12)},{f(y - 9)} "
                f"C{f(x - 11)},{f(y - 16)} {f(x - 2)},{f(y - 18)} {f(x + 2)},{f(y - 12)} "
                f"C{f(x + 6)},{f(y - 16)} {f(x + 14)},{f(y - 13)} {f(x + 13)},{f(y - 7)} "
                f"C{f(x + 18)},{f(y - 6)} {f(x + 18)},{f(y)} {f(x + 12)},{f(y)} Z", FL, 2.0)
    regen = ""
    for dx in (-7, 0, 7):
        regen += linie(f"M{f(x + dx)},{f(y + 4)} L{f(x + dx - 1.5)},{f(y + 8)}", 1.8)
    return s + gruppe("tinte", regen)


def bedenkentraeger(gruen=False):
    """Wie im CI; die Sorgenwolke regnet auch im flächigen Stil."""
    s = ""
    s += flaeche("M-26,0 C-30,-4 -26,-9 -16,-9 C-8,-9 -6,-4 -8,0 Z") + flaeche("M8,0 C6,-4 8,-9 16,-9 C26,-9 30,-4 26,0 Z")
    # Anmerkung 10:05: ohne den linken Arm; am erhobenen Arm Faust mit großem Zeigefinger (wie verfeinert)
    hand = (roehre("M22,-24 C28,-30 30,-40 28,-50", 6) + roehre("M29.5,-58 L30.5,-69", 3.5)
            + flaeche("M23,-52 C23,-56 25,-58.5 29,-58.5 C32,-58.5 34,-56.5 34,-52 C34,-48.5 32,-47 29,-47 "
                      "C25.5,-47 23,-48.5 23,-52 Z"))
    # Anmerkung 14:11: ohne den Strich über der Faust (flächig ein weißer Strich am Finger)
    s += regt("arm", hand, drehen=(22, -24, 14))
    s += flaeche("M-28,-10 C-34,-24 -30,-46 -16,-52 C-8,-56 8,-56 16,-52 C30,-46 34,-24 28,-10 "
                 "C20,-3 -20,-3 -28,-10 Z", SIG if gruen else FL)
    s += kreis(-11, -54, 9.5) + kreis(11, -54, 9.5)
    s += glubsch(-11, -55, 7, 0.2, 0.3, 0.5) + glubsch(11, -55, 7, -0.2, 0.3, 0.5)
    s += wechsel(linie("M-19,-67 C-15,-70 -9,-69 -4,-65 M4,-65 C9,-69 15,-70 19,-67", 2.0)
                 + linie("M-14,-34 C-8,-38 -4,-34 0,-36 C4,-38 8,-34 14,-36", 2.0), ruhig(0, -36, 8))
    s += zeichen(wolke_mit_regen(0, -84))
    return s, (-34, -104, 38, 2)


def angsthase(gruen=False):
    """Wie im CI, ohne Arme und ohne die Zitterstriche neben dem Kopf (Anmerkung 16:18)."""
    s = ""
    s += regt("ohr_l", flaeche("M-9,-60 C-14,-74 -16,-94 -11,-104 C-6,-104 -3,-90 -3,-62 Z")
              + linie("M-10,-70 C-11,-80 -11,-90 -10,-96", 1.6), drehen=(-6, -61, -12))
    s += regt("ohr_r", flaeche("M9,-60 C14,-74 16,-94 11,-104 C6,-104 3,-90 3,-62 Z")
              + linie("M10,-70 C11,-80 11,-90 10,-96", 1.6), drehen=(6, -61, 12))
    s += flaeche("M-16,0 C-20,-4 -16,-8 -8,-8 C-2,-8 -1,-4 -3,0 Z") + flaeche("M3,0 C1,-4 2,-8 8,-8 C16,-8 20,-4 16,0 Z")
    s += flaeche("M-14,-6 C-17,-16 -14,-30 0,-31 C14,-30 17,-16 14,-6 C10,-2 -10,-2 -14,-6 Z", SIG if gruen else FL)
    # Anmerkung 10:05: ohne Arme
    s += kreis(0, -48, 17)
    s += glubsch(-7, -52, 7.5, 0, 0, 0.3) + glubsch(7, -52, 7.5, 0, 0, 0.3)
    s += punkt(0, -43.5, 1.6)
    s += wechsel(linie("M-6,-39 C-4,-41 -2,-37 0,-39 C2,-41 4,-37 6,-39", 1.8)
                 + eckig(-3, -38.5, 3, 4, FL, 1.5) + eckig(0, -38.5, 3, 4, FL, 1.5), ruhig(0, -39.5, 4.5))
    # Anmerkung 16:18: ohne die Zitterlinien neben dem Kopf
    s += gruppe("weg", zeichen(linie("M-26,-56 C-24,-54 -28,-50 -26,-48 M26,-56 C28,-54 24,-50 26,-48", 1.8)))
    return s, (-30, -106, 30, 2)


def eule(gruen=False):
    """Wie im CI; Anmerkung 11:17: im flächigen Stil hat der Doktorhut einen weißen Umriss (Marke weisskontur)."""
    s = ""
    s += zehen(-8) + zehen(8)
    s += flaeche("M-22,-50 C-26,-60 -24,-68 -17,-71 C-15,-64 -12,-59 -9,-57")
    s += flaeche("M22,-50 C26,-60 24,-68 17,-71 C15,-64 12,-59 9,-57")
    s += flaeche("M-24,-34 C-32,-30 -32,-16 -26,-10 C-23,-16 -22,-24 -22,-30")
    s += regt("finger", flaeche("M24,-32 C32,-40 36,-56 33,-68 C28,-66 25,-54 22,-44"), drehen=(23, -36, 14))
    s += flaeche("M0,-64 C19,-64 27,-46 27,-30 C27,-13 15,-4 0,-4 C-15,-4 -27,-13 -27,-30 "
                 "C-27,-46 -19,-64 0,-64 Z", SIG if gruen else FL)
    for ex in (-10.5, 10.5):
        s += glubsch(ex, -40, 9.5, 0.3, -0.75, 0.48) + lid(ex, -40, 9.5, -0.35)
    s += rahmen(-21.5, -51, 22, 21) + rahmen(-0.5, -51, 22, 21)
    s += f'<path d="M-4,-29 L4,-29 L0,-22 Z" fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    hut = (eckig(-11, -68, 22, 7) +
           f'<path d="M-24,-69 L0,-77 L24,-69 L0,-61 Z" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>'
           )
    s += f'<g transform="rotate(-9 0 -66)">{gruppe("weisskontur", hut)}</g>'
    return s, (-34, -82, 37, 2)


def schatzdrache(gruen=False):
    """Wie im CI; Anmerkung 11:18: im flächigen Stil einige weiße Linien: Truhe, Deckel und Schloss mit weißem
    Umriss (Marke weisskontur); der Schwanz ohne weißen Rand hinter der Truhe (Anmerkung 17:14)."""
    s = ""
    s += regt("fluegel_l", flaeche("M-16,-56 C-26,-66 -36,-76 -46,-82 C-46,-74 -44,-69 -40,-66 C-36,-66 -34,-62 -32,-59 "
                                   "C-28,-59 -24,-55 -22,-51 Z"), drehen=(-18, -54, -12))
    s += regt("fluegel_r", flaeche("M16,-56 C26,-66 36,-76 46,-82 C46,-74 44,-69 40,-66 C36,-66 34,-62 32,-59 "
                                   "C28,-59 24,-55 22,-51 Z"), drehen=(18, -54, 12))
    s += roehre("M24,-26 C42,-26 46,-8 34,-4 C26,-2 16,-3 8,-4", 6)
    s += gruppe("weisskontur", eckig(-30, -34, 60, 32, SIG if gruen else FL) + eckig(-32, -46, 64, 12))
    d = "M34,-4 C26,-2 16,-3 8,-4"
    # Anmerkung 17:14 („Kontur des Schwanzes. Löschen.“): kein weißer Rand mehr; der Schwanz läuft hinter der
    # Truhe (die Röhre oben reicht schon bis dorthin), Rand und Pfeil vor der Truhe tragen die Marke weg
    s += gruppe("weg", gruppe("weiss", f'<path d="{d}" fill="none" stroke="{FL}" stroke-width="{f(6 + 2 * UMRISS)}" stroke-linecap="round"/>'
                                       f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'))
    s += gruppe("weg", gruppe("weisskontur", f'<path d="M8,-9 L-1,-4 L8,1 Z" fill="{FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="round"/>'))
    s += f'<path d="M-3,-36 L-3,-41 L3,-41 L3,-36" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linejoin="miter"/>'
    s += gruppe("weisskontur", eckig(-5.5, -36, 11, 9, FL, 2.2))
    s += flaeche("M-12,-80 C-16,-86 -16,-92 -12,-95 C-9,-90 -7,-86 -6,-82")
    s += flaeche("M12,-80 C16,-86 16,-92 12,-95 C9,-90 7,-86 6,-82")
    s += flaeche("M-21,-62 C-22,-76 -12,-85 0,-85 C12,-85 22,-76 21,-62 C21,-52 12,-46 0,-46 C-12,-46 -21,-52 -21,-62 Z")
    s += roehre("M-18,-54 C-28,-52 -32,-48 -30,-42", 6) + roehre("M18,-54 C28,-52 32,-48 30,-42", 6)
    # Anmerkung 11:20: Krallen in Weiß, je drei über der Deckelkante (Marke weiss)
    krallen = ""
    for sx in (-1, 1):
        for dx in (-2.6, 0, 2.6):
            x = sx * 30 + dx
            krallen += (f'<path d="M{f(x - 1.5)},-38.6 L{f(x + sx * 0.4)},-32.6 L{f(x + 1.5)},-38.6 Z" fill="{FL}" stroke="{INK}" '
                        f'stroke-width="1.2" stroke-linejoin="round"/>')
    s += gruppe("weiss", krallen)
    for ex in (-8, 8):
        s += glubsch(ex, -68, 7.5, 0.9, 0.3, 0.5) + lid(ex, -68, 7.5, 0.15)
    s += pupille(-3, -58, 1.1) + pupille(3, -58, 1.1)
    s += linie("M-10,-53 C-4,-50 4,-50 10,-53", 2.0)
    # Anmerkung 11:20: ohne den Zahn am Mundwinkel
    return s, (-48, -98, 48, 2)


def ideenvogel(gruen=False):
    """Wie im CI, ohne den Blitz über dem Kopf (Anmerkung 16:18; vorher 11:30 nur ohne kräftige Unterlage)."""
    s = ""
    s += linie("M-6,-30 L-8,-3 M6,-30 L8,-3", UMRISS) + zehen(-8, 2, 2.0) + zehen(8, 2, 2.0)
    s += regt("fluegel_l", flaeche("M-14,-50 C-24,-56 -32,-68 -30,-76 C-24,-72 -18,-64 -12,-58 Z"),
              drehen=(-13, -54, -30))
    s += regt("fluegel_r", flaeche("M14,-50 C24,-56 32,-68 30,-76 C24,-72 18,-64 12,-58 Z"), drehen=(13, -54, 30))
    s += flaeche("M0,-60 C12,-60 18,-50 18,-42 C18,-33 10,-28 0,-28 C-10,-28 -18,-33 -18,-42 "
                 "C-18,-50 -12,-60 0,-60 Z")
    for x, h in ((-7, 14), (0, 18), (7, 14)):
        s += flaeche(f"M{f(x - 2.5)},-90 C{f(x - 3)},{f(-92 - h * 0.6)} {f(x - 1)},{f(-90 - h)} {f(x)},{f(-90 - h)} "
                     f"C{f(x + 1)},{f(-90 - h)} {f(x + 3)},{f(-92 - h * 0.6)} {f(x + 2.5)},-90 Z")
    s += kreis(0, -74, 19)
    s += glubsch(-8, -77, 8.5, 0.2, -0.75, 0.42) + glubsch(8, -77, 8.5, 0.2, -0.75, 0.42)
    s += f'<path d="M-4,-65 L4,-65 L0,-60 Z" fill="{INK}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>'
    s += wechsel(f'<path d="M-3,-58 L3,-58 L0,-54 Z" fill="{FL}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/>')
    blitz = (f'<path d="M24,-124 L34,-124 L28,-112 L35,-112 L20,-94 L24,-107 L18,-107 Z" '
             f'fill="{SIG if gruen else FL}" stroke="{INK}" stroke-width="{UMRISS}" stroke-linejoin="miter"/>')
    # Anmerkung 16:18: Blitz ganz entfernt (Marke weg: die Form bleibt für die Nummern der Modelle, gezeichnet
    # wird sie nicht)
    s += gruppe("weg", blitz)
    return s, (-34, -126, 38, 2)


def datenhamster_ohne_arme(gruen=False):
    """Wie im CI, ohne die zwei Ärmchen vor dem Bauch (Anmerkung 13:46: Umriss allein)."""
    s = ""
    s += flaeche("M-12,0 C-14,-4 -10,-7 -6,-7 C-2,-7 0,-4 -1,0 Z") + flaeche("M1,0 C0,-4 2,-7 6,-7 C10,-7 14,-4 12,0 Z")
    s += flaeche("M-13,-5 C-16,-13 -13,-24 0,-25 C13,-24 16,-13 13,-5 C9,-2 -9,-2 -13,-5 Z",
                 SIG if gruen else FL)
    s += kreis(-12, -60, 5.5) + kreis(12, -60, 5.5)
    s += kreis(-12, -60, 2.4, FL, FEIN) + kreis(12, -60, 2.4, FL, FEIN)
    s += flaeche("M0,-64 C10,-64 16,-58 17,-50 C30,-48 37,-40 35,-31 C33,-22 22,-19 13,-23 "
                 "C7,-19 -7,-19 -13,-23 C-22,-19 -33,-22 -35,-31 C-37,-40 -30,-48 -17,-50 C-16,-58 -10,-64 0,-64 Z")
    akten = ""
    for x, y, w, h, rot in ((-9, -34, 9, 12, -18), (0, -35, 10, 12, 14)):
        akten += f'<g transform="rotate({rot} {f(x + w / 2)} {f(y + h / 2)})">{eckig(x, y, w, h, FL, 2.0)}' \
             f'<path d="M{f(x + 2)},{f(y + 3.5)} L{f(x + w - 2)},{f(y + 3.5)} M{f(x + 2)},{f(y + 6.5)} L{f(x + w - 3)},{f(y + 6.5)}" stroke="{INK}" stroke-width="1.2"/></g>'
    s += regt("akten", akten, schieben=(0, 2.2))
    s += glubsch(-7, -51, 6.8, -0.85, 0.1, 0.52) + glubsch(7, -51, 6.8, -0.85, 0.1, 0.52)
    s += linie("M-12,-59.5 C-9,-58 -6,-58 -3,-59 M3,-59 C6,-58 9,-58 12,-59.5", 1.6)
    s += pupille(0, -41.5, 1.7)
    return s, (-38, -68, 38, 2)


def erdmaennchen(gruen=False):
    """Wie im CI, ohne die Kiste (Anmerkung 16:18: „bringt nichts“): die Kiste trägt die Marke weg, das
    Erdmännchen steht mit Füßen und Schwanz auf dem Boden (alles 8 tiefer)."""
    s = ""
    s += gruppe("weg", eckig(-18, -8, 36, 8))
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
    return f'<g transform="translate(0 8)">{s}</g>', (-27, -89, 22, 2)
