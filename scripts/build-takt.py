#!/usr/bin/env python3
"""Treffer der Spezialeffekte messen: Wann schlägt eine Bewegung auf? (EFFEKTE.md, Takt)

Die Hintergrundmusik gibt den Takt vor (VIDEO.md §6). Damit ein Motiv zu ihr passt, muss feststehen, in welchem
Bild etwas landet, anhält, einrastet oder umschlägt. Das wird gemessen, nicht von Hand gepflegt: Jeder Effekt läuft
einmal im Browser (scripts/effekt-bilder.mjs, "messen"), je Bild steht fest, wie viel der Fläche sich ändert.

    Treffer   ein Bild, nach dem die Bewegung abbricht, in dem das Bild umspringt oder eine Bewegung
              schlagartig beginnt; mit Stärke von 0 bis 1. Der stärkste ist der Höhepunkt.
    Ruhe      Bilder, in denen sich so gut wie nichts ändert. Dort darf scripts/effekte.py ein Bild
              länger halten oder überspringen, ohne dass es jemand sieht.

Ergebnis: project/effekte/takt.json. effekte.py legt damit die Treffer auf die Viertel, wenn die Szene
auf dem Raster der Musik liegt (stimme.raster).

    python3 scripts/build-takt.py                 fehlende und geänderte Effekte messen (Playwright)
    python3 scripts/build-takt.py <paket …>       diese Pakete messen
    python3 scripts/build-takt.py --alle          alle messen (etwa 7 Minuten)
    python3 scripts/build-takt.py --check         Datei prüfen; nennt Effekte, die neu zu messen sind
    python3 scripts/build-takt.py --selbsttest    Erkennung und Legen auf den Takt an gerechneten Verläufen
"""

import hashlib
import importlib.util
import json
import os
import statistics
import subprocess
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORT = os.path.join(CI, "project", "effekte")
TAKT = os.path.join(ORT, "takt.json")

# Millionstel der Bildfläche: Darunter sieht niemand, ob ein Bild steht oder läuft (Blinzeln, Zittern einer Linie)
RUHE = 250
ABSTAND = 8             # Bilder zwischen zwei Treffern; näher beieinander sind sie einer
SCHWACH = 0.3           # schwächere Treffer zählen nicht
HOECHSTENS = 10         # Treffer je Effekt
# Angesehen und berichtigt: Hier sitzt der Höhepunkt woanders als die größte gemessene Änderung
HAND = {
    "kulisse": 78,        # die Wand schlägt auf; gemessen war das Ende ihres Wackelns
    "karten": 202,        # das Kartenhaus liegt; gemessen war das Ende des Wackelns vor dem Einsturz
}


def _lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def stand(paket):
    """Prüfsumme der Zeichnung eines Pakets. kern/ zählt nicht mit: Eine andere Hand verschiebt keinen Treffer."""
    with open(os.path.join(ORT, "pakete", paket, "effekte.js"), "rb") as fh:
        return hashlib.sha256(fh.read().replace(b"\r\n", b"\n")).hexdigest()[:12]


# ── Auswertung ─────────────────────────────────────────────────────────────
def treffer(werte):
    """[[Bild, Stärke], …] aus der Änderung je Bild, der stärkste zuerst genannte Höhepunkt trägt 1."""
    n = len(werte)
    lebhaft = sorted(w for w in werte if w > RUHE)
    if not lebhaft:
        return []
    voll = max(lebhaft[int(0.9 * (len(lebhaft) - 1))], 2000)
    v = [min(w / voll, 2.0) for w in werte]
    mittel = lambda a, b: statistics.fmean(v[max(a, 0):b]) if max(a, 0) < b and v[max(a, 0):b] else 0.0
    mitte = lambda a, b: statistics.median(v[max(a, 0):b]) if v[max(a, 0):b] else 0.0
    staerke = []
    for f in range(n):
        halt = min(mittel(f - 2, f + 1), v[f] * 1.5) - mittel(f + 1, f + 6)          # Bewegung bricht ab
        start = (min(mittel(f, f + 3), v[f] * 1.5) - mittel(f - 5, f)) * 0.8 if f > 2 else 0   # Bewegung setzt schlagartig ein
        sprung = v[f] - max(mitte(f - 6, f), mitte(f + 1, f + 7))                    # einzelnes Bild springt um
        staerke.append(max(halt, start, sprung, 0) if werte[f] > RUHE else 0)
    aus = []
    for f in sorted(range(n), key=lambda f: (-staerke[f], f)):
        if staerke[f] <= 0 or len(aus) == HOECHSTENS:
            break
        if all(abs(f - g) >= ABSTAND for g, _ in aus):
            aus.append((f, staerke[f]))
    groesste = aus[0][1] if aus else 0
    if groesste < SCHWACH / 2:      # gleichmäßige Bewegung ohne Schlag: Der Höhepunkt ist ihre schnellste Stelle
        glatt = [mittel(f - 3, f + 4) for f in range(n)]
        return [[max(range(n), key=lambda f: glatt[f]), 1.0]]
    return sorted([f, round(s / groesste, 2)] for f, s in aus if s / groesste >= SCHWACH)


def mit_hand(kennung, liste):
    """Treffer mit dem Höhepunkt, den HAND für diesen Effekt nennt."""
    if kennung not in HAND:
        return liste
    f = HAND[kennung]
    return sorted([[f, 1.0], *([g, round(s * 0.9, 2)] for g, s in liste if abs(g - f) >= ABSTAND)])


def ruhe(werte):
    """[[erstes, letztes], …] Strecken von Bildern, die sich vom vorigen so gut wie nicht unterscheiden."""
    aus = []
    for f in range(1, len(werte)):
        if werte[f] <= RUHE:
            if aus and aus[-1][1] == f - 1:
                aus[-1][1] = f
            else:
                aus.append([f, f])
    return aus


def laenge(e):
    """Bilder bis zum letzten Schluss des Effekts: Was danach kommt, führt im Musterbogen zum Anfang zurück und nie in den Film."""
    return max([e.get("ende") or 0, *(b for b, _ in e.get("enden", {}).values())]) or e["bilder"]


def auswertung(kennung, e, werte):
    """Eintrag in takt.json. Endet der Effekt auf Wunsch früher, stehen die Treffer bis dahin eigens unter „enden“:
    Dort ist oft ein anderer der stärkste."""
    film = werte[:laenge(e)]
    aus = {"bilder": len(werte), "treffer": mit_hand(kennung, treffer(film)), "ruhe": ruhe(film)}
    frueher = {b for b, _ in e.get("enden", {}).values() if b < len(film)}
    if frueher:
        aus["enden"] = {str(b): treffer(werte[:b]) for b in sorted(frueher)}
    return aus


# ── Messen ─────────────────────────────────────────────────────────────────
def messe(eintraege):
    """{kennung: Änderung je Bild} aus dem Browser."""
    auftraege = [{"js": e["js"], "paket": e["paket"], "variante": next(iter(e.get("varianten") or {}), ""), "messen": True}
                 for e in eintraege.values()]
    with tempfile.TemporaryDirectory(prefix="takt-") as o:
        von, nach = os.path.join(o, "auftrag.json"), os.path.join(o, "werte.json")
        with open(von, "w", encoding="utf-8") as fh:
            json.dump({"effekte": auftraege}, fh)
        if subprocess.run(["node", os.path.join(CI, "scripts", "effekt-bilder.mjs"), von, nach]).returncode:
            sys.exit("✗ Takt: Die Effekte lassen sich nicht messen")
        with open(nach, encoding="utf-8") as fh:
            return dict(zip(eintraege, json.load(fh)))


def lies():
    if not os.path.isfile(TAKT):
        return {}
    with open(TAKT, encoding="utf-8") as fh:
        return json.load(fh)["effekte"]


def schreibe(alle):
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    kopf = ("Erzeugt von scripts/build-takt.py: je Effekt die Treffer [Bild, Stärke] und die ruhigen Strecken "
            "[erstes, letztes Bild]; stand ist die Prüfsumme seines Pakets")
    with open(TAKT + ".partial", "w", encoding="utf-8", newline="\n") as fh:
        fh.write('{"erklaerung": ' + j(kopf) + ',\n "effekte": {\n'
                 + ",\n".join(f"  {j(k)}: {j(alle[k])}" for k in sorted(alle)) + "}}\n")
    os.replace(TAKT + ".partial", TAKT)


def veraltet(register, da, staende):
    return [k for k, e in register.items() if k not in da or da[k]["stand"] != staende[e["paket"]] or da[k]["bilder"] != e["bilder"]]


def selbsttest():
    EF = _lade("effekte.py", "effekte_takt")
    falsch = []

    def gleich(name, ist, soll):
        if ist != soll:
            falsch.append(f"{name}: {ist} statt {soll}")

    fall = [0] * 10 + [800 * i for i in range(1, 21)] + [0] * 30                 # wird schneller und schlägt in Bild 29 auf
    gleich("Aufschlag", treffer(fall), [[29, 1.0]])
    gleich("Ruhe", ruhe(fall), [[1, 9], [30, 59]])
    schnitt = [0] * 40 + [90000] + [0] * 40                                       # das Bild springt einmal um
    gleich("Sprung", treffer(schnitt), [[40, 1.0]])
    gleich("steht nur", treffer([0] * 50), [])
    gleich("gleichmäßig", len(treffer([0] + [5000 + i % 2 for i in range(60)] + [4000, 3000, 2000, 1200, 600, 300] + [0] * 9)) >= 1, True)

    viertel = {round(k * 75 / 7) for k in range(200)}
    t = {"treffer": [[20, 0.5], [47, 1.0], [70, 0.6]], "ruhe": [[25, 40], [52, 65]]}
    ab, plan, lage = EF.auf_takt(t, 90, 0, 0, 10, viertel.__contains__)
    gleich("alle Treffer liegen", [b in viertel for b, _ in lage], [True] * 3)
    gleich("jeder Treffer zeigt sein Bild", [plan[b - ab] for b, _ in lage], [20, 47, 70])
    gleich("nur in der Ruhe gedehnt", all(b - a in (0, 1) or b - a == 2 and any(v <= a + 1 <= w for v, w in t["ruhe"]) for a, b in zip(plan, plan[1:])), True)
    gleich("nichts fehlt am Rand", (plan[0], plan[-1]), (0, 89))
    gleich("Beginn der Szene wartet", ab, 0)
    ab, plan, lage = EF.auf_takt({"treffer": [[20, 0.4], [47, 1.0]], "ruhe": []}, 90, 0, 0, 10, viertel.__contains__)
    gleich("ohne Ruhe zählt der Höhepunkt", (ab + plan.index(47) in viertel, [b for b in plan if b]), (True, list(range(1, 90))))
    gleich("ohne Treffer bleibt alles", EF.auf_takt({"treffer": [], "ruhe": []}, 5, 12, 5, 5, viertel.__contains__), (12, [0, 1, 2, 3, 4], []))
    for x in falsch:
        print("✗", x)
    print("Selbsttest Takt", "fehlgeschlagen" if falsch else "bestanden")
    return 1 if falsch else 0


def main():
    if "--selbsttest" in sys.argv:
        return selbsttest()
    with open(os.path.join(ORT, "register.json"), encoding="utf-8") as fh:
        register = json.load(fh)["effekte"]
    staende = {p: stand(p) for p in {e["paket"] for e in register.values()}}
    da = {k: v for k, v in lies().items() if k in register}
    alt = veraltet(register, da, staende)
    if "--check" in sys.argv:
        kaputt = [k for k, v in da.items() if v["bilder"] == register[k]["bilder"]
                  and any(not 0 <= f < v["bilder"] for f, _ in v["treffer"])]
        if kaputt:
            sys.exit(f"✗ takt.json: Treffer außerhalb des Effekts: {', '.join(kaputt)}")
        # Kein Fehler: Wer ein Motiv ändert, soll nicht am Takt hängen bleiben. Ein ungemessenes läuft ungelegt.
        if alt:
            print(f"Hinweis: {len(alt)} Effekte neu messen (python3 scripts/build-takt.py): {', '.join(alt[:12])}{' …' if len(alt) > 12 else ''}")
        print(f"✓ Takt: {len(da) - len([k for k in alt if k in da])} von {len(register)} Effekten gemessen")
        return 0
    namen = [x for x in sys.argv[1:] if not x.startswith("--")]
    fremd = set(namen) - set(staende)
    if fremd:
        sys.exit(f"✗ Paket gibt es nicht: {', '.join(sorted(fremd))}")
    dran = {k: e for k, e in register.items() if "--alle" in sys.argv or e["paket"] in namen or not namen and k in alt}
    if dran:
        pakete = sorted({e["paket"] for e in dran.values()})
        r = subprocess.run([sys.executable, os.path.join(CI, "scripts", "build-effekte.py"), "--szenen", *pakete])
        if r.returncode:
            return 1
        for k, werte in messe(dran).items():
            da[k] = {"stand": staende[register[k]["paket"]], **auswertung(k, register[k], werte)}
    schreibe(da)
    print(f"✓ {len(dran)} Effekte gemessen, {len(da)} von {len(register)} in takt.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
