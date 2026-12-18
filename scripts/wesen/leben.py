#!/usr/bin/env python3
"""Leben im Stand: Blinzeln, Blicke und Atmen aller Wesen und Tiere (WESEN.md und TIERE.md, Abschnitt
Bewegung in Szenen).

Der Loop eines Wesens hat drei Schichten:
  1. die Regung im Stand des CI (Stöße der Teile aus regt(), REGUNG in build-wesen.py/build-tiere.py),
     bei Strauß, Bedenkenträger und Chamäleon ersetzt durch eine eigene Regung (siehe SONDER);
  2. Blinzeln (alle Augen, auch Punktaugen; Hydra je Kopf versetzt) und ab und zu ein Blick zur Seite
     (Hydra: die Köpfe sehen einander an; Chamäleon: jedes Auge wandert für sich; Schatzdrache: auf und ab);
  3. Atmen: kleine, langsame Bewegungen von Gliedern, die zum Tier passen (Flossen, Flügel, Ohren, Schwanz,
     Arme), nie ein Pulsieren des ganzen Körpers.
Schicht 3 und die Blicke je Gruppe laufen immer weiter, auch während einer Handlung und beim Gehen;
Schicht 1 und 2 setzen in einer Handlung aus (sie beginnt in einem ruhigen Bild).
"""
import math

import handlungen as H
import modelle as M

G, L, relief = H.G, H.L, H.relief
WS = L.WS
HAUS = H.HAUS
ZU = 3                      # Bilder geschlossen (ZU_BILDER des CI)
STUFE = 0.02                # Atemwerte auf diese Stufe gerundet (spart Zeichnen, unsichtbar)


def haus(u):
    return HAUS(min(1.0, max(0.0, u)))


def keyframes(keys, x):
    """Wert im Bild x aus Stützstellen [(bild, wert)], dazwischen auf der Hauskurve; wert darf ein Tupel sein."""
    if x <= keys[0][0]:
        return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if x < t1:
            u = haus((x - t0) / max(1e-6, t1 - t0))
            if isinstance(v0, tuple):
                return tuple(a + (b - a) * u for a, b in zip(v0, v1))
            return v0 + (v1 - v0) * u
    return keys[-1][1]


def welle(x, P, zentriert):
    """Atemwelle: zentriert −1 … 1 (Sinus), sonst 0 … 1 … 0 (einseitig); beginnt bei x = 0 in 0."""
    if zentriert:
        return math.sin(2 * math.pi * x / P)
    return 0.5 - 0.5 * math.cos(2 * math.pi * x / P)


def stufe(v):
    return round(v / STUFE) * STUFE


# ── Atmen je Wesen: (kanal, amplitude, zentriert, phase in Perioden), Periode in Bildern ──────────────────

ATEM_P = 96                 # 3,2 s je Atemzug

ATEM = {
    "yeti": [("l_arme", 1.0, False, 0.0)],
    "gorilla": [("faust_l", 0.18, False, 0.0), ("faust_r", 0.18, False, 0.5)],
    "ideenvogel": [("fluegel_l", 0.22, False, 0.0), ("fluegel_r", 0.22, False, 0.0)],
    "schnecke": [("fuehler_l", 0.25, True, 0.0), ("fuehler_r", 0.25, True, 0.4)],
    "eule": [("l_fluegel", 1.0, False, 0.0), ("finger", 0.12, False, 0.3)],
    "datenhamster": [("akten", 0.2, False, 0.0)],
    "goldfisch": [("flosse", 0.35, True, 0.0)],
    "krake": [(f"arm{i}", 0.25, True, i / 6.0) for i in range(1, 7)],
    "papagei": [("oben", 0.18, False, 0.0)],
    "strauss": [],
    "faultier": [("koerper", 0.3, True, 0.0)],
    "schatzdrache": [("fluegel_l", 0.3, False, 0.0), ("fluegel_r", 0.3, False, 0.0)],
    "hydra": [("kopf_l", 0.2, True, 0.0), ("kopf_m", 0.2, True, 0.33), ("kopf_r", 0.2, True, 0.66)],
    "chamaeleon": [("l_schwanz", 1.0, True, 0.0)],
    "lemminge": [("hinten", 0.2, False, 0.0)],
    "biber": [("schwanz", 0.25, False, 0.0)],
    "pfau": [("rad", 0.15, True, 0.0)],
    "angsthase": [("ohr_l", 0.2, False, 0.0), ("ohr_r", 0.2, False, 0.5)],
    "kugelfisch": [("flosse_l", 0.35, True, 0.0), ("flosse_r", 0.35, True, 0.0)],
    "bedenkentraeger": [],
    "erdmaennchen": [("l_pfoten", 1.0, False, 0.0)],
    "sturer-bock": [("l_ohr_l", 1.0, False, 0.0), ("l_ohr_r", 1.0, False, 0.5)],
    "taube": [("koerper", 0.15, False, 0.0)],
    "spatz": [("ganz", 0.15, False, 0.0)],
    "hund": [("schwanz", 0.25, True, 0.0)],
    "katze": [("schwanz", 0.3, True, 0.0)],
    "igel": [("koerper", 0.2, False, 0.0)],
    "fisch": [("flosse", 0.35, True, 0.0)],
    "biene": [("fluegel", 0.3, True, 0.0)],
    "kiebitz": [("holle", 0.25, False, 0.0)],
    "kiebitz-bruetend": [("holle", 0.2, False, 0.0)],
}
ATEM_PERIODE = {"faultier": 150, "katze": 120, "biene": 12, "goldfisch": 60, "fisch": 60, "kugelfisch": 60}

# Wesen ohne Blinzeln (Strauß: Kopf im Boden; Pfau: Augen sind nur Bögen) und ohne Blick zur Seite
OHNE_BLINZELN = {"strauss", "pfau"}
EIGENER_BLICK = {"hydra", "chamaeleon", "schatzdrache", "strauss", "pfau"}
# Regung des CI ersetzt (Anmerkung 16:18)
OHNE_CI = {"strauss", "bedenkentraeger", "chamaeleon"}
TITEL = {
    "strauss": "beugt den Hals tiefer, der Po steigt",
    "bedenkentraeger": "warnt mit dem Zeigefinger",
    "chamaeleon": "die Augen wandern einzeln",
    "schatzdrache": "Flügel auf und ab, Augen auf und ab",
    "hydra": "die Köpfe sehen einander an",
}


def innen(W, idx, gelenk):
    """Gelenk innen anhängen (es wirkt vor den vorhandenen: Atem eines Ohrs vor der Drehung des Kopfs)."""
    for i in idx:
        t = H.ziel(W.T[i])
        t.gelenke = tuple(getattr(t, "gelenke", ())) + (gelenk,)


def innen_dreh(W, idx, name, u, v, achse, grad, q=0.0):
    innen(W, idx, (name, "d", W.raum(u, v, q), W.achse(achse), grad))


# ── Eigene Gelenke einzelner Wesen ──────────────────────────────────────────────────────────────────────

def strauss_hals(W, kanal, grad):
    """Strauß: Hals tiefer nach vorn, der Po steigt (Drehung um den Kopf im Sand), die Beine strecken sich."""
    sand_u, sand_v = 27.0, -4.0
    beine = W.wahl(-35, -50, -3, 1, art=G.Bild)
    oben = [i for i in W.alle() if i not in beine and W.lage[i][3] < -2.5]
    W.dreh(oben, kanal, sand_u, sand_v, "bild", -grad)
    for i in beine:
        x0, _, x1, _ = W.lage[i]
        fu = (x0 + x1) / 2
        k = 1.0 + math.radians(grad) * (sand_u - fu) / 46.0
        W.mass([i], kanal, fu, 0, 1.0, k, 1.0)
        W.dreh([i], kanal, fu, 0, "bild", -grad * 0.8)


def einrichten(W):
    """Gelenke für Atem und eigene Regung an die Teile hängen. Gibt das Wesen zurück."""
    n = W.name
    if n == "yeti":
        for s, (u0, u1) in ((-1, (-72, -36)), (1, (36, 72))):
            arm = W.wahl(u0, -110, u1, -38, art=G.Platte)
            innen_dreh(W, arm, "l_arme", s * 52, -102, "bild", -s * 2.5)
    elif n == "eule":
        fl = W.wahl(-36, -42, -19, -4, art=G.Platte)
        if fl:
            x0, y0, x1, y1 = W.box(fl)
            innen_dreh(W, fl, "l_fluegel", x1 - 2, y0 + 3, "bild", -6)
    elif n == "chamaeleon":
        schwanz = W.wahl(-50, -30, -21, 4, art=G.Bild)
        innen_dreh(W, schwanz, "l_schwanz", -24, -22, "bild", 4)
    elif n == "erdmaennchen":
        pf = W.wahl(-11, -44, 11, -31, art=G.Platte)
        innen(W, pf, ("l_pfoten", "s", W.raum(0, -1.0)))
    elif n == "sturer-bock":
        for s, k in ((-1, "l_ohr_l"), (1, "l_ohr_r")):
            ohr = W.wahl(*((-24, -56, -8, -47) if s < 0 else (8, -56, 24, -47)), art=G.Platte)
            innen_dreh(W, ohr, k, s * 10, -52, "bild", -s * 7)
    elif n == "bedenkentraeger":
        arm = W.gl("arm")
        hand = [i for i in arm if W.lage[i][1] < -50]       # Faust und Finger
        # verfeinert: die Hand steht um BT_ARM_DX weiter außen (Anmerkung 17:13), das Gelenk geht mit
        hx = 29 + (M.BT_ARM_DX if W.stil == "verfeinert" else 0.0)
        innen_dreh(W, hand, "l_finger", hx, -48, "bild", 16, q=26.0)
        innen_dreh(W, hand, "l_finger", hx, -48, "nick", 18, q=26.0)
    elif n == "strauss":
        strauss_hals(W, "l_hals", 5.0)
    if n in ("hydra",):
        for i, t in enumerate(W.T):
            z = H.ziel(t)
            if isinstance(z, G.Kugelauge):
                z.gruppe = next((g[0] for g in getattr(z, "gelenke", ()) if g[0].startswith("kopf_")), None)
    if n == "chamaeleon":
        augen = sorted(W.augen(), key=lambda i: W.lage[i][0])
        for k, i in enumerate(augen):
            H.ziel(W.T[i]).gruppe = f"auge{k}"
    return W


# ── Eigene Regungen (ersetzen oder ergänzen die des CI) ─────────────────────────────────────────────────

def finger_wedeln(c):
    """Bedenkenträger im Stand: der Zeigefinger wedelt warnend vor und zurück (Stoß von 34 Bildern)."""
    return keyframes([(0, 0.0), (5, 1.0), (11, -1.0), (17, 1.0), (23, -1.0), (29, 0.0)], c)


FINGER_ZYKLUS = 110


def hals_strauss(c):
    """Strauß: der Hals beugt sich langsam tiefer, der Po steigt, und zurück (Zyklus 150 Bilder)."""
    return keyframes([(0, 0.0), (30, 1.0), (75, 1.0), (105, 0.0)], c)


HALS_ZYKLUS = 150


def blick_seite(j, P, seite):
    """Blick zur Seite: (bx, by, bw) im Bild j eines Zyklus von P Bildern; seite ±1 wechselt je Zyklus."""
    c = j % P
    keys = [(0, 0.0), (40, 0.0), (47, 1.0), (70, 1.0), (77, 0.0)]
    bw = keyframes(keys, c)
    return (0.75 * seite, -0.1, bw)


def blick_drache(j):
    """Schatzdrache: die Augen gehen langsam hoch, dann hinunter zur Truhe, dann zurück (Zyklus 170)."""
    c = j % 170
    return keyframes([(0, (0.0, 0.0, 0.0)), (20, (0.0, 0.0, 0.0)), (32, (0.0, -0.8, 1.0)), (62, (0.0, -0.8, 1.0)),
                      (80, (0.0, 0.7, 1.0)), (115, (0.0, 0.7, 1.0)), (127, (0.0, 0.0, 0.0))], c)


# Hydra: jeder Kopf sieht die anderen an (Richtung im Bild: links, Mitte, rechts; Mitte liegt tiefer)
HYDRA_ZIELE = {
    "kopf_l": [(0.8, 0.45), (0.9, -0.05)],
    "kopf_r": [(-0.8, 0.45), (-0.9, -0.05)],
    "kopf_m": [(-0.7, -0.6), (0.7, -0.6)],
}
HYDRA_VERSATZ = {"kopf_l": 0, "kopf_m": 47, "kopf_r": 91}


def blick_hydra(j, kopf):
    c = (j + HYDRA_VERSATZ[kopf]) % 140
    (ax, ay), (bx, by) = HYDRA_ZIELE[kopf]
    return keyframes([(0, (0.0, 0.0, 0.0)), (10, (ax, ay, 1.0)), (40, (ax, ay, 1.0)), (50, (bx, by, 1.0)),
                      (80, (bx, by, 1.0)), (90, (0.0, 0.0, 0.0))], c)


def zu_hydra(j, kopf):
    c = (j + 17 + 2 * HYDRA_VERSATZ[kopf]) % 113
    return c < ZU


# Chamäleon: jedes Auge wandert für sich; alle 180 Bilder stehen beide kurz geradeaus
CHAM_ZIELE = {"auge0": [(-0.85, -0.2), (0.3, -0.75), (-0.6, 0.6), (0.8, 0.1)],
              "auge1": [(0.85, 0.3), (-0.3, -0.7), (0.6, -0.5), (-0.8, 0.5)]}
CHAM_TAKT = {"auge0": (0, 34), "auge1": (13, 27)}


def blick_chamaeleon(j, auge):
    c = j % 180
    if c < 16 or c >= 170:
        w = keyframes([(0, 0.0), (8, 0.0), (16, 1.0)], c) if c < 16 else keyframes([(170, 1.0), (178, 0.0)], c)
    else:
        w = 1.0
    ab, schritt = CHAM_TAKT[auge]
    ziele = CHAM_ZIELE[auge]
    k = max(0, (c - ab)) // schritt
    t = max(0, (c - ab)) % schritt
    alt = ziele[(k - 1) % len(ziele)] if k else (0.0, 0.0)
    neu = ziele[k % len(ziele)]
    u = haus(t / 7.0)
    x = alt[0] + (neu[0] - alt[0]) * u
    y = alt[1] + (neu[1] - alt[1]) * u
    return (x, y, w)


def zu_chamaeleon(j, auge):
    c = (j + (31 if auge == "auge0" else 74)) % 127
    return c < ZU


# ── Leben einer Fassung ─────────────────────────────────────────────────────────────────────────────────

class Leben:
    def __init__(self, W, r=None, ci=True):
        self.W = einrichten(W)
        self.name = W.name
        self.r = r or L.regung(W.key)
        self.ci = ci and self.name not in OHNE_CI
        self.atem = ATEM.get(self.name, [])
        self.P = ATEM_PERIODE.get(self.name, ATEM_P)
        self.augen = any(isinstance(H.ziel(t), (G.Kugelauge, G.Punkt)) or getattr(H.ziel(t), "punktauge", None)
                         for t in W.T)
        self.kugel = any(isinstance(H.ziel(t), G.Kugelauge) for t in W.T)
        self.blinz = self.augen and self.name not in OHNE_BLINZELN
        self.blinz_p = self.r.get("blinzeln") or 120
        # versetzt je Wesen, damit nicht alle zugleich blinzeln
        self.blinz_ab = (sum(map(ord, self.name)) * 7) % 60
        self.blick_p = 230 + (sum(map(ord, self.name)) * 13) % 70
        self.titel = TITEL.get(self.name, self.r["name"])
        if self.blinz and self.atem:
            self.titel += " · blinzelt, atmet"
        elif self.blinz:
            self.titel += " · blinzelt"
        elif self.atem:
            self.titel += " · atmet"

    # Schicht 3: immer
    def atem_werte(self, j):
        a = {}
        for k, amp, zen, ph in self.atem:
            a[k] = a.get(k, 0.0) + stufe(amp * welle(j + ph * self.P, self.P, zen))
        return a

    def immer(self, j):
        """Teile der Haltung, die immer laufen: Atem, Blicke und Blinzeln je Gruppe (Hydra, Chamäleon)."""
        p = {"a": self.atem_werte(j)}
        if self.name == "hydra":
            p["blick_je"] = {k: blick_hydra(j, k) for k in HYDRA_ZIELE}
            p["zu_je"] = {k for k in HYDRA_ZIELE if zu_hydra(j, k)}
        elif self.name == "chamaeleon":
            p["blick_je"] = {k: blick_chamaeleon(j, k) for k in CHAM_ZIELE}
            p["zu_je"] = {k for k in CHAM_ZIELE if zu_chamaeleon(j, k)}
        return p

    # Schicht 1 und 2: im Loop
    def regung(self, j, versatz):
        a = {}
        if self.ci:
            a, _ = L.haltung(self.r, j, versatz)
            a = dict(a)
        jj = j - versatz
        if self.name == "bedenkentraeger" and jj >= 0:
            c = jj % FINGER_ZYKLUS
            if c < 30:
                a["l_finger"] = finger_wedeln(c)
        if self.name == "strauss" and jj >= 0:
            a["l_hals"] = hals_strauss(jj % HALS_ZYKLUS)
        return a

    def blinzeln(self, j, versatz, a):
        if not self.blinz or self.name in ("hydra", "chamaeleon") or j < versatz:
            return False
        c = (j - versatz + self.blinz_ab) % self.blinz_p
        return c < ZU and not a

    def blick(self, j, versatz):
        if not self.kugel or self.name in EIGENER_BLICK - {"schatzdrache"} or j < versatz:
            return None
        if self.name == "schatzdrache":
            return blick_drache(j - versatz)
        k = (j - versatz) // self.blick_p
        b = blick_seite(j - versatz, self.blick_p, 1 if k % 2 == 0 else -1)
        return b if b[2] > 1e-3 else None

    def loop(self, j, versatz, j_immer=None):
        """Haltung im Bild j des Loops (Regung beginnt bei Bild versatz); Atem und Blicke je Gruppe laufen
        nach j_immer (im Film der Handlungen das Bild ohne Pause)."""
        p = self.immer(j if j_immer is None else j_immer)
        a = self.regung(j, versatz)
        for k, v in a.items():
            p["a"][k] = p["a"].get(k, 0.0) + v
        p["zu"] = self.blinzeln(j, versatz, a)
        b = self.blick(j, versatz)
        if b:
            p["blick"] = b
        return p

    def ruhig(self, j, versatz):
        """Im Bild j stehen Regung, Blinzeln und Blick zur Seite still (Beginn einer Handlung)."""
        a = self.regung(j, versatz)
        if any(abs(v) > 1e-3 for v in a.values()):
            return False
        if self.blinzeln(j, versatz, a):
            return False
        b = self.blick(j, versatz)
        return not b or b[2] < 1e-3

    def hoch(self):
        """Haltung mit dem größten Ausschlag des Loops (für den Bogen)."""
        a = dict(WS.hoechster_ausschlag(self.r)) if self.ci else {}
        if self.name == "bedenkentraeger":
            a["l_finger"] = 1.0
        if self.name == "strauss":
            a["l_hals"] = 1.0
        for k, amp, zen, ph in self.atem:
            a[k] = a.get(k, 0.0) + amp
        p = {"a": a}
        if self.name == "hydra":
            p["blick_je"] = {k: (z[0][0], z[0][1], 1.0) for k, z in HYDRA_ZIELE.items()}
        elif self.name == "chamaeleon":
            p["blick_je"] = {k: (z[0][0], z[0][1], 1.0) for k, z in CHAM_ZIELE.items()}
        elif self.name == "schatzdrache":
            p["blick"] = (0.0, -0.8, 1.0)
        return p


def mische(p, q):
    """Haltung q über p legen: Kanäle addieren, Augen und Blicke aus q, sonst aus p."""
    out = dict(p)
    a = dict(p.get("a") or {})
    for k, v in (q.get("a") or {}).items():
        a[k] = a.get(k, 0.0) + v
    out["a"] = a
    for k, v in q.items():
        if k != "a":
            out[k] = v
    return out


def schluessel(p):
    """Schlüssel einer Haltung für den Zwischenspeicher der Bilder."""
    a = tuple(sorted((k, round(v, 3)) for k, v in (p.get("a") or {}).items() if abs(v) > 1e-4))
    bj = tuple(sorted((k, tuple(round(x, 2) for x in v)) for k, v in (p.get("blick_je") or {}).items()))
    return (a, bool(p.get("zu")), tuple(sorted(p.get("zu_je") or ())), round(p.get("lid", -1.0), 3),
            tuple(round(x, 2) for x in p.get("blick", ())), bj)
