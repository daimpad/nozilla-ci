"""Szenen und Posen für Paket 16 (Licht und Maske). Aufruf im Hauptordner: python3 pakete/p16/quelle.py [posen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_szene import *
P = Paket("p16")
d = lambda id, ding, r, l, z=0, **k: dict({"id": id, "ding": ding, "ort": [r, l, z]}, **k)
f = lambda id, r, l, **k: dict({"id": id, "ort": [r, l], "theta": 0}, **k)
erschrickt = lambda th=0: pose(th, aus="ueberraschung")

# 145 Taschenlampe: jemand steht im Dunkeln zwischen den Kartons
P.szene("keller", 2.0, ort="keller", figuren=[f("a", 5.75, 1.75)])
P.posen("lampe", 2.0, steht=[pose(0, aus="kopf-einziehen", augen="gross", mund="klein")], schreck=folge(pose(0, aus="kopf-einziehen", augen="gross"), erschrickt(), 5))

# 146 Schattentheater: zwei reden auf einem Platz
P.szene("platz", 1.7, buehne=buehne(10, 8), dinge=[d("baum", "baum-gross", 1.4, 4.6), d("bank", "bank", 5.2, 1.0, blick="links"), d("laterne", "laterne", 8.9, 1.6), d("schild", "wegweiser", 2.6, .9)],
        figuren=[f("a", 4.4, 5.6, theta=45), f("b", 7.0, 4.0, theta=315)])
droht = pose(45, ("melden", "melden"), brauen="hoch", mund="sprechen"); klein = pose(315, aus="kopf-einziehen")
P.posen("streit", 1.7, a=[pose(45)], b=[pose(315)], droht=folge(pose(45), droht, 6), duckt=folge(pose(315), klein, 6),
        redet=folge(pose(45), pose(45, ("haengend", "praesentieren"), mund="sprechen"), 6))

# 147 Scheinwerfer
P.szene("schau", 1.6, buehne=buehne(10, 8), dinge=[d("schrank", "schrank", 1.0, 1.3), d("regal", "regal", .5, 4.3), d("server", "server", 4.4, 1.2),
        d("tisch", "tisch", 6.9, .6), d("akten", "akten", 7.6, .8, 24), d("karton", "karton", 2.9, 6.3), d("truhe", "truhe", 7.3, 5.2, zustand="gehoben")],
        figuren=[f("a", 4.7, 4.1)])
P.szene("schau-zu", 1.6, buehne=buehne(10, 8), dinge=[d("truhe", "truhe", 7.3, 5.2)])
P.posen("schau", 1.6, steht=[pose(0)], schreck=folge(pose(0), erschrickt(), 5), zeigt=folge(pose(0), pose(45, aus="zeigen-ding"), 6))

# 148 Blitzeinschlag
P.szene("blitz", 2.0, buehne=buehne(8, 7), dinge=[d("server", "server", 5.2, 2.6)], figuren=[f("a", 2.9, 4.6, theta=45)])
P.posen("blitz", 2.0, steht=[pose(45)], froh=[pose(0, augen="froh")]); P.posen("blitz2", 2.0, ("zerzaust",), schreck=[pose(0, aus="ueberraschung")], starr=[pose(0, augen="gross", mund="welle")], zu=[pose(0, augen="zu", mund="welle")])

# 171 Durchs Schlüsselloch: jemand tanzt allein im Wohnzimmer
P.szene("zimmer", 1.75, ort="wohnzimmer", ohne=["couchtisch"], figuren=[f("a", 3.4, 3.1)])
t1 = pose(45, ("melden", "haengend"), augen="froh", mund="lachen", neigung=8); t2 = pose(315, ("haengend", "melden"), augen="froh", mund="lachen", neigung=-8)
hin = folge(t1, t2, 9); her = folge(t2, t1, 9)
P.posen("tanz", 1.75, tanz=hin + her, schreck=folge(t2, erschrickt(), 5), steht=folge(erschrickt(), pose(0, ("haende_bauch", "haende_bauch"), augen="punkt", mund="schief", blick=-.8), 6))

# 172 Wärmebild: Feierabend im Büro, einiges läuft weiter
P.szene("abend", 1.75, ort="buero", ohne=["akten"], dinge=[d("server", "server", 6.3, 4.6), d("maschine", "kaffeemaschine", .45, 1.2, 62)])

# 187 Trennlinie der Zeit: derselbe Raum, früher und heute. Beide Räume haben ihre eigene Ausstattung, nur Mauern und Tür bleiben
O = bk.O; amt = O.ORTE["buero"]; tuer = amt["oeffnungen"][2]
fenster = lambda von, bis, unten, oben: {"art": "fenster", "wand": "rechts", "von": von, "bis": bis, "unten": unten, "oben": oben}
O.ORTE["p16-alt"] = dict(amt, boden="dielen", teppich=[2.3, 2.0, 3.6, 3.1], oeffnungen=[fenster(1.7, 2.7, 44, 84), fenster(5.3, 6.3, 44, 84), tuer], dinge=[
    d("regal", "regal", .3, .6), d("tisch", "tisch", 3.0, 2.6), d("stuhl", "stuhl-hinten", 3.3, 3.9, blick="links")])
O.ORTE["p16-neu"] = dict(amt, boden="estrich", oeffnungen=[fenster(.8, 7.3, 22, 90), tuer], dinge=[
    d("tisch", "tisch", 3.0, 2.6), d("bildschirm", "bildschirm", 3.2, 2.7, 24, blick="links"), d("stuhl", "stuhl-hinten", 3.3, 3.9, blick="links"), d("pflanze", "pflanze", 7.0, .35)])
P.szene("frueher", 1.75, ort="p16-alt", dinge=[d("schrank", "schrank", 3.1, .35, blick="links"), d("t", "akten", 4.2, 2.8, 24), d("k", "karteikasten", 3.15, 2.75, 24),
        d("a1", "akten", 4.6, .5), d("a2", "akten", 6.9, 1.9), d("a3", "akten", 4.6, .5, 14), d("ka1", "karton", 6.4, 4.7), d("ka2", "karton", 6.4, 4.7, 26), d("lampe", "stehlampe", 6.9, .35)], figuren=[{"id": "f", "sitzt": "stuhl", "aussehen": ["afro"]}])
P.szene("heute", 1.75, ort="p16-neu", dinge=[d("laptop", "laptop", 4.25, 2.75, 24), d("server", "server", 6.3, 4.6), d("b", "sofa", .35, 1.6), d("p2", "pflanze", .4, 3.3)], figuren=[{"id": "f", "sitzt": "stuhl", "aussehen": ["halbglatze"]}])

def tapete(svg, a=8, b=7, T=.25, sockel=30, oben=100):
    """Breite Streifen und eine Holztäfelung auf beide Wände, ausgespart an Fenstern und Tür."""
    s = bk.S0 * 1.75; punkt = lambda r, l, z: f"{s * 24 * (r - l):.1f},{s * (12 * (r + l) - z):.1f}"; aus = ""
    def feld(w, u0, u1, z0, z1, fuell):
        e = (lambda u, z: punkt(u, T, z)) if w == "rechts" else (lambda u, z: punkt(T, u, z))
        return f'<polygon points="{e(u0, z0)} {e(u1, z0)} {e(u1, z1)} {e(u0, z1)}" {fuell}/>'
    for w, lang in (("rechts", a), ("links", b)):
        loch = [x for x in O.ORTE["p16-alt"]["oeffnungen"] if x["wand"] == w]
        def teile(u0, u1, z0, z1):      # das Feld ohne die Öffnungen (mit Rand für den Rahmen)
            for x in loch:
                v, n, o_, u_ = x["von"] - .1, x["bis"] + .1, x["oben"] + 4, x.get("unten", -9) - 4
                if u1 > v and u0 < n and z1 > u_ and z0 < o_:
                    return [q for t in ((u0, min(u1, v), z0, z1), (max(u0, n), u1, z0, z1), (max(u0, v), min(u1, n), z0, min(z1, u_)), (max(u0, v), min(u1, n), max(z0, o_), z1)) if t[1] - t[0] > .01 and t[3] - t[2] > .5 for q in [t]]
            return [(u0, u1, z0, z1)]
        u, i = T, 0
        while u < lang - .01:
            n = min(u + .5, lang)
            for t in teile(u, n, sockel, oben): aus += feld(w, *t, f'fill="{"url(#p16-frueher-raster)" if i % 2 else "#FFFFFF"}"')
            for t in teile(u, n, 0, sockel): aus += feld(w, *t, 'fill="#FFFFFF" stroke="#000000" stroke-width="1.6"')
            u, i = n, i + 1
        for t in teile(T, lang, sockel - 3, sockel): aus += feld(w, *t, 'fill="#FFFFFF" stroke="#000000" stroke-width="2.4"')
    i = svg.index('<g data-id="'); return svg[:i] + aus + svg[i:]
P.z["p16-frueher"] = tapete(P.z["p16-frueher"])

# 197 Lautstärkeregler: Haltestelle, leer bis voll
P.szene("halt", 1.5, ort="haltestelle", dinge=[d("rad", "fahrrad", 9.4, 6.4)], figuren=[f("a", 5.2, 3.6, theta=0), f("b", 4.7, 6.3, theta=45), f("c", 9.6, 3.4, theta=315)])
P.posen("halt", 1.5, a=[pose(0)], ohren=folge(pose(0), pose(0, ("kopf", "kopf"), augen="kneifen", mund="gepresst"), 6),
        b1=folge(pose(45, ("gestik_tief", "gestik"), mund="sprechen"), pose(45, ("gestik", "gestik_tief"), mund="lachen"), 6),
        c1=folge(pose(315, ("gestik", "gestik_tief"), mund="lachen"), pose(315, ("melden", "gestik"), mund="sprechen"), 6))

# 218 Nebel aus Papier
P.szene("nebel", 1.75, ort="buero", figuren=[f("a", 5.9, 4.7)])
P.posen("nebel", 1.75, steht=[pose(0)], schaut=[pose(45, augen="gross", mund="klein")], sorge=folge(pose(0), pose(0, aus="besorgnis"), 5), winkt=folge(pose(0, augen="gross"), pose(0, ("haengend", "winken"), augen="gross", brauen="sorge", mund="staunen"), 5))

# 312 Schwärzung
P.szene("sitzung", 1.75, ort="sitzungsraum", figuren=[{"id": "a", "sitzt": "stuhl2", "geste": "erklaeren"}, {"id": "b", "sitzt": "stuhl5"}, {"id": "c", "sitzt": "stuhl7", "ausdruck": "skepsis"}])
P.schreibe(HIER)
if len(sys.argv) > 1: P.bogen(sys.argv[1])
