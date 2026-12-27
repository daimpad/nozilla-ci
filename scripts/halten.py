#!/usr/bin/env python3
"""Was die Figur in einer Szene in der Hand hält (FIGUR.md, Etwas halten).

Ein Ding liegt im Raum der Figur: x seitlich, v nach vorn, z hoch, wie die Haltungen der Arme in build-ausdruck.py.
So steht es in jeder der acht Richtungen richtig vor ihr. Von vorn, schräg und im Profil liegt es vor dem Körper und die Hände
darauf, von hinten verdeckt es der Körper. Größer bewegt sich nichts: Wer etwas nimmt, abstellt oder weiterreicht, steht in einer
Handlung (HANDLUNG.md).

    HALTEN[name] = {zweck, griff, hand, zeichne, flach?, breit?, vor?}
    griff     beide (Hände), eine (vor der Brust), tief (hängt am Arm); bei einer Hand bleibt der andere Arm frei
    hand      (Abstand von der Mitte, Höhe) des Handgelenks
    flach     ein Blatt oder Buch: Im Profil wendet es sich zum Betrachter, sonst bliebe ein Strich
    breit     steht von hinten gesehen links und rechts über den Körper hinaus
    vor       so weit steht es seitlich höchstens über die Mitte der Figur hinaus, wenn es mehr ist als ihre Arme
    zeichne   zeichne(p) malt mit dem Pinsel p; p.hand ist die Stelle der haltenden Hand
"""
import math

WENDE = 38        # Grad, um die sich ein flaches Ding im Profil zum Betrachter wendet
HINTEN = 20       # Bildpunkte, um die ein Ding von hinten gesehen tiefer rückt
INNEN = 1.5       # innere Linien, Kanten 2; der Umriss ist so stark wie der der Figur


class Pinsel:
    """Flächen im Raum der Figur: Punkte (x, v, z) werden ins Bild gerechnet."""

    def __init__(self, punkt, theta, k, f, hand=None, umriss=2.5, spiegel=1, wende=0):
        w = math.radians(wende) * (1 if math.sin(math.radians(theta)) > 0 else -1)
        self.dreh = (math.cos(w), math.sin(w)) if wende else None
        self.p, self.theta, self.k, self.f, self.hand, self.w, self.sx = punkt, theta, k, f, hand, umriss, spiegel
        self.aus = []

    def bild(self, q):
        a, v = q[0] * self.sx, q[1]
        if self.dreh:                 # um die Hand gedreht; 34 Bildpunkte sind eine Bodeneinheit
            c, s = self.dreh
            a, v = a * c - (v - .62) * 34 * s, .62 + (v - .62) * c + a / 34 * s
        (x, y), _ = self.p(self.theta, a, v, q[2])
        return x * self.k, y * self.k

    def _d(self, pts, zu=True):
        return "M" + " L".join(f"{self.f(x)},{self.f(y)}" for x, y in pts) + (" Z" if zu else "")

    def flaeche(self, pts, fuell="#FFFFFF", w=None):
        self.aus.append(f'<path d="{self._d([self.bild(q) for q in pts])}" fill="{fuell}" stroke="#000000" '
                        f'stroke-width="{self.w if w is None else w}" stroke-linejoin="miter"/>')

    def linie(self, pts, w=INNEN, farbe="#000000"):
        self.aus.append(f'<path d="{self._d([self.bild(q) for q in pts], False)}" fill="none" stroke="{farbe}" stroke-width="{w}"/>')

    def sichtbar(self, pts):
        """Zeigt die Fläche zum Betrachter? Die Ecken laufen von außen gesehen im Uhrzeigersinn."""
        b = [self.bild(q) for q in pts]
        a = sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(b, b[1:] + b[:1]))
        return a * self.sx > 0.5 * self.k * self.k

    def quader(self, x, v, z, b, t, h, seiten=("#FFFFFF",) * 3, auf=None):
        """Quader um (x, v), Unterkante z, Breite b, Tiefe t (Bodeneinheiten), Höhe h. seiten: Füllung von vorn/hinten,
        seitlich, oben. auf(name, stelle) zeichnet auf eine sichtbare Fläche; stelle(u, w) nimmt Anteile von links oben."""
        x0, x1, v0, v1, z1 = x - b / 2, x + b / 2, v - t / 2, v + t / 2, z + h
        for name, ecken, fuell in (
                ("vorn", [(x0, v1, z1), (x1, v1, z1), (x1, v1, z), (x0, v1, z)], seiten[0]),
                ("innen", [(x1, v0, z1), (x0, v0, z1), (x0, v0, z), (x1, v0, z)], seiten[0]),
                ("rechts", [(x1, v1, z1), (x1, v0, z1), (x1, v0, z), (x1, v1, z)], seiten[1]),
                ("links", [(x0, v0, z1), (x0, v1, z1), (x0, v1, z), (x0, v0, z)], seiten[1]),
                ("oben", [(x0, v0, z1), (x1, v0, z1), (x1, v1, z1), (x0, v1, z1)], seiten[2])):
            if not self.sichtbar(ecken):
                continue
            self.flaeche(ecken, fuell)
            if auf:
                A, B_, C, D = ecken
                auf(name, lambda u, w, A=A, B_=B_, D=D: tuple(a + (b_ - a) * u + (d - a) * w for a, b_, d in zip(A, B_, D)))


def _blatt(p):
    def auf(name, o):
        if name == "innen":
            for i, l in enumerate((.55, .8, .8, .62)):
                p.linie([o(.12, .2 + i * .18), o(l, .2 + i * .18)], 2 if i == 0 else INNEN)
        elif name == "vorn":
            p.linie([o(.74, 0), o(.74, .2), o(1, .2)])
    p.quader(0, .62, 38, 25, .02, 32, auf=auf)


def _stapel(p):
    def auf(name, o):
        if name in ("vorn", "innen", "rechts", "links"):
            for w in (.25, .5, .75):
                p.linie([o(0, w), o(1, w)])
        elif name == "oben":
            p.linie([o(.2, .3), o(.65, .3)], 2)
            p.linie([o(.2, .6), o(.8, .6)])
    p.quader(0, .68, 41, 27, .62, 14, auf=auf)


def _mappe(p):
    def auf(name, o):
        if name == "vorn":
            p.flaeche([o(.24, .22), o(.76, .22), o(.76, .5), o(.24, .5)], "#FFFFFF", INNEN)
            p.linie([o(.34, .36), o(.66, .36)], 2)
    p.quader(0, .62, 38, 28, .08, 33, ("#000000", "#FFFFFF", "#FFFFFF"), auf)


def _klemmbrett(p):
    def auf(name, o):
        if name == "innen":
            p.flaeche([o(.12, .14), o(.88, .14), o(.88, .92), o(.12, .92)], "#FFFFFF", INNEN)
            for w in (.36, .54, .72):
                p.linie([o(.24, w), o(.74, w)])
            p.flaeche([o(.34, .02), o(.66, .02), o(.66, .18), o(.34, .18)], "#000000", INNEN)
        elif name == "vorn":
            p.flaeche([o(.36, -.05), o(.64, -.05), o(.64, .08), o(.36, .08)], "#000000", INNEN)
    p.quader(0, .62, 38, 26, .05, 34, auf=auf)


def _buch(p):
    def auf(name, o):
        if name == "vorn":
            p.linie([o(.5, 0), o(.5, 1)], 2)
            p.linie([o(.6, .28), o(.88, .28)], 2)
            p.linie([o(.6, .42), o(.8, .42)])
        elif name in ("oben", "rechts", "links"):
            p.linie([o(0, .5), o(1, .5)])
    p.quader(0, .62, 40, 34, .12, 24, auf=auf)


def _karton(p):
    def auf(name, o):
        if name == "oben":
            p.linie([o(0, .5), o(1, .5)], 2)
        elif name in ("vorn", "innen"):
            p.linie([o(.62, .74), o(.86, .74)], 2)
    p.quader(0, .86, 33, 38, .95, 28, ("#FFFFFF", "url(#nz-raster)", "#FFFFFF"), auf)


def _laptop(p):
    def auf(name, o):
        if name == "vorn":
            p.flaeche([o(.45, .42), o(.55, .42), o(.55, .56), o(.45, .56)], "#FFFFFF", 0)
    p.quader(0, .62, 42, 38, .1, 25, ("#000000", "#FFFFFF", "#FFFFFF"), auf)


def _koffer(p):
    x, v, z = p.hand
    p.linie([(x, v - .24, z - 9), (x, v - .24, z - 1), (x, v + .24, z - 1), (x, v + .24, z - 9)], 3.5)

    def auf(name, o):
        if name in ("links", "rechts"):
            p.linie([o(0, .36), o(1, .36)], 2)
            for u in (.24, .7):
                p.flaeche([o(u, .28), o(u + .08, .28), o(u + .08, .46), o(u, .46)], "#000000", 0)
    p.quader(x, v, z - 27, 10, 1.1, 18, auf=auf)


def _tasse(p):
    x, v, z = p.hand
    p.linie([(x - 6, v + .1, z + 14), (x - 11, v + .1, z + 14), (x - 11, v + .1, z + 6), (x - 6, v + .1, z + 6)], 2)
    p.quader(x, v + .1, z - 1, 13, .38, 18, ("#FFFFFF", "#FFFFFF", "#000000"))


def _handy(p):
    x, v, z = p.hand

    def auf(name, o):
        if name == "innen":
            p.flaeche([o(.12, .1), o(.88, .1), o(.88, .86), o(.12, .86)], "#FFFFFF", 0)
    p.quader(x, v + .1, z - 1, 13, .08, 23, ("#000000", "#FFFFFF", "#FFFFFF"), auf)


HALTEN = {
    "blatt": dict(zweck="Blatt Papier, sie liest darin", griff="beide", hand=(20, 45), flach=True, zeichne=_blatt),
    "stapel": dict(zweck="Stapel Papier auf den Unterarmen", griff="beide", hand=(20, 42), zeichne=_stapel),
    "mappe": dict(zweck="schwarze Mappe mit Schildchen", griff="beide", hand=(21, 45), flach=True, zeichne=_mappe),
    "klemmbrett": dict(zweck="Klemmbrett mit Liste", griff="beide", hand=(20, 45), flach=True, zeichne=_klemmbrett),
    "buch": dict(zweck="aufgeschlagenes Buch", griff="beide", hand=(21, 45), flach=True, zeichne=_buch),
    "karton": dict(zweck="Karton oder Paket", griff="beide", hand=(23, 42), breit=True, vor=46, zeichne=_karton),
    "laptop": dict(zweck="zugeklappter Laptop", griff="beide", hand=(23, 46), flach=True, zeichne=_laptop),
    "koffer": dict(zweck="Koffer am Griff, neben dem Bein", griff="tief", hand=(0, 0), vor=36, zeichne=_koffer),
    "tasse": dict(zweck="Tasse in einer Hand", griff="eine", hand=(17, 50), zeichne=_tasse),
    "handy": dict(zweck="Mobiltelefon in einer Hand, sie schaut darauf", griff="eine", hand=(17, 53), zeichne=_handy),
}
