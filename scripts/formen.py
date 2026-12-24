"""Sieben Einblendungen als Blatt mit Formen (entschieden am 24. 12. 2026, VIDEO.md Abschnitte 5
und 6): zeitstrahl, matrix, gegenueber, pruefliste, treppe, netz, fenster.

build-kamera.py prüft und taktet sie wie Tabelle und Balkenbild (Blatt mit Teilen und Schritten).
Dieses Modul kennt ihren Inhalt: Felder, Teile, die ein Schritt nennen kann, Maße und Lagen. Der
Film und die Bibliotheksseite zeichnen nur: `aus()` gibt je Einblendung Blätter und Gruppen aus
einfachen Formen (Linie, Feld, Text) aus, jede mit ihrer Art zu kommen und ihrem Bild.

Lagen zählen in Bildpunkten ab der äußeren linken oberen Ecke des ersten Blatts. Maße stehen in
project/kamera/regeln.json (einblendungen.formen), Breiten kommen aus den Zeichenbreiten der
Schriften im Film.

Eine Gruppe kommt auf eine von fünf Arten, immer in 15 Bildern auf der Hauskurve und nie über
Deckkraft: „steht“ (mit ihrem Blatt), „steigt“ (aus ihrem Kasten, von unten), „waechst“ (ihre
Felder wachsen von links oder von unten), „zieht“ (ihre Linien werden gezogen), „hart“ (ab ihrem
Bild da).
"""
import math

KARTEN = ("begriffskarte", "zitatkarte", "zahlkarte")     # Karten: das ganze Bild, links am Satzrand, in der Höhe mittig
ARTEN = ("zeitstrahl", "matrix", "gegenueber", "pruefliste", "treppe", "netz", "fenster", *KARTEN)
# Teile, die ein Schritt je Art nennen kann
SCHRITT_TEILE = {"zeitstrahl": ("station", "offen"), "matrix": ("feld",), "gegenueber": ("seite", "zeile", "zelle"),
                 "pruefliste": ("punkt", "haken"), "treppe": ("stufe",), "netz": ("knoten", "kante"),
                 "fenster": ("feld", "knopf"), "begriffskarte": ("begriff", "zeile"), "zitatkarte": ("zeile", "von"),
                 "zahlkarte": ("zahl", "zeile")}
MARKER = "marker"        # Teil einer Gruppe, die mit dem Marker wächst (das Grün)

R = {}                   # Maße aus regeln.json, einblendungen.formen
KANTE = 3                # Kante eines Blatts
LINIE = 2                # Haarlinie
BEWEGUNG = 15            # Bilder einer Bewegung
_breite = {}


def einrichten(regeln, kante, bilder, breite_text, breite_bezeichnung, breite_titel):
    """Maße, Dauer einer Bewegung und Messfunktionen von build-kamera.py übernehmen."""
    global R, KANTE, BEWEGUNG
    R, KANTE, BEWEGUNG = regeln, kante, bilder
    _breite["text"], _breite["bezeichnung"], _breite["titel"] = breite_text, breite_bezeichnung, breite_titel


def breite(t, schrift, px):
    """Breite eines Texts in seiner Schrift (text: Inter, bezeichnung: Space Mono, titel: Zilla Slab), Bildpunkte."""
    return _breite[schrift](t, px)


def bt(t):
    """Breite eines Stichworts in Inter, Bildpunkte."""
    return _breite["text"](t, R["schrift"]["text"])


def bb(t):
    """Breite einer Bezeichnung in Space Mono, Bildpunkte."""
    return _breite["bezeichnung"](t, R["schrift"]["bezeichnung"])


def _r(v):
    return round(v, 1) if v != int(v) else int(v)


# ── Formen ──────────────────────────────────────────────────────────────────
def _linie(punkte, breite=None, strich=None, kappe=False):
    f = {"form": "linie", "punkte": [[_r(px), _r(py)] for px, py in punkte], "breite": breite or LINIE}
    if strich:
        f["strich"] = list(strich)
    if kappe:
        f["kappe"] = True
    return f


def _feld(x, y, b, h, kante=0, fuellung=None, strich=None):
    f = {"form": "feld", "x": _r(x), "y": _r(y), "b": _r(b), "h": _r(h), "kante": kante}
    if fuellung:
        f["fuellung"] = fuellung
    if strich:
        f["strich"] = list(strich)
    return f


def _text(x, y, b, h, text, schrift="text", anker="links", farbe=None, groesse=None):
    f = {"form": "text", "x": _r(x), "y": _r(y), "b": _r(b), "h": _r(h), "text": text, "schrift": schrift,
         "groesse": groesse or R["schrift"][schrift], "anker": anker}
    if farbe:
        f["farbe"] = farbe
    return f


def _gruppe(teil, kommt, formen, kasten=None, von=None, blatt=0, nach=0):
    """Eine Gruppe von Formen, die zusammen kommt. „teil“ ist der Teil, mit dem sie kommt (None: mit
    dem Blatt, MARKER: mit dem Marker), „nach“ Bilder später. Ohne „kasten“ steigt sie aus dem Kasten
    ihrer ersten Form."""
    g = {"teil": teil, "kommt": kommt, "blatt": blatt, "nach": nach, "formen": formen}
    if kommt == "steigt":
        f = formen[0]
        g["kasten"] = [_r(v) for v in (kasten or (f["x"], f["y"], f["b"], f["h"]))]
    if kommt == "waechst":
        g["von"] = von or "links"
    return g


# ── Prüfen ──────────────────────────────────────────────────────────────────
def _f(eid, text):
    raise ValueError(f"{eid}: {text}")


def _felder(eid, d, name, pflicht, wahl=()):
    if not isinstance(d, dict):
        _f(eid, f"„{name}“ ist {{{', '.join(pflicht + tuple(k + '?' for k in wahl))}}}")
    for k in d:
        if k not in pflicht and k not in wahl:
            _f(eid, f"unbekanntes Feld „{name}.{k}“")
    for k in pflicht:
        if k not in d:
            _f(eid, f"„{name}“ braucht „{k}“")


def _stichwort(eid, v, was, marker=False, leer=False):
    if not isinstance(v, str) or "\n" in v or (not v.strip() and not leer):
        _f(eid, f"{was} ist ein Stichwort in einer Zeile")
    if "*" in v and not marker:
        _f(eid, f"{was} trägt keinen Marker (*wort*)")


def _liste(eid, v, grenzen, was):
    if not isinstance(v, list) or not grenzen[0] <= len(v) <= grenzen[1]:
        _f(eid, f"{was}: {grenzen[0]} bis {grenzen[1]}")


def _zahl(eid, v, grenzen, was):
    if type(v) is not int or not grenzen[0] <= v <= grenzen[1]:
        _f(eid, f"{was} ist eine ganze Zahl von {grenzen[0]} bis {grenzen[1]}")


def _passt(eid, text, breite, platz, wo):
    if breite > platz + 0.5:
        _f(eid, f"„{text.replace('*', '')}“ ist {breite:.0f} px breit und passt nicht {wo} (höchstens {platz:.0f} px); "
                f"ein kürzeres Stichwort")


def pruefe(eid, x):
    """Felder und Inhalt einer Einblendung prüfen; die Schritte prüft pruefe_schritte."""
    {"zeitstrahl": _p_zeitstrahl, "matrix": _p_matrix, "gegenueber": _p_gegenueber, "pruefliste": _p_pruefliste,
     "treppe": _p_treppe, "netz": _p_netz, "fenster": _p_fenster, "begriffskarte": _p_begriffskarte,
     "zitatkarte": _p_zitatkarte, "zahlkarte": _p_zahlkarte}[x["art"]](eid, x[x["art"]])
    kopf = {"begriffskarte": "begriff", "zahlkarte": "zahl"}.get(x["art"])
    if kopf:
        # Ohne Blatt deckt nichts die Zeilen auf: Jede kommt in ihrer eigenen Bewegung, also mit ihrem Schritt
        sch = [s for s in x.get("schritte", []) if isinstance(s, dict)] if isinstance(x.get("schritte"), list) else []
        if not any(s.get(kopf) is True for s in sch) \
                or any(not any(s.get("zeile") == i and type(s.get("zeile")) is int for s in sch) for i in range(len(x[x["art"]].get("zeilen", [])))):
            _f(eid, f"auf einer Karte ohne Blatt braucht jeder Teil seinen Schritt ({kopf}, jede zeile); "
                    "sonst kämen mehrere Zeilen in einer Bewegung")


def _p_zeilen(eid, k, name, schrift, px):
    """Zeilen einer Karte: so viele, wie die Karte trägt, jede ein Stichwort, das in die Breite passt."""
    m = R["karten"]
    _liste(eid, k.get("zeilen", []), m[name]["zeilen"], f"„{name}.zeilen“ nennt Zeilen")
    for z in k.get("zeilen", []):
        _stichwort(eid, z, "eine Zeile der Karte", marker=True)
        _passt(eid, z, breite(z, schrift, px), m["breite"], "auf die Karte")


def _p_begriffskarte(eid, k):
    _felder(eid, k, "begriffskarte", ("begriff",), ("zeilen", "bezeichnung"))
    m = R["karten"]
    _stichwort(eid, k["begriff"], "der Begriff", marker=True)
    _passt(eid, k["begriff"], breite(k["begriff"], "titel", m["begriffskarte"]["begriff"]), m["breite"], "auf die Karte")
    _stichwort(eid, k.get("bezeichnung", m["begriffskarte"]["bezeichnung"]), "die Bezeichnung")
    _p_zeilen(eid, k, "begriffskarte", "text", m["text"])


def _p_zitatkarte(eid, k):
    _felder(eid, k, "zitatkarte", ("zeilen", "von"))
    m = R["karten"]
    _stichwort(eid, k["von"], "die Herkunft („von“)")
    _p_zeilen(eid, k, "zitatkarte", "titel", m["zitatkarte"]["zitat"])
    po = m["zitatkarte"]["polster"]
    for z in k["zeilen"]:
        _passt(eid, z, breite(z, "titel", m["zitatkarte"]["zitat"]), m["breite"] - 2 * KANTE - po[1] - po[3], "auf das Blatt des Zitats")


def _p_zahlkarte(eid, k):
    _felder(eid, k, "zahlkarte", ("bezeichnung", "zahl"), ("zeilen",))
    m = R["karten"]
    _stichwort(eid, k["bezeichnung"], "die Bezeichnung")
    _stichwort(eid, k["zahl"], "die Zahl")
    _passt(eid, k["zahl"], breite(k["zahl"], "titel", m["zahlkarte"]["zahl"]), m["breite"], "auf die Karte")
    _p_zeilen(eid, k, "zahlkarte", "text", m["text"])


def _p_zeitstrahl(eid, z):
    m = R["zeitstrahl"]
    _felder(eid, z, "zeitstrahl", ("stationen",), ("offen", "laenge", "lagen"))
    st = z["stationen"]
    _liste(eid, st, m["stationen"], "„zeitstrahl.stationen“ nennt Stationen als [zeit, stichwort]")
    for s in st:
        if not isinstance(s, list) or len(s) != 2:
            _f(eid, "eine Station ist [zeit, stichwort]")
        _stichwort(eid, s[0], f"die Zeit „{s[0]}“")
        _stichwort(eid, s[1], f"das Stichwort „{s[1]}“", marker=True)
    if type(z.get("offen", False)) is not bool:
        _f(eid, "„zeitstrahl.offen“ ist true oder false")
    if "laenge" in z:
        _zahl(eid, z["laenge"], m["laenge_grenzen"], "„zeitstrahl.laenge“")
    if "lagen" in z:
        lg = z["lagen"]
        if (not isinstance(lg, list) or len(lg) != len(st) or not all(isinstance(v, (int, float)) and 0 <= v <= 1 for v in lg)
                or any(b <= a for a, b in zip(lg, lg[1:]))):
            _f(eid, "„zeitstrahl.lagen“ nennt je Station eine Lage von 0 bis 1, von links nach rechts")
    xs = _zeit_x(z)
    for i in range(len(st) - 1):
        if xs[i + 1] - xs[i] < bb(st[i][0]) + m["abstand_zeiten"]:
            _f(eid, f"die Stationen {i} und {i + 1} liegen zu dicht: „{st[i][0]}“ braucht "
                    f"{bb(st[i][0]) + m['abstand_zeiten']:.0f} px, frei sind {xs[i + 1] - xs[i]:.0f}; "
                    f"„laenge“ größer oder „lagen“ weiter auseinander")


def _p_matrix(eid, q):
    m = R["matrix"]
    _felder(eid, q, "matrix", ("x", "y", "felder"), ("feld",))
    for a in ("x", "y"):
        if not isinstance(q[a], list) or len(q[a]) != 3:
            _f(eid, f"„matrix.{a}“ ist [achse, pol, pol]")
        for v in q[a]:
            _stichwort(eid, v, f"die Bezeichnung „{v}“")
    fl = q["felder"]
    if not (isinstance(fl, list) and len(fl) == 2 and all(isinstance(z, list) and len(z) == 2 for z in fl)):
        _f(eid, "„matrix.felder“ ist [[oben links, oben rechts], [unten links, unten rechts]]")
    for z in fl:
        for v in z:
            _stichwort(eid, v, f"das Feld „{v}“", marker=True, leer=True)
    if not any(v.strip() for z in fl for v in z):
        _f(eid, "„matrix.felder“ nennt mindestens ein Stichwort")
    if "feld" in q:
        if not isinstance(q["feld"], list) or len(q["feld"]) != 2:
            _f(eid, "„matrix.feld“ ist [breite, hoehe]")
        _zahl(eid, q["feld"][0], m["feld_grenzen"][0], "die Breite in „matrix.feld“")
        _zahl(eid, q["feld"][1], m["feld_grenzen"][1], "die Höhe in „matrix.feld“")
    w = q.get("feld", m["feld"])[0]
    for z in fl:
        for v in z:
            _passt(eid, v, bt(v), w - 2 * m["feld_polster"], "in sein Feld")
    for v in q["x"][1:]:
        _passt(eid, v, bb(v), w, "unter sein Feld")
    _passt(eid, q["x"][0], bb(q["x"][0]), 2 * w, "unter die Felder")


def _p_gegenueber(eid, g):
    m = R["gegenueber"]
    _felder(eid, g, "gegenueber", ("seiten",), ("breite",))
    if not isinstance(g["seiten"], list) or len(g["seiten"]) != 2:
        _f(eid, "„gegenueber.seiten“ nennt zwei Seiten als {kopf, zeilen}")
    for s in g["seiten"]:
        _felder(eid, s, "gegenueber.seiten", ("kopf", "zeilen"))
        _stichwort(eid, s["kopf"], f"der Kopf „{s['kopf']}“")
        _liste(eid, s["zeilen"], m["zeilen"], "Zeilen je Seite")
        for v in s["zeilen"]:
            _stichwort(eid, v, f"die Zeile „{v}“", marker=True)
    if "breite" in g:
        _zahl(eid, g["breite"], m["breite_grenzen"], "„gegenueber.breite“")
        platz = g["breite"] - 2 * m["polster"] - 2 * KANTE
        for s in g["seiten"]:
            _passt(eid, s["kopf"], bb(s["kopf"]), platz, "in sein Blatt")
            for v in s["zeilen"]:
                _passt(eid, v, bt(v), platz, "in sein Blatt")


def _p_pruefliste(eid, l):
    m = R["pruefliste"]
    _felder(eid, l, "pruefliste", ("punkte",), ("kopf", "haken", "gruen"))
    _liste(eid, l["punkte"], m["punkte"], "„pruefliste.punkte“ nennt Punkte")
    n = len(l["punkte"])
    for v in l["punkte"]:
        _stichwort(eid, v, f"der Punkt „{v}“", marker=True)
    if "kopf" in l:
        _stichwort(eid, l["kopf"], f"der Kopf „{l['kopf']}“")
    hk = l.get("haken", [])
    if not isinstance(hk, list) or len(set(map(str, hk))) != len(hk) or not all(type(i) is int and 0 <= i < n for i in hk):
        _f(eid, "„pruefliste.haken“ nennt Punkte der Liste, jeden einmal")
    if "gruen" in l:
        if type(l["gruen"]) is not int or not 0 <= l["gruen"] < n:
            _f(eid, "„pruefliste.gruen“ nennt den Punkt, dessen Kästchen grün wird")
        if any("*" in v for v in l["punkte"]):
            _f(eid, "höchstens eine grüne Stelle: das Kästchen („gruen“) oder ein Marker (*wort*)")


def _p_treppe(eid, t):
    m = R["treppe"]
    _felder(eid, t, "treppe", ("stufen",), ("stufe",))
    _liste(eid, t["stufen"], m["stufen"], "„treppe.stufen“ nennt Stufen")
    for v in t["stufen"]:
        _stichwort(eid, v, f"die Stufe „{v}“", marker=True)
    if "stufe" in t:
        if not isinstance(t["stufe"], list) or len(t["stufe"]) != 3:
            _f(eid, "„treppe.stufe“ ist [breite, hoehe der ersten, zuwachs]")
        for v, g, was in zip(t["stufe"], m["stufe_grenzen"], ("die Breite", "die Höhe", "der Zuwachs")):
            _zahl(eid, v, g, f"{was} in „treppe.stufe“")
        for v in t["stufen"]:
            _passt(eid, v, bb(v), t["stufe"][0] - m["einzug"], "über seine Stufe")


def _p_netz(eid, z):
    m = R["netz"]
    _felder(eid, z, "netz", ("knoten", "kanten"))
    _liste(eid, z["knoten"], m["knoten_anzahl"], "„netz.knoten“ nennt Knoten als {id, text, ort}")
    ids = []
    for k in z["knoten"]:
        _felder(eid, k, "netz.knoten", ("id", "text", "ort"))
        if not isinstance(k["id"], str) or not k["id"] or k["id"] in ids:
            _f(eid, f"jeder Knoten hat eine eigene Kennung („id“), „{k['id']}“ gibt es zweimal oder ist keine")
        ids.append(k["id"])
        _stichwort(eid, k["text"], f"der Knoten „{k['text']}“", marker=True)
        if not (isinstance(k["ort"], list) and len(k["ort"]) == 2 and all(isinstance(v, (int, float)) for v in k["ort"])):
            _f(eid, f"Knoten {k['id']}: „ort“ ist die Mitte des Knotens [x, y] im Blatt")
    if not isinstance(z["kanten"], list) or not z["kanten"]:
        _f(eid, "„netz.kanten“ nennt mindestens eine Kante als {von, nach, gestrichelt?}")
    paare = []
    for i, k in enumerate(z["kanten"]):
        _felder(eid, k, "netz.kanten", ("von", "nach"), ("gestrichelt",))
        if k["von"] not in ids or k["nach"] not in ids or k["von"] == k["nach"]:
            _f(eid, f"Kante {i} verbindet zwei verschiedene Knoten des Netzes")
        if {k["von"], k["nach"]} in paare:
            _f(eid, f"Kante {i}: {k['von']} und {k['nach']} sind schon verbunden")
        paare.append({k["von"], k["nach"]})
        if type(k.get("gestrichelt", False)) is not bool:
            _f(eid, f"Kante {i}: „gestrichelt“ ist true oder false")
    ks = _netz_kasten(z)
    for i, a in enumerate(z["knoten"]):
        x0, y0, x1, y1 = ks[a["id"]]
        if x0 < m["polster"] - 0.5 or y0 < m["polster"] - 0.5:
            _f(eid, f"Knoten {a['id']} liegt zu nah am Rand des Blatts: links und oben bleiben {m['polster']} px frei "
                    f"(Kasten ab {x0:.0f}, {y0:.0f})")
        for b in z["knoten"][i + 1:]:
            u0, v0, u1, v1 = ks[b["id"]]
            if x0 - m["abstand"] < u1 and u0 - m["abstand"] < x1 and y0 - m["abstand"] < v1 and v0 - m["abstand"] < y1:
                _f(eid, f"die Knoten {a['id']} und {b['id']} liegen aufeinander oder dichter als {m['abstand']} px")
    for i, k in enumerate(z["kanten"]):
        p, q = _netz_strecke(ks[k["von"]], ks[k["nach"]])
        for c in z["knoten"]:
            if c["id"] not in (k["von"], k["nach"]) and _schneidet(p, q, ks[c["id"]]):
                _f(eid, f"Kante {i} von {k['von']} nach {k['nach']} läuft durch den Knoten {c['id']}")


def _p_fenster(eid, f):
    m = R["fenster"]
    _felder(eid, f, "fenster", ("titel", "felder"), ("knopf", "gruen", "breite"))
    _stichwort(eid, f["titel"], f"der Titel „{f['titel']}“")
    _liste(eid, f["felder"], m["felder"], "„fenster.felder“ nennt Felder als [bezeichnung] oder [bezeichnung, wert]")
    for fe in f["felder"]:
        if not isinstance(fe, list) or len(fe) not in (1, 2):
            _f(eid, "ein Feld ist [bezeichnung] oder [bezeichnung, wert]")
        _stichwort(eid, fe[0], f"die Bezeichnung „{fe[0]}“")
        if len(fe) == 2:
            _stichwort(eid, fe[1], f"der Wert „{fe[1]}“", marker=True)
    if "knopf" in f:
        _stichwort(eid, f["knopf"], f"der Knopf „{f['knopf']}“")
    if type(f.get("gruen", False)) is not bool:
        _f(eid, "„fenster.gruen“ ist true oder false")
    if f.get("gruen", False):
        if "knopf" not in f:
            _f(eid, "„fenster.gruen“ färbt den Knopf, es gibt keinen")
        if any("*" in fe[1] for fe in f["felder"] if len(fe) == 2):
            _f(eid, "höchstens eine grüne Stelle: der Knopf („gruen“) oder ein Marker (*wort*)")
    if "breite" in f:
        _zahl(eid, f["breite"], m["breite_grenzen"], "„fenster.breite“")
    B = f.get("breite", m["breite"])
    innen = B - 2 * m["polster"][1] - 2 * KANTE
    _passt(eid, f["titel"], bb(f["titel"]), B - 2 * KANTE - 3 * m["kopf_polster"] - m["kreuz"], "in die Kopfzeile")
    for fe in f["felder"]:
        _passt(eid, fe[0], bb(fe[0]), innen, "über sein Feld")
        if len(fe) == 2:
            _passt(eid, fe[1], bt(fe[1]), innen - 2 * LINIE - 2 * m["feld_polster"], "in sein Feld")
    if "knopf" in f:
        _passt(eid, f["knopf"], bb(f["knopf"]) + 2 * m["knopf_polster"] + 2 * KANTE, innen, "in das Fenster")


# ── Teile und Schritte ──────────────────────────────────────────────────────
def schritt_gueltig(x, teil, v):
    """Nennt der Schritt einen Teil, den es gibt?"""
    d = x[x["art"]]

    def index(n):
        return type(v) is int and 0 <= v < n

    def paar(n, k):
        return isinstance(v, list) and len(v) == 2 and all(type(i) is int for i in v) and 0 <= v[0] < n and 0 <= v[1] < k

    if x["art"] == "zeitstrahl":
        return index(len(d["stationen"])) if teil == "station" else v is True and d.get("offen", False)
    if x["art"] == "matrix":
        return paar(2, 2) and bool(d["felder"][v[0]][v[1]].strip())
    if x["art"] == "gegenueber":
        if teil == "seite":
            return v == 1 and type(v) is int
        if teil == "zeile":
            return index(max(len(s["zeilen"]) for s in d["seiten"]))
        return paar(max(len(s["zeilen"]) for s in d["seiten"]), 2) and v[0] < len(d["seiten"][v[1]]["zeilen"])
    if x["art"] == "pruefliste":
        return index(len(d["punkte"])) and (teil == "punkt" or v in d.get("haken", []))
    if x["art"] == "treppe":
        return index(len(d["stufen"]))
    if x["art"] == "netz":
        return any(k["id"] == v for k in d["knoten"]) if teil == "knoten" else index(len(d["kanten"]))
    if x["art"] in KARTEN:
        return index(len(d.get("zeilen", []))) if teil == "zeile" else v is True
    if teil == "knopf":
        return v is True and "knopf" in d
    return index(len(d["felder"])) and len(d["felder"][v]) == 2


def teile(x):
    """{teil: schritt}: Schritt ist None (mit dem Blatt) oder der Index in „schritte“. Ein Teil gehört
    zum ersten Schritt, der ihn nennt; eine Zelle der Gegenüberstellung zum genaueren (zelle vor
    zeile). Ein Haken ohne Schritt kommt mit seinem Punkt, das offene Ende eines Zeitstrahls mit
    der letzten Station, eine Kante ohne Schritt mit dem späteren ihrer beiden Knoten."""
    d, sch = x[x["art"]], x.get("schritte", [])

    def erster(name, wert):
        return next((k for k, s in enumerate(sch) if name in s and s[name] == wert), None)

    if x["art"] == "zeitstrahl":
        t = {("station", i): erster("station", i) for i in range(len(d["stationen"]))}
        if d.get("offen", False):
            eigen = erster("offen", True)
            t[("offen",)] = eigen if eigen is not None else t[("station", len(d["stationen"]) - 1)]
        return t
    if x["art"] == "matrix":
        return {("feld", r, c): erster("feld", [r, c]) for r in range(2) for c in range(2) if d["felder"][r][c].strip()}
    if x["art"] == "gegenueber":
        t = {("seite", 1): erster("seite", 1)}
        for k, s in enumerate(d["seiten"]):
            for r in range(len(s["zeilen"])):
                genau = erster("zelle", [r, k])
                t[("zelle", r, k)] = genau if genau is not None else erster("zeile", r)
        return t
    if x["art"] == "pruefliste":
        t = {("punkt", i): erster("punkt", i) for i in range(len(d["punkte"]))}
        for i in d.get("haken", []):
            eigen = erster("haken", i)
            t[("haken", i)] = eigen if eigen is not None else t[("punkt", i)]
        return t
    if x["art"] == "treppe":
        return {("stufe", i): erster("stufe", i) for i in range(len(d["stufen"]))}
    if x["art"] == "netz":
        t = {("knoten", k["id"]): erster("knoten", k["id"]) for k in d["knoten"]}
        for i, k in enumerate(d["kanten"]):
            eigen = erster("kante", i)
            enden = [v for v in (t[("knoten", k["von"])], t[("knoten", k["nach"])]) if v is not None]
            t[("kante", i)] = eigen if eigen is not None else max(enden, default=None)
        return t
    if x["art"] in KARTEN:
        kopf = {"begriffskarte": "begriff", "zahlkarte": "zahl"}.get(x["art"])
        t = {(kopf,): erster(kopf, True)} if kopf else {}
        t.update({("zeile", i): erster("zeile", i) for i in range(len(d.get("zeilen", [])))})
        if x["art"] == "zitatkarte":
            t[("von",)] = erster("von", True)
        return t
    t = {("feld", i): erster("feld", i) for i, fe in enumerate(d["felder"]) if len(fe) == 2}
    if "knopf" in d:
        t[("knopf",)] = erster("knopf", True)
    return t


def pruefe_schritte(eid, x):
    """Reihenfolge der Schritte: von links nach rechts, nichts vor dem, woran es hängt."""
    d, t = x[x["art"]], teile(x)

    def nr(teil):
        return -1 if t[teil] is None else t[teil]

    def folge(name, n, was, regel):
        for j in range(1, n):
            if nr((name, j)) < nr((name, j - 1)):
                _f(eid, f"{was} {j} erscheint vor {was} {j - 1}; {regel}")

    if x["art"] == "zeitstrahl":
        n = len(d["stationen"])
        folge("station", n, "Station", "die Achse wird von links nach rechts gezogen")
        if ("offen",) in t and nr(("offen",)) < nr(("station", n - 1)):
            _f(eid, "das offene Ende erscheint vor der letzten Station")
    if x["art"] == "treppe":
        folge("stufe", len(d["stufen"]), "Stufe", "die Treppe wächst von links nach rechts")
    if x["art"] == "gegenueber":
        for (name, *lage), k in t.items():
            if name == "zelle" and lage[1] == 1 and k is not None and k < nr(("seite", 1)):
                _f(eid, f"Zeile {lage[0]} der zweiten Seite erscheint vor ihrem Blatt (Schritt {k} vor Schritt "
                        f"{nr(('seite', 1))})")
    if x["art"] == "pruefliste":
        for i in d.get("haken", []):
            if nr(("haken", i)) < nr(("punkt", i)):
                _f(eid, f"der Haken von Punkt {i} erscheint vor seinem Punkt")
    if x["art"] == "netz":
        for i, k in enumerate(d["kanten"]):
            for kid in (k["von"], k["nach"]):
                if nr(("kante", i)) < nr(("knoten", kid)):
                    _f(eid, f"Kante {i} erscheint vor ihrem Knoten {kid}")
    if x["art"] in KARTEN:
        n = len(d.get("zeilen", []))
        folge("zeile", n, "Zeile", "eine Karte baut sich von oben nach unten auf")
        for kopf, was in (("begriff", "dem Begriff"), ("zahl", "der Zahl")):
            if (kopf,) in t and n and nr(("zeile", 0)) < nr((kopf,)):
                _f(eid, f"Zeile 0 erscheint vor {was}; eine Karte baut sich von oben nach unten auf")
        if ("von",) in t and nr(("von",)) < nr(("zeile", n - 1)):
            _f(eid, "die Herkunft erscheint vor der letzten Zeile des Zitats")


def texte(x):
    """Alle Texte, in denen ein Marker (*wort*) stehen kann."""
    d = x.get(x["art"])
    try:
        if x["art"] == "zeitstrahl":
            return [s[1] for s in d["stationen"]]
        if x["art"] == "matrix":
            return [v for z in d["felder"] for v in z]
        if x["art"] == "gegenueber":
            return [v for s in d["seiten"] for v in s["zeilen"]]
        if x["art"] == "pruefliste":
            return list(d["punkte"])
        if x["art"] == "treppe":
            return list(d["stufen"])
        if x["art"] == "netz":
            return [k["text"] for k in d["knoten"]]
        if x["art"] in KARTEN:
            return [d[k] for k in ("begriff",) if k in d] + list(d.get("zeilen", []))
        return [fe[1] for fe in d["felder"] if len(fe) == 2]
    except (TypeError, KeyError, IndexError):
        return []           # falsch gebaut: pruefe() sagt, was fehlt


def marker_teil(x):
    """Der Teil, nach dem der Marker wächst (das Wort mit *…* oder das grüne Feld), oder None."""
    d = x[x["art"]]
    if x["art"] == "pruefliste" and "gruen" in d:
        g = d["gruen"]
        return ("haken", g) if g in d.get("haken", []) else ("punkt", g)
    if x["art"] == "fenster" and d.get("gruen", False):
        return ("knopf",)
    if x["art"] == "zeitstrahl":
        orte = [(("station", i), s[1]) for i, s in enumerate(d["stationen"])]
    elif x["art"] == "matrix":
        orte = [(("feld", r, c), d["felder"][r][c]) for r in range(2) for c in range(2)]
    elif x["art"] == "gegenueber":
        orte = [(("zelle", r, k), v) for k, s in enumerate(d["seiten"]) for r, v in enumerate(s["zeilen"])]
    elif x["art"] == "pruefliste":
        orte = [(("punkt", i), v) for i, v in enumerate(d["punkte"])]
    elif x["art"] == "treppe":
        orte = [(("stufe", i), v) for i, v in enumerate(d["stufen"])]
    elif x["art"] == "netz":
        orte = [(("knoten", k["id"]), k["text"]) for k in d["knoten"]]
    elif x["art"] in KARTEN:
        orte = [(("begriff",), d.get("begriff", ""))] + [(("zeile", i), v) for i, v in enumerate(d.get("zeilen", []))]
    else:
        orte = [(("feld", i), fe[1]) for i, fe in enumerate(d["felder"]) if len(fe) == 2]
    return next((teil for teil, v in orte if "*" in v), None)


# ── Maße und Lagen ──────────────────────────────────────────────────────────
def _zeit_x(z):
    """Lage jeder Station auf der Achse, Bildpunkte ab der Kante des Blatts."""
    m, n = R["zeitstrahl"], len(z["stationen"])
    lagen = z.get("lagen", [i / (n - 1) for i in range(n)])
    strecke = z.get("laenge", m["laenge"]) - m["einzug"] - (m["offen"] if z.get("offen", False) else 0)
    return [round(m["polster"] + m["einzug"] + lage * strecke) for lage in lagen]


def _zeitstrahl(x):
    z, m, s = x["zeitstrahl"], R["zeitstrahl"], R["schrift"]
    st, xs, P, A = z["stationen"], _zeit_x(z), m["polster"], m["achse"]
    n, zt, lang = len(st), s["text_zeile"], z.get("laenge", m["laenge"])
    reihe = [0] * n                 # Treppe: eine Zeile tiefer, wenn das Stichwort eine spätere Leitlinie schnitte
    for k in range(n - 1, -1, -1):
        ende = xs[k] + bt(st[k][1]) + 2 * m["abstand_text"]
        reihe[k] = max([reihe[j] + 1 for j in range(k + 1, n) if xs[j] < ende], default=0)
    hoehe = A + m["unter_achse"] + (max(reihe) + 1) * (zt + m["zeilen_abstand"]) + m["unten"]
    rechts = max(max(xs[k] + m["abstand_text"] + bt(st[k][1]), xs[k] + bb(st[k][0])) for k in range(n))
    gruppen, links = [], P
    for k, (zeit, text) in enumerate(st):
        teil, y = ("station", k), A + m["unter_achse"] + reihe[k] * (zt + m["zeilen_abstand"])
        gruppen += [
            _gruppe(teil, "zieht", [_linie([[links, A], [xs[k], A]], KANTE),
                                    _linie([[xs[k], A - m["ueber_achse"]], [xs[k], y + zt / 2]])]),
            _gruppe(teil, "steigt", [_text(xs[k] - 2, m["zeit"], bb(zeit) + 4, s["bezeichnung_zeile"], zeit, "bezeichnung")]),
            _gruppe(teil, "steigt", [_text(xs[k] + m["abstand_text"], y, bt(text) + 12, zt, text)])]
        links = xs[k]
    if z.get("offen", False):
        gruppen.append(_gruppe(("offen",), "zieht", [_linie([[links, A], [P + lang, A]], KANTE, m["strich"])]))
    return _ein_blatt(math.ceil(max(P + lang, rechts) + P), math.ceil(hoehe), gruppen)


def _ein_blatt(breite, hoehe, gruppen):
    return {"breite": breite, "hoehe": hoehe, "blaetter": [{"x": 0, "y": 0, "b": breite, "h": hoehe, "teil": None}],
            "gruppen": gruppen}


def _matrix(x):
    q, m, s = x["matrix"], R["matrix"], R["schrift"]
    (w, h), P, oben, bz = q.get("feld", m["feld"]), m["polster"], m["oben"], s["bezeichnung_zeile"]
    pole = max(m["pole"], math.ceil(max(bb(q["y"][1]), bb(q["y"][2]))) + m["pol_abstand"])
    x0, y1 = P + pole, oben + 2 * h
    fest = [_linie([[x0, oben], [x0, y1], [x0 + 2 * w, y1]]),
            _linie([[x0 + w, oben], [x0 + w, y1]], strich=m["strich"]),
            _linie([[x0, oben + h], [x0 + 2 * w, oben + h]], strich=m["strich"]),
            _text(P, oben - m["titel_ueber"], bb(q["y"][0]) + 4, bz, q["y"][0], "bezeichnung"),
            _text(P, oben + h / 2 - bz / 2, pole - m["pol_abstand"], bz, q["y"][2], "bezeichnung", "rechts"),
            _text(P, oben + 1.5 * h - bz / 2, pole - m["pol_abstand"], bz, q["y"][1], "bezeichnung", "rechts"),
            _text(x0, y1 + m["achse_unten"][0], w, bz, q["x"][1], "bezeichnung", "mitte"),
            _text(x0 + w, y1 + m["achse_unten"][0], w, bz, q["x"][2], "bezeichnung", "mitte"),
            _text(x0, y1 + m["achse_unten"][1], 2 * w, bz, q["x"][0], "bezeichnung", "rechts")]
    gruppen = [_gruppe(None, "steht", fest)]
    for r in range(2):
        for c in range(2):
            if q["felder"][r][c].strip():
                gruppen.append(_gruppe(("feld", r, c), "steigt", [
                    _text(x0 + c * w + LINIE, oben + r * h + LINIE, w - 2 * LINIE, h - 2 * LINIE, q["felder"][r][c], anker="mitte")]))
    return _ein_blatt(x0 + 2 * w + P, y1 + m["achse_unten"][1] + bz + m["unten"], gruppen)


def _gegenueber(x):
    g, m, s = x["gegenueber"], R["gegenueber"], R["schrift"]
    seiten, po = g["seiten"], m["polster"]
    n = max(len(sn["zeilen"]) for sn in seiten)
    innen = max([bb(sn["kopf"]) for sn in seiten] + [bt(v) for sn in seiten for v in sn["zeilen"]])
    B = g.get("breite") or max(m["breite_mindestens"], math.ceil(innen) + 2 * po + 2 * KANTE)
    oben = KANTE + m["kopf"] + KANTE              # Kante, Kopf, Linie unter dem Kopf
    H = oben + n * m["zeile"] + KANTE
    blaetter, gruppen = [], []
    for k, sn in enumerate(seiten):
        X = k * (B + m["spalt"])
        blaetter.append({"x": X, "y": 0, "b": B, "h": H, "teil": ("seite", 1) if k else None})
        fest = [_text(X + KANTE + po, KANTE, B - 2 * KANTE - 2 * po, m["kopf"], sn["kopf"], "bezeichnung"),
                _linie([[X + KANTE, oben - KANTE / 2], [X + B - KANTE, oben - KANTE / 2]], KANTE)]
        fest += [_linie([[X + KANTE, oben + r * m["zeile"] + LINIE / 2], [X + B - KANTE, oben + r * m["zeile"] + LINIE / 2]])
                 for r in range(1, n)]
        gruppen.append(_gruppe(None, "steht", fest, blatt=k))
        for r, v in enumerate(sn["zeilen"]):
            ab = LINIE if r else 0
            gruppen.append(_gruppe(("zelle", r, k), "steigt", [
                _text(X + KANTE + po, oben + r * m["zeile"] + ab, B - 2 * KANTE - 2 * po, m["zeile"] - ab, v)], blatt=k))
    return {"breite": 2 * B + m["spalt"], "hoehe": H, "blaetter": blaetter, "gruppen": gruppen}


def _pruefliste(x):
    l, m = x["pruefliste"], R["pruefliste"]
    punkte, po, ks, t = l["punkte"], m["polster"], m["kasten"], teile(x)
    w = max(bt(v) for v in punkte)
    kopf = m["kopf"] + KANTE if "kopf" in l else 0
    B = math.ceil(max(po + ks + po + w + m["rechts"], po + bb(l["kopf"]) + m["rechts"] if kopf else 0)) + 2 * KANTE
    oben = KANTE + kopf
    fest = [_linie([[KANTE, oben + r * m["zeile"] + LINIE / 2], [B - KANTE, oben + r * m["zeile"] + LINIE / 2]])
            for r in range(1, len(punkte))]
    if kopf:
        fest += [_text(KANTE + po, KANTE, B - 2 * KANTE - 2 * po, m["kopf"], l["kopf"], "bezeichnung"),
                 _linie([[KANTE, oben - KANTE / 2], [B - KANTE, oben - KANTE / 2]], KANTE)]
    gruppen = [_gruppe(None, "steht", fest)]
    for r, v in enumerate(punkte):
        ab = LINIE if r else 0
        zeile = (KANTE, oben + r * m["zeile"] + ab, B - 2 * KANTE, m["zeile"] - ab)
        bx, by = KANTE + po, oben + r * m["zeile"] + (m["zeile"] - ks) / 2
        gruppen.append(_gruppe(("punkt", r), "steigt", [_feld(bx, by, ks, ks, kante=KANTE),
                                                       _text(bx + ks + po, zeile[1], w + 12, zeile[3], v)], kasten=zeile))
        if l.get("gruen") == r:
            gruppen.append(_gruppe(MARKER, "waechst", [_feld(bx + KANTE, by + KANTE, ks - 2 * KANTE, ks - 2 * KANTE,
                                                             fuellung="gruen")]))
        if r in l.get("haken", []):
            haken = _linie([[bx + px, by + py] for px, py in m["haken"]], KANTE, kappe=True)
            mit = t[("haken", r)] == t[("punkt", r)]       # ohne eigenen Schritt steigt der Haken mit seinem Punkt
            gruppen.append(_gruppe(("haken", r), "steigt" if mit else "zieht", [haken], kasten=zeile if mit else None))
    return _ein_blatt(B, oben + len(punkte) * m["zeile"] + KANTE, gruppen)


def _stufe(t):
    """[breite, hoehe der ersten, zuwachs]: aus der Szene oder so breit, dass jede Bezeichnung passt."""
    m = R["treppe"]
    if "stufe" in t:
        return t["stufe"]
    return [max(m["stufe"][0], math.ceil(max(bb(v) for v in t["stufen"])) + m["einzug"]), *m["stufe"][1:]]


def _treppe(x):
    t, m, s = x["treppe"], R["treppe"], R["schrift"]
    (w, h0, dh), P, n, zg = _stufe(t), m["polster"], len(t["stufen"]), m["zahl"]
    grund = m["oben"] + m["bezeichnung_ueber"] + h0 + (n - 1) * dh
    breite = 2 * P + n * w + KANTE
    gruppen = [_gruppe(None, "steht", [_linie([[P, grund], [breite - P, grund]])])]
    for k, v in enumerate(t["stufen"]):
        teil, sx, hk = ("stufe", k), P + k * w, h0 + k * dh
        gruppen += [
            _gruppe(teil, "waechst", [_feld(sx, grund - hk, w + KANTE, hk, kante=KANTE, fuellung="weiss")], von="unten"),
            # die Schrittzahl steht hart, sobald die Stufe steht
            _gruppe(teil, "hart", [_feld(sx + m["zahl_einzug"], grund - m["zahl_einzug"] - zg, zg, zg, fuellung="tinte"),
                                   _text(sx + m["zahl_einzug"], grund - m["zahl_einzug"] - zg, zg, zg, str(k + 1), "bezeichnung",
                                         "mitte", farbe="weiss", groesse=zg // 2)], nach=BEWEGUNG),
            _gruppe(teil, "steigt", [_text(sx + 2, grund - hk - m["bezeichnung_ueber"], bb(v) + 12, s["bezeichnung_zeile"], v,
                                           "bezeichnung")])]
    return _ein_blatt(breite, grund + m["unten"], gruppen)


def _netz_kasten(z):
    """{id: (x0, y0, x1, y1)} der Knoten: Bezeichnung im Kasten, Mitte am Ort."""
    m = R["netz"]
    aus = {}
    for k in z["knoten"]:
        w = math.ceil(bb(k["text"])) + 2 * m["knoten_polster"]
        aus[k["id"]] = (k["ort"][0] - w / 2, k["ort"][1] - m["knoten"] / 2, k["ort"][0] + w / 2, k["ort"][1] + m["knoten"] / 2)
    return aus


def _netz_strecke(a, b):
    """Die Kante von Kasten a zu Kasten b: von Rand zu Rand auf der Linie der Mitten."""
    def rand(von, nach):
        mx, my = (von[0] + von[2]) / 2, (von[1] + von[3]) / 2
        dx, dy = (nach[0] + nach[2]) / 2 - mx, (nach[1] + nach[3]) / 2 - my
        f = min((von[2] - von[0]) / 2 / abs(dx) if dx else 1e9, (von[3] - von[1]) / 2 / abs(dy) if dy else 1e9)
        return mx + dx * f, my + dy * f
    return rand(a, b), rand(b, a)


def _schneidet(p, q, kasten):
    """Läuft die Strecke p–q durch den Kasten (Liang und Barsky)?"""
    t0, t1 = 0.0, 1.0
    dx, dy = q[0] - p[0], q[1] - p[1]
    for d, lo, hi, v in ((dx, kasten[0], kasten[2], p[0]), (dy, kasten[1], kasten[3], p[1])):
        if abs(d) < 1e-9:
            if not lo < v < hi:
                return False
            continue
        a, b = sorted(((lo - v) / d, (hi - v) / d))
        t0, t1 = max(t0, a), min(t1, b)
        if t0 >= t1:
            return False
    return True


def _netz(x):
    z, m = x["netz"], R["netz"]
    ks = _netz_kasten(z)
    gruppen = []
    for i, k in enumerate(z["kanten"]):         # Kanten liegen unter den Knoten
        p, q = _netz_strecke(ks[k["von"]], ks[k["nach"]])
        gruppen.append(_gruppe(("kante", i), "zieht", [_linie([p, q], strich=m["strich"] if k.get("gestrichelt") else None)]))
    for k in z["knoten"]:
        x0, y0, x1, y1 = ks[k["id"]]
        gruppen.append(_gruppe(("knoten", k["id"]), "steigt", [
            _feld(x0, y0, x1 - x0, y1 - y0, kante=LINIE, fuellung="weiss"),
            _text(x0, y0, x1 - x0, y1 - y0, k["text"], "bezeichnung", "mitte")]))
    return _ein_blatt(math.ceil(max(v[2] for v in ks.values())) + m["polster"],
                      math.ceil(max(v[3] for v in ks.values())) + m["polster"], gruppen)


def _fenster(x):
    f, m, s = x["fenster"], R["fenster"], R["schrift"]
    B, kp, kr, bz = f.get("breite", m["breite"]), m["kopf_polster"], m["kreuz"], m["bezeichnung"]
    ix = KANTE + m["polster"][1]
    innen = B - 2 * ix
    cx, cy = B - KANTE - kp - kr, KANTE + (m["kopf"] - kr) / 2
    fest = [_text(KANTE + kp, KANTE, B - 2 * KANTE - 3 * kp - kr, m["kopf"], f["titel"], "bezeichnung"),
            _linie([[cx + 3, cy + 3], [cx + kr - 3, cy + kr - 3]], KANTE), _linie([[cx + kr - 3, cy + 3], [cx + 3, cy + kr - 3]], KANTE),
            _linie([[KANTE, KANTE + m["kopf"] + KANTE / 2], [B - KANTE, KANTE + m["kopf"] + KANTE / 2]], KANTE)]
    werte, y = [], KANTE + m["kopf"] + KANTE + m["polster"][0]
    for i, fe in enumerate(f["felder"]):
        fy = y + bz + m["abstand_bezeichnung"]
        fest += [_text(ix, y, innen, bz, fe[0], "bezeichnung"),
                 _feld(ix, fy, innen, m["feld"], kante=LINIE, strich=None if len(fe) == 2 else m["strich"])]
        if len(fe) == 2:
            kasten = (ix + LINIE, fy + LINIE, innen - 2 * LINIE, m["feld"] - 2 * LINIE)
            werte.append(_gruppe(("feld", i), "steigt", [
                _text(kasten[0] + m["feld_polster"], kasten[1], kasten[2] - 2 * m["feld_polster"], kasten[3], fe[1])], kasten=kasten))
        y = fy + m["feld"] + m["abstand"]
    gruppen = [_gruppe(None, "steht", fest)] + werte
    if "knopf" in f:
        y += m["vor_knopf"]
        kb = math.ceil(bb(f["knopf"])) + 2 * m["knopf_polster"] + 2 * KANTE
        kasten = (ix, y, kb, m["knopf"])
        gruppen.append(_gruppe(("knopf",), "steigt", [_feld(*kasten, kante=KANTE)], kasten=kasten))
        if f.get("gruen", False):
            gruppen.append(_gruppe(MARKER, "waechst", [_feld(ix + KANTE, y + KANTE, kb - 2 * KANTE, m["knopf"] - 2 * KANTE,
                                                             fuellung="gruen")]))
        gruppen.append(_gruppe(("knopf",), "steigt", [_text(*kasten, f["knopf"], "bezeichnung", "mitte")], kasten=kasten))
        y += m["knopf"] + m["abstand"]
    return _ein_blatt(B, math.ceil(y - m["abstand"] + m["polster"][2] + KANTE), gruppen)


def _karte_zeile(y, text, schrift, px, hoehe, teil, x0=0):
    """Eine Zeile einer Karte: steigt aus ihrem Zeilenkasten. Gibt Gruppe und Breite zurück."""
    b = math.ceil(breite(text, schrift, px))
    return _gruppe(teil, "steigt", [_text(x0, y, b, hoehe, text, schrift, groesse=px)]), b


def _ohne_blatt(gruppen, breiten, hoehe):
    """Karte ohne Fläche: Die Zeilen stehen auf dem Papier, jede kommt in ihrer eigenen Bewegung."""
    b = max(breiten)
    return {"breite": b, "hoehe": hoehe, "gruppen": gruppen,
            "blaetter": [{"x": 0, "y": 0, "b": b, "h": hoehe, "teil": None, "ohne_flaeche": True}]}


def _begriffskarte(x):
    k, m = x["begriffskarte"], R["karten"]
    mb = m["begriffskarte"]
    g, b = _karte_zeile(0, k.get("bezeichnung", mb["bezeichnung"]), "bezeichnung", m["bezeichnung"], m["bezeichnung_zeile"], None)
    gruppen, breiten, y = [g], [b], m["bezeichnung_zeile"] + mb["abstand"]
    g, b = _karte_zeile(y, k["begriff"], "titel", mb["begriff"], mb["begriff_zeile"], ("begriff",))
    y += mb["begriff_zeile"] + mb["abstand"]
    ly = y + mb["linie_polster"] + KANTE / 2
    gruppen += [g, _gruppe(("begriff",), "zieht", [_linie([[0, ly], [mb["linie"], ly]], KANTE)])]
    breiten += [b, mb["linie"]]
    y += 2 * mb["linie_polster"] + KANTE
    for i, z in enumerate(k.get("zeilen", [])):
        g, b = _karte_zeile(y + mb["abstand"], z, "text", m["text"], m["text_zeile"], ("zeile", i))
        gruppen.append(g)
        breiten.append(b)
        y += mb["abstand"] + m["text_zeile"]
    return _ohne_blatt(gruppen, breiten, y)


def _zitatkarte(x):
    k, m = x["zitatkarte"], R["karten"]
    mz = m["zitatkarte"]
    oben, rechts, unten, links = mz["polster"]
    x0, y = KANTE + links, KANTE + oben
    gruppen, breiten = [], []
    for i, z in enumerate(k["zeilen"]):
        g, b = _karte_zeile(y, z, "titel", mz["zitat"], mz["zitat_zeile"], ("zeile", i), x0)
        gruppen.append(g)
        breiten.append(b)
        y += mz["zitat_zeile"] + mz["abstand"]
    ly = y + mz["linie_polster"][0] + KANTE / 2
    gruppen.append(_gruppe(("von",), "zieht", [_linie([[x0, ly], [x0 + mz["linie"], ly]], KANTE)]))
    y += mz["linie_polster"][0] + KANTE + mz["linie_polster"][1] + mz["abstand"]
    g, b = _karte_zeile(y, k["von"], "bezeichnung", m["bezeichnung"], m["bezeichnung_zeile"], ("von",), x0)
    gruppen.append(g)
    breiten += [b, mz["linie"]]
    return _ein_blatt(x0 + max(breiten) + rechts + KANTE, y + m["bezeichnung_zeile"] + unten + KANTE, gruppen)


def _zahlkarte(x):
    k, m = x["zahlkarte"], R["karten"]
    mz = m["zahlkarte"]
    g, b = _karte_zeile(0, k["bezeichnung"], "bezeichnung", m["bezeichnung"], m["bezeichnung_zeile"], None)
    gruppen, breiten, y = [g], [b], m["bezeichnung_zeile"] + mz["abstand"]
    g, b = _karte_zeile(y, k["zahl"], "titel", mz["zahl"], mz["zahl_zeile"], ("zahl",))
    gruppen.append(g)
    breiten.append(b)
    y += mz["zahl_zeile"] + mz["zahl_unter"]
    for i, z in enumerate(k.get("zeilen", [])):
        g, b = _karte_zeile(y + mz["abstand"], z, "text", m["text"], m["text_zeile"], ("zeile", i))
        gruppen.append(g)
        breiten.append(b)
        y += mz["abstand"] + m["text_zeile"]
    return _ohne_blatt(gruppen, breiten, y)


def karten_ort(x):
    """Ort einer Karte, die keinen nennt: links am Satzrand, in der Höhe mittig wie die Rahmenkarten."""
    m = R["karten"]
    return [m["rand"], round(m["mitte"] - mass(x)[1] / 2)]


PLAN = {"begriffskarte": _begriffskarte, "zitatkarte": _zitatkarte, "zahlkarte": _zahlkarte, "zeitstrahl": _zeitstrahl, "matrix": _matrix, "gegenueber": _gegenueber, "pruefliste": _pruefliste,
        "treppe": _treppe, "netz": _netz, "fenster": _fenster}


def plan(x):
    """Blätter und Gruppen einer Einblendung, noch ohne Takt: jede Gruppe nennt ihren Teil."""
    return PLAN[x["art"]](x)


def mass(x):
    """(breite, hoehe) über alle Blätter, ohne Schatten."""
    p = plan(x)
    return p["breite"], p["hoehe"]


def aus(x, ab, schritt_ab, marker_ab):
    """Die Einblendung, wie der Film sie zeichnet. ab: Bild, ab dem sie sich öffnet; schritt_ab: das
    Bild jedes Schritts in seiner Reihenfolge; marker_ab: Bild, ab dem der Marker wächst, oder None.
    Ein Teil ohne Schritt steht mit seinem Blatt."""
    p, t = plan(x), teile(x)

    def wann(teil):
        if teil == MARKER:
            return marker_ab
        return None if teil is None or t[teil] is None else schritt_ab[t[teil]]

    blaetter = [{**{k: b[k] for k in "xybh"}, "ab": wann(b["teil"]) if wann(b["teil"]) is not None else ab,
                 **({"ohne_flaeche": True} if b.get("ohne_flaeche") else {})} for b in p["blaetter"]]
    gruppen = []
    for g in p["gruppen"]:
        w = wann(g["teil"])
        if w is None and p["blaetter"][g["blatt"]].get("ohne_flaeche"):
            w = ab          # ohne Fläche deckt nichts sie auf: Sie kommt mit der Einblendung in ihrer eigenen Bewegung
        if w is None:
            gruppen.append({"blatt": g["blatt"], "kommt": "steht", "formen": g["formen"]})
        else:
            gruppen.append({"blatt": g["blatt"], "kommt": g["kommt"], "ab": w + g["nach"],
                            **{k: g[k] for k in ("von", "kasten") if k in g}, "formen": g["formen"]})
    return {"name": x["art"], "breite": p["breite"], "hoehe": p["hoehe"], "blaetter": blaetter, "gruppen": gruppen}
