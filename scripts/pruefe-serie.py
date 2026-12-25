#!/usr/bin/env python3
"""CI-Prüfung für eine Videoserie nach VIDEO.md.

Aufruf:
    python3 scripts/pruefe-serie.py <serienordner> [--bericht datei.md]
    python3 scripts/pruefe-serie.py --alle <wurzel> [--berichte ordner]
    python3 scripts/pruefe-serie.py --selbsttest

Befunde sind Fehler (verstößt sicher gegen VIDEO.md) oder Hinweise (bitte
ansehen, kann begründet sein). Der Rückgabewert ist 1, wenn es Fehler gibt.
Gelesen wird nur; das Skript ändert nichts an der Serie.

Was geprüft wird (VIDEO.md, Abschnitt 9):
  farbe       Farbwerte in Code und Grafik außerhalb der vier CI-Farben
  verlauf     Verläufe, Unschärfe, Filter, weiche Schatten
  radius      Rundungen (Hinweis: an Figur und Tieren erlaubt)
  schrift     Schriften außer Zilla Slab, Inter, Space Mono
  freizone    Untertitel-Freizone anders als 216 px
  sprache     ausgeschlossene Wörter, Sonderzeichen beim Gendern,
              „nozilla“ groß, „Gute digitale Dienste“ ohne Punkt
  typografie  gerade Anführungszeichen, Ziffern im Sprechertext
  kennzeichnung  gesprochene Absätze ohne [Fakt Q-…], [Beleg: Q-…],
              [Vorschlag] oder [Fiktiv]
  satz        Sätze ab 25 Wörtern im Sprechertext (SPRACHE.md 1, Hinweis)
  stakkato    abgehackte Reihen in einem gesprochenen Absatz: drei Sätze in
              Folge mit höchstens 7 Wörtern oder vier mit höchstens 10
              (SPRACHE.md 1, Hinweis)
  wortwahl    Denglisch, Abkürzungen, Floskeln, angesagte Witze, Wörter ohne Zeitbezug aus
              sprache.json; frei, was in begriffsliste.md der Serie steht
              (SPRACHE.md 2 bis 4, Hinweis)
  fakten      Quellennummern des Sprechertextes ohne Zeile in einer
              Datei *faktenpruefung*.md der Serie (SPRACHE.md 3, Hinweis)
  einblendung Deckkraft als Einblendung (Text steigt aus seiner Zeile, Hinweis)
  zahl        hochzählende Zahlen (Zahlen stehen mit ihrem Wert, Hinweis)
  flaeche     Standbilder: Tinte über 8 % des Bildes, dunkle Flächen dicker
              als 14 px (braucht Pillow und numpy, sonst übersprungen)
  namen       NAMEN.md: echte Städte ohne Ausnahme der Serie, Namen aus dem
              Pool ohne Eintrag im Register oder einer anderen Serie
              zugeordnet, mit --alle derselbe Name in zwei Serien (Hinweise)
  katalog     Szenen nach project/kamera/, die eine leere Bühne mit Dingen
              oder Figuren bespielen, statt einen Ort aus KATALOG.md zu laden
              (ein Hinweis je Serie)
"""
from __future__ import annotations

import argparse
import json
import re
import urllib.request
import sys
from collections import deque
from dataclasses import dataclass
from pathlib import Path

ERLAUBTE_FARBEN = {"FFFEE5", "FFFFFF", "000000", "00FF9C", "FFF", "000"}
GEDAEMPFT = re.compile(r"rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0?\.66\s*\)")
SCHRIFTEN = ("zilla slab", "inter", "space mono")
SCHRIFT_ERSATZ = {"serif", "sans-serif", "monospace", "system-ui", "inherit",
                  "ui-monospace", "ui-sans-serif", "ui-serif"}
FREIZONE_PX = 216
TINTE_HOECHSTENS = 0.08          # VIDEO.md 4: Tinte als Fläche ≤ 8 %
MASSE_DICKE_PX = 15              # dunkler als Linie (6) und Schatten (12)
MASSE_FLAECHE_PX = 1500          # kleinere Flecken (Serifen, Knoten) zählen nicht
DUNKEL_BIS = 80                  # Grauwert, ab dem ein Bildpunkt Tinte ist

CODE = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".svg", ".html", ".json"}
BILD = {".png", ".jpg", ".jpeg"}
SKRIPTORDNER = re.compile(r"^03_(skript|script|drehbuch)$")
AUSGESCHLOSSEN_ORDNER = {"node_modules", ".git", "vorlagen", "templates",
                         "09_uebergaben", "handoffs", "archiv", "out", "dist",
                         "build"}

WOERTER = ["seamless", "disruptiv", "disruptive", "synergie", "synergy",
           "innovativ", "cutting-edge", "empowern", "orchestrieren",
           "next level", "ganzheitlich", "nahtlos", "state of the art"]
GENDER = re.compile(r"\w(\*|:|_|/-?)innen\b|\w[a-zäöü]Innen\b")
KENNZEICHEN = re.compile(r"\[(Fakt|Beleg|Quelle)[^\]]*Q-|\[(Vorschlag|Fiktiv)")
BEWEGT = re.compile(r"interpolate\(|spring\(|progress|anteil|entrance|einblend|fade", re.I)
DECKKRAFT_CSS = re.compile(r"transition\s*:[^;]*opacity|@keyframes", re.I)
# Deckkraft als Wert in Objekten und Stilen (opacity: p) und als JSX-Attribut (opacity={p}), auch für SVG-Füllung
# und -Kontur.
DECKKRAFT_WERT = re.compile(r"\b(?:opacity|fillOpacity|strokeOpacity)\b\s*:\s*([^,}\n]+)")
DECKKRAFT_JSX = re.compile(r"\b(?:opacity|fillOpacity|strokeOpacity)\s*=\s*\{([^{}\n]+)\}")
FESTE_DECKKRAFT = re.compile(r"\s*['\"`]?[\d.]+['\"`]?\s*|[^?]+\?\s*[\d.]+\s*:\s*[\d.]+\s*|.*(muted|gedaempft|gedämpft|dim)\w*\s*", re.I)


def lade_sprache():
    """sprache.json aus nozilla-ci; neben dem Skript, wenn es allein geladen wurde."""
    hier = Path(__file__).resolve().parent
    for p in (hier.parent / "sprache.json", hier / "sprache.json"):
        if p.exists():
            return json.loads(p.read_text(encoding="utf-8"))
    return None


SPRACHE = lade_sprache()
SATZ_AB = SPRACHE["satz_hinweis_ab_woertern"] if SPRACHE else 25
# Abgehackte Reihen (SPRACHE.md 1): (höchstens so viele Wörter, ab so vielen Sätzen in Folge), die strengere Regel zuerst.
STAKKATO = [(r["bis_woertern"], r["in_folge"]) for r in SPRACHE["stakkato"]] if SPRACHE and "stakkato" in SPRACHE \
    else [(7, 3), (10, 4)]


def stakkato(laengen: list[int]) -> tuple[int, int] | None:
    """Längste Reihe kurzer Sätze in einem Absatz: (Zahl der Sätze, Wortgrenze) oder None."""
    for grenze, ab in STAKKATO:
        laengste = reihe = 0
        for n in laengen:
            reihe = reihe + 1 if n <= grenze else 0
            laengste = max(laengste, reihe)
        if laengste >= ab:
            return laengste, grenze
    return None
QUELLE = re.compile(r"\bQ-\d+[a-z]?\b")
ZAHL_TEXT = re.compile(r"toLocaleString\(|Intl\.NumberFormat|\.toFixed\(")
ANIMIERT = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".html"}


NAMEN_DATEI = Path(__file__).resolve().parent.parent / "project" / "namen" / "namen.json"
NAMEN_URL = "https://raw.githubusercontent.com/daimpad/nozilla-ci/main/project/namen/namen.json"
NAMEN_AUSNAHMEN = "namen-ausnahmen.txt"
NAMENTEXT = re.compile(r"skript|script|drehbuch|sprechertext|storyboard|szen|inhalt|figur|ort|inventar", re.I)
NAMEN_ENDUNGEN = {".md", ".txt", ".tsv", ".json"}


@dataclass
class Befund:
    art: str        # "Fehler" oder "Hinweis"
    pruefung: str
    datei: str
    zeile: int
    text: str


def zeilen(pfad: Path):
    try:
        return pfad.read_text(encoding="utf-8").splitlines()
    except (UnicodeDecodeError, OSError):
        return []


def dateien(ordner: Path, endungen: set[str]):
    for p in sorted(ordner.rglob("*")):
        if not p.is_file() or p.suffix.lower() not in endungen:
            continue
        teile = set(p.relative_to(ordner).parts[:-1])
        if teile & AUSGESCHLOSSEN_ORDNER:
            continue
        if p.name in {"package-lock.json", "package.json", "tsconfig.json"}:
            continue
        yield p


# ---------------------------------------------------------------- Code, Grafik

def pruefe_code(ordner: Path, rel, befunde: list[Befund]):
    for p in dateien(ordner, CODE):
        for nr, z in enumerate(zeilen(p), 1):
            ort = (rel(p), nr)
            for m in re.finditer(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", z):
                wert = m.group(1).upper()
                if wert not in ERLAUBTE_FARBEN and not z[:m.start()].rstrip().endswith(("&", "url(")):
                    befunde.append(Befund("Fehler", "farbe", *ort, f"Farbe #{wert}"))
            for m in re.finditer(r"rgba?\([^)]*\)", z):
                if not GEDAEMPFT.fullmatch(m.group(0).replace(" ", "")) and not GEDAEMPFT.fullmatch(m.group(0)):
                    befunde.append(Befund("Hinweis", "farbe", *ort, f"Farbwert {m.group(0)}"))
            for m in re.finditer(r"(repeating-)?(linear|radial|conic)-gradient\(([^;]*)", z, re.I):
                farben = re.findall(r"#\w+|rgba?\([^)]*\)|\$\{[^}]+\}|transparent", m.group(3))
                if m.group(1):
                    befunde.append(Befund("Hinweis", "verlauf", *ort, "Muster über Verlauf: nur mit harten Kanten, besser Punktraster"))
                elif len(set(farben)) > 1:
                    befunde.append(Befund("Fehler", "verlauf", *ort, z.strip()[:90]))
            if re.search(r"<(linear|radial)Gradient|feGaussianBlur|blur\(|drop-shadow\(|backdrop-filter", z, re.I):
                befunde.append(Befund("Fehler", "verlauf", *ort, z.strip()[:90]))
            for m in re.finditer(r"(box|text)-?[sS]hadow\s*[:=]\s*['\"`]?([^;'\"`}]+)", z):
                werte = re.findall(r"-?\d+(?:\.\d+)?", m.group(2))
                if len(werte) >= 3 and float(werte[2]) != 0:
                    befunde.append(Befund("Fehler", "verlauf", *ort, f"weicher Schatten: {m.group(2).strip()[:60]}"))
            for m in re.finditer(r"(border-?[rR]adius|\brx)\s*[:=]\s*['\"]?\s*([0-9.]+)", z):
                if float(m.group(2)) != 0:
                    befunde.append(Befund("Hinweis", "radius", *ort, f"Rundung {m.group(0).strip()} (nur Figur und Tiere)"))
            for m in re.finditer(r"font-?[fF]amily\s*[:=]\s*(?:(['\"`])([^'\"`]*)\1|([^;'\"`{}\n]+);)", z):
                for name in (m.group(2) if m.group(1) else m.group(3)).split(","):
                    n = name.strip().strip("'\" ").lower()
                    if not n or n.startswith(("var(", "$")) or n in SCHRIFT_ERSATZ or any(n.startswith(s) for s in SCHRIFTEN):
                        continue
                    befunde.append(Befund("Fehler", "schrift", *ort, f"Schrift {name.strip()[:40]}"))
            werte = [m.group(1) for m in DECKKRAFT_WERT.finditer(z)] + [m.group(1) for m in DECKKRAFT_JSX.finditer(z)]
            bewegt = any(not FESTE_DECKKRAFT.fullmatch(v) and re.search(r"[A-Za-z_]", v) for v in werte)
            if p.suffix.lower() in ANIMIERT and (bewegt or (DECKKRAFT_CSS.search(z) and BEWEGT.search(z))):
                befunde.append(Befund("Hinweis", "einblendung", *ort,
                                      "Deckkraft als Einblendung; Text steigt aus seiner Zeile, ohne Deckkraft (VIDEO.md 6)"))
            if p.suffix.lower() in ANIMIERT and ZAHL_TEXT.search(z) and BEWEGT.search(z):
                befunde.append(Befund("Hinweis", "zahl", *ort, "Zahl zählt hoch? Zahlen stehen mit ihrem Wert (VIDEO.md 6)"))
            m = re.search(r"(safe_?bottom|freizone|untertitel_?zone|subtitle_?safe|caption_?safe)\w*\s*[:=]\s*(\d+)", z, re.I)
            if m and int(m.group(2)) not in (FREIZONE_PX, FREIZONE_PX // 2):
                befunde.append(Befund("Hinweis", "freizone", *ort, f"{m.group(0)} (VIDEO.md: {FREIZONE_PX} px)"))


# ---------------------------------------------------------------- Sprache

# Ein gesprochener Absatz darf mit einem fetten Stichwort beginnen
# („**Kanten**, die passen: …“); Regie (*…*) und Etiketten (**Sprecher:**) nicht.
FETT_AM_ANFANG = re.compile(r"^\*\*[^*:]+\*\*\s*[^\s:*]")


def gesprochene_absaetze(text_zeilen):
    """Gesprochene Absätze eines Sprechertextes.

    Steht der Text in Zitatblöcken (> …), zählen nur diese. Sonst zählen
    gewöhnliche Absätze unter einer Szenenüberschrift (## oder **Szene …**), ohne
    Tabellen, Listen, Regie (*…*) und Absätze mit Verweisen.
    """
    start_kopf = 1 if text_zeilen and text_zeilen[0].strip() == "---" else 0
    if start_kopf:
        for i, z in enumerate(text_zeilen[1:], 2):
            if z.strip() == "---":
                start_kopf = i
                break
    rumpf = list(enumerate(text_zeilen, 1))[start_kopf:]
    zitate = any(z.lstrip().startswith(">") for _, z in rumpf)
    in_szene = False
    absatz, start = [], 0
    for nr, z in rumpf:
        s = z.strip()
        if re.match(r"^(#{2,}\s|\*\*(Szene|Scene)\b)", s):
            in_szene = True
        if zitate:
            sprech = s.startswith(">")
            s = s.lstrip("> ").strip()
            sprech = sprech and bool(s)
        else:
            sprech = (in_szene and s and "](" not in s
                      and (not s.startswith(("#", "|", "*", "_", "-", "<!--", "```", "["))
                           or FETT_AM_ANFANG.match(s))
                      and not re.match(r"^\d+\.\s", s))
        if sprech:
            if not absatz:
                start = nr
            absatz.append(s)
        elif absatz:
            yield start, " ".join(absatz)
            absatz = []
    if absatz:
        yield start, " ".join(absatz)


def pruefe_sprache(ordner: Path, rel, befunde: list[Befund]) -> int:
    texte = [p for p in dateien(ordner, {".md", ".txt"})
             if not p.name.lower().startswith("readme")
             and (any(SKRIPTORDNER.match(t) for t in p.relative_to(ordner).parts[:-1])
                  or re.match(r"(drehbuch|sprechertext|skript|script)", p.name, re.I))]
    gesprochen = 0
    frei = begriffsliste(ordner)
    wortwahl = []
    if SPRACHE:
        for w, ersatz in SPRACHE["denglisch"].items():
            wortwahl.append((w, f"Denglisch „{w}“, besser „{ersatz}“"))
        for w in SPRACHE["abkuerzungen"]:
            wortwahl.append((w, f"Abkürzung „{w}“ im Sprechertext ausschreiben"))
        for w in SPRACHE["floskeln"]:
            wortwahl.append((w, f"Floskel „{w}“"))
        for w in SPRACHE.get("witz_angesagt", []):
            wortwahl.append((w, f"„{w}“ sagt einen Witz an oder kommentiert ihn; streichen (SPRACHE.md 2)"))
        for w in SPRACHE["ohne_zeitbezug"]:
            wortwahl.append((w, f"„{w}“ ohne Jahr veraltet; Jahr nennen oder streichen"))
        wortwahl = [(re.compile(r"(?<!\w)" + re.escape(w) + (r"(?!\w)" if w[-1].isalnum() else ""),
                                0 if w[0].isupper() else re.I), t)
                    for w, t in wortwahl if w.lower() not in frei]
    else:
        befunde.append(Befund("Hinweis", "wortwahl", "-", 0, "sprache.json nicht gefunden, Wortwahl nicht geprüft"))
    quellen: dict[str, tuple[str, int]] = {}
    for p in texte:
        alle = zeilen(p)
        for nr, z in enumerate(alle, 1):
            ort = (rel(p), nr)
            klein = z.lower()
            for w in WOERTER:
                if re.search(r"\b" + re.escape(w), klein):
                    befunde.append(Befund("Fehler", "sprache", *ort, f"ausgeschlossenes Wort „{w}“"))
            for m in GENDER.finditer(z):
                befunde.append(Befund("Fehler", "sprache", *ort, f"Sonderzeichen beim Gendern: {z[max(0, m.start() - 12):m.end()].strip()}"))
            if re.search(r"\bNozilla\b", z):
                befunde.append(Befund("Hinweis", "sprache", *ort, "„nozilla“ klein schreiben"))
            if re.search(r"Gute digitale Dienste(?!\.)", z):
                befunde.append(Befund("Hinweis", "sprache", *ort, "„Gute digitale Dienste.“ mit Punkt"))
        ohne = []
        for nr, absatz in gesprochene_absaetze(alle):
            gesprochen += 1
            ort = (rel(p), nr)
            sauber = re.sub(r"\[[^\]]*\]|`[^`]*`", "", absatz)
            if '"' in sauber:
                befunde.append(Befund("Hinweis", "typografie", *ort, "gerade Anführungszeichen, besser „…“"))
            if re.search(r"(?<![\w.,])\d", sauber):
                befunde.append(Befund("Hinweis", "typografie", *ort, "Ziffern im Sprechertext: " + re.search(r"\S*\d\S*", sauber).group(0)))
            if re.search(r"\b(du|dich|dir|dein\w*)\b", sauber):
                befunde.append(Befund("Hinweis", "sprache", *ort, "Anrede „du“; Standard ist „Sie“"))
            if len(sauber.split()) >= 12 and not KENNZEICHEN.search(absatz):
                ohne.append(nr)
            for q in QUELLE.findall(absatz):
                quellen.setdefault(q, ort)
            laengen = []
            for satz in re.split(r"(?<=[.!?…])\s+", sauber.strip()):
                n = len(satz.split())
                if n:
                    laengen.append(n)
                if n >= SATZ_AB:
                    befunde.append(Befund("Hinweis", "satz", *ort, f"Satz mit {n} Wörtern: „{' '.join(satz.split()[:6])} …“"))
            reihe = stakkato(laengen)
            if reihe:
                befunde.append(Befund("Hinweis", "stakkato", *ort,
                                      f"{reihe[0]} kurze Sätze in Folge (höchstens {reihe[1]} Wörter): „{' '.join(sauber.split()[:6])} …“"))
            for muster, text in wortwahl:
                if muster.search(sauber):
                    befunde.append(Befund("Hinweis", "wortwahl", *ort, text))
        if ohne:
            befunde.append(Befund("Hinweis", "kennzeichnung", rel(p), ohne[0],
                                  f"{len(ohne)} gesprochene Absätze ohne Kennzeichnung (Zeilen {', '.join(map(str, ohne[:6]))}{' …' if len(ohne) > 6 else ''})"))
    if quellen:
        geprueft = set()
        tabellen = [p for p in dateien(ordner, {".md"}) if "faktenpruef" in p.name.lower().replace("ü", "ue")]
        for p in tabellen:
            for z in zeilen(p):
                if z.lstrip().startswith("|"):
                    geprueft.update(QUELLE.findall(z))
        if not tabellen:
            q, ort = next(iter(quellen.items()))
            befunde.append(Befund("Hinweis", "fakten", *ort,
                                  f"{len(quellen)} Quellen im Sprechertext, keine Faktentabelle (Datei mit „faktenpruefung“ im Namen) in der Serie (SPRACHE.md 3)"))
        else:
            offen = [q for q in quellen if q not in geprueft]
            for q in offen:
                befunde.append(Befund("Hinweis", "fakten", *quellen[q], f"{q} steht in keiner Faktentabelle"))
    return gesprochen


# ---------------------------------------------------------------- Namen

def namen_laden(pfad: Path | None = None) -> dict | None:
    """Pool und Register aus nozilla-ci (NAMEN.md); neben dem Skript oder von main."""
    try:
        if pfad or NAMEN_DATEI.exists():
            return json.loads((pfad or NAMEN_DATEI).read_text(encoding="utf-8"))
        with urllib.request.urlopen(NAMEN_URL, timeout=20) as r:
            return json.loads(r.read().decode("utf-8"))
    except (OSError, ValueError):
        return None


def wortmuster(namen) -> re.Pattern | None:
    namen = sorted({n for n in namen if n}, key=len, reverse=True)
    if not namen:
        return None
    return re.compile(r"(?<![\wÄÖÜäöüß-])(" + "|".join(map(re.escape, namen)) + r")(?![\wÄÖÜäöüß])")


def pool_namen(namen: dict) -> list[str]:
    """Vornamen, Orte und Organisationen des Pools; Nachnamen nur zusammen mit einem Vornamen."""
    vor = [v["name"] for v in namen["vornamen"]]
    nach = [n for x in namen["nachnamen"] for n in x["name"].split("/")]
    return ([f"{v} {n}" for v in vor for n in nach] + vor
            + [o["name"] for o in namen["orte"]] + [o["name"] for o in namen["organisationen"]])


def pruefe_namen(ordner: Path, rel, befunde: list[Befund], namen: dict | None) -> set[str]:
    """Hinweise nach NAMEN.md; gibt die benutzten Namen des Pools zurück."""
    if namen is None:
        befunde.append(Befund("Hinweis", "namen", "-", 0, "Pool aus NAMEN.md nicht erreichbar, Namen nicht geprüft"))
        return set()
    serie = ordner.name
    ausnahmen: dict[str, str] = {}
    datei = ordner / NAMEN_AUSNAHMEN
    for nr, z in enumerate(zeilen(datei), 1):
        name, _, grund = z.partition("#")
        if not name.strip():
            continue
        ausnahmen[name.strip()] = grund.strip()
        if not re.search(r"\bE-?\d+", grund):
            befunde.append(Befund("Hinweis", "namen", NAMEN_AUSNAHMEN, nr, f"Ausnahme „{name.strip()}“ ohne E-Nummer"))
    echt = wortmuster(o for o in namen["echte_orte"] if o not in ausnahmen)
    pool = wortmuster(pool_namen(namen))
    vor = {v["name"] for v in namen["vornamen"]}
    vornamen_mit_nachname = {n: n.split(" ")[0] for n in pool_namen(namen) if n.split(" ")[0] in vor and " " in n}
    belegt = namen.get("belegt", {})
    benutzt: set[str] = set()
    gemeldet: set[tuple[str, str]] = set()
    for p in dateien(ordner, NAMEN_ENDUNGEN):
        r = rel(p)
        if p.name == NAMEN_AUSNAHMEN or not NAMENTEXT.search(r):
            continue
        for nr, z in enumerate(zeilen(p), 1):
            for m in (echt.finditer(z) if echt else ()):
                if (r, m.group(1)) not in gemeldet:
                    gemeldet.add((r, m.group(1)))
                    befunde.append(Befund("Hinweis", "namen", r, nr, f"echter Ort „{m.group(1)}“: erfundenen Ort aus NAMEN.md nehmen oder Ausnahme mit E-Nummer"))
            for m in (pool.finditer(z) if pool else ()):
                n = m.group(1)
                if n in vornamen_mit_nachname:   # „Anna Koch“: das Register führt den Vornamen
                    n = vornamen_mit_nachname[n]
                benutzt.add(n)
                if (r, n) in gemeldet:
                    continue
                gemeldet.add((r, n))
                if belegt.get(n, serie) != serie:
                    befunde.append(Befund("Hinweis", "namen", r, nr, f"„{n}“ gehört laut Register zu {belegt[n]}"))
                elif n not in belegt:
                    befunde.append(Befund("Hinweis", "namen", r, nr, f"„{n}“ im Register von NAMEN.md für {serie} eintragen"))
    return benutzt


def begriffsliste(ordner: Path) -> set[str]:
    """Freigegebene Begriffe: erste Spalte der Tabellen in begriffsliste*.md der Serie, klein geschrieben."""
    frei = set()
    for p in dateien(ordner, {".md"}):
        if not p.name.lower().startswith("begriffsliste"):
            continue
        for z in zeilen(p):
            zellen = [c.strip() for c in z.strip().strip("|").split("|")]
            if z.lstrip().startswith("|") and zellen and zellen[0] and not set(zellen[0]) <= set("-: "):
                frei.add(zellen[0].strip("*` ").lower())
    return frei


# ---------------------------------------------------------------- Standbilder

def masse(pfad: Path):
    """Anteil Tinte und dunkle Flächen dicker als MASSE_DICKE_PX, auf 1920 px Breite."""
    import numpy as np
    from PIL import Image

    bild = Image.open(pfad).convert("L")
    if bild.width != 1920:
        bild = bild.resize((1920, max(1, round(bild.height * 1920 / bild.width))))
    dunkel = np.asarray(bild) < DUNKEL_BIS
    r = MASSE_DICKE_PX // 2

    def schieben(m, und):
        for achse in (0, 1):
            erg = m.copy()
            for s in range(1, r + 1):
                a, b = np.roll(m, s, achse), np.roll(m, -s, achse)
                erg = erg & a & b if und else erg | a | b
            m = erg
        return m

    kern = schieben(dunkel, True)
    flaeche = schieben(kern, False) & dunkel
    # zusammenhängende Flächen auf einem Raster von 4 px
    h, w = flaeche.shape
    grob = flaeche[: h // 4 * 4, : w // 4 * 4].reshape(h // 4, 4, w // 4, 4).sum(axis=(1, 3))
    gesehen = np.zeros(grob.shape, bool)
    stellen = []
    for y, x in zip(*np.nonzero(grob)):
        if gesehen[y, x]:
            continue
        q, summe, box = deque([(y, x)]), 0, [y, x, y, x]
        gesehen[y, x] = True
        while q:
            cy, cx = q.popleft()
            summe += int(grob[cy, cx])
            box = [min(box[0], cy), min(box[1], cx), max(box[2], cy), max(box[3], cx)]
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < grob.shape[0] and 0 <= nx < grob.shape[1] and grob[ny, nx] and not gesehen[ny, nx]:
                    gesehen[ny, nx] = True
                    q.append((ny, nx))
        if summe >= MASSE_FLAECHE_PX:
            stellen.append((summe, box[1] * 4, box[0] * 4))
    stellen.sort(reverse=True)
    return float(dunkel.mean()), stellen


def pruefe_bilder(ordner: Path, rel, befunde: list[Befund]) -> int:
    try:
        import numpy  # noqa: F401
        from PIL import Image  # noqa: F401
    except ImportError:
        befunde.append(Befund("Hinweis", "flaeche", "-", 0, "Pillow/numpy fehlen, Standbilder nicht geprüft"))
        return 0
    n = 0
    for p in dateien(ordner, BILD):
        if re.search(r"uebersicht|kontaktbogen|contact", p.name, re.I):
            continue
        n += 1
        tinte, stellen = masse(p)
        if tinte > TINTE_HOECHSTENS:
            befunde.append(Befund("Hinweis", "flaeche", rel(p), 0, f"Tinte {tinte:.0%} des Bildes (höchstens 8 %)"))
        if stellen:
            orte = "; ".join(f"x {x}, y {y}" for _, x, y in stellen[:3])
            befunde.append(Befund("Hinweis", "flaeche", rel(p), 0,
                                  f"{len(stellen)} schwarze Fläche(n) dicker als {MASSE_DICKE_PX - 1} px, größte bei {orte}: Punktraster, Linie oder Schrittzahl?"))
    return n


# ---------------------------------------------------------------- Bericht

def pruefe_katalog(ordner: Path, rel, befunde: list[Befund]):
    """Ein Hinweis je Serie: Szenen mit Bühne, Dingen oder Figuren, aber ohne Ort (KATALOG.md)."""
    mit_buehne, ohne_ort = 0, []
    for p in dateien(ordner, {".json"}):
        try:
            szene = json.loads(p.read_text(encoding="utf-8"))
        except (UnicodeDecodeError, OSError, json.JSONDecodeError):
            continue
        if not isinstance(szene, dict) or "kamera" not in szene:
            continue
        buehne = szene.get("buehne")
        if not szene.get("ort") and not (isinstance(buehne, dict) and "platte" in buehne):
            continue
        mit_buehne += 1
        if not szene.get("ort") and (szene.get("dinge") or szene.get("figuren")):
            ohne_ort.append(rel(p))
    if ohne_ort:
        mehr = f" und {len(ohne_ort) - 3} weitere" if len(ohne_ort) > 3 else ""
        befunde.append(Befund("Hinweis", "katalog", ohne_ort[0], 0,
                              f"{len(ohne_ort)} von {mit_buehne} Szenen mit Bühne laden keinen Ort "
                              f"(KATALOG.md, Feld „ort“), gut nur als gewolltes Podest (VIDEO.md §7, Regie): "
                              f"{', '.join(ohne_ort[:3])}{mehr}"))


def pruefe(ordner: Path, namen: dict | None = None, benutzt: dict[str, set[str]] | None = None):
    ordner = ordner.resolve()

    def rel(p: Path) -> str:
        return p.relative_to(ordner).as_posix()

    befunde: list[Befund] = []
    pruefe_code(ordner, rel, befunde)
    absaetze = pruefe_sprache(ordner, rel, befunde)
    namen_der_serie = pruefe_namen(ordner, rel, befunde, namen if namen is not None else namen_laden())
    if benutzt is not None:
        benutzt[ordner.name] = namen_der_serie
    bilder = pruefe_bilder(ordner, rel, befunde)
    pruefe_katalog(ordner, rel, befunde)
    return befunde, absaetze, bilder


def bericht(name: str, befunde, absaetze: int, bilder: int) -> str:
    fehler = [b for b in befunde if b.art == "Fehler"]
    hinweise = [b for b in befunde if b.art == "Hinweis"]
    zeilen_ = [f"# CI-Prüfung: {name}", "",
               "Geprüft nach [`nozilla-ci/VIDEO.md`](https://github.com/daimpad/nozilla-ci/blob/main/VIDEO.md) "
               "mit `scripts/pruefe-serie.py`.", "",
               f"**{len(fehler)} Fehler, {len(hinweise)} Hinweise.** "
               f"Gelesen: {absaetze} gesprochene Absätze, {bilder} Standbilder.", ""]
    if not befunde:
        zeilen_.append("Keine Befunde.")
    for art, liste in (("Fehler", fehler), ("Hinweise", hinweise)):
        if not liste:
            continue
        zeilen_ += [f"## {art}", "", "| Prüfung | Datei | Zeile | Befund |", "|---|---|---|---|"]
        for b in sorted(liste, key=lambda b: (b.pruefung, b.datei, b.zeile)):
            zeilen_.append(f"| {b.pruefung} | `{b.datei}` | {b.zeile or ''} | {b.text.replace('|', '/')} |")
        zeilen_.append("")
    return "\n".join(zeilen_).rstrip() + "\n"


def selbsttest() -> int:
    import tempfile

    with tempfile.TemporaryDirectory() as t:
        o = Path(t)
        (o / "src").mkdir()
        (o / "src" / "theme.ts").write_text(
            "export const c = {ink: '#000000', grau: '#5B5F66', muted: 'rgba(0,0,0,.66)'};\n"
            "const s = {boxShadow: '12px 12px 0 #000', weich: {boxShadow: '0 4px 8px #000'}};\n"
            "const f = {fontFamily: 'Zilla Slab, serif', g: {fontFamily: 'Arial'}};\n"
            "export const SAFE_BOTTOM = 360;\nconst v = 'linear-gradient(#fff, #000)'; const w = 'linear-gradient(#000, #000)';\n"
            "const e = {opacity: interpolate(frame, [0, 10], [0, 1])}; const m = {opacity: 0.66};\n"
            "const n = Math.round(interpolate(frame, [0, 15], [0, 1240])).toLocaleString('de-DE');\n", encoding="utf-8")
        # Deckkraft als JSX-Attribut und als SVG-Füllung: Zeilen 1, 2 und 6 blenden ein, 3 bis 5 nicht.
        (o / "src" / "zeichen.tsx").write_text(
            "const a = <g opacity={p}><text>A</text></g>;\n"
            "const b = <path d='M0 0' fillOpacity={p} />;\n"
            "const c = <g opacity={p > 0 && p >= 0.5 ? 1 : 0} />;\n"
            "const d = <text opacity={0.66}>Quelle</text>;\n"
            "const e = <rect fillOpacity=\"0.5\" />;\n"
            "const f = {strokeOpacity: anteil};\n", encoding="utf-8")
        # Drei Szenen: leere Bühne mit Ding (Hinweis), Ort geladen und Fläche nur mit Einblendungen (beide ohne).
        (o / "szenen").mkdir()
        (o / "szenen" / "s01.json").write_text(json.dumps(
            {"bilder": 90, "buehne": {"platte": [8, 7], "hoehe": 12}, "dinge": [{"id": "t", "ding": "tisch", "ort": [3, 3, 0]}],
             "kamera": [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]}), encoding="utf-8")
        (o / "szenen" / "s02.json").write_text(json.dumps(
            {"bilder": 90, "ort": "buero", "figuren": [{"id": "a", "ort": [5, 3]}],
             "kamera": [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]}), encoding="utf-8")
        (o / "szenen" / "s03.json").write_text(json.dumps(
            {"bilder": 90, "einblendungen": [{"id": "z", "art": "zeile", "text": "Stichwort", "ab": 10}]}), encoding="utf-8")
        (o / "03_skript").mkdir()
        (o / "03_skript" / "clip.md").write_text(
            "---\ntitle: x\n---\n# Clip\n\nVorspann mit 13 Wörtern.\n\n## Szene 1\n*Bild: Figur*\n\n"
            "Wir arbeiten nahtlos mit allen Bürger*innen. Nozilla zeigt 3 Wege, wie Sie Daten teilen können, ganz einfach.\n\n"
            "Die Stadt veröffentlicht ihre Daten. [Fakt Q-01] Das hilft, raten Sie mal, vielen Menschen in der Region sehr. "
            "Derzeit gibt es dafür einen Workflow und viel Feedback von allen Menschen, die ihre Daten gecheckt haben "
            "und sie jeden Tag updaten und lesen, auch am Wochenende. [Fakt Q-02]\n"
            "Anna Koch wohnt in Bonn, Kemal in Weidenhagen. In Hamburg war sie nie.\n\n"
            # Ein fettes Stichwort am Anfang ist gesprochen, ein Etikett nicht.
            "**Kanten**, die passen.\n\n**Sprecher:**\n\n"
            # Abgehackt: drei Sätze in Folge mit höchstens 7 Wörtern, danach vier mit höchstens 10.
            "Der Antrag liegt vor. Die Frist läuft. Niemand weiß davon. [Fiktiv]\n\n"
            "Die Gemeinde sammelt ihre Daten seit vielen Jahren. Der Verein zählt jedes Jahr die Vögel am Bach. "
            "Beide wissen nichts von der Arbeit des anderen. Das ändert sich erst mit dem neuen Verzeichnis. [Fiktiv]\n\n"
            # Fließend: kurze und längere Sätze wechseln, kein Hinweis.
            "Der Antrag liegt vor. Weil die Frist schon läuft, ruft die Leiterin noch am selben Tag im Amt an. "
            "Dort weiß niemand davon. [Fiktiv]\n", encoding="utf-8")
        (o / NAMEN_AUSNAHMEN).write_text("Hamburg  # E-07 der erklärte Gegenstand zeigt echte Orte\n", encoding="utf-8")
        # Faktentabelle kennt Q-01, nicht Q-02; englische Wörter sind erlaubt, Denglisch nicht; die Begriffsliste gibt „updaten“ frei.
        (o / "03_skript" / "faktenpruefung-clip.md").write_text(
            "| Aussage | Beleg | Abruf | Ergebnis |\n|---|---|---|---|\n| Daten [Fakt Q-01] | Q-01, S. 3 | 2026-12-18 | zutreffend |\n",
            encoding="utf-8")
        (o / "begriffsliste.md").write_text("| Begriff | Erklärung |\n|---|---|\n| updaten | Ablauf |\n", encoding="utf-8")
        try:
            from PIL import Image, ImageDraw
            bild = Image.new("RGB", (1920, 1080), "#FFFEE5")
            zeichnen = ImageDraw.Draw(bild)
            zeichnen.rectangle((200, 200, 700, 260), fill="#000000")      # Masse
            zeichnen.rectangle((200, 400, 1400, 404), fill="#000000")     # Linie
            zeichnen.rectangle((200, 500, 1400, 511), fill="#000000")     # Schatten 12 px
            (o / "standbilder").mkdir()
            bild.save(o / "standbilder" / "probe.png")
            mit_bild = True
        except ImportError:
            mit_bild = False
        probe_namen = {"vornamen": [{"name": "Anna"}, {"name": "Kemal"}], "nachnamen": [{"name": "Koch"}],
                       "orte": [{"name": "Weidenhagen"}], "organisationen": [],
                       "belegt": {"Kemal": "andere-serie", "Anna": o.name},
                       "echte_orte": ["Bonn", "Hamburg"]}
        befunde, absaetze, _ = pruefe(o, probe_namen)
    namen_texte = sorted(b.text for b in befunde if b.pruefung == "namen")
    namen_soll = ["echter Ort „Bonn“: erfundenen Ort aus NAMEN.md nehmen oder Ausnahme mit E-Nummer",
                  f"„Kemal“ gehört laut Register zu andere-serie",
                  f"„Weidenhagen“ im Register von NAMEN.md für {o.name} eintragen"]
    if namen_texte != sorted(namen_soll):
        print("Selbsttest Namen fehlgeschlagen:", namen_texte)
        return 1
    flaechen = [b.text for b in befunde if b.pruefung == "flaeche"]
    if mit_bild and (len(flaechen) != 1 or not flaechen[0].startswith("1 schwarze Fläche(n)") or "x 200, y 200" not in flaechen[0]):
        print("Selbsttest Standbild fehlgeschlagen:", flaechen)
        return 1
    erwartet = {("Fehler", "farbe"), ("Fehler", "verlauf"), ("Fehler", "schrift"),
                ("Hinweis", "freizone"), ("Fehler", "sprache"), ("Hinweis", "sprache"),
                ("Hinweis", "typografie"), ("Hinweis", "kennzeichnung"),
                ("Hinweis", "einblendung"), ("Hinweis", "zahl"), ("Hinweis", "satz"), ("Hinweis", "stakkato"),
                ("Hinweis", "wortwahl"), ("Hinweis", "fakten"), ("Hinweis", "namen")}
    gefunden = {(b.art, b.pruefung) for b in befunde}
    fehlt = erwartet - gefunden
    falsch = [b for b in befunde if "12px 12px 0" in b.text or "Zilla" in b.text or ".66" in b.text]
    texte = [b.text for b in befunde if b.pruefung == "kennzeichnung"]
    if fehlt or falsch or absaetze != 6 or not texte or not texte[0].startswith("1 "):
        print("Selbsttest fehlgeschlagen:", fehlt, falsch, absaetze, texte)
        return 1
    wahl = sorted(b.text.split("„")[1].split("“")[0] for b in befunde if b.pruefung == "wortwahl")
    fakten = [b.text for b in befunde if b.pruefung == "fakten"]
    saetze = [b.text for b in befunde if b.pruefung == "satz"]
    if wahl != ["derzeit", "ganz einfach", "gecheckt", "raten Sie mal"] or fakten != ["Q-02 steht in keiner Faktentabelle"] \
            or len(saetze) != 1 or "27 Wörtern" not in saetze[0]:
        print("Selbsttest Sprache (SPRACHE.md) fehlgeschlagen:", wahl, fakten, saetze)
        return 1
    stakkato = [b.text for b in befunde if b.pruefung == "stakkato"]
    if len(stakkato) != 2 or not stakkato[0].startswith("3 kurze Sätze in Folge (höchstens 7 Wörter)") \
            or not stakkato[1].startswith("4 kurze Sätze in Folge (höchstens 10 Wörter)"):
        print("Selbsttest Lesefluss (SPRACHE.md 1) fehlgeschlagen:", stakkato)
        return 1
    katalog = [b.text for b in befunde if b.pruefung == "katalog"]
    if len(katalog) != 1 or not katalog[0].startswith("1 von 2 Szenen mit Bühne laden keinen Ort") \
            or "szenen/s01.json" not in katalog[0]:
        print("Selbsttest Katalog fehlgeschlagen:", katalog)
        return 1
    jsx = sorted(b.zeile for b in befunde if b.pruefung == "einblendung" and b.datei.endswith("zeichen.tsx"))
    if jsx != [1, 2, 6]:
        print("Selbsttest Deckkraft als JSX-Attribut fehlgeschlagen: Zeilen", jsx, "statt [1, 2, 6]")
        return 1
    print(f"✓ Selbsttest: {len(befunde)} Befunde wie erwartet")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("serie", nargs="?", type=Path)
    ap.add_argument("--bericht", type=Path, help="Bericht als Markdown in diese Datei")
    ap.add_argument("--alle", type=Path, help="jeden Unterordner dieser Wurzel als Serie prüfen")
    ap.add_argument("--berichte", type=Path, help="mit --alle: je Serie <name>.md und uebersicht.md hierhin")
    ap.add_argument("--selbsttest", action="store_true")
    a = ap.parse_args()
    if a.selbsttest:
        return selbsttest()
    if a.alle:
        serien = [p for p in sorted(a.alle.iterdir()) if p.is_dir() and not p.name.startswith(".")
                  and p.name not in {"ci-pruefung", "node_modules"} and (p / "CLAUDE.md").exists()]
        if a.berichte:
            a.berichte.mkdir(parents=True, exist_ok=True)
        tabelle = ["# CI-Prüfung aller Serien", "",
                   "Geprüft nach `nozilla-ci/VIDEO.md` mit `scripts/pruefe-serie.py`.", "",
                   "| Serie | Fehler | Hinweise | Absätze | Standbilder |", "|---|---|---|---|---|"]
        summe = 0
        namen = namen_laden()
        benutzt: dict[str, set[str]] = {}
        ergebnisse = {s.name: pruefe(s, namen, benutzt) for s in serien}
        for s in serien:
            befunde = ergebnisse[s.name][0]
            for n in sorted(benutzt[s.name]):
                andere = [t for t, m in benutzt.items() if t != s.name and n in m]
                if andere:
                    befunde.append(Befund("Hinweis", "namen", "-", 0, f"„{n}“ kommt auch in {', '.join(andere)} vor (ein Name je Serie)"))
        for s in serien:
            befunde, absaetze, bilder = ergebnisse[s.name]
            f = sum(b.art == "Fehler" for b in befunde)
            summe += f
            tabelle.append(f"| [{s.name}]({s.name}.md) | {f} | {len(befunde) - f} | {absaetze} | {bilder} |")
            if a.berichte:
                (a.berichte / f"{s.name}.md").write_text(bericht(s.name, befunde, absaetze, bilder), encoding="utf-8")
        text = "\n".join(tabelle) + "\n"
        if a.berichte:
            (a.berichte / "uebersicht.md").write_text(text, encoding="utf-8")
        print(text)
        return 1 if summe else 0
    if not a.serie:
        ap.error("Serienordner, --alle oder --selbsttest angeben")
    befunde, absaetze, bilder = pruefe(a.serie)
    text = bericht(a.serie.resolve().name, befunde, absaetze, bilder)
    if a.bericht:
        a.bericht.write_text(text, encoding="utf-8")
    print(text)
    return 1 if any(b.art == "Fehler" for b in befunde) else 0


if __name__ == "__main__":
    sys.exit(main())
