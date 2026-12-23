"""Gangarten und stufenloses Drehen der Wesen und Tiere auf dem Gerüst (WESEN.md und TIERE.md, Abschnitt
Bewegung in Szenen).

Fortbewegen nur seitlich (90°) und schräg (45°), nie zum Betrachter hin oder von ihm weg, wie die Figur
(FIGUR.md). Schräg läuft das Wesen auf der Achse der isometrischen Bühne (2:1). Drehen ist stufenlos: der
Blickwinkel gleitet in 15 Bildern auf der Hauskurve über alle Zwischenwinkel.

Eine Gangart setzt Gelenke an die Teile (Beine schwingen um die Hüfte, der Körper wippt, rollt, hebt ab)
und gibt je Bild die Werte ihrer Kanäle und den Weg in Raumeinheiten. Im Bild verschiebt der Weg das ganze
Wesen; Teile, die stehen bleiben (Ast, Sockel, Glas, Kante), heben die Verschiebung über eigene Gelenke
wieder auf. Beine im Stand: der Fuß steht fest (Weg linear in sin des Winkels), in der Schwungphase geht er
auf der Hauskurve nach vorn und hebt sich. In Szenen gehen Wesen und Tiere nur, wenn nichts an ihnen
stehen bleibt (gestalt.py, geht_nicht).
"""
import math

import handlungen as H
import modelle as M

G, AL, L, relief, BH = H.G, H.AL, H.L, H.relief, H.BH
figur, f, INK, PAPIER = H.figur, H.f, H.INK, H.PAPIER
HAUS = H.HAUS
DREHEN = 15          # Bilder einer Drehung (500 ms)
PAUSE = H.PAUSE
STAND = H.STAND


def haus(u):
    return HAUS(min(1.0, max(0.0, u)))


# ── Gangart ─────────────────────────────────────────────────────────────────────────────────────────────

class Gang:
    """Gangart einer Fassung. art: gehen, huepfen, fliegen, schwimmen, schweben, kriechen, schieben,
    hangeln, stehen. Die Werte je Bild kommen aus werte(t, n, info)."""

    def __init__(self, W, art, zyklus=20, text=""):
        self.W, self.art, self.Z, self.text = W, art, zyklus, text
        self.beine = []          # (nr, phase, grad, heben, hueft_hoehe)
        self.arme = []           # (kanal, phase, grad): schwingen gegen die Beine
        self.wipp = 0.0          # Körper sinkt beim Auftreten (Raumeinheiten)
        self.roll = 0.0          # Watscheln (Grad)
        self.v = None            # Weg je Bild; sonst aus den Beinen
        self.hoehe = 0.0         # Sprung- oder Flughöhe
        self.weite = 0.0         # Weite eines Sprungs
        self.bogen = (0.0, 30)   # Flug in Bögen: (Höhe, Periode)
        self.schlag = []         # (kanal, lo, hi, periode): Flügel, Flossen
        self.takt = []           # (kanal, amplitude, periode, phase): Kanäle im Takt der Schritte
        self.schub = None        # (bewegen, halten): Gehen in Schüben
        self.gruppen = None      # Hüpfen in Gruppen: [(kanal_hoch, kanal_quetsch, phase)]
        self.richtung = "vor"    # vor: in Blickrichtung; quer: entlang x in der Vorderansicht (Hangeln)
        self.sonder = None       # fn(t, n, info, werte) für Eigenes (Sockel, Spur)
        self.stand = None        # fn(ort) → Werte im Stand ("start" oder "ziel")
        self.bahnen = None       # [(winkel, text)] statt 90° und 45°
        self.halten = []         # Kanäle, die nach dem Weg stehen bleiben (Spur)
        self.fegen = False       # Flügel legen sich im Flug nach hinten
        self._nb = 0
        self.koerper_aussen = []  # Teile ohne Beine (für Wippen)
        self.bein_idx = set()
        self.stand_anteil = 0.5  # Anteil des Zyklus, in dem ein Fuß am Boden steht
        self.unterwegs = None    # Kanal, der beim Fortbewegen auf 1 steht (Teile wechseln hart)

    # ── Gelenke ──
    def bein(self, idx, u, v, phase, grad=18.0, heben=2.5, achse="nick", q=0.0):
        """Ein Bein oder Fuß: schwingt um die Hüfte (u, v, Tiefe q) der Zeichnung und hebt sich im Schwung."""
        if not idx:
            return
        n = self._nb
        self._nb += 1
        self.W.schieb(idx, f"g_h{n}", 0, -1)
        self.W.dreh(idx, f"g_b{n}", u, v, achse, 1.0, q=q)
        self.beine.append((n, phase, grad, heben, max(4.0, -v)))
        self.bein_idx.update(idx)

    def arm(self, idx, u, v, phase, grad=12.0):
        n = len(self.arme)
        self.W.dreh(idx, f"g_a{n}", u, v, "nick", 1.0)
        self.arme.append((f"g_a{n}", phase, grad))

    def koerper(self, boden_u=0.0, mit_beinen_rollen=True):
        """Gelenke für den ganzen Körper: Wippen (ohne Beine), Rollen, Abheben, Stauchen."""
        W = self.W
        alle = W.alle()
        rumpf = [i for i in alle if i not in self.bein_idx]
        W.schieb(rumpf, "g_wipp", 0, 1)
        W.dreh(alle if mit_beinen_rollen else rumpf, "g_roll", boden_u, 0, "roll", 1.0)
        W.mass(alle, "g_quetsch", boden_u, 0, 1.12, 0.84, 1.12)
        W.schieb(alle, "g_hoch", 0, -1)
        W.haenge(sorted(W.bleibt), ("g_bx", "s", (1.0, 0.0, 0.0)))
        W.haenge(sorted(W.bleibt), ("g_by", "s", (0.0, 1.0, 0.0)))
        W.haenge(sorted(W.bleibt), ("g_bz", "s", (0.0, 0.0, 1.0)))

    # ── Weg ──
    def tempo(self):
        if self.v is not None:
            return self.v
        if self.art == "huepfen":
            return 0.0       # Weg je Sprung in werte()
        if self.beine:
            _, _, grad, _, lh = self.beine[0]
            v = 2.0 * lh * math.sin(math.radians(grad)) / (self.stand_anteil * self.Z)
            if self.schub:
                m, h = self.schub
                v *= m / (m + h)
            return v
        return 0.0

    # ── Werte ──
    def _gehen(self, t, a, w):
        for n, ph, grad, heben, _ in self.beine:
            p = (t / self.Z + ph) % 1.0
            sphi = math.sin(math.radians(grad))
            st = self.stand_anteil
            if p < st:
                s, lift = 1.0 - 2.0 * p / st, 0.0
            else:
                u = (p - st) / (1.0 - st)
                s, lift = -1.0 + 2.0 * haus(u), math.sin(math.pi * u)
            alpha = math.degrees(math.asin(max(-1.0, min(1.0, sphi * s))))
            w[f"g_b{n}"] = -alpha * a
            w[f"g_h{n}"] = heben * lift * a
        for k, ph, grad in self.arme:
            w[k] = grad * math.sin(2 * math.pi * (t / self.Z + ph)) * a
        w["g_wipp"] = self.wipp * math.cos(4 * math.pi * t / self.Z) * a
        w["g_roll"] = self.roll * math.sin(2 * math.pi * t / self.Z) * a

    def _takt(self, t, a, w):
        for k, amp, per, ph in self.takt:
            w[k] = w.get(k, 0.0) + amp * math.sin(2 * math.pi * (t / per + ph)) * a
        for k, lo, hi, per in self.schlag:
            w[k] = (lo + (hi - lo) * (0.5 + 0.5 * math.sin(2 * math.pi * t / per))) * a

    def werte(self, t, n, info=None):
        """Kanäle im Bild t eines Wegs von n Bildern und der Weg in diesem Bild (Raumeinheiten)."""
        info = info or {}
        w, ds = {}, 0.0
        R = max(6, self.Z // 2)
        rampe = haus(t / R) * haus((n - t) / R)
        v = self.tempo()
        if self.art in ("gehen", "schieben", "schwimmen", "schweben", "kriechen", "hangeln"):
            te = t
            if self.schub:
                m, h = self.schub
                k, r = divmod(t, m + h)
                te = k * m + min(r, m)
            if self.beine or self.arme:
                self._gehen(te, rampe, w)
            else:
                w["g_wipp"] = self.wipp * math.cos(2 * math.pi * t / self.Z) * rampe
                w["g_roll"] = self.roll * math.sin(2 * math.pi * t / self.Z) * rampe
            self._takt(te, rampe, w)
            ds = v * rampe
            if self.schub:
                m, h = self.schub
                ds = v * (m + h) / m * rampe if (t % (m + h)) < m else 0.0
            if self.art == "schieben":
                ds *= 1.0 + math.sin(2 * math.pi * t / self.Z)
        elif self.art == "huepfen":
            for kh, kq, ph in (self.gruppen or [("g_hoch", "g_quetsch", 0.0)]):
                tv = t - ph * self.Z
                spruenge = int((n - ph * self.Z) // self.Z)
                if tv < 0 or tv >= spruenge * self.Z:
                    continue
                p = (tv / self.Z) % 1.0
                boden = 0.3
                if p < boden:
                    w[kq] = 0.7 * math.sin(math.pi * p / boden)
                else:
                    u = (p - boden) / (1.0 - boden)
                    w[kh] = self.hoehe * 4.0 * u * (1.0 - u)
                    w[kq] = -0.35 * math.sin(math.pi * u)
                    if kh == "g_hoch":
                        ds = self.weite / ((1.0 - boden) * self.Z)
            self._takt(t, 1.0, w)
        elif self.art == "fliegen":
            R = 15
            hock = 4
            if t < hock:
                w["g_quetsch"] = 0.6 * math.sin(math.pi * t / hock)
            elif t > n - hock:
                w["g_quetsch"] = 0.6 * math.sin(math.pi * (n - t) / hock)
            auf = haus((t - hock) / R) * haus((n - hock - t) / R)
            bh, bp = self.bogen
            w["g_hoch"] = self.hoehe * auf + bh * math.sin(2 * math.pi * (t - hock) / bp) * auf
            for k, lo, hi, per in self.schlag:
                w[k] = (lo + (hi - lo) * (0.5 + 0.5 * math.sin(2 * math.pi * t / per))) * min(1.0, 3 * auf)
            if self.fegen:
                w["g_fegen"] = min(1.0, 3 * auf)
            for k, amp, per, ph in self.takt:
                w[k] = amp * math.sin(2 * math.pi * (t / per + ph)) * auf
            ds = v * auf
        if self.unterwegs:
            if self.art == "fliegen":
                w[self.unterwegs] = 1.0 if 4 <= t <= n - 4 else 0.0
            else:
                w[self.unterwegs] = 1.0
        if self.sonder:
            ds = self.sonder(t, n, info, w, ds)
        return w, ds

    def ruhe(self, ort):
        return dict(self.stand(ort)) if self.stand else {}

    def schritt_laenge(self, n):
        """Weg über n Bilder."""
        return sum(self.werte(t, n)[1] for t in range(n))


GANGARTEN = {}


def gang_von(name, text):
    def d(fn):
        GANGARTEN[name] = (text, fn)
        return fn
    return d


def groesste(W, art):
    """Index des größten Teils einer Art (Glas, Ast, Kante, Sockel)."""
    best, bi = -1, None
    for i, t in enumerate(W.T):
        if isinstance(H.ziel(t), art):
            x0, y0, x1, y1 = W.lage[i]
            a = (x1 - x0) * (y1 - y0)
            if a > best:
                best, bi = a, i
    return bi


def paar(W, links, rechts, u, v, grad, heben, gang):
    gang.bein(links, -u, v, 0.0, grad, heben)
    gang.bein(rechts, u, v, 0.5, grad, heben)



def fluegel_fegen(W, idx, u, v, seite, g, grad=50.0):
    """Flügel einer Vorderzeichnung legen sich im Flug nach hinten (um die Hochachse an der Schulter), damit
    sie auch im Profil als Fläche zu sehen sind; der Schlag bleibt von vorn sichtbar."""
    if idx:
        W.dreh(idx, "g_fegen", u, v, "hoch", seite * grad)
        g.fegen = True


# ── Fabelwesen ──────────────────────────────────────────────────────────────────────────────────────────

@gang_von("yeti", "stapft: schwere Schritte, schaukelt")
def g_yeti(W):
    g = Gang(W, "gehen", 26)
    paar(W, W.wahl(-60, -22, -8, 2), W.wahl(8, -22, 60, 2), 34, -46, 22, 4.0, g)
    g.wipp, g.roll = 2.4, 5.0
    g.koerper()
    return g


@gang_von("gorilla", "geht aufrecht, die Arme schwingen gegen die Beine")
def g_gorilla(W):
    g = Gang(W, "gehen", 24)
    paar(W, W.wahl(-42, -18, -8, 2), W.wahl(8, -18, 42, 2), 24, -44, 16, 3.0, g)
    g.arm(W.wahl(-80, -100, -25, -38), -46, -88, 0.5, 14)
    g.arm(W.wahl(25, -100, 80, -38), 46, -88, 0.0, 14)
    g.wipp, g.roll = 1.6, 2.5
    g.koerper()
    return g


@gang_von("ideenvogel", "fliegt in Bögen: hebt ab, schlägt mit den Flügeln, landet")
def g_ideenvogel(W):
    g = Gang(W, "fliegen")
    g.hoehe, g.v, g.bogen = 34.0, 2.0, (5.0, 30)
    g.schlag = [("fluegel_l", -1.0, 1.6, 8), ("fluegel_r", -1.0, 1.6, 8)]
    for kanal, seite in (("fluegel_l", -1), ("fluegel_r", 1)):
        idx = W.gl(kanal)
        if idx:
            x0, y0, x1, y1 = W.box(idx)
            fluegel_fegen(W, idx, x1 if seite < 0 else x0, (y0 + y1) / 2, seite, g)
    g.koerper()
    return g


@gang_von("schnecke", "kriecht langsam, die Spur zieht sich nach")
def g_schnecke(W):
    g = Gang(W, "kriechen", 24)
    spur = W.wahl(-260, -6, -40, 6, art=G.Platte)
    rest = [i for i in W.alle() if i not in spur]
    W.mass(rest, "g_puls", 30, 0, 1.06, 0.96, 1.0)
    if spur:
        x0, _, x1, _ = W.box(spur)
        W.mass(spur, "g_spur", x1, 0, 1.0 + 1.0 / max(1.0, x1 - x0), 1.0, 1.0)
    g.v = 0.32
    g.takt = [("g_puls", 0.5, 24, 0.0), ("fuehler_l", 0.6, 24, 0.0), ("fuehler_r", 0.6, 24, 0.25)]

    def sonder(t, n, info, w, ds):
        a = haus(t / 12) * haus((n - t) / 12)
        w["g_puls"] = 0.5 * a + w.get("g_puls", 0.0)
        return ds
    g.sonder = sonder
    g.halten = ["g_spur"]
    g.koerper()
    return g


@gang_von("eule", "fliegt in Bögen: beide Flügel schlagen (der Federfinger ruht im Flug)")
def g_eule(W):
    g = Gang(W, "fliegen")
    fl = W.wahl(-36, -42, -19, -4, art=G.Platte)
    # im Flug: Federfinger weg, dafür der linke Flügel gespiegelt rechts (hart beim Abheben und Landen)
    kopie = W.kopie(fl, "g_fliegt")
    for i in kopie:
        W.T[i].nur_da = lambda A: A.get("g_fliegt", 0.0) >= 0.5
    W.mass(kopie, "g_spiegel", 0, 0, -1.0, 1.0, 1.0)
    W.dreh(fl, "g_fluegel", -22, -32, "bild", 1.0)
    W.dreh(kopie, "g_fluegel", 22, -32, "bild", -1.0)
    fluegel_fegen(W, fl, -22, -32, -1, g)
    fluegel_fegen(W, kopie, 22, -32, 1, g)
    W.verschwindet(W.gl("finger"), "g_fliegt", 0.5)
    g.unterwegs = "g_fliegt"
    g.hoehe, g.v, g.bogen = 30.0, 1.8, (5.0, 32)
    g.schlag = [("g_fluegel", -15.0, 105.0, 10)]

    def sonder(t, n, info, w, ds):
        w["g_spiegel"] = 1.0
        return ds
    g.sonder = sonder
    g.stand = lambda ort: {"g_spiegel": 1.0}
    g.koerper()
    return g


@gang_von("datenhamster", "trippelt: kurze, schnelle Schritte")
def g_datenhamster(W):
    g = Gang(W, "gehen", 12)
    paar(W, W.wahl(-16, -8, -0.5, 4, art=G.Platte), W.wahl(0.5, -8, 16, 4, art=G.Platte), 7, -15, 26, 2.5, g)
    g.wipp, g.roll = 1.2, 2.0
    g.koerper()
    return g


@gang_von("goldfisch", "schwimmt im Glas auf der Stelle (das Glas bleibt)")
def g_goldfisch(W):
    g = Gang(W, "schwimmen", 30)
    glas = groesste(W, G.Bild)
    if glas is not None:
        W.bleibt.add(glas)
    g.v = 0.0
    g.wipp = 1.5
    g.schlag = [("flosse", -1.0, 1.0, 10)]
    g.koerper()
    return g


@gang_von("krake", "schiebt sich auf den Armen voran, in Schüben")
def g_krake(W):
    g = Gang(W, "schieben", 20)
    g.v, g.wipp = 0.9, 1.2
    g.takt = [(f"arm{i}", 1.2, 20, i / 6.0) for i in range(1, 7)]
    g.koerper()
    return g


@gang_von("papagei", "fliegt in Bögen, die Flügel schlagen")
def g_papagei(W):
    g = Gang(W, "fliegen")
    for seite, (u0, u1) in ((-1, (-62, -20)), (1, (20, 62))):
        fl = W.wahl(u0, -75, u1, -30, art=G.Platte)
        W.dreh(fl, "g_fluegel", seite * 24, -47, "bild", -seite * 1.0)
        fluegel_fegen(W, fl, seite * 24, -47, seite, g)
    g.hoehe, g.v, g.bogen = 32.0, 2.0, (5.0, 30)
    g.schlag = [("g_fluegel", -15.0, 40.0, 9)]
    g.koerper()
    return g


@gang_von("strauss", "bleibt stehen (der Kopf steckt im Boden); nur Drehen")
def g_strauss(W):
    g = Gang(W, "stehen")
    g.koerper()
    return g


@gang_von("faultier", "hangelt am Ast entlang, Griff um Griff (Ast bleibt)")
def g_faultier(W):
    g = Gang(W, "hangeln", 40)
    aeste = W.wahl(-70, -125, 70, -95, art=relief.Rumpf)
    ast = max(aeste, key=lambda i: W.lage[i][2] - W.lage[i][0]) if aeste else None
    oben = [i for i in W.wahl(-60, -125, 60, -95) if i != ast]
    if ast is not None:
        W.bleibt.add(ast)
    arme = [i for i in W.wahl(-30, -120, 30, -55, art=G.Bild) if i != ast]
    links = [i for i in arme if W.lage[i][0] + W.lage[i][2] < 0]
    rechts = [i for i in arme if i not in links]
    W.schieb(links, "g_greif_l", 1, -1)
    W.schieb(rechts, "g_greif_r", 1, -1)
    rumpf = [i for i in W.alle() if i not in arme and i not in oben]
    W.dreh(rumpf, "g_pendel", 0, -106, "bild", 1.0)
    g.v = 0.16
    g.richtung = "quer"
    g.bahnen = [(90, "dreht sich am Ast"), (0, "hangelt am Ast, 0°")]

    def sonder(t, n, info, w, ds):
        R = 10
        a = haus(t / R) * haus((n - t) / R)
        ph = 2 * math.pi * t / g.Z
        w["g_greif_l"] = 4.0 * max(0.0, math.sin(ph)) * a
        w["g_greif_r"] = 4.0 * max(0.0, -math.sin(ph)) * a
        w["g_pendel"] = 4.0 * math.sin(ph) * a
        return ds
    g.sonder = sonder
    g.koerper()
    return g


@gang_von("schatzdrache", "bleibt auf der Truhe; nur Drehen")
def g_schatzdrache(W):
    g = Gang(W, "stehen")
    g.koerper()
    return g


@gang_von("hydra", "watschelt, die Köpfe schwanken mit")
def g_hydra(W):
    g = Gang(W, "gehen", 22)
    paar(W, W.wahl(-24, -10, -1, 3, art=G.Platte), W.wahl(1, -10, 24, 3, art=G.Platte), 11, -22, 15, 3.0, g)
    g.wipp, g.roll = 1.0, 6.0
    g.takt = [("kopf_l", 0.5, 22, 0.0), ("kopf_r", 0.5, 22, 0.5), ("kopf_m", 0.4, 22, 0.25)]
    g.koerper()
    return g


@gang_von("chamaeleon", "geht ruckweise: Schritt, halten, Schritt")
def g_chamaeleon(W):
    g = Gang(W, "gehen", 24)
    hinten = W.wahl(-22, -24, -8, 2, art=G.Bild)
    vorn = W.wahl(3, -24, 19, 2, art=G.Bild)
    for k, i in enumerate(hinten):
        g.bein([i], -15, -22, 0.5 * (k % 2), 18, 2.5)
    for k, i in enumerate(vorn):
        g.bein([i], 11, -22, 0.5 * ((k + 1) % 2), 18, 2.5)
    g.schub = (8, 8)
    g.wipp = 0.6
    g.koerper()
    return g


@gang_von("lemminge", "hüpfen hintereinander an der Kante (die Kante bleibt)")
def g_lemminge(W):
    g = Gang(W, "huepfen", 16)
    kante = W.wahl(-95, -18, 40, 2, art=G.Bild, mitte=False)
    W.bleibt.update(kante)
    gruppen = []
    for k, (u0, u1) in enumerate(((-85, -50), (-50, -18), (5, 45))):
        idx = [i for i in W.wahl(u0, -60, u1, -10) if i not in kante]
        W.schieb(idx, f"g_hoch{k}", 0, -1)
        W.mass(idx, f"g_q{k}", (u0 + u1) / 2, -16, 1.12, 0.84, 1.12)
        gruppen.append((f"g_hoch{k}", f"g_q{k}", (2 - k) / 3.0))
    g.gruppen = gruppen
    g.hoehe, g.weite = 10.0, 0.0
    g.koerper()
    return g


@gang_von("biber", "watschelt, der Schwanz schwingt mit")
def g_biber(W):
    g = Gang(W, "gehen", 20)
    paar(W, W.wahl(-16, -8, -0.5, 3, art=G.Platte), W.wahl(0.5, -8, 16, 3, art=G.Platte), 7, -16, 14, 2.5, g)
    g.wipp, g.roll = 1.0, 5.0
    g.takt = [("schwanz", 0.6, 20, 0.0)]
    g.koerper()
    return g


@gang_von("pfau", "stolziert: hohe Schritte, der Kopf nickt vor und zurück")
def g_pfau(W):
    g = Gang(W, "gehen", 28)
    paar(W, W.wahl(-11, -11, -1, 1, art=G.Platte), W.wahl(1, -11, 11, 1, art=G.Platte), 6, -12, 24, 4.0, g)
    kopf = W.wahl(-16, -75, 16, -40, nicht=G.Platte)
    W.schieb(kopf, "g_kopf", 0, 0, 1)
    g.takt = [("g_kopf", 3.0, 14, 0.25)]
    g.wipp = 1.0
    g.koerper()
    return g


@gang_von("angsthase", "hüpft in großen Sätzen")
def g_angsthase(W):
    g = Gang(W, "huepfen", 18)
    g.hoehe, g.weite = 22.0, 26.0
    g.koerper()
    return g


@gang_von("kugelfisch", "schwebt langsam, die Flossen schlagen")
def g_kugelfisch(W):
    g = Gang(W, "schweben", 36)
    g.v, g.wipp = 0.9, 2.0
    g.schlag = [("flosse_l", -1.0, 1.0, 12), ("flosse_r", -1.0, 1.0, 12)]
    g.koerper()
    return g


@gang_von("bedenkentraeger", "geht schwer, Schritt für Schritt, ohne Arm (der Arm erscheint nur im Stand)")
def g_bedenkentraeger(W):
    # Anmerkung 17:15: gehen statt hüpfen. Die Schwimmfüße schwingen um die Hüfte unter dem Leib, der Leib
    # wiegt sich schwer von Fuß zu Fuß
    g = Gang(W, "gehen", 26)
    paar(W, W.wahl(-30, -10, -1, 3, art=G.Platte), W.wahl(1, -10, 30, 3, art=G.Platte), 17, -14, 16, 3.0, g)
    g.wipp, g.roll = 1.4, 4.0
    W.verschwindet(W.gl("arm"), "g_unterwegs", 0.5)
    g.unterwegs = "g_unterwegs"
    g.koerper()
    return g


@gang_von("erdmaennchen", "flitzt geduckt davon, kurze schnelle Schritte")
def g_erdmaennchen(W):
    g = Gang(W, "gehen", 10)
    fuesse = (W.wahl(-10, -11, -1, 1, art=G.Platte), W.wahl(1, -11, 10, 1, art=G.Platte))
    paar(W, fuesse[0], fuesse[1], 5, -14, 22, 2.0, g)
    rest = [i for i in W.alle() if i not in fuesse[0] + fuesse[1]]
    W.mass(rest, "g_duck", 0, -2, 1.0, 0.86, 1.0)
    W.dreh(rest, "g_vor", 0, -8, "nick", 1.0)
    g.wipp = 0.8

    def sonder(t, n, info, w, ds):
        a = haus(t / 6) * haus((n - t) / 6)
        w["g_duck"] = a
        w["g_vor"] = 10.0 * a              # beugt sich nach vorn
        return ds
    g.sonder = sonder
    g.koerper()
    return g


@gang_von("sturer-bock", "trabt auf vier Beinen (diagonal), der Kopf nickt im Takt")
def g_sturer_bock(W):
    g = Gang(W, "gehen", 18)
    beine = W.wahl(-20, -18, 20, 1, art=G.Bild)
    for i in beine:
        x0, _, x1, _ = W.lage[i]
        u = (x0 + x1) / 2
        hinten = abs(u) > 10
        q = (-26.0 if hinten else 6.0) + (1 if u > 0 else -1) * M.BOCK_VERSATZ
        # diagonal: hinten links mit vorn rechts, hinten rechts mit vorn links
        phase = 0.0 if (u < 0) == hinten else 0.5
        g.bein([i], u, -16, phase, 20, 2.8, q=q)
    g.wipp, g.roll = 1.0, 1.5
    g.takt = [("kopf", 0.3, 9, 0.0)]
    g.koerper()
    return g


# ── Tiere (Seitenzeichnung: u läuft in Blickrichtung) ────────────────────────────────────────────────────

def beine_seite(W, idx, v_huefte, phasen, grad, heben, g):
    for i, ph in zip(idx, phasen):
        x0, _, x1, _ = W.lage[i]
        g.bein([i], (x0 + x1) / 2, v_huefte, ph, grad, heben)


@gang_von("taube", "trippelt, der Kopf ruckt vor und zurück")
def g_taube(W):
    g = Gang(W, "gehen", 12)
    beine = W.wahl(-8, -12, 14, 2, art=G.Bild)
    beine_seite(W, beine, -10, (0.0, 0.5), 20, 2.5, g)
    kopf = [i for i in W.wahl(17, -46, 40, -30) if i not in beine]
    W.schieb(kopf, "g_kopf", 1, 0)
    g.takt = [("g_kopf", 3.0, 6, 0.0)]
    g.wipp = 0.6
    g.koerper()
    return g


@gang_von("spatz", "hüpft mit beiden Beinen")
def g_spatz(W):
    g = Gang(W, "huepfen", 12)
    g.hoehe, g.weite = 8.0, 14.0
    g.koerper()
    return g


@gang_von("hund", "trabt, der Schwanz wedelt")
def g_hund(W):
    g = Gang(W, "gehen", 16)
    beine = [i for i, t in enumerate(W.T) if isinstance(t, G.Kugelzug)]
    beine.sort(key=lambda i: W.T[i].K[0][0][2])     # hinten fern, hinten nah, vorn fern, vorn nah
    for i, ph in zip(beine, (0.0, 0.5, 0.5, 0.0)):
        (_, v, u), _r = W.T[i].K[0]
        g.bein([i], u, v, ph, 22, 3.0)
    g.wipp = 1.2
    g.takt = [("schwanz", 1.0, 8, 0.0)]
    g.koerper()
    return g


@gang_von("katze", "geht geschmeidig, Bein um Bein, der Schwanz schwingt")
def g_katze(W):
    g = Gang(W, "gehen", 20)
    g.stand_anteil = 0.62
    beine = W.wahl(-20, -22, 18, 0, art=G.Kugelzug)
    beine.sort(key=lambda i: W.T[i].K[0][0][2])     # hinten nah, hinten fern, vorn nah, vorn fern
    for i, ph in zip(beine, (0.5, 0.0, 0.25, 0.75)):
        (_, v, u), _r = W.T[i].K[0]
        g.bein([i], u, v, ph, 15, 3.0)
    W.mass(W.alle(), "g_duck", 0, 0, 1.0, 0.96, 1.0)
    g.takt = [("schwanz", 0.6, 20, 0.0)]
    g.wipp = 0.8

    def sonder(t, n, info, w, ds):
        w["g_duck"] = haus(t / 8) * haus((n - t) / 8)
        return ds
    g.sonder = sonder
    g.koerper()
    return g


@gang_von("igel", "trippelt mit winzigen Schritten")
def g_igel(W):
    g = Gang(W, "gehen", 8)
    beine = W.wahl(-14, -8, 10, 1, art=G.Bild)
    beine.sort(key=lambda i: W.lage[i][0])
    beine_seite(W, beine, -5, (0.0, 0.5, 0.5, 0.0), 22, 1.5, g)
    g.wipp = 0.5
    g.koerper()
    return g


@gang_von("fisch", "schwimmt, der Schwanz schlägt, der Körper schlängelt")
def g_fisch(W):
    g = Gang(W, "schwimmen", 20)
    W.dreh(W.alle(), "g_gier", 0, -20, "hoch", 1.0)
    g.v, g.wipp = 1.6, 1.0
    g.schlag = [("flosse", -1.0, 1.0, 10)]
    g.takt = [("g_gier", 5.0, 20, 0.0)]
    g.koerper()
    return g


@gang_von("biene", "fliegt in Bögen, die Flügel flirren")
def g_biene(W):
    g = Gang(W, "fliegen")
    g.hoehe, g.v, g.bogen = 26.0, 2.0, (7.0, 22)
    g.schlag = [("fluegel", -1.0, 1.0, 4)]
    g.koerper()
    return g


@gang_von("kiebitz", "läuft in Schüben: rennt, hält, rennt")
def g_kiebitz(W):
    g = Gang(W, "gehen", 10)
    beine = W.wahl(-6, -24, 14, 2, art=G.Bild)
    beine.sort(key=lambda i: W.lage[i][0])
    beine_seite(W, beine, -22, (0.0, 0.5), 24, 3.0, g)
    g.schub = (14, 10)
    g.wipp = 0.8
    g.koerper()
    return g


@gang_von("kiebitz-bruetend", "bleibt auf dem Nest; nur Drehen")
def g_kiebitz_bruetend(W):
    g = Gang(W, "stehen")
    g.koerper()
    return g


def wesen_mit_gang(key, stil):
    W = H.Wesen(key, stil)
    text, fn = GANGARTEN[W.name]
    g = fn(W)
    g.text = text
    return W, g


# ── Ablauf einer Bahn: drehen, gehen, drehen, stehen ─────────────────────────────────────────────────────

def dreh_winkel(von, nach, j):
    return von + (nach - von) * haus((j + 1) / DREHEN)


def bahn(g, winkel, n_weg, zurueck=True):
    """Bilder einer Bahn: Liste von (winkel, werte, ort_x, ort_y, zustand). Der Ort ist die Verschiebung
    im Bild in Raumeinheiten (vor dem Maßstab)."""
    out = []
    px = py = 0.0
    weg = 0.0
    quer = g.richtung == "quer" and winkel == 0
    nur_drehen = g.art == "stehen" or (g.richtung == "quer" and winkel != 0)
    gehalten = {}

    def ruhe(ort):
        w = g.ruhe(ort)
        w.update(gehalten)
        return w

    def stand(n, th, ort, z="STEHT"):
        for _ in range(n):
            out.append((th, ruhe(ort), px, py, z))

    def dreh(von, nach, ort):
        for j in range(DREHEN):
            out.append((dreh_winkel(von, nach, j), ruhe(ort), px, py, "DREHT"))

    def gehen(th, rueck):
        nonlocal px, py, weg
        if g.art == "stehen":
            return
        for t in range(n_weg):
            w, ds = g.werte(t, n_weg, {"rueck": rueck, "weg": weg})
            weg += ds if not rueck else -ds
            if quer:
                dx = ds if not rueck else -ds
                dy = 0.0
            else:
                dx = ds * math.sin(math.radians(th))
                dy = abs(dx) / 2 if abs(abs(th) - 45) < 1 else 0.0
            px += dx
            py += dy
            w = dict(w)
            if "g_spur" in g.halten:
                w["g_spur"] = abs(weg)
            for k in g.halten:
                gehalten[k] = w.get(k, 0.0)
            out.append((th, w, px, py, "GEHT" if g.art != "fliegen" else "FLIEGT"))

    ov = max((getattr(t, "ohne_vorn", 0) for t in g.W.T), default=0)
    if ov:
        # Anmerkung 17:12 (Strauß): ohne Vorderansicht; steht in seiner Ansicht und dreht nur zwischen ov und 90°
        sg = 1 if winkel >= 0 else -1
        a_, b_ = (90, ov) if abs(winkel) >= 90 else (ov, 90)
        stand(12, sg * a_, "start")
        dreh(sg * a_, sg * b_, "start")
        stand(PAUSE + 24, sg * b_, "start")
        dreh(sg * b_, sg * a_, "start")
        stand(STAND, sg * a_, "start")
        return out
    stand(12, 0, "start")
    if quer:
        gehen(0, False)
        stand(PAUSE, 0, "ziel")
        if zurueck:
            gehen(0, True)
        stand(STAND, 0, "start")
        return out
    if nur_drehen:
        dreh(0, winkel, "start")
        stand(PAUSE + 24, winkel, "start")
        dreh(winkel, 0, "start")
        stand(STAND, 0, "start")
        if zurueck:
            dreh(0, -winkel, "start")
            stand(PAUSE + 24, -winkel, "start")
            dreh(-winkel, 0, "start")
            stand(STAND, 0, "start")
        return out
    dreh(0, winkel, "start")
    stand(PAUSE, winkel, "start")
    gehen(winkel, False)
    stand(PAUSE, winkel, "ziel")
    dreh(winkel, 0, "ziel")
    stand(STAND, 0, "ziel")
    if zurueck:
        dreh(0, -winkel, "ziel")
        stand(PAUSE, -winkel, "ziel")
        gehen(-winkel, True)
        stand(PAUSE, -winkel, "start")
        dreh(-winkel, 0, "start")
        stand(STAND, 0, "start")
    return out


def ausgleich(W, th, px, py):
    """Werte der Gelenke, die stehen bleibende Teile an ihrem Ort im Bild halten."""
    if not W.bleibt or (abs(px) < 1e-6 and abs(py) < 1e-6):
        return {}
    m = -1.0 if th < 0 else 1.0
    t = math.radians(abs(th))
    return {"g_bx": -m * px * math.cos(t), "g_bz": -m * px * math.sin(t), "g_by": -py}
