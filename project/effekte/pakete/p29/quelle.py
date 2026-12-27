"""Szenen und Figurenbilder für Paket 29 (Labor, Weltraum, Sport).  Aufruf im Hauptordner: python3 pakete/p29/quelle.py [bogen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
from koepfe import koepfe
b = Bau("p29")
b.zeichen("012369!?")
VOR = ("zeigen_vorn", "zeigen_vorn")

# 241 Start mit Countdown: Schrank mit Tür nach links vorn, Zuschauer im Profil
b.ding("schrank", s=3.9, links=True); b.ding("ordner", s=4); b.ding("pflanze", s=4)

# 242 Umlaufbahn
for k in ("telefon", "kalender", "ordner", "tasse", "pflanze", "buch", "umschlag"): b.ding(k)

# 244 Unter dem Mikroskop
for k in ("tisch", "karton", "laptop", "stempel", "server", "regal"): b.ding(k, s=3)
b.ding("wagen", "buecherwagen", s=3)

# 250 Tischtennis mit einem Vorgang
b.ding("tisch3", "tisch", s=3)

b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)

# Köpfe der Figuren aus MENSCH (alle Personen dieses Pakets)
koepfe(HIER, {"mittelscheitel": ("lang-mittelscheitel",), "locken": ("locken-kurz",), "dutt": ("dutt",), "vollbart": ("vollbart",), "schnauz": ("schnauzer",), "schwanz": ("pferdeschwanz",), "glatze": ("halbglatze",), "band": ("stirnband",), "runde-brille": ("runde-brille",), "bob-mit-pony": ("bob-mit-pony",), "eckige-brille": ("eckige-brille",)})
