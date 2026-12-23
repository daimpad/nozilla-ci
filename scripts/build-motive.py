#!/usr/bin/env python3
"""Motive: Vorlagen-Szenen für wiederkehrende Situationen (KATALOG.md, „Motive“).

Ein Motiv ist eine fertige, geprüfte Szene unter project/motive/ im Format von
project/kamera/: ein Ort mit Besetzung, Blickrichtungen und einer Einstellung,
etwa „Beratung zu zweit“. Wer eine Szene beschreibt, kopiert das Motiv in seine
Serie und passt es an (Aussehen der Personen, Zustände, Spur, Stimme,
Einblendungen). So stehen Figuren von Anfang an dort, wo sie nichts verdecken
und nicht in einem Ding stehen.

Motive tragen kein Grün und keine Einblendungen: Das Grün gehört der Aussage
der Szene, nicht der Vorlage. Sie werden mit denselben Regeln geprüft wie jede
Szene (scripts/build-kamera.py, pruefe).

Schreibt nach project/assets/motive/:

    motive-uebersicht.svg    jedes Motiv mit seinem letzten Bild, Name und Kennung

    python3 scripts/build-motive.py           schreiben
    python3 scripts/build-motive.py --check   prüft jedes Motiv und ob der Bogen aktuell ist
"""

import importlib.util
import math
import os
import sys

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(CI, "project", "motive")
OUT = os.path.join(CI, "project", "assets", "motive")
BOGEN = "motive-uebersicht.svg"
GRUEN = "#00FF9C"
FELDER_OHNE = ("einblendungen", "wesen", "tiere", "stimme")   # gehören der Szene, nicht der Vorlage


def lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


K = lade("build-kamera.py", "build_kamera")


def motive():
    """Alle Motive als Szenen, nach Dateiname."""
    return [K.Szene(os.path.join(QUELLE, p)) for p in sorted(os.listdir(QUELLE)) if p.endswith(".json")]


def pruefe(sz):
    """Fehler eines Motivs: die Regeln jeder Szene, dazu die der Vorlage."""
    fehler, _ = K.pruefe(sz)
    d = sz.d
    if d.get("id") != f"motiv.{sz.name}":
        fehler.append(f"Kennung „{d.get('id')}“ statt „motiv.{sz.name}“")
    if not d.get("ort"):
        fehler.append("ein Motiv lädt einen Ort („ort“)")
    if not d.get("figuren"):
        fehler.append("ein Motiv hat eine Besetzung („figuren“)")
    for feld in FELDER_OHNE:
        if d.get(feld):
            fehler.append(f"„{feld}“ gehört der Szene, nicht der Vorlage")
    if any(GRUEN.lower() in sz.bild(i).lower() for i in (0, sz.n - 1)):
        fehler.append("ein Motiv trägt kein Grün")
    return fehler


def bogen(szs, je_zeile=3, w=560):
    h = w * K.H / K.W
    kopf, zh = 52, h + 46
    zeilen = math.ceil(len(szs) / je_zeile)
    breite = 24 + je_zeile * (w + 12)
    hoehe = kopf + zeilen * zh + 12
    A, B, f = K.A, K.B, K.f
    s = f'<rect x="0" y="0" width="{f(breite)}" height="{f(hoehe)}" fill="{B.PAPIER}"/>'
    s += A.text(24, 22, "MOTIVE · VORLAGEN-SZENEN", 12, abstand="0.12em")
    s += A.text(24, 40, f"{len(szs)} Motive · letztes Bild jeder Vorlage, 1920 × 1080, hier verkleinert", 10, gewicht="400")
    for j, sz in enumerate(szs):
        cx = 24 + (j % je_zeile) * (w + 12)
        cy = kopf + (j // je_zeile) * zh
        s += (f'<svg x="{f(cx)}" y="{f(cy)}" width="{f(w)}" height="{f(h)}" viewBox="0 0 {K.W} {K.H}">'
              f'{sz.bild(sz.n - 1, f"m{j}")}</svg>')
        s += f'<rect x="{f(cx)}" y="{f(cy)}" width="{f(w)}" height="{f(h)}" fill="none" stroke="{B.INK}" stroke-width="1.5"/>'
        s += A.text(cx, cy + h + 16, sz.d["name"].upper(), 10, abstand="0.12em")
        s += A.text(cx, cy + h + 32, f"{sz.name} · {sz.d['ort']} · {len(sz.figuren)} "
                    f"{'Figur' if len(sz.figuren) == 1 else 'Figuren'}", 10, gewicht="400")
    return A.svg_datei(s, breite, hoehe, "Motive, Vorlagen-Szenen, Übersicht")


def main():
    szs = motive()
    fehler = [f"{sz.name}: {x}" for sz in szs for x in pruefe(sz)]
    inhalt = bogen(szs)
    ziel = os.path.join(OUT, BOGEN)
    if "--check" in sys.argv:
        try:
            with open(ziel, encoding="utf-8") as fh:
                alt = fh.read()
        except FileNotFoundError:
            alt = None
        if alt != inhalt:
            fehler.append(f"{BOGEN} ist nicht aktuell: python3 scripts/build-motive.py ausführen")
    for x in fehler:
        print("✗", x)
    if fehler:
        sys.exit(1)
    if "--check" in sys.argv:
        print(f"✓ {len(szs)} Motive geprüft, Bogen aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    with open(ziel + ".partial", "w", encoding="utf-8") as fh:
        fh.write(inhalt)
    os.replace(ziel + ".partial", ziel)
    print(f"✓ {len(szs)} Motive geprüft, {BOGEN} geschrieben")


if __name__ == "__main__":
    main()
