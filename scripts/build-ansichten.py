#!/usr/bin/env python3
"""Ansichten der Fabelwesen und Tiere auf dem Gerüst (entschieden am 18. Dezember 2026).

Jede Fassung (scripts/build-fassungen.py) steht auf einem kleinen räumlichen Gerüst: die Formen ihrer
Zeichnung werden Körper, Platten, Bilder und Augen im Raum (scripts/wesen/relief.py, je Wesen ein Modell in
scripts/wesen/modelle.py). Gezeichnet wird vorn (0°), schräg (45°) und im Profil (90°); −45° und −90° sind
gespiegelt, eine Rückansicht gibt es nicht. Die Regeln stehen in `WESEN.md` und `TIERE.md`, Abschnitt
Ansichten.

Schreibt:

    project/assets/wesen/wesen-ansichten-1.svg   Fabelwesen, erste Hälfte der Fassungen
    project/assets/wesen/wesen-ansichten-2.svg   Fabelwesen, zweite Hälfte
    project/assets/tiere/tiere-ansichten.svg     Tiere

Je Zeile eine Fassung: ganz links die Fassung, dann −90°, −45°, 0°, 45°, 90°.

Aufruf:

    python3 scripts/build-ansichten.py                       schreibt die Bögen
    python3 scripts/build-ansichten.py --check               prüft, ob sie aktuell sind
    python3 scripts/build-ansichten.py --nur <schlüssel>,…   Arbeitsbogen einzelner Wesen (--ziel <datei.svg>)
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts", "wesen"))

import quelle as Q  # noqa: E402
import geruest as G  # noqa: E402
import relief  # noqa: E402
import modelle as M  # noqa: E402
import modelle_probe as W  # noqa: E402

BH = Q.BH
figur, f = BH.figur, BH.f
INK, PAPIER = BH.INK, BH.PAPIER
HIER = Q.HIER
RICHTUNGEN = [(-90, "PROFIL LINKS"), (-45, "SCHRÄG LINKS"), (0, "VORN"), (45, "SCHRÄG RECHTS"), (90, "PROFIL RECHTS")]

PROBE = {
    ("gorilla", "flaechig"): (W.gorilla, Q.NS_B, W.gorilla_zeichen),
    ("tier:katze", "umriss"): (W.katze, Q.NS_T, None),
    ("tier:katze", "flaechig"): (W.katze, Q.NS_T, None),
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


def zeile(key, stil, linie=False):
    out = []
    svg, box = BH.zeichnung(key, stil)
    out.append(("FASSUNG", svg, box))
    T, zeichen = teile(key, stil)
    st = "bestand" if linie else stil
    for grad, titel in RICHTUNGEN:
        s, box = G.zeichne(T, grad, zeichen)
        mehr = BH.REGEL[st][2]
        out.append((f"{grad}°", stil_svg(s, st), (box[0] - mehr, box[1] - mehr, box[2] + mehr, box[3] + mehr)))
    return out


def bogen(titel, zeilen, k=1.5, breite=1920, rand=40):
    s = figur.text(rand, 40, f"{titel} · ANSICHTEN AUF DEM GERÜST", 14)
    s += figur.text(rand, 62, "Je Fassung ein Gerüst aus den Formen ihrer Zeichnung, gezeichnet vorn, schräg (45°) "
                    "und im Profil (90°); links gespiegelt. Ganz links die Fassung. Regeln: WESEN.md und TIERE.md, "
                    "Abschnitt Ansichten.", 11, "start", "400")
    y = 100
    spalten = 6
    sp_b = (breite - 2 * rand - 60) / spalten
    for j, (grad, tt) in enumerate([(None, "FASSUNG")] + RICHTUNGEN):
        x = rand + 60 * (j > 0) + sp_b * j + sp_b / 2
        s += figur.text(x, y, tt if grad is None else f"{tt} · {grad}°", 11, "middle")
    y += 20
    for key, stil, eintraege in zeilen:
        name = BH.ALLE[key][0]
        hoehe = max(-b[1] for _, _, b in eintraege) * k
        breit = max(b[2] - b[0] for _, _, b in eintraege) * k
        kk = k if breit < sp_b - 16 else k * (sp_b - 16) / breit
        hoehe = max(-b[1] for _, _, b in eintraege) * kk
        oben = y
        boden = y + 30 + hoehe
        s += f'<path d="M{rand} {f(oben)} h{breite - 2 * rand}" stroke="{INK}" stroke-width="2" fill="none"/>'
        s += figur.text(rand, oben + 18, name.upper(), 12)
        s += figur.text(rand + len(name) * 7.6 + 10, oben + 18, dict(BH.STILE)[stil].upper(), 10, "start", "400")
        for j, (tt, svg, (x0, y0, x1, y1)) in enumerate(eintraege):
            mitte = rand + 60 * (j > 0) + sp_b * j + sp_b / 2
            ox = mitte - (x0 + x1) / 2 * kk
            s += f'<g transform="translate({f(ox)} {f(boden)}) scale({f(kk)})">{svg}</g>'
        y = boden + max(40, (max(b[3] for _, _, b in eintraege)) * kk + 24)
    h = y
    return figur.datei(f'<rect width="{breite}" height="{f(h)}" fill="{PAPIER}"/>' + s, 0, 0, breite, h,
                       f"{titel.capitalize()}: Ansichten auf dem Gerüst", 0)


def fassungen():
    a = BH.auswahl()
    return [(key, stil) for key in BH.ALLE if key in a for stil in a[key]]


def boegen():
    """{relativer Pfad: Inhalt} der drei Bögen. Fabelwesen auf zwei Bögen (alle in einem wären als Bild zu
    lang zum Ansehen und Anmerken)."""
    F = fassungen()
    nur_w = [(key, stil) for key, stil in F if not key.startswith("tier:")]
    h = (len(nur_w) + 1) // 2
    teile = (("FABELWESEN · TEIL 1 VON 2", nur_w[:h], os.path.join("project", "assets", "wesen", "wesen-ansichten-1.svg")),
             ("FABELWESEN · TEIL 2 VON 2", nur_w[h:], os.path.join("project", "assets", "wesen", "wesen-ansichten-2.svg")),
             ("TIERE", [(k, s) for k, s in F if k.startswith("tier:")],
              os.path.join("project", "assets", "tiere", "tiere-ansichten.svg")))
    return {datei: bogen(titel, [(key, stil, zeile(key, stil)) for key, stil in liste]) for titel, liste, datei in teile}


def main():
    nur = sys.argv[sys.argv.index("--nur") + 1].split(",") if "--nur" in sys.argv else None
    if nur:
        ziel = sys.argv[sys.argv.index("--ziel") + 1] if "--ziel" in sys.argv else "arbeitsbogen.svg"
        z = [(key, stil, zeile(key, stil)) for key, stil in fassungen()
             if key in nur or key.replace("tier:", "") in nur]
        open(ziel, "w", encoding="utf-8").write(bogen("FABELWESEN UND TIERE", z))
        print(ziel)
        return
    soll = boegen()
    if "--check" in sys.argv:
        alt = [rel for rel, inhalt in soll.items()
               if not os.path.exists(os.path.join(ROOT, rel)) or open(os.path.join(ROOT, rel), encoding="utf-8").read() != inhalt]
        if alt:
            print("✗ Ansichten nicht aktuell — 'python3 scripts/build-ansichten.py' ausführen und committen:")
            for rel in alt:
                print("  " + rel)
            sys.exit(1)
        print(f"✓ Ansichten aktuell ({len(fassungen())} Fassungen auf {len(soll)} Bögen)")
        return
    for rel, inhalt in soll.items():
        with open(os.path.join(ROOT, rel), "w", encoding="utf-8") as d:
            d.write(inhalt)
        print(rel)


if __name__ == "__main__":
    main()
