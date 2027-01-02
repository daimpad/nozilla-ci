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


def szene_kurz(d):
    """Eine Szene so knapp, wie man sie schreibt: je Eintrag einer Liste eine Zeile."""
    j = lambda x: json.dumps(x, ensure_ascii=False)
    z, felder = [], [f for f in d if f not in ("id", "name", "version", "status", "beschreibung")]
    for n, feld in enumerate(felder):
        v, ende = d[feld], "}" if n == len(felder) - 1 else ","
        kopf = ("{" if n == 0 else " ") + f'"{feld}": '
        if feld == "stimme":
            z.append(kopf + '{"ab": ' + j(v["ab"]) + ', "saetze": [')
            z += ["   " + j(x) + ("," if i < len(v["saetze"]) - 1 else "]}" + ende) for i, x in enumerate(v["saetze"])]
        elif isinstance(v, list) and v and isinstance(v[0], dict):
            for i, x in enumerate(v):
                z.append((kopf + "[" if i == 0 else "   ") + j(x) + ("," if i < len(v) - 1 else "]" + ende))
        else:
            z.append(kopf + j(v) + ende)
    return z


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
        "sinnbilder": dict(dinge.SINNBILDER),
        "miniaturen": list(dinge.MINIATUREN),
        "orte": orte,
        "haelt": [(titel, [n for n, e in ausdruck.HA.HALTEN.items() if (e["griff"] == "beide") == beide]) for titel, beide in
                  (("in beiden Händen, dazu nur `mimik`", True), ("in einer Hand, dazu jede einarmige Geste", False))],
        "aussehen": [(aussehen["gruppen"][g], teile[g]) for g in aussehen["gruppen"] if g in teile],
        "mimik": list(figur.MIMIKEN),
        "sitze": list(dinge.SITZE),
        "richtungen": [grad for grad, _ in figur.RICHTUNGEN],
        "ausdruck": nach_gruppe(ausdruck.AUSDRUECKE),
        "gesten": nach_gruppe(ausdruck.GESTEN),
        "bewegungen": sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(CI, "project", "bewegung", "*.json"))
                             if os.path.basename(p) != "regeln.json"),
        "tiere": [(k, name, k in tiere.OBEN) for k, name, _ in tiere.TIERE],
        "tiermienen": list(tiere.MIENEN), "tierlasten": sorted(tiere.LASTEN),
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
          "## Szene schreiben", "",
          "Eine Szene ist eine JSON-Datei. Das Beispiel ist die geprüfte Probe `project/kamera/haltung.json`",
          "(ohne `id`, `name`, `version`, `status`, `beschreibung`, die jede Szene trägt):", "", "```json"]
    z += szene_kurz(lies("project", "kamera", "haltung.json"))
    z += ["```", "",
          "- `ort` lädt die Bühne mit ihren Dingen (Kennungen unter „Orte“). Ein Ding des Orts bekommt in `dinge`",
          "  nur `{\"id\", \"zustand\", \"spur\": [{\"zustand\", \"ab\" | \"wort\"}]}`, `ohne` lässt es weg, ein weiteres Ding",
          "  nennt `ding` und `ort: [r, l]` (auf einem Tisch `[r, l, z]`). Ohne `ort` der Szene: `buehne: {\"platte\": [a, b], \"hoehe\": 12}`.",
          "- Zeit: `ab` ist ein Bild (30 je Sekunde), `wort: [satz, wort]` ein Stichwort der `stimme`; die Bewegung beginnt",
          "  4 Bilder davor. `woerter` ist die Dauer jedes Worts in Bildern, aus der Vertonung.",
          "- Figur: `ort: [r, l]` auf dem Boden, `theta` wie unten. Haltung von Anfang an: `ausdruck` oder `geste`, dazu",
          "  auf Wunsch `mimik`. In der `spur` steht je Eintrag eines von `bewegung`, `ausdruck`, `geste`, `mimik`.",
          "- Blase: `\"sagt\"` oder `\"denkt\"` an der Figur oder in der `spur`, allein oder neben `ausdruck` und `geste`: ein Zeichen `?` `!` `…` `✓` `✗`,",
          "  `zeilen`, ein Name aus dem Zeichensatz (`icon-calendar`) oder höchstens drei Wörter (`Ab Montag!`); `\"\"` nimmt sie weg (FIGUR.md)",
          "  `{\"geste\": \"stehen\"}` führt zurück in die Grundhaltung, vor Gehen oder Zeigen nötig.",
          "- Sitzen: `\"sitzt\": Stuhl` (ohne `ort` und `theta`) oder in der Spur `hinsetzen` mit `auf`; dann ist `ort` der Sitz",
          "  und `theta` die Richtung des Stuhls. Stimmt es nicht, nennt die Meldung beide Werte.",
          "- Kamera: Die erste Einstellung gilt ab Bild 0, jede weitere ist eine Fahrt (`fahrt`: 30 Bilder). `motive` sind",
          "  `buehne` oder Kennungen; die Stufe muss sie fassen. `versatz: [x, y]` rückt sie in Bildpunkten neben eine Karte.",
          "- Geteiltes Bild: `\"geteilt\": {\"mit\": \"andere-szene.json\", \"wort\": [satz, wort]}` stellt eine zweite Szene, die steht,",
          "  in die rechte Hälfte (`seite: \"links\"` in die linke); die Motive beider rücken von selbst in ihre Hälfte.",
          "- Metapher oder Spezialeffekt, so oft im Film, wie es passt: `\"effekt\": {\"art\": …, \"wort\": [satz, wort]}`, Regel in",
          "  `EFFEKTE.md`, Namen mit ihrem Zweck in `KATALOG-EFFEKTE.md`. Zuerst dort suchen, dann einen Ort nehmen.",
          "- Wer etwas nimmt, reicht, beschriftet, stempelt oder aufhängt, steht in einer Handlung: `HANDLUNG.md`, Dinge dafür in `KATALOG-REQUISITEN.md`.",
          "- Menschen in neuen Szenen sind Collagefiguren aus Fotoschnipseln: in der Handlung `\"collage\": Name`, am Motiv das Feld `collage`; gezeichnet bleiben Figuren unter 200 Bildpunkten und in Räumen schräg von oben. Regel in `COLLAGE.md`, Namen in `KATALOG-COLLAGE.md`.",
          "- Ein Schlüsselgegenstand oder Tier einer Handlung darf aus einem Foto sein: `\"art\": \"collage:telefon\"`, Regel in `COLLAGE.md`, Namen in `KATALOG-COLLAGE.md`.",
          "- Leben: `regung: \"hoert\"` oder `\"spricht\"` an der Figur lässt sie nicken; blinzeln tut jede von selbst. `groesse`",
          "  (0,5 bis 1) macht ein Tier neben Menschen kleiner. Länger als 4 s steht kein Bild ohne Änderung.",
          "- Einblendung: immer mit `id`, `art` und `ort: [x, y]` in Bildpunkten (frei sind 96–1824 × 96–840). `an` statt `ort`",
          "  gibt es nur für `bezeichnung` und `zeichen` an Ding, Wesen oder Tier; an einer Figur nur die `bezeichnung`",
          "  (Name oder Rolle), wenn die Figur danach an ihrem Platz bleibt. `geht: [satz, wort]` schließt sie wieder,",
          "  dann ist ihr Platz frei; eine Karte steht so lange, wie ihr Gedanke dauert.",
          "  Felder je Art: Kopf von `scripts/build-kamera.py`, Abschnitt `einblendungen`.",
          "- Eine Bewegung zur selben Zeit: Fahrt, Spur einer Figur, Zustand eines Dings und Einblendung folgen einander.",
          "  Ein Wechsel der Haltung dauert 15 Bilder. Unbekannte Felder an der Figur sind ein Fehler.",
          "- Grün: höchstens eine Stelle je Bild, nie die Figur (Häkchen einer Geste, Zustand eines Dings oder Marker `*wort*`).",
          "- Prüfen: In einer Serie rechnet `animationssystem/werkzeuge/szene.py <szene.json> <ziel>.szene.json` (REZEPT.md,",
          "  Schritt 4) die Szene mit diesen Regeln und nennt Fehler und Hinweise mit Bildnummer.", ""]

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
        if kennung in k["sinnbilder"]:
            zeile += f" (Sinnbild, kleiner als die Figur; neben Personen: {k['sinnbilder'][kennung]})"
        if kennung in k["miniaturen"]:
            zeile += " (Miniatur, nur in der Übersicht `quartier`)"
        z.append(zeile)
    z.append("")

    z += ["## Figur (`figuren`, FIGUR.md)", "",
          f"Richtungen (`theta`): {', '.join(str(g) for g in k['richtungen'])}. "
          f"Mimik (`mimik`, nur das Gesicht): {code(k['mimik'])}.", "",
          f"Sitze (`sitzt`, `auf`): {code(k['sitze'])}.", "",
          "Aussehen (`aussehen`, je Person genau ein Merkmal, keine Kleidung, FIGUR.md; ohne das Feld steht die neutrale Figur):", ""]
    for gruppe, namen in k["aussehen"]:
        z.append(f"- {gruppe}: {code(namen)}")
    z += ["", "Etwas in der Hand (`haelt`, die ganze Szene lang, FIGUR.md; nehmen, abstellen, weiterreichen: HANDLUNG.md):", ""]
    for gruppe, namen in k["haelt"]:
        z.append(f"- {gruppe}: {code(namen)}")
    z += ["", "Ausdruck (`ausdruck`, ganzer Körper mit Gesicht und Zeichen):", ""]
    for gruppe, namen in k["ausdruck"]:
        z.append(f"- {gruppe}: {code(namen)}")
    z += ["", "Gesten (`geste`; `sitzen` und `gehen` sind in einer Szene `sitzt` und die Bewegung `gehen`):", ""]
    for gruppe, namen in k["gesten"]:
        z.append(f"- {gruppe}: {code(namen)}")
    z += ["", f"Bewegungen (`project/bewegung/`): {code(k['bewegungen'])}.", ""]

    z += ["## Tiere (`tiere`, TIERE.md)", "",
          "Nur auf Wunsch oder als Vorschlag, nie von selbst. Ein Tier zählt zu den drei Figuren im Bild.", ""]
    z.append("- " + ", ".join(f"`{kennung}` {name}" + (" (kann von oben kommen)" if oben else "")
                              for kennung, name, oben in k["tiere"]))
    z.append(f"- Miene (`miene`, Schritt `gesicht` führt hinein): {code(k['tiermienen'])}")
    z.append(f"- Im Maul des Hundes (`traegt`): {code(k['tierlasten'])}")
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
