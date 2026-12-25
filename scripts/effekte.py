"""Spezialeffekte einer Szene (EFFEKTE.md): Feld `effekt`, Zeitplan, Prüfung.

Ein Effekt bricht den Stil mit Absicht. Gezeichnet wird er im Browser
(project/effekte/, Zeichenflächen und Filter gibt es nur dort); hier steht, was
eine Szene über ihn sagt und welches seiner Bilder auf welches Bild der Szene fällt.
scripts/effekt-bilder.mjs setzt die Bilder danach ein.

    "effekt": {"art": "beben", "wort": [1, 4]}

    art        Kennung aus KATALOG-EFFEKTE.md
    ab | wort  Beginn, wie bei jeder Bewegung
    motiv      Ding oder Figur, an dem er ansetzt (wo der Katalog eines nennt)
    motive     mehrere davon, als Liste
    unter      das Ding, auf dem das Motiv steht (nur wo der Katalog es nennt, freiwillig)
    zu         Datei der nächsten Szene, relativ zu dieser (wo der Katalog sie verlangt):
               Der Effekt endet auf ihrem ersten Bild. Bei manchen ist es ein zweites Bild,
               das im Effekt vorkommt; der Katalog sagt, welches von beiden
    weg        Dinge, die im früheren Bild noch fehlen (zeitlinie ohne `zu`, freiwillig)
    variante   eine der Fassungen, sonst die erste
    ende       einer der Schlüsse, sonst der erste

build-kamera.py lädt dieses Modul.
"""

import json
import os
import subprocess
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGISTER = os.path.join(CI, "project", "effekte", "register.json")
FELDER = ("art", "ab", "wort", "motiv", "motive", "unter", "zu", "weg", "variante", "ende")
EINSATZ = 15            # Bilder, in denen eine Schleife auf der Szene anwächst (Hauskurve)
SCHLEIFE_MIN = 60       # so lange läuft eine Schleife mindestens, sonst ist sie nur ein Zucken

_register = None


def register():
    """{kennung: Eintrag} aus register.json (build-effekte.py)."""
    global _register
    if _register is None:
        with open(REGISTER, encoding="utf-8") as fh:
            _register = json.load(fh)["effekte"]
    return _register


def vorbereiten(sz):
    """Das Feld `effekt` einer Szene, geprüft; `_e` ist sein Eintrag im Register, `_ende` und
    `_danach` der gewählte Schluss. None ohne Effekt."""
    x = sz.d.get("effekt")
    if x is None:
        return None
    if not isinstance(x, dict) or "art" not in x or set(x) - set(FELDER):
        raise ValueError("effekt: {art, ab | wort, motiv?, motive?, unter?, zu?, weg?, variante?, ende?} (EFFEKTE.md)")
    if x["art"] not in register():
        raise ValueError(f"effekt: „{x['art']}“ gibt es nicht (KATALOG-EFFEKTE.md)")
    if sz.teil is not None or sz.karte is not None:
        raise ValueError(f"effekt: Eine Szene mit Effekt ist kein{' geteiltes Bild' if sz.teil is not None else 'e Rahmenkarte'}")
    e = register()[x["art"]]
    x = dict(x, _e=e)
    if "ab" in x and "wort" in x:
        raise ValueError("effekt: entweder ab oder wort")
    if "wort" not in x:
        x.setdefault("ab", 0)
        if type(x["ab"]) is not int or x["ab"] < 0:
            raise ValueError("effekt: ab ist ein Bild ab 0")
    eigen = not e.get("vorlage")
    if eigen and "buehne" in sz.d:
        raise ValueError(f"effekt: {x['art']} bringt seine Bühne mit; die Szene hat keinen Ort, keine Bühne, "
                         "keine Figuren und keine Dinge")
    if not eigen and "buehne" not in sz.d:
        raise ValueError(f"effekt: {x['art']} liegt auf der Szene; sie braucht einen Ort oder eine Bühne")
    v = e.get("vorlage", {})
    for feld in ("motiv", "motive", "unter", "zu"):
        if feld in x and feld not in v:
            raise ValueError(f"effekt: {x['art']} kennt kein „{feld}“")
        if feld in v and feld not in x and feld != "unter" and not (feld == "zu" and e.get("zu") == "frei"):
            raise ValueError(f"effekt: {x['art']} braucht „{feld}“ "
                             + ("(die Datei einer zweiten Szene)" if feld == "zu" and "zu" in e else "(die Datei der nächsten Szene)" if feld == "zu" else "(" + e.get("motiv", "Ding") + " der Szene)"))
    wer = [x["motiv"]] if "motiv" in x else []
    if "motive" in x:
        if not isinstance(x["motive"], list) or not x["motive"]:
            raise ValueError("effekt: motive ist eine Liste von Kennungen")
        wer += x["motive"]
    art = e.get("motiv", "ding")
    for m in wer:
        ist = "figur" if m in sz.figuren else "ding" if m in sz.dinge else None
        if ist is None:
            raise ValueError(f"effekt: {m} steht nicht auf der Bühne")
        if art not in ("beides", ist):
            raise ValueError(f"effekt: {x['art']} setzt an {'einer Figur' if art == 'figur' else 'einem Ding'} an, "
                             f"{m} ist {'eine Figur' if ist == 'figur' else 'ein Ding'}")
    if "weg" in x and (not e.get("weg") or "zu" in x or not isinstance(x["weg"], list) or not x["weg"]):
        raise ValueError(f"effekt: „weg“ ist eine Liste von Dingen und steht statt „zu“, {x['art']} "
                         + ("kennt beides" if e.get("weg") else "kennt es nicht"))
    for ding in [x[k] for k in ("unter",) if k in x] + x.get("weg", []):
        if ding not in sz.dinge:
            raise ValueError(f"effekt: {ding} ist kein Ding auf der Bühne")
    if "variante" in x and x["variante"] not in e.get("varianten", {}):
        raise ValueError(f"effekt: {x['art']} hat keine Fassung „{x['variante']}“"
                         + (f" ({', '.join(e['varianten'])})" if e.get("varianten") else ""))
    enden = e.get("enden", {})
    if "ende" in x and x["ende"] not in enden:
        raise ValueError(f"effekt: {x['art']} hat keinen Schluss „{x['ende']}“" + (f" ({', '.join(enden)})" if enden else ""))
    if e["lauf"] == "einmal":
        x["_ende"], x["_danach"] = enden[x.get("ende", next(iter(enden)))] if enden else (e["ende"], e["danach"])
    return x


def dauer(x):
    """So lange hält der Effekt alles andere an; eine Schleife wächst an und läuft dann bis zum Schnitt."""
    return EINSATZ if x["_e"]["lauf"] == "schleife" else x["_ende"]


def schluss(sz):
    """Bild, mit dem die Bewegung des Effekts endet (ausschließlich); eine Schleife endet mit der Szene."""
    x = sz.effekt
    return sz.n if x["_e"]["lauf"] == "schleife" else x["ab"] + x["_ende"]


def bis(sz):
    """Erstes Bild, das wieder die Szene zeigt; steht das letzte Bild des Effekts, das Ende der Szene."""
    x = sz.effekt
    return x["ab"] + x["_ende"] if x["_e"]["lauf"] == "einmal" and x["_danach"] == "szene" else sz.n


def beginn(sz):
    """Erstes Bild der Szene, das der Effekt zeichnet."""
    e = sz.effekt["_e"]
    return 0 if not e.get("vorlage") or e.get("vorher") == "effekt" else sz.effekt["ab"]


def folge(sz, kurve):
    """[[Bild der Szene, Bild des Effekts, Stärke], …] für jedes Bild, das der Effekt zeichnet."""
    x = sz.effekt
    e, ab, aus = x["_e"], x["ab"], []
    for i in range(beginn(sz), bis(sz)):
        t = max(i - ab, 0)
        if e["lauf"] == "schleife":
            staerke = round(kurve(min((i - ab) / EINSATZ, 1)), 4) if e.get("vorlage") and i > ab else 0 if e.get("vorlage") else 1
            aus.append([i, t % e["bilder"], staerke])
        else:
            aus.append([i, min(t, x["_ende"] - 1), 1])
    return aus


def pruefe(sz, standbild, wechsel):
    """Fehler einer Szene mit Effekt, die die Prüfung der Bewegungen nicht sieht."""
    x, fehler = sz.effekt, []
    e, ab, ende, name = x["_e"], x["ab"], schluss(sz), f"Der Effekt {x['art']}"
    schleife = e["lauf"] == "schleife"
    if schleife and sz.n - ab < SCHLEIFE_MIN:
        fehler.append(f"{name} läuft nur {sz.n - ab} Bilder; eine Schleife braucht mindestens {SCHLEIFE_MIN}")
    if not schleife and ende + standbild > sz.n:
        fehler.append(f"{name} steht in Bild {ende}, danach fehlt das Standbild ({standbild} Bilder bis zum Schnitt)")
    # Steht das letzte Bild oder läuft eine Schleife, kommt die Bühne nicht zurück
    if bis(sz) == sz.n:
        for art, ref, s in sz._spuren():
            t = s.get("bild" if art == "kamera" else "ab")
            if art in ("figur", "ding", "wesen", "kamera", "licht") and t is not None and t >= ab:
                fehler.append(f"{ref or 'Die Kamera'} bewegt sich in Bild {t}; nach dem Effekt {x['art']} bleibt das Bild stehen")
    for eid, b in sz.einblendungen.items():
        geht = sz.einblendung_bis(eid)
        if not schleife and b["ab"] < ende and geht > ab:
            fehler.append(f"Einblendung {eid} steht, während der Effekt {x['art']} läuft (Bild {ab} bis {ende}); "
                          "sie geht vorher oder kommt danach")
        if e.get("gruen") and (m := sz.marker_start(b)) is not None and geht > ab and m < bis(sz):
            fehler.append(f"Einblendung {eid} trägt Grün, der Effekt {x['art']} auch; eine Stelle je Bild")
    if e.get("gruen") and "buehne" in sz.d and sz.bild(ab).count("#00FF9C") > 0:
        fehler.append(f"{name} trägt Grün, die Szene auch (Bild {ab}); eine Stelle je Bild")
    if "motiv" in x and x["motiv"] in sz.figuren:
        t = sz.teile(x["motiv"], ab)
        if t is None or t.get("zeichen_"):
            fehler.append(f"{name} setzt an {x['motiv']} an; in Bild {ab} "
                          + ("ist die Figur nicht da" if t is None else "trägt die Figur noch ein Zeichen oder eine Blase"))
    return fehler


def aus(sz, kurve):
    """Was effekt-bilder.mjs braucht: Folge der Bilder und die Szene als Vorlage, mit Kennungen
    an Dingen und Figuren."""
    x = sz.effekt
    e = x["_e"]
    o, szenen = {}, {}
    if e.get("vorlage"):
        o = {"bild": "film", "ort": bool(sz.ort), **{k: x[k] for k in ("motiv", "motive", "unter", "weg") if k in x}}
        szenen["film"] = grund(sz, x["ab"], "film")
    if sz.zu is not None:
        o["zu"], szenen["danach"] = "danach", grund(sz.zu, 0, "danach")
    return {"art": x["art"], "name": e["name"], "paket": e["paket"], "variante": x.get("variante") or next(iter(e.get("varianten", {})), ""),
            "ab": x["ab"], "ende": schluss(sz), "bis": bis(sz), "schleife": e["lauf"] == "schleife",
            "vorlage": o, "szenen": szenen, "folge": folge(sz, kurve)}


def zeichne(auftraege):
    """Bilder mehrerer Effekte aus dem Browser (scripts/effekt-bilder.mjs), je Auftrag eine Liste."""
    skripte = os.path.join(CI, "scripts")
    namen = sorted({a["paket"] for a in auftraege})
    r = subprocess.run([sys.executable, os.path.join(skripte, "build-effekte.py"), "--szenen", *namen],
                       capture_output=True, text=True, encoding="utf-8", env=dict(os.environ, PYTHONIOENCODING="utf-8"))
    if r.returncode:
        raise RuntimeError((r.stdout + r.stderr).strip())
    with tempfile.TemporaryDirectory(prefix="effekt-") as ordner:
        von, nach = os.path.join(ordner, "auftrag.json"), os.path.join(ordner, "bilder.json")
        with open(von, "w", encoding="utf-8") as fh:
            json.dump({"effekte": auftraege}, fh, ensure_ascii=False)
        r = subprocess.run(["node", os.path.join(skripte, "effekt-bilder.mjs"), von, nach], capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            raise RuntimeError("Der Effekt lässt sich nicht zeichnen\n" + (r.stderr or r.stdout).strip()[-1500:])
        with open(nach, encoding="utf-8") as fh:
            return json.load(fh)


def einsetzen(d):
    """Setzt die Bilder des Effekts in die Ausgabe von build-kamera.bilder_json ein (Feld „bilder“)."""
    x = d.get("effekt")
    if x is None:
        return d
    e = register()[x["art"]]
    neu = zeichne([{"js": e["js"], "paket": e["paket"], "variante": x["variante"], "vorlage": x["vorlage"] or None,
                    "szenen": x["szenen"], "bilder": [[f, an] for _, f, an in x["folge"]]}])[0]
    for (i, _, _), bild in zip(x["folge"], neu):
        d["bilder"][i] = bild
    return d


def grund(sz, i, ids):
    """Bild i der Szene ohne Regung, jedes Ding und jede Figur mit data-id."""
    sz.regung_an, sz.kennungen = False, True
    try:
        return sz.bild(i, ids)
    finally:
        sz.regung_an, sz.kennungen = True, False
