#!/usr/bin/env python3
"""Spezialeffekte (EFFEKTE.md): Register, Katalog und Musterszenen der Pakete.

Ein Paket liegt unter project/effekte/pakete/<name>/:

    karten.json   je Effekt id, name, text, kategorie, film: {lauf, ende | enden, danach,
                  gruen?, vorher?, motiv?, zweck}; js, wenn der Effekt im Quelltext anders heißt
    effekte.js    die Zeichnung: EFFEKTE[js] = {n, baue(el, variante, o), zeige(f, an), …}
    quelle.py     baut szenen.js aus den Bauskripten des CI (Musterszenen, Figurenbilder)

szenen.js ist erzeugt und liegt nicht im Repository: Es entsteht, sobald jemand das Paket
zeichnet, und neu, wenn sich die Bibliothek ändert.

    python3 scripts/build-effekte.py                    register.json, KATALOG-EFFEKTE.md und KATALOG-REQUISITEN.md schreiben
    python3 scripts/build-effekte.py --check            prüfen, ob beide aktuell sind und jede Karte stimmt
    python3 scripts/build-effekte.py --szenen [paket …] Musterszenen bauen (ohne Namen: alle)
    python3 scripts/build-effekte.py --probe [paket …]  jeden Effekt im Browser zeichnen, Fehler melden (Playwright)
    python3 scripts/build-effekte.py --seite <ziel>     Portalseite <ziel>/ci/spezialeffekte.html samt Musterszenen
                                                        (Workflow „Deploy CI portal“)
"""

import concurrent.futures
import glob
import hashlib
import html
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(CI, "scripts"))
import collage as C  # noqa: E402

ORT = os.path.join(CI, "project", "effekte")
REGISTER = os.path.join(ORT, "register.json")
KATALOG = os.path.join(CI, "KATALOG-EFFEKTE.md")
REQUISITEN = os.path.join(CI, "KATALOG-REQUISITEN.md")
FPS = 30
LAEUFE = ("einmal", "schleife")
DANACH = ("steht", "szene")
ZWEITES = ("bild", "frei")      # `zu` ist nicht die nächste Szene, sondern ein zweites Bild im Effekt; „frei“ heißt freiwillig
# Länge eines Effekts in Bildern: kürzer sieht ihn niemand, länger trägt er keinen Satz mehr
LAENGE = (30, 400)


def lies(pfad):
    with open(pfad, encoding="utf-8") as fh:
        return json.load(fh)


def pakete():
    return sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob(os.path.join(ORT, "pakete", "*", "karten.json")))


def bausteine():
    """Dateien neben kern.js, die jedes Paket benutzen darf (hand.js …), in der Reihenfolge, in der sie laden."""
    return sorted({os.path.basename(p) for p in glob.glob(os.path.join(ORT, "kern", "*.js"))} - {"kern.js", "lies.js", "szenen.js"})


def ordner(paket):
    return os.path.join(ORT, "kern") if paket == "kern" else os.path.join(ORT, "pakete", paket)


# ── Musterszenen ───────────────────────────────────────────────────────────
def stand(paket):
    """Prüfsumme über alles, woraus die Szenen eines Pakets entstehen."""
    h = hashlib.sha256()
    quellen = glob.glob(os.path.join(CI, "scripts", "**", "*.py"), recursive=True) \
        + glob.glob(os.path.join(CI, "scripts", "**", "*.json"), recursive=True) \
        + [p for d in ("bewegung", "dinge", "kamera", "motive", "orte") for p in glob.glob(os.path.join(CI, "project", d, "*.json"))] \
        + glob.glob(os.path.join(ORT, "kern", "*.py")) + glob.glob(os.path.join(ordner(paket), "*.py"))
    # Collagefiguren (COLLAGE.md) zählen nur für Pakete, deren quelle.py sie mitbringt
    collage = {os.path.join(CI, "scripts", n) for n in ("collage.py", "build-collage.py")} | set(glob.glob(os.path.join(CI, "scripts", "collage", "**", "*"), recursive=True))
    quellen, q = [p for p in quellen if p not in collage], os.path.join(ordner(paket), "quelle.py")
    if os.path.isfile(q) and "from collage import" in open(q, encoding="utf-8").read():
        quellen += [os.path.join(CI, "scripts", "collage.py"), os.path.join(ORT, "kern", "collage-stile.js")] + glob.glob(os.path.join(ORT, "collage", "teile-*.json"))
    for p in sorted(quellen):
        h.update(os.path.relpath(p, CI).replace(os.sep, "/").encode())
        with open(p, "rb") as fh:
            h.update(fh.read().replace(b"\r\n", b"\n"))
    return h.hexdigest()


def baue_szenen(paket, summe=None):
    """szenen.js eines Pakets, wenn es fehlt oder die Bibliothek sich geändert hat; nennt den Fehler oder None."""
    d = ordner(paket)
    quelle, ziel, merke = (os.path.join(d, n) for n in ("quelle.py", "szenen.js", "szenen.stand"))
    if not os.path.isfile(quelle):
        return None
    summe = summe or stand(paket)
    if os.path.isfile(ziel) and os.path.isfile(merke) and open(merke, encoding="utf-8").read() == summe:
        return None
    r = subprocess.run([sys.executable, quelle], cwd=ORT, capture_output=True, text=True, encoding="utf-8",
                       env=dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUTF8="1", PYTHONDONTWRITEBYTECODE="1"))
    if r.returncode or not os.path.isfile(ziel):
        return f"{paket}: quelle.py scheitert\n{(r.stderr or r.stdout).strip()[-1200:]}"
    # Figuren stehen hier ohne die Muster ihrer Kleidung: Eine Fläche mit fehlendem Muster bliebe durchsichtig
    # (Auftraggeber, 25. 12. 2026: Hüte und Mützen sind weiß gefüllt)
    with open(ziel, encoding="utf-8") as fh:
        text = fh.read()
    if "url(#nz-au-" in text and 'id="nz-au-' not in text and "id=\\\"nz-au-" not in text:
        with open(ziel, "w", encoding="utf-8") as fh:
            fh.write(re.sub(r"url\(#nz-au-[a-z]+\)", "#FFFFFF", text))
    with open(merke, "w", encoding="utf-8") as fh:
        fh.write(summe)
    return None


def baue_alle(namen):
    with concurrent.futures.ThreadPoolExecutor(max(2, min(8, os.cpu_count() or 2))) as pool:
        return [x for x in pool.map(baue_szenen, namen) if x]


# ── Register ───────────────────────────────────────────────────────────────
def aus_quelltext(namen):
    r = subprocess.run(["node", os.path.join(ORT, "kern", "lies.js"), *namen], capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        sys.exit("✗ Spezialeffekte: Der Quelltext lässt sich nicht lesen\n" + r.stderr.strip()[-1500:])
    return json.loads(r.stdout)


def eintrag(paket, k, js, fehler):
    """Registereintrag einer Karte; Verstöße gehen nach fehler."""
    wer, f = f"{paket}/{k['id']}", k.get("film")
    neu = lambda t: fehler.append(f"{wer}: {t}")
    if not re.fullmatch(r"[a-z][a-z0-9]*(-[a-z0-9]+)*", k["id"]):
        neu("Kennung aus Kleinbuchstaben, Ziffern und Bindestrichen")
    if js is None:
        neu(f"effekte.js kennt „{k.get('js', k['id'])}“ nicht")
        return None
    if js["baue"] != "function" or js["zeige"] != "function" or type(js["n"]) is not int:
        neu("ein Effekt hat n, baue und zeige")
    if not isinstance(f, dict):
        neu("Feld film fehlt")
        return None
    n, vorlage = js["n"], js.get("vorlage")
    fremd = set(f) - {"lauf", "ende", "enden", "danach", "gruen", "vorher", "motiv", "zu", "weg", "zweck"}
    if fremd:
        neu(f"film: unbekanntes Feld „{sorted(fremd)[0]}“")
    if f.get("lauf") not in LAEUFE:
        neu(f"film: lauf ist {' oder '.join(LAEUFE)}")
    if not str(f.get("zweck", "")).strip() or len(f["zweck"]) > 60:
        neu("film: zweck in höchstens 60 Zeichen")
    if type(k.get("nr")) is not int or k["nr"] < 1:
        neu("Feld nr fehlt: Jedes Motiv hat eine feste Nummer")
    aus = {"nr": k.get("nr"), "paket": paket, "js": k.get("js", k["id"]), "name": k["name"], "kategorie": k.get("kategorie"), "zweck": f.get("zweck"),
           "bilder": n, "lauf": f.get("lauf")}
    if f.get("lauf") == "einmal":
        # Kehrt der Effekt zur Szene zurück, geht sie danach weiter; sonst bleibt sein letztes Bild
        schluss = lambda e, d: [e, d or ("szene" if vorlage and e >= n - 2 else "steht")]
        enden = f.get("enden") or {"": f.get("ende")}
        for name, e in enden.items():
            if type(e) is not int or not 1 <= e <= n:
                neu(f"film: ende{' ' + name if name else ''} ist ein Bild von 1 bis {n}")
        # `danach` gilt für alle Schlüsse oder nennt es je Schluss
        danach = f["danach"] if isinstance(f.get("danach"), dict) else dict.fromkeys(enden, f.get("danach"))
        if set(danach) != set(enden) or set(danach.values()) - {None, *DANACH} or "szene" in danach.values() and not vorlage:
            neu("film: danach ist steht oder, auf einer Szene, szene; je Schluss: {schluss: …}")
        if "enden" in f:
            aus["enden"] = {name: schluss(e, danach.get(name)) for name, e in enden.items()}
        else:
            aus["ende"], aus["danach"] = schluss(f.get("ende"), danach.get(""))
    elif "ende" in f or "enden" in f:
        neu("film: Eine Schleife hat kein ende")
    if not LAENGE[0] <= n <= LAENGE[1]:
        neu(f"{n} Bilder, erlaubt {LAENGE[0]} bis {LAENGE[1]}")
    if f.get("gruen"):
        aus["gruen"] = True
    if f.get("vorher"):
        aus["vorher"] = f["vorher"]
        if f["vorher"] != "effekt" or not vorlage:
            neu("film: vorher ist nur „effekt“, und nur auf einer Szene")
    if js.get("varianten"):
        aus["varianten"] = js["varianten"]
    if js["leinwand"]:
        aus["leinwand"] = True
    if vorlage:
        # „fehlt“ und „nach“ gelten nur für die eigene Musterszene
        vorlage = {x: y for x, y in vorlage.items() if x not in ("fehlt", "nach")}
        fremd = set(vorlage) - {"bild", "motiv", "motive", "zu", "unter"}
        if fremd or "bild" not in vorlage:
            neu("vorlage: {bild, motiv?, motive?, zu?, unter?}")
        aus["vorlage"] = vorlage = {x: y for x, y in vorlage.items() if x != "zu" or f.get("zu") != "nein"}
        if "zu" in f and (f["zu"] not in (*ZWEITES, "nein") or "zu" not in js["vorlage"]):
            neu(f"film: zu ist {', '.join(ZWEITES)} oder nein, und nur mit vorlage.zu")
        elif f.get("zu") in ZWEITES:
            aus["zu"] = f["zu"]
        if f.get("weg"):
            aus["weg"] = True
        wer_ = [vorlage[x] for x in ("motiv",) if x in vorlage] + list(vorlage.get("motive", []))
        if wer_:
            # Figuren heißen in den Musterszenen a, b, c
            arten = {"figur" if re.fullmatch(r"[a-z]", m) else "ding" for m in wer_}
            aus["motiv"] = f.get("motiv") or (arten.pop() if len(arten) == 1 else "beides")
            if aus["motiv"] not in ("figur", "ding", "beides"):
                neu("film: motiv ist figur, ding oder beides")
    return aus


def register():
    """(Register, Fehler) aus allen Paketen."""
    namen = pakete()
    js, fehler, eintraege, nummern = aus_quelltext(namen), [], {}, {}
    kategorien = lies(os.path.join(ORT, "kategorien.json"))
    for p in namen:
        karten = lies(os.path.join(ORT, "pakete", p, "karten.json"))
        for k in karten:
            e = eintrag(p, k, js[p].get(k.get("js", k["id"])), fehler)
            if e is None:
                continue
            if k["id"] in eintraege:
                fehler.append(f"{p}/{k['id']}: Die Kennung steht schon in {eintraege[k['id']]['paket']}")
            if nummern.setdefault(e["nr"], k["id"]) != k["id"]:
                fehler.append(f"{p}/{k['id']}: Die Nummer {e['nr']} trägt schon „{nummern[e['nr']]}“, frei ist {max(filter(None, nummern)) + 1}")
            if e["kategorie"] not in kategorien:
                fehler.append(f"{p}/{k['id']}: Kategorie „{e['kategorie']}“ gibt es nicht")
            eintraege[k["id"]] = dict(e, text=k["text"])
    return {"kategorien": kategorien, "effekte": dict(sorted(eintraege.items()))}, fehler


def register_text(r):
    j = lambda x: json.dumps(x, ensure_ascii=False)
    z = [f'  {j(k)}: {j(e)}' for k, e in r["effekte"].items()]
    return '{"kategorien": ' + j(r["kategorien"]) + ',\n "effekte": {\n' + ",\n".join(z) + "}}\n"


def kurzfassungen(r):
    """kurz.json lesen und prüfen: ({Motiv: [Bilder je Kurzfassung]}, Fehler)."""
    k, fehler, laengen = lies(os.path.join(ORT, "kurz.json")), [], {}
    fehler += [f"kurz.json: {i} gibt es nicht" for i in k["ganze_bilder"] if i not in r["effekte"]]
    for i, fassungen in k["motive"].items():
        e = r["effekte"].get(i)
        if e is None or e["lauf"] != "einmal":
            fehler.append(f"kurz.json: {i} " + ("gibt es nicht" if e is None else "ist eine Schleife"))
            continue
        ende = next(iter(e["enden"].values()))[0] if "enden" in e else e["ende"]
        for strecken in fassungen:
            grenzen = [f for s in strecken for f in s]
            if any(len(s) != 2 or s[0] >= s[1] for s in strecken) or grenzen != sorted(set(grenzen)) or grenzen[0] < 0 or grenzen[-1] >= ende:
                fehler.append(f"kurz.json: {i} {strecken} liegt nicht der Reihe nach in 0 bis {ende - 1}")
        laengen[i] = [sum(b - a + 1 for a, b in strecken) for strecken in fassungen]
        if laengen[i] != sorted(set(laengen[i]), reverse=True) or laengen[i][0] >= ende:
            fehler.append(f"kurz.json: {i} nennt die längste Kurzfassung zuerst, jede kürzer als das Motiv")
    return laengen, fehler


def besetzung():
    """{Motiv: {Figur: Collagefigur}} aus build-besetzung.py."""
    pfad = os.path.join(ORT, "besetzung.json")
    return {k: e["figuren"] for k, e in lies(pfad)["motive"].items() if e["figuren"]} if os.path.isfile(pfad) else {}


def katalog_text(r):
    ef = r["effekte"]
    z = ["# Katalog der Metaphern und Spezialeffekte", "",
         "Erzeugt von `scripts/build-effekte.py`: geändert werden die Karten der Pakete, nicht diese Datei.",
         "Wann ein Motiv in den Film gehört und wie eine Szene es aufruft: [`EFFEKTE.md`](./EFFEKTE.md). Ansehen:",
         "[Portal](https://daimpad.github.io/nozilla-ci/ci/spezialeffekte.html).", "",
         "Je Zeile: Nummer (fest, für Absprachen), Kennung für `art`, Name, wofür er steht. Dahinter:", "",
         "- **Szene**: liegt auf der Szene des Films; `motiv` und `zu` nennt sie, wo sie dabeistehen.",
         "  **eigen**: bringt seine Bühne mit, die Szene hat keine.",
         "- Dauer in Sekunden bis zu seinem Schluss oder **Schleife** (läuft bis zum Schnitt).",
         "- **zurück**: Die Szene geht danach weiter. Sonst bleibt sein letztes Bild stehen.",
         "- **kurz**: Länge der Kurzfassungen, mit `kurz` (`EFFEKTE.md`, Kurz).",
         "- **grün**: trägt die eine grüne Stelle des Bildes.",
         "- **Collage**: Diese Figuren können Collagefiguren sein, mit `collage` (`COLLAGE.md`, Fertiges Motiv).", ""]
    besetzt, kurz = besetzung(), kurzfassungen(r)[0]
    zahl = lambda n: f"{n / FPS:.1f}".replace(".", ",") + " s"
    for kat, name in r["kategorien"].items():
        hier = [(k, e) for k, e in ef.items() if e["kategorie"] == kat]
        if not hier:
            continue
        z += [f"## {name}", ""]
        for k, e in hier:
            v = e.get("vorlage")
            teile = ["Szene" if v else "eigen"]
            if v:
                teile += [f"`motiv`: {e['motiv'] if e['motiv'] != 'beides' else 'Ding oder Figur'}".replace(": figur", ": Figur").replace(": ding", ": Ding")] if "motiv" in v else []
                teile += [f"`motive`: {len(v['motive'])}"] if "motive" in v else []
                teile += ["`unter`: worauf es steht, freiwillig"] if "unter" in v else []
                teile += [{"bild": "`zu`: zweites Bild", "frei": "`zu`: zweites Bild, freiwillig"}.get(e.get("zu"), "`zu`: nächste Szene")] if "zu" in v else []
                teile += ["`weg`: Dinge, die noch fehlen, freiwillig"] if e.get("weg") else []
            if e["lauf"] == "schleife":
                teile.append("Schleife")
            elif "enden" in e:
                teile.append("`ende`: " + ", ".join(f"`{n}` {zahl(b)}{' zurück' if d == 'szene' else ''}" for n, (b, d) in e["enden"].items()))
            else:
                teile.append(zahl(e["ende"]) + (" zurück" if e["danach"] == "szene" else ""))
            if k in kurz:
                teile.append("kurz " + ", ".join(zahl(n) for n in kurz[k]))
            if e.get("varianten"):
                teile.append("`variante`: " + ", ".join(f"`{x}`" for x in e["varianten"]))
            if e.get("gruen"):
                teile.append("grün")
            if besetzt.get(k):
                teile.append("Collage: " + ", ".join(f"`{n if n.split('#')[0] else 'ohne' + n}`" for n in besetzt[k] if "#" not in n or besetzt[k][n] != besetzt[k].get(n.split("#")[0])))
            z.append(f"- {e['nr']} `{k}` {e['name']}: {e['zweck']} ({'; '.join(teile)})")
        z.append("")
    return "\n".join(z)


def requisiten_text():
    """Katalog der Dinge für Handlungen (HANDLUNG.md); scripts/handlung-plan.mjs zeichnet dabei jedes zur Probe."""
    r = subprocess.run(["node", os.path.join(CI, "scripts", "handlung-plan.mjs"), "--requisiten"], capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        sys.exit("✗ Requisiten:\n" + r.stderr.strip()[-2000:])
    gruppen = {"papier": "Papier", "schilder": "Schilder", "behaelter": "Behälter", "geraete": "Geräte und Werkzeug", "schnur": "Schnur",
               "moebel": "Möbel und Raum", "draussen": "Draußen", "gross": "Über das ganze Bild", "essen": "Essen", "bild": "Bilder und Karten", "collage": "Dinge und Tiere aus Fotos (COLLAGE.md)",
               **{"collage-" + p: f"Aus Fotos: {x['titel']}" for p, x in C.pakete().items()}}
    griffe = {"vorn": "mit beiden Händen", "henkel": "am Henkel", "stiel": "in einer Hand", "hoch": "am Stiel hoch", "arm": "unter dem Arm", "fest": "steht fest"}
    alle = json.loads(r.stdout)
    fremd = sorted({x["gruppe"] for x in alle.values()} - set(gruppen)) + sorted({x["griff"] for x in alle.values()} - set(griffe))
    if fremd:
        sys.exit(f"✗ Requisiten: unbekannte Gruppe oder unbekannter Griff: {', '.join(fremd)}")
    pendants = json.load(open(os.path.join(CI, "scripts", "collage", "pendants.json"), encoding="utf-8"))
    zahl = lambda v: json.dumps(v, ensure_ascii=False)
    z = ["# Katalog der Requisiten", "",
         "Erzeugt von `scripts/build-effekte.py`: geändert werden die Dateien `project/effekte/kern/requisiten-*.js`, nicht diese Datei.",
         "Dinge, die eine Figur oder die große Hand in einer Handlung nimmt, trägt, öffnet, beschriftet: [`HANDLUNG.md`](./HANDLUNG.md).", "",
         "Je Zeile: Name für `art`, was es ist. Dahinter Breite × Höhe (Bildpunkte; neben einer Figur mal 1,33, aus der Nähe mal 3,4), wie eine Figur es hält,",
         "`werte` mit Vorgabe (ändern mit `aendert` oder `werte`), **Text** (Feld `text`), **Rückseite** (`rueck`), **innen** (nimmt etwas auf), **Sitz**, **grün** (kann die grüne Stelle tragen).", ""]
    for g, name in gruppen.items():
        hier = {k: x for k, x in alle.items() if x["gruppe"] == g}
        if not hier:
            continue
        z += [f"## {name}", ""]
        for k, x in sorted(hier.items()):
            teile = [f"{x['b']} × {x['h']}", griffe[x["griff"]]]
            teile += ["`werte`: " + ", ".join(f"`{w}` {zahl(v)}" for w, v in x["werte"].items())] if x["werte"] else []
            teile += [wort for feld, wort in (("text", "Text"), ("rueck", "Rückseite"), ("in", "innen"), ("sitz", "Sitz"), ("gruen", "grün")) if x[feld]]
            teile += [f"auch als `collage:{n}`" for n, fuer in pendants.items() if k in fuer and "collage:" + n in alle]
            z.append(f"- `{k}` {x['zweck']} ({'; '.join(teile)})")
        z.append("")
    return "\n".join(z)


# ── Portalseite und Probe ──────────────────────────────────────────────────
def lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def seite(r):
    portal = lade("build-ci-site.py", "effekte_portal")
    ef, esc = r["effekte"], html.escape
    da = {k: n for k, n in r["kategorien"].items() if any(e["kategorie"] == k for e in ef.values())}
    marken = "".join(f'<a class="cat-chip" href="#{k}">{esc(n)} <span>{sum(e["kategorie"] == k for e in ef.values())}</span></a>'
                     for k, n in da.items())
    besetzt = besetzung()
    daten = {"effekte": {k: dict(e, collage=besetzt[k]) if k in besetzt else e for k, e in ef.items()}, "kern": bausteine(), "szenen": [p for p in pakete() if os.path.isfile(os.path.join(ordner(p), "quelle.py"))]}
    body = (f'<div class="cat-bar"><div class="se-suche"><input id="effekteSuche" type="search" '
            f'placeholder="Effekte filtern: Nummer, Name, Zweck" aria-label="Spezialeffekte filtern"/>'
            f'<span class="nz-label" id="effekteZahl" aria-live="polite">{len(ef)} Effekte</span></div>'
            f'<nav class="cat-chips" aria-label="Kategorien">{marken}</nav></div>'
            '<p class="lede">Im Film sind es normale Szenen: so viele, wie die Aussage tragen. Regel: '
            '<a href="https://github.com/daimpad/nozilla-ci/blob/main/EFFEKTE.md">EFFEKTE.md</a>.</p>'
            + "".join(f'<section class="sec se-abschnitt" id="{k}"><h2>{esc(n)}.</h2><div class="se-raster" data-kategorie="{k}"></div></section>'
                      for k, n in da.items())
            + '<script type="application/json" id="effekteDaten">'
            + json.dumps(daten, ensure_ascii=False).replace("</", "<\\/") + "</script>")
    return portal.layout("spezialeffekte.html", "Spezialeffekte", "Bausteine · Metaphern",
                         "Bilder, die eine Aussage als Metapher zeigen und dafür den Stil brechen dürfen. Jedes läuft, solange es zu sehen ist; "
                         "mit dem Regler lässt es sich Bild für Bild ansehen.",
                         body, portal.IDX, head='<link rel="stylesheet" href="spezialeffekte.css"/>',
                         scripts='<script src="spezialeffekte.js"></script>')


def schreibe_seite(r, ziel):
    """Seite nach <ziel>/ci und alles, was sie nachlädt, nach <ziel>/project/effekte."""
    for p in ["kern", *pakete()]:
        von = ordner(p)
        nach = os.path.join(ziel, os.path.relpath(von, CI))
        os.makedirs(nach, exist_ok=True)
        for d in glob.glob(os.path.join(von, "*.js")):
            shutil.copy(d, nach)
    shutil.copytree(os.path.join(ORT, "collage"), os.path.join(ziel, "project", "effekte", "collage"), dirs_exist_ok=True)
    os.makedirs(os.path.join(ziel, "ci"), exist_ok=True)
    with open(os.path.join(ziel, "ci", "spezialeffekte.html"), "w", encoding="utf-8") as fh:
        fh.write(seite(r))


def probe(r, namen):
    """Zeichnet jeden Effekt in jeder Fassung, jedes Bild einmal (scripts/effekt-bilder.mjs)."""
    auftraege = [{"js": e["js"], "paket": e["paket"], "variante": v} for e in r["effekte"].values() if e["paket"] in namen
                 for v in (e.get("varianten") or {"": 1})]
    with tempfile.TemporaryDirectory(prefix="effekte-") as o:
        von = os.path.join(o, "auftrag.json")
        with open(von, "w", encoding="utf-8") as fh:
            json.dump({"effekte": auftraege}, fh)
        if subprocess.run(["node", os.path.join(CI, "scripts", "effekt-bilder.mjs"), von, os.path.join(o, "bilder.json")]).returncode:
            sys.exit("✗ Probe der Spezialeffekte")
    print(f"✓ {len(auftraege)} Fassungen von {sum(e['paket'] in namen for e in r['effekte'].values())} Effekten gezeichnet")


def szenen_oder_ende(namen):
    fehler = baue_alle(["kern", *namen])
    for f in fehler:
        print("✗", f)
    if fehler:
        sys.exit(1)


def main():
    nach = lambda option: sys.argv[sys.argv.index(option) + 1:]
    if "--szenen" in sys.argv:
        namen = nach("--szenen") or pakete()
        szenen_oder_ende(namen)
        print(f"✓ Musterszenen für {len(namen)} Pakete")
        return
    r, fehler = register()
    fehler = fehler or kurzfassungen(r)[1]
    if fehler:
        print("✗ Spezialeffekte:")
        for f in fehler:
            print("  " + f)
        sys.exit(1)
    dateien = {REGISTER: register_text(r), KATALOG: katalog_text(r), REQUISITEN: requisiten_text()}
    if "--check" in sys.argv:
        for pfad, inhalt in dateien.items():
            if not os.path.isfile(pfad) or open(pfad, encoding="utf-8").read() != inhalt:
                sys.exit(f"✗ {os.path.relpath(pfad, CI)} ist nicht aktuell: python3 scripts/build-effekte.py ausführen und committen.")
        szenen_oder_ende(pakete())
        print(f"✓ {len(r['effekte'])} Spezialeffekte in {len(pakete())} Paketen, Register und Katalog aktuell, Musterszenen gebaut")
        return
    if "--probe" in sys.argv:
        namen = nach("--probe") or pakete()
        szenen_oder_ende(namen)
        probe(r, namen)
        return
    if "--seite" in sys.argv:
        ziel = os.path.abspath(nach("--seite")[0])
        szenen_oder_ende(pakete())
        schreibe_seite(r, ziel)
        print(f"✓ Portalseite mit {len(r['effekte'])} Spezialeffekten")
        return
    for pfad, inhalt in dateien.items():
        with open(pfad + ".partial", "w", encoding="utf-8", newline="\n") as fh:
            fh.write(inhalt)
        os.replace(pfad + ".partial", pfad)
    print(f"✓ {len(r['effekte'])} Spezialeffekte in {len(pakete())} Paketen")


if __name__ == "__main__":
    main()
