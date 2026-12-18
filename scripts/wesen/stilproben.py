#!/usr/bin/env python3
"""Stilregeln der Fassungen von Fabelwesen und Tieren (aus den Stilproben vom 18.12.2026).

Liest die Zeichnungen aus scripts/build-wesen.py und scripts/build-tiere.py und formt sie um, ohne die
Vorlagen zu ändern. Jede Stilregel ist eine Umformung der SVG-Elemente nach ihrer Rolle: Fläche (weiß
oder grün mit Umriss), Linie (ohne Fläche), Röhre (Tinte breit, Weiß darüber), Tinte (Pupille, Schnabel,
Nase), Glanz, Auge (glubsch und lid, hier markiert).

Modul ohne Aufruf; benutzt von fassungen.py.
"""
import importlib.util
import os
import re
import sys

CI = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
INK, FL, SIG, PAPIER = "#000000", "#FFFFFF", "#00FF9C", "#FFFEE5"


def lade(name):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), os.path.join(CI, "scripts", f"{name}.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


WS = lade("build-wesen")
TI = lade("build-tiere")
figur = WS.figur
f = figur.f

# Augen markieren: Glubschauge und Lid bleiben in jeder Probe, wie sie sind (weiß, Pupille Tinte)
for name in ("glubsch", "lid"):
    alt = getattr(WS, name)
    setattr(WS, name, (lambda a: lambda *x, **k: (lambda s: f'<g data-auge="1">{s}</g>' if s else s)(a(*x, **k)))(alt))

TAG = re.compile(r"<(/?)([a-zA-Z]+)([^>]*?)(/?)>")


def attr(a, n):
    m = re.search(rf'\b{n}="([^"]*)"', a)
    return m.group(1) if m else None


def setze(a, n, v):
    if v is None:
        return re.sub(rf'\s{n}="[^"]*"', "", a)
    if re.search(rf'\b{n}="', a):
        return re.sub(rf'\b{n}="[^"]*"', f'{n}="{v}"', a)
    return a + f' {n}="{v}"'


def rolle(name, a):
    fill, stroke = (attr(a, "fill") or "").upper(), (attr(a, "stroke") or "").upper()
    w = float(attr(a, "stroke-width") or 0)
    if fill in (FL, SIG) and stroke == INK:
        return "flaeche"
    if fill == "NONE" and stroke == INK:
        return "linie" if w <= 2.3 or name == "rect" else "kontur"   # kontur: Strich in Umrissstärke, Röhre außen
    if fill == "NONE" and stroke == FL:
        return "roehre"
    if fill == INK:
        return "tinte"
    if fill == FL:
        return "glanz"
    return "sonst"


def umformen(svg, regel):
    """regel(name, attrs, rolle, im_auge) -> neuer Elementtext (oder Liste davon) für jedes Formelement."""
    aus, tiefe, auge = [], 0, []
    pos = 0
    for m in TAG.finditer(svg):
        aus.append(svg[pos:m.start()])
        pos = m.end()
        zu, name, a, leer = m.groups()
        if name == "g":
            if zu:
                tiefe -= 1
                if auge and auge[-1] == tiefe:
                    auge.pop()
            else:
                if 'data-auge="1"' in a:
                    auge.append(tiefe)
                tiefe += 1
            aus.append(m.group(0))
            continue
        if name in ("path", "circle", "rect", "ellipse", "polygon") and not zu:
            aus.append(regel(name, a, rolle(name, a), bool(auge)))
        else:
            aus.append(m.group(0))
    aus.append(svg[pos:])
    return "".join(aus)


def el(name, a):
    return f"<{name}{a}/>"


# ── Stilregeln ──────────────────────────────────────────────────────────────

def invertiert(name, a, r, im_auge):
    """Tinte statt Weiß: Flächen schwarz, Linien weiß; Augen und Grün bleiben."""
    if im_auge:
        return el(name, a)
    if r == "flaeche":
        if (attr(a, "fill") or "").upper() == SIG:
            return el(name, a)
        return el(name, setze(setze(a, "fill", INK), "stroke", FL))
    if r in ("linie", "kontur"):
        return el(name, setze(a, "stroke", FL)) if r == "linie" else el(name, setze(a, "stroke", INK))
    if r == "roehre":
        return el(name, setze(a, "stroke", INK))
    if r == "tinte":
        return el(name, setze(a, "fill", FL))
    if r == "glanz":
        return el(name, setze(a, "fill", INK))
    return el(name, a)


def invertiert_kontur(name, a, r, im_auge):
    """Für Röhren: außen weiß, damit Arme und Schwänze sich vom Körper lösen."""
    if not im_auge and r == "kontur" and float(attr(a, "stroke-width") or 0) > 4:
        return el(name, setze(a, "stroke", FL))
    return invertiert(name, a, r, im_auge)


def scherenschnitt(name, a, r, im_auge):
    """Eine schwarze Fläche ohne innere Linien; Augen weiß, Mund und Brauen weiß, Grün bleibt."""
    if im_auge:
        if r == "flaeche":
            return el(name, setze(a, "stroke", INK))
        return el(name, a)
    if r == "flaeche":
        if (attr(a, "fill") or "").upper() == SIG:
            return el(name, setze(a, "stroke", INK))
        return el(name, setze(setze(a, "fill", INK), "stroke", INK))
    if r == "linie":
        return el(name, setze(a, "stroke", FL))
    if r == "kontur":
        return el(name, a)
    if r == "roehre":
        return el(name, setze(a, "stroke", INK))
    if r == "tinte":
        return el(name, setze(a, "fill", FL))
    if r == "glanz":
        return el(name, setze(a, "fill", INK))
    return el(name, a)


SCHATTEN = 3.0


def papierschnitt(name, a, r, im_auge):
    """Flächen ohne Umriss, jede wirft einen harten Schatten (Tinte, versetzt) auf das, was darunter liegt.
    Gesichtslinien bleiben Tinte, Glubschaugen behalten ihren Rand."""
    schatten = f' transform="translate({f(SCHATTEN)} {f(SCHATTEN)})"'
    if im_auge:
        return el(name, a)
    if r == "flaeche":
        sch = setze(setze(a, "fill", INK), "stroke", None)
        return f"<g{schatten}>{el(name, sch)}</g>" + el(name, setze(a, "stroke", None))
    if r == "kontur":
        # Röhre außen: wird Schatten der Röhre; dünne Beine bleiben Striche
        if float(attr(a, "stroke-width") or 0) > 4:
            return f"<g{schatten}>{el(name, a)}</g>"
        return el(name, a)
    return el(name, a)


def zweiton(name, a, r, im_auge):
    """Ohne Umriss: Körper weiß, Nebenteile (Röhren, kleine Kreise) Tinte, Gesicht Tinte."""
    if im_auge:
        return el(name, a)
    if r == "flaeche":
        rr = attr(a, "r")
        if name == "circle" and rr and float(rr) < 7:
            return el(name, setze(setze(a, "fill", INK), "stroke", INK))
        return el(name, setze(a, "stroke", None))
    if r == "kontur" and float(attr(a, "stroke-width") or 0) > 4:
        return el(name, a)
    if r == "roehre":
        return el(name, setze(a, "stroke", INK))
    return el(name, a)


def kontur_betont(name, a, r, im_auge):
    """Innen feiner (1,4), außen kräftig: die Unterlage zeichnet alles 6 breiter in Tinte."""
    if r in ("flaeche",) and not im_auge:
        return el(name, setze(a, "stroke-width", "1.5"))
    if r == "linie" and not im_auge:
        return el(name, setze(a, "stroke-width", "1.4"))
    return el(name, a)


def unterlage(name, a, r, im_auge):
    """Nur die Silhouette, dick: jede Fläche und Röhre mit Tinte und breitem Strich."""
    if im_auge:
        return ""
    w = float(attr(a, "stroke-width") or 0)
    if r == "flaeche":
        return el(name, setze(setze(setze(a, "fill", INK), "stroke", INK), "stroke-width", f(w + 5)))
    if r in ("kontur", "roehre"):
        return el(name, setze(setze(a, "stroke", INK), "stroke-width", f(w + 5)))
    if r == "linie" and w >= 2.5:
        return el(name, setze(a, "stroke-width", f(w + 5)))
    return ""


def grob(name, a, r, im_auge):
    """Kräftige Linie wie die Zeichen des CI: Umriss 4, feine Linien 3."""
    w = float(attr(a, "stroke-width") or 0)
    if r == "flaeche":
        return el(name, setze(a, "stroke-width", f(max(w, 4.0) if not im_auge else 3.0)))
    if r == "linie":
        return el(name, setze(a, "stroke-width", f(max(w, 3.0))))
    if r == "kontur":
        return el(name, setze(a, "stroke-width", f(w + 3.0)))
    return el(name, a)


def rasterschatten_unterlage(name, a, r, im_auge):
    """Silhouette in Raster, versetzt: wie die Seitenflächen der Bühne."""
    w = float(attr(a, "stroke-width") or 0)
    if im_auge:
        return ""
    if r == "flaeche":
        return el(name, setze(setze(setze(a, "fill", "url(#raster)"), "stroke", "url(#raster)"), "stroke-width", f(w)))
    if r in ("kontur", "roehre"):
        return el(name, setze(a, "stroke", "url(#raster)"))
    return ""


def umriss_allein(name, a, r, im_auge):
    """Ein kräftiger Umriss um die ganze Gestalt (aus der Unterlage), innen Flächen ohne Linien; Gesicht bleibt."""
    if im_auge:
        return el(name, a)
    if r == "flaeche":
        return el(name, setze(a, "stroke", (attr(a, "fill") or FL)))
    if r == "kontur" and float(attr(a, "stroke-width") or 0) > 4:
        return el(name, a)
    return el(name, a)


def rasterflaeche(name, a, r, im_auge):
    """Flächen im Punktraster der Bühnenseiten, Umriss Tinte; Augen und Grün bleiben."""
    if im_auge or r != "flaeche" or (attr(a, "fill") or "").upper() == SIG:
        return el(name, a)
    return el(name, setze(a, "fill", "url(#raster)"))


RASTER = (f'<defs><pattern id="raster" width="4" height="4" patternUnits="userSpaceOnUse">'
          f'<rect width="4" height="4" fill="{PAPIER}"/><circle cx="2" cy="2" r="0.9" fill="{INK}"/></pattern></defs>')


# ── Bögen ─────────────────────────────────────────────────────────────────

def wesen_liste():
    return [(key, name, eig, lambda g, fn=fn: fn(g)) for key, name, eig, fn, _ in WS.WESEN]


def tier_liste():
    return [(key, name, "", lambda g, fn=fn: fn(g)) for key, name, fn in TI.TIERE]


def stil(svg, regel, vor=None, versatz=None):
    """Zeichnung in einer Stilregel; vor: Regel für eine Unterlage, versatz: (dx, dy) der Unterlage."""
    s = umformen(svg, regel)
    if vor:
        u = umformen(svg, vor)
        t = f' transform="translate({f(versatz[0])} {f(versatz[1])})"' if versatz else ""
        s = f"<g{t}>{u}</g>" + s
    return s


def bogen_stil(liste, regel, titel, beschreibung, vor=None, versatz=None, mit_gruen=False, k=1.5):
    eintraege = []
    for key, name, eig, fn in liste:
        svg, rahmen = fn(mit_gruen)
        eintraege.append((name.upper(), eig.upper(), (stil(svg, regel, vor, versatz), rahmen)))
    s = WS.bogen(eintraege, titel, beschreibung, k)
    return s.replace("<title>", RASTER + "<title>", 1)


STILE = [
    ("LINIE", "BESTAND", lambda name, a, r, im: el(name, a), None, None),
    ("LINIE", "KONTUR BETONT", kontur_betont, unterlage, None),
    ("LINIE", "GROBE LINIE", grob, None, None),
    ("ZWISCHEN", "UMRISS ALLEIN", umriss_allein, unterlage, None),
    ("ZWISCHEN", "RASTERSCHATTEN", lambda name, a, r, im: el(name, a), rasterschatten_unterlage, (5, 4)),
    ("ZWISCHEN", "RASTERFLÄCHE", rasterflaeche, None, None),
    ("FLÄCHE", "INVERTIERT", invertiert_kontur, None, None),
    ("FLÄCHE", "SCHERENSCHNITT", scherenschnitt, None, None),
    ("FLÄCHE", "PAPIERSCHNITT", papierschnitt, None, None),
]


def richtungen(auswahl, k=1.25, breite=1920):
    """Zeilen: ausgewählte Wesen und Tiere; Spalten: die Stile."""
    alle = {key: (name, fn) for key, name, _, fn in wesen_liste() + [("tier:" + k_, n, e, fn) for k_, n, e, fn in tier_liste()]}
    spalte = (breite - 60 - 140) / len(STILE)
    s, y = "", 96
    gruppe = None
    for i, (gr, titel, *_r) in enumerate(STILE):
        if gr != gruppe:
            gruppe = gr
            s += figur.text(200 + spalte * i + 8, 62, gr, 10, "start", "400")
            s += f'<path d="M{f(200 + spalte * i + 4)} 50 v{f(len(auswahl) * 400)}" stroke="{INK}" stroke-width="2" fill="none"/>' if i else ""
        s += figur.text(200 + spalte * (i + 0.5), 80, titel, 10, "middle")
    for key, gruen in auswahl:
        name, fn = alle[key]
        svg, (x0, y0, x1, y1) = fn(gruen)
        kk = min(k, (spalte - 16) / (x1 - x0))
        h = (y1 - y0) * kk
        boden = y + h + 10
        s += figur.text(30, boden - h / 2, name.upper(), 11)
        for i, (_gr, titel, regel, vor, versatz) in enumerate(STILE):
            mitte = 200 + spalte * (i + 0.5)
            s += f'<rect x="{f(mitte - spalte / 2 + 12)}" y="{f(y - 4)}" width="{f(spalte - 24)}" height="{f(h + 28)}" fill="{FL}" stroke="{INK}" stroke-width="2"/>'
            ox = mitte - (x0 + x1) / 2 * kk
            s += f'<g transform="translate({f(ox)} {f(boden - y1 * kk)}) scale({f(kk)})">{stil(svg, regel, vor, versatz)}</g>'
        y = boden + 36
    h = y + 10
    kopf = figur.text(30, 32, "FABELWESEN UND TIERE · STILRICHTUNGEN ZWISCHEN LINIE UND FLÄCHE · AUF WEISSER BÜHNENPLATTE · VERSUCH", 13)
    s = re.sub(r'v[\d.]+" stroke', f'v{f(h - 60)}" stroke', s)
    return figur.datei(RASTER + f'<rect width="{breite}" height="{f(h)}" fill="{PAPIER}"/>' + kopf + s, 0, 0, breite, h,
                       "Stilrichtungen", 0)
