"""Köpfe für die bewegliche Figur (mensch.js): Haar, Bart, Brille und Hut je Person in acht Richtungen.

    from koepfe import koepfe
    koepfe(HIER, {"dutt": ("dutt",), "wirt": ("vollbart", "schirmmuetze")})      nach schreibe(…), hängt an szenen.js an

KOPF["dutt"][90] = [hinter dem Kopf, davor], Mitte des Kopfs bei (0, 0), 3 Bildpunkte je Einheit.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from szenenbau import bk

B, AU = bk.BW.B, bk.BW.A.AU
K = 3.0


def kopf(teile):
    """Ein Kopf aus Namen von project/assets/figur/aussehen/aussehen.json: {Richtung: [hinten, vorn], …}"""
    teile, aus = tuple(teile), {}
    for th in range(0, 360, 45):
        form, hinten, _, _, vorn = AU._schichten(B._schluessel("ruhig", th), teile)
        hx, hy = form["kopf"]
        aus[th] = [re.sub(r"url\(#nz-au-[a-z]+\)", "#FFFFFF", "".join(f.svg(K, -hx, -hy) for f in l)) for l in (hinten, vorn)]
    if AU.mund(teile, "ruhig") == "keiner":
        aus["mund"] = 1
    if AU.bartmund(teile, "staunen"):      # der Mund zeigt sich nur offen, als schwarze Öffnung vor dem Bart
        aus["bart"] = 1
    if AU.hat_brille(teile) and "sonnenbrille" not in teile:      # die Augen liegen auf dem Glas, nicht dahinter
        aus["glas"] = 1
    return aus


def koepfe(ordner, wer):
    aus = {name: kopf(teile) for name, teile in wer.items()}
    with open(os.path.join(ordner, "szenen.js"), "a", encoding="utf-8") as d:
        d.write(f"Object.assign(KOPF, {json.dumps(aus, ensure_ascii=False, separators=(',', ':'))});\n")


if __name__ == "__main__":      # python3 koepfe.py dutt vollbart+schirmmuetze: dieselben Köpfe als JSON, für scripts/effekte.py
    sys.stdout.write(json.dumps({n: kopf(n.split("+")) for n in sys.argv[1:]}, ensure_ascii=False))
