#!/usr/bin/env python3
"""Fassungen der Fabelwesen und Tiere (entschieden am 18. Dezember 2026).

Eine Fassung ist eine Zeichnung (Bestand aus build-wesen.py und build-tiere.py oder verfeinert aus
verfeinert.py) in einem Stil (Linie wie gezeichnet, Umriss allein, flächig schwarz, invertiert). Die
Auswahl kam als Häkchen auf vier Versuchsbögen und wurde danach mit Anmerkungen geändert: bestand_neu.py,
verfeinert_neu.py und tiere_neu.py enthalten die geänderten Zeichnungen, ANMERKUNGEN die Fassungen, die
herausfielen oder dazukamen. Die Stilregeln wirken über Marken in der Zeichnung (data-weiss, weisskontur,
tinte, ohne-unterlage, strich, weg).

Modul ohne Aufruf; die Vorlagen schreibt scripts/build-fassungen.py, die Ansichten scripts/build-ansichten.py.
"""
import hashlib
import importlib.util
import json
import os
import re
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
STIL = HIER
CI = os.path.dirname(os.path.dirname(HIER))


def lade(name, pfad, argv):
    alt = sys.argv
    sys.argv = argv
    spec = importlib.util.spec_from_file_location(name, pfad)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    sys.argv = alt
    return m


SP = lade("stilproben", os.path.join(STIL, "stilproben.py"), ["stilproben"])
V = lade("verfeinert", os.path.join(STIL, "verfeinert.py"), ["verfeinert"])
figur, f = SP.figur, SP.f

# Augen auch in den verfeinerten Zeichnungen markieren (wie stilproben.py es für das CI tut), damit sie
# im flächigen Stil weiß bleiben; in der Linie ändert die Gruppe nichts.
for _n in ("glubsch", "lid"):
    _alt = getattr(V, _n)
    setattr(V, _n, (lambda a: lambda *x, **k: (lambda s: f'<g data-auge="1">{s}</g>' if s else s)(a(*x, **k)))(_alt))


def nachladen(modul, datei):
    """Führt eine Datei mit geänderten Zeichnungen im Namensraum des Moduls aus, dessen Bausteine sie nutzt."""
    ns = dict(vars(modul))
    pfad = os.path.join(HIER, datei)
    exec(compile(open(pfad, encoding="utf-8").read(), pfad, "exec"), ns)
    return ns


B = nachladen(SP.WS, "bestand_neu.py")
VN = nachladen(V, "verfeinert_neu.py")
TN = nachladen(SP.TI, "tiere_neu.py")
INK, PAPIER = SP.INK, SP.PAPIER

# ── Häkchen, je Bogen so gelesen, wie sie gesetzt sind ─────────────────────────────────────

# verfeinert-vergleich (Bestand | verfeinert): Häkchen nur an verfeinerten Fassungen
VERGLEICH = ["ideenvogel", "schnecke", "eule", "datenhamster", "goldfisch", "papagei", "strauss", "faultier",
             "schatzdrache", "hydra", "chamaeleon", "biber", "pfau", "angsthase", "kugelfisch", "bedenkentraeger",
             "sturer-bock"]
# stil-richtungen (9 Stile auf weißer Bühnenplatte)
RICHTUNGEN = [("gorilla", "invertiert"), ("yeti", "bestand"), ("yeti", "umriss"), ("yeti", "flaechig"),
              ("eule", "bestand"), ("ideenvogel", "umriss"), ("ideenvogel", "flaechig"),
              ("datenhamster", "bestand"), ("datenhamster", "umriss"), ("datenhamster", "flaechig"),
              ("schatzdrache", "bestand"), ("schatzdrache", "flaechig"), ("chamaeleon", "flaechig"),
              ("tier:katze", "bestand"), ("tier:katze", "umriss"), ("tier:katze", "flaechig"),
              ("tier:kiebitz", "bestand")]
SPALTE = {"bestand": "Bestand", "umriss": "Umriss allein", "flaechig": "Scherenschnitt", "invertiert": "Invertiert"}
# stil-flaechig-schwarz
FLAECHIG = ["gorilla", "yeti", "ideenvogel", "eule", "datenhamster", "krake", "papagei", "schatzdrache", "hydra",
            "chamaeleon", "lemminge", "angsthase", "kugelfisch", "bedenkentraeger", "erdmaennchen", "sturer-bock",
            "tier:taube", "tier:spatz", "tier:hund", "tier:katze", "tier:igel", "tier:fisch", "tier:biene",
            "tier:kiebitz", "tier:kiebitz-bruetend"]
# stil-invertiert
INVERTIERT = ["gorilla", "kugelfisch", "bedenkentraeger"]

STILE = [("bestand", "BESTAND"), ("verfeinert", "VERFEINERT"), ("umriss", "UMRISS ALLEIN"),
         ("flaechig", "FLÄCHIG SCHWARZ"), ("verfeinert-flaechig", "VERFEINERT FLÄCHIG"), ("invertiert", "INVERTIERT")]

# ── Anmerkungen des Auftraggebers, 18.12.2026 (Zeit UTC, heraus, dazu) ─────────────────────
ANMERKUNGEN = [
    ("09:31", [("bedenkentraeger", "invertiert"), ("sturer-bock", "flaechig")],
              [("erdmaennchen", "bestand"), ("krake", "bestand"), ("hydra", "verfeinert-flaechig")]),
    # Kommentare an der Übersicht, 09:41 bis 09:46
    ("09:41", [("yeti", "bestand"), ("gorilla", "invertiert"), ("datenhamster", "bestand"), ("schatzdrache", "bestand"),
               ("hydra", "flaechig"), ("kugelfisch", "invertiert"), ("tier:katze", "bestand")],
              [("lemminge", "bestand")]),
    ("10:05", [("eule", "bestand"), ("erdmaennchen", "flaechig")], []),   # 10:05 außerdem Änderungen an Bedenkenträger, Angsthase, Hydra
    ("10:52", [("ideenvogel", "verfeinert")], []),   # 10:52–10:53 außerdem Sturer Bock, Pfau, Hydra
    ("16:18", [("datenhamster", "umriss")], []),   # 16:18 außerdem Zeichen weg, Zahn, Zunge, Biber, Angsthase, Kugelfisch, Erdmännchen, Widder, Pfau, Hund, Katze
    # 17:11–17:16 Hydra verfeinert ohne Zunge, Datenhamster flächig mit Schnurrhaaren, Geistesblitz-Vogel (ein Schnabel), Schatzdrache (Schwanz), Pfau, Bedenkenträger, Widder, Strauß ohne Vorderansicht nur geändert
    # 11:29–11:31 Katze (Schnurrhaare links), Vogel Umriss (Blitz), Pfau (Augen), Hund flächig (Ohr), Kugelfisch flächig (Schwanz) nur geändert
    # 13:46–13:48 Ansichten: Datenhamster Umriss allein ohne Arme, Hydra (verfeinert, verfeinert flächig) ohne Ärmchen, nur geändert
    # 11:17–11:18 Schatzdrache verfeinert (Arme) und flächig (weiße Linien), Eule flächig (Hut), Yeti flächig (Arme) nur geändert
]


def ALLE_FN(key):
    """Zeichnung des CI zu einem Schlüssel (wie ALLE weiter unten, hier schon gebraucht)."""
    return lambda g=False: dict((k, fn) for k, _n, _e, fn in SP.wesen_liste())[key](g)


def ohne_zeichen(fn):
    """Anmerkung 16:18: Zeichen (!, ?) fallen heraus. Die Zeichnung bleibt, wie sie ist; was zeichen() liefert,
    trägt die Marke weg (Formen und Nummern der Modelle bleiben, gezeichnet wird es nicht)."""
    def ohne(gruen=False):
        raeume = [vars(SP.WS), vars(SP.TI), vars(V), B, VN, TN]
        alt = [(ns, ns.get("zeichen")) for ns in raeume]
        try:
            for ns, z in alt:
                if z is not None:
                    ns["zeichen"] = (lambda z_: lambda svg: (lambda t: f'<g data-weg="1">{t}</g>' if t else "")(z_(svg)))(z)
            return fn(gruen)
        finally:
            for ns, z in alt:
                if z is not None:
                    ns["zeichen"] = z
    return ohne


# (schlüssel, stil) → (Zeichnung, was sich geändert hat)
GEAENDERT = {
    ("yeti", "bestand"): (B["yeti"], "ohne Topfpflanze vor dem Bauch"),
    ("yeti", "umriss"): (lambda g: B["yeti"](g, arm_innen=8), "ohne Topfpflanze vor dem Bauch; beide Arme mit ihrer Linie "
                                                                 "wie im Bestand, 8 zur Mitte gerückt"),
    ("yeti", "flaechig"): (lambda g: B["yeti"](g, arm_innen=8), "ohne Topfpflanze vor dem Bauch; Arme mit weißem Umriss, "
                                                                   "8 zur Mitte gerückt"),
    ("gorilla", "flaechig"): (B["gorilla"], "Kokosnüsse eiförmig mit drei Keimlöchern, weiß in den Fäusten; "
                                            "Gesicht und Schnauze mit weißem Umriss, Mund weiß; Trommelschläge in Tinte"),
    ("kugelfisch", "flaechig"): (B["kugelfisch"], "Mund weiß; Schwanz als Flosse mit zwei weißen Strahlen; Seitenflossen mit "
                                                  "weißem Umriss und je einem weißen Strahl"),
    ("kugelfisch", "verfeinert"): (VN["kugelfisch"], "ohne die Punkte über den Augen"),
    ("goldfisch", "verfeinert"): (ohne_zeichen(V.neu("goldfisch")), "ohne Fragezeichen"),
    ("papagei", "flaechig"): (ohne_zeichen(ALLE_FN("papagei")), "ohne Ausrufezeichen"),
    ("lemminge", "bestand"): (ohne_zeichen(ALLE_FN("lemminge")), "ohne Ausrufezeichen"),
    ("lemminge", "flaechig"): (ohne_zeichen(ALLE_FN("lemminge")), "ohne Ausrufezeichen"),
    ("erdmaennchen", "bestand"): (B["erdmaennchen"], "ohne den Kasten unter den Füßen"),
    ("ideenvogel", "flaechig"): (B["ideenvogel"], "ohne Blitz"),
    ("datenhamster", "flaechig"): (B["datenhamster_flaechig"], "Nase, Mund und Schnurrhaare in Weiß"),
    ("bedenkentraeger", "flaechig"): (B["bedenkentraeger"], "Regen unter der Wolke in Tinte; ohne linken Arm, "
                                                            "Faust mit großem Zeigefinger, ohne Strich über der Faust"),
    ("angsthase", "flaechig"): (B["angsthase"], "ohne Zitterstriche; ohne Arme"),
    ("tier:katze", "umriss"): (lambda g: TN["katze"](g, umriss=True), "Leib und Beine ohne kräftige Unterlage; Schnurrhaare auch links; Schwanz dünner"),
    ("tier:katze", "flaechig"): (lambda g: TN["katze"](g, schlitz=0.8), "Schnurrhaare auch links; Schwanz dünner"),
    ("schnecke", "verfeinert"): (VN["schnecke"], "ohne die zwei Striche neben dem Mund"),
    ("papagei", "verfeinert"): (ohne_zeichen(VN["papagei"]), "ohne die ganz dünnen Linien (Federkiele, Schwungfedern, Schnabelglanz); "
                                                             "Unterschnabel als schmaler Keil in Tinte unter dem Haken, ohne Zunge; "
                                                             "ohne Ausrufezeichen"),
    ("strauss", "verfeinert"): (VN["strauss"], "ohne Striche auf dem Bauch"),
    ("faultier", "verfeinert"): (VN["faultier"], "ohne Striche auf dem Bauch"),
    ("chamaeleon", "verfeinert"): (VN["chamaeleon"], "ohne Striche auf dem Bauch; ohne den Strich am Helmkopf"),
    ("bedenkentraeger", "verfeinert"): (VN["bedenkentraeger"], "ohne Kreise auf dem Bauch und an den Wangen; ohne linken Arm; "
                                                               "Zeigefinger größer"),
    ("sturer-bock", "verfeinert"): (VN["sturer_bock"], "neu als Widder auf vier Beinen, mit übertrieben großen Hörnern, "
                                                       "großen Augen mit zornigen Brauen und freundlichem Mund"),
    ("pfau", "verfeinert"): (VN["pfau"], "ohne Krönchen und ohne Kiele in den Federn; Augen vereinfacht"),
    ("ideenvogel", "umriss"): (B["ideenvogel"], "ohne Blitz"),
    ("tier:hund", "flaechig"): (TN["hund"], "Ohr mit weißem Umriss"),
    ("hydra", "verfeinert"): (lambda g: VN["hydra"](g, zunge=False), "ohne das Pflaster am mittleren Hals; ohne die "
                                           "Ärmchen an den Seiten; ohne Zunge"),
    ("hydra", "verfeinert-flaechig"): (lambda g: VN["hydra"](g, zunge=False), "ohne das Pflaster am mittleren Hals; Mund des "
                                                    "mittleren Kopfs weiß; ohne die Ärmchen an den Seiten; ohne Zunge"),
    ("datenhamster", "umriss"): (B["datenhamster_ohne_arme"], "ohne die Ärmchen vor dem Bauch"),
    ("angsthase", "verfeinert"): (VN["angsthase"], "ohne Arme; ohne Zitterlinien und gezackte Backen; Vorderpfoten vorn"),
    ("schatzdrache", "verfeinert"): (VN["schatzdrache"], "Arme kommen hinter dem Kopf hervor statt davor; ohne Zahn"),
    ("eule", "flaechig"): (B["eule"], "Doktorhut mit weißem Umriss"),
    ("schatzdrache", "flaechig"): (B["schatzdrache"], "einige weiße Linien: Truhe, Deckel, Schloss, Schwanz vor der Truhe; ohne Zahn; Krallen in Weiß"),
    ("biber", "verfeinert"): (VN["biber"], "ohne Bauhelm, Kopf um ein Viertel größer (Striche gleich), ohne den Stapel rechts; "
                                           "vereinfacht (ohne Flicken und Backen), Ohren höher"),
}


def auswahl():
    """{schlüssel: {stil: [Herkunft, …]}} in der Reihenfolge der Stile."""
    a = {}

    def setze(key, stil, herkunft):
        a.setdefault(key, {}).setdefault(stil, []).append(herkunft)

    for key in VERGLEICH:
        setze(key, "verfeinert", "verfeinert-vergleich: verfeinert")
    for key, stil in RICHTUNGEN:
        setze(key, stil, f"stil-richtungen: {SPALTE[stil]}")
    for key in FLAECHIG:
        setze(key, "flaechig", "stil-flaechig-schwarz")
    for key in INVERTIERT:
        setze(key, "invertiert", "stil-invertiert")
    for zeit, weg, dazu in ANMERKUNGEN:
        for key, stil in weg:
            del a[key][stil]
        for key, stil in dazu:
            setze(key, stil, f"Anmerkung 18.12. {zeit}")
    ordnung = [s for s, _ in STILE]
    return {k: dict(sorted(v.items(), key=lambda kv: ordnung.index(kv[0]))) for k, v in a.items() if v}


# ── Zeichnen ─────────────────────────────────────────────────────────────────────────────

WESEN = [(k, n, e, fn) for k, n, e, fn in SP.wesen_liste()]
TIERE = [("tier:" + k, n, e, fn) for k, n, e, fn in SP.tier_liste()]
ALLE = {k: (n, e, fn) for k, n, e, fn in WESEN + TIERE}

MARKE = re.compile(r'data-(auge|weiss|weisskontur|tinte|ohne-unterlage|strich|weg)="1"')


def umformen(svg, regel):
    """Wie umformen() in stilproben.py, aber jede Regel erfährt alle Marken der Gruppen, in denen ein
    Element liegt: regel(name, attrs, rolle, marken) -> Elementtext."""
    aus, stapel, pos = [], [], 0
    for m in SP.TAG.finditer(svg):
        aus.append(svg[pos:m.start()])
        pos = m.end()
        zu, name, a, _leer = m.groups()
        if name == "g":
            if zu:
                stapel.pop()
            else:
                stapel.append(set(MARKE.findall(a)))
            aus.append(m.group(0))
            continue
        if name in ("path", "circle", "rect", "ellipse", "polygon") and not zu:
            marken_ = set().union(*stapel)
            # Marke weg (Anmerkung 16:18): Zeichen und Einzelheiten fallen heraus; die Form bleibt in der
            # Zeichnung (Nummern der Modelle gleich), gezeichnet wird sie nicht
            aus.append("" if "weg" in marken_ else regel(name, a, SP.rolle(name, a), marken_))
        else:
            aus.append(m.group(0))
    aus.append(svg[pos:])
    return "".join(aus)


def linie_wie_gezeichnet(name, a, r, m):
    return SP.el(name, a)


def umriss(name, a, r, m):
    """Marke strich: Linie bleibt wie gezeichnet (Arme des Yeti, Anmerkung 09:43)."""
    if "strich" in m:
        return SP.el(name, a)
    return SP.umriss_allein(name, a, r, "auge" in m)


def umriss_unterlage(name, a, r, m):
    return "" if "ohne-unterlage" in m else SP.unterlage(name, a, r, "auge" in m)


def flaechig(name, a, r, m):
    """Scherenschnitt aus stilproben.py mit den Marken der Anmerkungen."""
    if "weiss" in m or "tinte" in m:
        return SP.el(name, a)
    if "weisskontur" in m and r == "flaeche":
        return SP.el(name, SP.setze(SP.setze(a, "fill", INK), "stroke", SP.FL))
    return SP.scherenschnitt(name, a, r, "auge" in m)


def invertiert(name, a, r, m):
    if "tinte" in m:
        return SP.el(name, a)
    return SP.invertiert_kontur(name, a, r, "auge" in m)


REGEL = {
    "bestand": (linie_wie_gezeichnet, None, 0),
    "verfeinert": (linie_wie_gezeichnet, None, 0),
    "umriss": (umriss, umriss_unterlage, 3),   # Unterlage: Strich 5 breiter, ragt 2,5 hinaus
    "flaechig": (flaechig, None, 0),
    "verfeinert-flaechig": (flaechig, None, 0),
    "invertiert": (invertiert, None, 0),
}


def zeichnung(key, stil):
    """(svg, (x0, y0, x1, y1)) einer Fassung, ohne Grün."""
    if (key, stil) in GEAENDERT:
        fn = GEAENDERT[(key, stil)][0]
    elif stil.startswith("verfeinert"):
        fn = V.neu(key)
    else:
        fn = ALLE[key][2]
    svg, (x0, y0, x1, y1) = fn(False)
    regel, vor, mehr = REGEL[stil]
    s = umformen(svg, regel)
    if vor:
        s = umformen(svg, vor) + s
    return s, (x0 - mehr, y0 - mehr, x1 + mehr, y1 + mehr)


def datei_name(key, stil):
    return f"{key.replace('tier:', 'tier-')}-{stil}.svg"


def einzeln(key, stil):
    svg, (x0, y0, x1, y1) = zeichnung(key, stil)
    name, eig, _ = ALLE[key]
    titel = f"{name}, {dict(STILE)[stil].lower()}"
    return figur.datei(svg, x0, y0, x1 - x0, y1 - y0, titel, 4)


K, BREITE, RAND = 1.4, 1920, 40
LUECKE, BLOCKLUECKE, MIN_B = 24, 44, 104


def block(key, stile):
    """Ein Wesen mit seinen Fassungen: (Breite, Höhe über dem Boden, svg-Funktion(x, oben, boden))."""
    name, eig, _ = ALLE[key]
    teile = []
    for stil in stile:
        svg, (x0, y0, x1, y1) = zeichnung(key, stil)
        b = max((x1 - x0) * K, MIN_B)
        teile.append((stil, svg, (x0, y0, x1, y1), b))
    breite = sum(t[3] for t in teile) + LUECKE * (len(teile) - 1)
    kopf = (name.upper() + (" · " + eig.upper() if eig else ""))
    breite = max(breite, len(kopf) * 7.3)
    hoehe = max(-t[2][1] * K for t in teile)

    def zeichne(x, oben, boden):
        s = f'<path d="M{f(x)} {f(oben)} h{f(breite)}" stroke="{INK}" stroke-width="2" fill="none"/>'
        s += figur.text(x, oben + 18, name.upper(), 12)
        if eig:
            s += figur.text(x + len(name) * 7.6 + 10, oben + 18, eig.upper(), 10, "start", "400")
        xx = x + (breite - (sum(t[3] for t in teile) + LUECKE * (len(teile) - 1))) / 2
        for stil, svg, (x0, y0, x1, y1), b in teile:
            mitte = xx + b / 2
            ox = mitte - (x0 + x1) / 2 * K
            s += f'<g transform="translate({f(ox)} {f(boden)}) scale({f(K)})">{svg}</g>'
            s += figur.text(mitte, boden + 26, dict(STILE)[stil], 10, "middle", "400")
            xx += b + LUECKE
        return s

    return breite, hoehe, zeichne


def abschnitt(titel, keys, a, y):
    """Blöcke in Reihen, links bündig; gibt (svg, neues y)."""
    s = figur.text(RAND, y, titel, 13)
    y += 28
    bloecke = [block(k, list(a[k])) for k in keys]
    reihen, reihe, x = [], [], RAND
    for b in bloecke:
        if reihe and x + b[0] > BREITE - RAND:
            reihen.append(reihe)
            reihe, x = [], RAND
        reihe.append(b)
        x += b[0] + BLOCKLUECKE
    reihen.append(reihe)
    for reihe in reihen:
        frei = BREITE - 2 * RAND - sum(b[0] for b in reihe)
        luecke = frei / (len(reihe) - 1) if len(reihe) > 1 else 0
        luecke = min(luecke, BLOCKLUECKE * 2.2)
        hoehe = max(b[1] for b in reihe)
        oben, boden = y, y + 34 + hoehe
        x = RAND
        for breite, _h, zeichne in reihe:
            s += zeichne(x, oben, boden)
            x += breite + luecke
        y = boden + 70
    return s, y


def uebersicht(a):
    wesen = [k for k, *_ in WESEN if k in a]
    tiere = [k for k, *_ in TIERE if k in a]
    ohne = [ALLE[k][0] for k in list(dict(ALLE)) if k not in a]
    n = sum(len(v) for v in a.values())
    s = figur.text(RAND, 40, "FABELWESEN UND TIERE · FASSUNGEN · ENTSCHIEDEN AM 18.12.2026", 14)
    s += figur.text(RAND, 62, f"{n} Fassungen von {len(wesen)} Fabelwesen und {len(tiere)} Tieren, je ohne Grün. "
                    f"Ohne Fassung: {', '.join(ohne)}. Regeln: WESEN.md und TIERE.md, Abschnitt Fassungen.",
                    11, "start", "400")
    t, y = abschnitt("FABELWESEN", wesen, a, 110)
    s += t
    t, y = abschnitt("TIERE", tiere, a, y + 10)
    s += t
    h = y - 30
    return figur.datei(f'<rect width="{BREITE}" height="{f(h)}" fill="{PAPIER}"/>' + s, 0, 0, BREITE, h,
                       "Fassungen der Fabelwesen und Tiere", 0)
