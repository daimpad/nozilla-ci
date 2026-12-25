"""Szenen und Figurenbilder für Paket 27 (Küche und Jahrmarkt).  Aufruf: python3 pakete/p27/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_themen import *
from koepfe import koepfe
ruhe = lambda th=0, **k: pose(th, **dict(dict(mund="ruhig"), **k))

# 237 Zerrspiegel: Person vor den Spiegeln und ihr Spiegelbild (blickt zu ihr)
def spiegel(name, th, l, r):
    um = lambda a, b: (a, b) if l else (b, a)
    s = ruhe(th); w1 = pose(th, um("haengend", "winken"), augen="froh"); st = pose(th, ("abwehr", "abwehr"), augen="gross", brauen="hoch", mund="staunen"); la = pose(th, ("haende_bauch", "haende_bauch"), augen="froh", mund="lachen")
    figuren(name, 2.6, 1.9, steht=s, winkt=folge(s, w1), staunt=folge(s, st), lacht=folge(s, la))
spiegel("p27-spiegel", 45, True, 0); spiegel("p27-bild", 0, False, 0)

fertig()
# Merkmal der beweglichen Figur (mensch.js): zweite Person in Achterbahn und Kartenhaus
koepfe(HIER, {"dutt": ("dutt",)})
