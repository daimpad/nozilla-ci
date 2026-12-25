"""Szenen und Posen für Paket 17 (Bildfläche verzerren). Aufruf im Hauptordner: python3 pakete/p17/quelle.py [posen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_szene import *
P = Paket("p17")
d = lambda id, ding, r, l, z=0, **k: dict({"id": id, "ding": ding, "ort": [r, l, z]}, **k)
f = lambda id, r, l, **k: dict({"id": id, "ort": [r, l], "theta": 0}, **k)
staunt = pose(0, aus="ueberraschung")

# 158 Druckwelle: jemand stampft mitten im Quartier auf
m = json.load(open(R + "/project/motive/quartier.json"))
P.szene("quartier", 1.5, ort="quartier", figuren=[dict(m["figuren"][0], id="a", theta=0)] if "sitzt" not in m["figuren"][0] else [])
P.posen("stampf", 1.5, steht=[pose(0)], hoch=folge(pose(0), pose(0, ("melden", "melden"), augen="kneifen", mund="gepresst"), 4), unten=folge(pose(0, ("melden", "melden"), augen="kneifen", mund="gepresst"), pose(0, ("zucken", "zucken"), augen="gross", mund="klein", stauchung=.05), 4))

# 160 Gummiband
P.szene("rathaus", 1.05, ort="rathausplatz", ohne=["laterne", "bank"], figuren=[f("a", 6.2, 5.2)])
P.posen("gummi", 1.05, steht=[pose(0)], staunt=folge(pose(0), staunt, 5), schaut=[pose(315, augen="gross", brauen="hoch", mund="klein", blick_y=-.6)], duckt=folge(pose(0), pose(0, aus="kopf-einziehen"), 4))

# 162 Wasseroberfläche
P.szene("wasser", 1.45, ort="vorplatz", ohne=["laterne"], figuren=[f("a", 4.6, 4.4, theta=45)])

# 164 Kaleidoskop, 163 Strudel, 228 Bügeleisen
P.szene("buecherei", 1.5, ort="buecherei", figuren=[f("a", 6.6, 6.2, aussehen=["afro"])])
P.szene("amt", 1.6, ort="amt", figuren=[{"id": "a", "sitzt": "stuhl1"}, f("b", 6.6, 5.4, theta=180)])

# 169 Fischauge: das Telefon drängt sich vor
P.szene("telefon", 1.75, ort="buero", ohne=["bildschirm", "akten", "tisch", "stuhl"], dinge=[d("telefon", "telefon", 4.6, 2.9)], figuren=[f("a", 2.6, 5.0, theta=0)])
P.posen("telefon", 1.75, steht=[pose(0)], ohren=folge(pose(0), pose(0, ("kopf", "kopf"), augen="kneifen", mund="gepresst"), 5))

# 174 Plötzlich riesig: eine Topfpflanze
P.szene("zimmer", 1.6, ort="wohnzimmer", ohne=["pflanze", "couchtisch"], dinge=[d("topf", "pflanze", 4.0, 3.0)], figuren=[f("a", 1.9, 4.6, theta=0)])
P.posen("zimmer", 1.6, steht=[pose(0)], staunt=folge(pose(0), staunt, 5), weicht=folge(staunt, pose(0, aus="kopf-einziehen", augen="gross", mund="klein"), 5))

# 219 Gezeiten: vor und nach der Flut
P.szene("ebbe", 1.55, buehne=buehne(11, 8), dinge=[d("bank", "bank", 2.2, 1.0, blick="links"), d("laterne", "laterne", 9.4, .8), d("schild", "wegweiser", .9, 5.9)], figuren=[f("a", 5.2, 4.2)])
P.szene("fund", 1.55, buehne=buehne(11, 8), dinge=[d("server", "server", 1.6, 1.2), d("karton", "karton", 4.8, .9), d("akten1", "akten", 4.9, 1.0, 26), d("truhe", "truhe", 7.6, 4.8, zustand="gehoben"), d("telefon", "telefon", 1.5, 5.9), d("rad", "fahrrad", 7.4, 1.2),
        d("akten2", "akten", 3.4, 6.4), d("bildschirm", "bildschirm", 9.0, 2.7)], figuren=[f("a", 5.2, 4.2, geste="offen-praesentieren", mimik="staunen")])
P.posen("flut", 1.55, steht=[pose(0)], sorgt=folge(pose(0), pose(0, aus="besorgnis"), 5), paddelt=folge(pose(0, ("melden", "gestik"), augen="gross", mund="staunen"), pose(0, ("gestik", "melden"), augen="gross", mund="staunen"), 6))

# 243 Kleiner Planet
P.szene("ort", 1.0, buehne=buehne(19, 13), dinge=[d("haus", "haus-gross", .8, 1.0), d("rathaus", "rathaus", 9.4, .6), d("baum1", "baum-gross", 5.6, 1.4), d("wartehaus", "wartehaus", 2.0, 8.4), d("bus", "bus", 14.8, 3.0),
        d("baum2", "baum-gross", 8.0, 10.6), d("laterne", "laterne", 8.6, 7.0), d("bank", "bank", 9.6, 9.2, blick="links"), d("post", "postfach", 14.4, 8.8), d("schild", "wegweiser", 17.4, 8.4)], figuren=[f("a", 6.0, 7.0, theta=45)])
P.posen("lauf", 1.0, geht=gang(90, 1), steht=[pose(90)], start=[pose(45)])
P.schreibe(HIER)
if len(sys.argv) > 1: P.bogen(sys.argv[1])
