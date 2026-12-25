"""Gorilla, Katze und Papagei auf dem Gerüst mit Bildern und Gelenken von Hand (erste Probe
vom 18.12.2026, von scripts/build-ansichten.py weiter benutzt).

Jedes Wesen ist eine Funktion modell(ns) → Liste von Teilen (geruest.py). ns sind die Bausteine der
Zeichnung, aus der die Fassung stammt: bestand_neu.py (CI, Gorilla, Papagei flächig),
verfeinert_neu.py (Papagei verfeinert), tiere_neu.py (Katze). Maße der Vorderansicht sind aus diesen
Zeichnungen übernommen; Tiefe, Gelenke und die Teile im Profil sind neu.
"""
import math
from types import SimpleNamespace

from shapely.affinity import rotate, translate
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

from geruest import (Ansicht, Ellipsoid, Quer, QuerZ, Kapsel, Platte, Strang, Bild, Kugelauge, Ecken, Schlauch, Punkt,
                     Kugelzug, Verbund,
                     zerlege, ellipse_d, buckel_c, f, form, glatt)

INK, FL = "#000000", "#FFFFFF"


def breiten(d, ys):
    """Halbe Breite und Mitte eines Umrisses der Vorderansicht auf den Höhen ys."""
    P = [p for pts, _ in zerlege(d) for p in pts]
    seg = list(zip(P, P[1:] + P[:1]))
    out = {}
    for y in ys:
        xs = []
        for a, b in seg:
            if (a[1] - y) * (b[1] - y) <= 0 and a[1] != b[1]:
                t = (y - a[1]) / (b[1] - a[1])
                xs.append(a[0] + (b[0] - a[0]) * t)
        if xs:
            out[y] = ((max(xs) - min(xs)) / 2, (max(xs) + min(xs)) / 2)
        else:
            out[y] = (0.0, 0.0)
    return out


def quer_aus(d, tiefe, x0=0.0):
    """Querschnitte aus einem Umriss der Vorderansicht und einer Tiefe {y: (vorn, hinten)}."""
    ys = sorted(tiefe)
    b = breiten(d, ys)
    return [(y, max(b[y][0], 0.01), tiefe[y][0], tiefe[y][1]) for y in ys]


def auf_flaeche(koerper, u, v, rein):
    """Punkt auf der Vorderseite eines Körpers, um rein nach innen versetzt (Mittelpunkt eines Auges)."""
    z = koerper.z_vorn(u, v)
    n = koerper.normale(u, v)
    l = math.sqrt(sum(c * c for c in n)) or 1
    return (u - n[0] / l * rein, v - n[1] / l * rein, z - n[2] / l * rein), n


# ── Gorilla (Imponiergehabe), Zeichnung bestand_neu.gorilla ──────────────────────────────

def gorilla(ns):
    fl = lambda w=2.5, fill=FL: (lambda d: ns.flaeche(d, fill, w))
    T = []
    # kurze, krumme Beine: Kuppeln auf dem Boden, nach vorn länger (Fuß)
    for sx in (-1, 1):
        d = "M-36,0 C-42,-5 -38,-16 -24,-16 C-12,-16 -8,-6 -11,0 Z"
        tiefe = {-16: (5, -3), -15: (9, -6), -12: (14, -9), -8: (17, -10), -4: (18, -10), 0: (17, -9)}
        S = quer_aus(d, tiefe)
        dz = -sx * 5      # im Profil steht ein Fuß etwas vor dem anderen
        T.append(Quer([(y, w, vo + dz, hi + dz) for y, w, vo, hi in S], fl(), x0=sx * 24, plus=-30))
    # Rumpf: breite Schultern, schmal zur Hüfte; Brust vorn, Rücken gewölbt
    rumpf_d = ("M-48,-84 C-58,-62 -46,-30 -30,-16 C-18,-8 18,-8 30,-16 C46,-30 58,-62 48,-84 "
               "C32,-96 -32,-96 -48,-84 Z")
    tiefe = {-93.5: (10, -22), -91: (18, -33), -86: (24, -39), -80: (28, -42), -70: (31, -41), -60: (33, -37),
             -50: (31, -33), -40: (27, -29), -30: (22, -25), -20: (15, -19), -14: (9, -12), -10.5: (3, -5)}
    rumpf = Quer(quer_aus(rumpf_d, tiefe), fl())
    T.append(rumpf)
    # zwei Kokosnüsse auf der Brust (weiß, Keimlöcher oben)
    for sx in (-1, 1):
        cx, cy, grad = sx * 16.4, -64, sx * -14
        z = rumpf.z_vorn(cx, cy)
        # Anmerkung 13:45: im Profil weiter vorn (ragt vor die Brust)
        nuss = Ellipsoid((cx, cy, z + 8), (14.2, 17.2, 9), fl(), kippe=grad, spitz=0.13, marke=["weiss"], n=40)
        for x, y, r in ((-3.4, -8.6, 2.1), (3.4, -8.6, 2.1), (0.0, -3.4, 2.0)):
            a = math.radians(grad)
            px, py = cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)
            nuss.aufdruck(ellipse_d(px, py, r, r * 1.15, grad), lambda d: f'<path d="{d}" fill="{INK}"/>',
                          min_sicht=0.2)
        T.append(nuss)
    # Arme: Oberarm mit Muskel, Ellbogen weit draußen, Unterarm nach vorn, Faust auf der Brust
    for sx in (-1, 1):
        T.append(Kapsel([((sx * 44, -85, -12), 9.5), ((sx * 57, -76, -9), 12.5), ((sx * 62, -63, -3), 11),
                         ((sx * 61, -51, 3), 7.5)], fl(), plus=22))
        unterarm = Kapsel([((sx * 61, -52, 5), 7.5), ((sx * 37, -53, 33), 7.5)], fl(), plus=22)
        T.append(unterarm)
        x = sx * 31
        faust = Ellipsoid((x, -53, 40), (11.3, 12, 9), fl(), plus=22, n=36)
        faust.aufdruck(f"M{x - 6.5},-56 Q{x},-59.5 {x + 6.5},-56 M{x - 7.5},-50 Q{x},-53.5 {x + 7.5},-50",
                       lambda d: ns.linie(d, 1.8))
        T.append(faust)
        # Gelenk wie regt("faust_l"/"faust_r") im CI: Unterarm und Faust drehen um den Ellbogen
        unterarm.gelenke = faust.gelenke = (("faust_l" if sx < 0 else "faust_r", "d", (sx * 64, -52, 0.0),
                                             (0.0, 0.0, 1.0), sx * 18),)
    # Kopf mit Scheitelkamm (im Profil nach hinten), kleine Ohren
    kopf_d = ("M-32,-106 C-34,-128 -17,-147 0,-149 C17,-147 34,-128 32,-106 "
              "C32,-90 18,-82 0,-82 C-18,-82 -32,-90 -32,-106 Z")
    tiefe = {-148.9: (8, 2), -147: (16, -4), -143: (24, -8), -136: (30, -11), -126: (34, -13), -116: (36, -12),
             -106: (38, -9), -96: (36, -5), -89: (31, 0), -84.5: (24, 5), -82.1: (16, 9)}
    kopf = Quer(quer_aus(kopf_d, tiefe), fl(), plus=40, n=48, fein=1.5)
    for sx in (-1, 1):
        T.append(Ellipsoid((sx * 32, -110, -1), (6.5, 6.5, 4.5), fl(), plus=40 - 2, n=24))
    # Brauenwulst und Gesicht (im flächigen Stil weißer Umriss)
    kopf.aufdruck("M-24,-114 C-26,-126 -14,-130 0,-125 C14,-130 26,-126 24,-114 "
                  "C24,-104 16,-98 0,-100 C-16,-98 -24,-104 -24,-114 Z",
                  lambda d: ns.flaeche(d, FL, ns.FEIN + 0.4), marke=["weisskontur"])
    T.append(kopf)
    # Brauenwulst: liegt hinter dem Kopf, zeigt sich nur, wo er im Profil über die Stirn ragt
    wulst = Ellipsoid((0, -122, kopf.z_vorn(0, -122) - 4), (23, 6.5, 13), fl(), n=32)
    wulst.hinter = kopf
    T.append(wulst)
    for sx in (-1, 1):
        m, n = auf_flaeche(kopf, sx * 10.5, -116, 3.2)
        auge = Kugelauge(m, 8.5, ns, 0, -0.15, 0.5, lid=-0.05, plus=41)
        auge.normal = n
        T.append(auge)
    # große Schnauze mit Nüstern und Grinsen
    z = kopf.z_vorn(0, -96)
    schnauze = Ellipsoid((0, -95.8, z - 3), (19.6, 11.8, 17), fl(), plus=43, marke=["weisskontur"], n=40)
    for sx in (-1, 1):
        schnauze.aufdruck(ellipse_d(sx * 4.5, -101, 2.4, 1.7), lambda d: f'<path d="{d}" fill="{INK}"/>', min_sicht=0.1)
    schnauze.aufdruck("M-13,-95 C-6,-91 6,-91 13,-95 C11,-88 5,-86.5 0,-86.5 C-5,-86.5 -11,-88 -13,-95 Z",
                      lambda d: ns.flaeche(d, FL, 2.0), marke=["weiss"], bis=60)
    schnauze.aufdruck("M-6,-93.2 L-6,-88.5 M0,-92.6 L0,-87 M6,-93.2 L6,-88.5", lambda d: ns.linie(d, 1.5),
                      marke=["weiss"], min_sicht=0.2, bis=60)
    T.append(schnauze)
    # Grinsen im Profil: Keil vom Mundwinkel zur Spitze der Schnauze, zwei Zähne
    mz = schnauze.m[2] + schnauze.r[2]

    def grinsen(X, Y, a):
        if a.grad < 60:
            return ""
        v = X       # Spitze der Schnauze
        d = (f"M{f(v - 15)},-95.5 C{f(v - 9)},-93.5 {f(v - 3)},-93.2 {f(v + 0.4)},-94.6 "
             f"C{f(v + 0.2)},-89.5 {f(v - 3)},-87 {f(v - 7)},-87 C{f(v - 11)},-87 {f(v - 14)},-90 {f(v - 15)},-95.5 Z")
        z = f"M{f(v - 4.5)},-93.6 L{f(v - 4.5)},-88.2 M{f(v - 9.5)},-94.1 L{f(v - 9.5)},-88.6"
        return f'<g data-weiss="1">{ns.flaeche(d, FL, 2.0)}{ns.linie(z, 1.5)}</g>'
    T.append(Bild((0, -91, mz - 1.2), am_ort(grinsen, -91), plus=44))
    return T


def gorilla_zeichen(ns):
    """Trommelschläge: kurze Striche außen neben dem Körper, auf Brusthöhe (Zeichen, Tinte)."""
    def z(box, a):
        x0, _, x1, _ = box
        s = ""
        for sx, xr in ((-1, x0), (1, x1)):
            b = xr + sx * 5
            s += ns.linie(f"M{f(b)},-74 L{f(b + sx * 7)},-79 M{f(b + sx * 2)},-62 L{f(b + sx * 10)},-62 "
                          f"M{f(b)},-50 L{f(b + sx * 7)},-45", 2.2)
        return f'<g data-tinte="1">{s}</g>', (x0 - 17, x1 + 17)
    return z


def hoehen(d, xs):
    """Oberkante und Unterkante eines Umrisses der Seitenansicht an den Stellen xs."""
    P = [p for pts, _ in zerlege(d) for p in pts]
    seg = list(zip(P, P[1:] + P[:1]))
    out = {}
    for x in xs:
        ys = []
        for a, b in seg:
            if (a[0] - x) * (b[0] - x) <= 0 and a[0] != b[0]:
                t = (x - a[0]) / (b[0] - a[0])
                ys.append(a[1] + (b[1] - a[1]) * t)
        out[x] = (min(ys), max(ys)) if ys else None
    return out


def am_ort(mach, y0):
    """Bild von Hand, gezeichnet in Ruhehöhe y0: in einer Haltung (Handlung, Gang) folgt es seinem Ort.
    In Ruhe bleibt die Ausgabe bitgleich."""
    def m(X, Y, a):
        z = mach(X, Y, a)
        d = Y - y0
        if z and abs(d) > 0.005:
            return f'<g transform="translate(0 {f(d)})">{z}</g>'
        return z
    return m

def glied(breite=5.0):
    """Bein als Röhre wie figur.glied(): Tinte breit, Weiß darüber."""
    return lambda d: (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{f(breite + 5)}" '
                      f'stroke-linecap="round" stroke-linejoin="round"/>'
                      f'<path d="{d}" fill="none" stroke="{FL}" stroke-width="{f(breite)}" '
                      f'stroke-linecap="round" stroke-linejoin="round"/>')


# ── Katze, Zeichnung tiere_neu.katze (Seitenansicht mit Kopf zum Betrachter) ───────────────
# Die Zeichnung der Fassung zeigt den Leib im Profil (nach rechts, x im Bild = z im Raum) und den Kopf
# von vorn. Auf dem Gerüst folgt der Kopf dem Leib; der Blick zum Betrachter ist später eine Bewegung.

def _umriss_allein(d):
    """Wie umriss_unterlage() in fassungen.py: Tinte, Strich um 5 breiter."""
    return f'<path d="{d}" fill="{INK}" stroke="{INK}" stroke-width="7.5" stroke-linejoin="round"/>'


def _ohne_linie(d):
    return f'<path d="{d}" fill="{FL}" stroke="{FL}" stroke-width="2.5" stroke-linejoin="round"/>'


def _naht(d):
    """Linie zwischen einem nahen und einem fernen Bein, so stark wie der Umriss."""
    return f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'


def schwanz_zug(kugeln, drehpunkt, grad=0.0):
    """Schwanz der Seitenzeichnung [(z, y, Radius)], der Ansatz steckt im Leib. Beim Wedeln biegt er sich: am Ansatz
    wenig, zur Spitze hin ganz um grad."""
    zug, n = [], len(kugeln) - 1
    for i, (z, y, r) in enumerate(kugeln):
        w = math.radians(grad * min(1.0, 1.3 * i / n))
        dz, dy = z - drehpunkt[0], y - drehpunkt[1]
        if i:
            z, y = drehpunkt[0] + dz * math.cos(w) - dy * math.sin(w), drehpunkt[1] + dz * math.sin(w) + dy * math.cos(w)
        zug.append(((0.0, y, z), r))
    zug = Kugelzug(zug)
    zug.kehle = 9.0
    return zug


KATZE_SCHWANZ = [(-15, -27.5, 6.0), (-22.5, -29.5, 4.2), (-28.2, -35.5, 3.0), (-30.0, -42, 2.6), (-29.4, -47, 2.4)]
HUND_SCHWANZ = [(-18, -35.5, 5.2), (-25, -39, 3.8), (-29.6, -44.5, 2.6), (-31.4, -50, 2.1), (-31.0, -54.4, 1.9)]
KATZE_BRUST = Polygon([(4, -40), (40, -40), (40, -15.5), (4, -15.5)])     # hier trennt keine Naht das ferne Vorderbein


def katze_leib(mach, schwanz=(), umriss=False, **k):
    """Leib und Beine der Katze: (Leib, Beine). umriss: Stil „Umriss allein“; die Lagen bringen ihre Unterlage
    selbst mit, damit die fernen Beine ihren Umriss behalten. schwanz: Teile, die im Profil ohne Linie in den Leib
    übergehen (Verbund.guss)."""
    if umriss:
        mach, k = _ohne_linie, {**k, "unterlage": _umriss_allein, "mach_fern": _ohne_linie}
    leib_d = ("M-23,-25 C-23,-32 -18,-36 -10,-36 C-2,-36 6,-35 12,-33 C17,-28 15,-20 8,-18 "
              "C2,-17 -8,-19 -14,-18 C-20,-18 -23,-20 -23,-25 Z")
    zs = [-22.9, -22, -20, -16, -10, -4, 2, 8, 12, 14.5, 15.4]
    hw = {-22.9: 3, -22: 5.5, -20: 7.5, -16: 9, -10: 9, -4: 8.5, 2: 8.5, 8: 9.5, 12: 9.5, 14.5: 8.5, 15.4: 6}
    H = hoehen(leib_d, zs)
    # Beine (Anmerkung 23.12.): Keule oder Schulter, Gelenk, schmaler Lauf und Pfote; sie gehen ohne Knick in
    # den Leib über. Das Gelenk knickt, wenn sich das Bein im Gang hebt.
    def hinterbein(x, z):
        return Kugelzug([((x * 0.8, -25.3, z - 0.6), 6.2), ((x, -17.5, z + 2.0), 3.4), ((x, -9.5, z - 2.2), 1.7),
                         ((x, -3.4, z - 0.6), 1.7), ((x, -2.2, z + 1.8), 2.0)], gelenk=(2, -26))

    def vorderbein(x, z):
        return Kugelzug([((x * 0.8, -26, z - 0.6), 5.0), ((x, -17, z - 0.8), 2.7), ((x, -9.5, z + 0.2), 1.8),
                         ((x, -3.6, z), 1.7), ((x, -2.2, z + 1.8), 2.0)], gelenk=(1, 34))
    beine = [hinterbein(5, -9.8), hinterbein(-5, -16.5), vorderbein(5, 14), vorderbein(-5, 7.2)]
    leib = Verbund([(z, hw[z], H[z][0], H[z][1]) for z in zs if H[z]], mach, beine, hinten=schwanz,
                   marke=["ohne-unterlage", "strich"], **k)
    if schwanz and not k.get("schlitz"):
        leib.guss = {"naht": _naht, "ohne": [KATZE_BRUST], "rand": 2.5 if umriss else 0.0}
    return leib, beine


def katze_seite(mach, wedeln=None, **k):
    """Leib und Beine der Seitenzeichnung (Vorlage und Fassung), dieselbe Form wie auf dem Gerüst. wedeln: Ausschlag
    des Schwanzes in Grad; ohne Angabe zeichnet ihn der Aufrufer selbst."""
    if wedeln is not None:
        duenn = 1.2 if k.get("umriss") else 0.0          # der Strich liegt dort außen um die Form
        k["schwanz"] = [schwanz_zug([(z, y, r - duenn) for z, y, r in KATZE_SCHWANZ], (-20, -28), wedeln)]
    return katze_leib(mach, **k)[0].zeichne(Ansicht(90))


def katze(ns, umriss=False, schlitz=0.0):
    tinte = lambda d: f'<path d="{d}" fill="{INK}"/>'
    T = []
    # Schwanz: aus dem Rumpf nach oben, leicht zur Seite (von vorn sichtbar neben dem Kopf)
    # Anmerkung 16:18: dünner (vorher 5,6 bis 4,2)
    q0, q1, q2, q3 = (0, -27, -17), (1, -28, -29), (3.5, -37, -34), (6, -47, -29)
    mitte_ = [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
                    for a, b, c, d in zip(q0, q1, q2, q3)) for t in (i / 12 for i in range(13))]
    n = len(mitte_) - 1
    schwanz = Kugelzug([(q, 1.9 - 0.5 * i / n) for i, q in enumerate(mitte_)])
    # Gelenk wie regt("schwanz") im CI (22° in der Ebene der Seitenzeichnung), Drehpunkt am Ansatz
    schwanz.gelenke = (("schwanz", "d", (0.0, -28.0, -21.0), (-1.0, 0.0, 0.0), 22),)
    T.append(schwanz)
    leib, beine = katze_leib(ns.flaeche, [schwanz], umriss, schlitz=schlitz)
    T += beine
    T.append(leib)
    # Kopf: von vorn wie in der Zeichnung (Mitte bei x 20,5 der Seitenansicht), Tiefe neu
    zc = 20.5
    kopf_d = "M8,-38 L8.3,-46 C14,-47.6 27,-47.6 32.7,-46 L33,-38 C33,-31 28,-28 21,-28 C14,-28 8,-31 8,-38 Z"
    ys = [-47.2, -46.5, -45, -42, -38, -34, -31, -29.5, -28.3]
    B = breiten(kopf_d, ys)
    tiefe = {-47.2: 5, -46.5: 7.5, -45: 9, -42: 10, -38: 10, -34: 9.5, -31: 8, -29.5: 6, -28.3: 3}
    kopf = Quer([(y, B[y][0], zc + tiefe[y], zc - tiefe[y] * 0.95) for y in ys], ns.flaeche,
                x0=0, plus=1, n=40, fein=1)
    # Ohren hinter dem Kopf: zeigen sich nur, wo sie über ihn hinausragen
    for sx in (-1, 1):
        o = Ecken([(sx * 11.9, -44.5, zc + 2), (sx * 4.6, -46.8, zc + 2.5), (sx * 9.5, -45.5, zc - 4.5),
                   (sx * 11.6, -54.3, zc - 1)], ns.teil)
        o.hinter = kopf
        T.append(o)
    # Schnauze: kleiner Buckel vorn unten, zeigt sich nur im Profil
    sch = Ellipsoid((0, -33.5, zc + 6.5), (5.5, 4.2, 5), ns.flaeche, n=24)
    sch.hinter = kopf
    T.append(sch)
    T.append(kopf)
    # Gesicht: in der Zeichnung um 1 nach rechts (Nase bei 21,5): Aufdrucke in Koordinaten des Kopfes
    for u in (-3.5, 5.5):
        T.append(Punkt(kopf, u, -40, 1.7, tinte, plus=2))
    kopf.aufdruck("M-0.5,-35.5 L2.5,-35.5 L1,-33.8 Z",
                  lambda d: f'<path d="{d}" fill="{INK}" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/>',
                  bis=60, min_sicht=0.05)
    kopf.aufdruck("M-2.5,-33 C-1,-31.5 1,-32 1,-33.8 C1,-32 3,-31.5 4.5,-33", lambda d: ns.linie(d), bis=60)

    def nase(X, Y, a):
        if a.grad < 60:
            return ""
        v = X
        return (f'<path d="M{f(v - 2.6)},-35.7 L{f(v + 0.4)},-35.4 L{f(v - 0.6)},-33.6 Z" fill="{INK}" '
                f'stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/>'
                + ns.linie(f"M{f(v - 0.8)},-33.6 C{f(v - 1)},-32 {f(v - 2.6)},-31.4 {f(v - 4.4)},-32.6"))
    T.append(Bild((0, -34.5, zc + 6.5 + 5), am_ort(nase, -34.5), plus=3))
    # Schnurrhaare: von der Backe schräg nach außen und etwas nach vorn
    for sx in (-1, 1):
        for y0, y1 in ((-35, -35.8), (-33, -32.2)):
            u0 = sx * 6.5 + 1
            z0 = kopf.z_vorn(u0, y0)
            T.append(Strang([(u0, y0, z0), (u0 + sx * 7, y1, z0 + 1.5)], lambda d: ns.linie(d, 1.4), plus=2.5))
    return T


# ── Hund, Zeichnung build-tiere.hund (Seitenansicht) ────────────────────────────────────────
# Anmerkung 23.12.: Beine wie bei der Katze statt gerader Röhren. Leib mit Kopf bleibt die Form der Zeichnung;
# die Beine sind Glieder mit Keule oder Schulter, Gelenk, Lauf und Pfote und gehen ohne Knick in den Leib über.

HUND_LEIB = ("M-26,-40 C-18,-42 -4,-41 8,-40 C12,-40 15,-42 17,-46 C19,-54 25,-59 32,-58 "
             "C36,-57 38,-54 40,-51 L46,-49 C48,-48 48,-44 45,-43 L36,-41 "
             "C32,-40 28,-38 26,-34 C24,-28 22,-22 16,-20 C8,-19 -2,-23 -12,-22 "
             "C-22,-21 -28,-25 -28,-32 C-28,-36 -28,-38 -26,-40 Z")


def hund_breite(z, h):
    """Halbe Breite des Hundeleibs an der Stelle z bei halber Höhe h: am Kopf breiter (Anmerkung 13:45)."""
    kopf = min(1.0, max(0.0, (z - 20) / 5)) * min(1.0, max(0.0, (45 - z) / 6))
    return h * (0.55 + 0.35 * kopf)


def hund_beine():
    """Vier Beine: hinten fern, hinten nah, vorn fern, vorn nah (fern: x > 0)."""
    def hinterbein(x, z):
        return Kugelzug([((x * 0.8, -29.5, z + 0.5), 6.6), ((x, -19.5, z + 2.6), 4.0), ((x, -11.0, z - 2.6), 2.5),
                         ((x, -3.8, z - 0.6), 2.4), ((x, -2.7, z + 2.4), 2.7)], gelenk=(2, -26))

    def vorderbein(x, z):
        return Kugelzug([((x * 0.8, -29.0, z - 0.4), 5.4), ((x, -19.0, z - 0.6), 3.3), ((x, -10.5, z + 0.3), 2.5),
                         ((x, -3.9, z), 2.4), ((x, -2.7, z + 2.4), 2.7)], gelenk=(1, 34))
    return [hinterbein(4.6, -20.5), hinterbein(-4.6, -15.5), vorderbein(4.6, 10.5), vorderbein(-4.6, 16.5)]


# Lauf der Seitenzeichnung (25.12.2026: im Motiv stoeckchen liefen die Beine rückwärts). Je Gang: halbe Schrittweite
# am Boden, Anteil des Stands, Hub der Pfote, Phase der Beine (hinten fern, hinten nah, vorn fern, vorn nah),
# Wippen des Leibs, Nicken in Grad. Ein Durchlauf bringt den Hund um 2 · weite / stand nach vorn (hund_schritt).
HUND_GANG = {"trab": dict(weite=10.5, stand=0.45, hub=6.5, phasen=(0.0, 0.5, 0.5, 0.0), wippen=1.6, nicken=0.0),
             "galopp": dict(weite=14.0, stand=0.24, hub=8.0, phasen=(0.0, 0.09, 0.50, 0.59), wippen=4.5, nicken=6.0)}
HUND_DREH = (0.0, -28.0)     # um diesen Punkt (z, y) nickt der Leib


def hund_schritt(gang):
    """Weg eines Durchlaufs im Maß der Zeichnung: Wer die Phase aus dem Weg rechnet, dessen Pfoten rutschen nicht."""
    g = HUND_GANG[gang]
    return 2 * g["weite"] / g["stand"]


def hund_haltung(phase, gang):
    """(dy, Grad): wie hoch der Leib im Lauf liegt und wie weit er nickt (negativ: Nase hoch)."""
    g = HUND_GANG[gang]
    dy = -g["wippen"] * (0.5 - 0.5 * math.cos(4 * math.pi * (phase - 0.14)))
    return dy, -g["nicken"] * math.cos(2 * math.pi * (phase - 0.28))


def hund_lauf_beine(phase, gang):
    """Vier Beine im Lauf nach rechts, Phase 0 … 1. Die Pfote steht am Boden und wandert dabei unter dem Leib nach
    hinten, dann hebt sie sich und schwingt nach vorn. Knie, Sprunggelenk und Handwurzel folgen der Pfote."""
    g = HUND_GANG[gang]
    dy, grad = hund_haltung(phase, gang)
    w = math.radians(-grad)
    beine = []
    for nr, bein in enumerate(hund_beine()):
        hinten = nr < 2
        K = bein.K
        (x0, yh, zh), _ = K[0]
        q = (phase - g["phasen"][nr]) % 1.0
        if q < g["stand"]:
            zf, hub, kipp = g["weite"] * (1 - 2 * q / g["stand"]), 0.0, 0.0
        else:
            v = (q - g["stand"]) / (1 - g["stand"])
            u = v * v * (3 - 2 * v)
            zf, hub = g["weite"] * (2 * u - 1), g["hub"] * math.sin(math.pi * v) ** 0.8
            kipp = math.radians(70 * math.sin(math.pi * min(1.0, v / 0.75)))
        # Pfote am Boden, zurückgerechnet in den nickenden Leib
        zb, yb = zh + (1.5 if hinten else 0.5) + zf, K[3][0][1] - hub - dy
        rz, ry = zb - HUND_DREH[0], yb - HUND_DREH[1]
        zb, yb = HUND_DREH[0] + rz * math.cos(w) - ry * math.sin(w), HUND_DREH[1] + rz * math.sin(w) + ry * math.cos(w)
        lang = K[3][0][1] - yh
        ist = math.hypot(zb - zh, yb - yh)
        nz, ny = (yb - yh) / ist, -(zb - zh) / ist          # quer zum Bein, nach vorn
        beuge = math.sqrt(max(0.0, lang * lang - ist * ist)) * 0.5
        punkte = [K[0]]
        for i, kraft in ((1, 0.45 if hinten else -0.35), (2, -0.6 if hinten else 0.75)):
            (x, y, z), r = K[i]
            t = (y - yh) / lang
            quer = (z - zh) - (K[3][0][2] - zh) * t + beuge * kraft
            punkte.append(((x, yh + (yb - yh) * t + ny * quer, zh + (zb - zh) * t + nz * quer), r))
        x = K[3][0][0]
        punkte.append(((x, yb, zb), K[3][1]))
        c, d = math.cos(kipp + w), math.sin(kipp + w)
        punkte.append(((x, yb + 1.1 * c + 3.0 * d, zb + 3.0 * c - 1.1 * d), K[4][1]))
        beine.append(Kugelzug(punkte))
    return beine


HUND_WINKEL = (34.6, -42.4)     # Mitte des Maulwinkels (z, y)


def hund_maul(auf):
    """Öffnet das Maul im Umriss des Kopfes (Anmerkung 25.12.: keine Klappe, keine Trennlinie, kein Schwarz): Der
    Unterkiefer wächst aus Hals und Backe, das Maul ist eine Bucht mit rundem Grund im selben Umriss. auf: 0 … 1."""
    zx, zy = HUND_WINKEL
    r = 1.6
    grad = 2 + 26 * auf
    a = math.radians(grad)
    vor = lambda l, q: (zx + l * math.cos(a) - q * math.sin(a), zy + l * math.sin(a) + q * math.cos(a))   # noqa: E731

    def forme(kopf):
        kopf = kopf.buffer(0.02).buffer(-0.02)
        bucht = unary_union([Point(zx, zy).buffer(r, 24), Point(zx + 30, zy - 1.2).buffer(r, 24),
                             Point(*vor(30, 0)).buffer(r, 24)]).convex_hull
        kiefer = unary_union([Point(*vor(-1, r + 2.7)).buffer(2.7, 24), Point(*vor(8.2, r + 2.2)).buffer(2.2, 24)]).convex_hull
        F = kopf.union(kiefer).difference(bucht).buffer(-0.5, 24).buffer(0.5, 24)
        # Kehle: vom Kinn weich in den Hals, nur unterhalb des Unterkiefers
        unten = Polygon([(zx - 14, zy + 3), vor(0, r + 1), vor(30, r + 1), (zx + 30, zy + 40), (zx - 14, zy + 40)])
        return F.union(F.buffer(9, 24).buffer(-9, 24).intersection(unten)).buffer(0)
    return forme


def hund_leib(mach, lauf=None, maul=0, wedeln=None, **k):
    """Leib mit Kopf und Beine des Hundes als eine Form: (Leib, Beine). Der Leib folgt dem Umriss der Zeichnung
    (relief.VerbundZ), auch in der Kehle zwischen Rücken und Kopf. lauf: (Phase, Gang) statt Stand. maul: 0 zu … 1
    weit offen (hund_maul), nur zusammen mit wedeln. wedeln: Ausschlag des Schwanzes in Grad; er geht dann ohne
    Linie in den Leib über (Verbund.guss), ohne Angabe zeichnet ihn der Aufrufer selbst."""
    import relief
    zs = [-27.95 + 75.9 * i / 50 for i in range(51)]
    H = hoehen(HUND_LEIB, zs)
    beine = hund_lauf_beine(*lauf) if lauf else hund_beine()
    S = [(z, hund_breite(z, (H[z][1] - H[z][0]) / 2), (H[z][0] + H[z][1]) / 2, H[z][0], H[z][1])
         for z in zs if H[z] and H[z][1] - H[z][0] > 0.02]
    guss = wedeln is not None
    if guss:
        k["hinten"] = [schwanz_zug(HUND_SCHWANZ, (-25, -39), wedeln)]
    leib = relief.VerbundZ(S, mach).binde(beine, **k)
    if guss:
        leib.guss = {"naht": _naht, **({"forme": hund_maul(maul), "schritt": 0.8} if maul else {})}
    return leib, beine


def hund_seite(mach, **k):
    """Leib und Beine der Seitenzeichnung (Vorlage und Fassung), dieselbe Form wie auf dem Gerüst."""
    return hund_leib(mach, **k)[0].zeichne(Ansicht(90))


# ── Papagei (Nachplappern): verfeinert (verfeinert_neu.papagei) und Bestand (build-wesen, flächig) ──

def _drehe_d(d, cx, cy, grad, dx=0.0):
    a = math.radians(grad)
    ca, sa = math.cos(a), math.sin(a)
    from geruest import wandle
    return wandle(d, lambda x, y: (cx + dx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca))


def papagei(ns, art="verfeinert", ws=None):
    """art: "verfeinert" (Bausteine verfeinert_neu) oder "bestand" (Bausteine des CI). ws: build-wesen."""
    T = []
    fein = art == "verfeinert"
    ink = INK
    # Leib: Ei, im Profil etwas schmaler; vorn leicht gewölbte Brust
    leib_d = ("M0,-80 C20,-80 30,-62 30,-44 C30,-22 18,-10 0,-10 C-18,-10 -30,-22 -30,-44 "
              "C-30,-62 -20,-80 0,-80 Z")
    ys = [-79.9, -78, -74, -68, -60, -50, -40, -30, -20, -14, -10.2]
    B = breiten(leib_d, ys)
    leib = Quer([(y, B[y][0], 2 + B[y][0] * 0.86, 2 - B[y][0] * 0.82) for y in ys], ns.flaeche, n=56, fein=1.5)
    T.append(leib)
    # Flügel: weit aufgerissen, zur Seite und etwas nach hinten (im Profil sichtbar)
    tb = math.tan(math.radians(50))
    for sx in (-1, 1):
        if fein:
            p = lambda x, y, *e: (sx * x, y) + e
            fl = [p(25, -59, "e"), p(36, -67), p(46, -71), p(55, -69, "e"), p(52, -64.5, "e"), p(60, -61, "e"),
                  p(54, -56, "e"), p(60, -50, "e"), p(53, -47, "e"), p(56, -40, "e"), p(48, -40.5, "e"),
                  p(48, -34, "e"), p(40, -36), p(29, -37, "e")]
            d = form(fl if sx > 0 else fl[::-1])
        else:
            pts = [(sx * 26, -56), (sx * 40, -66), (sx * 52, -62), (sx * 54, -50), (sx * 50, -40), (sx * 40, -34),
                   (sx * 28, -34)]
            if sx < 0:
                pts = pts[::-1]
            d = buckel_c(pts, 0.6)
        fluegel = Platte(d, (sx * 26, -47), (sx * 24, -47, 0), (1, 0, -sx * tb), (0, 1, 0), ns.flaeche)
        fluegel.hinter = leib       # sitzt an der Seite: der Leib deckt den Ansatz
        T.append(fluegel)
    # Augen: Kugeln auf dem Gesicht
    ex, ey, r = (12, -61, 8) if fein else (11, -60, 9)
    for sx in (-1, 1):
        m, n = auf_flaeche(leib, sx * ex, ey, r * 0.42)
        auge = Kugelauge(m, r, ns, sx * 0.2, -0.3, 0.36, plus=1)
        auge.normal = n
        T.append(auge)
    # Federschopf: Federn auf dem Scheitel, neigen sich mit der Ansicht nach hinten
    def schopf(X, Y, a):
        g0 = -a.grad / 2
        s = ""
        if fein:
            for x, g_, l, b in ((-4, -40, 20, 7), (6, 52, 15, 6), (0, -10, 27, 8), (4, 20, 23, 7.5)):
                s += ns.feder(X + x * a.c, -77, g_ + g0, l, b, schaft=False)
        else:
            for d, (bx, by) in (("M-4,-78 C-14,-86 -20,-98 -16,-104 C-10,-100 -6,-90 -2,-80", (-3, -79)),
                                ("M0,-79 C-2,-92 2,-104 8,-108 C10,-100 6,-90 3,-79", (1.5, -79)),
                                ("M4,-78 C12,-88 22,-92 26,-88 C22,-82 14,-78 6,-76", (5, -77))):
                s += ns.flaeche(_drehe_d(d, bx, by, g0, X + bx * a.c - bx))
        return s
    T.append(Bild((0, -78, 2), am_ort(schopf, -78), plus=-30, box=lambda a: (-24, -34, 30, 0)))
    # Schnabel: von vorn wie gezeichnet (Haken nach rechts), im Profil ein großer Haken nach vorn
    zf = leib.z_vorn(0, -45)

    def schnabel(X, Y, a):
        if a.grad < 60:
            dx = X
            if fein:
                unten = [(-7.4, -42.6, "e"), (-3.4, -38.2), (1.2, -36.4), (4.6, -34.8, "e"), (1.4, -32.4), (-3.2, -34.2),
                         (-6.4, -38.6)]
                oben = [(-8, -45), (-7.5, -51.5), (0, -54.5), (8, -52), (11.5, -45), (10.5, -37), (6.5, -31, "e"),
                        (6, -36.5), (3, -41.5), (-3, -43.5)]
                sh = lambda P: [(x + dx, y) + tuple(e) for x, y, *e in P]
                return ns.tinte(form(sh(unten))) + ns.tinte(form(sh(oben)))
            from geruest import wandle
            sh = lambda d: wandle(d, lambda x, y: (x + dx, y))
            return (ns.flaeche(sh("M-5,-41 C-4,-33 1,-29 5,-31 C5,-35 2,-39 -5,-41 Z"), FL, 2.0)
                    + f'<path d="{sh("M-7,-44 C-7,-53 7,-55 10,-47 C12,-41 9,-35 5,-33 C6,-39 3,-43 -7,-44 Z")}" '
                      f'fill="{ink}" stroke="{ink}" stroke-width="1.4" stroke-linejoin="round"/>')
        b = X - 6      # Ansatz im Gesicht
        oben = [(b + 1, -54.5), (b + 8, -55.5), (b + 14.5, -51.5), (b + 17, -44), (b + 16, -37), (b + 12.5, -31.5, "e"),
                (b + 11, -36.5), (b + 7.5, -40.5), (b + 2, -42), (b - 1.5, -46), (b - 1.5, -51.5)]
        unten = [(b + 2.5, -40, "e"), (b + 7, -39), (b + 10, -36.5, "e"), (b + 6.5, -33.2), (b + 2, -34), (b - 0.5, -37)]
        if fein:
            return ns.tinte(form(unten)) + ns.tinte(form(oben))
        return ns.flaeche(form(unten), FL, 2.0) + (f'<path d="{form(oben)}" fill="{ink}" stroke="{ink}" '
                                                    f'stroke-width="1.4" stroke-linejoin="round"/>')
    T.append(Bild((0, -45, zf), am_ort(schnabel, -45), plus=2, box=lambda a: (-8, -12, 18, 14)))
    # Füße
    def fuesse(X, Y, a):
        s = ""
        for sx in (-1, 1):
            x = sx * 7 * a.c + (2 - sx * 2.5) * a.s
            if fein:
                s += ns.linie(f"M{f(x)},-12 L{f(x)},-4", 2.5)
                s += ns.linie(f"M{f(x - 5)},0 L{f(x)},-4 L{f(x + 5)},0 M{f(x - 2)},0.5 L{f(x)},-4 L{f(x + 2)},0.5", 2.0)
            else:
                s += ws.zehen(x) + ws.linie(f"M{f(x)},-10 L{f(x)},-4", 2.5)
        return s
    # regt("oben", schieben=(0, 4)) im CI: alles über den Füßen nickt
    for t in T:
        t.gelenke = (("oben", "s", (0.0, 4.0, 0.0)),)
    T.append(Bild((0, -5, 0), am_ort(fuesse, -5), plus=-60, box=lambda a: (-14, -8, 14, 6)))
    return T


def papagei_zeichen(ns):
    def z(box, a):
        x0, y0, x1, y1 = box
        x = x1 - 14 if a.grad < 30 else x1 + 4
        return ns.ausruf(x, -82), (x0, max(x1, x + 3)), -98
    return z
