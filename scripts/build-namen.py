#!/usr/bin/env python3
"""Pool erfundener Namen prüfen und echte Orte nachtragen (NAMEN.md).

Aufruf:
    python3 scripts/build-namen.py            (schreibt aussprache.pls)
    python3 scripts/build-namen.py --check
    python3 scripts/build-namen.py --geonames <ordner> [--osm <streets.csv>]

--check prüft `project/namen/namen.json`: Größe des Pools, Quoten nach
Geschlecht und Herkunft, keine doppelten Namen, jede Organisation an einem
Ort des Pools, kein Ort des Pools unter den echten Orten, Register nur mit
Namen aus dem Pool.

--geonames liest die Länderdateien DE.txt, AT.txt, CH.txt und LU.txt von
download.geonames.org (CC BY 4.0), dazu aus dem Unterordner alternatenames/
die gleichnamigen Dateien mit den deutschen Namen (München statt Munich) und auf Wunsch die Straßenliste von
OpenPLZ (OSM, ODbL). Es prüft jeden Ort des Pools gegen alle Namen und
Nebennamen dieser Verzeichnisse, auch als Wortteil („Groß X“, „X-Süd“), und
schreibt `echte_orte` (Orte mit mindestens ECHT_AB Einwohnern, für
pruefe-serie.py) und `pruefung` neu.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
DATEI = WURZEL / "project" / "namen" / "namen.json"
PLS = WURZEL / "project" / "namen" / "aussprache.pls"
LAENDER = ("DE", "AT", "CH", "LU")
ECHT_AB = 10000
# Städte, deren Name ein gewöhnliches Wort ist; sie würden jeden Text treffen.
GEMEINE_WOERTER = {"Essen", "Hof", "Halle", "Hagen", "Weil", "Bergen", "Lauf", "Kirchen",
                   "Senden", "Werne", "Mark", "Hamm", "Brühl", "Rheine", "Wedel", "Unna",
                   "Bünde", "Gotha", "Selb", "Zug", "Baar", "Horn", "Wels", "Steyr",
                   "Lahr", "Moers", "Mitte", "Neustadt", "Altstadt", "Nord", "Süd", "Ost",
                   "West", "Wald", "Au", "Laufen", "Freiheit", "Lage", "Haren", "Rain",
                   "Riesa", "Bühl", "Kehl", "Erding", "Peine", "Stelle", "Bogen", "Buch",
                   "Wetter", "Regen", "Neubau", "Stein", "Weiden", "Heide", "Linden", "Burg",
                   "Forst", "Stern", "Hall", "Hard", "Seen", "Gries", "Ried", "Kalk", "Rath",
                   "Lehre", "Recke", "Feucht", "Werder", "Waren", "Much", "Lich", "Haar",
                   "Damme", "Galle", "Esse", "Enger", "Hille", "Hatten", "Lotte", "Roth",
                   "Wehr", "Kamen", "Brake", "Bulle", "Tamm", "Poll", "Wil", "Lend", "Jona",
                   "Favoriten", "Achim", "Gallus", "Mering", "Melle", "Veen", "Leer", "Lohne",
                   "Löhne", "Salem", "Muri", "Verl", "Stetten", "Seelze", "Recke", "Rees",
                   "Planegg", "Langen", "Lingen", "Singen", "Bingen", "Hemer", "Kamenz",
                   "Velen", "Selm", "Mengen", "Gare", "Baden", "Wien"}
# Wien steht als „Vienna“ im Verzeichnis und kommt über die deutschen Namen dazu.
GEMEINE_WOERTER.discard("Wien")
SOLL = {"vornamen": 120, "nachnamen": 80, "orte": 40, "organisationen": 30}
ANTEIL_GESCHLECHT = {"w": 0.45, "m": 0.45, "offen": 0.10}
ANTEIL_INT = 0.30
TOLERANZ = 0.03


def laden() -> dict:
    return json.loads(DATEI.read_text(encoding="utf-8"))


def schreiben(d: dict) -> None:
    DATEI.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def einzelnamen(eintrag: str) -> list[str]:
    """„Kowalski/Kowalska“ sind zwei Formen eines Namens."""
    return [t.strip() for t in eintrag.split("/") if t.strip()]


def aussprache(d: dict) -> str:
    """Aussprachewörterbuch (W3C PLS, Alias) aus `sprich`; für ElevenLabs-Wörterbücher."""
    from xml.sax.saxutils import escape
    zeilen = ['<?xml version="1.0" encoding="UTF-8"?>',
              '<!-- Erzeugt von scripts/build-namen.py aus project/namen/namen.json (sprich). Nicht von Hand ändern. -->',
              '<lexicon version="1.0" xmlns="http://www.w3.org/2005/01/pronunciation-lexicon" alphabet="ipa" xml:lang="de-DE">']
    for teil in ("vornamen", "nachnamen"):
        for x in d[teil]:
            if "sprich" not in x:
                continue
            for form, alias in zip(einzelnamen(x["name"]), einzelnamen(x["sprich"])):
                if form != alias:
                    zeilen.append(f"  <lexeme><grapheme>{escape(form)}</grapheme><alias>{escape(alias)}</alias></lexeme>")
    zeilen.append("</lexicon>")
    return "\n".join(zeilen) + "\n"


def pruefe_pool(d: dict) -> list[str]:
    fehler = []
    for teil, soll in SOLL.items():
        if len(d[teil]) < soll:
            fehler.append(f"{teil}: {len(d[teil])} statt mindestens {soll}")
    v = d["vornamen"]
    for g, anteil in ANTEIL_GESCHLECHT.items():
        ist = sum(x["geschlecht"] == g for x in v) / len(v)
        if abs(ist - anteil) > TOLERANZ:
            fehler.append(f"Vornamen {g}: {ist:.0%} statt {anteil:.0%}")
    for teil in ("vornamen", "nachnamen"):
        ist = sum(x["herkunft"] == "int" for x in d[teil]) / len(d[teil])
        if abs(ist - ANTEIL_INT) > TOLERANZ:
            fehler.append(f"{teil} international: {ist:.0%} statt {ANTEIL_INT:.0%}")
    gesehen: set[str] = set()
    for teil in ("vornamen", "nachnamen", "orte", "organisationen"):
        for x in d[teil]:
            for n in einzelnamen(x["name"]):
                if n.lower() in gesehen and teil != "nachnamen":
                    fehler.append(f"doppelt: {n}")
                gesehen.add(n.lower())
    orte = {o["name"] for o in d["orte"]}
    for o in d["organisationen"]:
        if o.get("geprueft"):   # aus dem Bestand einer Serie, einzeln geprüft
            continue
        if o["ort"] not in orte or o["ort"] not in o["name"]:
            fehler.append(f"Organisation ohne Ort aus dem Pool und ohne Prüfvermerk: {o['name']}")
    echt = {n.lower() for n in d.get("echte_orte", [])}
    for o in orte:
        if o.lower() in echt:
            fehler.append(f"Ort des Pools ist echt: {o}")
    alle = {n for teil in ("vornamen", "nachnamen", "orte", "organisationen")
            for x in d[teil] for n in einzelnamen(x["name"])}
    for n, serie in d.get("belegt", {}).items():
        if n not in alle:
            fehler.append(f"Register nennt {n} ({serie}), der nicht im Pool steht")
    return fehler


def deutsche_namen(geonames: Path) -> dict[str, set[str]]:
    """Deutsche Namen je Eintrag aus alternatenames/<Land>.txt (Sprache „de“), falls vorhanden."""
    de: dict[str, set[str]] = {}
    for land in LAENDER:
        pfad = geonames / "alternatenames" / f"{land}.txt"
        if pfad.exists():
            with pfad.open(encoding="utf-8") as f:
                for zeile in f:
                    p = zeile.split("\t")
                    if len(p) > 3 and p[2] == "de":
                        de.setdefault(p[1], set()).add(p[3])
    return de


def verzeichnis(geonames: Path, osm: Path | None):
    namen: set[str] = set()
    echte: set[str] = set()
    de = deutsche_namen(geonames)
    for land in LAENDER:
        with (geonames / f"{land}.txt").open(encoding="utf-8") as f:
            for zeile in f:
                p = zeile.rstrip("\n").split("\t")
                namen.update({p[1], p[2]})
                namen.update(a for a in p[3].split(",") if a and not any(c.isdigit() for c in a))
                einwohner = int(p[14] or 0)
                if p[6] == "P" and einwohner >= ECHT_AB:
                    formen = {p[1], re.split(r" (?:am|an der|an|in|im|bei|ob der) |\s*\(", p[1])[0]}
                    formen.update(de.get(p[0], ()))   # deutsche Namen (München statt Munich)
                    echte.update(f for f in formen if f not in GEMEINE_WOERTER)
    if osm:
        with osm.open(encoding="utf-8") as f:
            for z in csv.DictReader(f):
                namen.update(v.strip() for k in ("Locality", "Borough", "Suburb") if (v := z[k].strip()))
    worte = {t for n in namen for t in re.split(r"[\s\-/,()]+", n.lower()) if t}
    return {n.lower() for n in namen}, worte, sorted(echte), len(namen)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--geonames", type=Path)
    ap.add_argument("--osm", type=Path)
    a = ap.parse_args()
    d = laden()
    if a.geonames:
        namen, worte, echte, anzahl = verzeichnis(a.geonames, a.osm)
        belegt = [o["name"] for o in d["orte"] if o["name"].lower() in namen or o["name"].lower() in worte]
        if belegt:
            print("Echte Orte im Pool:", ", ".join(belegt))
            return 1
        d["echte_orte"] = echte
        d["pruefung"] = {
            "verzeichnisse": [f"GeoNames {', '.join(LAENDER)} (CC BY 4.0)"] + (["OpenPLZ-Straßenliste aus OSM (ODbL)"] if a.osm else []),
            "namen_im_verzeichnis": anzahl,
            "orte_geprueft": len(d["orte"]),
            "organisationen": "aus Orten des Pools gebildet, deshalb nicht echt; Registerportal nicht abgefragt",
        }
        schreiben(d)
        print(f"✓ {len(d['orte'])} Orte gegen {anzahl} Namen geprüft, {len(echte)} echte Orte ab {ECHT_AB} Einwohnern")
    fehler = pruefe_pool(d)
    for teil in ("vornamen", "nachnamen"):
        for x in d[teil]:
            if "sprich" in x and len(einzelnamen(x["sprich"])) != len(einzelnamen(x["name"])):
                fehler.append(f"sprich passt nicht zu den Formen: {x['name']}")
    pls = aussprache(d)
    if a.check:
        if not PLS.exists() or PLS.read_text(encoding="utf-8") != pls:
            fehler.append("aussprache.pls ist nicht aktuell: build-namen.py ohne --check laufen lassen")
    else:
        PLS.write_text(pls, encoding="utf-8")
    for f in fehler:
        print("✗", f)
    if not fehler:
        print(f"✓ Pool: {len(d['vornamen'])} Vornamen, {len(d['nachnamen'])} Nachnamen, "
              f"{len(d['orte'])} Orte, {len(d['organisationen'])} Organisationen, Quoten eingehalten")
    return 1 if fehler else 0


if __name__ == "__main__":
    sys.exit(main())
