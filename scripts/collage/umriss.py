#!/usr/bin/env python3
"""Stellt Dinge und Tiere auf Fotos frei und trägt die Umrisse in ein Paket ein (COLLAGE.md, Ein Ding ergänzen).

    python3 scripts/collage/umriss.py <modell.onnx> <auftrag.json> <ordner> [Name …]

Das Modell ist ISNet (isnet-general-use.onnx, Apache 2.0, Veröffentlichungen von danielgatis/rembg); es läuft nur hier, nichts davon kommt ins Repository.
Braucht onnxruntime, numpy, opencv-python-headless. Im Ordner landen D-<name>.jpg für schneide.py und umriss-<name>.png zum Ansehen: Gitter in
Tausendsteln der längsten Seite, der Umriss magenta. Der Auftrag:

    {"paket": "tiere", "titel": "Tiere und Fabelwesen", "stuecke": {"biene": {
        "roh": "/pfad/foto.jpg", "foto": {"titel": …, "url": …, "sammlung": …, "abgerufen": …, "lizenz": …},
        "ausschnitt": [0.1, 0.1, 0.9, 0.9],     Anteile des Fotos, am besten knapp um das Ding
        "dreh": 0,                              Grad gegen den Uhrzeigersinn, nach dem Ausschneiden
        "plus": [Vieleck …], "minus": [Vieleck …],     was dazugehört oder nicht, in Tausendsteln; "nur": [Vieleck …] statt des Modells
        "striche": [{"zug": [[x, y] …], "dick": 8}],   dünne Glieder wie Fühler, Beine, Kabel
        "schwelle": 0.5, "teile": 1, "loecher": true,  wie sicher, wie viele getrennte Stücke, ob man hindurchsieht
        "haupt": {"wo": Vieleck, "um": [x, y], "r": 40},     zweiter Schnipsel, der sich um „um“ dreht; r: wie weit beide sich dort überlappen
        "wie": {…}}}}                           Rasterangaben für teile_dinge.py: gamma, hoch, glatt, dunkel
"""
import json
import os
import sys

import cv2
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))


def maske(modell, bild):
    x = cv2.cvtColor(cv2.resize(bild, (1024, 1024), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255 - .5
    y = modell.run(None, {modell.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
    return cv2.resize((y - y.min()) / (y.max() - y.min() + 1e-6), (bild.shape[1], bild.shape[0]), interpolation=cv2.INTER_LINEAR)


def flaeche(form, vielecke, f):
    m = np.zeros(form, np.uint8)
    for v in vielecke:
        cv2.fillPoly(m, [np.round(np.array(v) * f).astype(np.int32)], 1)
    return m


def vielecke(m, f, teile, loecher):
    """Äußere Umrisse der größten Stücke und die Löcher darin, in Tausendsteln."""
    k, b = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    if b is None:
        return [], []
    rund = lambda c: [[round(float(x), 1), round(float(y), 1)] for x, y in cv2.approxPolyDP(c, 1.1 * f, True)[:, 0] / f]
    aussen = sorted((i for i in range(len(k)) if b[0][i][3] < 0), key=lambda i: -cv2.contourArea(k[i]))[:teile]
    return [rund(k[i]) for i in aussen], [rund(k[i]) for i in range(len(k)) if b[0][i][3] in aussen and cv2.contourArea(k[i]) > 90 * f * f] if loecher else []


def stueck(name, a, modell, ordner):
    b = cv2.imread(a["roh"])
    if b is None:
        raise SystemExit(f"✗ {name}: {a['roh']} lässt sich nicht lesen")
    H, B = b.shape[:2]
    x0, y0, x1, y1 = a.get("ausschnitt", (0, 0, 1, 1))
    b = b[round(y0 * H):round(y1 * H), round(x0 * B):round(x1 * B)]
    if a.get("dreh"):
        h, w = b.shape[:2]
        M = cv2.getRotationMatrix2D((w / 2, h / 2), a["dreh"], 1)
        nw, nh = int(h * abs(M[0, 1]) + w * abs(M[0, 0])), int(h * abs(M[0, 0]) + w * abs(M[0, 1]))
        M[:, 2] += (nw - w) / 2, (nh - h) / 2
        b = cv2.warpAffine(b, M, (nw, nh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    lang = max(b.shape[:2])
    s = min(2000, max(1000, lang)) / lang
    b = cv2.resize(b, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    cv2.imwrite(os.path.join(ordner, f"D-{name}.jpg"), b, [cv2.IMWRITE_JPEG_QUALITY, 95])
    f = max(b.shape[:2]) / 1000
    m = flaeche(b.shape[:2], a["nur"], f) if "nur" in a else (cv2.GaussianBlur(maske(modell, b), (0, 0), 1.2 * f) > a.get("schwelle", .5)).astype(np.uint8)
    m = (m | flaeche(m.shape, a.get("plus", []), f)) & ~flaeche(m.shape, a.get("minus", []), f) & 1
    for z in a.get("striche", []):
        cv2.polylines(m, [np.round(np.array(z["zug"]) * f).astype(np.int32)], False, 1, max(1, round(z["dick"] * f)))
    kern = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(1.5 * f) + 1,) * 2)
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, kern), cv2.MORPH_OPEN, kern)
    teile = {name: m}
    if h := a.get("haupt"):
        wo, rund = flaeche(m.shape, [h["wo"]], f), np.zeros(m.shape, np.uint8)
        cv2.circle(rund, tuple(round(v * f) for v in h["um"]), round(h["r"] * f), 1, -1)
        teile = {name + "-koerper": m & ~(wo & ~rund) & 1, name + "-haupt": m & (wo | rund)}
    u, kaesten = {}, []
    zeig = b.copy()
    for n, t in teile.items():
        polys, loch = vielecke(t, f, a.get("teile", 1), a.get("loecher", True))
        if not polys:
            return print(f"✗ {n}: nichts gefunden, hier hilft „nur“ mit einem Vieleck")
        u[n] = {"foto": "D-" + name, "polys": polys, **({"loch": loch} if loch else {})}
        kaesten += [p for v in polys for p in v]
        cv2.polylines(zeig, [np.round(np.array(v) * f).astype(np.int32) for v in polys + loch], True, (255, 0, 255) if n != name + "-haupt" else (255, 160, 0), max(2, round(3 * f)))
    k = 1000 / max(zeig.shape[:2])
    zeig = cv2.resize(zeig, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    for v in range(0, 1000, 100):
        cv2.line(zeig, (v, 0), (v, 1000), (255, 200, 0), 1)
        cv2.line(zeig, (0, v), (1000, v), (255, 200, 0), 1)
        cv2.putText(zeig, str(v), (v + 2, 14), cv2.FONT_HERSHEY_SIMPLEX, .45, (0, 0, 255), 1)
        cv2.putText(zeig, str(v), (2, v + 14), cv2.FONT_HERSHEY_SIMPLEX, .45, (0, 0, 255), 1)
    cv2.imwrite(os.path.join(ordner, f"umriss-{name}.png"), zeig)
    X, Y = zip(*kaesten)
    print(f"{name}: kasten: [{round(min(X))}, {round(min(Y))}, {round(max(X))}, {round(max(Y))}]" + (f", haupt: [{h['um'][0]}, {h['um'][1]}, 8]" if h else "") + f"   {sum(len(p) for x in u.values() for p in x['polys'])} Punkte, {sum(len(x.get('loch', [])) for x in u.values())} Löcher")
    return u


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    auftrag, ordner, nur = json.load(open(sys.argv[2], encoding="utf-8")), sys.argv[3], sys.argv[4:]
    import onnxruntime
    modell = onnxruntime.InferenceSession(sys.argv[1], providers=["CPUExecutionProvider"])
    os.makedirs(ordner, exist_ok=True)
    pfad = os.path.join(HIER, "pakete", auftrag["paket"] + ".json")
    p = json.load(open(pfad, encoding="utf-8")) if os.path.isfile(pfad) else {"fotos": {}, "umrisse": {}, "wie": {}}
    p["titel"] = auftrag["titel"]
    for name, a in auftrag["stuecke"].items():
        if nur and name not in nur:
            continue
        u = stueck(name, a, modell, ordner)
        if not u:
            continue
        for art in ("umrisse", "wie"):        # was es unter diesem Namen vorher gab, fällt weg
            p[art] = {n: x for n, x in p[art].items() if n not in (name, name + "-koerper", name + "-haupt")}
        p["umrisse"].update(u)
        p["fotos"]["D-" + name] = a["foto"]
        if a.get("wie"):
            p["wie"].update({n: a["wie"] for n in u})
    zeilen = lambda d: "{\n" + ",\n".join(f"  {json.dumps(n)}: {json.dumps(d[n], ensure_ascii=False, separators=(',', ':'))}" for n in sorted(d)) + "\n}"
    with open(pfad, "w", encoding="utf-8") as fh:
        fh.write(f'{{"titel": {json.dumps(p["titel"], ensure_ascii=False)},\n"fotos": {zeilen(p["fotos"])},\n"umrisse": {zeilen(p["umrisse"])},\n"wie": {zeilen(p["wie"])}}}\n')


if __name__ == "__main__":
    main()
