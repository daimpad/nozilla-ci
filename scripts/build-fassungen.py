#!/usr/bin/env python3
"""Fassungen der Fabelwesen und Tiere als SVG-Vorlagen (entschieden am 18. Dezember 2026).

Eine Fassung ist eine Zeichnung in einem Stil: Bestand (wie build-wesen.py und build-tiere.py sie
zeichnen), verfeinert, Umriss allein, flächig schwarz (aus Bestand oder verfeinert). Der Stil invertiert
blieb ohne Fassung und steht nicht im Register. Welche Fassungen es gibt und wie die Stile wirken,
steht in `WESEN.md` und `TIERE.md`, Abschnitt Fassungen; gerechnet wird in scripts/wesen/fassungen.py.

Schreibt:

    project/assets/wesen/fassungen/<wesen>-<stil>.svg    je Fassung eines Fabelwesens, ohne Grün
    project/assets/tiere/fassungen/<tier>-<stil>.svg     je Fassung eines Tiers, ohne Grün
    project/assets/wesen/fassungen.json                  alle Fassungen mit Stil, Datei und Prüfsumme
    project/assets/wesen/wesen-fassungen.svg             Übersicht über alle Fassungen

Aufruf:

    python3 scripts/build-fassungen.py           schreibt die Vorlagen
    python3 scripts/build-fassungen.py --check   prüft, ob sie aktuell sind
"""
import hashlib
import importlib.util
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WESEN_OUT = os.path.join(ROOT, "project", "assets", "wesen")
TIERE_OUT = os.path.join(ROOT, "project", "assets", "tiere")


def lade():
    alt = sys.argv
    sys.argv = ["fassungen"]
    try:
        spec = importlib.util.spec_from_file_location("fassungen", os.path.join(ROOT, "scripts", "wesen", "fassungen.py"))
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
    finally:
        sys.argv = alt
    return m


F = lade()

STIL_TEXT = {
    "bestand": "Zeichnung des Bestands, Linie wie gezeichnet",
    "verfeinert": "verfeinerte Zeichnung, Linie wie gezeichnet",
    "umriss": "Umriss allein: kräftige Silhouette, innen Flächen ohne Linien",
    "flaechig": "flächig schwarz: eine Fläche Tinte, Gesicht und Einzelheiten weiß",
    "verfeinert-flaechig": "flächig schwarz aus der verfeinerten Zeichnung",
    "invertiert": "Flächen Tinte, Trennlinien weiß, Augen bleiben",
}


def pfad(key, stil):
    """Pfad relativ zum Repo."""
    if key.startswith("tier:"):
        return os.path.join("project", "assets", "tiere", "fassungen", f"{key[5:]}-{stil}.svg")
    return os.path.join("project", "assets", "wesen", "fassungen", f"{key}-{stil}.svg")


def dateien():
    """{relativer Pfad: Inhalt} aller Vorlagen."""
    a = F.auswahl()
    out, liste = {}, []
    for key in [k for k in F.ALLE if k in a]:
        name, eig, _ = F.ALLE[key]
        for stil in a[key]:
            inhalt = F.einzeln(key, stil)
            p = pfad(key, stil)
            out[p] = inhalt
            liste.append({"schluessel": key, "name": name, "eigenschaft": eig,
                          "art": "tier" if key.startswith("tier:") else "wesen", "stil": stil,
                          "zeichnung": "verfeinert" if stil.startswith("verfeinert") else "bestand",
                          "datei": p.replace(os.sep, "/"),
                          "sha256": hashlib.sha256(inhalt.encode("utf-8")).hexdigest()})
    daten = {
        "stand": "2026-12-18",
        "regeln": "WESEN.md und TIERE.md, Abschnitt Fassungen",
        "stile": {s: STIL_TEXT[s] for s, _ in F.STILE if any(s in v for v in a.values())},
        "ohne_fassung": [F.ALLE[k][0] for k in F.ALLE if k not in a],
        "fassungen": liste,
    }
    out[os.path.join("project", "assets", "wesen", "fassungen.json")] = json.dumps(daten, ensure_ascii=False, indent=1) + "\n"
    out[os.path.join("project", "assets", "wesen", "wesen-fassungen.svg")] = F.uebersicht(a)
    return out


def main():
    check = "--check" in sys.argv
    soll = dateien()
    fehler = []
    for rel, inhalt in soll.items():
        p = os.path.join(ROOT, rel)
        if check:
            if not os.path.exists(p) or open(p, encoding="utf-8").read() != inhalt:
                fehler.append(rel)
            continue
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as d:
            d.write(inhalt)
    # Vorlagen, die es nicht mehr gibt
    for ordner in (os.path.join(WESEN_OUT, "fassungen"), os.path.join(TIERE_OUT, "fassungen")):
        if not os.path.isdir(ordner):
            continue
        for n in sorted(os.listdir(ordner)):
            rel = os.path.relpath(os.path.join(ordner, n), ROOT)
            if rel not in soll:
                if check:
                    fehler.append(rel + " (gehört zu keiner Fassung)")
                else:
                    os.remove(os.path.join(ordner, n))
    if check:
        if fehler:
            print("✗ Fassungen nicht aktuell — 'python3 scripts/build-fassungen.py' ausführen und committen:")
            for x in fehler:
                print("  " + x)
            sys.exit(1)
        print(f"✓ {len(soll) - 2} Fassungen aktuell")
    else:
        print(f"{len(soll) - 2} Fassungen geschrieben")


if __name__ == "__main__":
    main()
