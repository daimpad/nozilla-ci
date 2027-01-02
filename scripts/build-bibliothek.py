#!/usr/bin/env python3
"""Bibliothek als Seite: alles, was die Bildbibliothek enthält, gerendert und abspielbar.

Die Seite ci/bibliothek.html entsteht bei jedem Deploy neu aus denselben Quellen wie
die Vorlagen (Tabellen der Bauskripte, Szenen, Register). Sie wird nicht eingecheckt:
Wer etwas an der Bibliothek ändert, muss für die Übersicht nichts tun. Was in
KATALOG.md steht, muss auch hier stehen; fehlt ein Name, bricht der Lauf ab.

    python3 scripts/build-bibliothek.py --ziel _site      schreiben (Workflow „Deploy CI portal“)
    python3 scripts/build-bibliothek.py                   lokal ansehen: schreibt nach _site/ und
                                                          legt dort die nötigen Dateien dazu
    python3 scripts/build-bibliothek.py --nur dinge,wesen nur diese Abschnitte (zum Arbeiten)

Geschrieben werden <ziel>/ci/bibliothek.html und <ziel>/ci/bibliothek/ (Standbilder als
SVG, Bewegungen als Bildfolgen in JSON). Eine Bildfolge nennt jedes Stück SVG nur einmal
(„woerter“) und je Bild nur, was sich gegenüber dem vorigen ändert: [gleich am Anfang,
gleich am Ende, neue Stücke dazwischen]. Was nur als JavaScript vorliegt (Collagefiguren, ihre
Teile, Requisiten), zeichnet scripts/bibliothek-bilder.mjs mit Node, ohne Browser; die Bilder der
Spezialeffekte liegen fertig im Repository (scripts/build-motivbilder.py). Abgespielt wird sie von ci/bibliothek.js; dort
sind auch Einblendungen, Karten und Übergänge gezeichnet, wie das VideoStudio sie zeichnet.
"""

import base64
import copy
import datetime
import functools
import glob
import html
import importlib.util
import io
import json
import math
import multiprocessing
import os
import re
import shutil
import subprocess
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
GANZ = (0, 0, 1920, 1080)
ORDNER = "bibliothek"          # neben der Seite, unter <ziel>/ci/


def lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


KATALOG = lade("build-katalog.py", "bib_katalog")
K = lade("build-kamera.py", "bib_kamera")
O = lade("build-orte.py", "bib_orte")
M = lade("build-motive.py", "bib_motive")
BW = lade("build-bewegung.py", "bib_bewegung")
W = lade("build-wesen.py", "bib_wesen")
T = lade("build-tiere.py", "bib_tiere")
AUS = lade("build-aussehen.py", "bib_aussehen")
D, A, B = K.D, K.A, K.B
AU, BL = A.AU, A.BL
sys.path.insert(0, os.path.join(CI, "scripts", "wesen"))
import gang as GA  # noqa: E402
import gestalt as GE  # noqa: E402

HAUS = D._hauskurve
f = B.f
ZIEL = os.path.join(CI, "_site")
STUECK = re.compile(r"<[^>]*>[^<]*")


# ── Dateien ─────────────────────────────────────────────────────────────────
def schreibe(name, text):
    pfad = os.path.join(ZIEL, "ci", ORDNER, name)
    os.makedirs(os.path.dirname(pfad), exist_ok=True)
    with open(pfad, "w", encoding="utf-8") as fh:
        fh.write(text)
    return f"{ORDNER}/{name}"


def svg(inhalt, kasten):
    x0, y0, w, h = kasten
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{f(x0)} {f(y0)} {f(w)} {f(h)}" '
            f'width="{f(w)}" height="{f(h)}">{inhalt}</svg>')


def bild(name, inhalt, kasten, text):
    """Ein Standbild als Fassung einer Karte."""
    return {"l": text, "b": schreibe(name + ".svg", svg(inhalt, kasten))}


def packe(bilder):
    """Bildfolge: jedes Stück SVG einmal, je Bild nur die Änderung zum vorigen."""
    nummer, folge, vor = {}, [], []
    for b in bilder:
        ids = [nummer.setdefault(s, len(nummer)) for s in STUECK.findall(b)]
        a = 0
        while a < min(len(ids), len(vor)) and ids[a] == vor[a]:
            a += 1
        e = 0
        while e < min(len(ids), len(vor)) - a and ids[-1 - e] == vor[-1 - e]:
            e += 1
        folge.append([a, e, ids[a:len(ids) - e]])
        vor = ids
    return {"woerter": list(nummer), "bilder": folge}


def lauf(name, bilder, kasten, text, fps=FPS, steht=0, mehr=None):
    """Eine Bewegung als Fassung einer Karte; steht: das Bild, das vor dem Abspielen zu sehen ist."""
    steht = min(steht, len(bilder) - 1)
    daten = {"n": len(bilder), "fps": fps, "kasten": [round(v, 1) for v in kasten], **packe(bilder), **(mehr or {})}
    v = {"l": text, "b": schreibe(name + ".svg", svg(bilder[steht], kasten)),
         "j": schreibe(name + ".json", json.dumps(daten, ensure_ascii=False, separators=(",", ":"))), "s": steht}
    return v


def karte(feld, key, name, fassungen, notiz="", **mehr):
    return {"feld": feld, "key": key, "name": name, "fassungen": fassungen, "notiz": notiz, **mehr}


def um(kaesten, rand=6):
    """Ein Rahmen (x, y, Breite, Höhe) um alle Kästen (x0, y0, x1, y1)."""
    x0, y0 = min(k[0] for k in kaesten) - rand, min(k[1] for k in kaesten) - rand
    x1, y1 = max(k[2] for k in kaesten) + rand, max(k[3] for k in kaesten) + rand
    return x0, y0, x1 - x0, y1 - y0


def szene_aus(d):
    """Eine Szene aus einer Beschreibung, ohne sie abzulegen."""
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as fh:
        json.dump(d, fh, ensure_ascii=False)
    try:
        return K.Szene(fh.name)
    finally:
        os.unlink(fh.name)


def einblendungen(sz):
    return [K._einblendung_aus(sz, eid, x) for eid, x in sz.einblendungen.items()]


def ziel(sz, motiv, i):
    """Mitte eines Motivs im Bild i, in Bildpunkten."""
    z, c = sz.ansicht(i)[:2]
    x0, y0, x1, y1 = K.im_bild(sz.rahmen(motiv, i, i + 1), z, c)
    return [round((x0 + x1) / 2), round((y0 + y1) / 2)]


# ── Szenen, Motive, Orte ────────────────────────────────────────────────────
def k_szene(pfad):
    sz = K.Szene(pfad)
    ueber = einblendungen(sz)
    v = lauf(f"szenen/{sz.name}", [sz.bild(i) for i in range(sz.n)], GANZ, "Szene", steht=int(sz.n * 0.75),
             mehr={"einblendungen": ueber})
    if ueber:
        v["u"] = ueber
    text = re.split(r"(?<=[^\d]\.) (?=[A-ZÄÖÜ])", sz.d.get("beschreibung", ""))[0]      # der erste Satz
    return karte("szene", sz.name, sz.d["name"], [v], text, breit=True)


def k_motiv(name):
    sz = K.Szene(os.path.join(M.QUELLE, name + ".json"))
    v = lauf(f"motive/{name}", [sz.bild(i) for i in range(sz.n)], GANZ, "Motiv", steht=sz.n - 1)
    n = len(sz.figuren)
    return karte("motiv", name, sz.d["name"], [v], f"Ort {sz.d['ort']}, {n} {'Figur' if n == 1 else 'Figuren'}", breit=True)


def k_ort(key):
    o = O.ORTE[key]
    x0, y0, w, h = O.AUSSCHNITT
    fassungen = []
    with tempfile.TemporaryDirectory() as tmp:
        for st in O.stimmungen(o):
            _, inner = O.zelle(K, key, st, tmp)
            fassungen.append(bild(f"orte/{key}-{st}", inner, (x0, y0, w, h), st))
    return karte("ort", key, o["name"], fassungen, o["beschreibung"], breit=True)


# ── Dinge ───────────────────────────────────────────────────────────────────
def k_ding(key, name, notiz):
    mass = 2.0
    zust = {z: D.zustand_werte(key, z) for z in D.ZUSTAENDE["dinge"].get(key, {}).get("zustaende", {})}
    zeichne = lambda werte=None, spiegel=False: D.ding_zustand(
        key, werte, s=mass, gruen=D.traegt_gruen(key, werte or {}), spiegel=spiegel)[0]
    folgen = {}          # Bezeichnung: Bilder; ein Bild ist ein Standbild
    folgen["Grundform"] = [zeichne()]
    for z, werte in zust.items():
        folgen[z] = [zeichne(werte)]
    if len(zust) > 1:
        namen, reihe = list(zust), []
        for a, b in zip(namen, namen[1:]):
            reihe += [zeichne(zust[a])] * 18
            reihe += [zeichne(D.zwischen_werte(zust[a], zust[b], HAUS(j / 15))) for j in range(1, 15)]
        folgen["Wechsel"] = reihe + [zeichne(zust[namen[-1]])] * 36
    for l, e in D.LAEUFE.items():
        if key in e["dinge"]:
            schlaege = 4 if l in ("sekunde", "cursor") else 1
            reihe = []
            for n in range(1, schlaege + 1):
                reihe += [zeichne(D.lauf_werte(l, c if c < e["bilder"] else None, n, None, HAUS)) for c in range(e["takt"])]
            folgen[f"Leben: {l}"] = reihe
    windig = {"wind": lambda v: {"wind": v}, "wehen": lambda v: {"wehen": min(1.0, v), "welle": math.pi * v}}
    for feld, werte in windig.items():
        if feld in D.FN[key].__code__.co_varnames[:D.FN[key].__code__.co_argcount]:
            folgen["Wind"] = [zeichne(werte(D.stoss(c, 24, 12, 36, HAUS))) for c in range(110)]
    folgen["blickt nach links"] = [zeichne(spiegel=True)]
    punkte = [p for reihe in folgen.values() for s in dict.fromkeys(reihe) for p in K._umrisspunkte(s)]
    xs, ys = [p[0] for p in punkte], [p[1] for p in punkte]
    kasten = um([(min(xs), min(ys), max(xs), max(ys))], 14)
    fassungen = []
    for n, (text, reihe) in enumerate(folgen.items()):
        reihe = [D.DEFS + s for s in reihe]
        pfad = f"dinge/{key}-{n}"
        fassungen.append(bild(pfad, reihe[0], kasten, text) if len(reihe) == 1 else
                         lauf(pfad, reihe, kasten, text, steht=len(reihe) - 1 if text == "Wechsel" else 0))
    return karte("ding", key, name, fassungen, notiz)


# ── Figur ───────────────────────────────────────────────────────────────────
def figur(**teile):
    s = A.figur(1.0, **teile)
    return AU.muster(s) + s


NAH = (-62, -142, 124, 156)       # die Figur ohne Platz für eine Blase


GRADE = [g for g, _ in B.RICHTUNGEN]
FIGUR = A.FORMATE["ganz"]


def rundum(pfad, teile, kasten=FIGUR):
    """Dieselbe Haltung in den acht Richtungen, eine nach der anderen."""
    return lauf(pfad, [figur(**dict(teile, theta=g)) for g in GRADE], kasten, "acht Richtungen", fps=2)


def k_richtungen():
    fassungen = [rundum("figur/richtungen", {}, NAH)]
    fassungen += [bild(f"figur/richtung-{g}", figur(theta=g), NAH, f"{g}°") for g in GRADE]
    return karte("richtung", "theta", "Richtungen", fassungen, "Acht Richtungen in Schritten von 45 Grad.",
                 deckt=[("richtung", g) for g in GRADE])


def k_mimik(name):
    pfad = f"../project/assets/figur/figur-mimik-{name}.svg"
    if not os.path.exists(os.path.join(CI, "ci", pfad)):
        raise FileNotFoundError(pfad)
    return karte("mimik", name, name, [{"l": "Vorlage", "b": pfad}])


def k_haltung(feld, key):
    tabelle, pre = (A.AUSDRUECKE, "ausdruck") if feld == "ausdruck" else (A.GESTEN, "geste")
    e, t = tabelle[key], A.teile_von(tabelle[key])
    pfad = f"figur/{pre}-{A._schluessel(key)}"
    fassungen = [bild(pfad, figur(**t), FIGUR, "Vorlage"), rundum(pfad + "-rundum", t)]
    if feld == "ausdruck":
        nah = dict(t, theta=0, zeichen_=())
        x, y, w, h = A.FORMATE["portraet"]
        fassungen.append(bild(pfad + "-portraet", A.ausschnitt(nah, "portraet", x, y, w), (x, y, w, h), "Porträt"))
    return karte(feld, key, e["name"], fassungen, e.get("gruppe", ""))


def k_blase(art):
    inhalte = [(was, text) for was, text in BL.INHALTE.items() if f"{art}-{was}" in A.BLASEN]
    inhalte += [("text:Ab Montag!", "Stichwort"), ("bild:icon-calendar", "Zeichen")]
    x, y, w, h = FIGUR
    lage, leute = A.kopf_lage(1.0), figur()
    fassungen = []
    for n, (was, text) in enumerate(inhalte):
        geo = BL.geometrie(f"{art}-{was}", *lage["kopf"], lage["hr"], lage["sx"], False, lage["luft"])
        zeichne = lambda e: leute + (BL.zeichne_geometrie(geo, f, B.INK, B.FL, B.SIG, B.UMRISS, e=e,
                                                              bild=lambda z: K.zeichen_svg(z, K.ZEICHEN["raster"])) if e > 0.1 else "")
        bilder = [zeichne(HAUS(min(max(i - 12, 0) / 15, 1))) for i in range(60)]
        fassungen.append(lauf(f"figur/blase-{art}-{n}", bilder, (x, y - 34, w + 60, h + 34), text, steht=59))
    return karte("blase", art, BL.ARTEN[art], fassungen, "Feld „sagt“" if art == "spricht" else "Feld „denkt“")


def k_aussehen(key):
    t = AU.TEILE[key]
    teile = dict(aussehen=(key,))
    return karte("aussehen", key, t["name"], [
        bild(f"aussehen/{key}", figur(theta=AUS.ANSICHT.get(key, 0), **teile), NAH, "Vorlage"),
        rundum(f"aussehen/{key}-rundum", teile, NAH)], AU.GRUPPEN[t["gruppe"]] if hasattr(AU, "GRUPPEN") else t["gruppe"])


def k_bewegung(n):
    d = BW.bilder_json(BW.bewegungen()[n])
    name = sorted(KATALOG.sammle()["bewegungen"])[n]
    x, y, w, h = d["viewBox"]
    boden = f'<path d="M{f(x)} {f(2 * d["mass"])}H{f(x + w)}" stroke="{B.INK}" stroke-width="2"/>'
    bilder = [boden + d["hocker"] + b for b in d["bilder"]]
    if d["schleife"]:
        bilder *= max(1, round(45 / len(bilder)))
    else:
        bilder = [bilder[0]] * 12 + bilder + [bilder[-1]] * 24
    return karte("bewegung", name, d["name"], [lauf(f"bewegungen/{name}", bilder, d["viewBox"], "Bewegung", steht=len(bilder) // 2)],
                 "Schleife" if d["schleife"] else f"{len(d['bilder']) - 1} Bilder")


# ── Fabelwesen und Tiere ────────────────────────────────────────────────────
def gezeichnet(pfad, paare, text, **mehr):
    """paare: (SVG, Kasten) je Bild; der Rahmen fasst alle Bilder."""
    kasten = um([k for _, k in paare])
    bilder = [s for s, _ in paare]
    return bild(pfad, bilder[0], kasten, text) if len(paare) == 1 else lauf(pfad, bilder, kasten, text, **mehr)


def regung(modul, r, zeichne):
    """Zwei Takte der Regung im Stand; Wesen blinzeln dazwischen."""
    stoss, takt = W.stoss_bilder(r), r["zyklus"]
    paare = []
    for i in range(2 * takt):
        c = i % takt - 10
        haltung = {"a": W.ausschlag(r, c, HAUS) if 0 <= c < stoss else {}}
        if modul is W and takt - 20 <= i % takt < takt - 20 + W.ZU_BILDER:
            haltung["zu"] = True
        paare.append(zeichne(haltung))
    return paare


STIL = {"bestand": "Bestand", "verfeinert": "Verfeinert", "umriss": "Umriss", "flaechig": "Flächig",
        "verfeinert-flaechig": "Verfeinert flächig"}


def fassungen_von(key, pfad):
    """Fassungen auf dem Gerüst: Ansichten, Stand, Handlung, Drehen und Gang."""
    out = []
    for stil in GE.stile(key):
        g = GE.gestalt(key, stil)
        p, titel = f"{pfad}-{stil}", STIL[stil]
        grade = [w for w in GE.ANSICHTEN if abs(w) >= g.ohne_vorn]
        still = g.pose_bewegt(g.ruhe("start"), 0)
        out.append(gezeichnet(p + "-ansichten", [g.zeichne(w, still) for w in grade], f"{titel}: Ansichten", fps=1.5,
                              steht=grade.index(g.vorgabe)))
        out.append(gezeichnet(p + "-stand", [g.zeichne(g.vorgabe, g.pose_stand(g.ruhe("start"), i, 12, True)) for i in range(240)],
                              f"{titel}: Stand"))
        reihe = [g.zeichne(g.vorgabe, g.pose_bewegt(GE.H.kanaele(g.spur, j - 12), j)) for j in range(g.handlung_bilder + 30)]
        v = gezeichnet(p + "-handlung", reihe, f"{titel}: Handlung", steht=12 + int(g.handlung_bilder * 0.35))
        v["n"] = g.handlung_text
        out.append(v)
        bewegt = []
        for j, (grad, werte, px, py, _) in enumerate(GA.bahn(g.g, 90, 3 * g.g.Z, zurueck=False)):
            werte = dict(werte, **GA.ausgleich(g.W, grad, px, py))
            s, (x0, y0, x1, y1) = g.zeichne(grad, g.pose_bewegt(werte, j))
            bewegt.append((f'<g transform="translate({f(px)} {f(py)})">{s}</g>', (x0 + px, y0 + py, x1 + px, y1 + py)))
        v = gezeichnet(p + "-gang", bewegt, f"{titel}: Drehen und Gang")
        v["n"] = g.gang_text
        out.append(v)
    return out


def k_wesen(n):
    key, name, eig, fn, gruen = W.WESEN[n]
    p = f"wesen/{key}"
    fassungen = [gezeichnet(p, [fn(False)], "Vorlage")]
    if gruen:
        fassungen.append(gezeichnet(p + "-gruen", [fn(True)], "mit Grün"))
    r = W.REGUNG[key]
    v = gezeichnet(p + "-regung", regung(W, r, lambda h: W.mit_gesicht(fn, False, regung=h)), "Regung")
    v["n"] = r["name"]
    fassungen.append(v)
    if key not in W.OHNE_GESICHT:
        wechsel = [W.mit_gesicht(fn, False, HAUS(min(max(i - 20, 0) / 15, 1)), min(max(i - 20, 0) / 15, 1)) for i in range(75)]
        fassungen.append(gezeichnet(p + "-gesicht", wechsel, "Gesicht wechselt", steht=74))
    return karte("wesen", key, name, fassungen + fassungen_von(key, p), eig)


def k_tier(n):
    key, name, fn = T.TIERE[n]
    p = f"tiere/{key}"
    fassungen = [gezeichnet(p, [fn(False)], "Vorlage"), gezeichnet(p + "-gruen", [fn(True)], "mit Grün")]
    r = T.REGUNG[key]
    v = gezeichnet(p + "-regung", regung(T, r, lambda h: T.mit_regung(fn, False, h)), "Regung")
    v["n"] = r["name"]
    return karte("tier", key, name, fassungen + [v] + fassungen_von("tier:" + key, p), r["name"])


# ── Einblendungen und Karten ────────────────────────────────────────────────
BEISPIELE = {
    "bezeichnung": ("Bezeichnung", dict(text="Fluss-*Brücke*", ort=[780, 420])),
    "karte": ("Karte", dict(bezeichnung="Bestand", titel="Offizielle Ablage", zeilen=["drei Ordner", "*ein* Verzeichnis"], ort=[600, 260])),
    "zeile": ("Zeile", dict(nummer=1, text="Den *Pegel* messen", ort=[560, 420])),
    "schritt": ("Schritt", dict(nummer=2, text="Prüfen", ort=[960, 380])),
    "linie": ("Linie", dict(ort=[400, 480], bis=[1520, 480])),
    "zeichen": ("Zeichen", dict(zeichen="icon-calendar", groesse=128, ort=[896, 400])),
    "tabelle": ("Tabelle", dict(
        ort=[600, 260], tabelle={"spalten": ["Feld", "Länge", "Last", "Prüfung"],
                                 "zeilen": [["Nord", "42 m", "40 t", "✓"], ["Mitte", "60 m", "*unklar*", "–"]], "luecken": [[1, 2]]},
        schritte=[{"spalte": 1, "ab": 40}, {"spalte": 2, "ab": 64}, {"spalte": 3, "ab": 112}])),
    "balken": ("Balkenbild", dict(ort=[480, 200], marker=2, balken=[["Fluss-Brücke", 1240], ["Steg", 310], ["Bahnbrücke", 2480]])),
    "stapelbalken": ("Gestapelter Balken", dict(
        ort=[300, 260], marker=1, stapelbalken={"abschnitte": [["Planung", 120], ["Bau", 640], ["Prüfung", 80], ["Puffer", 60]],
                                                "gestrichelt": [3]},
        schritte=[{"abschnitt": 1, "ab": 40}, {"abschnitt": 2, "ab": 64}, {"abschnitt": 3, "ab": 88},
                  {"wechsel": [120, 640, 80, 0], "ab": 125}])),
    "liniendiagramm": ("Liniendiagramm", dict(
        ort=[280, 170], marker=[0, 4],
        liniendiagramm={"linien": [["Pegel", [2.1, 2.4, 3.0, 3.6, 4.2, 3.1, 2.5, 2.2]], ["Mittel", [2.6] * 8]],
                        "achse": [[0, "Jan"], [4, "Mai"], [7, "Aug"]], "einheit": "Meter"},
        schritte=[{"linie": 0, "bis": 4, "ab": 40}, {"linie": 0, "ab": 95}, {"linie": 1, "ab": 120}])),
    "zeitstrahl": ("Zeitstrahl", dict(
        ort=[260, 240], zeitstrahl={"stationen": [["März", "Antrag"], ["Mai", "Beschluss im Rat"], ["Juni", "*Bescheid*"],
                                                  ["Herbst", "Umbau beginnt"]], "lagen": [0, 0.38, 0.62, 1], "offen": True},
        schritte=[{"station": 1, "ab": 40}, {"station": 2, "ab": 64}, {"station": 3, "ab": 112}, {"offen": True, "ab": 136}])),
    "matrix": ("Vier-Felder-Matrix", dict(
        ort=[420, 150], matrix={"x": ["Aufwand", "gering", "hoch"], "y": ["Wirkung", "gering", "hoch"],
                                "felder": [["*Sofort umsetzen*", "Planen"], ["Nebenbei erledigen", "Lassen"]]},
        schritte=[{"feld": [0, 0], "ab": 40}, {"feld": [0, 1], "ab": 88}, {"feld": [1, 0], "ab": 112}, {"feld": [1, 1], "ab": 136}])),
    "gegenueber": ("Gegenüberstellung", dict(
        ort=[400, 240], gegenueber={"seiten": [{"kopf": "Vorher", "zeilen": ["Liste auf Papier", "Anruf im Büro", "Drei Tage warten"]},
                                              {"kopf": "Nachher", "zeilen": ["Liste im Netz", "Formular", "Antwort am *selben Tag*"]}]},
        schritte=[{"seite": 1, "ab": 40}, {"zelle": [0, 1], "ab": 64}, {"zelle": [1, 1], "ab": 88}, {"zelle": [2, 1], "ab": 112}])),
    "pruefliste": ("Prüfliste", dict(
        ort=[640, 200], pruefliste={"kopf": "Vor der Veröffentlichung", "haken": [0, 1, 2], "gruen": 2,
                                    "punkte": ["Namen entfernt", "Quelle genannt", "Lizenz gewählt", "Ansprechperson benannt"]},
        schritte=[{"haken": 0, "ab": 40}, {"haken": 1, "ab": 64}, {"haken": 2, "ab": 88}])),
    "treppe": ("Treppe", dict(
        ort=[420, 200], treppe={"stufen": ["Papier", "Tabelle", "Datenbank", "*Schnittstelle*"]},
        schritte=[{"stufe": 1, "ab": 40}, {"stufe": 2, "ab": 64}, {"stufe": 3, "ab": 88}])),
    "netz": ("Netz", dict(
        ort=[410, 170], netz={"knoten": [{"id": "v", "text": "Verein", "ort": [550, 260]}, {"id": "s", "text": "Stadt", "ort": [200, 110]},
                                         {"id": "h", "text": "Hochschule", "ort": [880, 110]}, {"id": "f", "text": "Stiftung", "ort": [200, 410]},
                                         {"id": "n", "text": "*Nachbarschaft*", "ort": [860, 410]}],
                              "kanten": [{"von": "v", "nach": "s"}, {"von": "v", "nach": "h"}, {"von": "v", "nach": "f"},
                                         {"von": "v", "nach": "n", "gestrichelt": True}]},
        schritte=[{"knoten": "s", "ab": 40}, {"knoten": "h", "ab": 64}, {"knoten": "f", "ab": 88}, {"knoten": "n", "ab": 112}])),
    "fenster": ("Bildschirmfenster", dict(
        ort=[590, 130], fenster={"titel": "Anmeldung zum Kurs", "knopf": "Anmelden", "gruen": True,
                                 "felder": [["Name", "Erika Beispiel"], ["Kurs", "Tabellen für den Einstieg"], ["Telefon, freiwillig"]]},
        schritte=[{"feld": 0, "ab": 40}, {"feld": 1, "ab": 64}, {"knopf": True, "ab": 88}])),
    "begriffskarte": ("Begriffskarte", dict(
        begriffskarte={"begriff": "*Offene Daten*", "zeilen": ["Daten, die alle nutzen dürfen", "frei zugänglich und maschinenlesbar"]},
        schritte=[{"begriff": True, "ab": 36}, {"zeile": 0, "ab": 84}, {"zeile": 1, "ab": 108}])),
    "zitatkarte": ("Zitatkarte", dict(
        zitatkarte={"zeilen": ["Daten sind dann offen,", "wenn *alle* sie nutzen können."], "von": "Satzung der Stadt, 2024"},
        schritte=[{"zeile": 0, "ab": 36}, {"zeile": 1, "ab": 60}, {"von": True, "ab": 108}])),
    "zahlkarte": ("Zahlkarte", dict(
        zahlkarte={"bezeichnung": "Anträge im Jahr", "zahl": "312", "zeilen": ["davon *84 Prozent* im Netz"]},
        schritte=[{"zahl": True, "ab": 36}, {"zeile": 0, "ab": 60}])),
}
LEER = f'<rect width="1920" height="1080" fill="{B.PAPIER}"/>'


def k_einblendung(art):
    name, felder = BEISPIELE[art]
    n = 210 if "schritte" in felder else 120
    d = {"id": "bibliothek." + art, "name": name, "version": "0.1.0", "status": "vorlage", "beschreibung": name,
         "bilder": n, "einblendungen": [dict(id="e", art=art, ab=12, **felder)]}
    ueber = einblendungen(szene_aus(d))
    v = lauf(f"einblendungen/{art}", [LEER] * n, GANZ, "Einblendung", steht=n - 1, mehr={"einblendungen": ueber})
    v["u"] = ueber
    return karte("einblendung", art, name, [v], breit=True)


def takt(n, ab=0):
    """Beginn von n Bewegungen einer stillen Karte: 15 Bilder Bewegung, 9 Bilder Stand."""
    return [ab + 24 * i for i in range(n)]


KARTEN = {
    "titel": ("Titel", {"zeilen": ["Reihe · Folge 1", "Wie kommt die Brücke", "über den *Fluss*?"], "ab": takt(3), "marker_ab": 72}),
    "leitfrage": ("Leitfrage", {"zeilen": ["Wer prüft den Pegel,", "und wer *entscheidet*?"], "ab": takt(2), "marker_ab": 48}),
    "kapitel": ("Kapitelkarte", {"nummer": 1, "zeilen": ["Planen"], "ab": [24]}),
    "zusammenfassung": ("Zusammenfassung", {"zeilen": ["Pegel messen", "Planung *prüfen*", "Ergebnis ablegen"], "blatt_ab": 0,
                                             "ab": takt(3, 24), "marker_ab": 96}),
    "abspann": ("Abspann", {"zeilen": ["nozilla.de"], "claim": "Gute digitale Dienste.", "ab": [48], "claim_ab": 24,
                            "wortmarke": "../project/assets/nozilla-logo.svg"}),
}


def k_karte(art):
    name, felder = KARTEN[art]
    daten = dict(felder, art=art)
    n = max([*felder["ab"], felder.get("marker_ab", 0)]) + 15 + 60
    v = lauf(f"karten/{art}", [LEER] * n, GANZ, "Karte", steht=n - 1, mehr={"karte": daten})
    v["k"] = daten
    return karte("karte", art, name, [v], breit=True)


# ── Kamera und Übergänge ────────────────────────────────────────────────────
STUFEN = {"totale": ("sitzung", ["buehne"]), "gruppe": ("beratung-zu-zweit", ["a", "b", "tisch"]),
          "halbtotale": ("kurs", ["a", "b", "c", "tafel"]), "naeher": ("arbeitsplatz", ["a", "bildschirm"]),
          "halbnah": ("strasse", ["a"]), "detail": ("arbeitsplatz", ["bildschirm"])}


def motiv_mit(name, kamera, n):
    with open(os.path.join(M.QUELLE, name + ".json"), encoding="utf-8") as fh:
        d = copy.deepcopy(json.load(fh))
    d.update(kamera=kamera, bilder=n)
    return szene_aus(d)


def k_stufe(stufe):
    name, motive = STUFEN[stufe]
    totale = {"bild": 0, "stufe": "totale", "motive": ["buehne"]}
    fahrt = [] if stufe == "totale" else [{"bild": 30, "stufe": stufe, "motive": motive, "fahrt": 30}]
    n = 30 if stufe == "totale" else 105
    sz = motiv_mit(name, [totale] + fahrt, n)
    e = K.REGELN["stufen"][stufe]
    if stufe == "totale":
        v = bild(f"kamera/{stufe}", sz.bild(n - 1), GANZ, "Bild")
    else:
        v = lauf(f"kamera/{stufe}", [sz.bild(i) for i in range(n)], GANZ, "Fahrt aus der Totale", steht=n - 1)
    return karte("stufe", stufe, stufe.capitalize().replace("ae", "ä"), [v], f"Zoom {str(e['zoom']).replace('.', ',')}: {e['zeigt']}", breit=True)


# Je Übergang zwei Bilder, zwischen denen er seinen Zweck erfüllt: Motiv oder (Ort, Stimmung), bei
# Zoom und Blenden dazu das Ding oder die Figur, auf die er zielt.
UEBERGAENGE = {
    "zoom-durch": ("Zoom durch das Ding", ("arbeitsplatz", "bildschirm"), ("kurs", "tafel")),
    "uebersicht": ("Übersicht", ("bach", None), ("vor-dem-rathaus", None)),
    "blende-eckig": ("Blende, eckig", ("kurs", "tafel"), ("sitzung", "tisch2")),
    "blende-rund": ("Blende, rund", ("zu-hause", "a"), ("am-schalter", "b")),
    "vorhang": ("Vorhang", (("strasse", "tag"), None), (("strasse", "nacht"), None)),
    "wischen": ("Wischen", ("keller", None), ("arbeitsplatz", None)),
    "schieben": ("Schieben", ("am-empfang", None), ("beratung-zu-zweit", None)),
    "blatt-zurueck": ("Rückblende beginnt", ("arbeitsplatz", None), ("keller", None)),
    "blatt-vor": ("Rückblende endet", ("keller", None), ("arbeitsplatz", None)),
}


ZWECK = {"hinein-in-ein-ding": "Hinein in ein Ding", "orte-in-beziehung": "Zwei Orte in Beziehung",
         "ergebnis-abschliessen": "Ein Gedanke endet auf seinem Ergebnis",
         "ergebnis-auf-figur-oder-wesen": "Ein Gedanke endet auf einer Figur oder einem Wesen",
         "zeitsprung": "Zeitsprung", "vergleich": "Vergleich", "station-zu-station": "Von Station zu Station",
         "rueckblende-beginnt": "Rückblende: das Frühere schiebt sich als Blatt über das Bild",
         "rueckblende-endet": "Ende der Rückblende: das Blatt wird weggezogen"}


def k_uebergang(art):
    e = KATALOG.lies("VIDEO.json")["ablauf"]["uebergaenge"]["arten"][art]
    name, *seiten = UEBERGAENGE[art]
    daten = {"art": art, "zoom": e.get("zoom"), "fenster": e.get("fensterPx"), "band": e.get("bandPx"), "steg": e.get("stegPx"),
             "kante": e.get("kantePx"), "schatten": e.get("schattenPx")}
    for s, (quelle, motiv) in zip("ab", seiten):
        if isinstance(quelle, tuple):
            sz = szene_aus(O.szene(*quelle))
        else:
            sz = K.Szene(os.path.join(M.QUELLE, quelle + ".json"))
        i = sz.n - 1 if s == "a" else 0
        daten[s] = schreibe(f"uebergaenge/{art}-{s}.svg", svg(sz.bild(i), GANZ))
        if motiv:
            daten["ziel_" + s] = ziel(sz, motiv, i)
    n = e["bilder"]
    daten = {k: v for k, v in daten.items() if v is not None}
    j = schreibe(f"uebergaenge/{art}.json", json.dumps({"n": n + 40, "fps": FPS, "kasten": GANZ, "uebergang": dict(daten, vor=20, bilder=n)},
                                                       ensure_ascii=False))
    v = {"l": "Übergang", "b": daten["a"], "j": j, "s": 0}
    return karte("uebergang", art, name, [v], f"{ZWECK.get(e['zweck'], e['zweck'])}, {n} Bilder", breit=True)


# ── Collagefiguren, Requisiten, Hände ───────────────────────────────────────
@functools.cache
def aus_js(art):
    """Zeichnungen aus project/effekte/kern/*.js (scripts/bibliothek-bilder.mjs)."""
    e = subprocess.run(["node", os.path.join(CI, "scripts", "bibliothek-bilder.mjs"), art], capture_output=True, text=True, encoding="utf-8")
    if e.returncode:
        sys.exit(f"✗ Bibliothek: bibliothek-bilder.mjs {art}\n{e.stderr.strip()[-1500:]}")
    return json.loads(e.stdout)


SCHRIFTEN = {"Space Mono": "SpaceMono-Bold.ttf", "Zilla Slab": "ZillaSlab-Bold.ttf"}


@functools.cache
def _auszug(name, zeichen):
    from fontTools import subset
    o = subset.Options(flavor="woff", layout_features=[])
    schrift = subset.load_font(os.path.join(CI, "project", "fonts", SCHRIFTEN[name]), o)
    wahl = subset.Subsetter(o)
    wahl.populate(text=zeichen)
    wahl.subset(schrift)
    puffer = io.BytesIO()
    subset.save_font(schrift, puffer, o)
    return f'@font-face{{font-family:"{name}";font-weight:700;src:url(data:font/woff;base64,{base64.b64encode(puffer.getvalue()).decode()})}}'


def mit_schrift(s):
    """Ein SVG in <img> lädt keine Schriften: Es bekommt die Buchstaben mit, die es zeigt."""
    texte = re.findall(r"<text([^>]*)>([^<]*)<", s)
    css = []
    for name in SCHRIFTEN:
        zeichen = "".join(sorted({z for a, t in texte if name in a for z in html.unescape(t)}))
        css += [_auszug(name, zeichen)] if zeichen else []
    return f"<style>{''.join(css)}</style>{s}" if css else s


MIENEN = ("froh", "staunt", "skeptisch", "sorgt sich", "verärgert", "Augen zu")
HALTUNGEN = ("zeigt", "offene Hand", "geht")


def k_collage(name):
    alle = aus_js("collage")
    e, hoch = alle[name], max(x["hoch"] for x in alle.values()) + 50
    b, kasten, pfad = e["bilder"], (-hoch / 2, 25 - hoch, hoch, hoch), f"collage/{name}"
    return karte("collage", name, f"{e['nr']} {e['text']}", [
        bild(pfad, b["von vorn"], kasten, "von vorn"), bild(pfad + "-hinten", b["von hinten"], kasten, "von hinten"),
        lauf(pfad + "-haltung", [b[n] for n in HALTUNGEN], kasten, "Haltungen", fps=0.8),
        lauf(pfad + "-miene", [b[n] for n in MIENEN], kasten, "Mienen", fps=0.8)])


# Endung eines Schnipsels → Fassung der Karte; -d: die Lippen und Augen für dunkle Gesichter
TEIL_ENDE = {"o": "oben", "u": "unten", "h": "von hinten", "d": "dunkel", "li": "links", "re": "rechts"}


def teil_gruppen():
    """{Name ohne Endung: [(Schnipsel, Fassung)]}: Ärmel und Hose haben zwei Teile, Köpfe und Rümpfe eine Rückseite."""
    alle, gruppen = aus_js("teile"), {}
    for n in sorted(alle):
        stamm, enden = n, []
        while "-" in stamm and stamm.rsplit("-", 1)[1] in TEIL_ENDE:
            stamm, e = stamm.rsplit("-", 1)
            enden.insert(0, TEIL_ENDE[e])
        gruppen.setdefault(stamm, []).append((n, ", ".join(enden) or "Vorlage"))
    return {k: sorted(v, key=lambda x: (x[0] != k, x[0])) for k, v in gruppen.items()}


def k_teil(stamm):
    fassungen = []
    for n, text in teil_gruppen()[stamm]:
        t = aus_js("teile")[n]
        fassungen.append(bild(f"collage/teile/{n}", t["svg"], um([t["kasten"]], 4), text))
    return karte("collageteil", stamm, stamm, fassungen, deckt=[("collageteil", n) for n, _ in teil_gruppen()[stamm]])


def k_requisit(name):
    d = aus_js("requisiten")
    e = d["alle"][name]
    kasten, fassungen = um([e["kasten"]], 12), []
    for n, (text, reihe) in enumerate(e["folgen"].items()):
        reihe, pfad = [f"<defs>{d['defs']}{e.get('defs', '')}</defs>{s}" for s in reihe], f"requisiten/{name.replace(':', '-')}-{n}"
        if len(reihe) == 1:
            fassungen.append(bild(pfad, mit_schrift(reihe[0]), kasten, text))
        else:             # Vor dem Abspielen steht das Ding in seiner Grundform da, dafür genügt ein Bild
            v = lauf(pfad, reihe, kasten, text)
            os.remove(os.path.join(ZIEL, "ci", v["b"]))
            fassungen.append({**v, "b": fassungen[0]["b"]})
    fuer = pendants()
    if name.startswith("collage:"):
        zu = ", ".join(x.split(":")[-1] for x in fuer.get(name[8:], []))
        return karte("requisit", name, name, fassungen, e["zweck"] + (f". Gezeichnet: {zu}" if zu else ""))
    zu = ", ".join("collage:" + n for n, l in fuer.items() if name in l and "collage:" + n in d["alle"])
    return karte("requisit", name, name, fassungen, e["zweck"] + (f". Aus Fotos: {zu}" if zu else ""))


@functools.lru_cache(None)
def pendants():
    """Name der Collage → gezeichnete Dinge und Wesen, für die sie steht (COLLAGE.md)."""
    return json.load(open(os.path.join(CI, "scripts", "collage", "pendants.json"), encoding="utf-8"))


HAND_ANSICHT = {"flaeche": "Handfläche", "ruecken": "Handrücken", "seite": "von der Seite", "oben": "von oben", "vorn": "von vorn"}


def haende():
    return sorted({os.path.basename(p).rsplit("-", 1)[0] for p in glob.glob(os.path.join(CI, "project", "hand", "*-*.svg"))})


def k_hand(haltung):
    return karte("hand", haltung, haltung, [{"l": text, "b": f"../project/hand/{haltung}-{a}.svg"} for a, text in HAND_ANSICHT.items()
                                           if os.path.isfile(os.path.join(CI, "project", "hand", f"{haltung}-{a}.svg"))], "gezeichnet")


def k_papierhand(haltung):
    kasten = (-425, -60, 850, 850) if haltung == "offen" else (-120, -250, 850, 850)
    return karte("papierhand", haltung, haltung, [bild(f"collage/hand-{haltung}-{a}", s, kasten, f"Ärmel {a}")
                                                 for a, s in aus_js("haende")[haltung].items()], "aus Papier, für Nahaufnahmen mit Collagefiguren")


# ── Spezialeffekte ──────────────────────────────────────────────────────────
@functools.cache
def effekte():
    with open(os.path.join(CI, "project", "effekte", "register.json"), encoding="utf-8") as fh:
        return json.load(fh)["effekte"]


def k_effekt(key):
    """Bild am Höhepunkt, gezeichnet und mit Collagefiguren; bewegt läuft das Motiv auf ci/spezialeffekte.html."""
    e, fassungen = effekte()[key], []
    for text, ordner, seite_ in (("gezeichnet", "", ""), ("Collage", "collage/", "?collage")):
        pfad = f"project/effekte/bilder/{ordner}{key}.webp"
        if os.path.isfile(os.path.join(CI, pfad)):
            fassungen.append({"l": text, "b": "../" + pfad, "a": f"spezialeffekte.html{seite_}#{key}"})
    if not fassungen:
        raise FileNotFoundError("Das Bild fehlt: python3 scripts/build-motivbilder.py")
    return karte("effekt", key, f"{e['nr']} {e['name']}", fassungen, f"{e['zweck']}. {e['text']}", breit=True)


# ── Vorhandene Dateien ──────────────────────────────────────────────────────
def k_datei(feld, key, pfad, name=None, notiz="", breit=False):
    return karte(feld, key, name or key, [{"l": "Vorlage", "b": "../" + pfad}], notiz, breit=breit)


def boegen():
    """Alle Musterbögen und Kontaktbögen, die im Repo liegen."""
    ordner = ("bewegung", "kamera", "motive", "orte")
    pfade = [p for o in ordner for p in glob.glob(os.path.join(CI, "project", "assets", o, "*.svg"))]
    pfade += glob.glob(os.path.join(CI, "project", "assets", "figur", "aussehen", "*.svg"))
    for o, muster in (("ausdruck", "*uebersicht*"), ("dinge", "dinge-*"), ("tiere", "tiere-*"), ("wesen", "wesen-*")):
        pfade += glob.glob(os.path.join(CI, "project", "assets", o, muster + ".svg"))
    pfade += glob.glob(os.path.join(CI, "project", "assets", "collage", "*.png")) + [os.path.join(CI, "project", "hand", "uebersicht.svg")]
    return sorted(os.path.relpath(p, CI) for p in set(pfade))


# ── Abschnitte ──────────────────────────────────────────────────────────────
def abschnitte(s):
    """(Kennung, Titel, Einleitung, Aufgaben); eine Aufgabe ist (Funktion, Argumente)."""
    zeichen = lambda ordner, muster: sorted(glob.glob(os.path.join(CI, "project", "assets", ordner, muster)))
    kurz = lambda p: {"uebersicht": "hand-uebersicht", "musterbogen": "collage-musterbogen", "dinge": "collage-dinge"}.get(os.path.basename(p)[:-4], os.path.basename(p)[:-4])
    hinweis = {k: f"Sinnbild; neben Personen: {v}" for k, v in s["sinnbilder"].items()}
    hinweis.update({k: "Miniatur, nur in der Übersicht quartier" for k in s["miniaturen"]})
    return [
        # Szenen mit einem Spezialeffekt brauchen den Browser; ihre Effekte laufen auf ci/spezialeffekte.html.
        ("szenen", "Szenen", "Proben aus project/kamera/, ganz abspielbar, mit Einblendungen und ohne Ton.",
         [(k_szene, (os.path.join(K.QUELLE, x.name + ".json"),)) for x in K.szenen() if not x.effekt]),
        ("motive", "Motive", "Vorlagen-Szenen für wiederkehrende Situationen; die Figuren blinzeln im Stand.",
         [(k_motiv, (k,)) for k, _ in s["motive"]]),
        ("effekte", "Spezialeffekte", 'Alle Metaphern und Effekte mit ihrem Höhepunkt, gezeichnet und, wo es sie gibt, mit Collagefiguren. '
         'Ein Klick öffnet das Motiv bewegt auf der Seite <a href="spezialeffekte.html">Spezialeffekte</a>.',
         [(k_effekt, (k,)) for k, _ in sorted(effekte().items(), key=lambda x: x[1]["nr"])]),
        ("orte", "Orte", "Bühnen mit Boden, Wänden oder Kulisse, je in allen ihren Stimmungen.", [(k_ort, (k,)) for k in O.ORTE]),
        ("dinge", "Dinge", "Grundform, Zustände, Wechsel, Leben im Hintergrund und die zweite Blickrichtung, im Videomaß.",
         [(k_ding, (k, name, hinweis.get(k, ""))) for k, name, _, _ in s["dinge"]]),
        ("requisiten", "Requisiten", "Dinge, die eine Figur oder die große Hand in einer Handlung nimmt, trägt, öffnet und beschriftet. "
         "WORT steht, wo eine Szene ihren Text einsetzt.", [(k_requisit, (k,)) for k in sorted(aus_js("requisiten")["alle"]) if not k.startswith("collage:")]),
        ("collagedinge", "Dinge und Tiere aus Fotos", "Schlüsselgegenstände und Tiere als Collage, in einer Handlung mit Vorsatz: <code>collage:telefon</code>. "
         "Ort und Szene bleiben gezeichnet.", [(k_requisit, (k,)) for k in aus_js("requisiten")["alle"] if k.startswith("collage:")]),
        ("figur", "Figur", "Richtungen, Mimik, Ausdrücke, Gesten und Blasen der Hausfigur.",
         [(k_richtungen, ())] + [(k_mimik, (n,)) for n in s["mimik"]]
         + [(k_haltung, ("ausdruck", k)) for k in A.AUSDRUECKE] + [(k_haltung, ("geste", k)) for k in A.GESTEN]
         + [(k_blase, (a,)) for a in BL.ARTEN]),
        ("aussehen", "Aussehen", "Je Person genau ein Merkmal; Kleidung bleibt eine Entscheidung der Serie.",
         [(k_aussehen, (k,)) for _, teile in s["aussehen"] for k in teile]),
        ("collage", "Collagefiguren", "Menschen aus gerasterten Fotoschnipseln, in neuen Filmen der Normalfall; die gezeichnete Hausfigur bleibt für kleine Figuren und Räume schräg von oben. "
         "Alle im selben Maßstab.", [(k_collage, (k,)) for k in aus_js("collage")]),
        ("collageteile", "Teile der Collagefiguren", "Der Baukasten: Jeder Kopf passt auf jeden Rumpf, jeder Mund, jede Brille und jeder Hut auf jeden Kopf.",
         [(k_teil, (k,)) for k in teil_gruppen()]),
        ("haende", "Große Hand", "Für Nahaufnahmen: gezeichnet in allen Haltungen und Ansichten, dazu aus Papier mit drei Ärmeln.",
         [(k_hand, (k,)) for k in haende()] + [(k_papierhand, (k,)) for k in aus_js("haende")]),
        ("bewegungen", "Bewegungen", "Bewegungen der Hausfigur, 30 Bilder je Sekunde.",
         [(k_bewegung, (n,)) for n in range(len(s["bewegungen"]))]),
        ("wesen", "Fabelwesen", "Vorlage, Regung, Gesicht und je Fassung Ansichten, Stand, Handlung, Drehen und Gang.",
         [(k_wesen, (n,)) for n in range(len(W.WESEN))]),
        ("tiere", "Tiere", "Vorlage, Regung und je Fassung Ansichten, Stand, Handlung, Drehen und Gang.",
         [(k_tier, (n,)) for n in range(len(T.TIERE))]),
        ("einblendungen", "Einblendungen", "Text, Zeichen und Grafik über einer Szene, wie der Film sie zeichnet; Inhalte sind Beispiele.",
         [(k_einblendung, (a,)) for a in s["einblendungen"]]),
        ("karten", "Karten", "Rahmenkarten und Kapitelkarte im Takt des Films; Inhalte sind Beispiele.", [(k_karte, (a,)) for a in KARTEN]),
        ("kamera", "Kamera", "Einstellungen mit der Fahrt aus der Totale.", [(k_stufe, (a,)) for a in s["stufen"]]),
        ("uebergaenge", "Blenden und Übergänge", "Jeder Übergang mit seinem festen Zweck, an zwei Motiven gezeigt.",
         [(k_uebergang, (a,)) for a, _ in s["uebergaenge"]]),
        ("zeichen", "Zeichen", "Kernset (icon-…) und Katalog (nz-…), beide auch als Einblendung.",
         [(k_datei, ("zeichen", kurz(p), os.path.relpath(p, CI))) for p in zeichen("", "icon-*.svg") + zeichen("icons", "nz-*.svg")]),
        ("marke", "Marke", "Wortmarke in ihren Fassungen.",
         [(k_datei, ("marke", kurz(p), os.path.relpath(p, CI))) for p in zeichen("", "nozilla-logo*.svg")]),
        ("boegen", "Musterbögen", "Die Kontaktbögen der Bauskripte, je als ganzes Bild.",
         [(k_datei, ("bogen", kurz(p), p, None, "", True)) for p in boegen()]),
    ]


def fehlende(s, karten):
    """Namen des Katalogs, die auf der Seite fehlen."""
    da = {(k["feld"], k["key"]) for k in karten} | {tuple(x) for k in karten for x in k.get("deckt", [])}
    soll = [("ding", x[0]) for x in s["dinge"]] + [("ort", k) for k in s["orte"]["orte"]]
    soll += [("aussehen", k) for _, teile in s["aussehen"] for k in teile]
    soll += [("mimik", k) for k in s["mimik"]] + [("richtung", g) for g in s["richtungen"]]
    soll += [("ding", k) for k in s["sitze"]] + [("ausdruck", k) for k in A.AUSDRUECKE] + [("geste", k) for k in A.GESTEN]
    soll += [("bewegung", k) for k in s["bewegungen"]] + [("tier", x[0]) for x in s["tiere"]] + [("wesen", x[0]) for x in s["wesen"]]
    soll += [("einblendung", k) for k in s["einblendungen"]] + [("stufe", k) for k in s["stufen"]]
    soll += [("uebergang", k) for k, _ in s["uebergaenge"]] + [("zeichen", k) for k in s["zeichen"]]
    soll += [("motiv", k) for k, _ in s["motive"]] + [("szene", x.name) for x in K.szenen() if not x.effekt]
    soll += [("effekt", k) for k in effekte()] + [("requisit", k) for k in aus_js("requisiten")["alle"]] + [("hand", k) for k in haende()]
    soll += [("collage", k) for k in aus_js("collage")] + [("collageteil", k) for k in aus_js("teile")] + [("papierhand", k) for k in aus_js("haende")]
    fehlt = [f"{feld} {k}" for feld, k in soll if (feld, k) not in da]
    nz = sum(1 for k in karten if k["feld"] == "zeichen" and k["key"].startswith("nz-"))
    if nz != s["zeichen_nz"]:
        fehlt.append(f"Zeichen nz-…: {nz} von {s['zeichen_nz']}")
    ohne = [k for k in s["fassungen"] if not GE.stile(k)]
    return fehlt + [f"Fassung {k}" for k in ohne]


# ── Seite ───────────────────────────────────────────────────────────────────
esc = lambda s: html.escape(str(s), quote=True)


def karte_html(k, klein):
    v = k["fassungen"]
    name = k["name"] if k["name"] != k["key"] else ""
    such = f"{k['feld']} {k['name']} {k['key']} {k['notiz']} {' '.join(x['l'] for x in v)}".lower()
    art = "" if len(v) == 1 and set(v[0]) <= {"l", "b"} else \
        f" data-v='{html.escape(json.dumps(v, ensure_ascii=False, separators=(',', ':')), quote=True)}'"
    klasse = "bib-karte" + (" bib-karte--breit" if k.get("breit") else "") + (" bib-karte--klein" if klein else "")
    notiz = f'<p class="bib-notiz">{esc(k["notiz"])}</p>' if k["notiz"] else ""
    titel = f'<b>{esc(name)}</b>' if name else ""
    kasten = f'<img src="{esc(v[0]["b"])}" alt="{esc(k["name"])}" loading="lazy" decoding="async"/>'
    if k["feld"] == "bogen":         # groß: der Bogen öffnet sich für sich
        kasten = f'<a href="{esc(v[0]["b"])}" target="_blank" rel="noopener">{kasten}</a>'
    if "a" in v[0]:
        notiz += f'<a class="bib-bewegt" href="{esc(v[0]["a"])}">Bewegt ansehen</a>'
    return (f'<article class="{klasse}" id="{k["feld"]}-{esc(k["key"])}" data-such="{esc(such)}"{art}>'
            f'<div class="bib-bild">{kasten}</div>'
            f'<div class="bib-text">{titel}<code>{esc(k["key"])}</code>{notiz}</div></article>')


def seite(teile):
    portal = lade("build-ci-site.py", "bib_portal")
    commit = os.environ.get("GITHUB_SHA", "")[:7]
    if not commit:
        r = subprocess.run(["git", "-C", CI, "rev-parse", "--short=7", "HEAD"], capture_output=True, text=True)
        commit = r.stdout.strip() or "lokal"
    stand = datetime.datetime.now(datetime.timezone.utc)
    zahl = sum(len(karten) for *_, karten in teile)
    marken = "".join(f'<a class="cat-chip" href="#{key}">{esc(titel)} <span>{len(karten)}</span></a>' for key, titel, _, karten in teile)
    kopf = (f'<div class="cat-bar bib-leiste"><div class="bib-suche"><input id="bibSuche" type="search" '
            f'placeholder="Bibliothek filtern: Name, Kennung, Zustand" aria-label="Bibliothek filtern"/>'
            f'<button class="cat-chip" id="bibAlle" type="button" aria-pressed="false">Alles im Blick abspielen</button>'
            f'<span class="nz-label" id="bibZahl" aria-live="polite">{zahl} Einträge</span></div>'
            f'<nav class="cat-chips" aria-label="Abschnitte der Bibliothek">{marken}</nav></div>')
    body = [kopf]
    for key, titel, lede, karten in teile:
        klein, breit = key in ("zeichen", "collageteile"), any(k.get("breit") for k in karten)
        body.append(f'<section class="sec bib-abschnitt" id="{key}"><h2>{esc(titel)}.</h2><p class="lede">{lede}</p>'
                    f'<div class="bib-raster{" bib-raster--klein" if klein else " bib-raster--breit" if breit else ""}">'
                    + "\n".join(karte_html(k, klein) for k in karten) + "</div></section>")
    body.append(f'<p class="nz-muted bib-stand">Gerendert am {stand.strftime("%d.%m.%Y, %H:%M")} UTC aus dem Stand {esc(commit)}. '
                'Die Seite entsteht bei jeder Änderung der Bibliothek neu (scripts/build-bibliothek.py).</p>')
    return portal.layout("bibliothek.html", "Bibliothek", "Bausteine · Bildbibliothek",
                         "Alle Szenen, Metaphern, Orte, Dinge, Figuren, Collagen, Wesen, Bewegungen und Blenden, aus den Quellen gerendert. "
                         "Bewegtes startet mit einem Klick auf das Bild.",
                         "\n".join(body), portal.IDX, head='<link rel="stylesheet" href="bibliothek.css"/>',
                         scripts='<script src="bibliothek.js"></script>')


def rechne(auftrag):
    n, fn, args = auftrag
    try:
        return n, fn(*args)
    except Exception as x:
        raise RuntimeError(f"{fn.__name__}{args}: {type(x).__name__}: {x}") from x


def main():
    global ZIEL
    arg = sys.argv
    lokal = "--ziel" not in arg
    if not lokal:
        ZIEL = os.path.abspath(arg[arg.index("--ziel") + 1])
    nur = arg[arg.index("--nur") + 1].split(",") if "--nur" in arg else None
    shutil.rmtree(os.path.join(ZIEL, "ci", ORDNER), ignore_errors=True)
    s = KATALOG.sammle()
    liste = [a for a in abschnitte(s) if not nur or a[0] in nur]
    auftraege = [(n, fn, args) for n, (_, fn, args) in enumerate((key, fn, args) for key, _, _, auf in liste for fn, args in auf)]
    ergebnis = [None] * len(auftraege)
    # Szenen dauern am längsten: jede einzeln verteilt, damit alle Kerne bis zum Ende rechnen
    with multiprocessing.get_context("fork").Pool() as pool:
        for n, k in pool.imap_unordered(rechne, auftraege, chunksize=1):
            ergebnis[n] = k
    rest = iter(ergebnis)
    teile = [(key, titel, lede, [next(rest) for _ in auf]) for key, titel, lede, auf in liste]
    if not nur:
        fehlt = fehlende(s, ergebnis)
        if fehlt:
            print("✗ Auf der Bibliotheksseite fehlen Namen aus dem Katalog:")
            for x in fehlt:
                print("  " + x)
            sys.exit(1)
    if lokal:
        for o in ("ci", "project"):
            shutil.copytree(os.path.join(CI, o), os.path.join(ZIEL, o), dirs_exist_ok=True)
        shutil.copy(os.path.join(CI, "design-system.css"), ZIEL)
    with open(os.path.join(ZIEL, "ci", "bibliothek.html"), "w", encoding="utf-8") as fh:
        fh.write(seite(teile))
    dateien = [os.path.join(o, d) for o, _, ds in os.walk(os.path.join(ZIEL, "ci", ORDNER)) for d in ds]
    print(f"✓ Bibliothek: {len(ergebnis)} Einträge, {sum(len(k['fassungen']) for k in ergebnis)} Fassungen, "
          f"{len(dateien)} Dateien, {sum(map(os.path.getsize, dateien)) / 1e6:.0f} MB")


if __name__ == "__main__":
    main()
