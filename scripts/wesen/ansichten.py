"""Fassungen auf dem Gerüst: Teile und Stil einer Fassung (WESEN.md, Abschnitt Ansichten).

Benutzt von scripts/build-ansichten.py (Bögen) und scripts/build-kamera.py (Szenen) über leben.py,
handlungen.py und gang.py.
"""
import quelle as Q
import relief
import modelle as M
import modelle_probe as W

BH = Q.BH
figur, f = BH.figur, BH.f
INK, PAPIER = BH.INK, BH.PAPIER
HIER = Q.HIER
RICHTUNGEN = [(-90, "PROFIL LINKS"), (-45, "SCHRÄG LINKS"), (0, "VORN"), (45, "SCHRÄG RECHTS"), (90, "PROFIL RECHTS")]

PROBE = {
    ("gorilla", "flaechig"): (W.gorilla, Q.NS_B, W.gorilla_zeichen),
    ("tier:katze", "umriss"): (lambda ns: W.katze(ns, umriss=True), Q.NS_T, None),
    ("tier:katze", "flaechig"): (lambda ns: W.katze(ns, schlitz=0.8), Q.NS_T, None),
    # Anmerkung 16:18: ohne Ausrufezeichen
    ("papagei", "verfeinert"): (lambda ns: W.papagei(ns, "verfeinert"), Q.NS_V, None),
    ("papagei", "flaechig"): (lambda ns: W.papagei(ns, "bestand", Q.NS_WS), Q.NS_B, None),
}


def stil_svg(svg, stil):
    regel, vor, _ = BH.REGEL[stil]
    s = BH.umformen(svg, regel)
    if vor:
        s = BH.umformen(svg, vor) + s
    return s


def teile(key, stil):
    """(Teile, Zeichenfunktion) einer Fassung."""
    if (key, stil) in PROBE:
        modell, ns, zeichen = PROBE[(key, stil)]
        return modell(ns), (zeichen(ns) if zeichen else None)
    svg, box = Q.roh(key, stil)
    fein = stil.startswith("verfeinert")
    ns = Q.NS_V if fein else Q.NS_B
    seite = M.SEITE.get(key, key.startswith("tier:"))
    R = relief.Relief(svg, ns, seite=seite)
    R.stil, R.fein, R.box = stil, fein, box
    M.MODELLE[key](R)
    T = R.fertig()
    aus = {x.i for Fs, _ in R.zeichen_ for x in Fs}
    P = [p for F in R.F for pts, _ in relief.zerlege(F.d) for p in pts if F.i not in aus and "weg" not in F.marken]
    vorn = (min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P))
    return T, R.zeichen_fn(vorn)


def fassungen():
    a = BH.auswahl()
    return [(key, stil) for key in BH.ALLE if key in a for stil in a[key]]
