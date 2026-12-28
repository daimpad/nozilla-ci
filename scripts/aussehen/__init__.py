"""Aussehen der Hausfigur: Haare, Bärte, Brillen, Hüte, Kleidung, Schuhe, Statur und
Merkmale des Körpers (FIGUR.md, „Aussehen“; entschieden am 23. 12. 2026 für alle Figuren).

    A.figur(theta=45, aussehen=("afro", "runde-brille", "rollkragen"))

TEILE nennt alle Namen mit ihrer Gruppe. Eine Figur trägt je Gruppe höchstens ein
Teil. Die Muster der Kleidung stehen einmal je SVG-Datei in <defs>: muster(svg).
"""

import contextlib
import functools

from shapely.ops import linemerge

from . import haare, kleidung, koerper, kopf
from .grund import INK, KO, MUSTER, WEISS, Form, Gestell, Koerper, Point, Polygon, R, U, affinity, box, cs, flach, sn

REIHE = (
    "statur",
    "haut",
    "augenpartie",
    "zaehne",
    "haare",
    "bart",
    "brille",
    "kopfbedeckung",
    "arm",
    "prothese",
    "schuhe",
    "kleidung",
    "guertel",
    "handschuhe",
    "schal",
)
GRUPPEN = {
    "statur": "Statur",
    "haut": "Haut",
    "augenpartie": "Augenpartie",
    "zaehne": "Zähne",
    "haare": "Frisur",
    "bart": "Bart",
    "brille": "Brille",
    "kopfbedeckung": "Kopfbedeckung",
    "arm": "Arm",
    "prothese": "Prothese",
    "kleidung": "Kleidung",
    "schuhe": "Schuhe",
    "guertel": "Gürtel",
    "handschuhe": "Handschuhe",
    "schal": "Schal",
}
_UMLAUTE = str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss", ",": None})


def schluessel(name):
    """„Fliege, Hosenträger“ → fliege-hosentraeger"""
    return name.lower().translate(_UMLAUTE).replace(" ", "-")


def _gruppe(name):
    if "bart" in name.lower() or name in ("Schnauzer", "Koteletten"):
        return "bart"
    return "brille" if "brille" in name.lower() or name == "Monokel" else "kopfbedeckung"


TEILE = {}
for _quelle in (haare, kopf, koerper, kleidung):
    for _n, _t in _quelle.TEILE.items():
        TEILE[schluessel(_n)] = {"gruppe": _gruppe(_n), **_t, "name": _n}


def pruefe(namen):
    """Fehlertext zu einer Auswahl oder None."""
    if not isinstance(namen, (list, tuple)):
        return "aussehen ist eine Liste von Namen"
    belegt = {}
    for n in namen:
        if n not in TEILE:
            return f"unbekanntes Aussehen „{n}“ (Namen: project/assets/figur/aussehen/aussehen.json)"
        g = TEILE[n]["gruppe"]
        if g in belegt:
            return f"„{belegt[g]}“ und „{n}“ gehören beide zu {GRUPPEN[g]}; je Gruppe höchstens ein Teil"
        belegt[g] = n
    return None


@functools.lru_cache(maxsize=None)
def _ordnung(namen):
    fehler = pruefe(namen)
    if fehler:
        raise ValueError(fehler)
    return tuple(sorted((TEILE[n] for n in namen), key=lambda t: REIHE.index(t["gruppe"])))


def _statur(namen):
    return next((t for t in _ordnung(namen) if t["gruppe"] == "statur"), {})


def skala(namen):
    """Größe der ganzen Figur (Kind 0,66), Strich und Muster bleiben."""
    return _statur(tuple(namen)).get("skala", 1)


def hat_brille(namen):
    return any(t["gruppe"] == "brille" for t in _ordnung(tuple(namen)))


def glaeser(namen):
    """Das Gestell der Brille (grund.py, Gestell), None ohne Brille; ein Monokel hat keins."""
    return next((p for t in _ordnung(tuple(namen)) if t["gruppe"] == "brille" for p in t.get("kopf", ()) if isinstance(p, Gestell)), None)


def baertig(namen):
    """Liegt ein Bart über dem Mund (Schnauzbart, Vollbart)? Er bleibt immer unter den Augen."""
    return any(t.get("mund_zu") or t.get("mund_haar") for t in _ordnung(tuple(namen)))


def mund(namen, mund):
    """Der Mund zum Aussehen: Ein Bart kann ihn verdecken, eine Zahnlücke zeigt sich im Lachen."""
    teile = _ordnung(tuple(namen))
    if any(t.get("mund_zu") or t.get("mund_haar") for t in teile):
        return "keiner"
    ersatz = {m: t["mund"] for t in teile if "mund" in t for m in ("laecheln", "froh", "lachen")}
    return ersatz.get(mund, mund)


# Unter einem vollen Bart öffnet sich der Mund nur beim Staunen, Warnen und Lachen: eine schwarze Öffnung, klein oder groß
BARTMUND = {"o": (2.2, 2.6), "warnen": (2.9, 2.3), "staunen": (3.3, 4.1), "lachen": (4.1, 3.4)}


def bartmund(namen, mund):
    """Halbe Breite und Höhe der Mundöffnung im Bart, sonst None."""
    return BARTMUND.get(mund) if any(t.get("mund_haar") for t in _ordnung(tuple(namen))) else None


def _masse(namen):
    """Maße aller Teile, die die Form der Figur selbst ändern (Statur, Beinprothese)."""
    return {n: v for t in _ordnung(namen) for n, v in t.get("masse", {}).items()}


@contextlib.contextmanager
def masse(namen):
    """Die Maße der Statur und einer Prothese gelten in kontur.py, solange die Figur gezeichnet wird."""
    neu = _masse(tuple(namen))
    alt = {n: getattr(KO, n) for n in neu}
    try:
        for n, v in neu.items():
            setattr(KO, n, v)
        yield
    finally:
        for n, v in alt.items():
            setattr(KO, n, v)


_SCHULTER, _HUEFTE, _KNOCHEN = KO.SCHULTER, KO.HUEFTE, sum(KO.KNOCHEN)


def _anpassen(schl, statur):
    """Arme und Beine einer Haltung auf die Maße der Statur bringen."""
    if not statur.get("masse"):
        return schl
    theta, arme, beine, *rest = schl
    vor = statur.get("arm_x", {})
    winkel = min(theta % 360, 360 - theta % 360)
    sx, sz = KO.SCHULTER
    f = sum(KO.KNOCHEN) / _KNOCHEN

    def arm(a, seite):
        if a[0] != "arm":  # Übergang zwischen zwei Haltungen
            return tuple(
                arm(x, seite) if isinstance(x, tuple) and x and x[0] in ("arm", "zwischen", "uebergang") else x
                for x in a
            )
        if a[3] != "haengend":
            return a
        dx = sx - _SCHULTER[0] + vor.get(("fern" if seite * sn(theta) > 0.1 else "nah", winkel), 0)
        return KO.arm([(x + dx, v, sz + (z - _SCHULTER[1]) * f) for x, v, z in a[1]], a[2], a[3], KO.KNOCHEN)

    d = KO.HUEFTE - _HUEFTE
    if d:
        rest = list(rest)
        if len(rest) > 4 and rest[4]:  # im Sitzen bleiben die Beine, der Rumpf sitzt auf derselben Höhe
            rest[3] -= d
        else:
            beine = tuple(
                tuple((x, v, z + d * (z - p[-1][2]) / max(p[0][2] - p[-1][2], 1)) for x, v, z in p) for p in beine
            )
    return (theta, tuple(arm(a, s) for a, s in zip(arme, (-1, 1))), beine, *rest)


@functools.lru_cache(maxsize=1024)
def _schichten(schl, namen):
    """Form der Figur und ihre Schichten im Grundmaß: (hinten, Kleid, davor, Kopf)."""
    teile = _ordnung(namen)
    statur = _statur(namen)
    form = KO.form.__wrapped__(*schl) if _masse(namen) else KO.form(*schl)
    K = Koerper(schl, form)
    # Erhobene Hände vor dem Kopf (am Kinn, am Ohr) liegen auch vor Haar und Bart
    kopf_ = [p for t in teile for p in t.get("kopf", ())]
    hell_ = [schluessel(t["name"]) in HELL for t in teile for p in t.get("kopf", ())]
    roh = [(z, i, f) for i, p in enumerate(kopf_) for z, f in p(schl[0])]
    hut = next((i for i, p in enumerate(kopf_) if getattr(p, "hut", None) is not None), None)
    if hut is not None:  # ein Hut verdrängt das Haar über seinem Rand
        weg = box(-80, -90, 80, kopf_[hut].hut)
        roh = [
            (z, i, Form(f.g.difference(weg), f.fuell, f.strich, f.hart, f.farbe, f.rund) if i < hut else f)
            for z, i, f in roh
        ]
    eng_ = [schluessel(t["name"]) in ENG for t in teile for p in t.get("kopf", ())]
    roh = _hell(roh, hell_, eng_)
    roh.sort(key=lambda q: (q[0] >= 0, q[0] if q[0] < 0 else 0, q[1]))
    gross = KO.KOPF_R / 15.5
    (hx, hy), neigung = form["kopf"], schl[9] if len(schl) > 9 else 0

    def am_kopf(f):
        g = affinity.translate(affinity.scale(f.g, gross, gross, origin=(0, 0)), hx, hy)
        if neigung:
            g = affinity.rotate(g, neigung, origin=(hx, hy + 0.95 * KO.KOPF_R))
        g = g.difference(K.hoch)
        return Form(g, f.fuell, f.strich, f.hart, f.farbe, f.rund)

    kleid = [f for t in teile if t.get("kleid") for f in flach([t["kleid"](K)])]
    flaechen = [f.g for f in kleid if f.fuell == INK and not f.strich]
    tinte = U(Point(), *flaechen).buffer(0.3).buffer(-1.5)
    innen = U(Point(), *form["linien"]).intersection(tinte)  # innere Linien auf Tinte stehen weiß
    hell = [Form(innen, "none", 1.8, farbe=WEISS, hart=True)] if not innen.is_empty else []
    davor = [f for t in teile if t.get("davor") for f in flach([t["davor"](K)])]
    ohne = lambda f: Form(f.g.difference(K.hals), f.fuell, f.strich, f.hart, f.farbe, f.rund)  # noqa: E731
    kleid = [f if f.strich else ohne(f) for f in kleid]
    return (
        form,
        _verbinden([am_kopf(f) for z, _, f in roh if z < 0]),
        kleid,
        hell + davor,
        _verbinden([am_kopf(f) for z, _, f in roh if z >= 0]),
    )


# Große Frisuren sind hell (FIGUR.md, „Aussehen“, entschieden am 23. 12. 2026): eine
# weiße Fläche mit Umriss statt einer Fläche aus Tinte, so groß wie der Kopf. Kleine Frisuren bleiben Tinte.
HELL = {
    "afro",
    "bob-mit-pony",
    "lang-mittelscheitel",
    "lang-gewellt",
    "pferdeschwanz",
    "halb-offen",
    "vokuhila",
    "lockenmaehne",
}


# Frisuren aus vielen Kugeln, deren Rand neben dem Gesicht schmal ausläuft: Dort endet das Haar am Kopf.
ENG = {"afro"}


def _hell(roh, hell, eng=()):
    """Die Flächen aus Tinte eines hellen Teils werden je Seite (hinter und vor dem Kopf) eine weiße
    Fläche mit Umriss; was weiß auf der Tinte stand, steht als Linie in Tinte darauf."""
    if not any(hell):
        return roh
    out, sammel = [], {}
    for z, i, f in roh:
        if not hell[i]:
            out.append((z, i, f))
        elif f.fuell == INK and f.strich < 1.3 and "Polygon" in f.g.geom_type:
            seite = z >= 0
            if seite not in sammel:
                sammel[seite] = [z, i, []]
                out.append(sammel[seite])
            sammel[seite][2].append(f.g.buffer(f.strich / 2))
        elif f.farbe == WEISS and f.fuell == "none":
            out.append((z, i, Form(f.g, "none", max(f.strich, 1.8), f.hart, INK, f.rund)))
        elif f.fuell == WEISS and not f.strich:
            continue
        else:
            out.append((z, i, f))
    def flaeche(gs):
        g = U(*gs).buffer(0.5).buffer(-0.5)
        return U(
            Point(),
            *[
                Polygon(t.exterior, [r for r in t.interiors if Polygon(r).area > 120])
                for t in getattr(g, "geoms", [g])
                if t.geom_type == "Polygon" and t.area > 1.5
            ],
        )

    fl = {seite: flaeche(q[2]) for seite, q in sammel.items()}
    # Haar hinter und vor dem Kopf ist eine Frisur mit einem Umriss: Vorn liegt genau der Teil der ganzen Form, den
    # die vordere Hälfte bedeckt. Zwei getrennt gerechnete Ränder ließen an der Naht Lücken und Stummel stehen
    # (Auftraggeber, 25. 12. 2026: „schließt nicht ab, links ist eine weiße Stelle“).
    if len(fl) == 2:
        ganz = flaeche([fl[False], fl[True]])
        ganz = ganz.buffer(0.7).buffer(-1.4).buffer(0.7)
        breit = fl[True].buffer(-1.3, join_style="mitre").buffer(1.3, join_style="mitre")
        fl = {False: ganz, True: flaeche([ganz.intersection(breit.buffer(0.9, join_style="mitre"))])}
    # Neben dem Kopf bleibt vom Haar nur, was breit genug ist: Ein schmaler Rand stünde als zweite Linie am
    # Umriss (Auftraggeber, 24. 12. 2026: „die Linien sind zu stark aneinander“). Dort endet das Haar am Kopf.
    schmal = Point()
    if any(e and h for e, h in zip(eng, hell)):
        aussen = U(*fl.values()).difference(U(Point(0, 0).buffer(R), box(-13, 0, 13, 60)))
        breit = aussen.buffer(-1.5).buffer(1.8)
        breit = U(Point(), *[t for t in getattr(breit, "geoms", [breit]) if t.area > 30])
        schmal = aussen.difference(breit).buffer(-0.05).buffer(0.15)
    if not schmal.is_empty:
        fl = {seite: flaeche([g.difference(schmal)]) for seite, g in fl.items()}
    # Wo das Haar vor dem Kopf an das Haar hinter ihm stößt, steht kein Umriss: Es ist eine Frisur.
    hinten = fl.get(False, Point()).difference(U(Point(0, 0).buffer(15.4), box(-13, 0, 13, 60)))
    if not hinten.is_empty:  # der Umriss endet am Haar dahinter und ragt nicht als Stummel hinein
        hinten = hinten.difference(fl[False].boundary.buffer(0.3))
    fertig = []
    for q in out:
        if not isinstance(q, list):
            fertig.append(q)
        elif q[0] < 0 or hinten.is_empty:
            fertig.append((q[0], q[1], Form(fl[q[0] >= 0], WEISS, 2.5)))
        else:
            rand = fl[True].boundary
            aussen = fl[False].boundary.buffer(0.2)
            rand = U(rand.difference(hinten), rand.intersection(aussen))
            if rand.geom_type == "MultiLineString":
                rand = linemerge(rand)
            rand = U(Point(), *[t for t in getattr(rand, "geoms", [rand]) if t.length > 3])
            fertig.append((q[0], q[1], Form(fl[True], WEISS, 0)))
            fertig.append((q[0], q[1], Form(rand, "none", 2.5)))
    return fertig


def _verbinden(formen):
    """Aufeinander folgende Formen ganz aus Tinte sind eine Fläche: dasselbe Bild mit weniger Pfaden."""
    out = []
    for f in formen:
        v = out[-1] if out else None
        art = (f.fuell, f.strich, f.hart, f.farbe, f.rund)
        if (
            v is not None
            and f.fuell == INK == f.farbe
            and art == (v.fuell, v.strich, v.hart, v.farbe, v.rund)
            and "Polygon" in f.g.geom_type
            and "Polygon" in v.g.geom_type
        ):
            out[-1] = Form(v.g.union(f.g), *art)
        else:
            out.append(f)
    return out


def _kontur(form, k, flaeche):
    S = form["flaeche"]
    d = " ".join(KO.umriss_pfad(r, k) for r in [S.exterior, *S.interiors])
    s = (
        f'<path d="{d}" fill="{flaeche}" fill-rule="evenodd" stroke="{INK}" stroke-width="{KO.UMRISS}" '
        f'stroke-linejoin="round"/>'
    )
    if form["linien"]:
        s += (
            f'<path d="{" ".join(KO._pfad(l.coords, k, False) for l in form["linien"])}" fill="none" stroke="{INK}" '
            f'stroke-width="{KO.UMRISS}" stroke-linecap="round" stroke-linejoin="round"/>'
        )
    return s


def zeichne(schl, namen, k):
    """Die Figur mit ihrem Aussehen, ohne Gesicht: (Form im Grundmaß, SVG im Maß k)."""
    namen = tuple(namen)
    return _gezeichnet(_anpassen(schl, _statur(namen)), namen, k)


@functools.lru_cache(maxsize=1024)
def _gezeichnet(schl, namen, k):
    """Wer steht, sieht in vielen Bildern einer Szene gleich aus: Sein Umriss wird nur einmal gerechnet."""
    form, hinten, kleid, davor, vorn = _schichten(schl, namen)
    svg = lambda l: "".join(f.svg(k) for f in l)  # noqa: E731
    s = svg(hinten) + _kontur(form, k, WEISS)
    if kleid:
        s += svg(kleid) + _kontur(form, k, "none")
    if davor:  # Der Kopf liegt vor Ausschnitt und Kragen: Sein Rand bleibt geschlossen
        d = " ".join(KO._pfad(l.coords, k, False) for l in form["kopfrand"])
        davor = svg(davor) + (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{KO.UMRISS}" stroke-linecap="round"/>' if d else "")
    else:
        davor = ""
    return form, s + davor + svg(vorn)


@functools.lru_cache(maxsize=None)
def ueberstand(namen):
    """Wie weit Haar, Hut und Kleidung über die Grundfigur stehen, im Grundmaß: (seitlich, oben)."""
    kopf_ = [p for t in _ordnung(namen) for p in t.get("kopf", ())]
    oben = seitlich = 0.0
    for th in range(0, 360, 45):
        for p in kopf_:
            for _, f in p(th):
                if not f.g.is_empty:
                    x0, y0, x1, _ = f.g.bounds
                    oben, seitlich = max(oben, -y0 - 15.5), max(seitlich, x1, -x0)
    if "poncho" in namen:
        seitlich = max(seitlich, 33)
    s = _statur(namen)
    hoch = s.get("masse", {}).get("KOPF_Z", KO.KOPF_Z) - KO.KOPF_Z
    return seitlich, oben + max(hoch, 0)


def muster(svg):
    """Die <defs> der Muster, die in einem SVG-Text vorkommen."""
    d = "".join(m for n, m in MUSTER.items() if f"url(#nz-au-{n})" in svg)
    return f"<defs>{d}</defs>" if d else ""


def muster_defs(svg, ids, raster=1.0):
    """Die Muster eines Szenenbilds mit den Kennungen des Bildes. Punkte sind Raster: Sie wachsen in
    einer Fahrt und verdichten sich am Halt (raster)."""
    out = ""
    for n, m in MUSTER.items():
        if f"url(#nz-au-{n})" in svg:
            out += m.replace('id="nz-au-', f'id="{ids}-au-').replace(
                " patternUnits", f' patternTransform="scale({raster:.4f})" patternUnits', 1
            )
    return out
