"""Szenen und Figurenbilder für Paket 10 (Zivilgesellschaft und Gemeinwohl).  Aufruf im Hauptordner: python3 pakete/p10/quelle.py [bogen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
from koepfe import koepfe
b = Bau("p10")
b.zeichen("!?")

# 71 Unsichtbare Stützen: Miniaturen der Stadt
for k in ("wohnhaus", "wohnblock", "hochhaus", "baum-klein"): b.ding(k, s=2.9)

# 103 Brunnen auf dem Platz
b.ding("bank", s=3.2)

# 104 Flickenteppich: auf jedem Flicken ein Vorhaben
for k in ("pflanze", "buch", "fahrrad", "mikrofon", "werkzeugkiste", "laptop", "glas", "traktor", "wohnhaus", "tischtennisplatte", "nest", "waage"): b.ding("flick-" + k, k, s={"fahrrad": 3.4, "mikrofon": 3.6, "tischtennisplatte": 3, "nest": 5}.get(k, 5))

# 126 Auf Sand gebaut
s0 = pose(270, ("haengend", "haende_brust"), augen="froh"); s1 = pose(270, brauen="hoch", augen="gross", mund="klein", blick_y=1)
b.figur("sand", 2.4, ("fedora",), 1.7, stolz=[s0], merkt=folge(s0, s1, 5), kopf=folge(s1, pose(270, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="welle"), 5), wartet=[pose(315, ("haende_bauch", "haende_bauch"), mund="schief", brauen="skeptisch")])

# 141 Marktplatz aus dem Laptop
for k in ("pflanze", "buch", "werkzeugkiste", "laptop", "glas"): b.ding("markt-" + k, k, s=2.6)
b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)

# Köpfe der Figuren aus MENSCH (71, 72, 73, 102, 103, 141)
koepfe(HIER, {"dutt": ("dutt",), "brille": ("runde-brille",), "schnauz": ("schnauzer",), "knoten": ("zwei-knoten",), "bart": ("vollbart",), "band": ("stirnband",), "schwanz": ("pferdeschwanz",),
              "schieber": ("schiebermuetze",), "lang": ("lang-gewellt",), "glatze": ("halbglatze",), "afro": ("afro",), "helm": ("bauhelm",)})
