#!/usr/bin/env python3
"""Schneidet die Schnipsel der Collagefiguren neu und schreibt project/effekte/collage/teile-*.json (COLLAGE.md, Ein Teil ergänzen).

    python3 scripts/collage/schneide.py <ordner mit den Fotos> [Teil …]

Die Fotos liegen nicht im Repository. quellen.json nennt zu jedem Teil das Foto und seine Seite; im Ordner heißt es wie dort, etwa ISB123.jpg.
Mit Teilen werden nur die genannten neu geschnitten, die übrigen bleiben. Braucht numpy, scipy, opencv-python-headless und Pillow."""
import json, os, subprocess, sys, tempfile
HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(HIER, "..", "..", "project", "effekte", "collage")
FELDER = ("b", "h", "q", "s", "k", "png", "g", "p", "sohle")


def main():
    if len(sys.argv) < 2 or not os.path.isdir(sys.argv[1]):
        sys.exit(__doc__)
    fotos, nur = os.path.abspath(sys.argv[1]), sys.argv[2:]
    with tempfile.TemporaryDirectory() as tmp:
        laeufe = [(s, os.path.join(tmp, f"{t}-{s}.json"), subprocess.Popen([sys.executable, os.path.join(HIER, f"teile_{t}.py"), fotos, os.path.join(tmp, f"{t}-{s}.json"), *nur],
                   env=dict(os.environ, STUFE=s), stdout=subprocess.DEVNULL)) for s in ("gross", "mittel", "klein") for t in ("vier", "zwoelf", "dutzend", "acht", "alltag", "buero", "haende", "miene")]
        if any([p.wait() for _, _, p in laeufe]):
            sys.exit("✗ Schnipsel: Ein Teileskript ist gescheitert")
        for s in ("gross", "mittel", "klein"):
            pfad = os.path.join(ZIEL, f"teile-{s}.json")
            alt = json.load(open(pfad, encoding="utf-8")) if nur else {}
            for x, datei, _ in laeufe:
                if x == s:
                    alt.update({n: {k: t[k] for k in FELDER} for n, t in json.load(open(datei)).items()})
            with open(pfad, "w", encoding="utf-8") as fh:
                fh.write("{\n" + ",\n".join(f'{json.dumps(n)}:{json.dumps(t, separators=(",", ":"))}' for n, t in sorted(alt.items())) + "\n}\n")
            print(f"✓ {s}: {len(alt)} Teile")


if __name__ == "__main__":
    main()
