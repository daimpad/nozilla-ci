#!/usr/bin/env python3
"""Prüft, dass CLAUDE.md und KURZREFERENZ.md nur auf Dateien verweisen, die es gibt.

Beide Dateien sind der kurze Einstieg in die Regeln. Ein Verweis auf eine umbenannte
Regeldatei, ein Skript oder eine Probe führt eine Sitzung ins Leere. Geprüft wird jeder
Name in Backticks, der wie ein Pfad aussieht (Endung oder Schrägstrich am Ende), und
jedes Ziel eines Markdown-Links ohne Adresse im Netz.

Aufruf: python3 scripts/pruefe-verweise.py
"""
import glob
import os
import re
import sys

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATEIEN = ["CLAUDE.md", "KURZREFERENZ.md"]
ENDUNGEN = r"\.(md|py|json|svg|mjs|js|html|txt)$"
# Entsteht erst beim Bau der Seite oder liegt im Ordner einer Serie, nicht in diesem Repository.
AUSNAHMEN = {"_site/", "ci/bibliothek.html", "ci/spezialeffekte.html", "namen-ausnahmen.txt", "*faktenpruefung*.md"}


def gibt_es(name: str) -> bool:
    name = name.split("#")[0]
    if os.path.exists(os.path.join(WURZEL, name)):
        return True
    # Kurzform ohne Ordner (`aussehen.json`, `regeln.json`): irgendwo im Repository.
    return bool(glob.glob(os.path.join(WURZEL, "**", name), recursive=True))


def fehlende(text: str) -> list[str]:
    namen = set(re.findall(r"`([^`\s]+)`", text))
    namen |= {z for z in re.findall(r"\]\(([^)\s]+)\)", text) if not z.startswith(("http", "#", "mailto:"))}
    aus = []
    for name in sorted(namen):
        if name in AUSNAHMEN or any(z in name for z in "<>…*|"):
            continue
        if not (re.search(ENDUNGEN, name.split("#")[0]) or name.endswith("/")):
            continue
        if not gibt_es(name):
            aus.append(name)
    return aus


def main() -> int:
    fehler = 0
    for datei in DATEIEN:
        with open(os.path.join(WURZEL, datei), encoding="utf-8") as f:
            for name in fehlende(f.read()):
                print(f"✗ {datei}: `{name}` gibt es nicht")
                fehler += 1
    if fehler:
        print(f"{fehler} Verweis(e) ins Leere. Datei umbenannt? Dann den Verweis nachziehen.")
        return 1
    print("✓ Verweise in CLAUDE.md und KURZREFERENZ.md führen zu vorhandenen Dateien")
    return 0


if __name__ == "__main__":
    sys.exit(main())
