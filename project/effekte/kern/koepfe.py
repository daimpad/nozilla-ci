"""Köpfe für die bewegliche Figur (mensch.js): Haar, Bart, Brille und Hut je Person in acht Richtungen.

    from koepfe import koepfe
    koepfe(HIER, {"dutt": ("dutt",), "wirt": ("vollbart", "schirmmuetze")})      nach schreibe(…), hängt an szenen.js an

KOPF["dutt"][90] = [hinter dem Kopf, davor], Mitte des Kopfs bei (0, 0), 3 Bildpunkte je Einheit.
KOPF[…].glas: die Vorderansicht der Brille; mensch.js dreht ihre starren Gläser in jeden Winkel (grund.py, Gestell).
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from szenenbau import bk

B, AU = bk.BW.B, bk.BW.A.AU
K = 3.0


def glas(g):
    """Das Gestell einer Brille für mensch.js: Maße und je Seite die Formen als Punkte ab der Mitte des Glases."""
    punkte = lambda l: [round(v, 2) for x, y in l for v in (x, y)]
    formen = []
    for q, geo, f in g.teile:
        zu = geo.geom_type == "Polygon"
        linie = geo.exterior if zu else geo
        n = max(8, round(linie.length / 1.6))
        pts = list(linie.simplify(0.02).coords) if f.hart else [linie.interpolate(i / n, normalized=True).coords[0] for i in range(n + (not zu))]
        formen.append({"q": q, "p": punkte([(x - q * g.cx, y) for x, y in (pts[:-1] if zu and f.hart else pts)]), "zu": int(zu), "hart": int(f.hart), "f": f.fuell if zu else "none", "c": f.farbe, "w": f.strich})
    return {"cx": round(g.cx, 2), "rx": round(g.rx, 2), "vor": g.VOR, "woelb": g.WOELB, "schmal": g.SCHMAL, "auge": round(g.auge, 2), "y": g.y, "w": g.w, "dunkel": int(g.dunkel), "frei": int(g.frei), "formen": formen}


def kopf(teile):
    """Ein Kopf aus Namen von project/assets/figur/aussehen/aussehen.json: {Richtung: [hinten, vorn], …}"""
    teile, aus = tuple(teile), {}
    gestell = AU.glaeser(teile)
    if gestell:
        teile = tuple(t for t in teile if AU.TEILE[t]["gruppe"] != "brille")
    for th in range(0, 360, 45):
        form, hinten, _, _, vorn = AU._schichten(B._schluessel("ruhig", th), teile)
        hx, hy = form["kopf"]
        aus[th] = [re.sub(r"url\(#nz-au-[a-z]+\)", "#FFFFFF", "".join(f.svg(K, -hx, -hy) for f in l)) for l in (hinten, vorn)]
    if AU.mund(teile, "ruhig") == "keiner":
        aus["mund"] = 1
    if AU.bartmund(teile, "staunen"):      # der Mund zeigt sich nur offen, als schwarze Öffnung vor dem Bart
        aus["bart"] = 1
    if gestell:
        aus["glas"] = glas(gestell)
    return aus


def koepfe(ordner, wer):
    aus = {name: kopf(teile) for name, teile in wer.items()}
    with open(os.path.join(ordner, "szenen.js"), "a", encoding="utf-8") as d:
        d.write(f"Object.assign(KOPF, {json.dumps(aus, ensure_ascii=False, separators=(',', ':'))});\n")


if __name__ == "__main__":      # python3 koepfe.py dutt vollbart+schirmmuetze: dieselben Köpfe als JSON, für scripts/effekte.py
    sys.stdout.write(json.dumps({n: kopf(n.split("+")) for n in sys.argv[1:]}, ensure_ascii=False))
