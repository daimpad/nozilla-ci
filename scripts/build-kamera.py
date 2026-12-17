#!/usr/bin/env python3
"""Kamera der Erklärvideos: Bildgrößen und Fahrten über einer Bühne.

Eine Szene ist eine JSON-Datei unter project/kamera/ (Schema unten). Sie nennt
die Bühne, die Dinge, die Figuren mit ihren Bewegungen aus project/bewegung/
und die Kameraspur. Jedes Bild wird in seiner Bildgröße neu gezeichnet: Bühne
und Dinge in der Geometrie vergrößert (build-dinge.py), die Figur im Maß
1,44 · Zoom (build-bewegung.py). Striche bleiben gleich, das Punktraster
hat in stehenden Bildern 6 px und wächst in Fahrten mit der Fläche
(raster_zoom; VIDEO.md, Abschnitt 4). Ein Bild als Ganzes zu vergrößern würde
jeden Strich mit vergrößern.

Regeln und Grenzen: project/kamera/regeln.json (Stufen, Fahrten nach VIDEO.md
Abschnitt 6, Anschnitt, erlaubte Strichstärken).

Schreibt nach project/assets/kamera/:

    kamera-<szene>.svg       Kontaktbogen: Anfang, Mitte und Ende jeder Einstellung,
                             Fahrt und Figurbewegung

Aufruf:

    python3 scripts/build-kamera.py                  schreibt die Kontaktbögen
    python3 scripts/build-kamera.py --check          prüft Szenen und Vorlagen
    python3 scripts/build-kamera.py --selbsttest     prüft die Prüfung an fehlerhaften Szenen
    python3 scripts/build-kamera.py --bilder <ordner>
        schreibt je Szene <name>.bilder.json mit jedem Bild als SVG (1920 × 1080),
        zum Abspielen in Remotion. Nicht im Repository.

Schema einer Szene:

    id, name, version, status, beschreibung
    bilder      Länge in Bildern (30 fps)
    buehne      {platte: [a, b], hoehe}: Platte a × b Einheiten, Kante hoehe
                Bildpunkte im Szenenmaß; die Deckfläche liegt auf Höhe 0
    dinge       [{id, ding, ort: [r, l, z], zustand?, spur?}]: Ding aus
                build-dinge.py, z in Bildpunkten im Szenenmaß (24 = auf dem
                Tisch). zustand: Zustand ab Bild 0 (project/dinge/zustaende.json);
                spur: [{zustand, ab}]: ab Bild „ab“ wechselt das Ding auf der
                Hauskurve in den Zustand (15 Bilder, 500 ms)
    figuren     [{id, ort: [r, l], theta, sichtbar_ab, spur}]; die Figur ist nie grün
                spur: [{bewegung, ab, bis?, schleifen?}]; eine Bewegung hält am
                Ende ihre letzte Pose, eine Schleife läuft „schleifen“-mal, bis
                „bis“ oder zur nächsten. Jede Bewegung beginnt in der Richtung
                und am Ort, an dem die vorige endet (sie dreht mit der Figur);
                Gehen trägt die Figur um seinen Vortrieb voran
    kamera      [{bild, stufe, motive, fahrt?}]: ab Bild „bild“ gilt die
                Einstellung; mit „fahrt“ (Bilder) fährt die Kamera dorthin.
                Eine Szene ist eine Bühne: Jede Einstellung nach der ersten
                ist eine Fahrt; geschnitten wird nur zwischen Szenen (VIDEO.md
                Abschnitt 6). Motive: „buehne“, Kennungen von Figuren und Dingen.
    stimme      {ab, saetze: [{text, woerter: [bilder, …], pause?}]}, optional:
                der Sprechertext mit der Dauer jedes Worts in Bildern (aus der
                Vertonung). Das erste Wort beginnt bei „ab“. „pause“ nennt die
                Bilder vom Ende des Satzes bis zum ersten Wort des nächsten,
                wie gesprochen; ohne sie gilt die Satzpause aus regeln.json.
                Ein Klang dehnt eine Pause, gekürzt wird sie nie; was ein Satz
                länger wartet, steht unter „saetze“ als „gedehnt“ (Bilder).
                Dann darf ein Eintrag einer Spur
                oder der Kamera statt „ab“ oder „bild“ ein Stichwort nennen:
                „wort“: [satz, wort], beide ab 0. Takt nach VIDEO.md
                Abschnitt 6: Die Bewegung beginnt 4 Bilder vor ihrem Wort und
                wartet, bis die vorige steht. „bilder“: „auto“ endet die Szene
                33 Bilder (1,1 s) nach dem letzten Wort, Klang oder Ereignis.
                „ab“ ist mindestens 18 (0,6 s): Zwischen zwei Szenen ist es so
                1,7 s still (regeln.json, entschieden am 17. 12. 2026).
    klang       In einer Spur eines Dings: {zustand, wort, klang: n} heißt, ein
                Klang begleitet den Wechsel und braucht n Bilder, bis er 30 dB
                leiser ist. Das Ding wechselt dann mit dem Ende des Satzes, der
                Klang setzt in der Pause danach ein, und der nächste Satz
                wartet n Bilder länger. Welcher Klang es ist, legt die
                Klangbibliothek der Serie fest.

Grün (entschieden am 17. 12. 2026): Die Figur ist nie grün. Das Grün trägt
das Ding, um das es in der Einstellung geht (ein Motiv); andere Dinge
reagieren in Tinte. Während einer Fahrt bleibt das Grün beim alten Motiv und
geht erst mit dem Halt der Kamera an das neue. Höchstens eine grüne Stelle je Bild. Figuren außerhalb des
Bildes werden nicht gezeichnet; im Detail steht keine Figur im Bild.

Bühnenkoordinaten wie FIGUR.md, Abschnitt Bühne: Einheit r = (24, 12),
l = (−24, 12) im Szenenmaß, im Video mal 2, in Zoom z mal 2 · z. Eine Einheit
der Figur (Ort einer Bewegung) ist 0,72 Bühneneinheiten.
"""
import importlib.util
import json
import math
import os
import re
import sys

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(CI, "project", "kamera")
OUT = os.path.join(CI, "project", "assets", "kamera")


def _lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


BW = _lade("build-bewegung.py", "build_bewegung")
D = _lade("build-dinge.py", "build_dinge")
A, B, f = BW.A, BW.B, BW.f
REGELN = json.load(open(os.path.join(QUELLE, "regeln.json"), encoding="utf-8"))
FPS = REGELN["fps"]
W, H = REGELN["format"]
RAND = REGELN["rand"]
ZONE = REGELN["freizone_oben"]
UNTEN = REGELN["abstand_unten"]
ANKER = tuple(REGELN["anker"])
S0 = REGELN["mass"]["buehne"]
KF = REGELN["mass"]["figur"]
STUFEN = {n: v["zoom"] for n, v in REGELN["stufen"].items()}
STRICHE = set(REGELN["striche"])
GLIED_AB = 9            # breitere Pfade sind gezeichnete Glieder, keine Striche
DINGFN = {k: fn for k, _, fn in D.DINGE}
HAUS = BW.KURVEN["haus"]
WECHSEL = D.ZUSTAENDE["wechsel"]
WECHSEL_BILDER = WECHSEL["bilder"]
WECHSEL_KURVE = BW.KURVEN[WECHSEL["kurve"]]
# Ab diesem Bild eines Wechsels ist der neue Zustand zu sehen (85 % des Wegs, wie
# ein Zeichen der Figur); dort kann ein Klang einsetzen.
ANKUNFT = next(k for k in range(WECHSEL_BILDER + 1) if WECHSEL_KURVE(k / WECHSEL_BILDER) >= 0.85)
TAKT = REGELN["takt"]
VORLAUF = TAKT["vorlauf_bilder"]
SATZPAUSE = TAKT["satzpause_bilder"]
STIMME_AB = TAKT["stimme_ab_bilder"]
STANDBILD = REGELN["grenzen"]["standbild_am_ende_bilder"]
GEHRICHTUNGEN = BW.GRENZEN["gehen_richtungen"]


def ip(r, l, z, s):
    """Bühne: Einheit (24, 12) im Szenenmaß, mal s; z in Bildpunkten im Szenenmaß."""
    return (s * 24 * (r - l), s * (12 * (r + l) - z))


def _ding(key, s, werte=None, gruen=False):
    """SVG ohne Raster-Definition, Grundfläche (a, b), Höhe im Szenenmaß."""
    if werte:
        return D.ding_zustand(key, werte, s, gruen)
    alt, D.SK = D.SK, s
    try:
        return DINGFN[key]()
    finally:
        D.SK = alt


class Szene:
    def __init__(self, pfad):
        self.pfad = pfad
        self.d = json.load(open(pfad, encoding="utf-8"))
        self.name = os.path.splitext(os.path.basename(pfad))[0]
        self.n = self.d["bilder"]
        self.bew = {b.name: b for b in BW.bewegungen()}
        self.figuren = {x["id"]: x for x in self.d["figuren"]}
        self.dinge = {x["id"]: x for x in self.d["dinge"]}
        self._teile = {}
        self._abschn = {}
        for x in self.figuren.values():
            if "gruen" in x:
                raise ValueError(f"{x['id']}: Die Figur ist nie grün (FIGUR.md, Farbe)")
        for x in self.dinge.values():
            namen = [x["zustand"]] if "zustand" in x else []
            namen += [e["zustand"] for e in x.get("spur", [])]
            if namen and x["ding"] not in D.ZUSTAENDE["dinge"]:
                raise ValueError(f"{x['id']}: {x['ding']} hat keine Zustände")
            for n in namen:
                if n not in D.ZUSTAENDE["dinge"][x["ding"]]["zustaende"]:
                    raise ValueError(f"{x['id']}: unbekannter Zustand {n}")
        self.stimme, self.saetze = [], []
        if "stimme" in self.d:
            self._takt()
        else:
            for e in self._spuren():
                if "wort" in e[2]:
                    raise ValueError(f"{e[1] or 'kamera'}: Stichwort ohne Stimme")
        if self.d["bilder"] == "auto":
            self.n = self._ende() + STANDBILD
        ks = sorted(self.d["kamera"], key=lambda k: k["bild"])
        self.einstellungen = [self._einstellung(k, ks[j + 1]["bild"] if j + 1 < len(ks) else self.n)
                              for j, k in enumerate(ks)]

    # ── Takt ───────────────────────────────────────────────────────────────
    def _spuren(self):
        """Alle Einträge, die eine Bewegung beginnen: (art, kennung, eintrag)."""
        for fid, fig in self.figuren.items():
            for e in fig.get("spur", []):
                yield "figur", fid, e
        for did, x in self.dinge.items():
            for e in x.get("spur", []):
                yield "ding", did, e
        for k in self.d["kamera"][1:]:
            yield "kamera", None, k

    def _dauer(self, art, e):
        if art == "figur":
            bew = self.bew[e["bewegung"]]
            if bew.schleife and "schleifen" in e:
                return bew.n * e["schleifen"]
            if bew.schleife and "bis" in e:
                return e["bis"] - e["ab"]
            return bew.n
        return WECHSEL_BILDER if art == "ding" else e.get("fahrt", 0)

    def _takt(self):
        """Setzt „ab“ und „bild“ aus den Stichworten (VIDEO.md Abschnitt 6, Takt):
        Eine Bewegung beginnt VORLAUF Bilder vor ihrem Wort und wartet, bis die
        vorige steht. Ein Wechsel mit Klang steht mit dem Ende seines Satzes, der
        Klang setzt dort ein, und der nächste Satz wartet, bis er ausgeklungen ist."""
        st = self.d["stimme"]
        cues = []
        for art, ref, e in self._spuren():
            if "wort" not in e:
                continue
            if ("ab" if art != "kamera" else "bild") in e:
                raise ValueError(f"{ref or 'kamera'}: entweder ab/bild oder wort")
            if "klang" in e and art != "ding":
                raise ValueError(f"{ref or 'kamera'}: einen Klang tragen nur Wechsel von Dingen")
            cues.append((art, ref, e))
        frei, t = 0, st["ab"]
        for s, satz in enumerate(st["saetze"]):
            woerter = satz["text"].split()
            if len(woerter) != len(satz["woerter"]):
                raise ValueError(f"Satz {s}: {len(woerter)} Wörter, {len(satz['woerter'])} Dauern")
            pause = satz.get("pause", SATZPAUSE)
            if type(pause) is not int or pause < 0:
                raise ValueError(f"Satz {s}: die Pause muss eine ganze Zahl von Bildern ab 0 sein")
            zeiten = []
            for w, (wort, n) in enumerate(zip(woerter, satz["woerter"])):
                zeiten.append((t, t + n))
                self.stimme.append({"satz": s, "wort": w, "text": wort, "ab": t, "bis": t + n})
                t += n
            ende, naechster = t, t + pause
            hier = [c for c in cues if c[2]["wort"][0] == s]
            for c in hier:
                if not 0 <= c[2]["wort"][1] < len(zeiten):
                    raise ValueError(f"{c[1] or 'kamera'}: Satz {s} hat kein Wort {c[2]['wort'][1]}")
            zeitpunkt = lambda c: ende if "klang" in c[2] else zeiten[c[2]["wort"][1]][0]
            for art, ref, e in sorted(hier, key=zeitpunkt):
                if "klang" in e:
                    start = max(ende - ANKUNFT, frei)
                    naechster = max(naechster, start + ANKUNFT + e["klang"] + SATZPAUSE)
                else:
                    start = max(zeiten[e["wort"][1]][0] - VORLAUF, frei)
                e["bild" if art == "kamera" else "ab"] = start
                e["_wort"] = zeiten[e["wort"][1]][0]
                frei = start + self._dauer(art, e)
            self.saetze.append({"satz": s, "ab": zeiten[0][0], "bis": ende, "pause": pause,
                                "gedehnt": naechster - ende - pause})
            t = naechster
        for art, ref, e in cues:
            if "_wort" not in e:
                raise ValueError(f"{ref or 'kamera'}: Stichwort in Satz {e['wort'][0]} fehlt")

    def _ende(self):
        """Letztes Bild, in dem noch etwas geschieht: Wort, Bewegung, Klang."""
        ende = [w["bis"] for w in self.stimme]
        for art, ref, e in self._spuren():
            ab = e.get("bild" if art == "kamera" else "ab", 0)
            ende.append(ab + self._dauer(art, e))
            if "klang" in e:
                ende.append(ab + ANKUNFT + e["klang"])
        return max(ende)

    # ── Figuren ────────────────────────────────────────────────────────────
    def _abschnitte(self, fid):
        """Die Spur einer Figur als Abschnitte (Eintrag, Bewegung, Ende, Drehung,
        Weg bis dorthin). Jede Bewegung beginnt in der Richtung und am Ort, an
        dem die vorige endet: Sie wird um die Differenz ihrer ersten Richtung zur
        Richtung der Figur gedreht, ihr Ort und ihr Vortrieb drehen mit. Die
        erste beginnt in der Richtung „theta“ der Figur."""
        if fid in self._abschn:
            return self._abschn[fid]
        fig = self.figuren[fid]
        theta, weg = fig.get("theta", 0), (0.0, 0.0)
        spur = sorted(fig.get("spur", []), key=lambda e: e["ab"])
        out = []
        for j, e in enumerate(spur):
            bew = self.bew[e["bewegung"]]
            ende = e["ab"] + self._dauer("figur", e)
            if j + 1 < len(spur):
                ende = min(ende, spur[j + 1]["ab"])
            phi = (theta - bew.teile(0)["theta"]) % 360
            out.append((e, bew, ende, phi, weg))
            t = self._bild_einer_bewegung(bew, ende - e["ab"])
            theta = (t["theta"] + phi) % 360
            o = BW.drehe_ort(t["ort"], phi)
            weg = (weg[0] + o[0], weg[1] + o[1])
        self._abschn[fid] = out
        return out

    @staticmethod
    def _bild_einer_bewegung(bew, j):
        """Teile im Bild j einer Bewegung, mit dem Vortrieb einer Schleife im Ort."""
        if not bew.schleife:
            return bew.teile(min(j, bew.n))
        t = dict(bew.teile(j % bew.n))
        d = B.richtung(t["theta"])[0]
        v = bew.d.get("vortrieb", 0.0) * j / bew.n
        t["ort"] = (t["ort"][0] + d[0] * v, t["ort"][1] + d[1] * v) + tuple(t["ort"][2:])
        return t

    def teile(self, fid, i):
        """Teile der Figur fid in Bild i, oder None, solange sie nicht da ist.
        Der Ort ist der Weg seit dem Anfang, in Bodeneinheiten der Figur."""
        if (fid, i) in self._teile:
            return self._teile[fid, i]
        fig = self.figuren[fid]
        t = None
        if i >= fig.get("sichtbar_ab", 0):
            t = BW.gedreht(self.bew["ruhe"].teile(0), fig.get("theta", 0))
            for e, bew, ende, phi, weg in self._abschnitte(fid):
                if i < e["ab"]:
                    break
                u = self._bild_einer_bewegung(bew, min(i, ende) - e["ab"])
                o = BW.drehe_ort(u["ort"], phi)
                t = dict(u, theta=(u["theta"] + phi) % 360, ort=(weg[0] + o[0], weg[1] + o[1]) + tuple(o[2:]))
        self._teile[fid, i] = t
        return t

    def fussort(self, fid, i):
        """Wo die Figur in Bild i auf der Bühne steht, in Bühneneinheiten (r, l)."""
        r, l = self.figuren[fid]["ort"]
        t = self.teile(fid, i) or self.teile(fid, self.n - 1)
        return r + t["ort"][0] * KF / S0, l + t["ort"][1] * KF / S0

    # ── Dinge ──────────────────────────────────────────────────────────────
    def ding_werte(self, did, i):
        """Werte des Dings did in Bild i und ob es gerade wechselt; None ohne Zustände."""
        x = self.dinge[did]
        if "zustand" not in x and not x.get("spur"):
            return None, False
        dz = D.ZUSTAENDE["dinge"][x["ding"]]
        werte = D.zustand_werte(x["ding"], x.get("zustand", dz["grund"]))
        wechselt = False
        for e in sorted(x.get("spur", []), key=lambda e: e["ab"]):
            if i < e["ab"]:
                break
            ziel = D.zustand_werte(x["ding"], e["zustand"])
            u = (i - e["ab"]) / WECHSEL_BILDER
            if u >= 1:
                werte = ziel
            else:
                werte = D.zwischen_werte(werte, ziel, WECHSEL_KURVE(u))
                wechselt = ziel != werte
        return werte, wechselt

    def ding_zustaende(self, did):
        """Alle Werte, die das Ding in der Szene annimmt (für den Bildausschnitt)."""
        x = self.dinge[did]
        if "zustand" not in x and not x.get("spur"):
            return [None]
        dz = D.ZUSTAENDE["dinge"][x["ding"]]
        namen = [x.get("zustand", dz["grund"])] + [e["zustand"] for e in x.get("spur", [])]
        return [D.zustand_werte(x["ding"], n) for n in namen]

    def figur_im_bild(self, fid, i, z, c):
        """Steht die Figur in Bild i (Zoom z, Blickpunkt c) wenigstens teilweise im Bild?"""
        x0, y0, x1, y1 = im_bild(self.figur_rahmen(fid, i), z, c)
        return x1 > 0 and x0 < W and y1 > 0 and y0 < ZONE

    def figur_rahmen(self, fid, i):
        """Rahmen der Figur in Bild i in Bildpunkten der Totale, mit Platz für Arme und Zeichen."""
        fig = self.figuren[fid]
        t = self.teile(fid, i) or self.teile(fid, self.n - 1)
        x, y = ip(*fig["ort"], 0, S0)
        ox, oy = B.iso(*t["ort"], KF)
        x0, y0, x1, y1 = B.ausmass(KF, "stehend", t["theta"])
        return x + ox + x0 - 8, y + oy + y0 - 16, x + ox + x1 + 8, y + oy + y1

    # ── Rahmen der Motive ──────────────────────────────────────────────────
    def rahmen(self, motiv, von, bis):
        """Rahmen eines Motivs über die Bilder von … bis, in Bildpunkten der Totale."""
        if motiv == "buehne":
            a, b = self.d["buehne"]["platte"]
            h = self.d["buehne"]["hoehe"]
            xs = [ip(r, l, 0, S0)[0] for r, l in ((0, 0), (a, 0), (0, b), (a, b))]
            return min(xs), ip(0, 0, 0, S0)[1], max(xs), ip(a, b, -h, S0)[1]
        if motiv in self.figuren:
            rs = [self.figur_rahmen(motiv, i) for i in range(von, bis, 2)]
            return min(r[0] for r in rs), min(r[1] for r in rs), max(r[2] for r in rs), max(r[3] for r in rs)
        x = self.dinge[motiv]
        rs = [_ding_rahmen(x["ding"], w) for w in self.ding_zustaende(motiv)]
        x0, y0 = min(r[0] for r in rs), min(r[1] for r in rs)
        x1, y1 = max(r[2] for r in rs), max(r[3] for r in rs)
        px, py = ip(*x["ort"], S0)
        return px + x0, py + y0, px + x1, py + y1

    def _einstellung(self, k, bis):
        z = STUFEN[k["stufe"]]
        rs = [self.rahmen(m, k["bild"], bis) for m in k["motive"]]
        x0, y0 = min(r[0] for r in rs), min(r[1] for r in rs)
        x1, y1 = max(r[2] for r in rs), max(r[3] for r in rs)
        return {"bild": k["bild"], "stufe": k["stufe"], "motive": k["motive"], "fahrt": k.get("fahrt", 0),
                "zoom": z, "blick": ((x0 + x1) / 2, (y0 + y1) / 2), "rahmen": (x0, y0, x1, y1)}

    # ── Kamera ─────────────────────────────────────────────────────────────
    def ansicht(self, i):
        """(zoom, blickpunkt, fährt, Einstellung) in Bild i."""
        es = self.einstellungen
        j = max(n for n, e in enumerate(es) if e["bild"] <= i)
        e = es[j]
        if j == 0 or not e["fahrt"] or i >= e["bild"] + e["fahrt"]:
            return e["zoom"], e["blick"], False, e
        v = es[j - 1]
        u = (i - e["bild"]) / e["fahrt"]
        z, c = fahrt(v["zoom"], v["blick"], e["zoom"], e["blick"], HAUS(u))
        return z, c, True, e

    # ── Zeichnen ───────────────────────────────────────────────────────────
    def motive_gruen(self, i):
        """Motive, die in Bild i das Grün tragen dürfen: während einer Fahrt die
        der vorigen Einstellung, sonst die der geltenden."""
        _, _, faehrt, e = self.ansicht(i)
        if faehrt:
            return self.einstellungen[self.einstellungen.index(e) - 1]["motive"]
        return e["motive"]

    def raster_zoom(self, i):
        """Zoom, für den das Punktraster in Bild i gilt. Steht die Kamera, ist es
        ihr Zoom. In einer Fahrt wächst und schrumpft das Raster mit der Fläche,
        damit es nicht über sie gleitet, und verdichtet sich in Oktaven: Bezug
        ist der kleinere Zoom der Fahrt mal der größten Zweierpotenz, die der
        Zoom erreicht hat. So liegt der Abstand immer zwischen 6 und 12 px; beim
        Hineinfahren kommen am Halt Punkte dazu, beim Herausfahren fallen sie mit
        dem ersten Bild weg. Die Punkte, die bleiben, liegen fest auf der Fläche."""
        z, _, faehrt, e = self.ansicht(i)
        if not faehrt:
            return z
        v = self.einstellungen[self.einstellungen.index(e) - 1]
        zmin = min(v["zoom"], e["zoom"])
        return zmin * 2 ** math.floor(math.log2(z / zmin) + 1e-9)

    def welt(self, i):
        alt, D.SK_FUELLUNG = D.SK_FUELLUNG, S0 * self.raster_zoom(i)
        try:
            return self._welt(i)
        finally:
            D.SK_FUELLUNG = alt

    def _welt(self, i):
        z, c, _, e = self.ansicht(i)
        gruen = self.motive_gruen(i)
        s = S0 * z
        ox, oy = ANKER[0] - z * c[0], ANKER[1] - z * c[1]
        teile = []
        a, b = self.d["buehne"]["platte"]
        h = self.d["buehne"]["hoehe"]
        alt, D.SK = D.SK, s
        try:
            pl = D.quader(0, 0, -h, a, b, h)
        finally:
            D.SK = alt
        for r in range(1, a):
            for l in range(1, b):
                x, y = ip(r, l, 0, s)
                pl += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(D.PUNKT_R)}" fill="{B.INK}"/>'
        teile.append((-1e9, pl))
        sichtbar = [fid for fid in self.figuren
                    if self.teile(fid, i) is not None and self.figur_im_bild(fid, i, z, c)]
        for did, x in self.dinge.items():
            werte, _ = self.ding_werte(did, i)
            svg, (da, db), _ = _ding(x["ding"], s, werte, did in gruen)
            r, l, zz = x["ort"]
            px, py = ip(r, l, zz, s)
            tiefe = r + da / 2 + l + db / 2 + (0.5 if zz else 0)
            teile.append((tiefe, f'<g transform="translate({f(px)} {f(py)})">{svg}</g>'))
        for fid in sichtbar:
            fig = self.figuren[fid]
            t = self.teile(fid, i)
            r, l = fig["ort"]
            px, py = ip(r, l, 0, s)
            fr, fl = self.fussort(fid, i)
            teile.append((fr + fl, f'<g transform="translate({f(px)} {f(py)})">{BW.zeichne(t, KF * z)}</g>'))
        inhalt = "".join(t for _, t in sorted(teile, key=lambda x: x[0]))
        return f'<g transform="translate({f(ox)} {f(oy)})">{inhalt}</g>'

    def bild(self, i, ids="b"):
        """Ein ganzes Bild 1920 × 1080: Papier, Welt bis zur Untertitelkante."""
        w = D.RASTER * self.ansicht(i)[0] / self.raster_zoom(i)
        raster = (f'<defs><pattern id="{ids}-raster" x="{f(-w / 2)}" y="{f(-w / 2)}" width="{f(w)}" '
                  f'height="{f(w)}" patternUnits="userSpaceOnUse"><rect width="{f(w)}" height="{f(w)}" fill="{B.FL}"/>'
                  f'<circle cx="{f(w / 2)}" cy="{f(w / 2)}" r="{D.PUNKT_R}" fill="{B.INK}"/></pattern></defs>')
        welt = self.welt(i).replace("url(#nz-raster)", f"url(#{ids}-raster)")
        return (f'{raster}<clipPath id="{ids}-frei"><rect width="{W}" height="{ZONE}"/></clipPath>'
                f'<rect width="{W}" height="{H}" fill="{B.PAPIER}"/><g clip-path="url(#{ids}-frei)">{welt}</g>')


def _ding_rahmen(key, werte=None):
    """Rahmen eines Dings im Videomaß, ohne den Rand der Vorlage."""
    svg, (a, b), h = _ding(key, S0, werte)
    pts = [ip(r, l, zz, S0) for r in (0, a) for l in (0, b) for zz in (0, h)]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs) - 12, min(ys) - 12, max(xs) + 12, max(ys) + 6


def fahrt(z0, c0, z1, c1, e):
    """Zwischenstand einer Fahrt beim Fortschritt e (nach der Kurve). Der Zoom
    läuft logarithmisch um den Punkt q, der in beiden Einstellungen an derselben
    Stelle im Bild steht; so bewegt sich jeder Punkt auf einer Geraden."""
    if abs(z0 - z1) < 1e-9:
        return z0, (c0[0] + (c1[0] - c0[0]) * e, c0[1] + (c1[1] - c0[1]) * e)
    q = tuple((z0 * c0[n] - z1 * c1[n]) / (z0 - z1) for n in (0, 1))
    z = math.exp(math.log(z0) + (math.log(z1) - math.log(z0)) * e)
    return z, tuple(q[n] - z0 * (q[n] - c0[n]) / z for n in (0, 1))


def im_bild(rahmen, z, c):
    x0, y0, x1, y1 = rahmen
    sx = lambda x: ANKER[0] + z * (x - c[0])
    sy = lambda y: ANKER[1] + z * (y - c[1])
    return sx(x0), sy(y0), sx(x1), sy(y1)


# ── Prüfen ─────────────────────────────────────────────────────────────────
def pruefe(sz):
    fehler, mess = [], {}
    bilder = [sz.bild(i) for i in range(sz.n)]
    ans = [sz.ansicht(i) for i in range(sz.n)]

    # 1 Striche bleiben gleich
    fremd = set()
    for b in bilder:
        for w in re.findall(r'stroke-width="([\d.]+)"', b):
            if float(w) < GLIED_AB and float(w) not in STRICHE:
                fremd.add(float(w))
    mess["striche"] = "fest" if not fremd else sorted(fremd)
    if fremd:
        fehler.append(f"Strichstärken außerhalb {sorted(STRICHE)}: {sorted(fremd)}")

    # 2 Fahrten nach VIDEO.md Abschnitt 6
    lo, hi = REGELN["fahrt"]["bilder"]
    for e in sz.einstellungen:
        if e["fahrt"] and not lo <= e["fahrt"] <= hi:
            fehler.append(f"Fahrt ab Bild {e['bild']}: {e['fahrt']} Bilder, erlaubt {lo}–{hi}")
    mess["fahrten"] = sum(1 for e in sz.einstellungen if e["fahrt"])
    mess["schnitte"] = sum(1 for e in sz.einstellungen[1:] if not e["fahrt"])
    if REGELN["wechsel_in_der_buehne"] == "fahrt":
        for e in sz.einstellungen[1:]:
            if not e["fahrt"]:
                fehler.append(f"Einstellung ab Bild {e['bild']}: Schnitt in derselben Bühne, "
                              "VIDEO.md Abschnitt 6 verlangt eine Fahrt")

    # 3 Zoom in den Grenzen, ruhend nur auf Stufen
    zs = [a[0] for a in ans]
    mess["zoom"] = f"{min(zs):g}–{max(zs):g}"
    if min(zs) < REGELN["grenzen"]["zoom_min"] - 1e-9 or max(zs) > REGELN["grenzen"]["zoom_max"] + 1e-9:
        fehler.append(f"Zoom {min(zs):g}–{max(zs):g} außerhalb der Grenzen")
    for i, (z, _, faehrt, e) in enumerate(ans):
        if not faehrt and z not in STUFEN.values():
            fehler.append(f"Bild {i}: ruhender Zoom {z:g} ist keine Stufe")
            break

    # 4 Motive ganz in der freien Fläche, Detail ohne Figur
    for e in sz.einstellungen:
        x0, y0, x1, y1 = im_bild(e["rahmen"], e["zoom"], e["blick"])
        buehne = e["motive"] == ["buehne"]
        if x0 < RAND - 0.5 or x1 > W - RAND + 0.5 or (y0 < RAND - 0.5 and not buehne) or y1 > ZONE - UNTEN + 0.5:
            fehler.append(f"Einstellung ab Bild {e['bild']} ({e['stufe']}): Motive passen nicht in die freie Fläche")
        if e["stufe"] == "detail" and any(m in sz.figuren for m in e["motive"]):
            fehler.append(f"Einstellung ab Bild {e['bild']}: Detail zeigt nur Dinge")
    for i, (z, c, faehrt, e) in enumerate(ans):
        if e["stufe"] != "detail" or faehrt:
            continue
        im = [fid for fid in sz.figuren if sz.teile(fid, i) is not None and sz.figur_im_bild(fid, i, z, c)]
        if im:
            fehler.append(f"Bild {i} (detail): Figur {im[0]} steht im Bild, ein Detail zeigt nur Dinge")
            break

    # 5 Anschnitt: ruhend steht jede Figur ganz im Bild oder ganz außerhalb
    if REGELN["anschnitt"] == "nie":
        for i, (z, c, faehrt, e) in enumerate(ans):
            if faehrt:
                continue
            for fid in sz.figuren:
                if sz.teile(fid, i) is None:
                    continue
                x0, y0, x1, y1 = im_bild(sz.figur_rahmen(fid, i), z, c)
                ganz_drin = x0 >= 0 and x1 <= W and y0 >= 0 and y1 <= ZONE
                ganz_draussen = x1 <= 0 or x0 >= W or y1 <= 0 or y0 >= ZONE
                if not (ganz_drin or ganz_draussen):
                    fehler.append(f"Bild {i} ({e['stufe']}): Figur {fid} angeschnitten")
                    break
            else:
                continue
            break

    # 6 Eine Bewegung zur selben Zeit
    bewegt = {}
    for fid in sz.figuren:
        bewegt[fid] = {i for i in range(1, sz.n) if sz.teile(fid, i) != sz.teile(fid, i - 1)}
    for did in sz.dinge:
        bewegt[did] = {i for i in range(1, sz.n) if sz.ding_werte(did, i)[0] != sz.ding_werte(did, i - 1)[0]}
    kamera = {i for i in range(1, sz.n) if ans[i][2] or ans[i - 1][2]}
    art = lambda x: "Figur" if x in sz.figuren else "Ding"
    for fid, bs in bewegt.items():
        zugleich = sorted(bs & kamera)
        if zugleich:
            fehler.append(f"{art(fid)} {fid} bewegt sich während einer Fahrt (Bild {zugleich[0]})")
    ids = list(bewegt)
    for n, a in enumerate(ids):
        for b in ids[n + 1:]:
            zugleich = sorted(bewegt[a] & bewegt[b])
            if zugleich:
                fehler.append(f"{art(a)} {a} und {art(b)} {b} bewegen sich zugleich (Bild {zugleich[0]})")
    mess["wechsel"] = sum(len(x.get("spur", [])) for x in sz.dinge.values())

    # 6b Wege: Die Figur geht quer und schräg, nie frontal oder von hinten
    # (project/bewegung/regeln.json, gehen_richtungen), und bleibt auf der Bühne
    a, b = sz.d["buehne"]["platte"]
    for fid in sz.figuren:
        frontal = draussen = None
        for i in range(1, sz.n):
            t = sz.teile(fid, i)
            if t is None or sz.teile(fid, i - 1) is None:
                continue
            p0, p1 = sz.fussort(fid, i - 1), sz.fussort(fid, i)
            if frontal is None and math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 1e-6 \
                    and round(t["theta"]) % 360 not in GEHRICHTUNGEN:
                frontal = i
            if draussen is None and not (0 <= p1[0] <= a and 0 <= p1[1] <= b):
                draussen = i
        if frontal is not None:
            fehler.append(f"Figur {fid} geht frontal oder von hinten (Bild {frontal}); "
                          f"erlaubt sind {', '.join(f'{r}°' for r in GEHRICHTUNGEN)}")
        if draussen is not None:
            fehler.append(f"Figur {fid} verlässt die Bühne (Bild {draussen})")

    # 7 Grün: höchstens eine Stelle je Bild
    gruen = max(b.count(B.SIG) for b in bilder)
    mess["gruen_max"] = gruen
    if gruen > 1:
        fehler.append(f"{gruen} grüne Stellen in einem Bild")

    # 9 Takt: Klänge nur in Sprechpausen, die Stimme endet in der Szene
    if sz.stimme:
        mess["woerter"] = len(sz.stimme)
        verzug = []
        for art, ref, e in sz._spuren():
            if "_wort" in e and "klang" not in e:
                verzug.append(e["bild" if art == "kamera" else "ab"] - (e["_wort"] - VORLAUF))
        mess["verzug_max_s"] = round(max(verzug, default=0) / FPS, 2)
        if sz.stimme[0]["ab"] < STIMME_AB:
            fehler.append(f"die Stimme beginnt vor Bild {STIMME_AB} (bei {sz.stimme[0]['ab']}): "
                          f"{STIMME_AB} Bilder Vorlauf und {STANDBILD} Bilder Standbild ergeben die Stille zwischen Szenen")
        if sz.stimme[-1]["bis"] > sz.n:
            fehler.append(f"die Stimme endet nach dem letzten Bild ({sz.stimme[-1]['bis']} > {sz.n})")
        for did, x in sz.dinge.items():
            for e in x.get("spur", []):
                if "klang" not in e:
                    continue
                an = e["ab"] + ANKUNFT
                ueber = [w for w in sz.stimme if w["ab"] < an + e["klang"] and w["bis"] > an]
                if ueber:
                    fehler.append(f"Klang von {did} ab Bild {an} liegt über dem Wort „{ueber[0]['text']}“")

    # 8 Endet auf einem Standbild
    m = REGELN["grenzen"]["standbild_am_ende_bilder"]
    if len(set(bilder[-m:])) != 1:
        fehler.append(f"die letzten {m} Bilder sind kein Standbild")

    mess["dauer_s"] = round(sz.n / FPS, 2)
    mess["kb_je_bild"] = round(max(len(b) for b in bilder) / 1024, 1)
    return fehler, mess


# ── Kontaktbogen ───────────────────────────────────────────────────────────
def zellen(sz):
    """Bilder für den Kontaktbogen: Anfang und Ende jeder Einstellung, Mitte jeder
    Fahrt und jeder Figurbewegung, das letzte Bild."""
    i_s = {0, sz.n - 1}
    for e in sz.einstellungen:
        i_s.add(e["bild"])
        if e["fahrt"]:
            i_s.add(e["bild"] + e["fahrt"] // 3)
            i_s.add(e["bild"] + e["fahrt"])
    for fig in sz.figuren.values():
        for e in fig.get("spur", []):
            n = sz.bew[e["bewegung"]].n
            i_s |= {e["ab"] + n // 2, e["ab"] + n}
    for x in sz.dinge.values():
        for e in x.get("spur", []):
            i_s |= {e["ab"] + WECHSEL_BILDER // 3, e["ab"] + WECHSEL_BILDER}
    return sorted(i for i in i_s if 0 <= i < sz.n)


def kontaktbogen(sz, je_zeile=4, w=384):
    h = w * H / W
    kopf = 52
    zs = zellen(sz)
    zeilen = math.ceil(len(zs) / je_zeile)
    zh = h + 30
    breite = 24 + je_zeile * (w + 12)
    hoehe = kopf + zeilen * zh + 12
    s = f'<rect x="0" y="0" width="{f(breite)}" height="{f(hoehe)}" fill="{B.PAPIER}"/>'
    s += A.text(24, 22, f"KAMERA · {sz.d['name'].upper()} · {sz.d['id']}", 12, abstand="0.12em")
    s += A.text(24, 40, f"{sz.n} Bilder · {sz.n / FPS:.2f} s · {sz.d['status']} · "
                f"Bilder in Originalgröße 1920 × 1080, hier verkleinert", 10, gewicht="400")
    for j, i in enumerate(zs):
        cx = 24 + (j % je_zeile) * (w + 12)
        cy = kopf + (j // je_zeile) * zh
        z, _, faehrt, e = sz.ansicht(i)
        s += (f'<svg x="{f(cx)}" y="{f(cy)}" width="{f(w)}" height="{f(h)}" viewBox="0 0 {W} {H}">'
              f'{sz.bild(i, f"k{i}")}</svg>')
        s += f'<rect x="{f(cx)}" y="{f(cy)}" width="{f(w)}" height="{f(h)}" fill="none" stroke="{B.INK}" stroke-width="1.5"/>'
        art = "FAHRT" if faehrt else e["stufe"].upper()
        s += A.text(cx, cy + h + 16, f"{i:03d}", 10)
        s += A.text(cx + w, cy + h + 16, f"{art} · ZOOM {z:.2f}".replace(".", ","), 9, anker="end")
    return A.svg_datei(s, breite, hoehe, f"Kamera, Szene {sz.d['name']}, Kontaktbogen")


def szenen():
    pfade = sorted(os.path.join(QUELLE, p) for p in os.listdir(QUELLE)
                   if p.endswith(".json") and p != "regeln.json")
    return [Szene(p) for p in pfade]


def alle():
    return {f"kamera-{sz.name}.svg": kontaktbogen(sz) for sz in szenen()}


def bilder_json(sz):
    ereig = []
    for fid, fig in sz.figuren.items():
        for e in fig.get("spur", []):
            for x in sz.bew[e["bewegung"]].d.get("ereignisse", []):
                ereig.append({"bild": e["ab"] + x["bild"], "figur": fid, "bewegung": sz.bew[e["bewegung"]].d["id"],
                              "name": x["name"]})
    for did, x in sz.dinge.items():
        for e in x.get("spur", []):
            ereig.append({"bild": e["ab"] + ANKUNFT, "ding": did, "zustand": f"{x['ding']}.{e['zustand']}",
                          "name": "zustand", **({"klang": e["klang"]} if "klang" in e else {})})
    return {
        "id": sz.d["id"], "name": sz.d["name"], "version": sz.d["version"], "status": sz.d["status"],
        "fps": FPS, "format": [W, H],
        "einstellungen": [{k: v for k, v in e.items() if k in ("bild", "stufe", "motive", "fahrt", "zoom")}
                          for e in sz.einstellungen],
        "ereignisse": sorted(ereig, key=lambda x: x["bild"]),
        "stimme": sz.stimme,
        "saetze": sz.saetze,
        "bilder": [sz.bild(i, "b") for i in range(sz.n)],
    }


def selbsttest():
    """Fehlerhafte Abwandlungen der Szene sequenz.json müssen ihren Fehler melden,
    der Takt muss die erwarteten Bilder setzen."""
    import copy
    import tempfile
    basis = json.load(open(os.path.join(QUELLE, "sequenz.json"), encoding="utf-8"))
    falsch = []

    def szene(aendern):
        d = copy.deepcopy(basis)
        aendern(d)
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as fh:
            json.dump(d, fh, ensure_ascii=False)
        try:
            return Szene(fh.name)
        finally:
            os.unlink(fh.name)

    def erwarte(name, aendern, teil):
        try:
            fehler, _ = pruefe(szene(aendern))
        except ValueError as x:
            fehler = [str(x)]
        if not any(teil in x for x in fehler):
            falsch.append(f"{name}: erwartet „{teil}“, gemeldet {fehler}")

    sz = szene(lambda d: None)
    ab = {(a, r, e.get("zustand", e.get("bewegung", e.get("stufe")))): e.get("ab", e.get("bild"))
          for a, r, e in sz._spuren()}
    soll = {("figur", "a", "zeigen"): 28, ("ding", "tafel", "beschrieben"): 50,
            ("ding", "tafel", "markiert"): 139, ("kamera", None, "detail"): 175,
            ("ding", "bildschirm", "erledigt"): 242}
    if ab != soll:
        falsch.append(f"Takt: erwartet {soll}, gesetzt {ab}")
    if pruefe(sz)[0]:
        falsch.append(f"sequenz.json: {pruefe(sz)[0]}")
    mitte = sz.einstellungen[1]["bild"] + 7
    if sz.motive_gruen(mitte) != ["a", "tafel"] or sz.bild(mitte).count(B.SIG) != 1:
        falsch.append("Grün während der Fahrt nicht beim alten Motiv")

    def schnitt(d):
        d["kamera"][1].pop("fahrt")
    erwarte("Schnitt", schnitt, "Schnitt in derselben Bühne")

    def klang_im_satz(d):
        e = d["dinge"][0]["spur"][1]
        e.pop("wort")
        e["ab"] = 100
    erwarte("Klang im Satz", klang_im_satz, "liegt über dem Wort")

    def kurz(d):
        d["bilder"] = 200
    erwarte("Stimme zu lang", kurz, "die Stimme endet nach dem letzten Bild")

    def doppelt(d):
        d["dinge"][0]["spur"][0]["ab"] = 40
    erwarte("ab und wort", doppelt, "entweder ab/bild oder wort")

    def ohne_stimme(d):
        d.pop("stimme")
    erwarte("ohne Stimme", ohne_stimme, "Stichwort ohne Stimme")

    def frontal(d):
        d["figuren"][0]["spur"] = [{"bewegung": "gehen", "wort": [0, 2]}]
    erwarte("Gehen frontal", frontal, "geht frontal oder von hinten")

    def hinaus(d):
        d["figuren"][0]["theta"] = 90
        d["figuren"][0]["spur"] = [{"bewegung": "gehen", "wort": [0, 2], "schleifen": 8}]
    erwarte("Bühne verlassen", hinaus, "verlässt die Bühne")

    # Pausen aus der Aufnahme: ohne Klang wie gesprochen, ein Klang dehnt, kürzt aber nie
    def pause(i, n):
        def aendern(d):
            d["stimme"]["saetze"][i]["pause"] = n
        return aendern
    s = szene(pause(0, 30)).saetze
    if s[1]["ab"] != s[0]["bis"] + 30 or s[0]["gedehnt"] != 0:
        falsch.append(f"Pause 30 nach Satz 0 nicht übernommen: {s[:2]}")
    s = szene(pause(1, 40)).saetze
    if s[1]["gedehnt"] != 0 or s[2]["ab"] != s[1]["bis"] + 40:
        falsch.append(f"Klang kürzer als die Pause hat gedehnt: {s[1:]}")
    s = szene(pause(1, 5)).saetze
    if s[1]["gedehnt"] != 17 + SATZPAUSE - 5 or s[2]["ab"] != s[1]["bis"] + 17 + SATZPAUSE:
        falsch.append(f"Klang länger als die Pause hat nicht gedehnt: {s[1:]}")
    erwarte("Pause negativ", pause(0, -1), "Pause muss eine ganze Zahl")

    # Zwischen zwei Szenen 1,7 s still: 0,6 s Vorlauf der Stimme, 1,1 s Standbild am Ende
    if sz.n - sz._ende() != 33:
        falsch.append(f"Standbild am Ende {sz.n - sz._ende()} statt 33 Bilder")

    def frueh(d):
        d["stimme"]["ab"] = 10
    erwarte("Stimme zu früh", frueh, "die Stimme beginnt vor Bild 18")

    def knapp(d):
        d["bilder"] = sz._ende() + 20
    erwarte("Standbild zu kurz", knapp, "die letzten 33 Bilder sind kein Standbild")

    if falsch:
        print("✗ Selbsttest Kamera:\n  " + "\n  ".join(falsch))
        sys.exit(1)
    print("✓ Selbsttest Kamera: Takt, Grün in der Fahrt, Pausen aus der Aufnahme, Stille zwischen Szenen und 10 Fehlerfälle wie erwartet")


def main():
    if "--selbsttest" in sys.argv:
        selbsttest()
        return
    if "--bilder" in sys.argv:
        ziel = sys.argv[sys.argv.index("--bilder") + 1]
        os.makedirs(ziel, exist_ok=True)
        for sz in szenen():
            with open(os.path.join(ziel, f"{sz.name}.bilder.json"), "w", encoding="utf-8") as fh:
                json.dump(bilder_json(sz), fh, ensure_ascii=False)
        print(f"Bilder geschrieben nach {ziel}")
        return
    pruefen = "--check" in sys.argv
    fehler_alle = []
    for sz in szenen():
        fehler, mess = pruefe(sz)
        print(f"{'✗' if fehler else '✓'} {sz.name}: " + ", ".join(f"{k}={v}" for k, v in mess.items()))
        for x in fehler:
            print(f"    {x}")
        fehler_alle += [f"{sz.name}: {x}" for x in fehler]
    dateien = alle()
    if pruefen:
        for name, inhalt in dateien.items():
            pfad = os.path.join(OUT, name)
            if not os.path.exists(pfad):
                fehler_alle.append(f"fehlt: {name}")
            elif open(pfad, encoding="utf-8").read() != inhalt:
                fehler_alle.append(f"nicht aktuell: {name}")
        vorhanden = set(os.listdir(OUT)) if os.path.isdir(OUT) else set()
        fehler_alle += [f"gehört zu keiner Szene: {n}" for n in sorted(vorhanden - set(dateien))]
        if fehler_alle:
            print("✗ Kamera:")
            for x in fehler_alle:
                print("  " + x)
            print("  'python3 scripts/build-kamera.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(dateien)} Vorlagen Kamera aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/kamera/")
    if fehler_alle:
        sys.exit(1)


if __name__ == "__main__":
    main()
