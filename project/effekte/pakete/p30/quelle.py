"""Szenen und Figurenbilder für Paket 30 (Verkehr, Baustelle, Kunst).  Aufruf im Hauptordner: python3 pakete/p30/quelle.py [bogen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
from koepfe import koepfe
b = Bau("p30")
b.zeichen("!?0")
haelt = ("haende_bauch", "haende_bauch")

# 252 Schilderwald, 266 Höhlenmalerei, 269 Rahmen gesprengt: Die Personen kommen aus MENSCH

# 253 Kreisverkehr
b.ding("postfach", s=3.4)
wartet = pose(225 + 90); winkt = pose(315, ("winken", "haengend"), augen="froh", mund="lachen")
b.figur("kreis", 1.5, ("zwei-knoten",), 1.4, wartet=[wartet], winkt=folge(wartet, winkt, 5), wieder=folge(winkt, pose(315, ("gruessen", "haengend"), augen="froh", mund="lachen"), 3), enttaeuscht=folge(wartet, pose(315, aus="enttaeuschung"), 5))

# 254 Abrissbirne: die Person am neuen Fenster
da = pose(0, augen="gross", brauen="hoch", mund="o"); w1 = pose(0, ("haengend", "winken"), augen="froh", mund="lachen"); w2 = pose(0, ("haengend", "gruessen"), augen="froh", mund="lachen")
b.figur("birne", 2.7, ("dutt",), 1.8, staunt=[da], winkt=folge(da, w1, 5), wieder=folge(w1, w2, 3))

# 255 Kran setzt um: vier Zimmer, eines davon reist
T = lambda k, r, l, zz=0, **x: dict({"id": k, "ding": k.rstrip("0123456789"), "ort": [r, l, zz]}, **x)
B34 = {"platte": [4, 4], "hoehe": 12}
for n, d in (("a", [T("regal", .15, 1.1), T("tisch", 1.2, .15), T("akten", 1.5, .4, 24)]), ("b", [T("sofa", .15, .5), T("pflanze", 2.4, .15)]), ("c", [T("server1", .2, .3), T("server2", .2, 1.4), T("karton", 2.2, .3)])):
    b.szene("zimmer-" + n, 1.5, buehne=B34, dinge=d)
ruht = pose(45, haelt); b.figur("kran", 1.25, ("bommelmuetze",), 1.3, ruht=[ruht], wankt=folge(ruht, pose(45, ("willkommen", "willkommen"), augen="gross", brauen="hoch", mund="staunen"), 6), froh=folge(ruht, pose(45, ("haengend", "winken"), augen="froh", mund="lachen"), 5))

# 256 Weiche: Möbel des fahrenden Arbeitsplatzes einzeln, damit sie verschieden träge sind; die Person kommt aus MENSCH
for n in ("tisch", "laptop", "stuhl", "pflanze"):
    b.ding("wagen-" + n, n, s=3.2)

# 257 Umleitung: das Haus am Ende der Straße; die Person kommt aus MENSCH
b.ding("ziel", "haus-gross", s=1.9)

# 267 Wandteppich: Vorlagen für den Kreuzstich, hier noch als Bild
dick = 2.6
for n, p, wer in (("idee", pose(0, ("haengend", "melden"), augen="froh", mund="lachen"), ("dutt",)), ("rede", pose(90, ("haengend", "gestik"), mund="sprechen"), ()), ("hoert", pose(270, ("haengend", "kinn")), ("vollbart",)),
                  ("traegt", pose(90, ("zeigen_vorn", "zeigen_vorn"), beine="kontakt_l"), ("dutt",)), ("muede", pose(0, ("kopf", "kopf"), augen="zu", mund="welle"), ("dutt",)), ("jubel1", pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), ("dutt",)), ("jubel2", pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), ("vollbart",))):
    b.figur("stich-" + n, 1, wer, dick, bild=[p])
b.ding("rathaus", s=2); b.ding("akten", s=3)

# 268 Mosaik: das Gesicht, aus dem die Steine berechnet werden
for n, k in (("auf", {}), ("zu", dict(augen="zu")), ("links", dict(blick=-1.6)), ("rechts", dict(blick=1.6))):
    b.figur("mosaik-" + n, 6.4, ("afro",), 5.2, bild=[pose(0, **k)])

b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)
koepfe(HIER, {k: (k,) for k in ("halbglatze", "strohhut", "seitenscheitel", "locken-kurz", "lang-mittelscheitel", "grosse-brille", "bauhelm")})
