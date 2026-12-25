"""Szenen und Figurenbilder für Paket 30 (Verkehr, Baustelle, Kunst).  Aufruf im Hauptordner: python3 pakete/p30/quelle.py [bogen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from bauhilfe import *
b = Bau("p30")
b.zeichen("!?0")
haelt = ("haende_bauch", "haende_bauch")

# 252 Schilderwald
steht = pose(45); ratlos = pose(0, ("kopf", "kopf"), augen="gross", brauen="sorge", mund="welle")
b.figur("wald", 1.65, ("seitenscheitel",), 1.45, geht=gang(45, 2), steht=[steht], links=[pose(315, brauen="hoch", mund="klein")], rechts=[pose(45, brauen="hoch", mund="klein")], ratlos=folge(pose(0), ratlos, 5))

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

# 256 Weiche: ein Arbeitsplatz auf Rädern
b.szene("wagen", 1.6, buehne={"platte": [5, 4], "hoehe": 12}, dinge=[T("tisch", 1.7, .7), T("laptop", 2.4, .85, 24), T("stuhl", .75, .9), T("pflanze", 3.4, 2.2)], figuren=[{"id": "a", "sitzt": "stuhl", "aussehen": ["halbglatze"]}])


# 257 Umleitung
alle = {f"g{t}": gang(t, 2) for t in (45, 135, 225, 315)}
b.figur("weg", 1.42, ("strohhut",), 1.4, **alle, steht=[pose(45)], zuckt=folge(pose(45), pose(45, aus="schulterzucken"), 5)); b.ding("ziel", "haus-gross", s=1.9)

# 266 Höhlenmalerei: wer davor steht
b.figur("hoehle", 2.3, ("locken-kurz",), 1.8, steht=[pose(180)], rechts=[pose(135)], links=[pose(225)], staunt=folge(pose(180), pose(180, ("kopf", "kopf")), 5), dreht=[pose(90), pose(45)], zeigt=folge(pose(45), pose(45, aus="schulterzucken"), 5))

# 267 Wandteppich: Vorlagen für den Kreuzstich, hier noch als Bild
dick = 2.6
for n, p, wer in (("idee", pose(0, ("haengend", "melden"), augen="froh", mund="lachen"), ("dutt",)), ("rede", pose(90, ("haengend", "gestik"), mund="sprechen"), ()), ("hoert", pose(270, ("haengend", "kinn")), ("vollbart",)),
                  ("traegt", pose(90, ("zeigen_vorn", "zeigen_vorn"), beine="kontakt_l"), ("dutt",)), ("muede", pose(0, ("kopf", "kopf"), augen="zu", mund="welle"), ("dutt",)), ("jubel1", pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), ("dutt",)), ("jubel2", pose(0, ("hoch", "hoch"), augen="froh", mund="lachen"), ("vollbart",))):
    b.figur("stich-" + n, 1, wer, dick, bild=[p])
b.ding("rathaus", s=2); b.ding("akten", s=3)

# 268 Mosaik: das Gesicht, aus dem die Steine berechnet werden
for n, k in (("auf", {}), ("zu", dict(augen="zu")), ("links", dict(blick=-1.6)), ("rechts", dict(blick=1.6))):
    b.figur("mosaik-" + n, 6.4, ("afro",), 5.2, bild=[pose(0, **k)])

# 269 Rahmen gesprengt
zieht = dict(arm_l="zeigen_vorn", arm_r="ruecken")
b.figur("rahmen", 2.1, ("lang-mittelscheitel",), 1.7, geht=gang(90, 2), zieht=gang(90, 2, arm_l="ruecken", arm_r="ruecken", lehne=12, mund="gepresst"), vorn=folge(pose(45), pose(45, ("willkommen", "willkommen"), augen="froh", mund="lachen"), 6), steht=[pose(45)])
b.figur("gast", 2.1, ("grosse-brille",), 1.7, schaut=[pose(270)], staunt=folge(pose(315), pose(315, aus="ueberraschung"), 5), froh=folge(pose(315), pose(315, ("haende_brust", "haende_brust"), augen="froh", mund="lachen"), 5))
b.fertig(sys.argv[1] if len(sys.argv) > 1 else None)
