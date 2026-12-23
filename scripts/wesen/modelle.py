"""Modelle der Wesen und Tiere auf dem Gerüst: je Schlüssel eine Funktion, die einem Relief (relief.py) sagt,
was jede Form der Zeichnung im Raum ist. Nummern sind die der Formen (python3 quelle.py <schlüssel>/<stil>).
R.stil, R.fein: Fassung; R.ns: Bausteine. Entschieden am 18.12.2026."""
import math

from relief import buckel_stil, zacken_stil, zerlege
from geruest import ellipse_d
import geruest as G
import modelle_probe as W
f = G.f

MODELLE = {}
SEITE = {}       # Zeichnung in Seitenansicht (x der Zeichnung = Tiefe, 90° = gezeichnet)


def modell(key, seite=False):
    def reg(fn):
        MODELLE[key] = fn
        SEITE[key] = seite
        return fn
    return reg


def zv(k, x, y, ersatz=0.0):
    z = k.z_vorn(x, y)
    return ersatz if z is None else z


@modell("yeti")
def yeti(R):
    # Grundform wie im CI: Superellipse, 24 Buckel
    import quelle
    WS = quelle.NS_WS
    pts = WS.oval_punkte(0, -70, 70, 72, 24, form=2.2)
    grund = "M" + " L".join(f"{x:.2f},{y:.2f}" for x, y in pts) + " Z"
    leib = R.volumen(2, vorn=0.72, hinten=0.72, umriss=grund, stil=buckel_stil(24, 0.62))
    for i in (0, 1):
        R.volumen(i, vorn=1.1, hinten=0.5, z=6, plus=-40, hinter=leib)
    # Arme hängen seitlich am Fell (von vorn vor dem Leib), nach hinten geschert
    R.platte([3, 4], z=10, schwenk=40, plus=1)
    # Ohren: kleine Kugeln seitlich am Kopf
    for i in (5, 6):
        R.volumen(i, vorn=0.8, hinten=0.8, z=12, plus=2)
    # Gesicht: flaches Relief vorn auf dem Fell (im Profil eine Wölbung), Augen, Brauen und Mund darauf
    zf = zv(leib, 0, -114) - 7
    gesicht = R.volumen(7, tiefe=lambda y, w, x: (zf + 0.42 * w, zf - 0.2 * w), plus=3)
    R.auf(gesicht, [16, 17])
    R.augen(gesicht, plus=4)
    # Hörner: seitlich oben, vom Ansatz nach hinten geschert
    R.platte([18, 19], dreh="innen", z=4, schwenk=50, plus=-1)


@modell("ideenvogel")
def ideenvogel(R):
    kopf_r = R[11]
    leib = R.volumen(7, vorn=0.9, hinten=0.9, plus=0)
    kopf = R.volumen(11, vorn=0.95, hinten=0.95, plus=2)
    # Beine (Röhre) unter dem Leib, Zehen nach vorn und hinten gespreizt
    R.platte(0, z=0, hinter=leib)
    R.platte([1, 2], dreh=(-8, -2), z=1, kipp=0.8, plus=-1)
    R.platte([3, 4], dreh=(8, -2), z=-1, kipp=0.8, plus=-1)
    # Flügel seitlich, nach hinten geschert: von vorn hinter dem Leib, im Profil der nahe davor
    R.platte([5, 6], dreh="innen", z=-2, schwenk=55)
    # Schopf: drei Federn auf dem Scheitel, im Profil nach vorn und hinten gefächert
    R.platte([8, 9, 10], dreh=(0, -92), z=-2, kipp=0.6, hinter=kopf)
    R.augen(kopf, plus=3)
    # Anmerkung 17:11 und 17:17: schräg und im Profil zwei Schnäbel (die untere Hälfte des offenen Schnabels
    # stand als zweiter davor). Sie fällt weg; der eine Schnabel sitzt dicht am Kopf (aus 0,6 statt 2).
    R.vor(20, kopf, aus=0.6, plus=4)
    R._nimm(21)
    R.zeichen(22)


@modell("schnecke", seite=True)
def schnecke(R):
    # Schleimspur auf dem Boden (Linie hinter der Schnecke), Leib liegend
    R.platte(0, plus=-50)
    leib = R.volumen_seite(3, breite=0.9)
    # Aktenstapel als Haus: ein Ding, bleibt, wie es ist, und sitzt auf dem Rücken
    R.bild(list(range(18, 45)), plus=5)
    # Fühler: aufrechte Röhren, von vorn nebeneinander
    R.bild(1, x=-9, plus=2)
    R.bild(2, x=9, plus=1)
    R.augen(lage=lambda x, y: (-9 if x < 40 else 9, y, x), plus=3)
    # Gesicht vorn am Kopf: Mund, Zunge, Strich bleiben mittig auf der Stirnseite
    R.bild([14, 15, 16], plus=4)
    R.zeichen(17)


HUND_OHR_GRAD = 30.0   # Hund flächig: bis zu diesem Winkel Ohren schwarz und weiter abstehend (Anmerkung 17:14)


def ohr_von_vorn(t, mehr=0.55):
    """Zeichnen eines Hundeohrs (Platte der Seitenzeichnung) mit Ohren, die von vorn weiter abstehen (neig um
    mehr stärker, stufenlos bis HUND_OHR_GRAD) und dort ohne weißen Rand schwarz sind."""
    z0, v0 = t.zeichne, t.v

    def zeichne(a):
        g = abs(a.grad)
        k = max(0.0, 1.0 - g / HUND_OHR_GRAD)
        sx = 1 if t.o[0] > 0 else -1
        t.v = (v0[0] + sx * mehr * k, v0[1], v0[2])
        try:
            s = z0(a)
        finally:
            t.v = v0
        if g < HUND_OHR_GRAD:
            s = s.replace('data-weisskontur="1"', 'data-ohr-schwarz="1"')
        return s
    return zeichne


BOCK_VERSATZ = 2.5  # Widder: Beine der fernen Seite so weit zurück, der nahen so weit vor (gang.py ebenso)
BT_ARM_DX = 7.0     # Bedenkenträger verfeinert: Hand so weit nach außen (Anmerkung 17:13; leben.py dreht um sie)


def schieb_form(F, fn):
    """Form der Zeichnung im Modell verformen (fn(x, y) → (x, y)); Kasten und Mitte neu."""
    F.d = G.wandle(F.d, fn)
    P = [p for pts, _ in zerlege(F.d) for p in pts]
    F.box = (min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P))
    F.mitte = ((F.box[0] + F.box[2]) / 2, (F.box[1] + F.box[3]) / 2)


def fuesse(R, gruppen, kipp=0.7):
    """Füße oder Zehen: je Gruppe eine Platte um ihre Mitte, im Profil nach vorn gespreizt."""
    for g in gruppen:
        x0 = min(R[i].box[0] for i in g)
        x1 = max(R[i].box[2] for i in g)
        y1 = max(R[i].box[3] for i in g)
        sx = 1 if x0 + x1 > 0 else -1
        R.platte(g, dreh=((x0 + x1) / 2, y1), z=-sx * 1.5, kipp=kipp, plus=-20)


@modell("eule")
def eule(R):
    if R.fein:
        leib = R.volumen(20, vorn=0.8, hinten=0.8)
        R.platte([0, 1, 2, 3], dreh="innen", z=-4, schwenk=35, hinter=leib)
        fuesse(R, [[4, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15]])
        R.platte([16, 17], dreh="innen", z=-1, schwenk=45)
        R.platte([18, 19], dreh="innen", z=-1, schwenk=45)
        R.auf(leib, [21, 22, 23, 24, 25])
        zf = zv(leib, 0, -40) - 6
        gesicht = R.volumen(26, tiefe=lambda y, w, x: (zf + 0.35 * w, zf - 0.2 * w), plus=2)
        R.augen(gesicht, plus=3)
        R.auf(gesicht, [37, 38])
        R.vor(39, gesicht, aus=1.5, plus=5)
        R.bild([40, 41], ort=(0, -68, 2), plus=6)
    else:
        leib = R.volumen(10, vorn=0.8, hinten=0.8)
        R.platte([6, 7], dreh="innen", z=-4, schwenk=35, hinter=leib)
        fuesse(R, [[0, 1, 2], [3, 4, 5]])
        R.platte([8], dreh="innen", z=-1, schwenk=45)
        R.platte([9], dreh="innen", z=-1, schwenk=45)
        R.augen(leib, plus=3)
        R.auf(leib, [21, 22])
        R.vor(23, leib, aus=1.5, plus=5)
        R.bild([24, 25], ort=(0, -68, 2), plus=6)


@modell("datenhamster")
def datenhamster(R):
    if R.fein:
        leib = R.volumen(6, vorn=0.9, hinten=0.9)
        fuesse(R, [[0, 1, 2], [3, 4, 5]])
        kopf = R.volumen(11, vorn=0.6, hinten=0.55, plus=2)
        R.platte([7, 8], dreh="innen", z=-3, schwenk=30, hinter=kopf)
        R.platte([9, 10], dreh="innen", z=-3, schwenk=30, hinter=kopf)
        R.auf(kopf, [12, 13, 14, 15, 16, 27, 28, 29, 30, 31, 32, 41, 42])
        R.augen(kopf, plus=3)
        zk = zv(leib, 0, -24, 10) + 4
        # Anmerkung 17:15: im Profil nur eine Karte; die ferne (rechts in der Zeichnung) fällt ab 60° weg
        R.bild([17, 18], ort=(-4.5, -28, zk), plus=6)
        R.bild([19, 20], ort=(5, -29, zk - 0.5), plus=5.9, bis=60)
        R.bild([21, 22, 23], ort=(-8.5, -20, zk + 2), plus=7)
        R.bild([24, 25, 26], ort=(8.5, -20, zk + 2), plus=7)
    else:
        leib = R.volumen(2, vorn=0.9, hinten=0.9)
        fuesse(R, [[0], [1]])
        a = 4 if R.stil == "umriss" else 0          # Umriss allein ohne Ärmchen (Anmerkung 13:46)
        kopf = R.volumen(11 - a, vorn=0.6, hinten=0.55, plus=2)
        R.platte([7 - a, 9 - a], dreh="innen", z=-3, schwenk=30, hinter=kopf)
        R.platte([8 - a, 10 - a], dreh="innen", z=-3, schwenk=30, hinter=kopf)
        zk = zv(leib, 0, -14, 10)
        if not a:
            R.platte([3, 4], z=zk + 1, plus=5)
            R.platte([5, 6], z=zk + 1, plus=5)
        if R.stil == "flaechig":
            # Anmerkung 17:15: flächig sind die Zettel Schwarz auf Schwarz, von vorn unsichtbar, schräg und im
            # Profil ein schwarzer Kasten vor dem Mund. Sie fallen weg.
            R._nimm([12, 13, 14, 15])
        else:
            R.bild([12 - a, 13 - a, 14 - a, 15 - a], ort=(0, -28.5, zk + 3), plus=6)
        R.augen(kopf, plus=3)
        R.auf(kopf, [i - a for i in (24, 25, 26) if i - a < len(R.F)])
        if R.stil == "flaechig":
            R.auf(kopf, [27, 28, 29, 30, 31, 32])        # Schnurrhaare (Anmerkung 17:16)


@modell("goldfisch", seite=True)
def goldfisch(R):
    # Aquarium: ein Ding, bleibt, wie es ist; der Fisch dreht sich darin
    R.bild([0, 1, 2], plus=-100)
    leib = R.volumen_seite(12, breite=0.45, plus=0)
    R.platte([5, 6, 7, 8], x=0, plus=-1)                 # Schwanzflosse: dünn, von vorn ein Strich
    R.platte([9, 10, 11], x=0, plus=-1)                  # Rückenflosse
    R.auf_seite(leib, [13, 14, 15, 16, 17])
    R.platte(18, x=-4, kipp=-0.4, plus=3)                # Brustflosse an der nahen Seite
    R.augen(lage=lambda x, y: (-6 if x < 8 else 6, y, x), plus=4)
    R.bild(27, plus=5)
    R.bild([3, 4], plus=6)
    R.zeichen([28, 29])


@modell("krake")
def krake(R):
    kopf = R.volumen(12, vorn=0.85, hinten=0.95, plus=2)
    # Arme: Röhren rund um den Leib, nach außen und hinten geschert
    # Anmerkung 13:46: im Profil auseinander, damit sich die Arme vergleichen lassen: je Arm eigene Tiefe,
    # vordere nach vorn, hintere nach hinten gefächert (kipp: Scherung der Zeichnungs-x in die Tiefe)
    for paar, z, kipp in (([0, 1], -10, 0.9), ([2, 3], 10, -0.9), ([4, 5], 1, 0.35), ([6, 7], -9, -0.55),
                          ([8, 9], 12, 0.8), ([10, 11], -3, -0.8)):
        kontur, _ = R.platte(paar, dreh="innen", z=z, kipp=kipp)
        # Anmerkung 17:16: Arme ohne eigene Kappe in den Leib (Umriss unter, Fläche über dem Leib)
        kontur.unter = kopf
    R.augen(kopf, plus=3)
    R.auf(kopf, [21, 22])


@modell("strauss", seite=True)
def strauss(R):
    leib = R.volumen_seite(19, breite=0.75, plus=0)
    # Beine: aufrechte Röhren, von vorn nebeneinander
    R.bild([0, 1, 2, 3, 4], x=-7, plus=-2, hinter=leib)
    R.bild([5, 6, 7, 8, 9], x=7, plus=-3, hinter=leib)
    # Hals: Bogen nach vorn in den Sand, Schwanzfedern als Fächer
    R.platte(10, x=0, kipp=0.35, plus=-1)
    R.platte([16, 17, 18], x=0, kipp=0.5, plus=-1)
    R.bild([11, 12, 13, 14, 15], plus=4)
    # Anmerkung 17:12: von vorn keine Darstellung, die passt (Hals und Po decken sich). Der Strauß zeigt sich
    # nur schräg und im Profil; unter 45° zeichnet geruest.zeichne statt seiner einen Hinweis, gang.bahn
    # dreht ihn nur zwischen 45° und 90°.
    for t in R.T:
        t.ohne_vorn = 45


def kasten(R, i, tiefe, z=0.0, plus=0.0):
    """Ding aus einem Rechteck als flacher Quader (Stange): Querschnitte mit fester Tiefe."""
    return R.volumen(i, tiefe=lambda y, w, x: (z + tiefe, z - tiefe), plus=plus)


@modell("faultier")
def faultier(R):
    stange = kasten(R, 0, 5.5, plus=-10)
    R.auf(stange, [1, 2, 3, 4, 5, 6, 7])
    leib = R.volumen(16, vorn=0.75, hinten=0.75)
    # Arme hinauf zur Stange und Beine: aufrechte Röhren, mit Krallen
    R.bild([8, 33, 34, 35], ort=(-15, -88, -2), plus=-1)
    R.bild([12, 36, 37, 38], ort=(15.5, -88, 2), plus=-1)
    R.bild([9, 10, 11], ort=(-10, -14, 2), plus=1)
    R.bild([13, 14, 15], ort=(12, -14, -2), plus=1)
    kopf = R.volumen(17, vorn=0.75, hinten=0.7, plus=3)
    zf = zv(kopf, 0, -66) - 6
    gesicht = R.volumen(18, tiefe=lambda y, w, x: (zf + 0.4 * w, zf - 0.2 * w), plus=4)
    R.auf(gesicht, [19, 20, 32])
    R.augen(gesicht, plus=5)
    R.vor(31, gesicht, aus=1.5, plus=6)


@modell("schatzdrache")
def schatzdrache(R):
    if R.fein:
        kopf = R.volumen(44, vorn=0.8, hinten=0.8, plus=2)
        # Anmerkung 14:10 (Flügel schräg und im Profil): Haut und Streben drehen um einen gemeinsamen Punkt
        # (vorher jede Strebe um ihren eigenen, sie standen über die Haut hinaus) und liegen hinter dem Kopf
        R.platte([0, 1, 2, 3], dreh="innen", z=-8, schwenk=45, hinter=kopf, gemeinsam=True)
        R.platte([4, 5, 6, 7], dreh="innen", z=-8, schwenk=45, hinter=kopf, gemeinsam=True)
        # Anmerkung 17:12 („Der Schwanz sieht komisch aus. Auf fast allen“): der Schwanz gehört zur Truhe und
        # bleibt mit ihr ein Bild, wie es ist (vorher Platten: schräg ein langer Pfeil, im Profil abgerissen);
        # in der Reihenfolge der Zeichnung: Bogen hinter der Truhe, Ende und Pfeil davor
        R.bild([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], ort=(7, -22, 8), plus=4)
        R.platte([22, 23, 24], dreh=(-10, -80), z=-2, kipp=0.6, hinter=kopf)
        R.platte([25, 26, 27], dreh=(10, -80), z=-2, kipp=0.6, hinter=kopf)
        # Arme (Anmerkung 13:47: an den Kopf): kommen hinter dem Kopf hervor und laufen nach vorn zur Deckelkante;
        # die Hand mit den Krallen liegt vorn auf dem Deckel
        for arm, hand, sx in ((28, [29, 30, 31, 32, 33, 34], -1), (35, [36, 37, 38, 39, 40, 41], 1)):
            R.platte(arm, dreh="innen", z=-4, kipp=sx * 0.9, hinter=kopf)
            R.bild(hand, ort=(sx * 31.5, -42, 14), plus=6)
        R.platte([42], dreh="innen", z=-2, schwenk=40, hinter=kopf)
        R.platte([43], dreh="innen", z=-2, schwenk=40, hinter=kopf)
        R.auf(kopf, [45, 46, 57, 58, 59, 60])
        R.augen(kopf, plus=3)
    else:
        kopf = R.volumen(13, vorn=0.8, hinten=0.8, plus=2)
        R.platte([0], dreh="innen", z=-8, schwenk=45)
        R.platte([1], dreh="innen", z=-8, schwenk=45)
        # Anmerkung 17:12 und 17:14: Schwanz mit der Truhe ein Bild, ohne weißen Rand, hinter der Truhe
        R._nimm([6, 7, 8])
        R.bild([2, 3, 4, 5, 9, 10], ort=(4.5, -24, 8), plus=4)
        R.platte([11], dreh=(-10, -82), z=-2, kipp=0.6, hinter=kopf)
        R.platte([12], dreh=(10, -82), z=-2, kipp=0.6, hinter=kopf)
        for arm, hand, sx in (([14, 15], [18, 19, 20], -1), ([16, 17], [21, 22, 23], 1)):
            R.platte(arm, dreh="innen", z=-4, kipp=sx * 1.4, hinter=kopf)
            R.bild(hand, ort=(sx * 30, -36, 13), plus=6)
        R.auf(kopf, [34, 35, 36])
        R.augen(kopf, plus=3)


@modell("hydra")
def hydra(R):
    leib = R.volumen(9, vorn=0.8, hinten=0.8)
    fuesse(R, [[0, 1, 2], [3, 4, 5]])
    # ohne die Ärmchen an den Seiten (Anmerkung 13:47): Nummern ab dem Leib zwei tiefer
    # Hälse (Anmerkung 14:10, Hals vorn vor dem Kopf, schräg verrutscht, flächig zu dünn): runde Körper, deren
    # Tiefe vom Leib (unten) bis zur Tiefe ihres Kopfes (oben) läuft; immer hinter Kopf und Leib
    for hals, kopf_i, ohren, augen_, mund, z, (y_unten, z_unten, y_oben) in (
            (6, 14, [[10, 11], [12, 13]], range(15, 23), [23, 24], -12, (-30, 0, -72)),
            (7, 29, [[25, 26], [27, 28]], range(30, 40), [40], 9, (-30, 0, -72)),
            (8, 45, [[41, 42], [43, 44]], range(46, 54), [54], 4, (-36, 0, -62))):
        k = R.volumen(kopf_i, vorn=0.8, hinten=0.8, z=z, plus=2)
        for o in ohren:
            R.platte(o, dreh="innen", z=z - 2, schwenk=30, hinter=k)
        R.augen(k, plus=3, nur=set(augen_))
        R.auf(k, mund)
        zh = lambda y, a=y_unten, b=y_oben, z0=z_unten, z1=z: z0 + (z1 - z0) * min(1.0, max(0.0, (a - y) / (a - b)))
        R.volumen(hals, vorn=0.7, hinten=0.7, z=zh, hinter=[k, leib])


@modell("chamaeleon", seite=True)
def chamaeleon(R):
    if R.fein:
        leib = R.volumen_seite(6, breite=0.55)
        # Anmerkung 14:11: Rollschwanz schräg zu dicht (zu schwarz) → als Bild in voller Breite, nur von vorn
        # schmal (von vorn liegt er hinter dem Leib)
        R.bild(0, x=0, plus=-2, quetsch=0.2)
        R.platte(5, x=0, plus=-1, hinter=leib)          # Rückenkamm
        # Anmerkung 13:48: schräg vorderes und hinteres Beinpaar auseinander. Bei ±45° liegen die Beine eines
        # Paars 0,71·2x auseinander, hinteres fernes und vorderes nahes 0,71·(Δz − 2x) (Δz ≈ 25). Alle vier
        # getrennt geht nicht (flächig verschmelzen sie): mit x = 4 je Paar ein Bein mit dem fernen dahinter,
        # dazwischen eine Lücke. Anmerkung 14:11 (Beine von vorn): von vorn schmal (quetsch), sonst lagen die
        # seitlich gezeichneten Beine als Knäuel übereinander
        R.bild([1, 2], x=-4, plus=-1, paar=True, quetsch=0.35, spreiz=5)
        R.bild([3, 4], x=-4, plus=-1, paar=True, quetsch=0.35, spreiz=5)
        kopf = R.volumen_seite(7, breite=0.5, plus=1)
        R.augen(lage=lambda x, y: (-9 if x < 30 else 9, y, x), plus=5)
        R.auf_seite(kopf, [16])
    else:
        leib = R.volumen_seite(10, breite=0.55)
        R.bild([0, 1], x=0, plus=-2, quetsch=0.2)
        R.bild([2, 3, 6, 7], x=-4, plus=-1, paar=True, quetsch=0.35, spreiz=5)
        R.bild([4, 5, 8, 9], x=-4, plus=-1, paar=True, quetsch=0.35, spreiz=5)
        kopf = R.volumen_seite(11, breite=0.5, plus=1)
        R.augen(lage=lambda x, y: (-9 if x < 30 else 9, y, x), plus=5)
        R.auf_seite(kopf, [20])


def lemming(R, fuss, ohren, leib_i, gesicht, augen_=None):
    leib = R.volumen(leib_i, vorn=0.8, hinten=0.8)
    fuesse(R, [[i] for i in fuss])
    for o in ohren:
        R.volumen(o, vorn=0.5, hinten=0.5, z=-3, hinter=leib)
    if augen_:
        R.augen(leib, plus=2, nur=set(augen_))
    for g in gesicht:
        R.flach(leib, g, plus=2)


@modell("lemminge")
def lemminge(R):
    R.bild(0, plus=-50)                                  # Felskante: bleibt, die Lemminge drehen sich an ihrem Platz
    with R.gruppe(-64):
        lemming(R, [1, 2], [3, 4], 5, [[6], [7], [8], [9]])
    with R.gruppe(-36):
        lemming(R, [10, 11], [12, 13], 14, [[15], [16], [17], [18]])
    with R.gruppe(26.5):
        lemming(R, [19, 20], [21, 22], 23, [[32], [33]], augen_=range(24, 32))
    R.zeichen([34, 35])


def schnauze(R, kopf, i, aus=0.45, zurueck=0.2, plus=4, rein=5):
    """Schnauze oder Maske als flaches Relief vorn auf dem Kopf."""
    F = R[i]
    zf = zv(kopf, F.mitte[0], F.mitte[1]) - rein
    return R.volumen(i, tiefe=lambda y, w, x: (zf + aus * w, zf - zurueck * w), plus=plus)


@modell("biber")
def biber(R):
    leib = R.volumen(16, vorn=0.85, hinten=0.85)
    R.platte([0, 1, 2, 3, 4, 5, 6, 7], dreh=(-12, -18), z=-12, kipp=0.8, plus=-30)
    fuesse(R, [[8, 9, 10, 11], [12, 13, 14, 15]])
    R.auf(leib, [17, 18, 19, 20])
    zb = zv(leib, 0, -20, 12) + 3
    R.bild([21, 22], ort=(0, -20, zb), plus=5)
    R.bild([23, 24, 25, 26], ort=(-15.5, -23, zb + 2), plus=6)
    R.bild([27, 28, 29, 30], ort=(17, -27, zb + 2), plus=6)
    kopf = R.volumen(37, vorn=0.85, hinten=0.8, plus=2)
    R.volumen(31, vorn=0.4, hinten=0.4, z=-2, hinter=kopf)
    R.volumen(32, vorn=0.4, hinten=0.4, z=-2, hinter=kopf)
    R.platte([33], z=-2, hinter=kopf)
    R.platte([34], z=-2, hinter=kopf)
    R.volumen(35, vorn=0.6, hinten=0.6, z=4, plus=1)
    R.volumen(36, vorn=0.6, hinten=0.6, z=4, plus=1)
    sch = schnauze(R, kopf, 38, aus=0.6, zurueck=0.3, rein=4)
    R.augen(kopf, plus=3)
    R.vor(47, sch, aus=1, plus=6)
    R.flach(sch, [48, 49, 50], plus=5, min_breite=0.6)
    R.flach(sch, [51], plus=5)
    R.flach(sch, [52], plus=5)


@modell("pfau")
def pfau(R):
    # Rad: Federn um die Wurzel, nach außen leicht nach vorn gewölbt (von der Seite ein schmaler Fächer)
    # Anmerkung 16:18: das Rad steht weiter vom Körper ab und neigt sich nach hinten (neig: je Einheit Höhe
    # so viel nach hinten), im Profil ein Fächer hinter dem Pfau statt einer Wand am Rücken
    for paar in ([0], [2], [4], [6], [8, 9, 10], [14, 15, 16], [20, 21, 22], [26, 27, 28]):
        R.platte(paar, dreh=(0, -32), z=-16, kipp=-0.45 if R[paar[0]].mitte[0] <= 0 else 0.45, neig=0.8, plus=-40)
    for paar in ([1], [3], [5], [7], [11, 12, 13], [17, 18, 19], [23, 24, 25]):
        R.platte(paar, dreh=(0, -32), z=-16, kipp=0.45, neig=0.8, plus=-40)
    fuesse(R, [[29, 30, 31], [32, 33, 34]])
    leib = R.volumen(37, vorn=0.8, hinten=0.8)
    # Anmerkung 16:18: Flügel im Profil größer (stärker nach hinten geschert), Schnabel im Profil größer
    R.platte([35], dreh="innen", z=-1, schwenk=60)
    R.platte([36], dreh="innen", z=-1, schwenk=60)
    kopf = R.volumen(38, vorn=0.9, hinten=0.9, plus=2)
    R.flach(kopf, [39], plus=3)
    R.flach(kopf, [40], plus=3)
    # Anmerkung 17:12: im Profil stand der Schnabel um „aus“ vor dem Kopf; jetzt sitzt sein Ansatz im Umriss
    R.vor(41, kopf, aus=-1.2, plus=4, profil_gross=1.8)


@modell("angsthase")
def angsthase(R):
    if R.fein:
        leib = R.volumen(12, vorn=0.8, hinten=0.8)
        kopf = R.volumen(15, vorn=0.9, hinten=0.9, plus=2)
        R.platte([0, 1], dreh="unten", z=-4, kipp=0.45, hinter=kopf)
        R.platte([2, 3], dreh="unten", z=-4, kipp=0.45, hinter=kopf)
        fuesse(R, [[4, 5, 6, 7], [8, 9, 10, 11]])
        R.platte(13, z=4, plus=1)
        R.platte(14, z=4, plus=1)
        R.augen(kopf, plus=3)
        R.vor([24, 25], kopf, aus=1, plus=5)
        R.flach(kopf, [28, 29, 30], plus=4)
        R.flach(kopf, [26], plus=4)
        R.flach(kopf, [27], plus=4)
        R.zeichen([31, 32], an="mitte")                 # Anmerkung 16:18: weg (Marke)
        # Anmerkung 16:18: Vorderpfoten vorn auf dem Boden, vor dem Leib
        R.bild([33, 34, 35], ort=(-4.5, -3, zv(leib, -4.5, -12) + 1), plus=6)
        R.bild([36, 37, 38], ort=(4.5, -3, zv(leib, 4.5, -12) + 1), plus=6)
    else:
        leib = R.volumen(6, vorn=0.8, hinten=0.8)
        kopf = R.volumen(7, vorn=0.9, hinten=0.9, plus=2)
        R.platte([0, 1], dreh="unten", z=-4, kipp=0.45, hinter=kopf)
        R.platte([2, 3], dreh="unten", z=-4, kipp=0.45, hinter=kopf)
        fuesse(R, [[4], [5]])
        R.augen(kopf, plus=3)
        R.vor(16, kopf, aus=1, plus=5)
        R.flach(kopf, [17, 18, 19], plus=4)
        R.zeichen([20], an="mitte")


@modell("kugelfisch")
def kugelfisch(R):
    # Kugel mit Stacheln (verfeinert) oder Buckeln (flächig); Grundumriss ist ein Kreis, der Stil setzt
    # Zacken oder Buckel je Ansicht neu; Schwanzflosse hinten an der linken Seite, Brustflossen seitlich
    if R.fein:
        leib = R.volumen(4, vorn=0.95, hinten=0.95, umriss=ellipse_d(0, -40.3, 29.3, 29.3),
                         stil=zacken_stil(24, 4.4, start=-90))
        R.platte([0, 1, 2, 3], dreh=(-28, -38.5), z=-17, kipp=1.5, hinter=leib)
        R.platte([10, 11, 12], dreh="innen", z=0, schwenk=40, plus=1)
        R.platte([13, 14, 15], dreh="innen", z=0, schwenk=40, plus=1)
        R.auf(leib, [5, 6, 7, 8, 9])
        R.augen(leib, plus=3)
        R.flach(leib, [26], plus=4)
        R.flach(leib, [27], plus=4)
        R.vor([28, 29], leib, aus=1.5, plus=5)
    else:
        leib = R.volumen(2, vorn=0.95, hinten=0.95, umriss=ellipse_d(0, -40, 30, 30),
                         stil=buckel_stil(22, 0.62))
        R.platte([0, 1], dreh=(-27, -39.5), z=-17, kipp=1.5, hinter=leib)
        # Anmerkung 16:18: Seitenflossen mit je zwei weißen Strahlen (17, 18)
        R.platte([3, 17], dreh="innen", z=0, schwenk=40, plus=1)
        R.platte([4, 18], dreh="innen", z=0, schwenk=40, plus=1)
        R.augen(leib, plus=3)
        R.flach(leib, [15], plus=4)
        R.vor(16, leib, aus=1.5, plus=5)


@modell("bedenkentraeger")
def bedenkentraeger(R):
    # runder Leib, erhobene Hand mit Zeigefinger rechts vor dem Leib, Regenwolke über dem Kopf
    # Nummern: flächig ohne Nasenlöcher und (Anmerkung 14:11) ohne den Strich über der Faust
    f = R.fein
    if f:
        # Anmerkung 17:13 (verfeinert, von vorn): Arm weiter seitlich, weg vom Körper. Die Hand rückt um
        # BT_ARM_DX nach außen, der Arm biegt sich von der Schulter (22, -24) her mit; das Profil bleibt
        s_ = lambda y: min(1.0, max(0.0, (-24.0 - y) / 21.0))
        for i in (2, 3, 4, 5):
            schieb_form(R[i], lambda x, y: (x + BT_ARM_DX * s_(y), y))
    leib = R.volumen(6 if f else 7, vorn=0.85, hinten=0.85)
    fuesse(R, [[0], [1]])
    # Anmerkung 13:48: Arm, Faust und Finger rund statt als Platte (schräg sonst ein Stab); die Hand steht vor
    # dem Leib, damit sie auch im Profil zu sehen ist
    zh = 26
    zarm = lambda y: 3 + (zh - 3) * min(1.0, max(0.0, (-24 - y) / 24))
    if R.fein:
        R.volumen(2, vorn=1, hinten=1, z=zarm, plus=1)
        faust = R.volumen(3, vorn=0.9, hinten=0.9, z=zh, plus=1.5)
        R.volumen(4, vorn=1, hinten=1, z=zh, plus=1.2)
        R.auf(faust, [5])
    else:
        R.platte([2, 3], dreh=(25, -24), z=3, neig=-(zh - 3) / 26, plus=1)
        faust = R.volumen(6, vorn=0.9, hinten=0.9, z=zh, plus=1.5)
        R.bild([4, 5], ort=(30, -63.5, zh), plus=1.2)        # senkrechter Strich: von jeder Seite gleich
    # Augenhügel wie beim Frosch oben auf dem Leib, Augen vorn darauf (ohne Sichtprüfung: im Profil am Rand)
    R.volumen(7 if f else 8, vorn=1, hinten=1, z=4, plus=1)
    R.volumen(8 if f else 9, vorn=1, hinten=1, z=4, plus=1)
    R.augen(lage=lambda x, y: (x, y, 10), plus=3)
    if R.fein:
        R.flach(leib, [17], plus=4)
        R.flach(leib, [18], plus=4)
    # Anmerkung 13:48 (Profil): Brauen je über ihrem Auge (im Profil die nahe), Mund als Aufdruck (im Profil
    # am vorderen Rand)
    for t in R.teilpfade(19 if f else 18):
        sx = 1 if t.mitte[0] > 0 else -1
        R.flach(leib, [t], plus=4, z=8, n=(sx * 0.35, -0.5, 0.8))
    R.auf(leib, [20 if f else 19])
    R.bild([21, 22, 23, 24] if f else [20, 21, 22, 23])


@modell("erdmaennchen")
def erdmaennchen(R):
    # aufrecht auf dem Hügel, Ärmchen vor dem Bauch, Schwanz auf dem Boden nach hinten
    R.bild(0, plus=-50)                                  # Kasten: Anmerkung 16:18 weg (Marke), alles 8 tiefer
    # Anmerkung 14:11 (schräg „Formen, die aufeinander sind“): Kopf und Rumpf aus einem Guss, ein Umriss mit
    # Hals; im Profil Schnauze vorn am Kopf und ein leichter Bauch, die Ohren hinter dem Kopf
    def tiefe(y, w, x):
        schnauze = 6.0 * max(0.0, 1.0 - abs(y + 62) / 7)
        bauch = 2.0 * max(0.0, 1.0 - abs(y + 22) / 20)
        return 0.82 * w + schnauze + bauch, -0.8 * w
    leib = R.volumen(5, tiefe=tiefe, mit=[13], plus=1)
    kopf = leib
    R.platte([1, 2], dreh=(-6, -10), kipp=0.8, hinter=leib)
    fuesse(R, [[3], [4]])
    R.auf(leib, [6])
    R.platte([7, 8], z=zv(leib, -8, -38) + 1, plus=1)
    R.platte([9, 10], z=zv(leib, 8, -38) + 1, plus=1)
    R.volumen(11, vorn=0.5, hinten=0.5, z=-5, hinter=leib)
    R.volumen(12, vorn=0.5, hinten=0.5, z=-5, hinter=leib)
    R.auf(kopf, [14, 15])
    R.augen(kopf, plus=3)
    R.vor(24, kopf, aus=-0.8, plus=5)
    R.flach(kopf, [25], plus=4)


@modell("sturer-bock")
def sturer_bock(R):
    # Anmerkung 16:18: Widder auf vier Beinen. Der Wollkörper ist lang (vorn bis unter den Kopf, hinten weit
    # zurück), die Vorderbeine stehen vorn, die Hinterbeine hinten; im Profil steht er wie ein Widder, von vorn
    # wie gezeichnet. Der Kopf sitzt vorn oben, die Hörner als unveränderte Bilder seitlich am Kopf.
    leib = R.volumen(4, tiefe=lambda y, w, x: (0.8 * w + 4, -0.8 * w - 22), umriss=ellipse_d(0, -28, 19.5, 13),
                     stil=buckel_stil(16, 0.62))
    # Anmerkung 17:13 (schräg „Position der Füße verfeinern“): die Hinterbeine standen von vorn gezeichnet weit
    # außen (±14,5) und im Raum ebenso, schräg standen drei Beine in einer Reihe und eins abseits. Jetzt stehen
    # alle vier im Raum auf gleicher Spur (hinten ±8, vorn ±6), von vorn weiter wie gezeichnet (vorn_x); die
    # Beine der fernen Seite stehen etwas zurück (BOCK_VERSATZ), so sind im Profil alle vier zu sehen
    for beine, zb in (([0, 1], -26), ([2, 3], -26), ([5, 6], 6), ([7, 8], 6)):
        x = (R[beine[0]].box[0] + R[beine[0]].box[2]) / 2
        sx = 1 if x > 0 else -1
        xb = sx * (8.0 if zb < 0 else abs(x))
        R.bild(beine, ort=(xb, -8.5, zb + sx * BOCK_VERSATZ), plus=-2 if zb < 0 else 2, vorn_x=x - xb)
    ZK = 13.0

    def tiefe(y, w, x):
        sch = min(1.0, max(0.0, (y + 50) / 12))
        return ZK + 0.8 * w + 7 * sch, ZK - 0.6 * w
    kopf = R.volumen(13, tiefe=tiefe, plus=2)
    for i in (9, 10):
        R.bild(i, ort=(R[i].mitte[0] * 0.92, R[i].mitte[1], ZK - 5), plus=-1)
    R.platte(11, dreh="innen", z=ZK - 2, schwenk=30, plus=-1, hinter=kopf)
    R.platte(12, dreh="innen", z=ZK - 2, schwenk=30, plus=-1, hinter=kopf)
    R.flach(kopf, [14, 15, 16], plus=4)
    R.augen(kopf, plus=3)
    R.flach(kopf, [25], plus=5)
    R.flach(kopf, [26], plus=5)
    R.auf(kopf, [27, 28])
    R.auf(kopf, [29])


# ---- Tiere (Seitenzeichnungen: x der Zeichnung = Tiefe, 90° = gezeichnet) ----

def punktauge(R, leib, i, f=0.85, plus=3):
    """Punktauge der Seitenzeichnung als Paar auf beiden Kopfseiten (von vorn zwei Augen, im Profil verdeckt
    der Kopf das ferne)."""
    ze, ye = R[i].mitte
    xs = leib.z_seite(ze, ye, -1)
    xs = -3.0 if xs is None else xs * f
    R.bild(i, ort=(xs, ye, ze), plus=plus, paar=True, paar_plus=-2 * abs(xs) - 0.5)
    # Anmerkung 16:18: Punktaugen blinzeln im Loop (geruest.Bild.punktauge)
    r = (R[i].box[2] - R[i].box[0]) / 2
    for t in (R.T[-1], R.T[-2]):
        t.punktauge = r


def schnabel(R, i, k=0.45, plus=4):
    """Schnabel als Paar zweier Platten mit Scherung zur Seite: von vorn eine kleine Spitze, im Profil wie
    gezeichnet."""
    b = R[i].box
    R.platte(i, dreh=(b[0], (b[1] + b[3]) / 2), x=0, kipp=k, plus=plus, paar=True)


def vogel(R, beine, leib_i, schnabel_i, auge, striche, breite=0.6, haube=None):
    """Kleiner Vogel von der Seite: Beine nebeneinander, Leib mit Kopf, Schnabel vorn, Punktaugen und
    Flügelstriche auf beiden Seiten, auf Wunsch eine Haube (flach in der Senkrechten)."""
    if beine:
        R.bild(beine[0], x=-4, plus=-2)
        R.bild(beine[1], x=4, plus=-3)
    if haube is not None:
        R.platte(haube, x=0, plus=-1)
    leib = R.volumen_seite(leib_i, breite=breite)
    schnabel(R, schnabel_i)
    punktauge(R, leib, auge)
    R.auf_seite(leib, list(striche))
    if R.stil == "flaechig":
        # Gegenprüfung 23. 12.: Von vorn stand der Schnabel schwarz vor dem schwarzen Leib, der Vogel war
        # ein Oval. Bis 30° trägt er dort eine kleine Spitze als Linie; schräg und im Profil ragt der
        # gezeichnete Schnabel über den Umriss
        sx, sy = R[schnabel_i].mitte

        def spitze(X, Y, a):
            if abs(a.grad) > 30:
                return ""
            q = math.cos(math.radians(abs(a.grad)))
            return R.ns.linie(f"M{f(X - 2.6 * q)},{f(Y - 1.2)} L{f(X)},{f(Y + 2.4)} L{f(X + 2.6 * q)},{f(Y - 1.2)}", 1.7)

        R.T.append(G.Bild((0.0, sy, sx - 1.5), spitze, plus=6, box=lambda a: (-3, -2, 3, 3)))
    return leib


@modell("tier:taube", seite=True)
def taube(R):
    vogel(R, [0, 1], 2, 3, 4, [5, 6, 7], breite=0.85)


@modell("tier:spatz", seite=True)
def spatz(R):
    vogel(R, [0, 1], 2, 3, 4, [5, 6], breite=0.9)


@modell("tier:kiebitz", seite=True)
def kiebitz(R):
    vogel(R, [0, 1], 3, 4, 5, [6, 7, 8], breite=0.8, haube=2)


@modell("tier:kiebitz-bruetend", seite=True)
def kiebitz_bruetend(R):
    vogel(R, None, 1, 2, 3, [4, 5, 6], breite=0.85, haube=0)


@modell("tier:hund", seite=True)
def hund(R):
    R.platte(0, x=0, plus=-1)
    # Anmerkung 23.12.: Beine mit Keule, Gelenk und Pfote, eine Form mit dem Leib (modelle_probe.hund_beine);
    # Anmerkung 13:45: von vorn breiterer Kopf (hund_breite), Ohren als Lappen, die an der Kopfseite nach außen
    # hängen (vorher zwei unveränderte Bilder: von vorn wie eine Brille)
    leib = R.verbund(2, 1, W.HUND_LEIB, W.hund_beine(), breiten_=W.hund_breite,
                     schlitz=0.8 if R.stil == "flaechig" else 0.0)
    # Anmerkung 14:09: schräg lag das ferne Ohr vor dem Gesicht (Drehpunkt vor der Mitte des Leibs) → hinter den Leib
    ohren = R.platte(3, dreh="oben", x=-8, kipp=-0.3, neig=-0.35, plus=2, paar=True, paar_hinter=leib)
    if R.stil == "flaechig":
        # Anmerkung 17:14 (flächig, von vorn): die Ohren stehen weiter ab und sind schwarz. Bis HUND_OHR_GRAD
        # hängen sie stärker nach außen und tragen keinen weißen Rand (Silhouette mit dem Kopf); schräg und im
        # Profil bleiben sie wie gezeichnet
        for t in [R.T[-1], R.T[-2]]:
            t.zeichne = ohr_von_vorn(t)
    R.bild(4, plus=5)
    punktauge(R, leib, 5)
    R.auf_seite(leib, [6])
    # Anmerkung 16:18: von vorn fehlte der Mund. Unter der Nase ein Hundemaul (senkrechter Strich, zwei Bögen)
    # und der Rand der Schnauze; nur von vorn bis 30°, schräg und im Profil trägt die Zeichnung ihren Mund selbst
    nz = R[4].mitte

    def maul(X, Y, a):
        g = abs(a.grad)
        if g > 30:
            return ""
        q = math.cos(math.radians(g))
        w = lambda dx: f(X + dx * q)
        d = (f"M{w(0)},{f(Y + 1.6)} L{w(0)},{f(Y + 3.6)} M{w(-4.2)},{f(Y + 3.4)} Q{w(-2.1)},{f(Y + 5.6)} {w(0)},{f(Y + 3.6)} "
             f"Q{w(2.1)},{f(Y + 5.6)} {w(4.2)},{f(Y + 3.4)}")
        rand = f"M{w(-6.5)},{f(Y - 1)} Q{w(-7)},{f(Y + 7)} {w(0)},{f(Y + 7.4)} Q{w(7)},{f(Y + 7)} {w(6.5)},{f(Y - 1)}"
        return R.ns.linie(d, 1.7) + R.ns.linie(rand, 1.5)
    R.T.append(G.Bild((0.0, nz[1], nz[0] - 1.5), maul, plus=6, box=lambda a: (-7, -1, 7, 8)))


VORN_GRAD = 30.0      # bis zu diesem Winkel trägt ein Tier, was es nur von vorn zeigt (wie das Maul des Hundes)


def nur_vorn(R, ort, zeichne, box, plus=6):
    """Bild, das nur von vorn steht (bis VORN_GRAD): zeichne(w, Y) → svg, w(dx) ist die Stelle dx neben der Mitte,
    in der Drehung schmaler."""
    def mach(X, Y, a):
        g = abs(a.grad)
        if g > VORN_GRAD:
            return ""
        q = math.cos(math.radians(g))
        return zeichne(lambda dx: X + dx * q, Y)
    R.T.append(G.Bild(ort, mach, plus=plus, box=lambda a: box))


def igel_stil(U, a):
    """Umriss des Igels: von vorn (bis VORN_GRAD) runde Buckel über Rücken und Seiten wie in der Seitenzeichnung,
    der Bauch glatt; sonst der Umriss, wie er gezeichnet ist (Anmerkung 23.12.: von vorn war er ein Oval)."""
    if abs(a.grad) > VORN_GRAD:
        return G.glatt(U)
    xs, ys = [p[0] for p in U], [p[1] for p in U]
    cx, rx = (min(xs) + max(xs)) / 2, (max(xs) - min(xs)) / 2
    yu, ry = max(ys) - 3.5, max(ys) - 3.5 - min(ys)
    pt = lambda w, r=1.0: (cx + rx * r * math.cos(w), yu - ry * r * math.sin(w))   # noqa: E731
    n, w0, w1 = 9, math.radians(192), math.radians(-12)
    x, y = pt(w0)
    d = f"M{f(x)},{f(y)} "
    for i in range(n):
        mx, my = pt(w0 + (w1 - w0) * (i + 0.5) / n, 1.17)
        x, y = pt(w0 + (w1 - w0) * (i + 1) / n)
        d += f"Q{f(mx)},{f(my)} {f(x)},{f(y)} "
    return d + f"C{f(cx + rx * 0.8)},{f(max(ys) + 0.6)} {f(cx - rx * 0.8)},{f(max(ys) + 0.6)} {f(pt(w0)[0])},{f(pt(w0)[1])} Z"


@modell("tier:igel", seite=True)
def igel(R):
    R.bild([0, 1], x=-6.5, plus=-2, paar=True)
    R.bild([2, 3], x=-6.5, plus=-2, paar=True)
    # Anmerkung 23.12.: von vorn breit und flach mit Buckeln statt eines Ovals, das Gesicht mit Rand
    leib = R.volumen_seite(4, breite=1.12, stil=igel_stil)
    R.auf_seite(leib, [5, 6, 7])
    punktauge(R, leib, 9, f=0.6)
    R.bild(8, plus=5)
    nz = R[8].mitte

    def gesicht(w, Y):
        # Rand des Gesichts unter den Stacheln (in der Seitenzeichnung die Linie hinter dem Auge), darunter der Mund
        rand = (f"M{f(w(-7.6))},{f(Y + 1.4)} C{f(w(-7.4))},{f(Y - 8.5)} {f(w(-3.2))},{f(Y - 11.2)} {f(w(0))},{f(Y - 11.2)} "
                f"C{f(w(3.2))},{f(Y - 11.2)} {f(w(7.4))},{f(Y - 8.5)} {f(w(7.6))},{f(Y + 1.4)}")
        mund = f"M{f(w(-2.2))},{f(Y + 1.9)} Q{f(w(0))},{f(Y + 3.6)} {f(w(2.2))},{f(Y + 1.9)}"
        return R.ns.linie(rand, 1.6) + R.ns.linie(mund, 1.4)
    nur_vorn(R, (0.0, nz[1], nz[0] - 1.5), gesicht, (-8, -12, 8, 4))


@modell("tier:fisch", seite=True)
def fisch(R):
    R.platte(0, x=0, plus=-1)                            # Schwanzflosse: von vorn ein Strich
    R.platte(1, x=0, plus=-1)                            # Rückenflosse
    # Anmerkung 23.12.: von vorn voller (vorher 0,4: ein schmales Oval) mit Maul und Brustflossen
    leib = R.volumen_seite(2, breite=0.56)
    R.auf_seite(leib, [3, 4, 6])
    punktauge(R, leib, 5)
    haut = R.mach(R[2])
    spitze = R[2].box[2]

    def brustflossen(w, Y):
        return "".join(haut(f"M{f(w(sx * 4.6))},{f(Y - 2.6)} C{f(w(sx * 9))},{f(Y - 3.4)} {f(w(sx * 11.2))},{f(Y + 0.2)} "
                            f"{f(w(sx * 10.8))},{f(Y + 3.0)} C{f(w(sx * 9.0))},{f(Y + 3)} {f(w(sx * 6.4))},{f(Y + 2.6)} "
                            f"{f(w(sx * 4.2))},{f(Y + 2.4)} Z") for sx in (-1, 1))

    def maul(w, Y):
        return R.ns.linie(f"M{f(w(-2.1))},{f(Y)} C{f(w(-2.1))},{f(Y - 2.6)} {f(w(2.1))},{f(Y - 2.6)} {f(w(2.1))},{f(Y)} "
                          f"C{f(w(2.1))},{f(Y + 2.6)} {f(w(-2.1))},{f(Y + 2.6)} {f(w(-2.1))},{f(Y)} Z", 1.5)
    def rueckenflosse(w, Y):
        # die Platte der Rückenflosse ist von vorn ein Strich: darum eine schmale Spitze
        return haut(f"M{f(w(-2.9))},{f(Y)} C{f(w(-1.9))},{f(Y - 4.5)} {f(w(-0.9))},{f(Y - 7.6)} {f(w(0))},{f(Y - 8.6)} "
                    f"C{f(w(0.9))},{f(Y - 7.6)} {f(w(1.9))},{f(Y - 4.5)} {f(w(2.9))},{f(Y)} Z")
    nur_vorn(R, (0.0, -30.6, -2.0), rueckenflosse, (-3, -9, 3, 0), plus=-0.5)
    nur_vorn(R, (0.0, -16.5, 2.0), brustflossen, (-13, -4, 13, 4), plus=-0.5)
    nur_vorn(R, (0.0, -15.2, spitze - 1.5), maul, (-3, -3, 3, 3))


@modell("tier:biene", seite=True)
def biene(R):
    R.platte(0, dreh="unten", x=0, kipp=0.8, plus=-1, paar=True)     # Flügel: von vorn ein V
    R.platte(1, dreh="unten", x=0, kipp=0.8, plus=-1, paar=True)
    R.bild(5, plus=-3)                                               # Stachel
    leib = R.volumen_seite(2, breite=0.85)
    R.auf_seite(leib, [3, 4])
    kopf = R.volumen_seite(6, breite=0.8, plus=1)
    punktauge(R, kopf, 7)
    R.platte(8, dreh="unten", x=0, kipp=0.6, plus=2, paar=True)      # Fühler
