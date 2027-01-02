"""Schneidet und rastert Körperteile der Collagefiguren aus CC0-Fotos, Blick nach links. Punkte sind Bildpunkte der Quelle.
   STUFE (Umgebung) gross | mittel | klein: je kleiner die Figur im Bild, desto gröber das Raster und desto härter der Kontrast.
   Quelle: "ISO150f" gespiegelt, "NAP7@1.35" waagerecht gedehnt (die Punkte bleiben die der ungedehnten Quelle).
   gelenk: Drehpunkt und nächstes Gelenk, lang: ihr Abstand in der Figur; daraus folgt das Maß.
   p: weitere Ankerpunkte (auge, mund, hut: je links und rechts; hals), damit jedes Teil auf jeden Kopf passt.
   Aufruf über schneide.py, ein Skript allein: STUFE=klein python3 <skript> <quellen> <ziel.json> [Namen …]"""
import re, sys, json, os, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage as nd
from raster import punkte, schere, png
Q, ZIEL, NUR = sys.argv[1], sys.argv[2], sys.argv[3:]
A = json.load(open(ZIEL)) if NUR and os.path.exists(ZIEL) else {}
_b, F = {}, 2
STUFE = os.environ.get("STUFE", "gross")
# Kontrast und Aufhellung im Gesicht, Kontrast der Kleidung, Raster, Glättung, Verdickung der dunklen Züge, Rand
GK, GL, KK, ZF, WEICH, DICK, RF = dict(gross=(1.75, .08, 1.2, 1, 0, 1, 1), mittel=(1.7, .07, 1.35, 1.25, 1.2, 3, 1.15), klein=(3., .16, 1.8, 1.6, 2.4, 5, 1.4))[STUFE]
GESICHT = ("kopf", "mund", "kinn", "lippen", "zu-", "kneift", "auge", "streif", "brille", "l-", "arm-nackt")
# Köpfe von hinten: ab welcher Höhe welche Haare das Gesicht ersetzen
LANG, KURZ = ("WPQ193", (640, 220, 1900, 1080)), ("WPQ138", (2030, 1390, 2560, 2060))
GRAU = ("WPQ138", (2070, 1440, 2500, 1900))        # dasselbe kurze Haar, in NACKEN aufgehellt: ein Foto mit lichtem grauem Haar sah im Raster fleckig aus
HINTEN = {"kopf-bommel": (965, *LANG), "kopf-scheitel": (0, *KURZ), "kopf-bob": (0, *LANG), "kopf-wander": ([(1850, 800), (1920, 700), (2050, 640), (2220, 640), (2340, 700), (2420, 800), (2420, 1300), (1850, 1300)], *KURZ), "kopf-kurz": (0, *KURZ), "kopf-strahl": (0, *LANG),
          "kopf-glatze": (0, "ISB72", (1560, 120, 2250, 520)), "kopf-stoppel": (0, *GRAU), "kopf-lacht": (0, *KURZ), "kopf-schnauz": (0, *GRAU), "kopf-tuch": (0, "ISB54", (2560, 420, 3080, 980)),
          "kopf-bart": (0, *GRAU), "kopf-oma": (0, *GRAU), "kopf-kaiser": (0, *KURZ), "kopf-lang": (0, *KURZ), "kopf-blume": (0, *KURZ), "kopf-strahle": (0, *KURZ), "kopf-locken": (0, "NGS113", (500, 45, 800, 105)),
          "kopf-lachhut": ([(240, 262), (450, 282), (700, 392), (700, 760), (240, 760)], *GRAU), "kopf-glam": (0, *LANG), "kopf-schlapphut": ([(1000, 620), (2650, 620), (3300, 3000), (550, 3000)], *LANG),
          "kopf-wollmuetze": (0, "WPQ134", (2200, 500, 2800, 1120)), "kopf-ei": (0, "ISB72", (1560, 120, 2250, 520)), "kopf-vollhelm": (0, "WPH17", (1050, 930, 1700, 1500)), "a-kopf": (0, "ISO150f", (760, 960, 1500, 1500)),
          "kopf-krause": (0, "NEI3", (500, 100, 605, 240)), "kopf-pixie": (0, "ISO51", (1450, 230, 1800, 400)), "kopf-maehne": (0, *LANG), "kopf-blond": (0, *LANG), "kopf-pilot": (0, *KURZ), "kopf-kraus": (0, "NAP70", (1300, 220, 2200, 480)),
          "kopf-silber": (0, "NEJ4", (1850, 380, 2300, 700)), "kopf-welle": (0, *LANG), "kopf-tolle": (0, *KURZ), "kopf-rotbart": (0, *KURZ), "kopf-fuchs": (0, *LANG), "kopf-grau": (0, "=grau", (1050, 520, 1700, 820)), "kopf-heiter": (0, "NSM78", (1900, 2110, 2010, 2196)), "kopf-strubbel": (0, *KURZ),
          "kopf-weiss": (0, *GRAU), "kopf-bubikopf": (0, *KURZ), "kopf-profil": (0, *GRAU), "kopf-kopfhoerer": (0, *KURZ), "kopf-mittelscheitel": (0, *LANG), "kopf-stutz": (0, "NSM78", (1900, 2110, 2010, 2196)), "kopf-locke": (0, *KURZ), "kopf-hornbrille": (0, *LANG), "kopf-afro": (0, "NEG14", (1050, 0, 1540, 440)), "kopf-kringel": (0, *KURZ), "kopf-stufen": (0, *LANG), "kopf-kurzbart": (0, "NSM78", (1900, 2110, 2010, 2196)), "kopf-glatt": (0, *LANG)}
# Rücken: welches Stück des Rumpfs (Anteile an Breite und Höhe) den Stoff liefert, ohne Knöpfe, Revers und Hände
NACKEN = {"kopf-kurzbart": 2.2, "kopf-stutz": 2.2, "kopf-heiter": 1.8, **{n: .4 for n, h in HINTEN.items() if h[1:] == GRAU}}                # Tonwert des Hinterkopfs, wo der Nacken zu sehen ist: so dunkel wie das Gesicht
HAUTTON = {"kopf-kurzbart": .7, "kopf-stutz": .7, "kopf-heiter": .8}                # hellster Ton des Hinterkopfs: Der Nacken ist so dunkel wie das Gesicht, nie weiß
RUECKEN = {"a-rumpf": (.62, .35, .9, .9), "rumpf-anzug": (.08, .35, .34, .95), "rumpf-daune": (.03, .3, .2, .95), "rumpf-parka": (.28, .42, .58, .9), "c-rumpf": (.72, .15, 1, .95), "d-rumpf": (.72, .15, .98, .95), "rumpf-jacke": (.74, .25, .95, .9),
           "rumpf-jeans": (.74, .25, .92, .95), "rumpf-kugel": (.55, .04, .95, .5), "rumpf-kaiser": (0, .3, .3, .95), "rumpf-polo": (.08, .5, .6, .92), "rumpf-schrank": (.6, .15, .88, .95), "rumpf-hemd": (.45, .2, .9, .95),
           "rumpf-krawatte": (.82, .35, .96, .9), "rumpf-weiss": (.62, .42, .92, .66), "rumpf-fliege": (.76, .25, .94, .55), "rumpf-bluse": (.62, .12, .92, .42), "rumpf-traeger": (.5, 0, 1, 1),
           "rumpf-tweed": (.1, .48, .44, .95), "rumpf-koralle": (.76, .2, .93, .6), "rumpf-sakko": (.55, .2, .82, .6), "rumpf-guertel": (.62, .15, .8, .5), "rumpf-kragen": (.16, .42, .5, .8), "rumpf-haekel": (.6, .15, .95, .6), "rumpf-raglan": (.5, .3, .95, .95), "rumpf-karohemd": (.62, .2, .95, .62),
           "rumpf-kette": (.55, .3, .9, .9), "rumpf-jackett": (.08, .5, .19, .9), "rumpf-pullunder": (.6, .5, .95, .95), "rumpf-rollkragen": (.5, .35, .9, .95), "rumpf-stehkragen": (.3, .5, .7, .95), "rumpf-einstecktuch": (.62, .45, .9, .9), "rumpf-blazer": (.08, .5, .26, .9), "rumpf-trench": (.6, .4, .9, .9), "rumpf-ausschnitt": (.18, .3, .34, .62), "rumpf-offenjacke": (.12, .6, .36, .95), "rumpf-henley": (.02, .3, .42, .95), "rumpf-leinen": (.14, .4, .36, .92), "rumpf-stepp": (.04, .3, .2, .78)}
def kachel(name, src, mitte, b, h, winkel=0):
    """Stoffmuster aus einem kleinen Ausschnitt: gedreht und gespiegelt aneinandergesetzt"""
    M = cv2.getRotationMatrix2D(mitte, winkel, 1); M[:, 2] += (b / 2 - mitte[0], h / 2 - mitte[1])
    t = cv2.warpAffine(quelle(src), M, (b, h), flags=cv2.INTER_CUBIC); r = np.hstack([t, t[:, ::-1], t]); _b[name] = np.vstack([r, r[::-1]] * 4)
def rohr(A, B, w0, w1, vor=.5, nach=.5):
    """Kapsel um zwei Gelenke als Vieleck: Ärmel oder Hosenbein, Enden rund"""
    A, B = np.array(A, float), np.array(B, float); u = (B - A) / np.hypot(*(B - A)); n = np.array([-u[1], u[0]]); o = []
    for P, w, s, k in ((A, w0, -1, vor), (B, w1, 1, nach)):
        for t in np.linspace(-90, 90, 7): o.append(tuple(P + s * u * np.cos(np.radians(t)) * w * k + s * n * np.sin(np.radians(t)) * w / 2))
    return o
def quelle(n):
    if n not in _b:
        k, _, s = n.partition("@"); dreht = k.endswith("f") and not k.startswith("D-"); im = Image.open(f"{Q}/{k.rstrip('f') if dreht else k}.jpg").convert("L")
        if dreht: im = ImageOps.mirror(im)
        if s: im = im.resize((round(im.width * float(s)), im.height), Image.LANCZOS)
        _b[n] = np.asarray(im)
    return _b[n]
def glatt(p, n=5):
    P = np.array(p, float); o = []
    for i in range(len(P)):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % len(P)], P[(i + 2) % len(P)]
        for t in np.arange(n) / n: o.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return o
def oval(x, y, a, b, n=60): return [(float(x + a * np.cos(t)), float(y + b * np.sin(t))) for t in np.linspace(0, 2 * np.pi, n, endpoint=False)]
def teil(name, src, polys, q=None, gelenk=None, lang=None, rund=True, grab=None, weg=(), flick=(), roh=False, von=1, bis=98, tief=.04, hoch=.97, gamma=1., oertlich=.45, radius=20, z=3.7, rand=4.5, eck=1.4, schaerfe=.8, sohle=None, p=None, leer=None, fuell=None, glas=()):
    ALLES = {k: v for k, v in locals().items()}
    if NUR and not any(name.startswith(x) for x in NUR): return
    ruck = name in HINTEN or name.startswith("rumpf-") or name.endswith("-rumpf")
    if fuell is None and ruck:                  # dieselbe Form von hinten: Haare statt Gesicht, Stoff statt Knopfleiste
        teil(**{**ALLES, "name": name + "-h", "fuell": HINTEN.get(name, "stoff"), "leer": False, "gamma": NACKEN.get(name, 1.), "glas": ()})
    if leer is None and name.startswith("kopf-") and p: leer = (0, 0, .66, .4)
    if leer and p:                              # Mund und Nachbarschaft ausgleichen: Die Lippen sind eigene Schnipsel. leer: Mitte ab der Mundmitte, Halbachsen, in Mundbreiten
        (a_, b_), (c_, d_) = p["mund"]; n_ = np.hypot(c_ - a_, d_ - b_); w_ = np.arctan2(d_ - b_, c_ - a_); e_ = [(leer[0] + leer[2] * np.cos(t), leer[1] + leer[3] * np.sin(t)) for t in np.linspace(0, 6.2832, 40)[:-1]]
        flick = [*flick, [((a_ + c_) / 2 + n_ * (x * np.cos(w_) - y * np.sin(w_)), (b_ + d_) / 2 + n_ * (x * np.sin(w_) + y * np.cos(w_))) for x, y in e_]]
    kern_ = any(x in name for x in GESICHT); z, rand, P_ = z * ZF, rand * RF, p or {}
    if not isinstance(polys[0][0], (tuple, list)): polys = [polys]
    if rund: polys = [glatt(p) for p in polys]
    B = float(src.partition("@")[2] or 1); s_ = lambda p: (p[0] * B, p[1])
    polys = [[s_(p) for p in l] for l in polys]; weg = [[s_(p) for p in l] for l in weg]; flick = [[s_(p) for p in l] for l in flick]
    glas = [[s_(p) for p in l] for l in glas]; gelenk = [s_(p) for p in gelenk] if gelenk else None
    if lang: q = lang / np.hypot(gelenk[1][0] - gelenk[0][0], gelenk[1][1] - gelenk[0][1])
    im = quelle(src); alle = [p for l in polys for p in l]; xs, ys = [p[0] for p in alle], [p[1] for p in alle]; r0 = round(20 / q / F)
    x0, y0 = int(min(xs)) - r0, int(min(ys)) - r0; x1, y1 = int(max(xs)) + r0 + 1, int(max(ys)) + r0 + 1
    X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x1, im.shape[1]), min(y1, im.shape[0])
    t = np.pad(im[Y0:Y1, X0:X1], ((Y0 - y0, y1 - Y1), (X0 - x0, x1 - X1)), mode="edge")
    b, h = round((x1 - x0) * q * F), round((y1 - y0) * q * F); t = cv2.resize(t, (b, h), interpolation=cv2.INTER_AREA if q * F < 1 else cv2.INTER_CUBIC)
    if fuell == "stoff":                        # ein glattes Stück Stoff als halber Rücken, in der Mitte gespiegelt
        fx, fy, gx, gy = RUECKEN.get(name[:-2], (.54, 0, 1, 1)); r_ = 20 / F; X, Y = lambda v: round(r_ + v * (b - 2 * r_)), lambda v: round(r_ + v * (h - 2 * r_))
        h_ = cv2.resize(t[Y(fy):Y(gy), X(fx):X(gx)], (b - b // 2, h), interpolation=cv2.INTER_CUBIC); h_ = h_[:, ::-1] if fx + gx < 1 else h_; t = np.hstack([h_[:, ::-1][:, :b // 2], h_])
    elif fuell:                                 # (ab dieser Höhe oder in diesem Vieleck, Foto, Ausschnitt)
        wo, foto, (qx, qy, rx, ry) = fuell; wo = [(x0, wo), (x1, wo), (x1, y1), (x0, y1)] if np.isscalar(wo) else wo
        k_ = Image.new("L", (b, h), 0); ImageDraw.Draw(k_).polygon([((x - x0) * q * F, (y - y0) * q * F) for x, y in wo], fill=1); k_ = np.asarray(k_).astype(np.float32)
        yy, xx = np.nonzero(k_); u_ = np.zeros((h, b), np.float32); a_, b_, c_, d_ = yy.min(), xx.min(), yy.max() + 1, xx.max() + 1
        u_[a_:c_, b_:d_] = cv2.resize(quelle(foto)[qy:ry, qx:rx], (d_ - b_, c_ - a_), interpolation=cv2.INTER_AREA); k_ = cv2.GaussianBlur(k_, (0, 0), 3); t = (t * (1 - k_) + u_ * k_).astype(np.uint8)
    def maske(L):
        k = Image.new("L", (b * 2, h * 2), 0); d = ImageDraw.Draw(k)
        for p in L: d.polygon([((x - x0) * q * F * 2, (y - y0) * q * F * 2) for x, y in p], fill=255)
        return np.asarray(k.resize((b, h), Image.BOX)) > 127
    m = maske(polys)
    if flick: t = cv2.inpaint(t, maske(flick).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    if glas:                                    # Spiegelungen im Sonnenbrillenglas abdunkeln: klein gesehen wirken sie wie ein Auge
        g_ = maske(glas); w_ = nd.gaussian_filter(g_.astype(np.float32), 1.5); t = (t * (1 - w_) + (min(np.percentile(t[g_], 8), 60) + (t - np.percentile(t[g_], 8)) * .06) * w_).astype(np.uint8)
    if leer and p:                              # Ausgeglichenes ohne Schlieren: weich verlaufen lassen
        w_ = np.clip(nd.gaussian_filter(maske(flick).astype(np.float32), 3) * 1.6, 0, 1); t = (t * (1 - w_) + cv2.GaussianBlur(t, (0, 0), 14) * w_).astype(np.uint8)
    if grab:                                    # Kante im Streifen um das Vieleck suchen (grab: Breite nach innen, nach außen)
        i, a = grab; inn, aus = nd.binary_erosion(m, iterations=i), nd.binary_dilation(m, iterations=max(a, 1))
        g = np.where(inn, cv2.GC_FGD, np.where(aus, np.where(m, cv2.GC_PR_FGD, cv2.GC_PR_BGD), cv2.GC_BGD)).astype(np.uint8)
        cv2.grabCut(cv2.cvtColor(t, cv2.COLOR_GRAY2BGR), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
        m = (g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD); m = nd.binary_opening(m, iterations=2); k, n = nd.label(m); m = nd.binary_fill_holes(k == 1 + np.argmax(nd.sum(m, k, range(1, n + 1))))
    ganz = m.copy() if name.endswith(("-li", "-re")) else None      # halbe Augenstreifen: Kontrast des ganzen, sonst passen die Hälften nicht zusammen
    if weg: m &= ~maske(weg)
    zeig, m = m, m if ganz is None else ganz
    l = t.astype(np.float32) / 255; a, c = np.percentile(l[m], [von, bis]); v = np.clip((l - a) / (c - a), 0, 1) ** gamma
    if oertlich:
        r = radius * F / 2; w = nd.gaussian_filter(m.astype(np.float32), r) + 1e-4; mi = nd.gaussian_filter(v * m, r) / w; st = np.sqrt(np.maximum(nd.gaussian_filter((v - mi) ** 2 * m, r) / w, 4e-3)); v = (1 - oertlich) * v + oertlich * np.clip((v - mi) / st * .25 + .52, 0, 1)
    if WEICH: v = nd.gaussian_filter(v, WEICH); v = v + 1.1 * (v - nd.gaussian_filter(v, WEICH * 4))
    v = v + schaerfe * (v - nd.gaussian_filter(v, 2.2)); v = np.clip(v, 0, 1)
    if name.endswith("-h"): v = v * HAUTTON.get(name[:-2], 1)
    if kern_:
        v = np.clip((v - .5) * GK + .5 + GL, 0, 1); d = cv2.erode(v.astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (DICK, DICK))); v = .4 * v + .6 * d
        if (STUFE != 'gross' or name.startswith("l-")) and not re.fullmatch(r"lippen-.*-d", name): tief, hoch = 0., 1.
    v = v * (hoch - tief) + tief
    if not kern_: v = np.clip((v - .5) * KK + .5, 0, 1)
    m = zeig; ink = punkte(v, z * F) & m
    yy, xx = np.nonzero(m); a0, b0, a1, b1 = yy.min(), xx.min(), yy.max() + 1, xx.max() + 1
    s = [] if roh else schere(m[a0:a1, b0:b1], round(rand * F), eck * F); ink = ink[a0:a1, b0:b1]
    ko = [] if roh else cv2.approxPolyDP(max(cv2.findContours(m[a0:a1, b0:b1].astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0], key=cv2.contourArea), 1.5, True)[:, 0].tolist()      # Kern ohne Rand: deckt am Gelenk den anderen Schnipsel zu
    o = lambda p: [round((p[0] - x0) * q - b0 / F, 2), round((p[1] - y0) * q - a0 / F, 2)]
    A[name] = dict(b=int(b1 - b0), h=int(a1 - a0), q=round(q, 5), s=s, k=ko, png=png(ink), B=B, o=[x0 + b0 / F / q, y0 + a0 / F / q], g=[o(p) for p in gelenk] if gelenk else None, p={k: [o(s_(e)) for e in w] if isinstance(w[0], (tuple, list)) else o(s_(w)) for k, w in P_.items()}, sohle=o(s_(sohle)) if sohle else None)
    print(name, ink.shape, len(A[name]["png"]) // 1024, "KB")
def halb(name, src, polys, p, **o):
    """Augenstreifen in der Mitte zerschnitten: Aus der Schräge der beiden Hälften wird Sorge oder Ärger"""
    (a, b), (c, d) = p["auge"]; u = np.array([c - a, d - b], float); n = np.array([-u[1], u[0]]); m = np.array([(a + c) / 2, (b + d) / 2])
    for k, v in (("-li", 1), ("-re", -1)): teil(name + k, src, polys, p=dict(auge=p["auge"]), weg=[[tuple(m - 3 * n), tuple(m + 3 * n), tuple(m + 3 * n + 3 * v * u), tuple(m - 3 * n + 3 * v * u)]], **o)
def fertig(): json.dump(A, open(ZIEL, "w"))
fl = lambda w, L: [(w - x, y) for x, y in L]
OB, UN, SCH, WA = 114, 90, 98, 122

