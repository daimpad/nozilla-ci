#!/usr/bin/env python3
"""Kurzkatalog: alle Namen, die eine Szene aus project/kamera/ aufrufen kann.

Eine Szenenbeschreibung zeichnet nichts neu, sie nennt fertige Teile beim Namen.
Dieses Skript sammelt die Namen aus den Tabellen der Bauskripte und aus den
Registern und schreibt sie nach KATALOG.md, gegliedert nach dem Feld, in das der
Name gehört. Wer eine Szene beschreibt, liest den Katalog und VIDEO.md; die
ausführlichen Regeln (FIGUR.md, DINGE.md, ORTE.md, WESEN.md, TIERE.md) erst, wenn
ein Teil Fragen aufwirft.

Der Katalog ist erzeugt: geändert werden die Bauskripte, nicht KATALOG.md.

    python3 scripts/build-katalog.py           schreiben
    python3 scripts/build-katalog.py --check   prüfen, ob der Katalog aktuell ist und
                                               kein Name in zwei Feldern steht
"""

import glob
import importlib.util
import json
import os
import sys

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIEL = os.path.join(CI, "KATALOG.md")


def lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def lies(*teile):
    with open(os.path.join(CI, *teile), encoding="utf-8") as fh:
        return json.load(fh)


def code(namen):
    return ", ".join(f"`{n}`" for n in namen)


def nach_gruppe(eintraege):
    """Ausdrücke und Gesten in der Reihenfolge ihrer Gruppen: [(gruppe, [kennung, …]), …]."""
    gruppen = {}
    for kennung, e in eintraege.items():
        gruppen.setdefault(e["gruppe"], []).append(kennung)
    return list(gruppen.items())


def sammle():
    """Alle Namen je Feld einer Szene, aus denselben Quellen wie die Vorlagen."""
    dinge = lade("build-dinge.py", "build_dinge")
    figur = lade("build-figur.py", "build_figur")
    ausdruck = lade("build-ausdruck.py", "build_ausdruck")
    tiere = lade("build-tiere.py", "build_tiere")
    wesen = lade("build-wesen.py", "build_wesen")
    zustaende = lies("project", "dinge", "zustaende.json")["dinge"]
    orte = lies("project", "orte", "orte.json")
    aussehen = lies("project", "assets", "figur", "aussehen", "aussehen.json")
    regeln = lies("project", "kamera", "regeln.json")
    video = lies("VIDEO.json")
    fassungen = lies("project", "assets", "wesen", "fassungen.json")

    laeufe = {}
    for lauf, e in dinge.LAEUFE.items():
        for d in e["dinge"]:
            laeufe.setdefault(d, []).append(lauf)

    teile = {}
    for kennung, e in aussehen["teile"].items():
        teile.setdefault(e["gruppe"], []).append(kennung)

    mit_fassung = sorted({e["schluessel"] for e in fassungen["fassungen"]})

    return {
        "dinge": [(k, name, zustaende.get(k), laeufe.get(k, [])) for k, name, _ in dinge.DINGE],
        "orte": orte,
        "aussehen": [(aussehen["gruppen"][g], teile[g]) for g in aussehen["gruppen"] if g in teile],
        "mimik": list(figur.MIMIKEN),
        "richtungen": [grad for grad, _ in figur.RICHTUNGEN],
        "ausdruck": nach_gruppe(ausdruck.AUSDRUECKE),
        "gesten": nach_gruppe(ausdruck.GESTEN),
        "bewegungen": sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(CI, "project", "bewegung", "*.json"))
                             if os.path.basename(p) != "regeln.json"),
        "tiere": [(k, name, k in tiere.OBEN) for k, name, _ in tiere.TIERE],
        "wesen": [(w[0], w[1], w[2], w[0] in wesen.OBEN) for w in wesen.WESEN],
        "fassungen": mit_fassung,
        "einblendungen": list(regeln["einblendungen"]["arten"]),
        "stufen": list(regeln["stufen"]),
        "uebergaenge": [(k, e["zweck"]) for k, e in video["ablauf"]["uebergaenge"]["arten"].items()],
        "zeichen": sorted(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(CI, "project", "assets", "icon-*.svg"))),
        "motive": [(os.path.basename(q)[:-5], lies("project", "motive", os.path.basename(q)))
                   for q in sorted(glob.glob(os.path.join(CI, "project", "motive", "*.json")))],
        "zeichen_nz": len(glob.glob(os.path.join(CI, "project", "assets", "icons", "nz-*.svg"))),
    }


def doppelte(k):
    """Namen, die in zwei Feldern stehen: Eine Szene nennt einen Namen ohne sein Feld davor,
    etwa unter `an` bei einem Zeichen. Dinge, Tiere und Wesen teilen sich deshalb einen Raum."""
    gesehen, fehler = {}, []
    for feld, namen in (("ding", [d[0] for d in k["dinge"]]), ("tier", [t[0] for t in k["tiere"]]),
                        ("wesen", [w[0] for w in k["wesen"]])):
        for n in namen:
            if n in gesehen:
                fehler.append(f"„{n}“ steht als {gesehen[n]} und als {feld} im Katalog")
            gesehen[n] = feld
    teile = {}
    for gruppe, namen in k["aussehen"]:
        for n in namen:
            if n in teile:
                fehler.append(f"Aussehen „{n}“ steht in {teile[n]} und in {gruppe}")
            teile[n] = gruppe
    return fehler


def text(k):
    z = []
    z += ["# Katalog", "",
          "Alle Namen, die eine Szene aus `project/kamera/` aufrufen kann. Erzeugt von",
          "`scripts/build-katalog.py`: geändert werden die Bauskripte, nicht diese Datei.", "",
          "Eine Szene zeichnet nichts neu. Fehlt ein Teil, ist das eine Lückenmeldung an das CI",
          "und kein Anlass für eine eigene Zeichnung. Regeln zum Film stehen in VIDEO.md, die",
          "ausführlichen Regeln zu einem Teil in der Datei, die sein Abschnitt nennt.", "",
          "## Aufruf", "", "```json",
          '{"ort": "buero", "stimmung": "abend", "ohne": ["pflanze"],',
          ' "dinge": [{"id": "bildschirm", "zustand": "an", "spur": [{"zustand": "erledigt", "ab": 90}]}],',
          ' "figuren": [{"id": "a", "ort": [5.2, 3.1], "theta": 0, "aussehen": ["afro", "runde-brille", "rollkragen"]}],',
          ' "kamera": [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]}',
          "```", "",
          "Dinge eines Orts tragen ihre Kennung aus dem Ort und bekommen nur `zustand` und `spur`.",
          "Jedes weitere Ding nennt `ding` und `ort`. Ohne `ort` der Szene gilt die leere Bühne (`buehne`).",
          "Vollständige Proben: `project/kamera/ort-buero.json`, `project/kamera/aussehen.json`.", ""]

    z += ["## Motive (`project/motive/`)", "",
          "Vorlagen-Szenen für wiederkehrende Situationen: geprüft, ohne Grün und ohne Einblendungen.",
          "Kopieren und anpassen (Aussehen der Personen, Zustände, Spur, Stimme, Einblendungen).",
          "Übersicht: `project/assets/motive/motive-uebersicht.svg`.", ""]
    for name, m in k["motive"]:
        n = len(m["figuren"])
        z.append(f"- `{name}` {m['name']}: Ort `{m['ort']}`, {n} {'Figur' if n == 1 else 'Figuren'}. {m['beschreibung']}")
    z.append("")

    o = k["orte"]
    z += ["## Orte (`ort`, ORTE.md)", ""]
    for kennung, e in o["orte"].items():
        dinge = code(d["id"] for d in e.get("dinge", []))
        art = "Raum" if e["art"] == "raum" else "draußen"
        z.append(f"- `{kennung}` {e['name']} ({art}): {dinge}")
    z += ["", f"Stimmungen (`stimmung`): {code(o['stimmungen'])}. Nicht jede gilt für jeden Ort (ORTE.md).", ""]

    z += ["## Dinge (`ding`, DINGE.md)", "",
          "Jedes Ding blickt nach rechts vorn oder mit `\"blick\": \"links\"` gespiegelt. Hinter dem Namen",
          "stehen die Zustände (`zustand`) und, wo es sie gibt, die leisen Läufe (`leben`).", ""]
    for kennung, name, zust, laeufe in k["dinge"]:
        zeile = f"- `{kennung}` {name}"
        if zust:
            zeile += ": " + code(zust["zustaende"])
            if zust.get("gruen"):
                zeile += f" (grün: {zust['gruen']})"
        if laeufe:
            zeile += "; Leben " + code(laeufe)
        z.append(zeile)
    z.append("")

    z += ["## Figur (`figuren`, FIGUR.md)", "",
          f"Richtungen (`theta`): {', '.join(str(g) for g in k['richtungen'])}. "
          f"Mimik: {code(k['mimik'])}.", "",
          "Aussehen (`aussehen`, höchstens ein Teil je Gruppe; ohne das Feld steht die neutrale Figur):", ""]
    for gruppe, namen in k["aussehen"]:
        z.append(f"- {gruppe}: {code(namen)}")
    z += ["", "Ausdruck:", ""]
    for gruppe, namen in k["ausdruck"]:
        z.append(f"- {gruppe}: {code(namen)}")
    z += ["", "Gesten:", ""]
    for gruppe, namen in k["gesten"]:
        z.append(f"- {gruppe}: {code(namen)}")
    z += ["", f"Bewegungen (`project/bewegung/`): {code(k['bewegungen'])}.", ""]

    z += ["## Tiere (`tiere`, TIERE.md)", "",
          "Nur auf Wunsch oder als Vorschlag, nie von selbst. Ein Tier zählt zu den drei Figuren im Bild.", ""]
    z.append("- " + ", ".join(f"`{kennung}` {name}" + (" (kann von oben kommen)" if oben else "")
                              for kennung, name, oben in k["tiere"]))
    z.append("")

    z += ["## Fabelwesen (`wesen`, WESEN.md)", "",
          "Nur auf Wunsch oder als Vorschlag, und nur, wenn die Szene von der Eigenschaft handelt.",
          "Höchstens ein Wesen je Bild, ein bis zwei je Film.", ""]
    for kennung, name, eigenschaft, oben in k["wesen"]:
        z.append(f"- `{kennung}` {name}: {eigenschaft}" + (" (kann von oben kommen)" if oben else ""))
    z += ["", "Mit `fassung` stehen diese Wesen und Tiere auf ihrem Gerüst und können sich drehen und gehen:",
          code(k["fassungen"]) + ".", ""]

    z += ["## Einblendungen (`einblendungen`, VIDEO.md Abschnitte 5 und 6)", "",
          f"Arten (`art`): {code(k['einblendungen'])}.", "",
          f"Zeichen (`zeichen`): {code(k['zeichen'])}.", "",
          f"Dazu {k['zeichen_nz']} Zeichen `nz-…` in `project/assets/icons/` (ICONS.md).", ""]

    z += ["## Kamera und Übergänge (VIDEO.md Abschnitt 6)", "",
          f"Bildgrößen (`stufe`): {code(k['stufen'])}.", "",
          "Übergänge (höchstens drei je Film, einer je Teil, jeder nur für seinen Zweck):", ""]
    for kennung, zweck in k["uebergaenge"]:
        z.append(f"- `{kennung}`: Zweck `{zweck}`")
    z.append("")
    return "\n".join(z)


def main():
    k = sammle()
    fehler = doppelte(k)
    inhalt = text(k)
    if "--check" in sys.argv:
        try:
            with open(ZIEL, encoding="utf-8") as fh:
                alt = fh.read()
        except FileNotFoundError:
            alt = None
        if alt != inhalt:
            fehler.append("KATALOG.md ist nicht aktuell: python3 scripts/build-katalog.py ausführen")
        for f in fehler:
            print("✗", f)
        if fehler:
            sys.exit(1)
        print(f"✓ Katalog aktuell ({len(inhalt.encode('utf-8')) / 1024:.1f} KB)")
        return
    for f in fehler:
        print("✗", f)
    if fehler:
        sys.exit(1)
    with open(ZIEL + ".partial", "w", encoding="utf-8") as fh:
        fh.write(inhalt)
    os.replace(ZIEL + ".partial", ZIEL)
    print(f"✓ KATALOG.md geschrieben ({len(inhalt.encode('utf-8')) / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
