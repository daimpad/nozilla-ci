"""Zusatz zu figuren_themen.py für die Pakete 38 und 39: Zu jedem Figurenbild liegt die Lage beider Hände in MASS,
damit Geräte in den Händen liegen. MASS[name + "-hand"][folge][bild] = [lx, ly, rx, ry], Fußpunkt bei (0, 0)."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + "/../../kern")
import figuren_themen as FT
from figuren_themen import *

GRIFF = 5.0                                       # so weit liegt die Mitte der Hand hinter dem Handgelenk (Figureinheiten)
def haende(t, k):
    x = BW.figur_teile(t); aus = []; r = math.radians(t["lehne"] * math.sin(math.radians(t["theta"]))); heb = BW.beine_dict(t["beine"], t["theta"])["hebung"]
    kk = k * BW.A.AU.skala(x.get("aussehen", ()))
    lage = BW.A.kopf_lage(k=k, **{n: v for n, v in x.items() if n in ("theta", "neigung", "kopf_dz", "arme", "beine", "lehne", "aussehen")})["haende"]
    for seite, arm, (px, py) in zip((-1, 1), x["arme"], lage):
        p, _ = BW.A.arm_punkte(kk, t["theta"], arm, seite, heb)
        dx, dy = p[-1][0] - p[-2][0], p[-1][1] - p[-2][1]; n = math.hypot(dx, dy) or 1; dx, dy = dx / n * GRIFF * kk, dy / n * GRIFF * kk
        aus += [round(px + dx * math.cos(r) - dy * math.sin(r)), round(py + dx * math.sin(r) + dy * math.cos(r))]
    return aus
def leute(name, z, dick, wer=(), **folgen):
    folgen = {n: v if isinstance(v, list) else [v] for n, v in folgen.items()}
    figuren(name, z, dick, wer, **folgen); m[name + "-hand"] = {n: [haende(dict(t, aussehen=tuple(wer)), bk.KF * z) for t in v] for n, v in folgen.items()}
m = FT.m

KNIEN = dict(links=[(-7, 0, 13), (-7, .42, 12), (-7, .3, 2)], rechts=[(7, 0, 13), (7, -.02, 3), (7, -.5, 3)], hebung=-13, vorn=False)
SITZEN = "sitzen_hocker"
STAUNT = dict(augen="gross", brauen="hoch", mund="staunen")
FROH = dict(augen="froh", mund="lachen")
MUEDE = dict(augen="halb", brauen="sorge", mund="welle")
SORGE = dict(augen="gross", brauen="sorge", mund="klein")
def ruhe(th=0, arme=("haengend", "haengend"), **k): return pose(th, arme, **dict(dict(mund="ruhig"), **k))
def kette(*p, n=6):
    """Folge durch mehrere Haltungen, die erste ist Bild 0"""
    aus = [p[0]]
    for a, b in zip(p, p[1:]): aus += folge(a, b, n)
    return aus
