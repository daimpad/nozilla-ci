#!/usr/bin/env python3
"""Kleine Bilder aller Motive für die Auswahl im VideoStudio (EFFEKTE.md, Skripte).

Je Motiv ein Bild am Höhepunkt (project/effekte/takt.json), 320 × 180 als WebP, zusammen gut 6 MB. Sie liegen im
Repository, weil das Zeichnen aller Motive mehrere Minuten braucht und die Auswahl sofort dastehen soll.
Kein Film benutzt sie.

Ergebnis: project/effekte/bilder/<kennung>.webp und stand.json: je Motiv [Prüfsumme seines Pakets, gezeichnetes Bild].

    python3 scripts/build-motivbilder.py                fehlende und veraltete Bilder zeichnen (Playwright)
    python3 scripts/build-motivbilder.py <paket …>      die Bilder dieser Pakete zeichnen
    python3 scripts/build-motivbilder.py --alle         alle zeichnen (etwa 6 Minuten)
    python3 scripts/build-motivbilder.py --check        nennt Motive, deren Bild fehlt oder veraltet ist

build-takt.py ruft es nach dem Messen auf.
"""

import base64
import importlib.util
import json
import os
import subprocess
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORT = os.path.join(CI, "project", "effekte")
BILDER = os.path.join(ORT, "bilder")
STAND = os.path.join(BILDER, "stand.json")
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


def datei(kennung):
    return os.path.join(BILDER, kennung + ".webp")


def soll():
    """({kennung: Registereintrag}, {kennung: [Prüfsumme, Bild]})"""
    register = _json(os.path.join(ORT, "register.json"))["effekte"]
    takt = _json(os.path.join(ORT, "takt.json")).get("effekte", {})
    stand = _lade("build-takt.py", "takt_bilder").stand
    summe = {p: stand(p) for p in {e["paket"] for e in register.values()}}
    return register, {k: [summe[e["paket"]], bild(e, takt.get(k))] for k, e in register.items()}


def zeichne(register, neu):
    """Zeichnet die Motive und legt je eines als WebP ab."""
    pakete = sorted({register[k]["paket"] for k in neu})
    if subprocess.run([sys.executable, os.path.join(CI, "scripts", "build-effekte.py"), "--szenen", *pakete]).returncode:
        sys.exit("✗ Motivbilder: Die Musterszenen entstehen nicht")
    auftraege = [{"js": register[k]["js"], "paket": register[k]["paket"], "variante": next(iter(register[k].get("varianten") or {}), ""),
                  "klein": BREITE, "bilder": [[f, 1]]} for k, (_, f) in neu.items()]
    os.makedirs(BILDER, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="motivbilder-") as o:
        von, nach = os.path.join(o, "auftrag.json"), os.path.join(o, "bilder.json")
        with open(von, "w", encoding="utf-8") as fh:
            json.dump({"effekte": auftraege}, fh)
        if subprocess.run(["node", os.path.join(CI, "scripts", "effekt-bilder.mjs"), von, nach]).returncode:
            sys.exit("✗ Motivbilder: Die Motive lassen sich nicht zeichnen")
        for k, (url,) in zip(neu, _json(nach)):
            with open(datei(k), "wb") as fh:
                fh.write(base64.b64decode(url.split(",", 1)[1]))


def schreibe(stand):
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    with open(STAND + ".partial", "w", encoding="utf-8", newline="\n") as fh:
        fh.write("{\n" + ",\n".join(f"  {j(k)}: {j(stand[k])}" for k in sorted(stand)) + "\n}\n")
    os.replace(STAND + ".partial", STAND)


def main():
    register, ziel = soll()
    da = {k: v for k, v in _json(STAND).items() if k in register and os.path.isfile(datei(k))}
    alt = [k for k in ziel if da.get(k) != ziel[k]]
    if "--check" in sys.argv:
        # Kein Fehler: Ein Motiv ohne Bild steht in der Auswahl mit seinem Text, ein altes zeigt die vorige Fassung
        if alt:
            print(f"Hinweis: {len(alt)} Motivbilder neu zeichnen (python3 scripts/build-motivbilder.py): {', '.join(alt[:12])}{' …' if len(alt) > 12 else ''}")
        print(f"✓ Motivbilder: {len(ziel) - len(alt)} von {len(ziel)} aktuell")
        return 0
    namen = [x for x in sys.argv[1:] if not x.startswith("--")]
    fremd = set(namen) - {e["paket"] for e in register.values()}
    if fremd:
        sys.exit(f"✗ Paket gibt es nicht: {', '.join(sorted(fremd))}")
    dran = [k for k in ziel if "--alle" in sys.argv or register[k]["paket"] in namen or not namen and k in alt]
    if dran:
        zeichne(register, {k: ziel[k] for k in dran})
    if os.path.isdir(BILDER):
        for name in os.listdir(BILDER):
            if name.endswith(".webp") and name[:-5] not in register:
                os.remove(os.path.join(BILDER, name))
        schreibe({**da, **{k: ziel[k] for k in dran}})
    print(f"✓ {len(dran)} Motivbilder gezeichnet")
    return 0


if __name__ == "__main__":
    sys.exit(main())
