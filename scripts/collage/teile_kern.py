"""Schneidet und rastert Körperteile der Collagefiguren aus CC0-Fotos, Blick nach links. Punkte sind Bildpunkte der Quelle.
   STUFE (Umgebung) gross | mittel | klein: je kleiner die Figur im Bild, desto gröber das Raster und desto härter der Kontrast.
   Quelle: "ISO150f" gespiegelt, "NAP7@1.35" waagerecht gedehnt (die Punkte bleiben die der ungedehnten Quelle).
   gelenk: Drehpunkt und nächstes Gelenk, lang: ihr Abstand in der Figur; daraus folgt das Maß.
   p: weitere Ankerpunkte (auge, mund, hut: je links und rechts; hals), damit jedes Teil auf jeden Kopf passt.
   Aufruf über schneide.py, ein Skript allein: STUFE=klein python3 <skript> <quellen> <ziel.json> [Namen …]"""
import sys, json, os, numpy as np, cv2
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
GESICHT = ("kopf", "mund", "auge", "streif", "brille", "l-", "arm-nackt")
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
        k, _, s = n.partition("@"); im = Image.open(f"{Q}/{k.rstrip('f')}.jpg").convert("L")
        if k.endswith("f"): im = ImageOps.mirror(im)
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
def teil(name, src, polys, q=None, gelenk=None, lang=None, rund=True, grab=None, weg=(), flick=(), roh=False, von=1, bis=98, tief=.04, hoch=.97, gamma=1., oertlich=.45, radius=20, z=3.7, rand=4.5, eck=1.4, schaerfe=.8, sohle=None, p=None):
    if NUR and not any(name.startswith(x) for x in NUR): return
    kern_ = any(x in name for x in GESICHT); z, rand, P_ = z * ZF, rand * RF, p or {}
    if not isinstance(polys[0][0], (tuple, list)): polys = [polys]
    if rund: polys = [glatt(p) for p in polys]
    B = float(src.partition("@")[2] or 1); s_ = lambda p: (p[0] * B, p[1])
    polys = [[s_(p) for p in l] for l in polys]; weg = [[s_(p) for p in l] for l in weg]; flick = [[s_(p) for p in l] for l in flick]
    gelenk = [s_(p) for p in gelenk] if gelenk else None
    if lang: q = lang / np.hypot(gelenk[1][0] - gelenk[0][0], gelenk[1][1] - gelenk[0][1])
    im = quelle(src); alle = [p for l in polys for p in l]; xs, ys = [p[0] for p in alle], [p[1] for p in alle]; r0 = round(20 / q / F)
    x0, y0 = int(min(xs)) - r0, int(min(ys)) - r0; x1, y1 = int(max(xs)) + r0 + 1, int(max(ys)) + r0 + 1
    X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x1, im.shape[1]), min(y1, im.shape[0])
    t = np.pad(im[Y0:Y1, X0:X1], ((Y0 - y0, y1 - Y1), (X0 - x0, x1 - X1)), mode="edge")
    b, h = round((x1 - x0) * q * F), round((y1 - y0) * q * F); t = cv2.resize(t, (b, h), interpolation=cv2.INTER_AREA if q * F < 1 else cv2.INTER_CUBIC)
    def maske(L):
        k = Image.new("L", (b * 2, h * 2), 0); d = ImageDraw.Draw(k)
        for p in L: d.polygon([((x - x0) * q * F * 2, (y - y0) * q * F * 2) for x, y in p], fill=255)
        return np.asarray(k.resize((b, h), Image.BOX)) > 127
    m = maske(polys)
    if flick: t = cv2.inpaint(t, maske(flick).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    if grab:                                    # Kante im Streifen um das Vieleck suchen (grab: Breite nach innen, nach außen)
        i, a = grab; inn, aus = nd.binary_erosion(m, iterations=i), nd.binary_dilation(m, iterations=max(a, 1))
        g = np.where(inn, cv2.GC_FGD, np.where(aus, np.where(m, cv2.GC_PR_FGD, cv2.GC_PR_BGD), cv2.GC_BGD)).astype(np.uint8)
        cv2.grabCut(cv2.cvtColor(t, cv2.COLOR_GRAY2BGR), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
        m = (g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD); m = nd.binary_opening(m, iterations=2); k, n = nd.label(m); m = nd.binary_fill_holes(k == 1 + np.argmax(nd.sum(m, k, range(1, n + 1))))
    if weg: m &= ~maske(weg)
    l = t.astype(np.float32) / 255; a, c = np.percentile(l[m], [von, bis]); v = np.clip((l - a) / (c - a), 0, 1) ** gamma
    if oertlich:
        r = radius * F / 2; w = nd.gaussian_filter(m.astype(np.float32), r) + 1e-4; mi = nd.gaussian_filter(v * m, r) / w; st = np.sqrt(np.maximum(nd.gaussian_filter((v - mi) ** 2 * m, r) / w, 4e-3)); v = (1 - oertlich) * v + oertlich * np.clip((v - mi) / st * .25 + .52, 0, 1)
    if WEICH: v = nd.gaussian_filter(v, WEICH); v = v + 1.1 * (v - nd.gaussian_filter(v, WEICH * 4))
    v = v + schaerfe * (v - nd.gaussian_filter(v, 2.2)); v = np.clip(v, 0, 1)
    if kern_:
        v = np.clip((v - .5) * GK + .5 + GL, 0, 1); d = cv2.erode(v.astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (DICK, DICK))); v = .4 * v + .6 * d
        if STUFE != 'gross' or name.startswith("l-"): tief, hoch = 0., 1.
    v = v * (hoch - tief) + tief
    if not kern_: v = np.clip((v - .5) * KK + .5, 0, 1)
    ink = punkte(v, z * F) & m
    yy, xx = np.nonzero(m); a0, b0, a1, b1 = yy.min(), xx.min(), yy.max() + 1, xx.max() + 1
    s = [] if roh else schere(m[a0:a1, b0:b1], round(rand * F), eck * F); ink = ink[a0:a1, b0:b1]
    o = lambda p: [round((p[0] - x0) * q - b0 / F, 2), round((p[1] - y0) * q - a0 / F, 2)]
    A[name] = dict(b=int(b1 - b0), h=int(a1 - a0), q=round(q, 5), s=s, png=png(ink), B=B, o=[x0 + b0 / F / q, y0 + a0 / F / q], g=[o(p) for p in gelenk] if gelenk else None, p={k: [o(s_(e)) for e in w] if isinstance(w[0], (tuple, list)) else o(s_(w)) for k, w in P_.items()}, sohle=o(s_(sohle)) if sohle else None)
    print(name, ink.shape, len(A[name]["png"]) // 1024, "KB")
def fertig(): json.dump(A, open(ZIEL, "w"))
fl = lambda w, L: [(w - x, y) for x, y in L]
OB, UN, SCH, WA = 114, 90, 98, 122

