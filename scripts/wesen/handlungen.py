#!/usr/bin/env python3
"""Handlungen der Wesen und Tiere auf dem Gerüst (WESEN.md und TIERE.md, Abschnitt Bewegung in Szenen).

Eine Handlung ist spezifisch und kommt nur auf einen Auslöser der Szene (Schritt „handlung“ der Spur in
project/kamera/, eine Handlung je Wesen und Tier). Sie besteht aus Bewegungen auf der Hauskurve (15 Bilder,
Schläge kürzer), danach 33 Bilder Stand und 15 Bilder zurück in die Ruhe; der Loop setzt währenddessen aus.

Alles läuft auf denselben Gelenken wie der Loop: Drehen ("d"), Rücken ("s") und Stauchen ("k") im Raum.
Die Teile wählt jede Handlung über ihre Lage in der Zeichnung (u = x der Zeichnung, v = y; Boden v = 0),
so gilt sie für alle Fassungen eines Wesens. Wesen ist zugleich das Werkzeug, mit dem gang.py und
leben.py ihre Gelenke anhängen.
"""
import copy

import quelle as Q
import geruest as G
import ansichten as AL
import modelle as M
import loops as L
import relief

BH = Q.BH
WS, TI = BH.SP.WS, BH.SP.TI
figur, f = BH.figur, BH.f
INK, PAPIER = BH.INK, BH.PAPIER
HAUS = L.HAUS
STAND = 33          # Bilder Stand nach einer Handlung (VIDEO.md §6)
BEWEGUNG = 15       # Bilder einer Bewegung (500 ms)
PAUSE = 9           # Bilder Stand zwischen zwei Bewegungen einer Handlung

ACHSEN_VORN = {"bild": (0.0, 0.0, 1.0), "nick": (-1.0, 0.0, 0.0), "hoch": (0.0, 1.0, 0.0), "roll": (0.0, 0.0, 1.0)}
ACHSEN_SEITE = {"bild": (-1.0, 0.0, 0.0), "nick": (-1.0, 0.0, 0.0), "hoch": (0.0, 1.0, 0.0), "roll": (0.0, 0.0, 1.0)}


def ziel(t):
    """Teil, das die Gelenke trägt (in einer Gruppe das versetzte Teil darin)."""
    return t.t if isinstance(t, relief.Versetzt) else t


class Wesen:
    """Eine Fassung auf dem Gerüst mit Werkzeugen, um Teile zu wählen und ihnen Gelenke anzuhängen."""

    def __init__(self, key, stil):
        self.key, self.stil = key, stil
        self.name = key[len("tier:"):] if key.startswith("tier:") else key
        self.T, self.zeichen = AL.teile(key, stil)
        self.T = list(self.T)
        self.seite = M.SEITE.get(key, key.startswith("tier:"))
        self.fein = stil.startswith("verfeinert")
        self.ns = Q.NS_V if self.fein else (Q.NS_T if key.startswith("tier:") else Q.NS_B)
        self.lage = [self._lage(t) for t in self.T]
        self.bleibt = set()          # Teile, die beim Fortbewegen stehen bleiben (Ast, Truhe, Glas, Spur)

    def _lage(self, t):
        zb = getattr(ziel(t), "zbox", None)
        if zb:
            return zb
        a = G.Ansicht(90 if self.seite else 0)
        try:
            t.zeichne(a)
        except Exception:
            pass
        b = tuple(a.box)
        return b if b[0] != float("inf") else (0.0, 0.0, 0.0, 0.0)

    # ── Raum ──
    def raum(self, u, v, q=0.0):
        """Punkt der Zeichnung (u, v) im Raum; q liegt quer zur Zeichnung (vorn: zum Betrachter)."""
        return (q, v, u) if self.seite else (u, v, q)

    def achse(self, n):
        return (ACHSEN_SEITE if self.seite else ACHSEN_VORN)[n]

    def vor(self):
        """Richtung, in die das Wesen schaut und geht (im Profil nach rechts)."""
        return (0.0, 0.0, 1.0)

    # ── Wahl der Teile ──
    def wahl(self, u0=-1e9, v0=-1e9, u1=1e9, v1=1e9, gl=None, art=None, ohne=(), mitte=True, nr=None, nicht=None):
        """Indizes der Teile, deren Mitte (oder ganze Lage, mitte=False) im Rechteck liegt."""
        out = []
        for i, t in enumerate(self.T):
            if i in ohne:
                continue
            if nr is not None and i not in nr:
                continue
            x0, y0, x1, y1 = self.lage[i]
            if mitte:
                cu, cv = (x0 + x1) / 2, (y0 + y1) / 2
                if not (u0 <= cu <= u1 and v0 <= cv <= v1):
                    continue
            elif not (x0 >= u0 and x1 <= u1 and y0 >= v0 and y1 <= v1):
                continue
            if gl and not any(g[0] == gl for g in getattr(ziel(t), "gelenke", ())):
                continue
            if art and not isinstance(ziel(t), art):
                continue
            if nicht and isinstance(ziel(t), nicht):
                continue
            out.append(i)
        return out

    def gl(self, name):
        return self.wahl(gl=name)

    def alle(self, ohne=()):
        return [i for i in range(len(self.T)) if i not in ohne and i not in self.bleibt]

    def augen(self):
        return self.wahl(art=G.Kugelauge)

    def box(self, idx):
        L_ = [self.lage[i] for i in idx]
        return (min(b[0] for b in L_), min(b[1] for b in L_), max(b[2] for b in L_), max(b[3] for b in L_))

    # ── Gelenke ──
    def haenge(self, idx, gelenk):
        """Gelenk vor die übrigen hängen (es wirkt nach ihnen: Körper vor Kopf vor Ohr)."""
        for i in idx:
            t = ziel(self.T[i])
            t.gelenke = (gelenk,) + tuple(getattr(t, "gelenke", ()))

    def dreh(self, idx, name, u, v, achse, grad, q=0.0):
        self.haenge(idx, (name, "d", self.raum(u, v, q), self.achse(achse), grad))

    def schieb(self, idx, name, du=0.0, dv=0.0, dq=0.0):
        self.haenge(idx, (name, "s", self.raum(du, dv, dq)))

    def mass(self, idx, name, u, v, ku=1.0, kv=1.0, kq=1.0, q=0.0, k0=None):
        """Stauchen um (u, v): Faktor k0 + (k − k0)·w je Richtung (k0 = 1, oder z. B. 0: wächst aus dem Nichts)."""
        k = (kq, kv, ku) if self.seite else (ku, kv, kq)
        g = (name, "k", self.raum(u, v, q), k)
        if k0 is not None:
            g += ((k0, k0, k0),)
        self.haenge(idx, g)

    def weg(self, idx, name, d=1.0):
        """Rücken in Blickrichtung (Fortbewegen)."""
        self.haenge(idx, (name, "s", (0.0, 0.0, d)))

    def neu(self, t, kanal, ab=0.02):
        """Neues Teil, das nur da ist, solange der Kanal über ab steht."""
        t.nur_da = lambda A, k=kanal, s=ab: A.get(k, 0.0) > s
        self.T.append(t)
        a = G.Ansicht(90 if self.seite else 0)
        try:
            t.zeichne(a)
            self.lage.append(tuple(a.box))
        except Exception:
            self.lage.append((0, 0, 0, 0))
        return len(self.T) - 1

    def kopie(self, idx, kanal):
        """Kopien der Teile idx (neuer Kopf), nur da, solange der Kanal steht. Gibt die neuen Indizes."""
        out = []
        for i in idx:
            t = copy.copy(self.T[i])
            if isinstance(t, relief.Versetzt):
                t.t = copy.copy(t.t)
            t.nur_da = lambda A, k=kanal: A.get(k, 0.0) > 0.02
            self.T.append(t)
            self.lage.append(self.lage[i])
            out.append(len(self.T) - 1)
        return out

    def verschwindet(self, idx, kanal, ab=0.98):
        for i in idx:
            alt = getattr(self.T[i], "nur_da", None)
            self.T[i].nur_da = (lambda A, k=kanal, s=ab, alt=alt: A.get(k, 0.0) < s and (alt is None or alt(A)))


# ── Ablauf: Kanäle über die Zeit ─────────────────────────────────────────────────────────────────────────

def ablauf_laenge(spur):
    return max(e[0] + e[1] for e in spur) if spur else 0


RUHE = {"lid": -1.0}       # Wert eines Kanals in Ruhe (Lid oben), sonst 0


def kanaele(spur, j):
    """Werte aller Kanäle im Bild j einer Spur [(ab, bilder, {kanal: ziel})]: jeder Kanal gleitet auf der
    Hauskurve von seinem vorigen Wert zum Ziel; „zu“ schaltet hart am Anfang seines Schritts."""
    werte = {}
    for eintrag in sorted(spur, key=lambda s: s[0]):
        ab, n, ziele = eintrag[:3]
        hart = len(eintrag) > 3 and eintrag[3]
        for k, v in ziele.items():
            alt = werte.get(k, RUHE.get(k, 0.0))
            if k == "zu" or hart:
                if j >= ab:
                    werte[k] = v
                continue
            if j >= ab + n:
                werte[k] = v
            elif j >= ab:
                u = (j - ab + 1) / n if n else 1.0
                werte[k] = alt + (v - alt) * HAUS(min(1.0, u))
            else:
                werte.setdefault(k, alt)
    return werte


def pose(werte):
    """POSE des Gerüsts aus den Werten der Kanäle."""
    a = {k: v for k, v in werte.items() if k not in ("zu", "lid", "bx", "by", "bw") and abs(v) > 1e-4}
    p = {"a": a, "zu": werte.get("zu", 0) >= 0.5}
    if "lid" in werte and werte["lid"] > -0.97:
        p["lid"] = werte["lid"]
    if werte.get("bw", 0) > 1e-3:
        p["blick"] = (werte.get("bx", 0.0), werte.get("by", 0.0), werte["bw"])
    return p


def zeichne(W, grad, werte=None, zeichen=True):
    G.POSE.clear()
    if werte:
        G.POSE.update(pose(werte))
    try:
        return G.zeichne(W.T, grad, W.zeichen if zeichen else None)
    finally:
        G.POSE.clear()


def handlung(*bewegungen, stand=STAND, bleiben=(), hart=()):
    """Spur aus Bewegungen, die nacheinander laufen: (bilder, ziele), [(ab, bilder, ziele), …] (ab relativ
    zum Beginn der Bewegung) oder "pause" (PAUSE Bilder Stand). Am Ende STAND Bilder Stand, dann in
    BEWEGUNG Bildern zurück in die Ruhe (außer den Kanälen in bleiben). Gibt (spur, ende der Handlung)."""
    spur, t = [], 0
    for b in bewegungen:
        if b == "pause":
            t += PAUSE
            continue
        if isinstance(b, tuple):
            b = [(0,) + b]
        ende = t
        for ab, n, z in b:
            spur.append((t + ab, n, z))
            ende = max(ende, t + ab + n)
        t = ende
    ks = {k for e in spur for k in e[2] if k not in bleiben}
    spur.append((t + stand, BEWEGUNG, {k: RUHE.get(k, 0.0) for k in ks if k not in hart}))
    # Kanäle in hart springen am Ende der Rückkehr zurück (harter Zustandswechsel, Dauer 0)
    if hart:
        spur.append((t + stand + BEWEGUNG, 0, {k: RUHE.get(k, 0.0) for k in ks if k in hart}, True))
    return spur, t


def schlaege(kanal, werte, hin=4, zurueck_=4, abstand=None, ab=0):
    """Rhythmische Schläge eines Kanals (wie die Regung): je Wert hin, dann zurück auf 0."""
    abstand = abstand or hin + zurueck_
    out = []
    for i, v in enumerate(werte):
        t = ab + i * abstand
        out += [(t, hin, {kanal: v}), (t + hin, zurueck_, {kanal: 0.0})]
    return out


def flattern(kanal, ab, n, periode=6, lo=-1.0, hi=1.0):
    """Schnelle Schläge eines Kanals (Flügel) zwischen lo und hi über n Bilder."""
    out, t, oben = [], ab, True
    h = max(1, periode // 2)
    while t < ab + n:
        out.append((t, h, {kanal: hi if oben else lo}))
        t += h
        oben = not oben
    out.append((t, h, {kanal: 0.0}))
    return out


# ── Neue Teile einer Handlung (Span, Regen, Flügel, Raster) ─────────────────────────────────────────────

def span(W, u, v, kanal, fall=36.0, drift=0.0, dreh=120.0):
    """Ein Span (kleines Rechteck in Tinte), der von (u, v) zu Boden fällt, solange der Kanal läuft."""
    ns = W.ns

    def mach(X, Y, a):
        return ns.flaeche(f"M{f(X - 2.2)},{f(Y - 1.2)} L{f(X + 2.2)},{f(Y - 1.2)} L{f(X + 2.2)},{f(Y + 1.2)} "
                          f"L{f(X - 2.2)},{f(Y + 1.2)} Z", ns.INK, 1.5)
    t = G.Bild(W.raum(u, v, 6.0), mach, plus=40, box=lambda a: (-3, -2, 3, 2))
    i = W.neu(t, kanal)
    W.dreh([i], kanal, u, v, "bild", dreh, q=6.0)
    W.schieb([i], kanal, drift, fall)
    return i


def regen(W, u, v0, v1, kanal, schraeg=-3.0):
    """Ein Regenstrich in Tinte, der von oben wächst, solange der Kanal steht."""
    ns = W.ns
    t = G.Strang([W.raum(u, v0, 4.0), W.raum(u + schraeg, v1, 4.0)], lambda d: ns.linie(d, 2.5), plus=30)
    i = W.neu(t, kanal)
    W.mass([i], kanal, u, v0, 1.0, 1.0, 1.0, q=4.0, k0=0.0)
    return i


def fluegel_neu(W, u, v, laenge, breite, kanal, schlag, breit_q=6.0):
    """Zwei Flügel für Vögel ohne eigenen Flügel in der Zeichnung (Profil): Platten an der Schulter (u, v),
    die nach hinten liegen und beim Fliegen um die Längsachse schlagen. Nur da, solange kanal steht."""
    ns = W.ns
    P = [(0, -1.5), (-laenge * 0.5, -1.0), (-laenge, breite * 0.3), (-laenge * 0.78, breite * 0.75),
         (-laenge * 0.35, breite), (0, breite * 0.55)]
    d = G.form(P)
    out = []
    for seite_, grad in ((-1, 1), (1, -1)):
        o = W.raum(u, v, seite_ * breit_q)
        t = G.Platte(d, (0, 0), o, (0.0, 0.0, 1.0), (seite_ * 1.0, 0.0, 0.0),
                     lambda dd: ns.flaeche(dd, ns.FL, 2.5), plus=8 if seite_ < 0 else -8)
        i = W.neu(t, kanal)
        # angelegt liegt der Flügel flach (von der Seite nur eine Kante); er hebt sich um die Längsachse
        W.haenge([i], (schlag, "d", o, (0.0, 0.0, 1.0), grad * 35.0))
        W.haenge([i], (kanal, "d", o, (0.0, 0.0, 1.0), grad * 55.0))
        out.append(i)
    return out


_RASTER = [0]


class Raster(G.Teil):
    """Raster auf der Haut eines Körpers (Chamäleon): Punkte in Tinte, auf den Umriss des Körpers
    beschnitten, die vom Kopf zum Schwanz hin erscheinen, solange der Kanal wächst (nie über Deckkraft)."""

    def __init__(self, W, k, kanal, kopf_u, schwanz_u, weiss=False):
        self.W, self.k, self.kanal, self.kopf_u, self.schwanz_u, self.weiss = W, k, kanal, kopf_u, schwanz_u, weiss
        self.tiefe_plus = 0.0

    def anker(self):
        return self.k.anker()

    def tiefe(self, a):
        return self.k.tiefe(G.gestellt(self.k, G.basis(a))) + 0.004

    def zeichne(self, a):
        import re
        w = (G.POSE.get("a") or {}).get(self.kanal, 0.0)
        if w <= 0.01:
            return ""
        b = G.Ansicht(a.grad)
        svg = self.k.zeichne(G.gestellt(self.k, b) if isinstance(a, G.Gestellt) else b)
        m = re.search(r'<path d="([^"]+)"', svg)
        if not m:
            return ""
        d = m.group(1)
        P = [p for pts, _ in G.zerlege(d) for p in pts]
        x0, y0 = min(p[0] for p in P), min(p[1] for p in P)
        x1, y1 = max(p[0] for p in P), max(p[1] for p in P)
        Xk = a.xy(self.W.raum(self.kopf_u, (y0 + y1) / 2))[0]
        Xs = a.xy(self.W.raum(self.schwanz_u, (y0 + y1) / 2))[0]
        quer = abs(Xk - Xs) < 6
        s, schritt = "", 4.2
        y = y0 + schritt / 2
        reihe = 0
        while y < y1:
            x = x0 + (schritt / 2 if reihe % 2 else 0)
            while x < x1:
                if quer:
                    t = (y - y0) / max(1e-3, y1 - y0)           # von vorn: von oben nach unten
                else:
                    t = (Xk - x) / (Xk - Xs)                      # vom Kopf zum Schwanz
                if t <= w:
                    s += f'<circle cx="{f(x)}" cy="{f(y)}" r="0.9" fill="{"#FFFFFF" if self.weiss else INK}"/>'
                x += schritt
            y += schritt * 0.87
            reihe += 1
        _RASTER[0] += 1
        n = f"raster{_RASTER[0]}"
        return f'<clipPath id="{n}"><path d="{d}"/></clipPath><g clip-path="url(#{n})">{s}</g>'


# ── Handlungen je Wesen und Tier (Liste im Konzept-Dokument; Vorschlag) ─────────────────────────────────
# Jede Funktion hängt den Teilen ihre Gelenke an (zuerst die Teile, zuletzt der ganze Körper) und gibt
# (spur, ende) zurück. Kanäle des Loops (fluegel_l, finger, rad …) dürfen mitlaufen.

HANDLUNGEN = {}


def handlung_von(name, text):
    def reg(fn):
        HANDLUNGEN[name] = (text, fn)
        return fn
    return reg


@handlung_von("yeti", "Thema wird übergangen: wächst ein Stück und schaut weg")
def h_yeti(W):
    gesicht = W.wahl(-40, -140, 40, -90)
    W.dreh(gesicht, "h_weg", 0, -110, "hoch", -30)
    W.mass(W.alle(), "h_gross", 0, 2, 1.15, 1.15, 1.15)
    return handlung((BEWEGUNG, {"h_gross": 1}), "pause",
                    (BEWEGUNG, {"h_weg": 1, "bx": -0.9, "by": -0.1, "bw": 1}))


@handlung_von("gorilla", "jemand gibt an: richtet sich auf, breitet die Arme aus")
def h_gorilla(W):
    W.dreh(W.wahl(-80, -100, -25, -38), "h_arm", -46, -88, "bild", 55)
    W.dreh(W.wahl(25, -100, 80, -38), "h_arm", 46, -88, "bild", -55)
    W.mass(W.alle(), "h_auf", 0, 0, 0.97, 1.08, 1.0)
    return handlung((BEWEGUNG, {"h_auf": 1, "h_arm": 1}))


@handlung_von("ideenvogel", "Einfall: Kopf hoch, Federn stellen sich (danach wird der Blitz grün)")
def h_ideenvogel(W):
    W.dreh(W.wahl(-12, -112, -3.5, -88), "h_schopf", -7, -90, "bild", -20)
    W.dreh(W.wahl(3.5, -112, 12, -88), "h_schopf", 7, -90, "bild", 20)
    W.mass(W.wahl(-3, -112, 3, -88), "h_schopf", 0, -90, 1, 1.25, 1)
    W.dreh(W.wahl(-20, -112, 20, -54), "h_kopf", 0, -56, "nick", -14)
    W.mass(W.alle(), "h_streck", 0, 0, 0.97, 1.05, 1)
    return handlung((BEWEGUNG, {"h_kopf": 1, "h_schopf": 1, "h_streck": 1, "fluegel_l": 0.7, "fluegel_r": 0.7}))


@handlung_von("schnecke", "Eile: zieht die Fühler ein, gähnt")
def h_schnecke(W):
    for u0, u1, basis in ((18, 40, 28), (42, 70, 52)):
        stiel = W.wahl(u0, -80, u1, -40, art=G.Bild)
        auge = W.wahl(u0 - 8, -95, u1 + 4, -60, art=G.Kugelauge)
        W.mass(stiel, "h_ein", basis, -45, 1, 0.35, 1)
        W.schieb(auge, "h_ein", 0, 20)
    W.mass(W.wahl(26, -42, 50, -12, art=G.Bild), "h_gaehn", 38, -27, 1.15, 1.8, 1)
    return handlung((BEWEGUNG, {"h_ein": 1}), "pause",
                    [(0, BEWEGUNG, {"h_gaehn": 1}), (0, 1, {"zu": 1}), (BEWEGUNG + 12, BEWEGUNG, {"h_gaehn": 0}),
                     (2 * BEWEGUNG + 12, 1, {"zu": 0})])


@handlung_von("eule", "Fehler im Gesagten: hebt den Federfinger, beugt sich vor und doziert")
def h_eule(W):
    W.dreh(W.alle(), "h_vor", 0, 0, "nick", 9)
    return handlung((BEWEGUNG, {"finger": 1.3, "h_vor": 1, "lid": -0.2}), "pause",
                    [(0, 5, {"h_vor": 0.35}), (5, 5, {"h_vor": 1}), (10, 5, {"h_vor": 0.35}), (15, 5, {"h_vor": 1})])


@handlung_von("datenhamster", "Dokument taucht auf: stopft es in die Backe, die Backen wachsen")
def h_datenhamster(W):
    akten = W.gl("akten")
    haende = [i for i in W.wahl(-14, -26, 14, -8, nicht=relief.Rumpf) if i not in akten]
    W.mass(akten, "h_stopf", 0, -28, 0.0, 0.0, 0.0)
    W.schieb(akten, "h_stopf", 16, -12)
    W.schieb(haende, "h_stopf", 6, -8)
    kopf = W.wahl(-36, -66, 36, -20, art=relief.Rumpf) + W.wahl(-20, -70, 20, -52, art=G.Platte)
    W.mass(kopf, "h_backe", 0, -40, 1.22, 1.02, 1.1)
    return handlung((BEWEGUNG, {"h_stopf": 1}), "pause", (BEWEGUNG, {"h_backe": 1}))


@handlung_von("goldfisch", "Rückbezug auf Früheres: stutzt (das Fragezeichen erscheint mit dem Gesicht)")
def h_goldfisch(W):
    glas = W.wahl(-40, -64, 40, 1, mitte=False, art=G.Bild)
    blasen = W.wahl(18, -50, 28, -36, art=G.Bild)
    fisch = W.alle(ohne=glas + blasen)
    W.dreh(fisch, "h_stutz", 2, -30, "bild", -10)
    W.schieb(fisch, "h_stutz", -5, 0)
    return handlung((6, {"h_stutz": 1, "bx": -0.5, "by": -0.3, "bw": 1}), "pause", (BEWEGUNG, {"h_stutz": 0.35}))


@handlung_von("krake", "viele Aufgaben: greift mit jedem Arm nach etwas anderem")
def h_krake(W):
    werte = [-2.4, 2.2, -2.0, 2.4, -2.2, 2.0]
    return handlung([(3 * i, BEWEGUNG, {f"arm{i + 1}": werte[i]}) for i in range(6)]
                    + [(0, 6, {"bx": -0.8, "bw": 1}), (12, 6, {"bx": 0.8}), (24, 6, {"bx": 0})])


@handlung_von("papagei", "Schlagwort fällt: Schnabel im Takt (das Stichwort steht als Einblendung ein zweites Mal)")
def h_papagei(W):
    W.dreh(W.wahl(-10, -60, 20, -28, art=G.Bild), "h_schnabel", 5, -52, "bild", 16)
    return handlung(schlaege("h_schnabel", [1, 1, 1], 4, 4, 11) + schlaege("oben", [1, 1, 1], 4, 4, 11))


@handlung_von("strauss", "Problem wird genannt: steckt den Kopf tiefer, der Po geht hoch (ohne Zittern)")
def h_strauss(W):
    import leben as LB
    LB.strauss_hals(W, "h_hals", 11.0)
    return handlung((BEWEGUNG, {"h_hals": 1}))


@handlung_von("faultier", "Frist fällt: die Lider fallen zu")
def h_faultier(W):
    W.dreh(W.wahl(-23, -80, 23, -50), "h_kopf", 0, -52, "nick", 12)
    return handlung((BEWEGUNG, {"lid": 0.1}), "pause", [(0, BEWEGUNG, {"lid": 0.75, "h_kopf": 1}),
                                                       (BEWEGUNG + 4, 1, {"zu": 1})])


@handlung_von("schatzdrache", "jemand will etwas: zieht die Truhe heran, die Arme fest darum")
def h_schatzdrache(W):
    truhe = W.wahl(-33, -47, 33, -1, mitte=False, art=G.Bild)
    arm_l, arm_r = W.wahl(-40, -58, -10, -30, ohne=truhe), W.wahl(10, -58, 40, -30, ohne=truhe)
    W.dreh(arm_l, "h_arme", -16, -50, "bild", -30)
    W.dreh(arm_r, "h_arme", 16, -50, "bild", 30)
    oben = W.wahl(-60, -112, 60, -56, ohne=arm_l + arm_r)
    W.schieb(oben, "h_arme", 0, 4)
    W.schieb(truhe, "h_arme", 0, -1, -6)
    return handlung((BEWEGUNG, {"h_arme": 1, "lid": -0.25, "by": 0.3, "bw": 1}))


@handlung_von("hydra", "Problem gelöst: ein Kopf geht, zwei wachsen nach")
def h_hydra(W):
    m = W.gl("kopf_m")
    neu1, neu2 = W.kopie(m, "h_neu"), W.kopie(m, "h_neu")
    for c, g in ((neu1, -24), (neu2, 24)):
        W.mass(c, "h_neu", 0, -36, 0.9, 0.9, 0.9, k0=0.0)
        W.dreh(c, "h_neu", 0, -36, "bild", g)
    W.mass(m, "h_weg", 0, -36, 0.0, 0.0, 0.0)
    W.verschwindet(m, "h_weg")
    return handlung((BEWEGUNG, {"h_weg": 1}), "pause", (BEWEGUNG, {"h_neu": 1}))


@handlung_von("chamaeleon", "neue Umgebung: die Haut nimmt deren Raster an")
def h_chamaeleon(W):
    for i in W.wahl(-32, -50, 20, -15, art=(relief.Rumpf,)):
        k = W.T[i]
        r = Raster(W, k, "h_raster", 46, -48, weiss=W.stil == "flaechig")
        r.gelenke = getattr(k, "gelenke", ())
        W.T.append(r)
        W.lage.append(W.lage[i])
    return handlung((BEWEGUNG, {"h_raster": 1}))


@handlung_von("lemminge", "einer läuft los: alle folgen bis zur Kante, der vorderste fällt hinunter")
def h_lemminge(W):
    A, B = W.wahl(-82, -60, -50, -10, ohne=[0]), W.wahl(-50, -60, -18, -10, ohne=[0])
    C = W.wahl(5, -60, 45, -10)
    for idx, k in ((B, "h_b"), (A, "h_a")):
        W.schieb(idx, k, 26, 0)
        W.schieb(idx, k + "h", 0, -9)
    # der vorderste tritt über die Kante, sieht hinunter, staunt, kippt und fällt bis auf den Boden darunter
    W.dreh(C, "h_kipp", 31, -16, "bild", 38)
    W.schieb(C, "h_fall", 0, 16)
    W.schieb(C, "h_c", 22, 0)
    hop = lambda k: [(0, BEWEGUNG, {k: 1}), (0, 7, {k + "h": 1}), (7, 8, {k + "h": 0})]
    return handlung(hop("h_b"), [(-6, BEWEGUNG, {"h_a": 1}), (-6, 7, {"h_ah": 1}), (1, 8, {"h_ah": 0})],
                    "pause", (BEWEGUNG, {"h_c": 1}), "pause",
                    (6, {"by": 0.85, "bx": 0.25, "bw": 1}), "pause",
                    [(0, 8, {"h_fall": 1}), (0, 8, {"h_kipp": 1})],
                    hart=("h_c", "h_fall", "h_kipp"))


@handlung_von("biber", "Arbeit beginnt: nagt, Späne fallen")
def h_biber(W):
    kopf = W.wahl(-30, -80, 30, -36)
    W.dreh(kopf, "h_nag", 0, -36, "nick", 7)
    spaene = []
    for n, (du, drift, dreh) in enumerate(((-3, -10, 140), (3, 8, -110), (0, -4, 200), (5, 12, -160))):
        span(W, du, -37, f"h_span{n}", fall=36, drift=drift, dreh=dreh)
        spaene.append(f"h_span{n}")
    S = [(3 + 7 * n, 12, {k: 1}) for n, k in enumerate(spaene)]
    return handlung(schlaege("h_nag", [1] * 6, 3, 3) + S, bleiben=spaene)


@handlung_von("pfau", "Auftritt vor anderen: klappt das Rad zu und schlägt es weit auf")
def h_pfau(W):
    rad = W.gl("rad")
    W.mass(rad, "h_zu", 0, -32, 0.3, 0.75, 1)
    W.mass(rad, "h_auf", 0, -32, 1.12, 1.06, 1)
    return handlung((BEWEGUNG, {"h_zu": 1}), "pause", (BEWEGUNG, {"h_zu": 0, "h_auf": 1}),
                    schlaege("rad", [1, -1, 1, -1], 2, 2))


@handlung_von("angsthase", "Risiko fällt: duckt sich, die Ohren legen sich an")
def h_angsthase(W):
    W.dreh(W.gl("ohr_l"), "h_ohr", -9, -62, "nick", -80)
    W.dreh(W.gl("ohr_r"), "h_ohr", 9, -62, "nick", -80)
    W.mass(W.alle(), "h_duck", 0, 0, 1.06, 0.86, 1)
    return handlung((BEWEGUNG, {"h_ohr": 1, "h_duck": 1, "by": -0.6, "bw": 1}))


@handlung_von("kugelfisch", "Wichtigkeit: bläst sich auf, lässt danach Luft ab")
def h_kugelfisch(W):
    W.mass(W.alle(), "h_auf", 0, -40, 1.3, 1.3, 1.3)
    return handlung((BEWEGUNG, {"h_auf": 1}))


@handlung_von("bedenkentraeger", "Vorschlag fällt: die Wolke zieht auf, der Regen wird dichter")
def h_bedenkentraeger(W):
    W.mass(W.wahl(-20, -110, 20, -70, art=G.Bild), "h_wolke", 0, -100, 1.25, 1.25, 1)
    regen_ = [regen(W, u, -86, -78, "h_regen") for u in (-14, -6, 2, 10, 18)]
    W.mass(regen_, "h_wolke", 0, -100, 1.25, 1.25, 1)
    return handlung((BEWEGUNG, {"h_wolke": 1, "arm": 1}), "pause", (BEWEGUNG, {"h_regen": 1}))


@handlung_von("erdmaennchen", "etwas Neues: richtet sich auf, dreht den Kopf dorthin")
def h_erdmaennchen(W):
    W.dreh(W.wahl(-20, -90, 20, -55), "h_kopf", 0, -68, "hoch", -35)
    W.mass(W.alle(), "h_auf", 0, 0, 1, 1.08, 1)
    return handlung((BEWEGUNG, {"h_auf": 1}), "pause", (BEWEGUNG, {"h_kopf": 1, "bx": -0.9, "bw": 1}))


@handlung_von("sturer-bock", "Widerspruch: stemmt die Beine, schüttelt den Kopf")
def h_sturer_bock(W):
    kopf = W.gl("kopf")
    W.dreh(kopf, "h_schuettel", 0, -50, "hoch", 18, q=10.0)
    beine = W.wahl(-20, -18, 20, 1, art=G.Bild)
    for i in beine:
        x0, _, x1, _ = W.lage[i]
        u = (x0 + x1) / 2
        q = -26.0 if abs(u) > 10 else 6.0           # Hinterbeine außen und hinten, Vorderbeine innen und vorn
        W.dreh([i], "h_stemm", u, -16, "bild", 7 if u > 0 else -7, q=q)
        W.dreh([i], "h_stemm", u, -16, "nick", 14 if q > 0 else -14, q=q)
    W.mass(W.alle(), "h_stemm", 0, 0, 1.0, 0.96, 1)
    return handlung((BEWEGUNG, {"h_stemm": 1, "kopf": 0.4}),
                    [(0, 5, {"h_schuettel": 1}), (5, 5, {"h_schuettel": -1}), (10, 5, {"h_schuettel": 1}),
                     (15, 5, {"h_schuettel": -1}), (20, 5, {"h_schuettel": 0})])


# ── Tiere ──

def abheben(W, kanal_hoch, hoehe, vor, flug, schlag):
    """Ganzer Vogel hebt um hoehe ab und kommt vor Einheiten voran (Kanal kanal_hoch, 0 … 1)."""
    W.schieb(W.alle(), kanal_hoch, vor, -hoehe)


@handlung_von("taube", "Störung: fliegt auf")
def h_taube(W):
    fluegel_neu(W, 0, -34, 30, 18, "h_flug", "h_schlag")
    W.mass(W.alle(), "h_hock", 0, 0, 1.04, 0.9, 1)
    abheben(W, "h_hoch", 46, 18, "h_flug", "h_schlag")
    schlag = flattern("h_schlag", 4, 50, periode=6)
    return handlung([(0, 4, {"h_hock": 1}), (4, 4, {"h_hock": 0, "h_flug": 1}),
                     (4, BEWEGUNG, {"h_hoch": 1})] + schlag, stand=STAND)


@handlung_von("spatz", "Krümel: pickt")
def h_spatz(W):
    beine = W.wahl(-6, -7, 9, 1, art=G.Bild)
    W.dreh(W.alle(ohne=beine), "h_pick", 2, -5, "bild", 32)
    return handlung(schlaege("h_pick", [1, 1], 4, 4, 10))


@handlung_von("hund", "Ankunft: setzt sich, bellt")
def h_hund(W):
    beine = [i for i, t in enumerate(W.T) if isinstance(t, G.Kugelzug)]
    hinten = [i for i in beine if W.T[i].K[0][0][2] < 0]
    oben = W.alle(ohne=beine)
    W.mass(hinten, "h_sitz", -18, 0, 1.4, 0.5, 1)
    W.dreh(oben, "h_sitz", 14, -26, "bild", -22)
    maul = W.wahl(36, -46, 46, -40, nicht=G.Kugelauge)
    W.mass(maul, "h_bell", 40, -43, 1.2, 3.0, 1)
    W.dreh(oben, "h_bell", 14, -26, "bild", -4)
    return handlung((BEWEGUNG, {"h_sitz": 1}), "pause", schlaege("h_bell", [1, 1], 3, 4, 9))


@handlung_von("katze", "Störung: springt auf (Ruhe: putzt sich, nicht gebaut)")
def h_katze(W):
    alle = W.alle()
    W.mass(alle, "h_streck", 0, 0, 0.95, 1.12, 1)
    W.schieb(alle, "h_hoch", 0, -30)
    W.mass(alle, "h_hock", 0, 0, 1.05, 0.85, 1)
    return handlung([(0, 5, {"h_hock": 1}), (5, 9, {"h_hock": 0, "h_hoch": 1, "h_streck": 1, "schwanz": 1.5}),
                     (14, 9, {"h_hoch": 0, "h_streck": 0}), (23, 4, {"h_hock": 0.7}),
                     (27, 6, {"h_hock": 0, "schwanz": 0})])


@handlung_von("igel", "Gefahr: rollt sich ein")
def h_igel(W):
    beine = W.wahl(-12, -7, 8, 0, art=G.Bild)
    for i in beine:
        u = (W.lage[i][0] + W.lage[i][2]) / 2
        W.mass([i], "h_roll", u, -6, 1, 0.0, 1)
    gesicht = W.wahl(12, -14, 26, -2, nicht=relief.Rumpf)
    W.dreh(gesicht, "h_roll", -2, -13, "bild", 60)
    W.verschwindet(gesicht, "h_roll", 0.55)
    W.mass(W.alle(ohne=beine + gesicht), "h_roll", -2, -1, 0.8, 1.22, 1)
    return handlung((BEWEGUNG, {"h_roll": 1}))


@handlung_von("fisch", "Futter: schnappt")
def h_fisch(W):
    maul = W.wahl(21, -19, 28, -14)
    W.mass(maul, "h_maul", 24.5, -16.5, 1.5, 4.0, 1)
    W.schieb(W.alle(), "h_schnapp", 8, -2)
    return handlung([(0, 6, {"h_schnapp": 1, "h_maul": 1}), (6, 4, {"h_maul": 0})], "pause",
                    (BEWEGUNG, {"h_schnapp": 0}))


@handlung_von("biene", "Blüte: landet (hier: hebt ab, schwebt, landet)")
def h_biene(W):
    W.schieb(W.alle(), "h_hoch", 6, -32)
    W.schieb(W.alle(), "h_bogen", 0, -6)
    return handlung([(0, BEWEGUNG, {"h_hoch": 1}), (BEWEGUNG, 10, {"h_bogen": 1}), (BEWEGUNG + 10, 10, {"h_bogen": 0}),
                     (BEWEGUNG + 20, BEWEGUNG, {"h_hoch": 0})] + flattern("fluegel", 0, 2 * BEWEGUNG + 20, 4))


@handlung_von("kiebitz", "Gefahr am Nest: ruft, fliegt auf")
def h_kiebitz(W):
    kopfteile = W.wahl(18, -75, 34, -45, nicht=relief.Rumpf)
    W.dreh(kopfteile, "h_ruf", 22, -48, "bild", -12)
    fluegel_neu(W, -2, -46, 34, 20, "h_flug", "h_schlag")
    W.mass(W.alle(), "h_hock", 0, 0, 1.04, 0.9, 1)
    abheben(W, "h_hoch", 46, 18, "h_flug", "h_schlag")
    return handlung(schlaege("h_ruf", [1, 1], 4, 4, 10), "pause",
                    [(0, 4, {"h_hock": 1}), (4, 4, {"h_hock": 0, "h_flug": 1}), (4, BEWEGUNG, {"h_hoch": 1})]
                    + flattern("h_schlag", 4, 50, periode=6))


@handlung_von("kiebitz-bruetend", "Störung: steht vom Nest auf und ruft")
def h_kiebitz_bruetend(W):
    W.dreh(W.alle(), "h_auf", -25, -1, "bild", -10)
    W.schieb(W.alle(), "h_auf", 0, -4)
    return handlung((BEWEGUNG, {"h_auf": 1, "holle": 1}), "pause", schlaege("holle", [1, 1], 4, 4, 10))
