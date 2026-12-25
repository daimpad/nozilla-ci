"""Szenen und Figurenbilder für Paket 15 (laufende Witze und Metaphern).  Aufruf: python3 pakete/p15/quelle.py [übersicht.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_folge import *
z, m, sp = {}, {}, {}
voll = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
buehne = lambda a, b: {"platte": [a, b], "hoehe": 12}
def D(did, r, l, zz=0, ding=None, **k): return dict({"id": did, "ding": ding or did.rstrip("0123456789"), "ort": [r, l, zz]}, **k)
def szenerie(name, tot, **d):
    z["p15-" + name] = sz("p15-" + name, dict({"kamera": voll, "figuren": []}, **d), tot); m["p15-" + name] = mass("p15-" + name, tot)
def bilder(name, tot, wer=(), **q):
    sp.setdefault("p15-" + name, {}).update({k: zeichne(v, tot, wer) for k, v in q.items()})
def sitzend(name, tot, szene, fid, **lagen):
    """Sitzende Personen: je Lage beide Gruppen der Figur aus der Szene, mit eigenem Ausdruck"""
    for k, e in lagen.items():
        d = json.loads(json.dumps(szene))
        for f in d["figuren"]:
            if f["id"] == fid: f.update(e)
        d["kamera"] = voll; n = f"p15-x-{fid}-{k}"; s = sz(n, d, tot)
        sp.setdefault("p15-" + name, {})[f"{fid}-{k}"] = gruppe(s, fid)

# 91 Amtsschimmel
bilder("schimmel", 2.6, steht=[pose(270)], hoch=folge(pose(270), pose(270, augen="gross", brauen="hoch", mund="klein"), 2), nickt=folge(pose(270), pose(270, augen="froh", blick_y=.6), 3), reicht=folge(pose(270), pose(270, ("zeigen_vorn", "haengend")), 5))

# 92 Elefant im Raum
R = {"ort": "sitzungsraum", "ohne": ["laptop", "akten", "stuhl2", "stuhl5", "stuhl7", "stuhl8", "tafel"], "figuren": [{"id": "a", "sitzt": "stuhl1"}, {"id": "b", "sitzt": "stuhl3"}, {"id": "c", "sitzt": "stuhl6"}]}
szenerie("raum", 1.6, **R)
for f in "abc": sitzend("raum", 1.6, R, f, ruhig={}, redet={"geste": "erklaeren"}, staunt={"mimik": "staunen"})

# 120 lange Bank
schiebt = pose(45, ("zeigen_vorn", "zeigen_vorn"), lehne=14, brauen="tief", mund="gerade")
bilder("bank", 2.2, steht=[pose(45)], schiebt=folge(pose(45), schiebt, 5), schaut=folge(pose(45), pose(45, aus="skepsis"), 5), zuckt=folge(pose(0), pose(0, aus="schulterzucken"), 5))

# 127 roter Faden
szenerie("faden1", 1.7, buehne=buehne(7, 5), dinge=[D("tisch", 2.0, 1.0), D("laptop", 2.6, 1.2, 24), D("pflanze", 5.6, 0.6)], figuren=[{"id": "a", "ort": [4.9, 2.0], "theta": 315}])
szenerie("faden2", 1.7, buehne=buehne(8, 7), dinge=[D("haus", 1.4, 0.7, ding="haus-gross"), D("baum", 5.6, 0.8, ding="baum-gross")])
szenerie("faden3", 1.7, buehne=buehne(9, 5), dinge=[D("laterne", 1.2, 0.6), D("bank", 2.6, 0.5), D("papierkorb", 5.6, 0.6)])
bilder("faden", 1.7, geht=gang(270, 2), stolpert=[pose(270, ("abwehr", "abwehr"), lehne=-14, augen="gross", brauen="hoch", mund="o", beine="kontakt_l"), pose(270, ("hoch", "hoch"), lehne=-20, augen="gross", brauen="hoch", mund="staunen")], liegt=[pose(270, ("hoch", "hoch"), augen="zu", mund="welle")], sitzt=[pose(0, ("hinterkopf", "haengend"), augen="kneifen", mund="welle")], schaut=[pose(315, blick_y=.8, brauen="skeptisch", mund="schief")])

# 128 Tunnel
bilder("tunnel", 2.6, geht=gang(180, 2), steht=[pose(180)], dreht=[pose(225), pose(270), pose(315), pose(0)], seufzt=folge(pose(0), pose(0, aus="enttaeuschung"), 6), hofft=folge(pose(180), pose(180, ("hoch", "hoch")), 5))

# 129 Handwerker, vier Folgen
hinten = [D("server", 1.0, 0.9), D("werkzeugkiste", 1.3, 2.6)]
szenerie("werk1", 1.75, buehne=buehne(9, 7), dinge=hinten + [D("tisch", 4.9, 4.2), D("bildschirm", 5.6, 4.25, 24)], figuren=[{"id": "a", "ort": [5.6, 6.0], "theta": 135}, {"id": "b", "ort": [7.4, 5.0], "theta": 270, "ausdruck": "erklaeren"}])
szenerie("werk2", 1.75, buehne=buehne(9, 7), dinge=hinten + [D("sofa1", 5.6, 1.6, ding="sofa"), D("couchtisch", 6.9, 3.6), D("pflanze", 8.0, 0.6)], figuren=[{"id": "a", "sitzt": "sofa1"}])
szenerie("werk3", 1.75, buehne=buehne(9, 7), dinge=hinten + [D("pult", 7.0, 2.2), D("stuhl1", 6.4, 5.4), D("stuhl2", 4.6, 5.4)], figuren=[{"id": "a", "ort": [6.2, 3.0], "theta": 0, "geste": "winken"}])
szenerie("werk4", 1.75, buehne=buehne(9, 7), dinge=hinten + [D("tisch", 5.4, 4.6), D("tasse", 6.0, 4.9, 24), D("pflanze", 8.0, 0.6)])
H = ("bauhelm",); w1 = pose(225, ("zeigen_vorn", "haengend"), lehne=6); w2 = pose(225, ("gestik", "haengend"), lehne=2)
bilder("werk", 1.75, H, steht=[pose(225)], schraubt=[w1] + folge(w1, w2, 4), dreht=[pose(270), pose(315), pose(0)], jubelt=folge(pose(0), pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), 6), wischt=folge(pose(0), pose(0, ("haengend", "hinterkopf"), augen="zu", mund="o"), 4))

# 130 Kabel
szenerie("kabel1", 1.75, buehne=buehne(9, 7), dinge=[D("tafel", 1.2, 1.2), D("pflanze", 7.6, 0.7)], figuren=[{"id": "a", "ort": [2.8, 3.4], "theta": 45, "ausdruck": "erklaeren"}, {"id": "b", "ort": [6.0, 2.4], "theta": 315}])
szenerie("kabel2", 1.75, buehne=buehne(9, 7), dinge=[D("bank", 1.6, 1.0), D("laterne", 5.2, 0.9), D("pflanze", 5.6, 3.8)], figuren=[{"id": "a", "ort": [7.6, 2.2], "theta": 315, "ausdruck": "verwunderung"}])
szenerie("kabel3", 1.75, buehne=buehne(9, 7), dinge=[D("regal", 1.2, 0.5), D("karton1", 4.8, 3.4), D("karton2", 4.85, 3.4, 26), D("schrank", 6.6, 0.8)])
szenerie("kabel4", 1.75, buehne=buehne(9, 7), dinge=[D("tisch", 2.0, 1.2), D("bildschirm", 2.8, 1.25, 24, zustand="aus"), D("pflanze", 7.8, 0.7)])
z["p15-kabel-an"] = sz("p15-kabel-an", {"kamera": voll, "figuren": [], "buehne": buehne(9, 7), "dinge": [D("bildschirm", 2.8, 1.25, 24, zustand="erledigt")]}, 1.75)
bilder("kabel", 1.75, steht=[pose(0)], jubelt=folge(pose(0), pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), 6))

# 131 Stapel: vier Folgen im selben Büro
B = [D("regal", 0.4, 0.5), D("tisch", 4.6, 3.6)]
szenerie("stapel", 1.75, buehne=buehne(9, 7), dinge=[D("tisch", 4.6, 3.0), D("bildschirm", 5.4, 3.05, 24), D("pflanze", 8.0, 0.6)])
bilder("stapel", 1.75, ueberfordert=[pose(0, aus="ueberforderung")], sorgt=[pose(0, aus="besorgnis")], denkt=[pose(315, ("kinn", "haengend"), mund="klein", blick_y=-.4)], ruhig=[pose(0)], froh=folge(pose(0), pose(0, aus="zufriedenheit"), 6))

# 132 leerer Stuhl
K = lambda extra: {"buehne": buehne(8, 7), "dinge": [D("stuhl1", 1.6, 4.4), D("stuhl2", 1.6, 1.6), D("stuhl3", 4.6, 1.4, blick="links")] + extra, "figuren": [{"id": "a", "sitzt": "stuhl1"}, {"id": "b", "sitzt": "stuhl3"}]}
szenerie("stuhl", 1.9, **K([]))
for f in "ab": sitzend("stuhl", 1.9, K([]), f, ruhig={}, redet={"geste": "erklaeren"}, staunt={"mimik": "staunen"}, fragt={"geste": "schulterzucken"}, zeigt={"geste": "zeigen-links" if f == "b" else "zeigen-rechts"}, froh={"mimik": "froh"})
C = K([]); C["figuren"] = [{"id": "c", "sitzt": "stuhl2", "aussehen": ["dutt"]}]
sitzend("stuhl", 1.9, C, "c", ruhig={}, froh={"mimik": "froh"})
bilder("stuhl", 1.9, ("dutt",), geht=gang(225, 2), steht=[pose(225), pose(270), pose(315)])

# 133 Konfettikanone
bilder("kanone", 2.1, baut=[pose(270, ("zeigen_vorn", "zeigen_vorn"))] + folge(pose(270, ("zeigen_vorn", "zeigen_vorn")), pose(270, ("gestik", "zeigen_vorn")), 4), schreck=folge(pose(0), pose(0, ("abwehr", "abwehr"), augen="gross", brauen="hoch", mund="staunen"), 4), genervt=folge(pose(0), pose(0, ("hueften", "hueften"), augen="halb", brauen="aerger", mund="schief"), 4), muede=folge(pose(0), pose(0, aus="enttaeuschung"), 4), jubelt=folge(pose(0), pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), 6))

# 134 Pflanze als Zeugin
A1 = pose(45, ("gestik_tief", "gestik"), mund="sprechen"); A2 = pose(45, ("gestik", "gestik_tief"), mund="klein", brauen="hoch"); B1 = pose(315, ("praesentieren", "haengend"), mund="sprechen", brauen="hoch")
bilder("zeugin-a", 2.7, ("runde-brille",), steht=[pose(45)], redet=folge(pose(45), A1, 4) + folge(A1, A2, 5), stolz=folge(pose(45), pose(45, ("hueften", "hueften"), augen="zu", mund="schmunzeln"), 5))
bilder("zeugin-b", 2.7, ("seitenscheitel",), steht=[pose(315)], redet=folge(pose(315), B1, 5) + [dict(B1, mund="klein")], nein=folge(pose(315), pose(315, ("stopp", "haengend"), brauen="aerger", mund="gerade"), 5))

t = {k: teil(k) for k in ("akten", "ordner", "karton", "klemmbrett", "umschlag", "stehlampe", "bildschirm", "stempel", "blatt")}
ablage(HIER, z, m, sp, t, sys.argv[1] if len(sys.argv) > 1 else None)
