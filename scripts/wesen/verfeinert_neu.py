"""Geänderte verfeinerte Zeichnungen (aus verfeinert.py) für die Fassungen.

Wird von fassungen.py im Namensraum von verfeinert.py ausgeführt (F, L, glied, kurve, zotteln, feder …).
Jede Funktion ist eine Kopie aus verfeinert.py mit den Anmerkungen des Auftraggebers vom 18.12.2026;
die geänderten Stellen sind mit „Anmerkung“ bezeichnet.
"""
import math
import re


def weg(svg):
    """Marke weg (Anmerkung 16:18): die Form bleibt in der Zeichnung (Nummern der Modelle gleich), gezeichnet
    wird sie nicht."""
    return f'<g data-weg="1">{svg}</g>' if svg else ""


def schnecke(gruen=False):
    """Langsamkeit: gähnt unter einem schiefen Aktenturm, Fuß mit gewelltem Saum, Fühler laufen spitz zu."""
    s = ""
    s += linie("M-220,-0.5 L-56,-0.5", 1.5)
    body = SIG if gruen else FL
    s += regt("fuehler_l", F(glied(kurve([((31, -46), (26, -56), (29, -64), (24, -72))], 6), 5.5, 3)), drehen=(31, -46, -9))
    s += regt("fuehler_r", F(glied(kurve([((46, -46), (52, -54), (50, -62), (58, -68))], 6), 5.5, 3)), drehen=(46, -46, 9))
    s += F([(-56, 0, "e"), (-54, -5), (-42, -8.5), (-20, -9), (0, -9), (12, -10.5), (17, -17), (19, -29), (22, -41), (29, -49),
            (38, -51.5), (48, -48.5), (55, -40), (57, -27), (55, -13), (50, -4), (46, 0, "e"), (36, 1.2), (26, -0.6),
            (16, 1.2), (6, -0.6), (-4, 1.2), (-14, -0.6), (-24, 1.2), (-34, -0.6), (-44, 1.2)], body)
    # Anmerkung: die zwei Striche neben dem Mund (Halsfalten) entfallen
    for ex, ey, teil, bx, grad in ((23, -78, "fuehler_l", 31, -9), (59, -74, "fuehler_r", 46, 9)):
        s += regt(teil, glubsch(ex, ey, 9, 0, 0.55, 0.5) + lid(ex, ey, 9, 0.35), drehen=(bx, -46, grad))
    s += wechsel(f'<ellipse cx="38" cy="-25" rx="6.5" ry="9" fill="{FL}" stroke="{INK}" stroke-width="2.2"/>'
                 + F([(33.5, -19.5), (38, -22.5), (42.5, -19.5), (38, -17.2)], FL, 1.5)
                 + linie("M29,-38 C31,-39.5 34,-39.5 36,-38 M40,-38 C42,-39.5 45,-39.5 47,-38", 1.8), ruhig(38, -28, 6))
    s += zeichen(linie("M68,-96 L77,-96 L68,-87 L77,-87", 2.2))
    x, y = -44, -8
    for i, (w, dx, rot) in enumerate([(52, 0, 0), (48, 3, -1), (54, -2, 0), (46, 4, 1), (50, 2, 0),
                                      (44, 6, -1), (48, 5, 0), (42, 9, 2), (44, 10, 4), (38, 13, 8)]):
        y -= 10
        g = ""
        if i in (1, 4, 7):
            g += eckig(x + dx + w - 14, y - 3, 9, 3.5, FL, 1.6)
        g += eckig(x + dx, y, w, 10)
        g += (f'<path d="M{f(x + dx + 4)},{f(y + 5)} L{f(x + dx + w * 0.45)},{f(y + 5)}" stroke="{INK}" stroke-width="1.5"/>')
        if i in (0, 3, 6, 9):
            g += f'<path d="M{f(x + dx + w - 7)},{f(y)} L{f(x + dx + w - 7)},{f(y + 10)}" stroke="{INK}" stroke-width="1.5"/>'
        s += f'<g transform="rotate({rot} {f(x + dx + w / 2)} {f(y + 5)})">{g}</g>'
    return s, (-222, -116, 80, 3)


def papagei(gruen=False):
    """Nachplappern: kreischt mit offenem Hakenschnabel, Federschopf aus vier Federn, Flügel mit Schwungfedern."""
    unten = ""
    for x in (-7, 7):
        unten += linie(f"M{f(x)},-12 L{f(x)},-4", UMRISS)
        unten += linie(f"M{f(x - 5)},0 L{f(x)},-4 L{f(x + 5)},0 M{f(x - 2)},0.5 L{f(x)},-4 L{f(x + 2)},0.5", 2.0)
    s = ""
    # Anmerkung: keine ganz dünnen Linien (Federkiele, Schwungfedern, Glanz am Schnabel)
    for x, g_, l, b in ((-4, -40, 20, 7), (6, 52, 15, 6), (0, -10, 27, 8), (4, 20, 23, 7.5)):
        s += feder(x, -77, g_, l, b, schaft=False)
    for sx in (-1, 1):
        p = lambda x, y, *e: (sx * x, y) + e
        fl = [p(25, -59, "e"), p(36, -67), p(46, -71), p(55, -69, "e"), p(52, -64.5, "e"), p(60, -61, "e"), p(54, -56, "e"),
              p(60, -50, "e"), p(53, -47, "e"), p(56, -40, "e"), p(48, -40.5, "e"), p(48, -34, "e"), p(40, -36), p(29, -37, "e")]
        s += F(fl if sx > 0 else fl[::-1])
    s += flaeche("M0,-80 C20,-80 30,-62 30,-44 C30,-22 18,-10 0,-10 C-18,-10 -30,-22 -30,-44 "
                 "C-30,-62 -20,-80 0,-80 Z", SIG if gruen else FL)
    s += glubsch(-12, -61, 8, -0.2, -0.3, 0.36) + glubsch(12, -61, 8, 0.2, -0.3, 0.36)
    # Anmerkung 09:41: Unterschnabel als schmaler Keil in Tinte unter dem Haken, abgesetzt, ohne Zunge
    s += wechsel(tinte(form([(-7.4, -42.6, "e"), (-3.4, -38.2), (1.2, -36.4), (4.6, -34.8, "e"), (1.4, -32.4), (-3.2, -34.2),
                             (-6.4, -38.6)])))
    s += tinte(form([(-8, -45), (-7.5, -51.5), (0, -54.5), (8, -52), (11.5, -45), (10.5, -37), (6.5, -31, "e"), (6, -36.5),
                     (3, -41.5), (-3, -43.5)]))
    s += zeichen(WS.ausruf(42, -82))
    return unten + regt("oben", s, schieben=(0, 4)), (-62, -108, 62, 2)


def strauss(gruen=False):
    """Verdrängen: Kopf steckt im Boden. Kräftige Schenkel, dünne Läufe, zwei Zehen, flauschiges Gefieder."""
    s = ""
    for x0, xk, xf in ((-22, -27, -24), (-10, -8, -12)):
        s += F(glied(kurve([((x0, -48), (x0 - 2, -40), (xk - 1, -32), (xk, -26))], 5), 9, 4.5, bauch=0.15))
        s += linie(f"M{f(xk)},-26 L{f(xf)},-4", 3.0) + kreis(xk, -26, 3.2)
        s += F([(xf - 7, 0, "e"), (xf - 6, -2.5), (xf - 1, -4.5), (xf + 3, -3.5), (xf + 5.5, -1.5), (xf + 6.5, 0, "e")], FL, 2.2)
        s += L([(xf + 1, -3.5), (xf + 1.5, 0)], 1.3)
    s += F(glied(kurve([((-2, -62), (12, -84), (30, -74), (30, -6))], 10), 9, 5, bauch=0.05))
    s += F([(14, 0, "e"), (17, -5), (24, -7.5), (34, -7.5), (41, -5), (46, 0, "e")])
    s += pupille(9, -2, 0.9) + pupille(50, -2.5, 0.8) + pupille(53, -1, 0.8) + pupille(6.5, -1, 0.7)
    po = ""
    for x, y, g_, l in ((-38, -64, -62, 17), (-36, -70, -38, 19), (-30, -72, -14, 16)):
        po += feder(x, y, g_, l, 11, schaft=False)
    po += F(zotteln(oval(-16, -58, 25, 16, 13), 4, lehne=0.3, seed=31), SIG if gruen else FL)
    # Anmerkung: keine Fellstriche auf dem Bauch
    s += regt("po", po, drehen=(-6, -48, 6))
    return s, (-58, -92, 56, 2)


def faultier(gruen=False):
    """Aufschieben: hängt an der Fristenleiste, lange Sichelkrallen über der Kante, zotteliges Fell, Augenmaske."""
    s = ""
    s += eckig(-40, -112, 80, 11)
    for i in range(1, 8):
        s += f'<path d="M{f(-40 + i * 10)},-112 L{f(-40 + i * 10)},-101" stroke="{INK}" stroke-width="1.4"/>'
    leiste, s = s, ""
    for sx in (-1, 1):
        arm = kurve([((sx * 12, -64), (sx * 17, -80), (sx * 19, -94), (sx * 16, -105))], 5)
        s += F(zotteln(glied(arm, 10, 7.5), 2.6, lehne=-0.25, seed=40 + sx))
        bein = kurve([((sx * 9, -28), (sx * 11, -20), (sx * 13, -14), (sx * (12 + 3 * (sx > 0)), -8))], 5)
        s += F(zotteln(glied(bein, 9, 7), 2.2, lehne=0.25, seed=44 + sx))
        bx = sx * (12 + 3 * (sx > 0))
        for k in (-2, 2):
            s += F([(bx + k - 1.5, -6, "e"), (bx + k - 1.8, -1.5), (bx + k + 0.5, 1.5, "e"), (bx + k + 0.2, -2), (bx + k + 1.6, -6, "e")], FL, 1.6)
    s += F(zotteln(oval(0, -44, 21, 22, 14), 3.2, lehne=0.3, seed=47), SIG if gruen else FL)
    # Anmerkung: keine Fellstriche auf dem Bauch
    s += F(zotteln(oval(0, -67, 20, 17, 12), 2.6, lehne=0.3, seed=48, varianz=0.25))
    s += F([(0, -78), (9, -77), (15, -72), (16, -64), (12, -56), (0, -53), (-12, -56), (-16, -64), (-15, -72), (-9, -77)], FL, FEIN)
    for sx in (-1, 1):
        s += F([(sx * 3, -72), (sx * 9, -74), (sx * 13.5, -70), (sx * 15, -62), (sx * 12.5, -60), (sx * 9, -64), (sx * 3.5, -66)][::sx], FL, 1.5)
    for ex in (-7.5, 7.5):
        s += glubsch(ex, -69, 4.8, 0, 0.4, 0.55) + lid(ex, -69, 4.8, 0.35)
    s += tinte(form([(-2.5, -62.5), (2.5, -62.5), (1, -60), (-1, -60)]))
    s += linie("M-7,-58.5 C-3.5,-55.5 3.5,-55.5 7,-58.5", 2.0)
    krallen = ""
    for sx in (-1, 1):
        for k in (-3.2, 0, 3.2):
            x0 = sx * 16 + k
            krallen += F([(x0 - 1.4, -104, "e"), (x0 - 2.2, -110.5), (x0 + 0.2, -115.5), (x0 + 3.2, -114.2, "e"), (x0 + 1.4, -112.6),
                          (x0 + 0.8, -108.5), (x0 + 1.4, -104, "e")], FL, 1.8)
    return leiste + regt("koerper", s + krallen, drehen=(0, -106, 4)), (-42, -118, 42, 2)


def chamaeleon(gruen=False):
    """Anpassung: Helmkopf, Drehaugen in Kegeln, Rückenkamm, Zangenfüße, eingerollter Schwanz."""
    s = ""
    schwanz = kurve([((-24, -24), (-38, -22), (-48, -10), (-43, -3)), ((-43, -3), (-39, 2), (-31, -1), (-32, -7)),
                     ((-32, -7), (-33, -11), (-38, -10), (-37, -6))], 8)
    s += F(glied(schwanz, 9, 1.5, spitz=True))
    for x0, xm, xf in ((-12, -17, -15), (8, 13, 11)):
        s += F(glied(kurve([((x0, -21), (xm, -17), (xm, -11), (xf, -6))], 5), 6.5, 4.2))
        s += F([(xf - 1, -6, "e"), (xf - 5, -3), (xf - 6, 0), (xf - 3, 0.8), (xf, -2.5, "e"), (xf + 3, 0.8), (xf + 6, 0), (xf + 5, -3),
                (xf + 1, -6, "e")], FL, 2.2)
    s += F(zacken(kurve([((-29, -26), (-24, -38), (-12, -47), (3, -47))], 7), 2.8, seite=-1, seed=61) + [(-2, -40, "e"), (-24, -24, "e")], FL, 2.0)
    s += flaeche("M-30,-23 C-27,-37 -14,-47 2,-47 C12,-47 18,-40 18,-30 C18,-22 10,-18 2,-18 "
                 "C-10,-18 -22,-16 -30,-23 Z", SIG if gruen else FL)
    # Anmerkung: keine Striche auf dem Bauch
    s += flaeche("M6,-40 C3,-54 7,-68 13,-76 C24,-72 40,-62 45,-49 C48,-39 39,-32 27,-32 "
                 "C16,-32 8,-34 6,-40 Z")
    # Anmerkung 09:45: ohne den Strich am Helmkopf
    s += glubsch(22, -56, 7.5, -0.7, -0.6, 0.45, blick=("auge_l", 0.75, 0.55))
    s += glubsch(35, -51, 8.5, 0.75, 0.5, 0.45, blick=("auge_r", -0.7, -0.65))
    s += linie("M16,-39 C22,-36 32,-36 39,-40 C42,-42 44,-41 45,-39", 2.0)
    return s, (-52, -80, 50, 2)


def bedenkentraeger(gruen=False):
    """Bedenken: Kröte mit Warzen und Augenhöckern, hebt den Zeigefinger zum Aber, Schwimmfüße, Sorgenwolke."""
    s = ""
    for sx in (-1, 1):
        x = sx * 17
        s += F([(x - 10, 0, "e"), (x - 11, -3), (x - 6, -8), (x, -9.5), (x + 6, -8), (x + 11, -3), (x + 10, 0, "e"), (x + 6, 1.2),
                (x + 3, -1, "e"), (x, 1.4), (x - 3, -1, "e"), (x - 6, 1.2)])
    # Anmerkung 09:44: ohne den linken Arm; Zeigefinger größer (länger, breiter), Knöchellinie 1,5
    k = 1.25   # Hand um das Handgelenk (29, -45) vergrößert, Strichstärken bleiben
    h = lambda pts: [(29 + (p[0] - 29) * k, -45 + (p[1] + 45) * k) + tuple(p[2:]) for p in pts]
    finger = (F(glied(kurve([((22, -24), (28, -30), (30, -38), (29, -45))], 5), 7, 5.5))
              + F(h([(25, -47), (26, -51), (30, -52), (33, -50), (33.5, -46), (31, -43), (27, -43)]))
              + F(glied(kurve([tuple(h([(30, -50), (30.3, -53), (30.6, -56), (31, -59)]))], 5), 4.4 * k, 3.9 * k))
              + L(h([(26, -47.5), (31, -47)]), 1.5))
    s += regt("arm", finger, drehen=(22, -24, 14))
    s += flaeche("M-28,-10 C-34,-24 -30,-46 -16,-52 C-8,-56 8,-56 16,-52 C30,-46 34,-24 28,-10 "
                 "C20,-3 -20,-3 -28,-10 Z", SIG if gruen else FL)
    # Anmerkung: keine Kreise (Warzen) auf dem Bauch
    s += kreis(-11, -54, 9.5) + kreis(11, -54, 9.5)
    # Anmerkung 09:44: ohne die Kreise an den Wangen (Ohrdrüsen)
    s += glubsch(-11, -55, 7, 0.2, 0.3, 0.5) + glubsch(11, -55, 7, -0.2, 0.3, 0.5)
    s += pupille(-3, -43, 1.0) + pupille(3, -43, 1.0)
    s += wechsel(linie("M-19,-67 C-15,-70 -9,-69 -4,-65 M4,-65 C9,-69 15,-70 19,-67", 2.0)
                 + linie("M-16,-34 C-9,-38 -4,-33 0,-35.5 C4,-38 9,-33 16,-35", 2.0), ruhig(0, -36, 8))
    s += zeichen(WS.wolke(0, -84))
    return s, (-34, -104, 36, 2)


def sturer_bock(gruen=False):
    """Sturheit. Anmerkung 16:18: ein Widder auf vier Beinen (von vorn: Vorderbeine vor dem Wollkörper,
    Hinterbeine weiter außen dahinter; im Modell ist der Körper lang, im Profil steht er wie ein Widder),
    übertrieben große Schneckenhörner, große Augen mit zornigen Brauen, ein freundlicher Mund."""
    s = ""
    # Hinterbeine (weiter außen, hinter dem Körper) und Vorderbeine, je mit gespaltenem Huf
    for x in (-14.5, 14.5, -6, 6):
        bein = glied([(x, -17), (x * 1.02, -9), (x * 1.04, -3.5)], 5.2, 4.4)
        s += F(bein)
        s += F([(x - 3.2, 0, "e"), (x - 3, -3.6), (x + 3, -3.6), (x + 3.2, 0, "e"), (x + 0.6, 0, "e"), (x, -2.2, "e"), (x - 0.6, 0, "e")],
               INK if False else FL, 2.0)
        if abs(x) > 10:
            koerper_hinten = s
    hinten, s = s[:len(koerper_hinten)], s[len(koerper_hinten):]
    wolle = F(zotteln(oval(0, -28, 19, 12.5, 16), 2.3, lehne=0.3, seed=121, varianz=0.22), SIG if gruen else FL)
    koerper = hinten + wolle + s
    k = ""
    # übertrieben große Schneckenhörner, die sich um die Ohren legen
    for sx in (-1, 1):
        horn = kurve([((sx * 5, -62), (sx * 12, -73), (sx * 30, -74), (sx * 35, -60)),
                      ((sx * 35, -60), (sx * 38, -47), (sx * 27, -38), (sx * 20, -45)),
                      ((sx * 20, -45), (sx * 15, -51), (sx * 22, -58), (sx * 26, -52))], 8)
        k += F(glied(horn, 9.5, 3.2))
    # Ohren waagerecht unter den Hörnern
    for sx in (-1, 1):
        k += F([(sx * 10, -52.5, "e"), (sx * 16, -55), (sx * 21, -52.5, "e"), (sx * 16, -49.5), (sx * 10.5, -49.5, "e")][::sx])
    # Kopf: lang, unten schmaler zur Schnauze
    k += F([(0, -64), (8.5, -62), (12.5, -55), (12.5, -48), (9.5, -40.5), (7.5, -35), (4, -31.5), (0, -31), (-4, -31.5),
            (-7.5, -35), (-9.5, -40.5), (-12.5, -48), (-12.5, -55), (-8.5, -62)])
    # Stirnlocke aus drei Wollbögen zwischen den Hörnern
    k += L([(-6, -62.5, "e"), (-4, -65.5), (-1.5, -62.8, "e")], 1.6) + L([(-1.5, -63.2, "e"), (0.5, -66.2), (2.5, -63.2, "e")], 1.6) \
        + L([(2.5, -62.8, "e"), (4.5, -65.5), (6.5, -62.5, "e")], 1.6)
    # große Augen, Brauen zornig zur Mitte gesenkt (im Wechsel; davor gerade)
    k += glubsch(-5.6, -51.5, 5.6, 0.15, 0.2, 0.52) + glubsch(5.6, -51.5, 5.6, -0.15, 0.2, 0.52)
    k += wechsel(L([(-11.5, -60.5, "e"), (-6, -59), (-1.5, -56.8, "e")], 2.2) + L([(1.5, -56.8, "e"), (6, -59), (11.5, -60.5, "e")], 2.2),
                 L([(-10.5, -59.5, "e"), (-5.5, -60.5), (-1.5, -59.5, "e")], 2.0) + L([(1.5, -59.5, "e"), (5.5, -60.5), (10.5, -59.5, "e")], 2.0))
    # Nüstern und ein kleines, freundliches Lächeln
    k += L([(-3.6, -40), (-2.2, -38.2)], 1.6) + L([(3.6, -40), (2.2, -38.2)], 1.6)
    k += wechsel(L([(-4.2, -35.2, "e"), (0, -33.4), (4.2, -35.2, "e")], 1.8), ruhig(0, -34.6, 4))
    return koerper + regt("kopf", k, schieben=(0, 4)), (-40, -78, 40, 2)


def _groesser(svg, cx, cy, k):
    """Teil um (cx, cy) um k vergrößern; Strichstärken bleiben, wie sie gezeichnet sind."""
    svg = re.sub(r'stroke-width="([\d.]+)"', lambda m: f'stroke-width="{f(float(m.group(1)) / k)}"', svg)
    return f'<g transform="translate({f(cx)} {f(cy)}) scale({f(k)}) translate({f(-cx)} {f(-cy)})">{svg}</g>'


def _innen(a, b, rand_, abstand):
    """Stück der Strecke a–b, das im Vieleck rand_ liegt und mindestens abstand vom Rand hält (längstes Stück)."""
    def drin(p):
        x, y = p
        c = False
        for (x1, y1), (x2, y2) in zip(rand_, rand_[1:] + rand_[:1]):
            if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
                c = not c
        if not c:
            return False
        for (x1, y1), (x2, y2) in zip(rand_, rand_[1:] + rand_[:1]):
            dx, dy = x2 - x1, y2 - y1
            t = max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)))
            if math.hypot(x - x1 - t * dx, y - y1 - t * dy) < abstand:
                return False
        return True
    n = 200
    pts = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
    best, cur = [], []
    for p in pts:
        if drin(p):
            cur.append(p)
            if len(cur) > len(best):
                best = list(cur)
        else:
            cur = []
    return [best[0], best[-1]] if len(best) > 1 else [a, a]


def _faeustling(x, y, grad):
    """Schlichte Pfote: ein Ballen vom Gelenk (x, y) in Richtung grad (0 = nach unten); dazu zwei Fingerlinien
    als weg, damit die Formen gezählt bleiben wie bei pfote(…, n=3)."""
    pts = [(-3.2, 0, "e"), (-3.6, 2.6), (-2.4, 5.2), (0, 6), (2.4, 5.2), (3.6, 2.6), (3.2, 0, "e")]
    w = math.radians(grad)
    dreh_ = [(x + px * math.cos(w) - py * math.sin(w), y + px * math.sin(w) + py * math.cos(w)) + tuple(r)
             for px, py, *r in pts]
    return F(dreh_) + weg(L([(x, y), (x, y + 0.1)], 1.0)) + weg(L([(x, y), (x, y + 0.1)], 1.0))


def biber(gruen=False):
    """Fleiß: trägt einen Stock, Kelle mit Schuppenmuster. Anmerkung 09:46: ohne Bauhelm, Kopf größer,
    ohne den Stapel rechts (Stämme und Zweig). 16:18: vereinfacht (ohne Flicken und Backen, kürzere
    Schnurrhaare), Ohren höher."""
    s = ""
    rand_ = [(-10, -12), (-22, -9.5), (-38, -10), (-48, -16), (-50, -24), (-44, -30), (-33, -29), (-22, -24), (-10, -18)]
    kelle = F([(-10, -12, "e"), (-22, -9.5), (-38, -10), (-48, -16), (-50, -24), (-44, -30), (-33, -29), (-22, -24), (-10, -18, "e")])
    # Anmerkung 16:18: das Schuppenmuster bleibt innerhalb der Kelle (vorher ragten Striche über den Rand)
    for k in range(4):
        x = -50 + k * 8
        kelle += L(_innen((x, -31), (x + 11, -7), rand_, 2.2), 1.2)
        kelle += L(_innen((x + 15, -31), (x + 4, -7), rand_, 2.2), 1.2) if k < 3 else ""
    s += regt("schwanz", kelle, drehen=(-11, -15, 16))
    s += zehenfuss(-7, 0, 12, 6, 4) + zehenfuss(7, 0, 12, 6, 4)
    s += F([(-17, -5), (-21, -17), (-17, -32), (0, -36), (17, -32), (21, -17), (17, -5), (8, -2), (-8, -2)], SIG if gruen else FL)
    s += weg(flicken([(-12, -12, 15), (13, -26, -15)], 2.4))   # Anmerkung 16:18: vereinfacht, ohne Flicken
    stock = f'<g transform="rotate(-24 0 -20)">{eckig(-22, -23, 44, 6, FL, 2.0)}<path d="M-18,-20 L-6,-20 M4,-20 L14,-20" stroke="{INK}" stroke-width="1.2"/></g>'
    s += stock
    # Anmerkung 16:18: Pfoten als schlichte Fäustlinge um den Stock (ohne Fingerlinien, die als weg bleiben)
    s += F(glied(kurve([((-14, -30), (-19, -27), (-19, -22), (-14, -17))], 5), 6, 5)) + _faeustling(-12.5, -16.5, -110)
    s += F(glied(kurve([((14, -30), (19, -31), (21, -27), (18, -24))], 5), 6, 5)) + _faeustling(17.5, -24, 110)
    # Anmerkung 16:18: Ohren höher am Kopf (im Profil sichtbar), ohne die gezackten Backen
    kopf = kreis(-12.5, -65.5, 5) + kreis(12.5, -65.5, 5) + kreis(-12.5, -65.5, 2.2, FL, 1.3) + kreis(12.5, -65.5, 2.2, FL, 1.3)
    for sx in (-1, 1):
        kopf += weg(F(zacken([(sx * 16, -56), (sx * 19, -50), (sx * 17, -43)], 3, seite=-sx, seed=90 + sx) + [(sx * 11, -50, "e")], FL, 2.0))
    kopf += kreis(0, -50, 18)
    kopf += F([(0, -49), (7, -47.5), (10, -42.5), (7, -38), (0, -37), (-7, -38), (-10, -42.5), (-7, -47.5)], FL, FEIN)
    kopf += glubsch(-7, -55, 6, 0.4, -0.2, 0.5) + glubsch(7, -55, 6, 0.4, -0.2, 0.5)
    kopf += tinte(form([(-3.6, -47), (3.6, -47), (2.2, -44), (0, -43.2), (-2.2, -44)]))
    kopf += linie("M-8,-41.5 C-4,-38.5 4,-38.5 8,-41.5", 1.8)
    kopf += eckig(-4, -40.5, 4, 6.5, FL, 1.8) + eckig(0, -40.5, 4, 6.5, FL, 1.8)
    for sx in (-1, 1):   # Anmerkung 16:18: Schnurrhaare kürzer, sie bleiben im Kopf
        kopf += linie(f"M{f(sx * 10)},-44 L{f(sx * 16)},-45.5 M{f(sx * 10)},-42.5 L{f(sx * 15.5)},-41.5", 1.0)
    s += _groesser(kopf, 0, -33, 1.25)
    return s, (-52, -78, 30, 2)


def hydra(gruen=False, zunge=True):
    """Nachwachsende Probleme: drei Hälse laufen zu, Köpfe mit Hörnchen; Mitte: Pflaster und ein neuer Kopf, staunend."""
    s = ""
    s += zehenfuss(-11, 0, 15, 8, 3, -1) + zehenfuss(11, 0, 15, 8, 3, 1)
    links, rechts, mitte_ = (-12, -34, -6), (12, -34, 6), (0, 4)
    s += regt("kopf_l", F(glied(kurve([((-12, -30), (-22, -46), (-30, -58), (-33, -72))], 8), 15, 9.5)), drehen=links)
    s += regt("kopf_r", F(glied(kurve([((12, -30), (22, -46), (30, -58), (33, -72))], 8), 15, 9.5)), drehen=rechts)
    s += regt("kopf_m", F(glied(kurve([((0, -36), (0, -44), (0, -50), (0, -58))], 6), 11, 8)), schieben=mitte_)
    # Anmerkung 13:47: ohne die Ärmchen (gezackte Lappen an den Seiten des Leibs)
    s += F([(-26, -10), (-29, -24), (-22, -37), (-10, -41), (0, -41.5), (10, -41), (22, -37), (29, -24), (26, -10), (14, -5.5),
            (0, -5), (-14, -5.5)], SIG if gruen else FL)

    def kopf(cx, cy, r):
        hoerner = ""
        for sx in (-1, 1):
            fl = [(cx + sx * r * 0.75, cy - r * 0.55, "e"), (cx + sx * r * 1.25, cy - r * 0.85, "e"), (cx + sx * r * 1.12, cy - r * 0.45),
                  (cx + sx * r * 1.38, cy - r * 0.3, "e"), (cx + sx * r * 1.1, cy - r * 0.05), (cx + sx * r * 1.28, cy + r * 0.25, "e"),
                  (cx + sx * r * 0.85, cy + r * 0.25, "e")]
            hoerner += F(fl, FL, 2.0) + L([(cx + sx * r * 0.9, cy - r * 0.35), (cx + sx * r * 1.15, cy - r * 0.6)], 1.2)
        form_ = [(0, -1), (0.6, -0.9), (0.97, -0.45), (1.02, 0.1), (0.88, 0.62), (0.48, 0.95), (0, 1.02)]
        pts = [(cx + x * r, cy + y * r) for x, y in form_]
        return hoerner + F(pts + spiegel([(x - cx, y) for x, y in pts])[1:-1] if False else pts + [(cx - (x - cx), y) for x, y in pts[::-1]][1:-1])

    s += regt("kopf_l", kopf(-34, -84, 17)
              + glubsch(-40, -88, 6.2, 0.5, 0.4) + glubsch(-28, -88, 6.2, -0.5, 0.4)
              + wechsel(linie("M-44,-77 C-39,-71 -29,-71 -24,-77", 2.2)
                        + (flaeche("M-33,-73 C-33,-66 -27,-66 -27,-73 Z", FL, 1.8) if zunge
                           else weg(flaeche("M-33,-73 C-33,-66 -27,-66 -27,-73 Z", FL, 1.8))),   # Anmerkung 16:18
                        ruhig(-34, -76, 6)), drehen=links)
    s += regt("kopf_r", kopf(34, -84, 17)
              + glubsch(28, -85, 6.2, -0.6, 0.5) + lid(28, -85, 6.2, 0.2)
              + glubsch(40, -85, 6.2, -0.6, 0.5) + lid(40, -85, 6.2, 0.2)
              + wechsel(linie("M28,-75 L40,-76", 2.2), ruhig(34, -76, 6)), drehen=rechts)
    # Anmerkung 10:05: ohne das Pflaster (Schild) am mittleren Hals; 10:53: Mund bleibt flächig weiß (Marke weiss)
    s += regt("kopf_m", kopf(0, -70, 12)
              + glubsch(-4.5, -72, 5, 0, -0.5, 0.45) + glubsch(4.5, -72, 5, 0, -0.5, 0.45)
              + wechsel(f'<g data-weiss="1"><ellipse cx="0" cy="-63.5" rx="1.8" ry="2.2" fill="{FL}" stroke="{INK}" stroke-width="1.6"/></g>',
                        ruhig(0, -64, 3)), schieben=mitte_)
    return s, (-55, -110, 55, 2)


def angsthase(gruen=False):
    """Angst: Ohren stocksteif mit Innenohr, große Hinterpfoten, Vorderpfoten vorn auf dem Boden, runder Kopf."""
    s = ""
    for sx, teil in ((-1, "ohr_l"), (1, "ohr_r")):
        ohr = [(sx * 9, -60, "e"), (sx * 13, -72), (sx * 15, -90), (sx * 12, -105), (sx * 8, -103), (sx * 5, -88), (sx * 3, -62, "e")]
        innen = [(sx * 8, -66), (sx * 11, -78), (sx * 11.5, -92), (sx * 10, -99), (sx * 7.5, -90), (sx * 6.5, -74)]
        s += regt(teil, F(ohr[::sx]) + F(innen[::sx], FL, 1.5), drehen=(sx * 6, -61, sx * 12))
    s += zehenfuss(-11, 0, 15, 7, 4, -2) + zehenfuss(11, 0, 15, 7, 4, 2)
    s += flaeche("M-14,-6 C-17,-16 -14,-30 0,-31 C14,-30 17,-16 14,-6 C10,-2 -10,-2 -14,-6 Z", SIG if gruen else FL)
    # Anmerkung 10:05: ohne Arme; 16:18: ohne die gezackten Backen (Kopf rund wie beim schwarzen Hasen)
    for sx in (-1, 1):
        s += weg(F(zacken([(sx * 15, -54), (sx * 18, -47), (sx * 16, -40)], 2.8, seite=-sx, seed=103 + sx) + [(sx * 10, -46, "e")], FL, 2.0))
    s += kreis(0, -48, 17)
    s += glubsch(-7, -52, 7.5, 0, 0, 0.3) + glubsch(7, -52, 7.5, 0, 0, 0.3)
    s += tinte(form([(-2, -44.5, "e"), (2, -44.5, "e"), (0, -42.3, "e")])) + L([(0, -42.3), (0, -40.5)], 1.3)
    for sx in (-1, 1):
        s += linie(f"M{f(sx * 4)},-42 L{f(sx * 14)},-44 M{f(sx * 4)},-41 L{f(sx * 13.5)},-39.5", 1.0)
    s += wechsel(linie("M-6,-38.5 C-4,-40.5 -2,-36.5 0,-38.5 C2,-40.5 4,-36.5 6,-38.5", 1.8)
                 + eckig(-3, -38, 3, 4, FL, 1.5) + eckig(0, -38, 3, 4, FL, 1.5), ruhig(0, -39, 4.5))
    # Anmerkung 16:18: ohne die Zitterlinien; Vorderpfoten vorn zwischen den Hinterpfoten (am Ende gezeichnet,
    # damit die Nummern der übrigen Formen bleiben)
    s += weg(zeichen(linie("M-26,-56 C-24,-54 -28,-50 -26,-48 M26,-56 C28,-54 24,-50 26,-48", 1.8)
                     + linie("M-30,-60 C-28,-58 -32,-54 -30,-52 M30,-60 C32,-58 28,-54 30,-52", 1.4)))
    for sx in (-1, 1):
        x = sx * 4.6
        s += F([(x - 3.6, 0, "e"), (x - 4, -3.5), (x - 2.4, -6.5), (x, -7.2), (x + 2.4, -6.5), (x + 4, -3.5), (x + 3.6, 0, "e")], FL, 2.0)
        s += L([(x - 1.3, 0), (x - 1.3, -2.2)], 1.2) + L([(x + 1.3, 0), (x + 1.3, -2.2)], 1.2)
    return s, (-33, -107, 33, 2)


def pfau(gruen=False):
    """Selbstdarstellung: Rad aus langen Federn mit Augenflecken, dazwischen kurze Federn, Augen genießerisch zu."""
    s = ""
    px, py = 0, -32
    rad = ""
    for a in (-90, 90, -65, 65, -39, 39, -13, 13):
        rad += f'<g transform="translate({px} {py}) rotate({a})">{feder(0, 0, 0, 40, 9, schaft=False)}</g>'
    for a in (-78, 78, -52, 52, -26, 26, 0):
        feder_ = (F([(0, 0, "e"), (-3.5, -16), (-10, -38), (-11, -50), (-6, -59), (0, -61, "e"), (6, -59), (11, -50), (10, -38), (3.5, -16)])
                  + F([(0, -40, "e"), (-6.5, -45), (-7, -51), (-3.5, -55.5), (0, -56), (3.5, -55.5), (7, -51), (6.5, -45)], FL, 1.8)
                  + kreis(0, -49.5, 2.6, FL, 1.6))
        rad += f'<g transform="translate({px} {py}) rotate({a})">{feder_}</g>'
    s += regt("rad", rad, drehen=(px, py, 3))
    for x in (-5, 5):
        s += linie(f"M{f(x)},-10 L{f(x * 1.2)},-3", UMRISS) + L([(x * 1.2 - 0.5, -7), (x * 1.2 - 2.5 * (1 if x > 0 else -1) * -1, -8.5)], 1.6)
        s += vogelfuss(x * 1.2, -0.5, 4.5)
    for sx in (-1, 1):
        s += F([(sx * 9, -34, "e"), (sx * 15, -28), (sx * 16, -18), (sx * 13, -10, "e"), (sx * 11.5, -14, "e"), (sx * 9.5, -9, "e"),
                (sx * 8, -16)][::sx])
    s += F([(-13, -10), (-18, -21), (-15, -33), (-6, -40), (-5, -46), (5, -46), (6, -40), (15, -33), (18, -21), (13, -10), (0, -7)], SIG if gruen else FL)
    # Anmerkung 10:53: zu viele Linien grenzen aneinander: ohne Krönchen, ohne Kiele in den Federn
    s += kreis(0, -56, 15)
    # Anmerkung 11:30: Augen vereinfacht: ohne die Augenflecken, geschlossen als einfacher Bogen
    s += wechsel(froh_auge(-6, -59.5, 3.8, 2.0) + froh_auge(6, -59.5, 3.8, 2.0),
                 glubsch(-6, -59.5, 4.6) + glubsch(6, -59.5, 4.6))
    s += tinte(form([(-3.5, -51, "e"), (3.5, -51, "e"), (0.6, -46.5, "e"), (-0.6, -46.5, "e")]))
    return s, (-64, -96, 64, 2)   # Rahmen umfasst die mittlere Feder (bis -93)


def schatzdrache(gruen=False):
    """Wissen horten: umklammert die verschlossene Truhe, Fledermausflügel mit Fingern, Hörner mit Ringen, Pfeilschwanz."""
    s = ""
    for sx in (-1, 1):
        p = lambda x, y, *e: (sx * x, y) + e
        fl = [p(16, -56, "e"), p(25, -68), p(34, -77, "e"), p(48, -87, "e"), p(45, -77), p(47, -69, "e"), p(41, -66),
              p(40, -59, "e"), p(34, -58), p(30, -52, "e"), p(24, -53), p(20, -50, "e")]
        teil = F(fl if sx > 0 else fl[::-1])
        for e in (p(47, -69), p(40, -59), p(30, -52)):
            teil += L([p(34, -77), e], 1.4)
        s += regt("fluegel_l" if sx < 0 else "fluegel_r", teil, drehen=(sx * 18, -54, sx * 12))
    schwanz = kurve([((24, -26), (42, -26), (46, -8), (34, -4))], 8)
    s += F(glied(schwanz, 8, 6.5))
    s += F(zacken([(30, -26.5), (37, -24.5), (42, -19), (44, -12)], 3.5, seite=-1, seed=51) + [(36, -15, "e")], FL, 2.0)
    s += eckig(-30, -34, 60, 32, SIG if gruen else FL)
    s += L([(-19, -34), (-19, -2)], 1.6) + L([(19, -34), (19, -2)], 1.6)
    s += eckig(-32, -46, 64, 12)
    s += L([(-19, -46), (-19, -34)], 1.6) + L([(19, -46), (19, -34)], 1.6)
    s += F(glied(kurve([((34, -4), (26, -2), (18, -3), (10, -4))], 6), 6.5, 4.5))
    s += F([(11, -9.5, "e"), (6, -7.5), (0, -4, "e"), (6, -0.5), (11, 1.5, "e"), (8.5, -4)])
    s += f'<path d="M-3,-36 L-3,-41 L3,-41 L3,-36" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linejoin="miter"/>'
    s += eckig(-5.5, -36, 11, 9, FL, 2.2) + pupille(0, -32.5, 1.3) + L([(0, -32), (0, -29.5)], 1.4)
    for sx in (-1, 1):
        horn = kurve([((sx * 8, -80), (sx * 11, -88), (sx * 17, -92), (sx * 15, -102))], 8)
        s += F(glied(horn, 7.5, 1, spitz=True)) + L([(sx * 8.5, -86.5), (sx * 12.5, -86)], 1.3) + L([(sx * 11.5, -91), (sx * 15.5, -90)], 1.3)
    # Anmerkung 11:17: Arme kommen hinter dem Kopf hervor (vor dem Kopf gezeichnet wirkten sie komisch):
    # erst Arme, dann Kopf, der ihren Ansatz verdeckt; Ansatz an der Schulter unter dem Kopf
    for sx in (-1, 1):
        s += F(glied(kurve([((sx * 12, -50), (sx * 24, -54), (sx * 31, -51), (sx * 31, -46))], 6), 7, 6))
        s += pfote(sx * 31, -46, -sx * 6, 8, 5, 3, krallen=True)
    kopf = [(0, -86), (11, -85), (19, -79), (22, -69), (21, -58), (15, -50.5), (7, -46.5)]
    for sx in (-1, 1):
        s += F(zacken([(sx * 20, -76), (sx * 24, -70), (sx * 24, -62), (sx * 21, -56)], 4, seite=-sx, seed=52) + [(sx * 15, -66, "e")], FL, 2.0)
    s += F(kopf + [(0, -45.5)] + spiegel(kopf)[:-1])
    s += L([(-5, -60.5), (-2.5, -58.5)], 1.8) + L([(5, -60.5), (2.5, -58.5)], 1.8)
    for ex in (-8.5, 8.5):
        s += glubsch(ex, -70, 7, 0.9, 0.3, 0.5) + lid(ex, -70, 7, 0.15)
    s += L([(-16, -79, "e"), (-8, -77.5), (-2, -75, "e")], 1.8) + L([(2, -75, "e"), (8, -77.5), (16, -79, "e")], 1.8)
    s += linie("M-9,-53.5 C-4,-51 4,-51 9,-53.5", 1.8)
    # Anmerkung 16:18: ohne den Zahn am Mundwinkel
    s += weg(f'<path d="M3.5,-52 L7,-52.8 L5.5,-49 Z" fill="{FL}" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>')
    return s, (-52, -105, 52, 3)


def kugelfisch(gruen=False):
    """Wie in verfeinert.py; Anmerkung 16:18: ohne die Punkte über den Augen (Marke weg)."""
    s = ""
    schwanz = [(-28, -40, "e"), (-36, -46), (-44, -50, "e"), (-42, -43), (-46, -37, "e"), (-41, -35), (-44, -29, "e"), (-36, -33), (-28, -37, "e")]
    s += F(schwanz) + L([(-31, -39), (-40, -45)], 1.2) + L([(-31, -38.5), (-41, -38)], 1.2) + L([(-31, -38), (-39, -32)], 1.2)
    kreis_ = oval(0, -40, 29, 29, 24)
    stacheln = zacken(kreis_ + [kreis_[0]], 4.2, seite=-1, varianz=0.25, seed=111)
    s += F(stacheln[:-1], SIG if gruen else FL)
    for x, y in ((-14, -58), (-4, -63), (8, -61), (18, -55), (-20, -48)):
        s += weg(kreis(x, y, 1.2, INK, 0))
    for sx, teil in ((1, "flosse_r"), (-1, "flosse_l")):
        fl = [(sx * 27, -46, "e"), (sx * 33, -51, "e"), (sx * 37, -48), (sx * 38.5, -44, "e"), (sx * 36.5, -40.5), (sx * 33, -38.5, "e"), (sx * 28, -41, "e")]
        s += regt(teil, F(fl[::sx]) + L([(sx * 29, -44), (sx * 35, -49)], 1.2) + L([(sx * 29, -43), (sx * 36, -42)], 1.2),
                  drehen=(sx * 29, -44, -sx * 28))
    for ex in (-10, 10):
        s += glubsch(ex, -48, 8, 0.2, -0.8, 0.5) + lid(ex, -48, 8, -0.1)
    s += L([(-19, -60, "e"), (-12, -62.5), (-4, -61, "e")], 2.0) + L([(4, -61, "e"), (12, -62.5), (19, -60, "e")], 2.0)
    s += wechsel(F([(-4, -31.5), (-2.5, -34), (0, -33), (2.5, -34), (4, -31.5), (2.5, -29), (0, -28.5), (-2.5, -29)], FL, 1.9)
                 + L([(-2.5, -31.3), (2.5, -31.3)], 1.3), ruhig(0, -32, 5))
    return s, (-48, -76, 42, -4)
