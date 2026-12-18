#!/usr/bin/env python3
"""Loop der Wesen und Tiere auf dem Gerüst (WESEN.md und TIERE.md, Abschnitt Bewegung in Szenen).

Der Loop ist die Regung im Stand (REGUNG in build-wesen.py und build-tiere.py): Stöße aus wenigen
Schlägen auf der Hauskurve, dann Ruhe, dazwischen Blinzeln. Die Teile, die sich regen, und ihre Gelenke
kommen aus regt() der Zeichnung (quelle.roh markiert sie, relief.formen liest sie); auf dem Gerüst dreht
ein Gelenk im Raum, so ist der Loop in jeder Ansicht derselbe. leben.py legt Blinzeln, Blicke und Atmen
darüber.
"""
import importlib.util
import os
import sys

import quelle as Q
import geruest as G

BH = Q.BH
WS, TI = BH.SP.WS, BH.SP.TI
figur, f = BH.figur, BH.f
INK, PAPIER = BH.INK, BH.PAPIER

_spec = importlib.util.spec_from_file_location("build_bewegung", os.path.join(Q.CI, "scripts", "build-bewegung.py"))
BW = importlib.util.module_from_spec(_spec)
_alt = sys.argv
sys.argv = ["build-bewegung"]
_spec.loader.exec_module(BW)
sys.argv = _alt
HAUS = BW.KURVEN["haus"]


def regung(key):
    return TI.REGUNG[key[len("tier:"):]] if key.startswith("tier:") else WS.REGUNG[key]


def haltung(r, j, versatz=0):
    """Ausschlag der Teile und Blinzeln im Bild j eines Loops, der bei Bild versatz mit einem Stoß beginnt."""
    a = {}
    if j >= versatz:
        c = (j - versatz) % r["zyklus"]
        if c < WS.stoss_bilder(r):
            a = WS.ausschlag(r, c, HAUS)
    zu = False
    if r.get("blinzeln") and not a and j >= versatz:
        # Blinzeln in der Ruhe zwischen zwei Stößen, ein Mal je blinzeln Bilder
        c = (j - versatz) % r["blinzeln"]
        mitte = WS.stoss_bilder(r) + (r["zyklus"] - WS.stoss_bilder(r)) // 2
        zu = mitte <= c < mitte + WS.ZU_BILDER
    return a, zu


def zeichne(T, zeichen, grad, a=None, zu=False):
    G.POSE.clear()
    G.POSE.update({"a": a or {}, "zu": zu})
    try:
        return G.zeichne(T, grad, zeichen)
    finally:
        G.POSE.clear()
