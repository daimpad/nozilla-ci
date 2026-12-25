"""Szenen und Figurenbilder für Paket 32 (Ultraschall, Süßer Brei).  Aufruf: python3 project/effekte/pakete/p32/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *

# 173 Ultraschall: ein Raum mit einer freien rechten Wand, hinter der etwas steckt
ORTE = bk.O.ORTE
ORTE["p32-raum"] = dict(ORTE["empfang"], platte=[8, 6.4], boden="dielen", oeffnungen=[{"art": "tuer", "wand": "links", "von": 4.7, "bis": 5.9, "oben": 80}],
    schalter={"wand": "links", "von": 4.15, "unten": 36}, dinge=[D("aushang", .27, 2.5, 40), D("schrank", .3, .5), D("tisch", 3.3, 3.7), D("bildschirm", 4.0, 3.85, 24, zustand="an"), D("pflanze", 7.1, .4)])
for zustand in ("an", "aus"):
    ORTE["p32-raum"]["dinge"][3]["zustand"] = zustand
    szenerie("p32-raum" + ("" if zustand == "an" else "-aus"), 1.6, ort="p32-raum")
gross = dict(augen="gross", brauen="hoch", mund="staunen")
satz("p32-vorn", 1.6, ("dutt",), steht=[pose(225)], dreht=[pose(t, mund="klein", augen="gross") for t in (270, 315, 0)], staunt=folge(pose(0), pose(0, aus="ueberraschung"), 5), schaut=[pose(45, blick_y=-.6, **gross)])
haelt = pose(0, "haende_bauch", "haende_bauch", mund="ruhig"); starr = dict(haelt, **gross); los = pose(0, "willkommen", "willkommen", **gross)
satz("p32-wand", 1.6, ("runde-brille",), haelt=[haelt], blinzelt=[dict(haelt, augen="zu")], merkt=folge(haelt, starr, 4), laesst=folge(starr, los, 3), greift=folge(los, starr, 4),
     froh=folge(starr, dict(haelt, augen="froh", mund="gepresst", brauen="sorge"), 4))

# 263 Süßer Brei: erst die Küche, dann der Platz vor dem Haus
szenerie("p32-kueche", 1.86, ort="teekueche", ohne=["stuhl", "gegenueber", "stirnseite"])
szenerie("p32-platz", 1.32, ort="vorplatz", ohne=["laterne", "baum"])
satz("p32-koch", 1.86, ("kochmuetze",), steht=[pose(270)], staunt=folge(pose(270), pose(270, aus="ueberraschung"), 5), stopp=folge(pose(270, aus="ueberraschung"), pose(270, "stopp", "stopp", augen="gross", brauen="sorge", mund="welle"), 5), ratlos=folge(pose(0), pose(0, aus="schulterzucken", brauen="sorge"), 5),
     ruft=folge(pose(0, aus="schulterzucken", brauen="sorge"), pose(0, "hoch", "hoch", **gross), 5))
satz("p32-gast", 1.32, ("bommelmuetze",), steht=[pose(270)], weicht=folge(pose(270), pose(270, "abwehr", "abwehr", **gross), 5), ratlos=folge(pose(0), pose(0, aus="schulterzucken", brauen="hoch"), 5),
     loeffel=folge(pose(0, "haengend", "gestik_tief", mund="ruhig"), pose(0, "haengend", "haende_brust", augen="zu", mund="o"), 8), kaut=[pose(0, "haengend", "gestik_tief", augen="froh", mund="gepresst"), pose(0, "haengend", "gestik_tief", augen="froh", mund="laecheln")])
ablegen(HIER, z, m)
