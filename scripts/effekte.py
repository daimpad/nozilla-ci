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
    kurz       true: die längste Kurzfassung aus kurz.json; eine Zahl: höchstens so viele Bilder, mit dem kleinsten Eingriff, der genügt; [erstes, letztes Bild]:
               genau diese Strecke, etwa ein Teil eines Leitbilds
    collage    Collagefiguren statt der gezeichneten (COLLAGE.md): true, ein Name oder {Figur des Motivs: Name}
    takt       false: nicht auf den Takt legen; eine Zahl: dieses Bild des Effekts ist der Höhepunkt

Liegt die Szene auf dem Raster der Hintergrundmusik (stimme.raster), rückt der Effekt so, dass sein
Höhepunkt auf ein Viertel fällt, und die übrigen Treffer, wo es geht (auf_takt). Wann etwas aufschlägt,
steht in project/effekte/takt.json (scripts/build-takt.py).

Die Art „handlung“ (HANDLUNG.md) ist kein fertiges Motiv: Die Szene sagt im Feld `stueck`, welche Dinge und
Figuren da sind und wer was tut, und jede Handlung kann ihr eigenes Stichwort tragen (wort). Den Plan rechnet
scripts/handlung-plan.mjs, wenn die Zeiten der Wörter feststehen (plane).

build-kamera.py lädt dieses Modul.
"""

import json
import math
import os
import re
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import collage  # noqa: E402  Angabe „collage“ einer Figur (COLLAGE.md)

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGISTER = os.path.join(CI, "project", "effekte", "register.json")
TAKT = os.path.join(CI, "project", "effekte", "takt.json")
KURZ = os.path.join(CI, "project", "effekte", "kurz.json")
BESETZUNG = os.path.join(CI, "project", "effekte", "besetzung.json")
FELDER = ("art", "ab", "wort", "motiv", "motive", "unter", "zu", "weg", "variante", "ende", "kurz", "takt", "klang", "geraeusch", "collage", "stueck")
STUECK = ("sicht", "buehne", "boden", "von", "bis", "hand", "g", "dinge", "figuren", "tut", "gruen", "kennung", "papierhand")
PAPIERHAND = ("anzug", "jeans", "pulli")  # Ärmel der großen Hand aus Fotoschnipseln (COLLAGE.md)
VERSPAETET = 20         # so viele Bilder nach ihrem Stichwort beginnt eine Handlung höchstens
EINSATZ = 15            # Bilder, in denen eine Schleife auf der Szene anwächst (Hauskurve)
SCHLEIFE_MIN = 60       # so lange läuft eine Schleife mindestens, sonst ist sie nur ein Zucken

# Klang und Geräusch eines Motivs (EFFEKTE.md, Klang). Welcher es ist, weiß die Klangbibliothek der Serien; hier zählen nur
# Bilder. Steht in der Szene nur true oder ein Name, rechnet der Plan mit diesen Längen, die Serien setzen die gemessenen ein.
KLANG_VORGABE = 36              # Bilder, bis ein Klang ausgeklungen ist
GERAEUSCH_VORGABE = (3, 21)     # Bilder vor und nach seiner lautesten Stelle
KLANG_NACH_GERAEUSCH = 10       # ein Viertel (10,7 Bilder): So viel später als ein Geräusch auf demselben Bild kommt der Klang
KLANG_WARTE = 43                # vier Viertel: So lange wartet der nächste Satz höchstens auf den Einsatz
KLANG_SPAET = 11                # ein Viertel: später nach seinem Bild hört man einen Klang als verspätet
RUECKEN = 5             # so viele Bilder rückt ein Effekt höchstens vor sein Stichwort (ein halbes Viertel)

# Kurzfassung (EFFEKTE.md, Kurz): so viel schneller als gezeichnet läuft ein Motiv höchstens
TEMPO_GANZ = 1.2        # das ganze Motiv; niemand sieht es
TEMPO_KURZ = 1.35       # die Kurzfassung

_register = _treffer = _besetzung = _kurz = None


def register():
    """{kennung: Eintrag} aus register.json (build-effekte.py)."""
    global _register
    if _register is None:
        with open(REGISTER, encoding="utf-8") as fh:
            _register = json.load(fh)["effekte"]
    return _register


def treffer():
    """{kennung: {treffer, ruhe, …}} aus takt.json (build-takt.py); leer, solange nichts gemessen ist."""
    global _treffer
    if _treffer is None:
        _treffer = {}
        if os.path.isfile(TAKT):
            with open(TAKT, encoding="utf-8") as fh:
                _treffer = json.load(fh)["effekte"]
    return _treffer


def kurzfassungen():
    """kurz.json: „motive“ nennt je Motiv seine Kurzfassungen, die längste zuerst, jede als Liste der Strecken [erstes,
    letztes Bild], die sie zeigt; „ganze_bilder“ sind Motive, die zwischen zwei Bildern nichts Gültiges zeichnen."""
    global _kurz
    if _kurz is None:
        _kurz = {"motive": {}, "ganze_bilder": []}
        if os.path.isfile(KURZ):
            with open(KURZ, encoding="utf-8") as fh:
                _kurz = json.load(fh)
    return _kurz


def gerafft(strecken, laenge, ganz=False):
    """Die Bilder der Strecken in höchstens laenge Bildern: erstes und letztes jeder Strecke bleiben, dazwischen liegen
    alle gleich weit auseinander. Ein Motiv rechnet jedes Bild aus seiner Nummer, darum dürfen sie zwischen zwei
    Bildern liegen; ganz rundet sie."""
    voll = sum(b - a + 1 for a, b in strecken)
    if laenge >= voll:
        return [f for a, b in strecken for f in range(a, b + 1)]
    schritte, aus = (voll - len(strecken)) / max(laenge - len(strecken), 1), []
    rest = laenge
    for i, (a, b) in enumerate(strecken):
        n = rest if i == len(strecken) - 1 else max(1, round((b - a) / schritte) + 1)
        rest -= n
        aus += [b] if n < 2 else [round(a + (b - a) * k / (n - 1), None if ganz else 2) for k in range(n)]
    return aus


def kuerze(art, ende, wunsch, schluss=False):
    """Bilder des Motivs in seiner Kurzfassung. wunsch ist true (die längste Kurzfassung) oder die größte Zahl an
    Bildern; dann gilt der kleinste Eingriff, der genügt: das ganze Motiv etwas schneller, dann die Kurzfassungen,
    die längste zuerst, jede höchstens etwas schneller. Nennt die Szene einen Schluss, bleibt nur das Tempo.
    [erstes, letztes Bild] zeigt genau diese Strecke, etwa einen Teil eines Leitbilds."""
    kurz, ganz = [] if schluss else kurzfassungen()["motive"].get(art, []), art in kurzfassungen()["ganze_bilder"]
    voll = lambda strecken: sum(b - a + 1 for a, b in strecken)
    if isinstance(wunsch, list):
        return gerafft([wunsch], voll([wunsch]))
    if wunsch is True:
        if not kurz:
            raise ValueError(f"effekt: {art} hat keine Kurzfassung" + (" mit eigenem Schluss" if schluss else "") + "; kurz nennt dann die Zahl der Bilder")
        return gerafft(kurz[0], voll(kurz[0]))
    wege = [([[0, ende - 1]], TEMPO_GANZ), *((strecken, TEMPO_KURZ) for strecken in kurz)]
    for strecken, tempo in wege:
        if wunsch * tempo >= voll(strecken):
            return gerafft(strecken, wunsch, ganz)
    raise ValueError(f"effekt: {art} braucht mindestens {min(math.ceil(voll(s) / t) for s, t in wege)} Bilder, kurz lässt ihm {wunsch}")


def zeigt(bilder, f):
    """Zeigt eine Kurzfassung Bild f des Motivs?"""
    return 0 <= next((b for b in bilder if b >= f), -1) - f < 2


def in_kurz(t, bilder):
    """Messung eines Motivs (takt.json) auf seine Kurzfassung übertragen: Treffer, die sie zeigt, und Ruhe."""
    wo, ruhe = lambda f: next(i for i, b in enumerate(bilder) if b >= f), []
    for a, z in t["ruhe"]:
        hier = [i for i, b in enumerate(bilder) if a <= b <= z]
        ruhe += [[hier[0], hier[-1]]] if hier else []
    return dict(t, treffer=[[wo(f), s] for f, s in t["treffer"] if zeigt(bilder, f)], ruhe=ruhe)


def besetzung(art, wunsch=True):
    """{Figur des Motivs: Collagefigur} zu einer Angabe „collage“: true setzt für alle ein, wer in besetzung.json steht
    (build-besetzung.py); ein Name gilt, wo es nur eine Figur gibt; {Figur: Name oder true} lässt die übrigen gezeichnet."""
    global _besetzung
    if _besetzung is None:
        with open(BESETZUNG, encoding="utf-8") as fh:
            _besetzung = json.load(fh)["motive"]
    e = _besetzung.get(art, {"figuren": {}, "nicht": {}})
    da, heisst = e["figuren"], lambda n: n if n.split("#")[0] else "ohne" + n
    if not da:
        grund = next(iter(e["nicht"].values()), "es hat keine bewegliche Hausfigur")
        raise ValueError(f"effekt: {art} gibt es nur gezeichnet ({grund})")
    if wunsch is True:
        return dict(da)
    if isinstance(wunsch, str) or isinstance(wunsch, dict) and "wie" in wunsch:
        if len({n.split("#")[0] for n in da}) > 1:
            raise ValueError(f"effekt: {art} hat mehrere Figuren, collage nennt sie: {{{', '.join(json.dumps(heisst(n), ensure_ascii=False) + ': Name' for n in da)}}}")
        wunsch = {heisst(next(iter(da))): wunsch}
    if not isinstance(wunsch, dict) or not wunsch:
        raise ValueError("effekt: collage ist true, ein Name oder {Figur des Motivs: Name} (COLLAGE.md)")
    aus = {}
    for n, wer in wunsch.items():
        k = n[4:] if n.split("#")[0] == "ohne" else n
        if k not in da:
            raise ValueError(f"effekt: {art}: Die Figur „{n}“ " + (f"bleibt gezeichnet ({e['nicht'][k]})" if k in e["nicht"] else f"gibt es nicht, es sind {', '.join(map(heisst, da))}"))
        aus[k] = da[k] if wer is True else wer
        grund = collage.pruefe(aus[k])
        if grund:
            raise ValueError(f"effekt: {n}: {grund}")
    for n in da:            # derselbe Kopf noch einmal im Bild: ohne Angabe die Vorgabe
        if "#" in n and n.split("#")[0] in aus:
            aus.setdefault(n, aus[n.split("#")[0]] if da[n] == da[n.split("#")[0]] else da[n])
    if any(aus[n] == aus[m] and da[n] != da[m] for n in aus for m in aus):
        raise ValueError(f"effekt: {art}: Zwei Figuren im selben Bild sind nicht dieselbe Collagefigur")
    return aus


def auf_takt(t, ende, ab, frueh, spaet, auf):
    """Legt die Treffer eines Effekts auf den Schlag: (Beginn, Folge seiner Bilder, [(Bild der Szene, Stärke)] auf dem Schlag).

    t nennt „treffer“ und „ruhe“ (takt.json), ende die Zahl seiner Bilder, auf(bild) sagt, ob dort ein Viertel liegt.
    Der Beginn darf um frueh Bilder vor und um spaet Bilder zurück; steht er am Anfang der Szene, wartet stattdessen
    das erste Bild. Dazwischen wird nur in der Ruhe gedehnt und gekürzt: Ein Bild, in dem nichts geschieht, steht
    doppelt oder entfällt. Der Höhepunkt geht vor, die übrigen Treffer folgen nach ihrer Stärke, wo die Ruhe reicht."""
    ziele = [(f, s) for f, s in t["treffer"] if f < ende]
    if not ziele:
        return ab, list(range(ende)), []
    haupt = max(s for _, s in ziele)
    # Zustand: Versatz nach dem Treffer → (Wert, Schritte je Strecke); die erste Strecke enthält das Rücken des Beginns
    lage, vor, ruhig = {d: (-0.01 * abs(d), [d]) for d in range(-frueh, spaet + 1)}, 0, []
    for f, s in ziele:
        hier = [b for a, z in t["ruhe"] for b in range(max(a, vor + 1), min(z, f - 1) + 1)]
        ruhig.append(hier)
        neu = {}
        for o, (wert, schritte) in lage.items():
            for c in range(-min(len(hier) // 2, 6), min(len(hier), 6) + 1):
                w = wert - 0.01 * abs(c) + ((100 if s == haupt else s) if auf(ab + f + o + c) else 0)
                if o + c not in neu or w > neu[o + c][0]:
                    neu[o + c] = (w, schritte + [c])
        lage, vor = neu, f
    versatz, (_, (rueck, *schritte)) = max(lage.items(), key=lambda x: (x[1][0], -abs(x[0]), x[0]))
    doppelt, fort = set(), set()
    for hier, c in zip(ruhig, schritte):
        gewaehlt = [hier[(2 * i + 1) * len(hier) // (2 * abs(c))] for i in range(abs(c))]
        (doppelt if c > 0 else fort).update(gewaehlt)
    plan = [b for b in range(ende) if b not in fort for _ in range(2 if b in doppelt else 1)]
    if ab == 0:
        plan = [0] * rueck + plan
    else:
        ab += rueck
    return ab, plan, [(ab + plan.index(f), s) for f, s in ziele if auf(ab + plan.index(f))]


def lege(x, frei, auf):
    """Rückt den Effekt x, dessen Beginn („ab“) feststeht, auf den Takt der Musik; frei ist das erste Bild, ab dem er
    beginnen darf. Setzt „ab“, „_plan“, „_schlaege“ und, wenn der Höhepunkt hart ist und auf dem Schlag liegt, „_akzent“
    (Bild der Szene, Wucht) für das Schlagzeug; eine Schleife rückt nur mit ihrem Beginn."""
    if "stueck" in x:                       # legt sich selbst auf die Viertel (plane)
        return
    e, wunsch = x["_e"], x.get("takt")
    t = treffer().get(x["art"])
    if t is not None and t["bilder"] != e["bilder"]:        # seit der Messung geändert
        t = None
    elif t is not None and e["lauf"] == "einmal":
        kurz = str(x.get("_voll", x["_ende"]))
        t = dict(t, treffer=t.get("enden", {}).get(kurz, t["treffer"]), wucht=t.get("wucht_enden", {}).get(kurz, t.get("wucht", 0)))
        if "_kurz" in x:
            hoch = max(t["treffer"], key=lambda y: y[1], default=None)
            t = in_kurz(t, x["_kurz"])
            if hoch and max((y[1] for y in t["treffer"]), default=0) < hoch[1]:     # der Höhepunkt ist nicht dabei
                t["wucht"] = 0
    if wunsch is not None and wunsch is not False:
        if "_kurz" in x:
            wunsch = next(i for i, b in enumerate(x["_kurz"]) if b >= wunsch)
        rest = [[f, s * 0.9] for f, s in t["treffer"] if abs(f - wunsch) > 7] if t else []
        # Wer den Höhepunkt nennt, meint einen Schlag, auch wo die Messung keinen fand
        t = {"treffer": sorted([[wunsch, 1.0], *rest]), "ruhe": t["ruhe"] if t else [], "wucht": t and t.get("wucht") or 0.75}
    if t is None or wunsch is False:
        return
    schleife = e["lauf"] == "schleife"
    if schleife:
        t = {"treffer": [max(t["treffer"], key=lambda y: y[1])] if t["treffer"] else [], "ruhe": []}
    frueh = max(0, min(RUECKEN, x["ab"] - frei))
    ab, plan, x["_schlaege"] = auf_takt(t, e["bilder"] if schleife else x["_ende"], x["ab"], frueh, 2 * RUECKEN - frueh, auf)
    x["ab"] = ab
    hoch = max(x["_schlaege"], key=lambda y: y[1], default=None)
    if not schleife and t.get("wucht") and hoch and hoch[1] == max(s for _, s in t["treffer"]):
        x["_akzent"] = [hoch[0], t["wucht"]]
    if schleife:
        x["_warte"] = len(plan) - e["bilder"]
    else:
        x["_plan"], x["_ende"] = [x["_kurz"][b] for b in plan] if "_kurz" in x else plan, len(plan)


def vorbereiten(sz):
    """Das Feld `effekt` einer Szene, geprüft; `_e` ist sein Eintrag im Register, `_ende` und
    `_danach` der gewählte Schluss. None ohne Effekt."""
    x = sz.d.get("effekt")
    if x is None:
        return None
    if not isinstance(x, dict) or "art" not in x or set(x) - set(FELDER):
        raise ValueError("effekt: {art, ab | wort, motiv?, motive?, unter?, zu?, weg?, variante?, ende?, kurz?, takt?, collage?, klang?, geraeusch?} (EFFEKTE.md)")
    if x["art"] not in register():
        raise ValueError(f"effekt: „{x['art']}“ gibt es nicht (KATALOG-EFFEKTE.md)")
    if sz.teil is not None or sz.karte is not None:
        raise ValueError(f"effekt: Eine Szene mit Effekt ist kein{' geteiltes Bild' if sz.teil is not None else 'e Rahmenkarte'}")
    e = register()[x["art"]]
    x = dict(x, _e=e)
    if (x["art"] == "handlung") != ("stueck" in x):
        raise ValueError("effekt: handlung braucht „stueck“ und nur handlung kennt es (HANDLUNG.md)")
    if "stueck" in x:
        return _stueck(sz, x)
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
    if "takt" in x and x["takt"] is not False and not (type(x["takt"]) is int and 0 < x["takt"] < e["bilder"]):
        raise ValueError(f"effekt: takt ist false oder das Bild des Höhepunkts, 1 bis {e['bilder'] - 1}")
    if e["lauf"] == "einmal":
        x["_ende"], x["_danach"] = enden[x.get("ende", next(iter(enden)))] if enden else (e["ende"], e["danach"])
    if "kurz" in x:
        if e["lauf"] != "einmal":
            raise ValueError(f"effekt: {x['art']} ist eine Schleife und läuft bis zum Schnitt; kurz gibt es nur für Motive mit Schluss")
        k = x["kurz"]
        if k is not True and not (type(k) is int and k > 1 or isinstance(k, list) and len(k) == 2 and all(type(b) is int for b in k)):
            raise ValueError("effekt: kurz ist true, die Zahl der Bilder, die das Motiv höchstens hat, oder [erstes, letztes Bild]")
        if isinstance(k, list) and not 0 <= k[0] < k[1] < x["_ende"]:
            raise ValueError(f"effekt: kurz {k} liegt nicht der Reihe nach in 0 bis {x['_ende'] - 1}")
        if isinstance(k, list) and x["_danach"] != "steht" and k[1] < x["_ende"] - 1:
            raise ValueError(f"effekt: {x['art']} gibt die Szene am Schluss frei, kurz darf ihn nicht abschneiden")
        x["_kurz"] = kuerze(x["art"], x["_ende"], x["kurz"], "ende" in x)
        if type(x.get("takt")) is int and not zeigt(x["_kurz"], x["takt"]):
            raise ValueError(f"effekt: Bild {x['takt']} (takt) fehlt in der Kurzfassung von {x['art']}")
    if "collage" in x:
        x["_collage"] = besetzung(x["art"], x["collage"])
    if "klang" in x:
        k = x["klang"]
        if not (k is True or type(k) is int and k > 0 or isinstance(k, str) and k):
            raise ValueError("effekt: klang ist true, ein Name der Klangbibliothek oder die Zahl der Bilder bis zum Ausklang")
        x["_klang"] = k if type(k) is int else KLANG_VORGABE
    if "geraeusch" in x:
        g = x["geraeusch"]
        if not (g is True or isinstance(g, str) and g
                or isinstance(g, (list, tuple)) and len(g) in (2, 3) and all(type(n) is int and n >= 0 for n in g) and g[1] > 0):
            raise ValueError("effekt: geraeusch ist true, ein Name der Klangbibliothek oder [Bilder vor, Bilder nach] seiner lautesten Stelle, "
                             "dazu das Bild des Motivs, auf dem sie liegt, wenn es nicht der Höhepunkt ist")
        zahl = e["bilder"] if e["lauf"] == "schleife" else x["_ende"]
        if isinstance(g, (list, tuple)) and len(g) == 3 and g[2] >= zahl:
            raise ValueError(f"effekt: Das Geräusch liegt auf Bild {g[2]}, {x['art']} hat nur {zahl}")
        if isinstance(g, (list, tuple)) and len(g) == 3 and "_kurz" in x and g[0] == 0 and g[2] < x["_kurz"][0]:
            g = [*g[:2], math.ceil(x["_kurz"][0])]      # die Bewegung läuft schon: Das Geräusch beginnt mit der Kurzfassung
        if isinstance(g, (list, tuple)) and len(g) == 3 and "_kurz" in x and not zeigt(x["_kurz"], g[2]):
            raise ValueError(f"effekt: Das Geräusch liegt auf Bild {g[2]}, das die Kurzfassung von {x['art']} auslässt")
        x["_geraeusch"] = tuple(GERAEUSCH_VORGABE if isinstance(g, (bool, str)) else g)
    x["_hoch"] = _hoch(x)
    if "_kurz" in x:
        x["_voll"], x["_ende"], x["_plan"] = x["_ende"], len(x["_kurz"]), x["_kurz"]
    return x


def _gestalt(art):
    """Zeichnung eines Fabelwesens oder Tiers (wesen:biber, tier:hund) als Ding einer Handlung."""
    ordner, name = {"wesen": "wesen", "tier": "tiere"}[art.split(":")[0]], art.replace(":", "-") + ".svg"
    pfad = os.path.join(CI, "project", "assets", ordner, name)
    if not re.fullmatch(r"(wesen|tier):[a-z-]+", art) or not os.path.exists(pfad):
        raise ValueError(f"effekt: „{art}“ gibt es nicht (WESEN.md, TIERE.md)")
    with open(pfad, encoding="utf-8") as fh:
        return fh.read()


def _stueck(sz, x):
    """Eine Handlung (HANDLUNG.md): prüft die Felder; Länge und Zeiten kommen mit plane."""
    s = x["stueck"]
    if set(x) - {"art", "stueck", "_e"}:
        raise ValueError("effekt: handlung trägt nur „stueck“; Stichworte stehen an ihren Handlungen")
    if "buehne" in sz.d:
        raise ValueError("effekt: handlung bringt ihre Bühne mit (stueck.buehne); die Szene hat keine")
    if not isinstance(s, dict) or set(s) - set(STUECK) or not isinstance(s.get("tut"), list) or not s["tut"]:
        raise ValueError(f"effekt: stueck ist {{{', '.join(STUECK)}}}, „tut“ ist eine Liste (HANDLUNG.md)")
    if "papierhand" in s and (s["papierhand"] not in PAPIERHAND or s.get("sicht") != "nah"):
        raise ValueError(f"effekt: papierhand ist {', '.join(PAPIERHAND)} und gilt nur mit „sicht“: „nah“ (COLLAGE.md)")
    for i, a in enumerate(s["tut"]):
        if not isinstance(a, dict) or not {"wer", "tut"} <= set(a) or "ab" in a and "wort" in a:
            raise ValueError(f"effekt: Handlung {i + 1} ist {{wer, tut, …}} mit höchstens einem von ab und wort")
        if "wort" in a and "stimme" not in sz.d:
            raise ValueError(f"effekt: Handlung {i + 1}: Stichwort ohne Stimme")
    for f in s.get("figuren", []):
        grund = sz.aussehen_pruefen(f.get("aussehen", []))
        if "collage" in f:
            grund = "collage und aussehen schließen sich aus" if f.get("aussehen") else collage.pruefe(f["collage"])
        if grund:
            raise ValueError(f"effekt: {f.get('id')}: {grund}")
    arten = {q.get("art", "") for q in s.get("dinge", [])}
    gestalten = {a: _gestalt(a) for a in sorted(arten) if a.startswith(("wesen:", "tier:"))}
    if len([q for q in s.get("dinge", []) if q.get("art", "").startswith("wesen:")]) > 1:
        raise ValueError("effekt: höchstens ein Fabelwesen je Bild (WESEN.md)")
    if gestalten:
        x["stueck"] = s = dict(s, gestalten=gestalten)
    # ab 0, damit alles, was vor dem Plan nach dem Effekt fragt, eine Zahl findet
    x.update(ab=0, _ende=1, _danach="steht", _hoch=(0, False), _e=dict(x["_e"], gruen="gruen" in s))
    return x


def plane(x, ab, viertel):
    """Rechnet eine Handlung: ab nennt je Handlung ihr Bild oder None, viertel die Bilder auf dem Schlag."""
    x["_zeiten"] = {"ab": ab, "viertel": viertel}
    r = subprocess.run(["node", os.path.join(CI, "scripts", "handlung-plan.mjs")], capture_output=True, text=True, encoding="utf-8",
                       input=json.dumps([{"stueck": x["stueck"], "zeiten": x["_zeiten"]}], ensure_ascii=False))
    if r.returncode:
        raise RuntimeError("Die Handlung lässt sich nicht planen\n" + r.stderr.strip()[-1500:])
    p = json.loads(r.stdout)[0]
    for t in p["tut"]:
        soll, a = ab[t["i"]], x["stueck"]["tut"][t["i"]]
        if soll is not None and t["ab"] > soll + VERSPAETET:
            p["fehler"].append(f"Handlung {t['i'] + 1} ({a['wer']} {a['tut']}) beginnt {t['ab'] - soll} Bilder nach ihrem Stichwort: "
                               "Vorher ist zu viel zu tun, oder der Weg ist zu weit")
    if p["fehler"]:
        raise ValueError("effekt: " + "\n  ".join(p["fehler"]))
    for t in p["tut"]:                      # klingt nur, wenn die Szene es sagt, wie jedes Motiv („Klang“ in EFFEKTE.md)
        name, soll = t.pop("klang", None), x["stueck"]["tut"][t["i"]].get("klang")
        if soll is True and not name:
            raise ValueError(f"effekt: Handlung {t['i'] + 1}: Dazu gibt es keinen Klang")
        if soll:
            t["klang"] = name if soll is True else soll
    x["_ende"], x["_tut"], x["_wer"] = p["n"], p["tut"], p["wer"]


def _hoch(x):
    """(Bild des Effekts mit dem Höhepunkt, hart?), vor dem Legen auf den Takt; ohne Messung sein letztes Bild."""
    e, schleife = x["_e"], x["_e"]["lauf"] == "schleife"
    if type(x.get("takt")) is int:
        return x["takt"], not schleife
    t, letztes = treffer().get(x["art"]), EINSATZ if schleife else x["_kurz"][-1] if "_kurz" in x else x["_ende"] - 1
    if t is None or t["bilder"] != e["bilder"]:
        return letztes, False
    kurz = "" if schleife else str(x["_ende"])
    liste = [y for y in t.get("enden", {}).get(kurz, t["treffer"]) if schleife or y[0] < x["_ende"]]
    hoch = max(liste, key=lambda y: y[1], default=None)
    if hoch and "_kurz" in x and not zeigt(x["_kurz"], hoch[0]):        # die Kurzfassung lässt ihn aus: der stärkste, den sie zeigt
        rest = [y for y in liste if zeigt(x["_kurz"], y[0])]
        return max(rest, key=lambda y: y[1])[0] if rest else letztes, False
    if not hoch:
        return letztes, False
    return hoch[0], not schleife and bool(t.get("wucht_enden", {}).get(kurz, t.get("wucht", 0)))


def in_szene(x, f):
    """Bild der Szene, in dem Bild f des Effekts steht; entfällt es auf dem Takt, das nächste."""
    return x["ab"] + (next((i for i, b in enumerate(x["_plan"]) if b >= f), len(x["_plan"]) - 1) if "_plan" in x else f + x.get("_warte", 0))


def hoehepunkt(x):
    """Bild der Szene, in dem der Höhepunkt steht."""
    return in_szene(x, x["_hoch"][0])


def geraeusch_auf(x):
    """Bild der Szene mit der lautesten Stelle des Geräuschs: seine Bewegung, wenn die Szene ihr Bild nennt, sonst der Höhepunkt."""
    return in_szene(x, x["_geraeusch"][2]) if len(x["_geraeusch"]) == 3 else hoehepunkt(x)


def einsaetze(x):
    """(erstes Bild des Geräuschs, Bild, auf das der Klang gehört, folgt der Klang dem Geräusch?); None, was nicht klingt.

    Lägen beide weniger als ein Viertel auseinander, folgt der Klang ein Viertel nach dem Geräusch."""
    hoch, ger = hoehepunkt(x), geraeusch_auf(x) if "_geraeusch" in x else None
    folgt = ger is not None and abs(hoch - ger) < KLANG_NACH_GERAEUSCH
    return (None if ger is None else ger - x["_geraeusch"][0],
            None if "_klang" not in x else ger + KLANG_NACH_GERAEUSCH if folgt else hoch, folgt)


def setze(x, start, frei, ende, auf):
    """Beginn eines Effekts mit Stichwort: bei start, mit auf auf dem Takt der Musik. Klingt er, beginnt er so viel später,
    dass Klang und Geräusch in die Pause nach dem Satz fallen, der in Bild ende aufhört: Über einem Wort klingt nichts."""
    stand = dict(x)
    while True:
        x.clear()
        x.update(stand, ab=start)
        if auf is not None:
            lege(x, frei, auf)
        fehlt = max((ende - b for b in einsaetze(x)[:2] if b is not None), default=0)
        if fehlt <= 0:
            return x["ab"]
        start += fehlt


def pause(x, ende, naechster, stille, schlag, letzte=False):
    """Klang und Geräusch des Effekts in der Pause, die in Bild ende beginnt; liefert, wann der nächste Satz beginnt.

    Der Klang setzt auf dem Höhepunkt ein, das Geräusch liegt mit seiner lautesten Stelle auf seiner Bewegung, ohne Angabe
    ebenfalls auf dem Höhepunkt. Was dort klingt, ersetzt den Akzent des Schlagzeugs. Lägen beide auf demselben Bild, folgt der
    Klang auf dem nächsten Viertel. Liegt sein Bild noch im Satz, wartet er auf die Pause; der nächste Satz wartet, bis beide
    ausgeklungen sind."""
    if x is None or "ab" not in x or not ("_klang" in x or "_geraeusch" in x):
        return naechster
    ger, soll, folgt = einsaetze(x)
    hoch = hoehepunkt(x)
    offen = lambda bild: letzte or bild <= max(naechster, ende + KLANG_WARTE)

    def geraeusch(naechster):
        x["_geraeusch_ab"] = ger
        if abs(geraeusch_auf(x) - hoch) < KLANG_NACH_GERAEUSCH:
            x.pop("_akzent", None)
        return max(naechster, ger + sum(x["_geraeusch"][:2]) + stille) if ger >= ende and offen(ger) else naechster

    if ger is not None and (soll is None or ger <= soll):
        neu = geraeusch(naechster)
        if neu > naechster:
            naechster, ende = neu, ger                  # der Klang danach gehört in dieselbe Pause
        ger = None
    if soll is not None and "_klang_ab" not in x:
        x["_klang_soll"] = schlag(soll) if folgt else soll
        ab = x["_klang_soll"] if x["_klang_soll"] >= ende else schlag(ende)
        if offen(ab):
            if ab == hoch:
                x.pop("_akzent", None)
            x["_klang_ab"] = ab
            naechster = max(naechster, ab + x["_klang"] + stille)
    return naechster if ger is None else geraeusch(naechster)


def toene(x):
    """Was am Effekt klingt: [(„Geräusch“ oder „Klang“, erstes Bild, Bild danach)]."""
    aus = []
    if x is not None and "_geraeusch_ab" in x:
        aus.append(("Geräusch", x["_geraeusch_ab"], x["_geraeusch_ab"] + sum(x["_geraeusch"][:2])))
    if x is not None and "_klang_ab" in x:
        aus.append(("Klang", x["_klang_ab"], x["_klang_ab"] + x["_klang"]))
    return aus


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
            aus.append([i, max(t - x.get("_warte", 0), 0) % e["bilder"], staerke])
        else:
            b = min(t, x["_ende"] - 1)
            aus.append([i, x["_plan"][b] if "_plan" in x else b, 1])
    return aus


def pruefe(sz, standbild, wechsel):
    """Fehler einer Szene mit Effekt, die die Prüfung der Bewegungen nicht sieht."""
    x, fehler = sz.effekt, []
    e, ab, ende, name = x["_e"], x["ab"], schluss(sz), f"Der Effekt {x['art']}"
    if "stueck" in x:
        if ende + standbild > sz.n:
            fehler.append(f"Die Handlung endet in Bild {ende}, danach fehlt das Standbild ({standbild} Bilder bis zum Schnitt)")
        for eid, b in sz.einblendungen.items():
            if e["gruen"] and sz.marker_start(b) is not None:
                fehler.append(f"Einblendung {eid} trägt Grün, die Handlung auch; eine Stelle je Bild")
        for t in x["_tut"]:
            if "klang" in t and any(w["ab"] < t["treffer"] + KLANG_NACH_GERAEUSCH and w["bis"] > t["treffer"] for w in sz.stimme):
                fehler.append(f"Handlung {t['i'] + 1} klingt in Bild {t['treffer']} über einem Wort; ein Klang gehört in eine Sprechpause")
        return fehler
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
    if "stueck" in x:
        o = {"stueck": x["stueck"], "zeiten": x["_zeiten"]}
    if e.get("vorlage"):
        o = {"bild": "film", "ort": bool(sz.ort), **{k: x[k] for k in ("motiv", "motive", "unter", "weg") if k in x}}
        szenen["film"] = grund(sz, x["ab"], "film")
    if sz.zu is not None:
        o["zu"], szenen["danach"] = "danach", grund(sz.zu, 0, "danach")
    return {"art": x["art"], "name": e["name"], "paket": e["paket"], "variante": x.get("variante") or next(iter(e.get("varianten", {})), ""),
            "ab": x["ab"], "ende": schluss(sz), "bis": bis(sz), "schleife": e["lauf"] == "schleife",
            "vorlage": o, "szenen": szenen, "folge": folge(sz, kurve),
            **({"collage": x["_collage"]} if "_collage" in x else {}),
            **({"tut": x["_tut"], "koepfe": x["_wer"]} if "stueck" in x else {}),
            **({"schlaege": x["_schlaege"]} if "_schlaege" in x else {}),
            **({"akzent": x["_akzent"]} if "_akzent" in x else {})}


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


def koepfe(namen):
    """Köpfe der Figuren einer Handlung (project/effekte/kern/koepfe.py); ein Name reiht seine Teile mit „+“."""
    if not namen:
        return {}
    r = subprocess.run([sys.executable, os.path.join(CI, "project", "effekte", "kern", "koepfe.py"), *namen],
                       capture_output=True, text=True, encoding="utf-8", env=dict(os.environ, PYTHONIOENCODING="utf-8"))
    if r.returncode:
        raise RuntimeError(r.stderr.strip()[-1500:])
    return json.loads(r.stdout)


def tut_bilder(sz):
    """Bilder, in denen sich in einer Handlung etwas bewegt."""
    return {b for t in sz.effekt["_tut"] for b in range(t["ab"] + 1, t["ende"])}


def einsetzen(d):
    """Setzt die Bilder des Effekts in die Ausgabe von build-kamera.bilder_json ein (Feld „bilder“)."""
    x = d.get("effekt")
    if x is None:
        return d
    e = register()[x["art"]]
    neu = zeichne([{"js": e["js"], "paket": e["paket"], "variante": x["variante"], "vorlage": x["vorlage"] or None,
                    "szenen": x["szenen"], "koepfe": koepfe(x.get("koepfe", [])),
                    **({"collage": x["collage"]} if "collage" in x else {}), "bilder": [[f, an] for _, f, an in x["folge"]]}])[0]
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
