"""Szenen und Figurenbilder für Paket 25 (Blatt, Rahmen, Spiel).  Aufruf: python3 pakete/p25/quelle.py [übersicht.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_folge import *
z, m, sp = {}, {}, {}
voll = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
def szenerie(name, tot, **d):
    z["p25-" + name] = sz("p25-" + name, dict({"kamera": voll, "figuren": []}, **d), tot); m["p25-" + name] = mass("p25-" + name, tot)
def bilder(name, tot, wer=(), **q):
    sp["p25-" + name] = {k: zeichne(v, tot, wer) for k, v in q.items()}

# 204 Hindernislauf
rennt = dict(lehne=14, mund="gerade", brauen="tief")
fliegt = pose(90, ("schwingen_vor", "hoch"), beine="kontakt_l", lehne=6, augen="gross", mund="lachen")
bilder("lauf", 2.3, rennt=gang(90, 2, **rennt), fliegt=[pose(90, ("schwingen_vor", "schwingen_zurueck"), lehne=18, beine="anlauf"), fliegt, dict(fliegt, beine="passieren_l")], landet=[pose(90, lehne=16, beine="landen", mund="gepresst", stauchung=.06)])

# 206 Endgegner
steht = pose(45, ("haengend", "haengend"), brauen="tief", mund="gepresst"); bereit = pose(90, ("faust", "faust"), brauen="aerger", mund="gepresst", lehne=8, beine="kontakt_l")
bilder("gegner", 2.1, steht=[bereit], sprung=[pose(90, ("hoch", "hoch"), beine="kontakt_r", lehne=10, brauen="aerger", mund="warnen")], weicht=folge(bereit, pose(90, ("abwehr", "abwehr"), augen="gross", brauen="hoch", mund="o", lehne=-10), 4),
       jubelt=folge(pose(45), pose(45, ("hoch", "hoch"), augen="froh", mund="lachen"), 6))

# 207 Labyrinth
bilder("irrgarten", 1.35, steht=[pose(0), pose(45), pose(315)], sucht=folge(pose(0), pose(0, aus="verwirrung"), 5))

ar = pose(45, ("gestik_tief", "gestik"), mund="sprechen"); a2 = pose(45, ("gestik", "gestik_tief"), mund="klein", brauen="hoch")
br = pose(315, ("praesentieren", "haengend"), mund="sprechen", brauen="hoch")

# 307 Durchgestrichen
buehne = lambda a, b: {"platte": [a, b], "hoehe": 12}
szenerie("falsch", 2.0, buehne=buehne(7, 6), dinge=[{"id": "tisch", "ding": "tisch", "ort": [2.2, 1.0, 0]}, {"id": "akten1", "ding": "akten", "ort": [2.4, 1.2, 24]}, {"id": "akten2", "ding": "akten", "ort": [3.3, 1.2, 24]},
    {"id": "akten5", "ding": "akten", "ort": [2.4, 1.2, 39]}, {"id": "akten6", "ding": "akten", "ort": [2.4, 1.2, 54]}, {"id": "akten3", "ding": "akten", "ort": [5.6, 2.9, 0]}, {"id": "akten7", "ding": "akten", "ort": [5.6, 2.9, 15]}, {"id": "akten4", "ding": "akten", "ort": [1.2, 4.2, 0]}],
    figuren=[{"id": "a", "ort": [3.8, 3.9], "theta": 0, "ausdruck": "ueberforderung"}])
szenerie("richtig", 2.0, buehne=buehne(7, 6), dinge=[{"id": "tisch", "ding": "tisch", "ort": [2.2, 1.0, 0]}, {"id": "bildschirm", "ding": "bildschirm", "zustand": "erledigt", "ort": [3.0, 1.1, 24]}, {"id": "pflanze", "ding": "pflanze", "ort": [5.6, 0.8, 0]}],
    figuren=[{"id": "a", "ort": [3.8, 3.9], "theta": 0, "ausdruck": "freude"}])

# 308 Randnotiz
szenerie("tueren", 1.6, buehne=buehne(9, 7), dinge=[{"id": "tuer1", "ding": "eingangstuer", "ort": [0.8, 1.0, 0]}, {"id": "tuer2", "ding": "eingangstuer", "ort": [0.8, 4.4, 0]}])
z["p25-tueren-offen"] = sz("p25-tueren-offen", {"kamera": voll, "figuren": [], "buehne": buehne(9, 7), "dinge": [{"id": "tuer2", "ding": "eingangstuer", "zustand": "offen", "ort": [0.8, 4.4, 0]}]}, 1.6)
sp["p25-notiz"] = {k: zeichne(v, 1.6) for k, v in dict(geht=gang(225, 2), quer=gang(315, 2), steht=[pose(225), pose(270), pose(315)], schaut=[pose(45, blick_y=-.7, augen="gross", brauen="hoch", mund="klein"), pose(0, augen="gross", brauen="hoch", mund="klein"), pose(0, augen="froh", mund="laecheln")],
    zuckt=folge(pose(0), pose(0, aus="schulterzucken"), 4)).items()}

# 309 Büroklammer
szenerie("wohnen", 1.7, ort="wohnzimmer", ohne=["couchtisch"]); szenerie("amt", 1.6, ort="amt")
bilder("klammer-a", 1.6, ("locken-kurz",), steht=[pose(45)], redet=folge(pose(45), ar, 4) + folge(ar, a2, 5), winkt=folge(pose(45), pose(45, ("haengend", "winken"), augen="froh", mund="froh"), 5), staunt=[pose(45, augen="gross", brauen="hoch", mund="o")])
bilder("klammer-b", 1.6, ("schnauzer",), steht=[pose(315)], redet=folge(pose(315), br, 5), winkt=folge(pose(315), pose(315, ("winken", "haengend"), augen="froh", mund="froh"), 5), hoert=folge(pose(315), pose(315, aus="zuhoeren"), 4), staunt=[pose(315, augen="gross", brauen="hoch", mund="o")])

# 311 Kohlepapier
bilder("kohle", 1.6, geht=gang(45, 2), steht=[pose(45)], winkt=folge(pose(45), pose(45, ("haengend", "winken"), augen="froh", mund="froh"), 6))

t = {k: teil(k) for k in ("eingangstuer", "stuhl", "stempel", "wohnhaus", "baum-klein", "bildschirm", "tisch")}
ablage(HIER, z, m, sp, t, sys.argv[1] if len(sys.argv) > 1 else None)
print(json.dumps(m)[:1500])
