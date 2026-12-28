#!/usr/bin/env python3
"""Übersichten zum Aussehen der Hausfigur (FIGUR.md, „Aussehen“).

Die Teile selbst stehen in scripts/aussehen/ und werden für jede Richtung und
Haltung gerechnet; Vorlagen je Kombination gibt es deshalb nicht. Dieses Skript
schreibt nach project/assets/figur/aussehen/:

    aussehen.json          Register: Kennung, Name und Gruppe jedes Teils
    aussehen-<bogen>.svg   alle Teile nach Gruppen
    aussehen-personen.svg  Beispiele für Kombinationen
    aussehen-haltungen.svg dieselben Personen gedreht, im Gehen, Sitzen, Springen

    python3 scripts/build-aussehen.py           schreiben
    python3 scripts/build-aussehen.py --check   prüfen, ob alles aktuell ist
"""

import importlib.util
import json
import os
import sys

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(CI, "project", "assets", "figur", "aussehen")


def lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


A = lade("build-ausdruck.py", "build_ausdruck")
AU, f = A.AU, A.f

BOEGEN = (
    ("haare", "FRISUREN", ("haare",)),
    ("kopf", "BÄRTE, BRILLEN, KOPFBEDECKUNGEN", ("bart", "brille", "kopfbedeckung")),
    ("kleidung", "KLEIDUNG, SCHUHE, ZUBEHÖR", ("kleidung", "schuhe", "guertel", "handschuhe", "schal")),
    ("koerper", "STATUREN UND MERKMALE", ("statur", "haut", "augenpartie", "zaehne", "arm", "prothese")),
)
SCHNAUZBART_AB = 2      # Unterkante der Augen im Kopfmaß, darüber liegt nie ein Schnauzbart
# Teile, die man von vorn nicht oder kaum sieht
ANSICHT = {"schwanger": 90, "ruecken-gebeugt": 90, "kippa": 135, "pferdeschwanz": 45, "taetowierung": 45, "armprothese": 315, "vokuhila": 135}
PERSONEN = (
    ("afro", "runde-brille", "rollkragen", "turnschuhe"),
    ("vollbart", "schiebermuetze", "fliege-hosentraeger", "halbschuhe-socken"),
    ("bob-mit-pony", "eckige-brille", "blazer", "schwanger"),
    ("kopftuch-gemustert", "langes-kleid"),
    ("zwei-flechtzoepfe", "sommersprossen", "latzhose", "kind"),
    ("dutt", "lesebrille", "falten", "strickjacke", "halbschuhe-socken"),
    ("turban", "langer-bart", "hemd-krawatte"),
    ("pferdeschwanz", "sporttrikot", "gross"),
    ("kochmuetze", "zwirbelbart", "schuerze", "runder-bauch"),
    ("bauhelm", "dreitagebart", "warnweste", "stiefel"),
    ("lang-gewellt", "strohhut", "rock"),
    ("bommelmuetze", "schal", "handschuhe-lang", "gummistiefel"),
    ("locs", "kapuzenpullover", "turnschuhe"),
    ("halbglatze", "schnauzer", "weste", "halbschuhe-socken"),
    ("undercut", "blazer", "breite-schultern"),
    ("lockenmaehne", "t-shirt-hose", "guertel", "armprothese"),
)
GANG = ("schwingen_vor", "schwingen_zurueck")
HALTUNGEN = (
    ("VORN", dict()),
    ("SCHRÄG", dict(theta=45)),
    ("PROFIL", dict(theta=90)),
    ("SCHRÄG HINTEN", dict(theta=135)),
    ("HINTEN", dict(theta=180)),
    ("GEHEN", dict(theta=90, beine="gehen", arme=GANG)),
    ("SITZEN", dict(theta=45, beine="sitzen")),
    ("SPRINGEN", dict(beine="huepfen", arme=("hoch", "hoch"), mund="lachen")),
    ("NACHDENKEN", dict(arme=("haengend", "kinn"), mund="klein", neigung=6)),
    ("DAUMEN HOCH", dict(arme=("haengend", "daumen"), augen="froh")),
)


def bogen(titel, zellen, spalten, sp, ze, k):
    """zellen: (Beschriftung, Teile für figur())."""
    zeilen = -(-len(zellen) // spalten)
    w, h = spalten * sp + 40, zeilen * ze + 60
    s = f'<rect width="{f(w)}" height="{f(h)}" fill="{A.PAPIER}"/>' + A.text(20, 28, titel, 12)
    for i, (name, teile) in enumerate(zellen):
        x, y = 20 + (i % spalten + 0.5) * sp, 50 + (i // spalten + 1) * ze - 30
        s += f'<g transform="translate({f(x)} {f(y)})">{A.figur(k, **teile)}</g>'
        if name:
            s += A.text(x, y + 20, name, 7.5, "middle", "400")
    return A.svg_datei(AU.muster(s) + s, w, h, "Hausfigur, " + titel.capitalize())


def alle():
    dateien = {}
    register = {
        "hinweis": "Erzeugt von scripts/build-aussehen.py; Kennungen für „aussehen“ (FIGUR.md)",
        "gruppen": AU.GRUPPEN,
        "teile": {
            n: {"name": t["name"], "gruppe": t["gruppe"]}
            for n, t in sorted(AU.TEILE.items(), key=lambda q: AU.REIHE.index(q[1]["gruppe"]))
        },
    }
    dateien["aussehen.json"] = json.dumps(register, ensure_ascii=False, indent=1) + "\n"
    for datei, titel, gruppen in BOEGEN:
        teile = [n for g in gruppen for n, t in AU.TEILE.items() if t["gruppe"] == g]
        zellen = [(n, dict(aussehen=(n,), theta=ANSICHT.get(n, 0))) for n in teile]
        dateien[f"aussehen-{datei}.svg"] = bogen(f"AUSSEHEN · {titel}", zellen, 10, 112, 166, 1.0)
    dateien["aussehen-personen.svg"] = bogen(
        "AUSSEHEN · PERSONEN AUS KOMBINIERTEN TEILEN", [("", dict(aussehen=p)) for p in PERSONEN], 8, 150, 200, 1.35
    )
    dateien["aussehen-haltungen.svg"] = bogen(
        "AUSSEHEN · DIESELBEN PERSONEN IN RICHTUNGEN UND HALTUNGEN",
        [(n if i == 5 else "", dict(h, aussehen=p)) for i, p in enumerate(PERSONEN[:6]) for n, h in HALTUNGEN],
        len(HALTUNGEN),
        124,
        172,
        1.1,
    )
    return dateien


def _radius(r, t):
    """Radius eines Strangs an der Stelle t (0 bis 1), zwischen den angegebenen Werten linear."""
    i = min(int(t * (len(r) - 1)), len(r) - 2)
    return r[i] + (r[i + 1] - r[i]) * (t * (len(r) - 1) - i)


def pruefe():
    """Jedes Teil zeichnet sich in allen Richtungen, ohne Grün; die Statur lässt die Grundfigur unberührt."""
    fehler = []
    grund = A.figur(1.0)
    for n in AU.TEILE:
        for th in range(0, 360, 45):
            s = A.figur(1.0, theta=th, aussehen=(n,))
            if "nan" in s or A.SIG in s:
                fehler.append(f"{n} bei {th}°: ungültige Zahl oder Grün")
    for n, t in AU.TEILE.items():  # Schnauzbärte liegen samt Spitzen unter den Augen (Auftraggeber, 28. 12. 2026)
        for x in (t.get("kopf") or []) if t.get("mund_haar") or t.get("mund_zu") else []:
            if type(x).__name__ == "Strang" and min(y - _radius(x.r, i / (len(l) - 1)) for l in x.l for i, (_, y, _) in enumerate(l)) < SCHNAUZBART_AB:
                fehler.append(f"{n}: reicht bis an die Augen")
    if A.figur(1.0) != grund:
        fehler.append("die Grundfigur ändert sich durch das Aussehen einer anderen Figur")
    for falsch, teil in ((("hut",), "unbekanntes Aussehen"), (("afro", "dutt"), "höchstens ein Teil")):
        if teil not in (AU.pruefe(falsch) or ""):
            fehler.append(f"{falsch}: Fehler „{teil}“ erwartet")
    return fehler


def main():
    dateien = alle()
    if "--check" not in sys.argv:
        os.makedirs(OUT, exist_ok=True)
        for name, inhalt in dateien.items():
            with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
                fh.write(inhalt)
        print(f"{len(dateien)} Dateien geschrieben nach project/assets/figur/aussehen/")
        return
    fehler = pruefe()
    vorhanden = set(os.listdir(OUT)) if os.path.isdir(OUT) else set()
    for name, inhalt in dateien.items():
        pfad = os.path.join(OUT, name)
        if name not in vorhanden:
            fehler.append(f"fehlt: {name}")
        elif open(pfad, encoding="utf-8").read() != inhalt:
            fehler.append(f"nicht aktuell: {name}")
    fehler += [f"gehört zu keiner Vorlage: {n}" for n in sorted(vorhanden - set(dateien))]
    if fehler:
        print("✗ Aussehen der Hausfigur:")
        for x in fehler:
            print("  " + x)
        print("  'python3 scripts/build-aussehen.py' ausführen und committen.")
        sys.exit(1)
    print(f"✓ {len(AU.TEILE)} Teile geprüft, {len(dateien)} Dateien zum Aussehen aktuell")


if __name__ == "__main__":
    main()
