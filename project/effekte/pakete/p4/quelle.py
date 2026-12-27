"""Szenen, Köpfe und Dinge für Paket 4 (Räume, Kamera, Maßstab).  Aufruf: python3 pakete/p4/quelle.py
Die Personen zeichnet MENSCH, hier stehen nur ihre Köpfe."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_raum import *
from koepfe import koepfe

# 18 Raum auf dem Kopf
szenerie("p4-kopf", 1.55, ort="wohnzimmer")
# 31 Netz unter dem Boden
dinge = [D("h0", .8, .8, ding="hochhaus"), D("h1", 3.6, .7, ding="wohnblock"), D("h2", 6.6, .8, ding="wohnhaus"), D("h3", 9.2, .7, ding="hochhaus"),
         D("h4", .8, 3.9, ding="wohnhaus"), D("h5", 3.7, 3.8, ding="wohnhaus"), D("h6", 9.1, 3.6, ding="wohnblock"),
         D("h7", .8, 6.9, ding="wohnblock"), D("h8", 3.6, 7.1, ding="wohnhaus"), D("h9", 6.5, 7.0, ding="hochhaus"), D("h10", 9.2, 7.1, ding="wohnhaus")]
dinge += [D(f"b{i}", *p, ding="baum-klein") for i, p in enumerate([(2.5, 2.6), (5.6, 2.5), (8.4, 2.6), (2.5, 5.9), (8.3, 5.9), (5.4, 5.8)])]
szenerie("p4-stadt", 1.05, buehne={"platte": [11, 9], "hoehe": 12}, dinge=dinge)

t = {"p4-" + k: teil(k, w) for k, w in dict(laptop=11).items()}
t |= {"p4-akten%d" % i: teil("akten", w) for i, w in ((1, 15), (2, 10))}
t |= {"p4-buch": teil("buch", 15), "p4-laptop-gross": teil("laptop", 17)}
t |= {"p4-" + k: teil(k, 2.0) for k in ("wohnhaus", "wohnblock", "hochhaus", "baum-klein")}
t |= {"p4-m-" + k: teil(k, 3.0) for k in ("regal", "stuhl", "pflanze", "karton", "tisch", "karteikasten", "bildschirm", "laptop", "akten")}
t |= {"p4-bus": teil("bus", .62)}
t |= {"p4-k-" + k: teil(k, 2.9) for k in ("karton", "pflanze", "akten", "stuhl", "koffer", "buch", "ordner", "server")}
ablegen(HIER, z, m, t)
koepfe(HIER, {"dutt": ("dutt",), "brille": ("runde-brille",), "dreitagebart": ("dreitagebart",), "vollbart": ("vollbart",), "langerbart": ("langer-bart",), "locken": ("locken-kurz",)})
