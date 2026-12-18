"""Fassungen in Szenen (project/kamera/, scripts/build-kamera.py; WESEN.md und TIERE.md, Abschnitt
Bewegung in Szenen).

Eine Gestalt ist eine Fassung auf ihrem Gerüst mit allem, was sie in einer Szene tut: Leben im Stand
(leben.py: Regung, Blinzeln, Blicke, Atmen), eine Handlung auf ein Stichwort (handlungen.py), Drehen über
die Ansichten und Gehen nach ihrer Gangart (gang.py). Alles hängt an denselben Gelenken eines Gerüsts, in
dieser Folge angehängt. Gezeichnet wird in Einheiten der Vorlage (Maß der Figur 1, Füße auf 0);
build-kamera.py vergrößert die Zeichnung und hält die Striche fest.
"""
import re

import ansichten as AN
import handlungen as H
import gang as GA
import leben as LB

G = H.G
ANSICHTEN = (-90, -45, 0, 45, 90)     # wie die Bögen (build-ansichten.py); keine Rückansicht
DREHEN = GA.DREHEN                    # Bilder einer Drehung
_FASSUNGEN = []
_GESTALTEN = {}


def stile(key):
    """Stile der Fassungen eines Wesens oder Tiers (Register fassungen.json), in ihrer Reihenfolge."""
    if not _FASSUNGEN:
        _FASSUNGEN.extend(AN.fassungen())
    return [s for k, s in _FASSUNGEN if k == key]


def gestalt(key, stil):
    """Eine Gestalt je Fassung: Gerüst, Handlung, Gang und Leben werden einmal gebaut."""
    if (key, stil) not in _GESTALTEN:
        _GESTALTEN[(key, stil)] = Gestalt(key, stil)
    return _GESTALTEN[(key, stil)]


def dreh_winkel(von, nach, j):
    """Winkel im Bild j (0 … DREHEN − 1) einer Drehung: gleitet auf der Hauskurve über alle Zwischenwinkel."""
    return GA.dreh_winkel(von, nach, j)


class Gestalt:
    def __init__(self, key, stil):
        self.key, self.stil = key, stil
        W = self.W = H.Wesen(key, stil)
        self.name = W.name
        self.handlung_text, fn = H.HANDLUNGEN[W.name]
        self.spur, self.hoehepunkt = fn(W)
        # Länge der Handlung: Bewegungen, 33 Bilder Stand, 15 Bilder zurück in die Ruhe; ein Kanal, der
        # am Ende hart zurückspringt (Lemminge), braucht dafür ein Bild mehr
        self.handlung_bilder = H.ablauf_laenge(self.spur) + (1 if any(len(e) > 3 and e[3] for e in self.spur) else 0)
        nach = H.kanaele(self.spur, self.handlung_bilder)
        # Kanäle, die nach der Handlung nicht zurückgehen (Späne des Bibers liegen am Boden)
        self.nach_handlung = {k: v for k, v in nach.items() if abs(v - H.RUHE.get(k, 0.0)) > 1e-6}
        self.gang_text, gfn = GA.GANGARTEN[W.name]
        self.g = gfn(W)
        self.leben = LB.Leben(W)
        self.ohne_vorn = max((getattr(t, "ohne_vorn", 0) for t in W.T), default=0)
        # Ansicht, in der die Gestalt wie ihre Vorlage steht: Seitenzeichnungen im Profil rechts
        self.vorgabe = 90 if W.seite else 0
        self.mehr = AN.BH.REGEL[stil][2]
        self._bild = {}

    # ── Gehen ──
    def geht_nicht(self):
        """Grund, warum die Gestalt in einer Szene nicht geht, oder None."""
        g = self.g
        if g.art == "stehen":
            return "bleibt stehen und dreht sich nur (Gangart in scripts/wesen/gang.py)"
        if self.W.bleibt:
            return "geht nur mit dem, woran es hängt (Glas, Ast, Kante), das bleibt in der Szene nicht stehen"
        if g.richtung != "vor":
            return "geht nur quer in der Vorderansicht"
        return None

    def _weg(self, n):
        g = self.g
        out, weg = [], 0.0
        for t in range(n):
            w, ds = g.werte(t, n, {"rueck": False, "weg": weg})
            weg += ds
            out.append((dict(w), ds))
        return out, weg

    def gehen(self, laenge):
        """Bilder eines Wegs von laenge Einheiten der Vorlage: [(werte, ds)], so viele Bilder, wie die
        Gangart braucht, und ein letztes in der Ruhe am Ziel; der Weg je Bild ist so gestreckt, dass er
        genau laenge weit führt."""
        g = self.g
        n_lang = 12 * g.Z
        _, s = self._weg(n_lang)
        v = s / n_lang
        n = max(DREHEN, int(laenge / v) - 2 * g.Z)
        while True:
            out, s = self._weg(n)
            if s >= laenge - 1e-9:
                break
            n += 1
        k = laenge / s
        weg, aus = 0.0, []
        for w, ds in out:
            weg += ds * k
            if "g_spur" in g.halten:
                w["g_spur"] = weg
            aus.append((w, ds * k))
        # Ein Bild am Ziel: der Weg endet in der Ruhe der Gangart, was stehen bleibt (Spur), bleibt
        ende = dict(self.ruhe("ziel"))
        ende.update({k: v for k, v in aus[-1][0].items() if k in g.halten})
        aus.append((ende, 0.0))
        return aus

    def ruhe(self, ort):
        """Werte im Stand vor dem ersten Weg (start) und danach (ziel)."""
        return self.g.ruhe(ort)

    # ── Haltung ──
    def pose_stand(self, werte, i, versatz, loop):
        """Haltung im Stand: Loop (Regung, Blinzeln, Blick zur Seite) nur, wo loop gilt, Atem immer."""
        q = self.leben.loop(i, versatz) if loop else self.leben.immer(i)
        return LB.mische(H.pose(werte), q)

    def pose_bewegt(self, werte, i):
        """Haltung in einer Bewegung: Atem und Blicke je Gruppe laufen weiter, der Loop setzt aus."""
        return LB.mische(self.leben.immer(i), H.pose(werte))

    def ruhig(self, i, versatz):
        return self.leben.ruhig(i, versatz)

    # ── Zeichnen ──
    def zeichne(self, grad, pose):
        """(svg, (x0, y0, x1, y1)) in Einheiten der Vorlage mit der Stilregel der Fassung; der Rahmen
        schließt die Striche ein. Kennungen (Raster des Chamäleons) heißen nach ihrer Folge."""
        sch = (round(grad, 3), LB.schluessel(pose))
        if sch not in self._bild:
            G.POSE.clear()
            G.POSE.update(pose)
            try:
                s, (x0, y0, x1, y1) = G.zeichne(self.W.T, grad, self.W.zeichen)
            finally:
                G.POSE.clear()
            s = AN.stil_svg(s, self.stil)
            namen = {}
            for n in re.findall(r'\sid="([^"]+)"', s):
                namen.setdefault(n, f"g{len(namen)}")
            for alt, neu in namen.items():
                s = s.replace(f'id="{alt}"', f'id="{neu}"').replace(f"url(#{alt})", f"url(#{neu})")
            m = self.mehr
            self._bild[sch] = (s, (x0 - m, y0 - m, x1 + m, y1 + m))
        return self._bild[sch]
