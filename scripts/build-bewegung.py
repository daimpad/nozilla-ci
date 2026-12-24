#!/usr/bin/env python3
"""Bewegungen der Hausfigur: Posenfolgen als Daten, jedes Bild als SVG.

Eine Bewegung ist eine JSON-Datei unter project/bewegung/ (Schema unten). Sie
nennt Schlüsselbilder mit Teilen der Figur aus scripts/build-ausdruck.py
(Arme, Beine, Gesicht, Neigung …) oder ganzen Posen aus AUSDRUECKE, GESTEN und
ORIGINAL. Dieses Skript rechnet daraus jedes Bild und zeichnet es mit figur()
aus build-ausdruck.py. Die Figur bleibt so an einer Stelle definiert; neu sind
nur Beinlagen für Gehen und Sitzen, die Zeitachse und die Prüfungen.

Regeln und Grenzwerte: project/bewegung/regeln.json (Kurven, Stauchen und
Nachschwingen höchstens 5 %, nur für die Figur; entschieden am 16. 12. 2026).

Schreibt nach project/assets/bewegung/:

    bewegung-<name>.svg         Kontaktbogen: jedes zweite Bild, Schlüssel markiert
    bewegung-uebersicht.svg     alle Bewegungen untereinander

Aufruf:

    python3 scripts/build-bewegung.py                 schreibt die Kontaktbögen
    python3 scripts/build-bewegung.py --check         prüft Bewegungen und Vorlagen
    python3 scripts/build-bewegung.py --bilder <ordner>
        schreibt je Bewegung <name>.bilder.json mit allen Bildern als SVG-Inhalt,
        zum Abspielen (Remotion, Vorschauseiten). Nicht im Repository.

Schema einer Bewegung:

    id, name, kategorie, version, status, beschreibung
    bilder        Länge in Bildern (30 fps); bei einer Schleife ohne das Bild,
                  das wieder dem ersten gleicht
    schleife      true: Bild <bilder> gleicht Bild 0
    vortrieb      Bodeneinheiten je Schleife in Blickrichtung (Gehen)
    hocker        [r, l]: ein Hocker steht fest an dieser Bodenlage
    endpose       Name einer Vorlage, in der die Bewegung endet
    grund         Teile, die ab Bild 0 gelten
    schluessel    [{bild, pose?, kurve?, kurven?, <teil>: wert, …}]
    ereignisse    [{bild, name}]: Stellen, an denen Klang einsetzen kann

Ein Teil gilt bis zum nächsten Schlüssel, der es nennt, und läuft dorthin mit
dessen Kurve. Gesicht wechselt in der Mitte, Zeichen am Ende (wie zwischen()).
"""
import glob
import importlib.util
import json
import math
import os
import sys

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(CI, "project", "bewegung")
OUT = os.path.join(CI, "project", "assets", "bewegung")


def _lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


A = _lade("build-ausdruck.py", "build_ausdruck")
B = A.B
f = A.f
REGELN = json.load(open(os.path.join(QUELLE, "regeln.json"), encoding="utf-8"))
FPS = REGELN["fps"]
K = REGELN["mass_video"]
GRENZEN = REGELN["grenzen"]


# ── Kurven ──────────────────────────────────────────────────────────────────
def bezier(x1, y1, x2, y2):
    """cubic-bezier wie in CSS: Fortschritt u (0…1) → Wert."""
    def bx(t):
        return 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3

    def by(t):
        return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3

    def e(u):
        if u <= 0:
            return 0.0
        if u >= 1:
            return 1.0
        lo, hi = 0.0, 1.0
        for _ in range(50):
            m = (lo + hi) / 2
            lo, hi = (m, hi) if bx(m) < u else (lo, m)
        return by((lo + hi) / 2)
    return e


KURVEN = {n: (bezier(*k["bezier"]) if k["bezier"] else None) for n, k in REGELN["kurven"].items()}


def ueberschwingen(name):
    """Größtes Überschießen einer Kurve über 1, als Anteil des Wegs."""
    e = KURVEN[name]
    return max(0.0, max(e(i / 1000) for i in range(1001)) - 1)


# ── Teile ───────────────────────────────────────────────────────────────────
VORGABE = dict(theta=0, augen="punkt", brauen="keine", mund="laecheln", blick=0.0, blick_y=0.0,
               neigung=0.0, kopf_dz=0.0, arm_l="haengend", arm_r="haengend", beine="stehen", lehne=0.0,
               zeichen_=(), merkmal=None, gruen=False, augen_r=None, gruen_haken=False,
               stauchung=0.0, ort=(0.0, 0.0, 0.0))
ZAHLEN = {"blick", "blick_y", "neigung", "kopf_dz", "lehne", "stauchung"}
GESICHT = {"augen", "brauen", "mund", "augen_r"}          # wechselt in der Mitte
AM_ENDE = {"zeichen_", "gruen_haken"}                     # erscheint am Ende
# Eine Pose setzt alle Teile der Figur; Richtung, Ort, Stauchung, Merkmal und
# Grün nur, wenn sie sie nennt.
POSE_TEILE = (GESICHT | AM_ENDE | ZAHLEN | {"arm_l", "arm_r", "beine"}) - {"stauchung"}

S = B.BEIN_S
RUECK_HEBUNG = 5.8      # Figureinheiten, um die der Stuhl von hinten höher ist als der Hocker der Vorlage


def _gerade(x, vor, z=2):
    return [(x, 0, 26), (x, vor, z)]


def _gebeugt(x, knie, fuss):
    return [(x, 0, 26), (x, knie[0], knie[1]), (x, fuss[0], fuss[1])]


# Beinlagen für Bewegungen, in Bodenlage (z über dem Boden); die Hüfte folgt
# der Hebung von selbst. Gehen im Profil: ein Schritt sind 12 Bilder, der Fuß
# am Boden wandert in dieser Zeit 0,6 Bodeneinheiten nach hinten, so weit, wie
# der Körper vorankommt (vortrieb 1,2 je Doppelschritt). Die Schrittlänge ist
# 0,85 Beinlängen; der Körper senkt sich beim Aufsetzen um 1 und hebt sich beim
# Durchschwingen um 0,4.
BEINLAGEN = {
    "kontakt_l": dict(links=_gerade(-S, 0.3), rechts=_gerade(S, -0.3), hebung=-1.0),
    "kontakt_r": dict(links=_gerade(-S, -0.3), rechts=_gerade(S, 0.3), hebung=-1.0),
    "passieren_r": dict(links=_gerade(-S, 0.0), rechts=_gebeugt(S, (0.14, 14), (-0.02, 6)), hebung=0.4),
    "passieren_l": dict(links=_gebeugt(-S, (0.14, 14), (-0.02, 6)), rechts=_gerade(S, 0.0), hebung=0.4),
    # Losgehen und Anhalten: ein halber Schritt aus dem Stand und in den Stand
    "anlauf": dict(links=_gebeugt(-S, (0.17, 14), (0.15, 6)), rechts=_gerade(S, -0.235), hebung=0.3),
    "auslauf": dict(links=_gerade(-S, 0.235), rechts=_gebeugt(S, (0.02, 14), (-0.14, 6)), hebung=0.3),
    "landen": dict(links=_gebeugt(-S, (0.08, 13), (0, 2)), rechts=_gebeugt(S, (0.08, 13), (0, 2)), hebung=-3),
    # Sitzen auf dem Hocker: die Füße stehen, wo sie im Profil beim Stehen
    # 0,45 Bodeneinheiten vor dem Hocker standen (Schritt ± 0,17).
    "sitzen_hocker": dict(links=_gebeugt(-S, (0.68, 21.5), (0.62, 2)), rechts=_gebeugt(S, (0.52, 21.5), (0.28, 2)),
                          hebung=A.KO.SITZ_HEBUNG, vorn=True),
    # Dasselbe auf einem Stuhl von hinten (stuhl-hinten): Die Oberschenkel liegen auf dem Sitz, die
    # Unterschenkel hängen vor seiner Vorderkante. Die Figur steht dabei um RUECK_HEBUNG höher
    # (build-kamera.py, _im_sitz), die Füße bleiben am Boden. „oben“ endet am Knie, ohne Fuß
    # (kontur.ohne_fuss): So zeichnet die Szene, was auf dem Sitz liegt.
    "sitzen_rueck": dict(links=_gebeugt(-S, (0.85, 21.5), (0.89, 2 - RUECK_HEBUNG)),
                         rechts=_gebeugt(S, (0.85, 21.5), (0.81, 2 - RUECK_HEBUNG)), hebung=A.KO.SITZ_HEBUNG),
    "sitzen_rueck_oben": dict(links=_gebeugt(-S, (0.36, 21.5), (0.72, 21.5)),
                              rechts=_gebeugt(S, (0.36, 21.5), (0.72, 21.5)), hebung=A.KO.SITZ_HEBUNG),
}


SCHWUNG = {"haengend", "schwingen_vor", "schwingen_zurueck"}


def _schraeg(d, von, nach):
    """Beine, die für die Richtung `von` gerechnet sind, in der Richtung `nach`: Schräg stehen
    die Füße breiter, und in 45°, 225° und 270° tauschen die Beine (build-figur.py, bein_tausch)."""
    d = dict(d)
    if B.bein_tausch(von) != B.bein_tausch(nach):
        d["links"], d["rechts"] = ([(-x, v, z) for x, v, z in d[s_]] for s_ in ("rechts", "links"))
    f_ = B.fuss_seite(nach) / B.fuss_seite(von)
    for s_ in ("links", "rechts"):
        x, v, z = d[s_][-1]
        d[s_] = list(d[s_][:-1]) + [(x * f_, v, z)]
    return d


def _schwingt(arm):
    """Hängt oder schwingt der Arm, auch zwischen zwei solchen Haltungen?"""
    return arm in SCHWUNG if isinstance(arm, str) else arm[0] == "zwischen" and all(map(_schwingt, arm[1:3]))


def beine_dict(beine, theta):
    """Jede Beinlage als Dict mit Punkten in Bodenlage."""
    if isinstance(beine, dict):
        d = dict(beine)
    elif beine in BEINLAGEN:
        d = {k: (list(v) if isinstance(v, list) else v) for k, v in BEINLAGEN[beine].items()}
        d = _schraeg(d, 90, theta)
    elif beine == "stehen":
        d = dict(zip(("links", "rechts"), map(list, B.beine_stehend(theta))), hebung=0)
    else:
        pts, heb = A.BEINE[beine][1], A.BEINE[beine][2]
        links = A.BEIN_HINTEN.get(beine) or (_gerade(-S, 0) if beine == "tippen" else [(-x, v, z) for x, v, z in pts])
        d = dict(links=list(links), rechts=list(pts), hebung=heb, vorn=beine == "sitzen")
    for s_ in ("links", "rechts"):            # die Hüfte sitzt am Körper
        x, v, _ = d[s_][0]
        d[s_] = [(x, v, 26 + d["hebung"])] + [tuple(p) for p in d[s_][1:]]
    d["hocker"] = False
    d.setdefault("vorn", False)
    return d


def _angleichen(pa, pb, anker):
    """Zwei Punktlisten gleicher Länge: der kürzeren fehlt das Gelenk in der Mitte."""
    pa, pb = list(pa), list(pb)
    mitte = lambda p: tuple((x + y) / 2 for x, y in zip(anker, p))
    while len(pa) < len(pb):
        pa = [mitte(pa[0])] + pa
    while len(pb) < len(pa):
        pb = [mitte(pb[0])] + pb
    return pa, pb


def mische(name, a, b, u, e, hart, theta):
    """Teil `name` zwischen a und b; u Zeitanteil, e Wert der Kurve."""
    if a == b or e <= 0 and not hart:
        return a
    if hart:
        return b if u >= 1 else a
    if e == 1:
        return b
    if name in ZAHLEN:
        return a + (b - a) * e
    if name == "ort":
        return tuple(x + (y - x) * e for x, y in zip(a, b))
    if name in ("arm_l", "arm_r"):
        return ("zwischen", a, b, e)     # Handgelenk und Ellbogen gleiten, die Knochen bleiben gleich lang
    if name == "beine":
        da, db = beine_dict(a, theta), beine_dict(b, theta)
        d = {"hebung": da["hebung"] + (db["hebung"] - da["hebung"]) * e,
             "vorn": db["vorn"] if u >= 0.5 else da["vorn"], "hocker": False}
        for s_ in ("links", "rechts"):
            pa, pb = _angleichen(da[s_][1:], db[s_][1:], da[s_][0])
            d[s_] = [da[s_][0]] + [tuple(x + (y - x) * e for x, y in zip(p, q)) for p, q in zip(pa, pb)]
        hip = 26 + d["hebung"]
        for s_ in ("links", "rechts"):
            d[s_][0] = (d[s_][0][0], 0, hip)
        return d
    if name in AM_ENDE:
        return b if u >= 0.85 else (a if u < 0.15 else type(a)() if isinstance(a, tuple) else False)
    return b if u >= 0.5 else a          # Gesicht, Richtung, Merkmal, Grün


# ── Bewegung lesen und Bilder rechnen ───────────────────────────────────────
def pose_teile(name):
    for gruppe in (A.AUSDRUECKE, A.GESTEN):
        if name in gruppe:
            t = A.teile_von(gruppe[name])
            break
    else:
        t = dict(A.ORIGINAL[name])
    t = dict(t)
    arme = t.pop("arme", ("haengend", "haengend"))
    t["arm_l"], t["arm_r"] = arme
    out = {n: VORGABE[n] for n in POSE_TEILE}
    out.update(t)
    if "zeichen_" in out:
        out["zeichen_"] = tuple(out["zeichen_"])
    return out


def _teile_eines_schluessels(s):
    t = pose_teile(s["pose"]) if "pose" in s else {}
    for n, v in s.items():
        if n in ("bild", "pose", "kurve", "kurven"):
            continue
        if n == "arme":
            t["arm_l"], t["arm_r"] = v
        elif n == "ort":
            t["ort"] = tuple(v) + (0.0,) * (3 - len(v))
        elif n == "zeichen_":
            t["zeichen_"] = tuple(v)
        else:
            t[n] = v
    return t


class Bewegung:
    def __init__(self, pfad):
        self.pfad = pfad
        self.d = json.load(open(pfad, encoding="utf-8"))
        self.name = os.path.splitext(os.path.basename(pfad))[0]
        self.n = self.d["bilder"]
        self.schleife = self.d.get("schleife", False)
        grund = dict(VORGABE)
        grund.update(_teile_eines_schluessels(self.d.get("grund", {})))
        # Spuren: je Teil die Schlüssel, die es nennen
        self.spuren = {n: [(0, v, "haus", None)] for n, v in grund.items()}
        for s in self.d["schluessel"]:
            for n, v in _teile_eines_schluessels(s).items():
                kurve = s.get("kurven", {}).get(n, s.get("kurve", "haus"))
                spur = self.spuren[n]
                if s["bild"] == 0:
                    spur[0] = (0, v, kurve, s)
                else:
                    spur.append((s["bild"], v, kurve, s))
        for spur in self.spuren.values():
            spur.sort(key=lambda x: x[0])

    def teile(self, i):
        """Alle Teile in Bild i."""
        t = {}
        theta = None
        for n in ["theta"] + [x for x in self.spuren if x != "theta"]:
            spur = self.spuren[n]
            vor = spur[0]
            nach = None
            for x in spur:
                if x[0] <= i:
                    vor = x
                else:
                    nach = x
                    break
            if nach is None:
                t[n] = vor[1]
            else:
                u = (i - vor[0]) / (nach[0] - vor[0])
                kurve = nach[2]
                hart = kurve == "hart"
                e = 0.0 if hart else KURVEN[kurve](u)
                t[n] = mische(n, vor[1], nach[1], u, e, hart, theta if theta is not None else 0)
            if n == "theta":
                theta = t[n]
        return t

    def wechsel(self, i):
        """Wechselt in Bild i ein Teil ohne Zwischenbild (Richtung, Haltung als Name)?"""
        a, b = self.teile(i - 1), self.teile(i)
        return a["theta"] != b["theta"]

    def bild(self, i, k=K):
        return zeichne(self.teile(i), k)

    def schluesselbilder(self):
        return sorted({s["bild"] for s in self.d["schluessel"]} | {0})


def figur_teile(t):
    """Teile für figur() aus build-ausdruck.py."""
    x = {n: v for n, v in t.items() if n not in ("arm_l", "arm_r", "stauchung", "ort")}
    x["arme"] = (t["arm_l"], t["arm_r"])
    if isinstance(x["beine"], str) and x["beine"] in BEINLAGEN:
        x["beine"] = beine_dict(x["beine"], t["theta"])
    return x


def fussmitte(t, k=K):
    """Mitte zwischen beiden Füßen im Bild, ohne Ort und Stauchung."""
    d = beine_dict(t["beine"], t["theta"])
    p = [A.bein_punkte(k, t["theta"], d, seite)[0][-1] for seite in (-1, 1)]
    return (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2


def zeichne(t, k=K):
    svg = A.figur(k=k, **figur_teile(t))
    k *= A.AU.skala(t.get("aussehen", ()))        # ein Kind macht kleinere Schritte
    s = t["stauchung"]
    if abs(s) > 1e-4:
        # Stauchen um die Mitte zwischen den Füßen; die Fläche bleibt ungefähr gleich
        mx, my = fussmitte(t, k)
        svg = (f'<g transform="translate({f(mx)} {f(my)}) scale({1 + s:.4f} {1 - s:.4f}) '
               f'translate({f(-mx)} {f(-my)})">{svg}</g>')
    x, y = B.iso(t["ort"][0], t["ort"][1], t["ort"][2], k)
    if abs(x) > 0.05 or abs(y) > 0.05:
        svg = f'<g transform="translate({f(x)} {f(y)})">{svg}</g>'
    return svg


def hocker_svg(bew, k=K):
    if "hocker" not in bew.d:
        return ""
    r, l = bew.d["hocker"]
    x, y = B.iso(r, l, 0, k)
    return f'<g transform="translate({f(x)} {f(y)})">{A._hocker(k)}</g>'


def rahmen(bew, k=K):
    """viewBox, die alle Bilder fasst (Fußpunkt der Szene bei 0, 0)."""
    xs, zs = [0.0], [0.0]
    for i in range(bew.n + 1):
        o = bew.teile(i)["ort"]
        x, _ = B.iso(o[0], o[1], 0, k)
        xs.append(x)
        zs.append(o[2])
    x0, x1 = min(xs) - 62 * k, max(xs) + 62 * k
    blase = any(z in A.BLASEN for i in range(bew.n + 1) for z in bew.teile(i)["zeichen_"])
    if blase:                             # Platz für die Blase am Kopf (FIGUR.md, „Sprech- und Gedankenblasen“)
        x0, x1 = x0 - 14 * k, x1 + 14 * k
    y0 = -((166 if blase else 118) + max(zs)) * k
    return (x0, y0, x1 - x0, -y0 + 26 * k)


# ── Prüfungen ───────────────────────────────────────────────────────────────
def _fuesse(t, k=K):
    """Lage beider Füße im Bild und ihre Höhe über dem Boden."""
    d = beine_dict(t["beine"], t["theta"])
    ox, oy = B.iso(t["ort"][0], t["ort"][1], t["ort"][2], k)
    s = t["stauchung"]
    out = []
    for seite in (-1, 1):
        pts, _ = A.bein_punkte(k, t["theta"], d, seite)
        x, y = pts[-1]
        mx, my = fussmitte(t, k)
        z = (d["links"] if seite < 0 else d["rechts"])[-1][2] + t["ort"][2]
        out.append(((mx + (x - mx) * (1 + s) + ox, my + (y - my) * (1 - s) + oy), z))
    return out


def _haende(t, k=K):
    """Lage beider Hände zum Fußpunkt: ein Sprung der Haltung, nicht der Weg."""
    d = beine_dict(t["beine"], t["theta"])
    ox, oy = 0, 0
    out = []
    for i, seite in enumerate((-1, 1)):
        pts, _ = A.arm_punkte(k, t["theta"], t["arm_l" if seite < 0 else "arm_r"], seite, d["hebung"])
        x, y = pts[-1]
        out.append((x + ox, y - d["hebung"] * k + oy))
    return out


def drehe_ort(ort, phi):
    """Ein Ort (r, l[, z]) um phi Grad gedreht, wie die Richtung theta zählt
    (0 zum Betrachter, positiv nach rechts im Bild)."""
    r, l = ort[0], ort[1]
    a, b = (r + l) / B.S2, (r - l) / B.S2
    c, s = math.cos(math.radians(phi)), math.sin(math.radians(phi))
    a, b = a * c - b * s, a * s + b * c
    return ((a + b) / B.S2, (a - b) / B.S2) + tuple(ort[2:])


def gedreht(t, theta):
    """Teile einer Bewegung so gedreht, dass sie in Richtung theta beginnt: Eine
    Bewegung gilt relativ zur Richtung der Figur. Arme und Beine liegen am
    Körper und drehen von selbst mit, der Ort dreht mit."""
    phi = (theta - t["theta"]) % 360
    u = dict(t)
    u["theta"] = theta
    u["ort"] = drehe_ort(t["ort"], phi)
    if isinstance(t["beine"], dict):
        u["beine"] = _schraeg(t["beine"], t["theta"], theta)
    if B.bein_tausch(t["theta"]) != B.bein_tausch(theta) and _schwingt(t["arm_l"]) and _schwingt(t["arm_r"]):
        u["arm_l"], u["arm_r"] = t["arm_r"], t["arm_l"]      # Arme schwingen gegen die Beine
    return u


def pose_ohne_ort(t):
    t = dict(t)
    t["ort"] = (0.0, 0.0, 0.0)
    return zeichne(t)


def pruefe(bew, k=K):
    """Gibt (Fehler, Messwerte) zurück. Grenzen aus regeln.json."""
    fehler, mess = [], {}
    n = bew.n
    bilder = [bew.teile(i) for i in range(n + 1)]
    # 1 Stauchen
    st = max(abs(t["stauchung"]) for t in bilder)
    mess["stauchung_max"] = round(st, 4)
    if st > GRENZEN["stauchung"] + 1e-9:
        fehler.append(f"Stauchung {st:.3f} über {GRENZEN['stauchung']}")
    # 2 Nachschwingen der benutzten Kurven
    kurven = {x[2] for spur in bew.spuren.values() for x in spur}
    for kname in kurven:
        if kname not in KURVEN:
            fehler.append(f"unbekannte Kurve {kname}")
        elif KURVEN[kname] and ueberschwingen(kname) > GRENZEN["nachschwingen"] + 1e-9:
            fehler.append(f"Kurve {kname} schießt {ueberschwingen(kname):.3f} über")
    mess["kurven"] = sorted(kurven)
    # 3 Fuß am Boden rutscht nicht; 4 keine Sprünge der Hände
    vt = bew.d.get("vortrieb", 0.0) / n if bew.schleife else 0.0
    rutsch, sprung = 0.0, 0.0
    for i in range(1, n + 1):
        a, b = bilder[i - 1], bilder[i]
        if a["theta"] != b["theta"]:
            continue                      # Drehung: die Füße treten um
        d = B.richtung(b["theta"])[0]
        dx, dy = B.iso(d[0] * vt, d[1] * vt, 0, k)
        for (pa, za), (pb, zb) in zip(_fuesse(a), _fuesse(b)):
            if za <= 2.05 and zb <= 2.05:
                rutsch = max(rutsch, math.hypot(pb[0] + dx - pa[0], pb[1] + dy - pa[1]))
        for ha, hb in zip(_haende(a), _haende(b)):
            sprung = max(sprung, math.hypot(hb[0] - ha[0], hb[1] - ha[1]))
    mess["rutschen_px"] = round(rutsch, 2)
    mess["hand_je_bild_px"] = round(sprung, 2)
    if rutsch > GRENZEN["rutschen_px"]:
        fehler.append(f"Fuß rutscht {rutsch:.2f} px")
    if sprung > GRENZEN["sprung_px"]:
        fehler.append(f"Hand springt {sprung:.1f} px in einem Bild")
    # 5 Schleife schließt
    if bew.schleife and bew.bild(n) != bew.bild(0):
        fehler.append("Schleife: letztes Bild führt nicht ins erste")
    # 6 die Figur ist nie grün; höchstens eine grüne Stelle je Bild
    if '"gruen"' in json.dumps(bew.d):
        fehler.append("Die Figur ist nie grün (FIGUR.md, Farbe)")
    gruen = max(bew.bild(i).count(B.SIG) for i in range(n))
    mess["gruen_max"] = gruen
    if gruen > 1:
        fehler.append(f"{gruen} grüne Stellen in einem Bild")
    # 7 Dauer
    if not bew.schleife:
        s = max(bew.schluesselbilder()) / FPS
        mess["dauer_s"] = round(s, 2)
        lo, hi = GRENZEN["dauer_bewegung_s"]
        if not lo <= s <= hi:
            fehler.append(f"Dauer {s:.2f} s außerhalb {lo}–{hi} s")
    # 8 Endpose: das letzte Bild ist eine Vorlage, damit Bewegungen aneinanderpassen
    if "endpose" in bew.d:
        t = dict(bilder[n])
        soll = dict(VORGABE)
        soll.update(pose_teile(bew.d["endpose"]))
        soll["theta"], soll["ort"] = t["theta"], t["ort"]
        soll.update({x: v for x, v in bew.d.get("grund", {}).items() if x in ("merkmal", "gruen")})
        if zeichne(t) != zeichne(soll):
            fehler.append(f"endet nicht in der Vorlage {bew.d['endpose']}")
    # 9 Anschluss: das letzte Bild gleicht dem ersten der folgenden Bewegung
    alle_b = {x.name: x for x in bewegungen()}
    for name in bew.d.get("anschluss", []):
        if name not in alle_b:
            fehler.append(f"Anschluss an unbekannte Bewegung {name}")
        elif pose_ohne_ort(bilder[n]) != pose_ohne_ort(gedreht(alle_b[name].teile(0), bilder[n]["theta"])):
            fehler.append(f"passt nicht an {name}")
    mess["anschluss"] = bew.d.get("anschluss", [])
    # 10 Größe eines Bildes
    mess["bytes_je_bild_max"] = max(len(bew.bild(i).encode()) for i in range(n))
    return fehler, mess


# ── Kontaktbögen ────────────────────────────────────────────────────────────
MONO = A.MONO


def kontaktbogen(bew, k=0.72, schritt=2, je_zeile=12):
    x0, y0, w, h = rahmen(bew, k)
    w = max(w, 130 * k)
    kopf = 46
    zellen = list(range(0, bew.n + (0 if bew.schleife else 1), schritt))
    if not bew.schleife and zellen[-1] != bew.n:
        zellen.append(bew.n)
    zeilen = math.ceil(len(zellen) / je_zeile)
    zh = h + 28
    breite = 24 + min(len(zellen), je_zeile) * (w + 8)
    hoehe = kopf + zeilen * zh + 12
    schl = set(bew.schluesselbilder())
    ereig = {e["bild"]: e["name"] for e in bew.d.get("ereignisse", [])}
    s = f'<rect x="0" y="0" width="{f(breite)}" height="{f(hoehe)}" fill="{B.PAPIER}"/>'
    s += A.text(24, 22, f"{bew.d['name'].upper()} · {bew.d['id']}", 12, abstand="0.12em")
    s += A.text(24, 38, f"{bew.n} Bilder · {bew.n / FPS:.2f} s · {'Schleife · ' if bew.schleife else ''}"
                f"{bew.d['status']} · Bild 1 von {schritt}", 10, gewicht="400")
    vt = bew.d.get("vortrieb", 0.0)
    for j, i in enumerate(zellen):
        cx = 24 + (j % je_zeile) * (w + 8)
        cy = kopf + (j // je_zeile) * zh
        s += (f'<rect x="{f(cx)}" y="{f(cy)}" width="{f(w)}" height="{f(h)}" fill="{B.FL}" '
              f'stroke="{B.INK}" stroke-width="1.5"/>')
        inhalt = hocker_svg(bew, k) + zeichne(bew.teile(i), k)
        if vt and bew.schleife:
            d = B.richtung(bew.teile(i)["theta"])[0]
            vx, vy = B.iso(d[0] * vt * i / bew.n, d[1] * vt * i / bew.n, 0, k)
            inhalt = f'<g transform="translate({f(vx - B.iso(d[0] * vt / 2, d[1] * vt / 2, 0, k)[0])} 0)">{inhalt}</g>'
        boden = f'<line x1="{f(x0)}" y1="{f(2 * k)}" x2="{f(x0 + w)}" y2="{f(2 * k)}" stroke="{B.INK}" stroke-width="1.5"/>'
        s += (f'<svg x="{f(cx)}" y="{f(cy)}" width="{f(w)}" height="{f(h)}" viewBox="{f(x0)} {f(y0)} {f(w)} {f(h)}">'
              f'{boden}{inhalt}</svg>')
        marke = ""
        if i in schl:
            marke = f'<rect x="{f(cx)}" y="{f(cy + h + 7)}" width="8" height="8" fill="{B.INK}"/>'
        s += marke + A.text(cx + (12 if i in schl else 0), cy + h + 15, f"{i:03d}", 10)
        for e in range(i, i + schritt):
            if e in ereig:
                s += A.text(cx + w, cy + h + 15, ereig[e].upper(), 9, anker="end")
    return A.svg_datei(s, breite, hoehe, f"Hausfigur, Bewegung {bew.d['name']}, Kontaktbogen")


def uebersicht(bewegungen):
    teile, y, breite = [], 0, 0
    for bew in bewegungen:
        svg = kontaktbogen(bew)
        import re
        vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
        innen = svg[svg.index(">", svg.index("<title>")) + 1:]
        innen = innen[innen.index("</title>") + 8:] if "</title>" in innen else innen
        innen = svg[svg.index("</title>") + 8:svg.rindex("</svg>")]
        teile.append(f'<g transform="translate(0 {f(y)})">{innen}</g>')
        y += vb[3]
        breite = max(breite, vb[2])
    return A.svg_datei("".join(teile), breite, y, "Hausfigur, Bewegungen, Übersicht")


def bewegungen():
    pfade = sorted(p for p in glob.glob(os.path.join(QUELLE, "*.json")) if not p.endswith("regeln.json"))
    return [Bewegung(p) for p in pfade]


def alle():
    bs = bewegungen()
    dateien = {f"bewegung-{b.name}.svg": kontaktbogen(b) for b in bs}
    dateien["bewegung-uebersicht.svg"] = uebersicht(bs)
    return dateien


def bilder_json(bew):
    x0, y0, w, h = rahmen(bew)
    return {
        "id": bew.d["id"], "name": bew.d["name"], "version": bew.d["version"], "status": bew.d["status"],
        "fps": FPS, "mass": K, "schleife": bew.schleife, "vortrieb": bew.d.get("vortrieb", 0.0),
        "richtung": B.richtung(bew.teile(0)["theta"])[0],
        "viewBox": [round(x0, 1), round(y0, 1), round(w, 1), round(h, 1)],
        "hocker": hocker_svg(bew), "ereignisse": bew.d.get("ereignisse", []),
        "schluessel": bew.schluesselbilder(),
        "anschluss": bew.d.get("anschluss", []),
        "ort_anfang": [round(v, 2) for v in B.iso(*bew.teile(0)["ort"][:2], 0, K)],
        "ort_ende": [round(v, 2) for v in B.iso(*bew.teile(bew.n)["ort"][:2], 0, K)],
        "bilder": [bew.bild(i) for i in range(bew.n + (0 if bew.schleife else 1))],
    }


def main():
    if "--bilder" in sys.argv:
        ziel = sys.argv[sys.argv.index("--bilder") + 1]
        os.makedirs(ziel, exist_ok=True)
        for b in bewegungen():
            with open(os.path.join(ziel, f"{b.name}.bilder.json"), "w", encoding="utf-8") as fh:
                json.dump(bilder_json(b), fh, ensure_ascii=False)
        print(f"Bilder geschrieben nach {ziel}")
        return
    pruefen = "--check" in sys.argv
    fehler_alle = []
    for b in bewegungen():
        fehler, mess = pruefe(b)
        zeichen = "✗" if fehler else "✓"
        print(f"{zeichen} {b.name}: " + ", ".join(f"{k}={v}" for k, v in mess.items()))
        for x in fehler:
            print(f"    {x}")
        fehler_alle += [f"{b.name}: {x}" for x in fehler]
    dateien = alle()
    if pruefen:
        for name, inhalt in dateien.items():
            pfad = os.path.join(OUT, name)
            if not os.path.exists(pfad):
                fehler_alle.append(f"fehlt: {name}")
            elif open(pfad, encoding="utf-8").read() != inhalt:
                fehler_alle.append(f"nicht aktuell: {name}")
        vorhanden = set(os.listdir(OUT)) if os.path.isdir(OUT) else set()
        fehler_alle += [f"gehört zu keiner Bewegung: {n}" for n in sorted(vorhanden - set(dateien))]
        if fehler_alle:
            print("✗ Bewegungen:")
            for x in fehler_alle:
                print("  " + x)
            print("  'python3 scripts/build-bewegung.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(dateien)} Vorlagen Bewegung aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/bewegung/")
    if fehler_alle:
        sys.exit(1)


if __name__ == "__main__":
    main()
