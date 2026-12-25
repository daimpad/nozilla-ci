"""Szenen und Posen für Paket 18 (Bildfläche zerteilen). Aufruf im Hauptordner: python3 pakete/p18/quelle.py [posen.svg]"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from figuren_szene import *
P = Paket("p18")
d = lambda id, ding, r, l, z=0, **k: dict({"id": id, "ding": ding, "ort": [r, l, z]}, **k)
f = lambda id, r, l, **k: dict({"id": id, "ort": [r, l], "theta": 0}, **k)
kopf_ein = lambda: pose(0, aus="kopf-einziehen", augen="gross", mund="klein")

# 149 Gesprungene Scheibe
P.szene("scheibe", 1.5, ort="schulhof", ohne=["fahrrad"], figuren=[f("a", 7.0, 5.2)])
P.posen("scheibe", 1.5, steht=[pose(0)], duckt=folge(pose(0), kopf_ein(), 4))

# 161 Comic-Explosion: der Drucker hält es nicht mehr aus
raum = dict(ort="buero", ohne=["akten", "stuhl", "tisch", "bildschirm"])
P.szene("drucker", 2.05, **raum, dinge=[d("drucker", "drucker", 4.6, 2.7)], figuren=[f("a", 2.5, 4.9)])
P.szene("danach", 2.05, **raum, dinge=[d("b1", "blatt", 4.7, 2.6), d("b2", "blatt", 5.8, 1.6, zustand="ausgefuellt"), d("b3", "blatt", 6.2, 4.2), d("b4", "blatt", 3.7, 6.0, zustand="ausgefuellt"), d("b5", "blatt", 3.4, 1.7), d("b6", "blatt", 5.0, 5.0, zustand="ausgefuellt"), d("b7", "blatt", 6.9, 2.6)],
        figuren=[f("a", 2.5, 4.9, aussehen=["zerzaust"])])
P.posen("drucker", 2.05, steht=[pose(0)], sorgt=folge(pose(0), pose(0, aus="besorgnis"), 5))
P.posen("danach", 2.05, wer=("zerzaust",), starr=[pose(0, augen="gross", mund="klein")], schaut=[pose(45, augen="gross", brauen="hoch", mund="klein")])

# 166 Aufkleber: dasselbe Amt heute und vor vielen Jahren
P.szene("heute", 1.75, ort="buero", figuren=[{"id": "a", "sitzt": "stuhl"}])
P.szene("frueher", 1.75, ort="buero", ohne=["bildschirm", "pinnwand", "pflanze"], dinge=[d("schrank", "schrank", .5, 5.2), d("s1", "akten", 6.6, 1.0), d("s2", "akten", 6.6, 1.0, 22), d("s3", "akten", 5.2, .8), d("s4", "akten", 2.4, 6.0), d("s5", "akten", 2.4, 6.0, 22), d("s6", "akten", 2.4, 6.0, 44)], figuren=[{"id": "a", "sitzt": "stuhl", "aussehen": ["zwei-knoten"]}])

# 176 Bauklotzwelt: aus dem Haus wird die Brücke, die am Bach fehlt (der Steg entfällt nur in dieser Szene)
_o = [v["bach"] for v in vars(bk.O).values() if isinstance(v, dict) and isinstance(v.get("bach"), dict)]
for o in _o: o.pop("steg", None)
P.szene("bach", 1.45, ort="bach", ohne=["baum1", "baum2", "zaun", "pegel", "station"], dinge=[d("haus", "haus-gross", .8, 1.0)], figuren=[])

# 210 Filmriss
P.szene("film", 1.6, ort="strasse", ohne=["laterne1", "bank", "laterne2"], figuren=[f("a", 3.6, 6.6, theta=90)])
P.posen("film", 1.6, geht=gang(90, 1))

# 213 Fehldruck
P.szene("druck", 1.7, ort="empfang", dinge=[d("postfach", "postfach", 6.4, 6.0, zustand="post")], figuren=[f("a", 3.4, 6.4)])

# 289 Naht, 290 Flicken, 291 Knopf
P.szene("naht", 1.5, ort="sitzungsraum", figuren=[{"id": "a", "sitzt": "stuhl1"}, {"id": "b", "sitzt": "stuhl3"}])
P.szene("flicken", 1.5, ort="vorplatz", ohne=["laterne"], figuren=[f("a", 5.0, 6.4)])
P.szene("knopf", 1.5, ort="haltestelle", figuren=[f("a", 5.2, 5.6), f("b", 7.4, 3.8, theta=45)])

# 301 Vervielfachtes Bild
P.szene("vielfach", 3.3, ort="kursraum", ohne=["stuhl" + str(i) for i in range(1, 9)], figuren=[f("a", 4.0, 3.6)])
hoch = pose(0, ("melden", "haengend")); beide = pose(0, ("melden", "melden"), augen="gross", mund="staunen")
P.posen("vielfach", 3.3, steht=[pose(0)], hebt=folge(pose(0), hoch, 6), schaut=[pose(45), pose(315)], jubel=folge(pose(0), beide, 6))
P.schreibe(HIER)
if len(sys.argv) > 1: P.bogen(sys.argv[1])
