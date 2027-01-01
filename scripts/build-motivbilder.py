#!/usr/bin/env python3
"""Kleine Bilder aller Motive für die Auswahl im VideoStudio (EFFEKTE.md, Skripte).

Je Motiv ein Bild am Höhepunkt (project/effekte/takt.json), 320 × 180 als WebP, zusammen gut 6 MB. Sie liegen im
Repository, weil das Zeichnen aller Motive mehrere Minuten braucht und die Auswahl sofort dastehen soll.
Kein Film benutzt sie. Motive, die es auch mit Collagefiguren gibt (besetzung.json, COLLAGE.md), haben ein zweites Bild
mit ihnen; beide stehen auf der Bibliotheksseite (build-bibliothek.py).

Ergebnis: project/effekte/bilder/<kennung>.webp und stand.json: je Motiv [Prüfsumme seines Pakets, gezeichnetes Bild].
Mit Collagefiguren dasselbe in project/effekte/bilder/collage/; die Prüfsumme gilt dort auch für die Besetzung.

    python3 scripts/build-motivbilder.py                fehlende und veraltete Bilder zeichnen (Playwright)
    python3 scripts/build-motivbilder.py <paket …>      die Bilder dieser Pakete zeichnen
    python3 scripts/build-motivbilder.py --alle         alle zeichnen (etwa 15 Minuten)
    python3 scripts/build-motivbilder.py --check        nennt Motive, deren Bild fehlt oder veraltet ist

build-takt.py ruft es nach dem Messen auf.
"""

import base64
import hashlib
import importlib.util
import json
import os
import subprocess
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORT = os.path.join(CI, "project", "effekte")
BILDER = os.path.join(ORT, "bilder")
COLLAGE = os.path.join(BILDER, "collage")
BREITE = 320


def _lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def _json(pfad):
    if not os.path.isfile(pfad):
        return {}
    with open(pfad, encoding="utf-8") as fh:
        return json.load(fh)


def bild(e, gemessen):
    """Bild des Motivs, das für es steht: sein Höhepunkt; ohne passende Messung die Mitte."""
    if gemessen and gemessen["bilder"] == e["bilder"] and gemessen["treffer"]:
        return max(gemessen["treffer"], key=lambda x: x[1])[0]
    return e["bilder"] // 2


def datei(ordner, kennung):
    return os.path.join(ordner, kennung + ".webp")


def soll():
    """({kennung: Registereintrag}, {kennung: [Prüfsumme, Bild]})"""
    register = _json(os.path.join(ORT, "register.json"))["effekte"]
    takt = _json(os.path.join(ORT, "takt.json")).get("effekte", {})
    stand = _lade("build-takt.py", "takt_bilder").stand
    summe = {p: stand(p) for p in {e["paket"] for e in register.values()}}
    return register, {k: [summe[e["paket"]], bild(e, takt.get(k))] for k, e in register.items()}


def soll_collage(ziel):
    """({kennung: {Figur: Collagefigur}}, {kennung: [Prüfsumme, Bild]}) der Motive, die es auch mit Collagefiguren gibt."""
    besetzt = {k: e["figuren"] for k, e in _json(os.path.join(ORT, "besetzung.json")).get("motive", {}).items() if e["figuren"] and k in ziel}
    summe = lambda k: hashlib.sha256(json.dumps([ziel[k][0], besetzt[k]], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:12]
    return besetzt, {k: [summe(k), ziel[k][1]] for k in besetzt}


def szenen(register, kennungen):
    pakete = sorted({register[k]["paket"] for k in kennungen})
    if subprocess.run([sys.executable, os.path.join(CI, "scripts", "build-effekte.py"), "--szenen", *pakete]).returncode:
        sys.exit("✗ Motivbilder: Die Musterszenen entstehen nicht")


def zeichne(register, neu, ordner, besetzt=None):
    """Zeichnet die Motive und legt je eines als WebP ab."""
    auftraege = [{"js": register[k]["js"], "paket": register[k]["paket"], "variante": next(iter(register[k].get("varianten") or {}), ""),
                  "klein": BREITE, "bilder": [[f, 1]], **({"collage": besetzt[k]} if besetzt else {})} for k, (_, f) in neu.items()]
    os.makedirs(ordner, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="motivbilder-") as o:
        von, nach = os.path.join(o, "auftrag.json"), os.path.join(o, "bilder.json")
        with open(von, "w", encoding="utf-8") as fh:
            json.dump({"effekte": auftraege}, fh)
        if subprocess.run(["node", os.path.join(CI, "scripts", "effekt-bilder.mjs"), von, nach]).returncode:
            sys.exit("✗ Motivbilder: Die Motive lassen sich nicht zeichnen")
        for k, (url,) in zip(neu, _json(nach)):
            with open(datei(ordner, k), "wb") as fh:
                fh.write(base64.b64decode(url.split(",", 1)[1]))


def schreibe(ordner, stand):
    j, ziel = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":")), os.path.join(ordner, "stand.json")
    with open(ziel + ".partial", "w", encoding="utf-8", newline="\n") as fh:
        fh.write("{\n" + ",\n".join(f"  {j(k)}: {j(stand[k])}" for k in sorted(stand)) + "\n}\n")
    os.replace(ziel + ".partial", ziel)


def main():
    register, ziel = soll()
    besetzt, ziel_collage = soll_collage(ziel)
    namen = [x for x in sys.argv[1:] if not x.startswith("--")]
    fremd = set(namen) - {e["paket"] for e in register.values()}
    if fremd:
        sys.exit(f"✗ Paket gibt es nicht: {', '.join(sorted(fremd))}")
    reihen = []
    for ordner, z, figuren, was in ((BILDER, ziel, None, "Motivbilder"), (COLLAGE, ziel_collage, besetzt, "Motivbilder mit Collagefiguren")):
        da = {k: v for k, v in _json(os.path.join(ordner, "stand.json")).items() if k in z and os.path.isfile(datei(ordner, k))}
        alt = [k for k in z if da.get(k) != z[k]]
        dran = [k for k in z if "--alle" in sys.argv or register[k]["paket"] in namen or not namen and k in alt]
        reihen.append((ordner, z, figuren, was, da, alt, dran))
    if "--check" in sys.argv:
        # Kein Fehler: Ein Motiv ohne Bild steht in der Auswahl mit seinem Text, ein altes zeigt die vorige Fassung
        for _, z, _, was, _, alt, _ in reihen:
            if alt:
                print(f"Hinweis: {len(alt)} {was} neu zeichnen (python3 scripts/build-motivbilder.py): {', '.join(alt[:12])}{' …' if len(alt) > 12 else ''}")
            print(f"✓ {was}: {len(z) - len(alt)} von {len(z)} aktuell")
        return 0
    alle = {k for *_, dran in reihen for k in dran}
    if alle:
        szenen(register, alle)
    for ordner, z, figuren, was, da, _, dran in reihen:
        if dran:
            zeichne(register, {k: z[k] for k in dran}, ordner, figuren)
        if os.path.isdir(ordner):
            for name in os.listdir(ordner):
                if name.endswith(".webp") and name[:-5] not in z:
                    os.remove(os.path.join(ordner, name))
            schreibe(ordner, {**da, **{k: z[k] for k in dran}})
        print(f"✓ {len(dran)} {was} gezeichnet")
    return 0


if __name__ == "__main__":
    sys.exit(main())
