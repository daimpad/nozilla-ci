#!/usr/bin/env python3
"""Orte als Bausatz: wiederkehrende Bühnen mit Boden, Wänden oder Kulisse und
festen Dingen, dazu Stimmungen, die sich über jeden Ort legen (ORTE.md).

Das Register steht in project/orte/orte.json. Eine Szene in project/kamera/
lädt einen Ort mit "ort": "<kennung>" und auf Wunsch "stimmung": "<name>";
scripts/build-kamera.py zeichnet ihn mit den Funktionen hier und prüft, dass
Figuren, Dinge und Wesen auf dem Boden des Orts bleiben (nicht in Wand oder
Wasser).

Gezeichnet wird in derselben Isometrie wie die Bühne (FIGUR.md), mit festen
Strichen (Kante 3, Linie 2, Haarlinie 1,5), nur in Papier, Weiß, Tinte und dem
Punktraster. Orte tragen kein Grün: das Grün gehört dem Motiv der Szene.

Stimmungen: Tag (Vorgabe), Abend, Regen, Nacht, Schnee, Nebel und, nur in
Räumen, dunkel (Licht aus). Sie ändern nur Glas, Himmel und Kulisse, Gras und
Pfützen, im Dunkeln Boden, Wände und Tür; Dinge, Figuren und Wesen bleiben,
wie sie sind (Nacht, Schnee, Nebel und dunkel entschieden am 21. 12. 2026).
Jeder Raum hat einen Lichtschalter neben der Tür („schalter“ im Register); eine
Szene zeigt ihn nur auf Wunsch, er folgt ihrer Lichtspur (entschieden am
21. 12. 2026).

Der Boden und alles, was flach auf ihm liegt (Wasser, Weg, Straße, Felder,
Pfützen, Teppich, Steg), und die linke Wand eines Raums sind Papier, damit
weiße Dinge und die Figur sich ohne Schatten vom Grund abheben (entschieden am
21. 12. 2026).

Aufruf:

    python3 scripts/build-orte.py            schreibt die Vorlagen nach project/assets/orte/
    python3 scripts/build-orte.py --check    prüft Register, jeden Ort in jeder Stimmung als
                                             Szene (build-kamera.py) und die Vorlagen

Vorlagen:

    ort-<kennung>.svg     der Ort in der Totale, in jeder Stimmung (drei Spalten)
    orte-uebersicht.svg   alle Orte am Tag
"""
import importlib.util
import json
import math
import os
import random
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGISTER = os.path.join(CI, "project", "orte", "orte.json")
OUT = os.path.join(CI, "project", "assets", "orte")


def _lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


# build-kamera.py setzt hier sein eigenes build-dinge ein (O.D = D), damit Maß und
# Füllung der linken Flächen in Fahrten für Bühne und Ort dieselben sind
D = _lade("build-dinge.py", "build_dinge_orte")
INK, FL, PAPIER = D.INK, D.FL, D.PAPIER
f = D.f
RASTER = "url(#nz-raster)"
LICHT = "url(#nz-licht)"     # lichtes Punktraster, doppelter Abstand: Teppich (21. 12. 2026)
KANTE, FEIN, HAAR = 3, 2, 1.5
# Boden, was flach auf ihm liegt, und linke Wand in Papier (entschieden am 21. 12. 2026):
# weiße Dinge heben sich ab
BODEN = PAPIER

REG = json.load(open(REGISTER, encoding="utf-8"))
REGELN = REG["regeln"]
WAND_H = REGELN["wand_hoehe"]
WAND_T = REGELN["wand_staerke"]
TIEF = REGELN["rinne_tiefe"]
SCHLUCHT_T = REGELN["schlucht_tiefe"]
MOIRE = dict(abstand=9, r=1.15, dreh=2.4, dehnung=1.035)     # Wasser (VIDEO.md §4): zwei Punktraster übereinander
STIMMUNGEN = list(REG["stimmungen"])
NUR_RAUM = ("dunkel",)      # Stimmungen, die es nur in Räumen gibt
LICHT_FALL = 22             # Licht durch ein Fenster bei „dunkel“: so viele Bildpunkte Höhe je Einheit in den Raum
LICHT_SCHRAEG = -0.2        # dabei so viel entlang der Wand je Einheit in den Raum (Licht von rechts oben)
SCHALTER_B = 0.35           # Lichtschalter: Breite der Platte entlang der Wand (Einheiten)
SCHALTER_H = 16             # Höhe der Platte (Bildpunkte im Szenenmaß)
SCHALTER_RAND = (0.1, 3)    # Wippe: Abstand zum Rand der Platte entlang der Wand (Einheiten) und in der Höhe
SCHALTER_TUER = (0.1, 0.5)  # Abstand der Platte zur Tür daneben (Einheiten)
WIND_GRAS = 2.5             # so weit neigen sich die Spitzen des Grases bei voller Böe (Bildpunkte im Szenenmaß)
BOEDEN = list(REG["boeden"])
ORTE = REG["orte"]
# Maß der Bühne in der Totale (project/kamera/regeln.json): Regen und Schritte wachsen in
# einer Fahrt mit der Welt
S0 = json.load(open(os.path.join(CI, "project", "kamera", "regeln.json"), encoding="utf-8"))["mass"]["buehne"]

# Wolken: rund, unten flach (entschieden am 25. 12. 2026, vorher eckig und gestuft; eckig bleibt das Zeichen
# nz-cloud). Bögen ab links unten: Sehne x, Sehne y, Halbmesser; dieselben Formen wie project/effekte/kern/natur.js.
# Am Himmel g-mal so groß, hinter der Kulisse. (r, l, z, g) je Wolke
WOLKEN = [[(2, -19, 12), (15, -11, 11), (25, -9, 15.5), (23, 9, 14), (17, 13, 11.5), (8, 17, 10)],
          [(5, -16, 10), (22, -14, 14.5), (30, 2, 17), (24, 12, 13), (9, 16, 10)]]
WOLKE_K = 40 / 100      # so breit wie bisher: 40 im Szenenmaß
# Kulissen: Höhen entlang der hinteren Kanten, als Anteil von links vorn (0) … Ecke (1) und
# Ecke (0) … rechts vorn (1); hinten eine Reihe im Punktraster, davor eine weiße. Gleiche
# Anteile hintereinander sind senkrechte Kanten (Häuser). Je Kulisse: Bäume auf der nahen
# Reihe, Fenster in ihren flachen Dächern, Wolken bei Regen, Ort der Sonne am Abend.
KULISSEN = {
    "huegel": {
        "fern": {"links": [(0, 56), (0.17, 62), (0.37, 54), (0.57, 64), (0.8, 52), (1, 46)],
                 "rechts": [(0, 56), (0.16, 50), (0.32, 60), (0.5, 52), (0.68, 62), (0.86, 50), (1, 46)]},
        "nah": {"links": [(0, 30), (0.2, 26), (0.43, 36), (0.66, 28), (0.91, 32), (1, 24)],
                "rechts": [(0, 30), (0.2, 36), (0.38, 28), (0.58, 34), (0.78, 26), (1, 30)]},
        "baeume": [("links", 0.43), ("rechts", 0.2), ("rechts", 0.58)],
        "wolken": [(-1.6, 2.6, 98, 2.5), (3.4, -2.2, 108, 2.1)],
        "sonne": ("rechts", 0.84, 49),
    },
    "berge": {
        "fern": {"links": [(0, 78), (0.2, 100), (0.4, 84), (0.62, 106), (0.84, 86), (1, 68)],
                 "rechts": [(0, 78), (0.18, 94), (0.36, 76), (0.56, 104), (0.76, 82), (0.9, 90), (1, 66)]},
        "nah": {"links": [(0, 42), (0.25, 34), (0.5, 50), (0.75, 38), (1, 32)],
                "rechts": [(0, 42), (0.22, 52), (0.45, 36), (0.7, 46), (1, 34)]},
        "baeume": [("links", 0.5), ("rechts", 0.22), ("rechts", 0.7)],
        "wolken": [(-1.0, 2.0, 100, 2.0), (3.0, -1.6, 104, 1.8)],
        "sonne": ("rechts", 0.36, 74),
    },
    "umland": {
        "fern": {"links": [(0, 40), (0.2, 46), (0.42, 36), (0.65, 44), (0.85, 34), (1, 28)],
                 "rechts": [(0, 40), (0.2, 34), (0.4, 45), (0.62, 36), (0.82, 42), (1, 28)]},
        "nah": {"links": [(0, 20), (0.3, 16), (0.6, 24), (0.85, 17), (1, 14)],
                "rechts": [(0, 20), (0.25, 25), (0.55, 17), (0.8, 22), (1, 14)]},
        "baeume": [("links", 0.6), ("rechts", 0.25), ("rechts", 0.8)],
        "wolken": [(-1.4, 4.6, 66, 2.1), (5.4, -1.4, 70, 1.9)],
        "sonne": ("rechts", 0.62, 40),
    },
    "gipfel": {
        "fern": {"links": [(0, 104), (0.12, 128), (0.2, 118), (0.34, 146), (0.5, 108), (0.62, 116), (0.82, 78), (1, 62)],
                 "rechts": [(0, 104), (0.1, 92), (0.26, 122), (0.38, 100), (0.52, 110), (0.74, 72), (0.86, 80), (1, 56)]},
        "nah": {"links": [(0, 52), (0.22, 66), (0.45, 44), (0.7, 54), (1, 30)],
                "rechts": [(0, 52), (0.2, 40), (0.48, 58), (0.75, 36), (1, 28)]},
        "baeume": [("links", 0.7), ("rechts", 0.75)],
        "kappe": 20,
        "wolken": [(-0.6, 4.6, 104, 2.0), (6.0, -1.0, 112, 1.8)],
        "sonne": ("rechts", 0.62, 92),
    },
    "stadt": {
        "fern": {"links": [(0, 66), (0.12, 66), (0.12, 84), (0.3, 84), (0.3, 62), (0.46, 62), (0.46, 92),
                           (0.58, 92), (0.58, 70), (0.78, 70), (0.78, 80), (0.92, 80), (0.92, 58), (1, 58)],
                 "rechts": [(0, 66), (0.1, 66), (0.1, 76), (0.26, 76), (0.26, 90), (0.38, 90), (0.38, 64),
                            (0.56, 64), (0.56, 82), (0.72, 82), (0.72, 60), (0.88, 60), (0.88, 72), (1, 72)]},
        "nah": {"links": [(0, 40), (0.08, 40), (0.16, 52), (0.24, 40), (0.24, 46), (0.42, 46), (0.42, 36),
                          (0.5, 48), (0.58, 36), (0.58, 42), (0.8, 42), (0.8, 50), (0.9, 50), (0.9, 36), (1, 36)],
                "rechts": [(0, 40), (0.14, 40), (0.14, 48), (0.3, 48), (0.3, 38), (0.38, 50), (0.46, 38),
                           (0.46, 44), (0.66, 44), (0.66, 36), (0.74, 46), (0.82, 36), (0.82, 42), (1, 42)]},
        "fenster": True,
        "wolken": [(-1.2, 2.2, 94, 2.2), (3.2, -1.8, 100, 1.9)],
        "sonne": ("rechts", 0.47, 64),
    },
}


def ip(r, l, z, s):
    """Bühne: Einheit (24, 12) im Szenenmaß, mal s; z in Bildpunkten im Szenenmaß."""
    return (s * 24 * (r - l), s * (12 * (r + l) - z))


def P(ps):
    return " ".join(f"{f(x)},{f(y)}" for x, y in ps)


def poly(ps, fill="none", w=None, farbe=INK):
    st = f' stroke="{farbe}" stroke-width="{f(w)}" stroke-linejoin="miter"' if w else ""
    return f'<polygon points="{P(ps)}" fill="{fill}"{st}/>'


def linie(ps, w=HAAR, dash=None, cap="butt", farbe=INK):
    d = "M" + " L".join(P([p]) for p in ps)
    da = f' stroke-dasharray="{dash}"' if dash else ""
    return (f'<path d="{d}" fill="none" stroke="{farbe}" stroke-width="{f(w)}" stroke-linecap="{cap}" '
            f'stroke-linejoin="miter"{da}/>')


def quader(s, *a, **k):
    alt, D.SK = D.SK, s
    k.setdefault("schmal", False)
    try:
        return D.quader(*a, **k)
    finally:
        D.SK = alt


# ── Register ────────────────────────────────────────────────────────────────
SENKEN = ("rinne", "see", "schlucht", "gleis")


def senke(o):
    """Streifen entlang l, der tiefer liegt als die Deckfläche: (r1, r2, Tiefe, Art) oder None.
    rinne: Bach; see: Wasser bis zum rechten Rand; schlucht: schwarzer Spalt; gleis: Schienen."""
    a = o["platte"][0]
    if "rinne" in o:
        return (*o["rinne"], TIEF, "rinne")
    if "see" in o:
        return o["see"]["von"], a, o["see"].get("tiefe", TIEF), "see"
    if "schlucht" in o:
        return (*o["schlucht"], SCHLUCHT_T, "schlucht")
    if "gleis" in o:
        return (*o["gleis"], TIEF, "gleis")
    return None


def hoehe(o):
    """Höhe der Platte unter der Deckfläche: 12, unter Klippe und Schlucht reicht sie tiefer."""
    x = senke(o)
    return 12 if x is None or x[2] < 12 else x[2] + 8


def wand_h(o):
    """Wandhöhe eines Raums: die Regel, ein Treppenhaus ist höher („wand_hoehe“)."""
    return o.get("wand_hoehe", WAND_H)


def ohne_rechteck(g, x):
    """Rechteck g (r0, l0, r1, l1) ohne x: die vier Streifen darum, soweit es sie gibt."""
    r0, l0, r1, l1 = max(g[0], x[0]), max(g[1], x[1]), min(g[2], x[2]), min(g[3], x[3])
    alle_ = [(r1, g[1], g[2], g[3]), (g[0], g[1], g[2], l0), (g[0], l1, g[2], g[3]), (g[0], g[1], r0, g[3])]
    return [q for q in alle_ if q[2] - q[0] > 1e-9 and q[3] - q[1] > 1e-9]


def boden_flaechen(o):
    """Wo Figuren gehen und Dinge stehen: Rechtecke (r0, l0, r1, l1) auf der Deckfläche.
    Im Raum ohne die Wände, draußen ohne die Rinne, dafür mit dem Steg, und ohne den Bau,
    der an der hinteren Kante steht („hinten“)."""
    a, b = o["platte"]
    if o["art"] == "raum":
        innen = (WAND_T, WAND_T, a, b)
        bau = next((x for x in o.get("dinge", []) if x.get("hinten")), None)
        return [innen] if bau is None else ohne_rechteck(innen, grundflaeche(bau))
    if "becken" in o:
        r, l, a0, b0 = o["becken"]
        return ohne_rechteck((0, 0, a, b), (r, l, r + a0, l + b0))
    if senke(o) is None:
        bau = next((x for x in o.get("dinge", []) if x.get("hinten")), None)
        if bau is None:
            return [(0, 0, a, b)]
        r0, l0, r1, l1 = grundflaeche(bau)
        return [(r1, 0, a, b), (0, 0, a, l0), (0, l1, a, b), (0, 0, r0, b)]
    r1, r2 = senke(o)[:2]
    fl = [(0, 0, r1, b)] + ([(r2, 0, a, b)] if r2 < a else [])
    if "steg" in o:
        st = o["steg"]
        fl.append((st["von"], st["l"], st["bis"], st["l"] + st["breite"]))
    return fl


def grundflaeche(x):
    """Grundfläche (r0, l0, r1, l1) eines Dings des Orts, gespiegelt (b, a)."""
    _, (da, db), _ = D.ding_zustand(x["ding"], spiegel=x.get("blick") == "links")
    r, l, _ = x["ort"]
    return r, l, r + da, l + db


def boden_kante(o, p):
    """Abstand eines Punkts (r, l) zur nächsten Kante des Bodens: positiv auf dem Boden."""
    return max(min(p[0] - r0, r1 - p[0], p[1] - l0, l1 - p[1]) for r0, l0, r1, l1 in boden_flaechen(o))


def wasser(o, flaeche):
    """Liegt die Grundfläche (r0, l0, r1, l1) ganz in der Rinne, im See, im Gleis oder im Becken?"""
    return grund(o, flaeche) is not None


def grund(o, flaeche):
    """Tiefe unter der Deckfläche, auf der ein Ding mit dieser Grundfläche steht, sonst None."""
    if "becken" in o:
        r, l, a0, b0 = o["becken"]
        drin = (r <= flaeche[0] + 1e-9 and flaeche[2] <= r + a0 + 1e-9
                and l <= flaeche[1] + 1e-9 and flaeche[3] <= l + b0 + 1e-9)
        return TIEF if drin else None
    x = senke(o)
    if x is None:
        return None
    r1, r2 = x[:2]
    return x[2] if r1 <= flaeche[0] + 1e-9 and flaeche[2] <= r2 + 1e-9 else None


def pruefe_register():
    fehler = []
    dinge = {k for k, _, _ in D.DINGE}
    for key, o in ORTE.items():
        wer = f"ort {key}"
        if not key.replace("-", "").isalnum() or key != key.lower():
            fehler.append(f"{wer}: Kennung nur aus Kleinbuchstaben, Ziffern und Bindestrich")
        if o.get("art") not in ("raum", "draussen"):
            fehler.append(f"{wer}: art ist raum oder draussen")
            continue
        if o.get("boden") not in BOEDEN:
            fehler.append(f"{wer}: unbekannter Boden {o.get('boden')} ({', '.join(BOEDEN)})")
        a, b = o["platte"]
        erlaubt = {"name", "beschreibung", "art", "platte", "boden", "dinge", "figur"}
        erlaubt |= {"oeffnungen", "teppich", "schalter", "wand_hoehe", "fels"} if o["art"] == "raum" else {"kulisse", "rinne", "steg", "weg", "strasse", "felder", "pfuetzen",
                                                                                                   "netz", "parks", "see", "schlucht", "gleis",
                                                                                                   "becken", "wege", "bahn"}
        for k in o:
            if k not in erlaubt:
                fehler.append(f"{wer}: unbekanntes Feld „{k}“ für art {o['art']}")
        if o["art"] == "raum":
            for n, x in enumerate(o.get("oeffnungen", [])):
                laenge = a if x["wand"] == "rechts" else b
                if x["art"] not in ("fenster", "tuer") or x["wand"] not in ("links", "rechts"):
                    fehler.append(f"{wer}: Öffnung {n}: art fenster oder tuer, wand links oder rechts")
                if not WAND_T + 0.2 <= x["von"] < x["bis"] <= laenge - 0.2:
                    fehler.append(f"{wer}: Öffnung {n} liegt nicht in der Wand ({WAND_T + 0.2:g} bis {laenge - 0.2:g})")
                if x["oben"] > wand_h(o) - 10 or x.get("unten", 0) < 0 or x.get("unten", 0) >= x["oben"]:
                    fehler.append(f"{wer}: Öffnung {n}: unten < oben ≤ {wand_h(o) - 10}")
                if x["art"] == "tuer" and x.get("unten", 0) != 0:
                    fehler.append(f"{wer}: Öffnung {n}: eine Tür steht auf dem Boden (unten 0)")
                for m, y in enumerate(o.get("oeffnungen", [])[:n]):
                    if y["wand"] == x["wand"] and x["von"] < y["bis"] + 0.3 and y["von"] < x["bis"] + 0.3:
                        fehler.append(f"{wer}: Öffnungen {m} und {n} liegen zu dicht (0,3 Wand dazwischen)")
            if not 90 <= wand_h(o) <= 160:
                fehler.append(f"{wer}: wand_hoehe von 90 bis 160")
            if o.get("fels", True) is not True or (o.get("fels") and set(o) & {"oeffnungen", "schalter"}):
                fehler.append(f"{wer}: fels ist true, eine Höhle hat keine Öffnungen und keinen Schalter")
            if not o.get("fels"):
                fehler += pruefe_schalter(wer, o)
        else:
            if o.get("kulisse") not in KULISSEN or o.get("kulisse") not in REG.get("kulissen", {}):
                fehler.append(f"{wer}: draußen braucht eine Kulisse ({', '.join(KULISSEN)})")
            fehler += pruefe_senken(wer, o)
            if "rinne" in o:
                r1, r2 = o["rinne"]
                if not 1 <= r1 < r2 <= a - 1 or r2 - r1 < 1:
                    fehler.append(f"{wer}: Rinne von 1 bis {a - 1:g}, mindestens 1 breit")
                if "steg" in o:
                    st = o["steg"]
                    if not (st["von"] < r1 - 0.2 and st["bis"] > r2 + 0.2 and 0 < st["l"] < b - st["breite"]):
                        fehler.append(f"{wer}: der Steg reicht über die Rinne, an beiden Ufern 0,2 auf")
            elif "steg" in o and "see" not in o:
                fehler.append(f"{wer}: ein Steg braucht eine Rinne oder einen See")
            for feldname in ("weg", "strasse"):
                if feldname in o:
                    w = o[feldname]
                    if not (0 < w["r"] - w["breite"] / 2 and w["r"] + w["breite"] / 2 < a and 0 <= w["von"] < w["bis"] <= b):
                        fehler.append(f"{wer}: {feldname} liegt nicht auf der Platte")
            for n, (r0, l0, a0, b0) in enumerate(o.get("felder", [])):
                if not (0 <= r0 and r0 + a0 <= a and 0 <= l0 and l0 + b0 <= b and min(a0, b0) >= 1):
                    fehler.append(f"{wer}: Feld {n} liegt nicht auf der Platte oder ist kleiner als 1 × 1")
                if "rinne" in o and r0 < o["rinne"][1] and o["rinne"][0] < r0 + a0:
                    fehler.append(f"{wer}: Feld {n} liegt in der Rinne")
            fehler += pruefe_quartier(wer, o)
        ids = set()
        hinten_ = [x["id"] for x in o.get("dinge", []) if "hinten" in x]
        if hinten_ and (len(hinten_) > 1 or any(k in o for k in ("rinne", "see", "schlucht", "becken"))):
            fehler.append(f"{wer}: „hinten“ trägt höchstens ein Bau, nicht neben Wasser oder Schlucht")
        for x in o.get("dinge", []):
            if x.get("hinten", True) is not True:
                fehler.append(f"{wer}: Ding {x['id']}: hinten ist true oder entfällt")
            if x["id"] in ids:
                fehler.append(f"{wer}: Ding {x['id']} doppelt")
            ids.add(x["id"])
            if x["ding"] not in dinge:
                fehler.append(f"{wer}: unbekanntes Ding {x['ding']}")
            if x.get("blick", "rechts") not in ("rechts", "links"):
                fehler.append(f"{wer}: Ding {x['id']} mit Blick „{x['blick']}“ (rechts, links)")
    return fehler


def pruefe_senken(wer, o):
    """See, Schlucht, Gleis, Becken, Wege und Laufbahn liegen auf der Platte."""
    a, b = o["platte"]
    fehler = []
    if len([k for k in (*SENKEN, "becken") if k in o]) > 1:
        fehler.append(f"{wer}: höchstens eines von {', '.join(SENKEN)}, becken")
    if "see" in o:
        x = o["see"]
        if set(x) - {"von", "tiefe"} or not 2 <= x["von"] <= a - 1.5 or not 4 <= x.get("tiefe", TIEF) <= SCHLUCHT_T:
            fehler.append(f"{wer}: see ist {{von: 2 bis {a - 1.5:g}, tiefe: 4 bis {SCHLUCHT_T:g}}}")
        if "steg" in o:
            st = o["steg"]
            if not (st["von"] < x["von"] - 0.2 and x["von"] + 1 < st["bis"] < a and 0 < st["l"] < b - st["breite"]):
                fehler.append(f"{wer}: der Steg liegt 0,2 am Ufer auf und endet im Wasser")
    if "schlucht" in o and not (1.5 <= o["schlucht"][0] < o["schlucht"][1] <= a - 1.5 and o["schlucht"][1] - o["schlucht"][0] <= 3.6):
        fehler.append(f"{wer}: die Schlucht lässt an beiden Kanten 1,5 Boden und ist höchstens 3,6 breit (Brücke)")
    if "gleis" in o and not (0.5 <= o["gleis"][0] < o["gleis"][1] <= a - 1.5):
        fehler.append(f"{wer}: das Gleis liegt nicht auf der Platte oder lässt keinen Bahnsteig")
    if "becken" in o:
        r, l, a0, b0 = o["becken"]
        if not (1 <= r and r + a0 <= a - 0.5 and 1 <= l and l + b0 <= b - 0.5 and min(a0, b0) >= 1.5):
            fehler.append(f"{wer}: um das Becken bleibt ein Rand (hinten 1, vorn 0,5)")
    for n, w in enumerate(o.get("wege", [])):
        if set(w) != {"punkte", "breite"} or len(w["punkte"]) < 2 or any(not (0 <= r <= a and 0 <= l <= b) for r, l in w["punkte"]):
            fehler.append(f"{wer}: Weg {n} ist {{punkte: [[r, l], …] auf der Platte, breite}}")
    if "bahn" in o:
        x = o["bahn"]
        if set(x) != {"l", "spuren", "start"} or not (0 <= x["l"][0] < x["l"][1] <= b) or not 0 < x["start"] < a or not 2 <= x["spuren"] <= 6:
            fehler.append(f"{wer}: bahn ist {{l: [von, bis], spuren: 2 bis 6, start: r}}")
    return fehler


def pruefe_quartier(wer, o):
    """Straßennetz und Parks liegen auf der Platte, die Straßen mit Abstand zueinander, die
    Parks neben den Straßen."""
    a, b = o["platte"]
    fehler, baender = [], []
    if "netz" in o:
        n = o["netz"]
        if set(n) != {"laengs", "quer", "breite"} or not n["laengs"] or not n["quer"]:
            return [f"{wer}: netz ist {{laengs: [r …], quer: [l …], breite}}, je mindestens eine Straße"]
        w = n["breite"] / 2
        for feldname, ende in (("laengs", a), ("quer", b)):
            xs = n[feldname]
            if any(y - x < 2 * n["breite"] for x, y in zip([-w] + xs, xs + [ende + w])):
                fehler.append(f"{wer}: netz {feldname}: aufsteigend, zwischen zwei Straßen und zum Rand "
                              f"mindestens eine Straßenbreite")
        baender = [(x - w, 0, x + w, b) for x in n["laengs"]] + [(0, x - w, a, x + w) for x in n["quer"]]
        if any(k in o for k in ("strasse", "weg", "rinne")):
            fehler.append(f"{wer}: neben einem Straßennetz gibt es keine einzelne Straße, keinen Weg und keine Rinne")
    for n, (r, l, a0, b0) in enumerate(o.get("parks", [])):
        if not (0 <= r and r + a0 <= a and 0 <= l and l + b0 <= b and min(a0, b0) >= 1.5):
            fehler.append(f"{wer}: Park {n} liegt nicht auf der Platte oder ist kleiner als 1,5 × 1,5")
        if any(r < r1 and r0 < r + a0 and l < l1 and l0 < l + b0 for r0, l0, r1, l1 in baender):
            fehler.append(f"{wer}: Park {n} liegt auf einer Straße")
    return fehler


def pruefe_schalter(wer, o):
    """Jeder Raum hat einen Lichtschalter neben einer Tür, in der Wand und über keiner Öffnung."""
    x = o.get("schalter")
    if not isinstance(x, dict) or set(x) != {"wand", "von", "unten"} or x["wand"] not in ("links", "rechts"):
        return [f"{wer}: schalter ist {{wand: links oder rechts, von, unten}} (Lichtschalter neben der Tür)"]
    a, b = o["platte"]
    laenge = a if x["wand"] == "rechts" else b
    u0, u1, z0, z1 = x["von"], x["von"] + SCHALTER_B, x["unten"], x["unten"] + SCHALTER_H
    g = lambda v: f"{v:g}".replace(".", ",")
    fehler = []
    if not (WAND_T + 0.1 <= u0 and u1 <= laenge - 0.1 and 0 < z0 and z1 <= wand_h(o) - 10):
        fehler.append(f"{wer}: der Schalter liegt nicht in der Wand")
    neben = False
    for x2 in o.get("oeffnungen", []):
        if x2["wand"] != x["wand"]:
            continue
        abstand = round(max(x2["von"] - u1, u0 - x2["bis"]), 6)
        if abstand < SCHALTER_TUER[0] and z0 < x2["oben"] and x2.get("unten", 0) < z1:
            fehler.append(f"{wer}: der Schalter liegt über einer Öffnung (mindestens {g(SCHALTER_TUER[0])} Wand dazwischen)")
        if x2["art"] == "tuer" and SCHALTER_TUER[0] <= abstand <= SCHALTER_TUER[1]:
            neben = True
    if not neben:
        fehler.append(f"{wer}: der Schalter sitzt neben einer Tür ({g(SCHALTER_TUER[0])} bis {g(SCHALTER_TUER[1])} daneben)")
    return fehler


# ── Raum ────────────────────────────────────────────────────────────────────
def raum(o, st, s):
    """Zwei Rückwände auf der Platte: links (Ebene r = T, zeigt nach rechts, Papier wie der Boden), rechts
    (Ebene l = T, zeigt nach links, Punktraster wie jede linke Seitenfläche). Flächen ohne
    Umriss, darüber die Kanten; die Wandstärke zeigt sich oben als Kante."""
    a, b = o["platte"]
    if o.get("fels"):
        return fels_wand(o, st, s)
    T, H = WAND_T, wand_h(o)
    A = lambda r, l, z: ip(r, l, z, s)
    out = [poly([A(T, T, 0), A(T, b, 0), A(T, b, H), A(T, T, H)], RASTER if st == "dunkel" else BODEN),
           poly([A(T, T, 0), A(a, T, 0), A(a, T, H), A(T, T, H)], RASTER if st == "dunkel" else LICHT),
           poly([A(0, b, 0), A(T, b, 0), A(T, b, H), A(0, b, H)], RASTER),
           poly([A(a, 0, 0), A(a, T, 0), A(a, T, H), A(a, 0, H)], FL),
           poly([A(0, 0, H), A(a, 0, H), A(a, T, H), A(T, T, H), A(T, b, H), A(0, b, H)], FL)]
    for n, x in enumerate(o.get("oeffnungen", [])):
        out.append(oeffnung(x, n, st, s))
    um = [A(0, 0, H), A(a, 0, H), A(a, 0, 0), A(a, T, 0), A(T, T, 0), A(T, b, 0), A(0, b, 0), A(0, b, H)]
    out.append(poly(um, "none", KANTE))
    out.append(linie([A(a, T, 0), A(a, T, H), A(T, T, H), A(T, b, H), A(T, b, 0)], KANTE))
    out.append(linie([A(T, T, H), A(T, T, 0)], KANTE))
    return "".join(out)


def fels_wand(o, st, s):
    """Höhle: zwei Rückwände aus Fels, oben gezackt, hinten der schwarze Gang; Zacken als Linien."""
    a, b = o["platte"]
    T, H = WAND_T, wand_h(o)
    A = lambda r, l, z: ip(r, l, z, s)
    zack = [(0, 0), (0.09, -9), (0.2, 3), (0.31, -13), (0.44, -4), (0.56, -17), (0.68, -6), (0.8, -22), (0.9, -12), (1, -30)]
    links = [A(T, T + (b - T) * u, H + dz) for u, dz in zack]
    rechts = [A(T + (a - T) * (1 - (1 - u)), T, H + dz * 1.1) for u, dz in zack]
    dunkel = st == "dunkel"
    out = [poly([A(T, T, 0), A(T, b, 0)] + links[::-1], RASTER if dunkel else BODEN),
           poly([A(T, T, 0), A(a, T, 0)] + rechts[::-1], RASTER if dunkel else LICHT)]
    # der Gang: ein schwarzes Loch in der linken Wand, dahinter ist nichts
    m = 0.55 * b
    out.append(poly([A(T, m + u, z) for u, z in ((-1.0, 0), (-1.1, 38), (-0.7, 60), (-0.1, 70), (0.6, 62), (1.0, 40), (0.95, 0))], INK))
    for v, z, dv, dz in ((0.12, 62, 0.05, -16), (0.2, 24, 0.05, 14), (0.84, 50, -0.04, -18), (0.9, 20, 0.04, 12)):
        out.append(linie([A(T, T + (b - T) * v, z), A(T, T + (b - T) * (v + dv), z + dz * 0.4), A(T, T + (b - T) * (v + dv * 0.6), z + dz)], HAAR))
    # Tropfsteine an der Kante der rechten Wand: Zacken in Papier, geschlossen
    for v, z, h in ((0.3, 70, 20), (0.62, 58, 26)):
        r = T + (a - T) * v
        out.append(poly([A(r, T, z), A(r + 0.5, T, z - 2), A(r + 0.28, T, z - h)], FL, FEIN))
    out.append(linie([A(T, b, 0)] + links[::-1] + rechts[1:] + [A(a, T, 0), A(T, T, 0), A(T, b, 0)], KANTE))
    out.append(linie([A(T, T, H), A(T, T, 0)], KANTE))
    return "".join(out)


def oeffnung(x, n, st, s):
    """Fenster mit Laibung und Brüstung, auf die innere Öffnung beschnitten: in der
    gerasterten Wand ist das Fenster ein Loch, auf dem Raster selbst steht keine Linie.
    Tür: Blatt in der inneren Ebene, Zarge als Kante, zwei Füllungen, Drücker."""
    T = WAND_T
    u0, u1, z0, z1 = x["von"], x["bis"], x.get("unten", 0), x["oben"]
    if x["wand"] == "rechts":           # Ebene l: u läuft entlang r; t: 0 außen … T innen
        Q = lambda u, t, z: ip(u, t, z, s)
    else:                               # Ebene r: u läuft entlang l
        Q = lambda u, t, z: ip(t, u, z, s)
    aussen = [Q(u0, 0, z0), Q(u1, 0, z0), Q(u1, 0, z1), Q(u0, 0, z1)]
    innen = [Q(u0, T, z0), Q(u1, T, z0), Q(u1, T, z1), Q(u0, T, z1)]
    out = []
    if x["art"] == "fenster":
        m = s / S0
        um, zm = (u0 + u1) / 2, (z0 + z1) / 2
        sprossen = [[Q(um, 0, z0), Q(um, 0, z1)], [Q(u0, 0, zm), Q(u1, 0, zm)]]
        drin = glas(aussen, sprossen, st, f"{x['wand']}{n}", n, m)
        if x["wand"] == "rechts":       # sichtbar: die Seite bei u0 (zeigt nach rechts, weiß)
            seite = [Q(u0, 0, z0), Q(u0, T, z0), Q(u0, T, z1), Q(u0, 0, z1)]
            drin.append(poly(seite, FL, FEIN))
        else:                           # sichtbar: die Seite bei u1 (zeigt nach links, Raster)
            seite = [Q(u1, 0, z0), Q(u1, T, z0), Q(u1, T, z1), Q(u1, 0, z1)]
            drin.append(poly(seite, RASTER) + poly(seite, "none", FEIN))
        drin.append(poly([Q(u0, 0, z0), Q(u1, 0, z0), Q(u1, T, z0), Q(u0, T, z0)], FL, FEIN))
        cid = f"@@ids@@-oe{x['wand']}{n}"
        out.append(f'<clipPath id="{cid}"><polygon points="{P(innen)}"/></clipPath>'
                   f'<g clip-path="url(#{cid})">{"".join(drin)}</g>')
        out.append(poly(innen, "none", KANTE))
    else:
        # im Dunkeln liegt das Türblatt im Raster; darauf steht keine Linie: Füllungen und Drücker weiß
        dunkel = st == "dunkel"
        strich = FL if dunkel else INK
        out.append(poly(innen, RASTER if dunkel else FL))
        rand = 0.12
        fl = lambda u, z: Q(u, T, z)
        for za, zb in ((8, 0.46 * z1), (0.54 * z1, z1 - 8)):
            out.append(poly([fl(u0 + rand, za), fl(u1 - rand, za), fl(u1 - rand, zb), fl(u0 + rand, zb)], "none", HAAR,
                            farbe=strich))
        gu, dg = (u1 - 0.16, -0.14) if x["wand"] == "rechts" else (u0 + 0.16, 0.14)
        out.append(linie([fl(gu, 0.5 * z1), fl(gu + dg, 0.5 * z1)], KANTE, cap="square", farbe=strich))
        out.append(linie([Q(u0, T, 0), Q(u0, T, z1), Q(u1, T, z1), Q(u1, T, 0)], KANTE))
    return "".join(out)


SPROSSEN_WEISS = ("abend", "nacht")   # Glas im Punktraster oder in Tinte: die Sprossen sind weiß, ohne Umriss


def glas(aussen, sprossen, st, kenn, n, m):
    """Glas eines Fensters in der Stimmung: Tag Papier; Abend Punktraster; Regen schräge
    Haarlinien; Nacht Tinte mit weißen Sternpunkten; Schnee Flocken; Nebel lichtes Raster;
    dunkel Papier wie am Tag (Licht aus, draußen ist es hell).
    Auf Raster und Tinte steht keine Linie: dort sind die Sprossen weiß."""
    fuellung = {"abend": RASTER, "nacht": INK, "nebel": LICHT}.get(st, PAPIER)
    drin = [poly(aussen, fuellung)]
    if st == "regen":
        drin.append(regen_im_glas(aussen, f"@@ids@@-rg{kenn}", m))
    if st == "nacht":
        drin.append(streu(aussen, f"@@ids@@-ng{kenn}", lambda x, y: stern(x, y, m), 34 * m, n + 5))
    if st == "schnee":
        drin.append(streu(aussen, f"@@ids@@-sg{kenn}", lambda x, y: flocke(x, y, m), 22 * m, n + 9))
    hell = st not in SPROSSEN_WEISS
    drin += [linie(p, FEIN if hell else KANTE, farbe=INK if hell else FL) for p in sprossen]
    if hell:
        drin.append(poly(aussen, "none", FEIN))
    return drin


def stern(x, y, m):
    """Sternpunkt im Glas der Nacht: ein weißes Quadrat von 5 px."""
    a = 2.5 * m
    return f'<rect x="{f(x - a)}" y="{f(y - a)}" width="{f(2 * a)}" height="{f(2 * a)}" fill="{FL}"/>'


def flocke(x, y, m):
    """Schneeflocke: ein Kreuz aus Haarlinien, 5 px breit."""
    a = 2.6 * m
    return linie([(x - a, y), (x + a, y)]) + linie([(x, y - a), (x, y + a)])


def streu(pts, cid, zeichen, abstand, seed):
    """Zeichen locker verteilt in einem Vieleck, etwa im Abstand `abstand`, jede zweite Zeile
    versetzt; die Lage ist zufällig, aber fest (seed), und wird auf das Vieleck beschnitten."""
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    rnd = random.Random(seed)
    out, y, k = [], min(ys) + abstand / 2, 0
    while y < max(ys):
        x = min(xs) + (k % 2) * abstand / 2 + rnd.uniform(0, abstand / 3)
        while x < max(xs):
            out.append(zeichen(x + rnd.uniform(-abstand / 4, abstand / 4), y + rnd.uniform(-abstand / 4, abstand / 4)))
            x += abstand
        y += abstand * 0.8
        k += 1
    return (f'<clipPath id="{cid}"><polygon points="{P(pts)}"/></clipPath>'
            f'<g clip-path="url(#{cid})">{"".join(out)}</g>')


def regen_im_glas(pts, cid, m=1.0):
    """Schräge Haarlinien im Glas, beschnitten auf die Scheibe; m: Maß der Welt (Fahrt)."""
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    rnd = random.Random(int(xs[0] * 7 + ys[0]))
    striche, x = [], min(xs) + 2 * m
    while x < max(xs) + 6 * m:
        y = min(ys) - 30 * m + rnd.uniform(0, 26) * m
        while y < max(ys):
            striche.append(linie([(x, y), (x - 5 * m, y + 14 * m)], HAAR))
            y += (30 + rnd.uniform(-4, 4)) * m
        x += 11 * m
    return (f'<clipPath id="{cid}"><polygon points="{P(pts)}"/></clipPath>'
            f'<g clip-path="url(#{cid})">{"".join(striche)}</g>')


def lichtflecke(o, s):
    """Licht aus („dunkel“): das Licht jedes Fensters fällt als Fleck in Papier auf den Boden im
    Raster, ohne Umriss. Jede Ecke des Fensters fällt entlang des Lichts auf z = 0 (LICHT_FALL,
    LICHT_SCHRAEG); beschnitten auf den Boden zwischen den Wänden. Dinge und Figuren stehen darüber."""
    a, b = o["platte"]
    T = WAND_T
    out = []
    for x in o.get("oeffnungen", []):
        if x["art"] != "fenster":
            continue
        u0, u1, z0, z1 = x["von"], x["bis"], x.get("unten", 0), x["oben"]

        def auf(u, z):
            t = z / LICHT_FALL
            if x["wand"] == "rechts":
                return ip(u + LICHT_SCHRAEG * t, T + t, 0, s)
            return ip(T + t, u + LICHT_SCHRAEG * t, 0, s)
        out.append(poly([auf(u0, z0), auf(u1, z0), auf(u1, z1), auf(u0, z1)], PAPIER))
    boden = [ip(T, T, 0, s), ip(a, T, 0, s), ip(a, b, 0, s), ip(T, b, 0, s)]
    cid = "@@ids@@-lichtfleck"
    return (f'<clipPath id="{cid}"><polygon points="{P(boden)}"/></clipPath>'
            f'<g clip-path="url(#{cid})">{"".join(out)}</g>')


def schalter(o, s, an):
    """Lichtschalter neben der Tür, wahlweise in einer Szene („schalter“, ORTE.md): Platte in Weiß
    mit Linie, die Wippe ein Quadrat in Tinte ohne Umriss, oben heißt Licht an, unten aus. Er liegt
    auf der inneren Ebene der Wand und bleibt im Dunkeln weiß wie die Dinge."""
    x, T = o["schalter"], WAND_T
    if x["wand"] == "rechts":           # Ebene l = T, u läuft entlang r
        Q = lambda u, z: ip(u, T, z, s)
    else:                               # Ebene r = T, u läuft entlang l
        Q = lambda u, z: ip(T, u, z, s)
    u0, u1, z0, z1 = x["von"], x["von"] + SCHALTER_B, x["unten"], x["unten"] + SCHALTER_H
    du, dz = SCHALTER_RAND
    zm = (z0 + z1) / 2
    w0, w1 = (zm + 1, z1 - dz) if an else (z0 + dz, zm - 1)
    return (poly([Q(u0, z0), Q(u1, z0), Q(u1, z1), Q(u0, z1)], FL, FEIN)
            + poly([Q(u0 + du, w0), Q(u1 - du, w0), Q(u1 - du, w1), Q(u0 + du, w1)], INK))


def teppich(t, s, st="tag"):
    """Ein Teppich: flaches Blatt im lichten Punktraster (weiß, Punkte im doppelten Abstand),
    mit Rand, innen eine Haarlinie. So trennt er sich als Zone vom Papierboden, ohne dass
    das Punktraster der dunklen Seiten seine Bedeutung verliert (entschieden am 21. 12. 2026,
    Musterbogen Raster als Material)."""
    r, l, a, b = t
    A = lambda rr, ll: ip(rr, ll, 0, s)
    i = 0.22
    if st == "dunkel":          # im Raster des Bodens bleibt vom Teppich nur die innere Linie, weiß
        return poly([A(r + i, l + i), A(r + a - i, l + i), A(r + a - i, l + b - i), A(r + i, l + b - i)], "none", HAAR,
                    farbe=FL)
    return (poly([A(r, l), A(r + a, l), A(r + a, l + b), A(r, l + b)], LICHT, FEIN)
            + poly([A(r + i, l + i), A(r + a - i, l + i), A(r + a - i, l + b - i), A(r + i, l + b - i)], "none", HAAR))


# ── Böden ───────────────────────────────────────────────────────────────────
def boden(art, a, b, s, r0=0.0, l0=0.0, frei=None, wind=None):
    """Muster auf der Deckfläche statt der Bodenpunkte; r0, l0: wo die Wände stehen; wind
    (build-kamera.py): Stärke der Böe an einem Punkt (x, y) im Bild, das Gras neigt sich."""
    A = lambda r, l: ip(r, l, 0, s)
    out = []
    if art == "dielen":
        n = math.ceil((b - l0) / 0.5 - 1e-9)
        for k in range(1, n):
            out.append(linie([A(r0, l0 + 0.5 * k), A(a, l0 + 0.5 * k)]))
        for k in range(n):
            l, r = l0 + 0.5 * k, r0 + (k % 4) * 0.5 + 0.6
            while r < a - 0.2:
                out.append(linie([A(r, l), A(r, min(l + 0.5, b))]))
                r += 2.0
    elif art == "fliesen":
        out += [linie([A(r, l0), A(r, b)]) for r in range(1, int(a)) if r > r0]
        out += [linie([A(r0, l), A(a, l)]) for l in range(1, int(b)) if l > l0]
    elif art == "estrich":
        out += [linie([A(r, l0), A(r, b)]) for r in range(2, int(a), 2) if r > r0]
        out += [linie([A(r0, l), A(a, l)]) for l in range(2, int(b), 2) if l > l0]
    elif art == "pflaster":
        rnd = random.Random(5)
        k, l = 0, l0 + 0.5
        while l < b - 0.05:
            r, seg = r0, None
            while r <= a + 1e-9:
                ok = (frei is None or frei(r, l)) and r < a - 1e-9
                if ok and seg is None:
                    seg = r
                if (not ok or r + 0.25 > a + 1e-9) and seg is not None:
                    ende = min(r if not ok else a, a)
                    out.append(linie([A(seg, l), A(ende, l)]))
                    seg = None
                r += 0.25
            k += 1
            l += 0.5
        for k in range(int((b - l0) / 0.5)):
            l = l0 + 0.5 * k
            r = r0 + 0.5 * (k % 2) + 0.5 + rnd.uniform(-0.05, 0.05)
            while r < a - 0.1:
                if frei is None or frei(r, l + 0.25):
                    out.append(linie([A(r, l), A(r, l + 0.5)]))
                r += 1.0
    elif art == "sand":
        rnd = random.Random(9)
        r = r0 + 0.3
        while r < a - 0.15:
            l = l0 + 0.25 + rnd.uniform(0, 0.5)
            while l < b - 0.15:
                rr = r + rnd.uniform(-0.18, 0.18)
                if frei is None or frei(rr, l):
                    x, y = A(rr, l)
                    out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(1.3 * s / S0)}" fill="{INK}"/>')
                l += 0.75 + rnd.uniform(-0.2, 0.3)
            r += 0.5
    elif art == "wiese":
        rnd = random.Random(7)
        r = r0 + 0.35
        while r < a - 0.2:
            l = l0 + 0.3 + rnd.uniform(0, 0.4)
            while l < b - 0.2:
                rr = r + rnd.uniform(-0.15, 0.15)
                if frei is None or frei(rr, l):
                    out.append(bueschel(*A(rr, l), rnd, s / S0, wind))
                l += 1.1 + rnd.uniform(-0.2, 0.3)
            r += 0.85
    return "".join(out)


def bueschel(x, y, rnd, m=1.0, wind=None):
    """Ein Grasbüschel: drei kurze Haarlinien aus einem Punkt; m: Maß der Welt (Fahrt).
    Im Wind neigen sich die drei Spitzen nach rechts, bei voller Böe um WIND_GRAS · m."""
    h = (9 + rnd.uniform(-1.5, 2)) * m
    if wind is None:
        return linie([(x - 4 * m, y - h * 0.75), (x - m, y), (x + 0.5 * m, y - h), (x + 1.5 * m, y),
                      (x + 5 * m, y - h * 0.7)])
    dx = WIND_GRAS * m * wind(x, y)
    return linie([(x - 4 * m + dx, y - h * 0.75), (x - m, y), (x + 0.5 * m + dx, y - h), (x + 1.5 * m, y),
                  (x + 5 * m + dx, y - h * 0.7)])


def weg(w, s):
    """Feldweg entlang l: Band in Papier, Ränder gestrichelt."""
    r, b2 = w["r"], w["breite"] / 2
    e1 = [ip(r - b2, w["bis"], 0, s), ip(r - b2, w["von"], 0, s)]
    e2 = [ip(r + b2, w["bis"], 0, s), ip(r + b2, w["von"], 0, s)]
    d = f"{f(10 * s / S0)} {f(8 * s / S0)}"
    return poly([e1[0], e1[1], e2[1], e2[0]], BODEN) + linie(e1, FEIN, dash=d) + linie(e2, FEIN, dash=d)


def wege_form(o):
    """Alle Wege eines Orts als eine Fläche (shapely) in Einheiten der Bühne."""
    from shapely.geometry import LineString, box
    from shapely.ops import unary_union
    a, b = o["platte"]

    def ueber(p, q):
        """Ein Ende am Rand der Platte läuft darüber hinaus, damit der Weg nicht vor ihm endet."""
        if 0 < p[0] < a and 0 < p[1] < b:
            return p
        k = 2 / math.hypot(p[0] - q[0], p[1] - q[1])
        return [p[0] + (p[0] - q[0]) * k, p[1] + (p[1] - q[1]) * k]

    def linie_(w):
        ps = w["punkte"]
        return LineString([ueber(ps[0], ps[1])] + ps[1:-1] + [ueber(ps[-1], ps[-2])])
    return unary_union([linie_(w).buffer(w["breite"] / 2, cap_style=2, join_style=2)
                        for w in o["wege"]]).intersection(box(0, 0, a, b))


def wege(o, s):
    """Wege in beliebiger Richtung, auch mit Knick und Gabelung: eine Fläche in Papier, der Rand
    gestrichelt wie beim Feldweg, an Kreuzungen offen und nicht am Rand der Platte."""
    from shapely.geometry import box
    from shapely.ops import linemerge
    a, b = o["platte"]
    g = wege_form(o)
    d = f"{f(10 * s / S0)} {f(8 * s / S0)}"
    out = []
    for fl in getattr(g, "geoms", [g]):
        out.append(poly([ip(r, l, 0, s) for r, l in fl.exterior.coords[:-1]], BODEN))
        rand = fl.boundary.intersection(box(0.01, 0.01, a - 0.01, b - 0.01))
        rand = linemerge(rand) if rand.geom_type == "MultiLineString" else rand
        for x in getattr(rand, "geoms", [rand]):
            out.append(linie([ip(r, l, 0, s) for r, l in x.coords], FEIN, dash=d))
    return "".join(out)


def bahn(o, s):
    """Laufbahn entlang r, gelaufen wird nach rechts vorn: Spuren in Haarlinien, außen Linien,
    quer die Startlinie als Balken in Tinte."""
    x, a = o["bahn"], o["platte"][0]
    l0, l1 = x["l"]
    out = [poly([ip(0, l0, 0, s), ip(a, l0, 0, s), ip(a, l1, 0, s), ip(0, l1, 0, s)], BODEN)]
    for k in range(x["spuren"] + 1):
        l = l0 + (l1 - l0) * k / x["spuren"]
        out.append(linie([ip(0, l, 0, s), ip(a, l, 0, s)], FEIN if k in (0, x["spuren"]) else HAAR))
    r0, r1 = x["start"] - 0.08, x["start"] + 0.08
    out.append(poly([ip(r0, l0, 0, s), ip(r1, l0, 0, s), ip(r1, l1, 0, s), ip(r0, l1, 0, s)], INK))
    return "".join(out)


def strasse(w, s):
    """Straße entlang l: Band in Papier, Bordsteinkanten durchgezogen, Mitte gestrichelt."""
    r, b2 = w["r"], w["breite"] / 2
    e1 = [ip(r - b2, w["bis"], 0, s), ip(r - b2, w["von"], 0, s)]
    e2 = [ip(r + b2, w["bis"], 0, s), ip(r + b2, w["von"], 0, s)]
    mitte = [ip(r, w["bis"], 0, s), ip(r, w["von"], 0, s)]
    d = f"{f(22 * s / S0)} {f(16 * s / S0)}"
    return (poly([e1[0], e1[1], e2[1], e2[0]], BODEN) + linie(e1, FEIN) + linie(e2, FEIN)
            + linie(mitte, FEIN, dash=d))


def feld(p, s):
    """Acker: Fläche in Papier mit Rand, Furchen als Haarlinien entlang l."""
    r, l, a, b = p
    A = lambda rr, ll: ip(rr, ll, 0, s)
    out = [poly([A(r, l), A(r + a, l), A(r + a, l + b), A(r, l + b)], BODEN, FEIN)]
    rr = r + 0.3
    while rr < r + a - 0.15:
        out.append(linie([A(rr, l + 0.12), A(rr, l + b - 0.12)]))
        rr += 0.3
    return "".join(out)


def netz(o, s):
    """Straßennetz des Quartiers: Bänder entlang l („laengs“, bei r) und entlang r („quer“,
    bei l); die Bordsteine sind an den Kreuzungen offen, die Mitte ist gestrichelt."""
    a, b = o["platte"]
    n = o["netz"]
    w = n["breite"] / 2
    out = []

    def frei(bis, quer):
        """Strecken zwischen 0 und bis ohne die Bänder, die kreuzen."""
        p, r = 0, []
        for q in quer:
            r.append((p, q - w))
            p = q + w
        return r + [(p, bis)]

    d = f"{f(12 * s / S0)} {f(10 * s / S0)}"
    for r in n["laengs"]:
        for x0, x1 in frei(b, n["quer"]):
            for v in (r - w, r + w):
                out.append(linie([ip(v, x0, 0, s), ip(v, x1, 0, s)], FEIN))
            out.append(linie([ip(r, x0 + 0.1, 0, s), ip(r, x1 - 0.1, 0, s)], HAAR, dash=d))
    for l in n["quer"]:
        for x0, x1 in frei(a, n["laengs"]):
            for v in (l - w, l + w):
                out.append(linie([ip(x0, v, 0, s), ip(x1, v, 0, s)], FEIN))
            out.append(linie([ip(x0 + 0.1, l, 0, s), ip(x1 - 0.1, l, 0, s)], HAAR, dash=d))
    return "".join(out)


def park(p, s, st, wind=None):
    """Park: Fläche mit Rand, darin Gras (nicht im Schnee) und ein Weg quer hindurch."""
    r, l, a, b = p
    A = lambda u, v: ip(r + u, l + v, 0, s)
    out = [poly([A(0, 0), A(a, 0), A(a, b), A(0, b)], BODEN, FEIN)]
    m, d = b / 2, 0.16
    for v in (m - d, m + d):
        out.append(linie([A(0, v), A(a, v)], HAAR))
    if st != "schnee":
        rnd = random.Random(4)
        for i in range(int(a / 0.6)):
            for v in (0.35, m - 0.4, m + 0.6, b - 0.2):
                out.append(bueschel(*A(0.3 + 0.6 * i + rnd.uniform(-0.08, 0.08), v), rnd, 0.8 * s / S0, wind))
    return "".join(out)


def pfuetze(p, s):
    """Pfütze: flache Fläche aus geraden Strecken, darin zwei kurze Linien."""
    r, l, a, b = p
    A = lambda u, v: ip(r + u * a, l + v * b, 0, s)
    rand = [(0.15, 0.0), (0.6, 0.05), (0.95, 0.3), (1.0, 0.7), (0.7, 1.0), (0.3, 0.95), (0.0, 0.65), (0.0, 0.25)]
    return (poly([A(u, v) for u, v in rand], BODEN, HAAR)
            + linie([A(0.3, 0.4), A(0.55, 0.4)]) + linie([A(0.45, 0.62), A(0.75, 0.62)]))


# ── Draußen ─────────────────────────────────────────────────────────────────
def huegel_reihe(o, reihe, seite):
    a, b = o["platte"]
    n = b if seite == "links" else a
    return [(u * n, z) for u, z in KULISSEN[o["kulisse"]][reihe][seite]]


def auf_reihe(pts, u):
    """Höhe einer Reihe an der Stelle u (bei einer senkrechten Kante die obere)."""
    return max(z0 + (z1 - z0) * (u - u0) / (u1 - u0) if u1 > u0 else max(z0, z1)
               for (u0, z0), (u1, z1) in zip(pts, pts[1:]) if u0 <= u <= u1)


def kante(seite, u, z, s):
    return ip(0, u, z, s) if seite == "links" else ip(u, 0, z, s)


def kulisse(o, s, st="tag", wind=None):
    """Hügel, Berge oder Häuser auf den beiden hinteren Ebenen der Platte, ohne Rahmen:
    hinten eine Reihe im Punktraster, davor eine weiße, gerade Strecken (Landschaft lebt
    nicht), rund sind nur die Kronen der Bäume darauf; Häuser haben Fenster unter ihren
    flachen Dächern. Sie reicht bis zur Unterkante der Platte, damit hinter einer Rinne
    Kulisse steht. Nachts liegen beide Reihen im Punktraster und die Fenster leuchten weiß;
    im Schnee trägt die ferne Reihe eine weiße Kappe; im Nebel steht die ferne Reihe nur im
    lichten Raster ohne Umriss, die nahe ist gestrichelt umrissen, Bäume und Fenster
    verschwinden. Im Wind (build-kamera.py) neigen sich die Bäume um ihren Fuß."""
    k_ = KULISSEN[o["kulisse"]]
    m = s / S0
    tief = hoehe(o) if "see" in o else 12
    out = []
    for reihe, fill in (("fern", RASTER), ("nah", FL)):
        if st == "nacht":
            fill = RASTER
        if st == "nebel" and reihe == "fern":
            fill = LICHT
        for seite in ("links", "rechts"):
            pts = huegel_reihe(o, reihe, seite)
            oben = [kante(seite, u, z, s) for u, z in pts]
            unten = [kante(seite, pts[-1][0], -tief, s), kante(seite, 0, -tief, s)]
            out.append(poly(oben + unten, fill))
            if st == "schnee" and reihe == "fern":
                out.append(poly(oben + [kante(seite, u, z - SCHNEE_KAPPE, s) for u, z in reversed(pts)], FL))
            if k_.get("kappe") and reihe == "fern" and st != "nebel":
                out += [schneekappe(p, seite, k_["kappe"], s) for p in zip(pts, pts[1:], pts[2:])]
            if st != "nebel":
                out.append(linie(oben, FEIN))
            elif reihe == "nah":
                out.append(linie(oben, FEIN, dash=f"{f(14 * m)} {f(10 * m)}"))
    if st == "nebel":
        return "".join(out)
    if k_.get("fenster"):
        out.append(fenster_der_kulisse(o, s))
    for seite, u in k_.get("baeume", []):
        pts = huegel_reihe(o, "nah", seite)
        u *= pts[-1][0]
        z = auf_reihe(pts, u)
        x, y = kante(seite, u, z - 2, s)
        k = 4.5 * s
        baum = (linie([(x, y), (x, y - 2.2 * k)], FEIN)
                + f'<ellipse cx="{f(x)}" cy="{f(y - 3.3 * k)}" rx="{f(1.5 * k)}" ry="{f(1.7 * k)}" '
                  f'fill="{FL}" stroke="{INK}" stroke-width="{FEIN}"/>')
        grad = D.WIND_GRAD * wind(x, y) if wind else 0.0
        out.append(f'<g transform="rotate({f(grad)} {f(x)} {f(y)})">{baum}</g>' if abs(grad) > 1e-4 else baum)
    return "".join(out)


def schneekappe(drei, seite, tief, s):
    """Weiße Kappe auf einem Gipfel, der nach beiden Seiten mindestens `tief` abfällt, unten gezackt."""
    (u0, z0), (u1, z1), (u2, z2) = drei
    if z1 - z0 < tief * 0.9 or z1 - z2 < tief * 0.9:
        return ""
    links = (u1 + (u0 - u1) * tief / (z1 - z0) * 0.9, z1 - tief * 0.9)
    rechts = (u1 + (u2 - u1) * tief / (z1 - z2) * 0.9, z1 - tief * 0.9)
    q = lambda t, dz: (links[0] + (rechts[0] - links[0]) * t, z1 - tief * 0.9 + dz)
    return poly([kante(seite, u, z, s) for u, z in ((u1, z1), rechts, q(0.72, 5), q(0.5, -4), q(0.28, 5), links)], FL, FEIN)


def fenster_der_kulisse(o, s):
    """Fenster in den flachen Dächern der nahen Reihe: kleine weiße Rechtecke mit
    Haarlinie, eine Reihe unter dem Dach, auf jeder Ebene im gleichen Abstand."""
    out = []
    for seite in ("links", "rechts"):
        pts = huegel_reihe(o, "nah", seite)
        for (u0, z0), (u1, z1) in zip(pts, pts[1:]):
            if z0 != z1 or u1 - u0 < 0.9 or z0 < 30:
                continue
            n = int((u1 - u0 - 0.2) / 0.7)
            rand = (u1 - u0 - n * 0.7 + 0.4) / 2
            for k in range(n):
                v = u0 + rand + 0.7 * k
                za, zb = z0 - 18, z0 - 8
                out.append(poly([kante(seite, v, za, s), kante(seite, v + 0.3, za, s),
                                 kante(seite, v + 0.3, zb, s), kante(seite, v, zb, s)], FL, HAAR))
    return "".join(out)


SONNE_R = 20         # Halbmesser der Abendsonne
MOND_R = 13          # Halbmesser des Monds
MOND_HOCH = 34       # der Mond steht so viel höher als die Abendsonne, ganz über der Kulisse
SCHNEE_KAPPE = 9     # Tiefe der weißen Kappe auf der fernen Reihe


def sonne_ort(o, s, hoch=0):
    seite, u, z = KULISSEN[o["kulisse"]]["sonne"]
    n = o["platte"][1] if seite == "links" else o["platte"][0]
    return kante(seite, u * n, z + hoch, s)


def mond(o, s):
    """Nacht draußen: ein weißer Mond an der Stelle der Abendsonne, höher, ganz frei."""
    x, y = sonne_ort(o, s, MOND_HOCH)
    return (f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(MOND_R * s)}" fill="{FL}" '
            f'stroke="{INK}" stroke-width="{FEIN}"/>')


def himmel_nacht(o, s):
    """Nachthimmel im lichten Punktraster über der Kulisse, seitlich so breit wie die Platte."""
    hl = himmel_linie(o, s)
    return poly([(hl[0][0], -9000), (hl[-1][0], -9000)] + hl[::-1], LICHT)


def sonne(o, s):
    """Abend draußen: eine weiße Sonne sinkt hinter die ferne Reihe (sie liegt davor im Bild,
    die Kulisse deckt ihre untere Hälfte). Rund, weil sie kein Ding ist; ohne Strahlen."""
    x, y = sonne_ort(o, s)
    return (f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(SONNE_R * s)}" fill="{FL}" '
            f'stroke="{INK}" stroke-width="{FEIN}"/>')


def himmel_linie(o, s):
    """Oberkante der fernen Reihe von links vorn über die Ecke nach rechts vorn."""
    links = [kante("links", u, z, s) for u, z in reversed(huegel_reihe(o, "fern", "links"))]
    rechts = [kante("rechts", u, z, s) for u, z in huegel_reihe(o, "fern", "rechts")][1:]
    return links + rechts


def wolke_mass(w, s):
    r, l, z, g = w
    x, y = ip(r, l, z, s)
    return x, y, s * g


def grat(hl, x):
    """y der fernen Reihe unter x; was darunter am Himmel stünde, verdeckt die Kulisse."""
    for (x0, y0), (x1, y1) in zip(hl, hl[1:]):
        if min(x0, x1) <= x <= max(x0, x1) and x0 != x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return max(p[1] for p in hl)


def am_himmel(hl, cid, inhalt):
    """Beschneidet auf den Himmel über der fernen Reihe."""
    himmel = [(-9000, -9000), (9000, -9000), (9000, hl[-1][1])] + hl[::-1] + [(-9000, hl[0][1])]
    return (f'<clipPath id="{cid}"><polygon points="{P(himmel)}"/></clipPath>'
            f'<g clip-path="url(#{cid})">{inhalt}</g>')


def wolke(x, y, k, boegen):
    """Eine Wolke, (x, y) ist die Mitte ihrer Unterkante."""
    d = f"M{f(x - sum(b[0] for b in boegen) / 2 * k)},{f(y)}" + "".join(f" a{f(r * k)},{f(r * k)} 0 0 1 {f(dx * k)},{f(dy * k)}" for dx, dy, r in boegen)
    return f'<path d="{d} Z" fill="{FL}" stroke="{INK}" stroke-width="{f(FEIN)}" stroke-linejoin="round"/>'


def wolken(o, s):
    return [wolke(x, y + 4 * k, k * WOLKE_K, WOLKEN[n % 2])
            for n, (x, y, k) in enumerate(wolke_mass(w, s) for w in KULISSEN[o["kulisse"]]["wolken"])]


def wolken_regen(o, s):
    """Wolken und Regen am Himmel: schräge Haarlinien unter den Wolken, nur über der Kulisse;
    am Boden zeigen Pfützen den Regen. Der Regen steht still (eine Stimmung, keine Bewegung)."""
    rnd = random.Random(3)
    striche = []
    hl = himmel_linie(o, s)
    m = s / S0                 # Regen gehört zur Welt: in einer Fahrt wächst er mit
    for w in KULISSEN[o["kulisse"]]["wolken"]:
        x, y, k = wolke_mass(w, s)
        xx = x - 16 * k
        while xx < x + 18 * k:
            yy = y + 4 * k + (8 + rnd.uniform(0, 24)) * m
            while yy < grat(hl, xx - 6 * m):
                striche.append(linie([(xx, yy), (xx - 6 * m, yy + 16 * m)]))
                yy += (34 + rnd.uniform(-6, 6)) * m
            xx += (14 + rnd.uniform(-3, 3)) * m
    return am_himmel(hl, "@@ids@@-himmel", "".join(striche)) + "".join(wolken(o, s))


def wolken_schnee(o, s):
    """Schnee wie Regen: dieselben Wolken, darunter Flocken bis zum Grat der fernen Reihe.
    Am Boden wächst kein Gras mehr; der Schnee steht still wie der Regen."""
    rnd = random.Random(3)
    flocken = []
    hl = himmel_linie(o, s)
    m = s / S0
    for w in KULISSEN[o["kulisse"]]["wolken"]:
        x, y, k = wolke_mass(w, s)
        xx = x - 17 * k
        while xx < x + 19 * k:
            yy = y + 4 * k + (10 + rnd.uniform(0, 20)) * m
            while yy < grat(hl, xx) - 4 * m:
                flocken.append(flocke(xx + rnd.uniform(-3, 3) * m, yy, m))
                yy += (24 + rnd.uniform(-5, 5)) * m
            xx += (15 + rnd.uniform(-3, 3)) * m
    return am_himmel(hl, "@@ids@@-schnee", "".join(flocken)) + "".join(wolken(o, s))


def platte_mit_rinne(o, h, s):
    """Platte mit einer Rinne entlang l; das Wasser liegt TIEF unter der Deckfläche, in Papier wie sie."""
    a, b = o["platte"]
    if "becken" in o:
        return quader(s, 0, 0, -h, a, b, h, oben=BODEN) + becken(o, s)
    x = senke(o)
    if x is None:
        return quader(s, 0, 0, -h, a, b, h, oben=BODEN)
    if x[3] != "rinne":
        return platte_mit_senke(o, x, h, s)
    r1, r2 = o["rinne"]
    return (quader(s, 0, 0, -h, r1, b, h, oben=BODEN) + quader(s, r1, 0, -h, r2 - r1, b, h - TIEF, oben=BODEN)
            + quader(s, r2, 0, -h, a - r2, b, h, oben=BODEN))


def moire(pts, s, name="see"):
    """Wasser als Fläche: zwei gleiche Punktraster, das zweite leicht gedreht und gedehnt, auf Weiß
    (VIDEO.md §4). Die Punkte gehören zur Welt, in einer Fahrt wachsen sie mit."""
    m, out = s / S0, [poly(pts, FL)]
    d = MOIRE["abstand"]
    for n, t in enumerate((f"scale({m:.4f})", f"rotate({MOIRE['dreh']}) scale({m * MOIRE['dehnung']:.4f})")):
        pid = f"@@ids@@-moire-{name}{n}"
        out.append(f'<pattern id="{pid}" width="{d}" height="{d}" patternUnits="userSpaceOnUse" patternTransform="{t}">'
                   f'<circle cx="{d / 2:g}" cy="{d / 2:g}" r="{MOIRE["r"]}" fill="{INK}"/></pattern>'
                   + poly(pts, f"url(#{pid})"))
    return "".join(out)


def platte_mit_senke(o, x, h, s):
    """Platte mit See, Schlucht oder Gleis: hinteres Land, die Senke, vorderes Land."""
    a, b = o["platte"]
    r1, r2, t, art = x
    A = lambda r, l, z: ip(r, l, z, s)
    out = [quader(s, 0, 0, -h, r1, b, h, oben=BODEN)]
    if t > 12:                              # Fels: Schichten in der hellen Wand der Kante
        rnd = random.Random(2)
        for k in range(1, int(t // 11) + 1):
            l = rnd.uniform(0.3, 1.2)
            while l < b - 0.5:
                bis = min(b - 0.2, l + rnd.uniform(0.5, 1.4))
                out.append(linie([A(r1, l, -11 * k + 2), A(r1, (l + bis) / 2, -11 * k - 1), A(r1, bis, -11 * k + 1)], HAAR))
                l = bis + rnd.uniform(0.6, 1.8)
    out.append(quader(s, r1, 0, -h, r2 - r1, b, h - t, oben=INK if art == "schlucht" else BODEN))
    grund_ = [A(r1, 0, -t), A(r2, 0, -t), A(r2, b, -t), A(r1, b, -t)]
    if art == "schlucht":
        out.append(poly([A(r1, 0, 0), A(r2, 0, 0), A(r2, 0, -t), A(r1, 0, -t)], INK))
    if art == "see":
        out += [moire(grund_, s), poly(grund_, "none", KANTE)]
    if art == "gleis":
        l = 0.35
        while l < b - 0.3:
            out.append(poly([A(r1 + 0.25, l, -t), A(r2 - 0.25, l, -t), A(r2 - 0.25, l + 0.24, -t), A(r1 + 0.25, l + 0.24, -t)], FL, HAAR))
            l += 0.75
        for r in (r1 + 0.55, r2 - 0.55):
            out.append(linie([A(r, 0, -t + 2), A(r, b, -t + 2)], KANTE))
    if r2 < a:
        out.append(quader(s, r2, 0, -h, a - r2, b, h, oben=BODEN))
    if art == "gleis":                      # weiße Kante des Bahnsteigs: eine Linie davor
        out.append(linie([A(r2 + 0.4, 0, 0), A(r2 + 0.4, b, 0)], FEIN))
    return "".join(out)


def becken(o, s):
    """Schwimmbecken: das Wasser liegt TIEF unter dem Rand, hinten sieht man die Wände, vorn läuft
    ein doppelter Rand; das Wasser ist ganz Moiré, ohne Linien darin."""
    r, l, a, b = o["becken"]
    A = lambda u, v, z: ip(r + u, l + v, z, s)
    oben_ = [A(0, 0, 0), A(a, 0, 0), A(a, b, 0), A(0, b, 0)]
    wasser_ = [A(0, 0, -TIEF), A(a, 0, -TIEF), A(a, b, -TIEF), A(0, b, -TIEF)]
    cid = "@@ids@@-becken"
    drin = (moire(wasser_, s, "becken") + poly([A(0, 0, 0), A(0, b, 0), A(0, b, -TIEF), A(0, 0, -TIEF)], FL, FEIN)
            + poly([A(0, 0, 0), A(a, 0, 0), A(a, 0, -TIEF), A(0, 0, -TIEF)], FL, FEIN))
    e = 0.3
    rand = [A(-e, -e, 0), A(a + e, -e, 0), A(a + e, b + e, 0), A(-e, b + e, 0)]
    return (poly(rand, BODEN, FEIN) + f'<clipPath id="{cid}"><polygon points="{P(oben_)}"/></clipPath>'
            f'<g clip-path="url(#{cid})">{drin}</g>' + poly(oben_, "none", KANTE))


def stroemung(o, s):
    """Strömung: kurze Haarlinien entlang l, versetzt."""
    r1, r2 = o["rinne"]
    b = o["platte"][1]
    rnd = random.Random(11)
    out, r, k = [], r1 + 0.3, 0
    while r < r2 - 0.2:
        l = 0.3 + (k % 2) * 0.6 + rnd.uniform(0, 0.2)
        while l < b - 0.4:
            out.append(linie([ip(r, l, -TIEF, s), ip(r, l + 0.55, -TIEF, s)]))
            l += 1.3
        r += 0.42
        k += 1
    return "".join(out)


def steg(st, s, tief=0):
    """Steg über die Rinne, bündig mit dem Ufer: Bohlen als flacher Quader, Geländer hinten; in
    einen See hinaus steht er vorn auf Pfosten (tief: so tief liegt das Wasser)."""
    r0, r1, l, br = st["von"], st["bis"], st["l"], st["breite"]
    out = [linie([ip(r, l + br - 0.05, -2, s), ip(r, l + br - 0.05, -tief - 3, s)], KANTE)
           for r in ((r1 - 0.12, (r0 + r1) / 2 + 0.3) if tief else ())]
    out += [quader(s, r0, l, -4, r1 - r0, br, 4, oben=BODEN)]
    for k in range(1, int((r1 - r0) / 0.3)):
        r = r0 + 0.3 * k
        out.append(linie([ip(r, l, 0, s), ip(r, l + br, 0, s)]))
    for r in (r0 + 0.1, (r0 + r1) / 2, r1 - 0.1):
        out.append(linie([ip(r, l + 0.06, 0, s), ip(r, l + 0.06, 26, s)], KANTE, cap="square"))
    out.append(linie([ip(r0 + 0.1, l + 0.06, 26, s), ip(r1 - 0.1, l + 0.06, 26, s)], KANTE, cap="square"))
    return "".join(out)


# ── Für build-kamera.py ─────────────────────────────────────────────────────
def hinten(o, st, h, s, mit_schalter=False, wind=None):
    """Alles, was hinter Dingen, Figuren und Wesen liegt: Platte, Boden, Wände oder Kulisse,
    Stimmung, in einem Raum auf Wunsch der Lichtschalter (an, außer bei „dunkel“). Koordinaten
    wie die Bühne in build-kamera.py (Ursprung: hintere Ecke). wind: draußen die Stärke der
    Böe an einem Punkt (x, y) im Bild (build-kamera.py, Leben im Hintergrund); Gras und
    Bäume der Kulisse neigen sich."""
    a, b = o["platte"]
    if o["art"] == "raum":
        if st == "dunkel":      # Licht aus: Boden im Raster, sein Muster sieht man nicht
            out = [quader(s, 0, 0, -h, a, b, h, oben=RASTER)]
        else:
            out = [quader(s, 0, 0, -h, a, b, h, oben=BODEN),
                   boden(o["boden"], a, b, s, WAND_T, WAND_T).replace(f'stroke-width="{f(HAAR)}"', 'stroke-width="1"')]
        if "teppich" in o:
            out.append(teppich(o["teppich"], s, st))
        if st == "dunkel":
            out.append(lichtflecke(o, s))
        out.append(raum(o, st, s))
        if mit_schalter:
            out.append(schalter(o, s, st != "dunkel"))
        return "".join(out)
    out = []
    if st == "regen":
        out.append(wolken_regen(o, s))
    if st == "schnee":
        out.append(wolken_schnee(o, s))
    if st == "abend":
        out.append(sonne(o, s))
    if st == "nacht":
        out += [himmel_nacht(o, s), mond(o, s)]
    out.append(kulisse(o, s, st, wind))
    out.append(platte_mit_rinne(o, h, s))

    wegflaeche = None
    if "wege" in o:
        from shapely.geometry import Point
        wegflaeche = wege_form(o).buffer(0.18)

    def frei(r, l):
        x = senke(o)
        if x and x[0] - 0.15 < r < x[1] + 0.15:
            return False
        if "becken" in o:
            r0, l0, a0, b0 = o["becken"]
            if r0 - 0.4 < r < r0 + a0 + 0.4 and l0 - 0.4 < l < l0 + b0 + 0.4:
                return False
        if "bahn" in o and o["bahn"]["l"][0] - 0.2 < l < o["bahn"]["l"][1] + 0.25:
            return False
        if wegflaeche is not None and wegflaeche.contains(Point(r, l)):
            return False
        for w in (o.get("weg"), o.get("strasse")):
            if w and abs(r - w["r"]) < w["breite"] / 2 + 0.15 and w["von"] - 0.2 < l < w["bis"] + 0.2:
                return False
        return not any(r0 - 0.15 < r < r0 + a0 + 0.15 and l0 - 0.2 < l < l0 + b0 + 0.2
                       for r0, l0, a0, b0 in o.get("felder", []))
    if not (st == "schnee" and o["boden"] == "wiese"):      # Schnee deckt das Gras zu
        out.append(boden(o["boden"], a, b, s, frei=frei, wind=wind))
    out += [feld(p, s) for p in o.get("felder", [])]
    if "weg" in o:
        out.append(weg(o["weg"], s))
    if "wege" in o:
        out.append(wege(o, s))
    if "bahn" in o:
        out.append(bahn(o, s))
    if "strasse" in o:
        out.append(strasse(o["strasse"], s))
    if "netz" in o:
        out.append(netz(o, s))
    out += [park(p, s, st, wind) for p in o.get("parks", [])]
    if "rinne" in o:
        out.append(stroemung(o, s))
    if st == "regen":
        out += [pfuetze(p, s) for p in o.get("pfuetzen", [])]
    return "".join(out)


def davor(o, s):
    """Teile des Orts, die in der Tiefe zwischen Dingen und Figuren stehen: (tiefe, svg)."""
    if "steg" not in o:
        return []
    st = o["steg"]
    return [(st["von"] + st["l"], steg(st, s, senke(o)[2] if "see" in o else 0))]


def oberkante(o, st, s):
    """Oberster Bildpunkt des Orts (y) in Koordinaten der Bühne, für den Rahmen der Totale."""
    if o["art"] == "raum":
        return ip(0, 0, wand_h(o), s)[1]
    y = min(p[1] for p in himmel_linie(o, s))
    if st in ("regen", "schnee"):
        y = min([y] + [wolke_mass(w, s)[1] - 14 * wolke_mass(w, s)[2] for w in KULISSEN[o["kulisse"]]["wolken"]])
    if st == "abend":
        y = min(y, sonne_ort(o, s)[1] - SONNE_R * s)
    if st == "nacht":
        y = min(y, sonne_ort(o, s, MOND_HOCH)[1] - MOND_R * s)
    return y - 8


# ── Vorlagen ────────────────────────────────────────────────────────────────
def stimmungen(o):
    """Die Stimmungen, die es für einen Ort gibt: „dunkel“ nur in Räumen."""
    return [st for st in STIMMUNGEN if o["art"] == "raum" or st not in NUR_RAUM]


def szene(key, stimmung="tag"):
    """Eine Szene, die nur den Ort zeigt: ein Bild, die Figur zum Maßstab, Totale."""
    o = ORTE[key]
    d = {"id": f"ort.{key}", "name": o["name"], "version": REG["version"], "status": "vorlage",
         "beschreibung": o["beschreibung"], "bilder": 1, "ort": key, "stimmung": stimmung,
         "kamera": [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]}
    if "figur" in o:
        d["figuren"] = [{"id": "figur", "ort": o["figur"], "theta": 0, "spur": []}]
    return d


AUSSCHNITT = (266, 94, 1388, 780)   # um die Bühne in der Totale, 16 : 9; die Bilder sind 1920 × 1080


def zelle(bk, key, stimmung, tmp):
    p = os.path.join(tmp, f"{key}-{stimmung}.json")
    json.dump(szene(key, stimmung), open(p, "w", encoding="utf-8"), ensure_ascii=False)
    sz = bk.Szene(p)
    return sz, sz.bild(0, ids=f"{key}-{stimmung}")


def bogen(titel, zellen, spalten, unterzeile):
    sw, sh, gap, kopf, lab = 640, 360, 20, 84, 30
    zeilen = (len(zellen) + spalten - 1) // spalten
    w = spalten * sw + (spalten + 1) * gap
    h = kopf + zeilen * (sh + lab + gap) + gap
    out = [f'<rect width="{w}" height="{h}" fill="{PAPIER}"/>',
           f'<text x="{gap}" y="42" font-family="Zilla Slab, serif" font-weight="700" font-size="30" fill="{INK}">{titel}</text>',
           D.figur.text(gap, 68, unterzeile, 11)]
    x0, y0, aw, ah = AUSSCHNITT
    for n, (etikett, inner) in enumerate(zellen):
        zl, sp = divmod(n, spalten)
        x, y = gap + sp * (sw + gap), kopf + zl * (sh + lab + gap)
        out.append(D.figur.text(x, y + 20, etikett, 11))
        out.append(f'<svg x="{x}" y="{y + lab}" width="{sw}" height="{sh}" viewBox="{x0} {y0} {aw} {ah}">{inner}</svg>')
        out.append(f'<rect x="{x}" y="{y + lab}" width="{sw}" height="{sh}" fill="none" stroke="{INK}" stroke-width="2"/>')
    return D.figur.datei("".join(out), 0, 0, w, h, titel, 0)


def alle(bk, tmp):
    dateien, uebersicht = {}, []
    for key, o in ORTE.items():
        zellen = []
        for st in stimmungen(o):
            _, inner = zelle(bk, key, st, tmp)
            zellen.append((f"ORT {key.upper()} · {st.upper()}", inner))
        uebersicht.append(zellen[0])
        dateien[f"ort-{key}.svg"] = bogen(o["name"], zellen, 3,
                                          f"\"ORT\": \"{key.upper()}\" · {o['beschreibung'].upper()}")
    dateien["orte-uebersicht.svg"] = bogen("Orte als Bausatz", uebersicht, 3,
                                           "ALLE ORTE AM TAG · TOTALE · NUR PAPIER, WEISS, TINTE, PUNKTRASTER · BODEN PAPIER · TEPPICH LICHTES RASTER · OHNE GRÜN")
    return dateien


def main():
    fehler = pruefe_register()
    bk = _lade("build-kamera.py", "build_kamera_orte")
    tmp = tempfile.mkdtemp()
    # Jeder Ort in jeder Stimmung ist eine gültige Szene: Figur und Dinge auf dem Boden
    for key, o in ORTE.items():
        for st in stimmungen(o):
            p = os.path.join(tmp, f"{key}-{st}.json")
            json.dump(szene(key, st), open(p, "w", encoding="utf-8"), ensure_ascii=False)
            try:
                f_, _ = bk.pruefe(bk.Szene(p))
            except ValueError as x:
                f_ = [str(x)]
            fehler += [f"ort {key} · {st}: {x}" for x in f_]
    dateien = alle(bk, tmp)
    if "--check" in sys.argv:
        vorhanden = set(os.listdir(OUT)) if os.path.isdir(OUT) else set()
        for name, inhalt in dateien.items():
            pfad = os.path.join(OUT, name)
            if not os.path.exists(pfad):
                fehler.append(f"fehlt: {name}")
            elif open(pfad, encoding="utf-8").read() != inhalt:
                fehler.append(f"nicht aktuell: {name}")
        fehler += [f"gehört zu keinem Ort: {n}" for n in sorted(vorhanden - set(dateien))]
        if fehler:
            print("✗ Orte:")
            for x in fehler:
                print("  " + x)
            print("  'python3 scripts/build-orte.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(ORTE)} Orte in bis zu {len(STIMMUNGEN)} Stimmungen geprüft, {len(dateien)} Vorlagen aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/orte/")
    for x in fehler:
        print("✗ " + x)
    if fehler:
        sys.exit(1)


if __name__ == "__main__":
    main()
