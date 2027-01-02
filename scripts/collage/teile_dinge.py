"""Schneidet und rastert Dinge und Tiere (COLLAGE.md, Dinge und Tiere). Die Umrisse stehen in umrisse-dinge.json und pakete/*.json, in Tausendsteln der längsten Seite des Fotos;
   loch: Vielecke, durch die man hindurchsieht. Anders als ein Körperteil steht ein Ding ungefähr so groß im Bild, wie es gerastert ist:
   GROSS nennt je Stufe seine längste Seite, PUNKT den Abstand der Rasterpunkte, RAND den weißen Rand, alles in Bildpunkten.
   glatt: Vielecke, deren Inhalt aus dem Rand aufgefüllt wird (Schrift, Logos, Preisschilder); dunkel: Vielecke, durch die man ins Dunkle sieht. Aufruf über schneide.py"""
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
import teile_kern as T_
from teile_kern import *
import glob
GROSS, PUNKT, RAND = dict(gross=(720, 3.8, 5), mittel=(370, 3.4, 4), klein=(180, 2.8, 3.2))[STUFE]
HIER = os.path.dirname(os.path.abspath(__file__))
U = json.load(open(os.path.join(HIER, "umrisse-dinge.json")))
PAKETE = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(HIER, "pakete", "*.json")))]      # weitere Dinge: {"umrisse", "fotos", "wie"}
K = lambda x, y, b, h: [(x, y), (x + b, y), (x + b, y + h), (x, y + h)]
WIE = {
    "briefkasten": dict(glatt=[K(168, 408, 166, 162), K(192, 306, 118, 94)], gamma=.8),
    "drucker": dict(glatt=[K(466, 280, 160, 50), K(808, 286, 52, 42)], gamma=.8),
    "kuehlschrank": dict(glatt=[K(292, 78, 90, 112)], gamma=.9, hoch=1.),
    "kuchen": dict(glatt=[[(200, 262), (380, 250), (600, 232), (786, 225), (784, 314), (640, 330), (640, 448), (430, 486), (290, 495), (280, 350), (206, 350)]], gamma=.8),
    "ordner": dict(glatt=[K(136, 478, 56, 72)]),
    "tasse": dict(hoch=1.), "telefon": dict(gamma=.7), "telefon-hoerer": dict(gamma=.7), "kaffeekanne": dict(gamma=.7),
    "kuh-haupt": dict(glatt=[K(60, 146, 46, 34), K(310, 138, 42, 32)], gamma=.7), "kuhliegt-haupt": dict(glatt=[K(56, 152, 44, 42)], gamma=.9), "kuh-koerper": dict(gamma=.7), "kuhliegt-koerper": dict(gamma=.9), "kuhgrast-haupt": dict(gamma=.7), "kuhgrast-koerper": dict(gamma=.7), "schwan-haupt": dict(hoch=1.), "schwan-koerper": dict(hoch=1.),
    "trommel": dict(gamma=.8), "pauke": dict(glatt=[[(640, 343), (688, 334), (700, 300), (760, 283), (888, 262), (906, 330), (912, 393), (800, 425), (702, 438), (688, 402), (652, 402)], [(628, 110), (704, 116), (726, 152), (662, 162)], K(45, 386, 15, 72)], hoch=1.),
    "siegertreppchen": dict(glatt=[[(396, 306), (606, 286), (612, 384), (398, 396)]], gamma=.75), "dienstmuetze": dict(glatt=[[(590, 233), (650, 190), (720, 166), (755, 173), (758, 215), (735, 255), (690, 290), (620, 306), (585, 290), (568, 262)]], gamma=.75),
    "heizkoerper": dict(dunkel=[K(148 + 94.4 * i, 96, 23, 446) for i in range(9)]), "wecker": dict(gamma=.8), "wecker-werk": dict(gamma=.9, hoch=1.5),
    "jacke-links": dict(gamma=.8), "jacke-rechts": dict(glatt=[[(781, 215), (799, 201), (811, 209), (825, 243), (839, 274), (829, 293), (805, 287), (784, 250)]], gamma=.8),
    "farbeimer": dict(glatt=[[(215, 378), (400, 374), (655, 342), (641, 480), (622, 700), (607, 800), (500, 828), (300, 818), (190, 775), (186, 640), (200, 480)]], gamma=.55),
    "broetchentuete": dict(glatt=[K(166, 96, 38, 26), K(358, 88, 40, 26)], gamma=.9),
    "kiebitz-haupt": dict(gamma=.7), "kiebitz-koerper": dict(gamma=.6), "schnecke": dict(gamma=.9), "esel-haupt": dict(gamma=.65), "esel-koerper": dict(glatt=[[(50, 610), (612, 546), (612, 560), (50, 627)]], gamma=.65),
    "hahn-haupt": dict(gamma=.85), "hahn-koerper": dict(gamma=.7), "ente-haupt": dict(gamma=.6), "ente-koerper": dict(gamma=.8), "kaninchen-haupt": dict(hoch=1.), "kaninchen-koerper": dict(hoch=1.),
    "rechner": dict(glatt=[[(322, 112), (604, 104), (600, 375), (328, 370)], [(222, 514), (360, 529), (358, 563), (222, 546)], [(558, 563), (606, 569), (604, 594), (556, 588)]], gamma=.85),
    "tageslichtprojektor": dict(glatt=[[(192, 915), (356, 892), (356, 926), (194, 946)]], gamma=.8),
    "wanduhr": dict(glatt=[[(212, 318), (240, 290), (345, 326), (347, 350), (500, 404), (530, 418), (548, 465), (500, 470), (440, 446), (345, 406), (316, 402), (285, 376), (212, 337)], [(490, 418), (532, 342), (532, 308), (580, 243), (600, 243), (601, 262), (594, 300), (592, 328), (568, 358), (545, 430), (548, 462), (500, 462)]], gamma=.75),
    "karton": dict(gamma=1.1, hoch=.88), "kochtopf": dict(glatt=[K(118, 365, 60, 98), [(505, 412), (572, 400), (568, 470), (510, 485)]], gamma=.9),
    "bus": dict(dunkel=[[(55, 232), (460, 222), (470, 395), (55, 402)]], glatt=[[(72, 140), (428, 130), (432, 200), (72, 212)], K(150, 454, 200, 50), [(684, 402), (760, 388), (762, 462), (686, 476)], K(193, 548, 108, 30), K(550, 212, 42, 26)], gamma=.75),
    "stiefel": dict(gamma=.9), "mikrofon": dict(glatt=[K(165, 785, 126, 84)], gamma=.8), "kissen": dict(gamma=.6), "springer": dict(hoch=1.5), "springerschwarz": dict(gamma=.55), "handglocke": dict(gamma=.45),
    "stempel": dict(glatt=[[(336 + 180 * np.cos(a) - 18 * np.sin(a), 852 + 43 * np.cos(a) + 76 * np.sin(a)) for a in np.arange(0, 6.28, .2)]], gamma=.6), "kekse": dict(gamma=.85),
}
for p in PAKETE: U.update(p["umrisse"]); WIE.update(p.get("wie", {}))


def glaette(foto, vielecke, f):
    """Füllt Vielecke so, dass jeder Punkt das Mittel seiner Nachbarn ist: weicher Verlauf von Rand zu Rand ohne Schlieren"""
    im = quelle(foto).astype(np.float32)
    for v in vielecke:
        P = np.array(v) * f; a = max(f * .004, 1); x0, y0 = np.maximum((P.min(0) - 4 * a).astype(int), 0); x1, y1 = (P.max(0) + 4 * a).astype(int)
        t = im[y0:y1, x0:x1]; s = max(t.shape) / 220; b, h = round(t.shape[1] / s), round(t.shape[0] / s)
        k = cv2.resize(cv2.GaussianBlur(t, (0, 0), s * 1.5), (b, h), interpolation=cv2.INTER_AREA); m = np.zeros((h, b), np.uint8); cv2.fillPoly(m, [np.round((P - (x0, y0)) / s).astype(np.int32)], 1)
        m[[0, -1]] = 0; m[:, [0, -1]] = 0; yy, xx = np.nonzero(m); nr = np.full(m.shape, -1); nr[yy, xx] = range(len(yy)); r = np.zeros(len(yy)); z, s_, w = [], [], []
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            n = nr[yy + dy, xx + dx]; i = n >= 0; r += np.where(i, 0, k[yy + dy, xx + dx]); z.append(np.nonzero(i)[0]); s_.append(n[i]); w.append(np.full(i.sum(), -1.))
        A_ = coo_matrix((np.r_[np.full(len(yy), 4.), np.concatenate(w)], (np.r_[range(len(yy)), np.concatenate(z)], np.r_[range(len(yy)), np.concatenate(s_)]))).tocsc()
        k[yy, xx] = spsolve(A_, r); g = (t.shape[1], t.shape[0]); w = cv2.GaussianBlur(cv2.resize(m.astype(np.float32), g), (0, 0), s); im[y0:y1, x0:x1] = t * (1 - w) + cv2.resize(k, g, interpolation=cv2.INTER_CUBIC) * w
    T_._b[foto] = np.clip(im, 0, 255).astype(np.uint8)


LANG = {}                                       # längste Seite des ganzen Dings, über alle seine Teile
for n, u in U.items():
    LANG.setdefault(n.split("-")[0], []).extend(p for l in u["polys"] for p in l)
LANG = {n: max(max(p[i] for p in P) - min(p[i] for p in P) for i in (0, 1)) for n, P in LANG.items()}
for n, u in U.items():
    if NUR and n not in NUR and n.split("-")[0] not in NUR: continue
    f = max(quelle(u["foto"]).shape) / 1000; w = dict(WIE.get(n, {})); m = lambda L: [[(x * f, y * f) for x, y in l] for l in L]
    for v in w.pop("dunkel", []):
        b_ = quelle(u["foto"]); k = np.zeros(b_.shape[:2], np.uint8); cv2.fillPoly(k, [np.round(np.array(v) * f).astype(np.int32)], 1); T_._b[u["foto"]] = (b_ * (1 - .75 * cv2.GaussianBlur(k.astype(np.float32), (0, 0), f * 3))).astype(np.uint8)
    if "glatt" in w: glaette(u["foto"], w.pop("glatt"), f)
    teil(n, u["foto"], m(u["polys"]), q=GROSS / LANG[n.split("-")[0]] / f, rund=False, z=PUNKT / ZF, rand=RAND / RF, weg=m(u.get("loch", [])), **w)
    a = A[n]; a["x"], a["y"], a["q"] = round(a["o"][0] / f, 2), round(a["o"][1] / f, 2), round(a["q"] * f, 5); a["l"] = []
    for l in u.get("loch", []):                 # das Loch im Papier ist um den weißen Rand kleiner als das im Ding
        k = np.zeros((a["h"], a["b"]), np.uint8); cv2.fillPoly(k, [np.round((np.array(l) - (a["x"], a["y"])) * a["q"] * F).astype(np.int32)], 1); r = round(RAND * F * .8); k = cv2.erode(k, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r)))
        a["l"] += [cv2.approxPolyDP(c, 1.5, True)[:, 0].tolist() for c in cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0] if cv2.contourArea(c) > 60]
fertig()
