#!/usr/bin/env python3
"""Vorschaubilder des CI-Editors (ci/ci-editor.html): eine Szene aus dem Alltag und ein Motiv, in den Farben von nozilla.

Der Editor färbt sie im Browser um, mit derselben Regel wie scripts/profil.py. Die Bilder tragen keinen Text, weil der
Editor sie als Bilddatei einsetzt und dort keine Schrift geladen ist. Neu zu bauen, wenn sich Figur, Ort oder Motiv ändern;
das Motiv zeichnet effekt-bilder.mjs, dafür braucht es Node und Playwright.

    python3 scripts/build-profil-vorschau.py
"""
import importlib.util
import json
import os
import re
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIEL = os.path.join(CI, "ci", "editor")
SZENE, MOTIV = "beratung-zu-zweit", "dinge"
FARBEN = {"#FFFEE5", "#FFFFFF", "#000000", "#00FF9C"}


def kamera():
    sys.path.insert(0, os.path.join(CI, "scripts"))
    spec = importlib.util.spec_from_file_location("build_kamera", os.path.join(CI, "scripts", "build-kamera.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def letztes_motivbild(k):
    szene = {"id": "kamera.szene.vorschau", "name": "Vorschau", "version": "1", "status": "entwurf", "beschreibung": "Vorschau",
             "bilder": "auto", "effekt": {"art": MOTIV, "ab": 0}}
    with tempfile.TemporaryDirectory() as tmp:
        pfad = os.path.join(tmp, "vorschau.json")
        with open(pfad, "w", encoding="utf-8") as fh:
            json.dump(szene, fh)
        sz = k.Szene(pfad)
        zeichne, sz.bild = sz.bild, lambda i, ids="b": "" if ids == "b" else zeichne(i, ids)
        x = k.bilder_json(sz)["effekt"]
    bilder = {}
    k.EF.einsetzen({"effekt": dict(x, folge=x["folge"][-1:]), "bilder": bilder})
    return bilder[x["folge"][-1][0]]


def main():
    k = kamera()
    sz = k.Szene(os.path.join(CI, "project", "motive", f"{SZENE}.json"))
    os.makedirs(ZIEL, exist_ok=True)
    for name, bild in (("szene", sz.bild(sz.n - 1)), ("motiv", letztes_motivbild(k))):
        if not bild.startswith("<svg"):
            bild = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">{bild}</svg>'
        fremd = set(re.findall(r"#[0-9A-Fa-f]{6}\b", bild)) - FARBEN
        if fremd or "<text" in bild or "<image" in bild:
            sys.exit(f"✗ {name}: lässt sich nicht umfärben (fremde Farben {sorted(fremd)}, Text oder Rasterbild)")
        with open(os.path.join(ZIEL, f"{name}.svg"), "w", encoding="utf-8", newline="\n") as fh:
            fh.write(bild + "\n")
        print(f"✓ ci/editor/{name}.svg ({len(bild) // 1024} KB)")


if __name__ == "__main__":
    main()
