"""Teile der Fabelwesen und Köpfe für Paket 75. Aufruf im Hauptordner: python3 project/effekte/pakete/p75/quelle.py
Die Wesen kommen unverändert aus project/assets/wesen; hier werden sie nur in Gruppen geteilt, damit sich Kopf, Hut oder Ohren einzeln bewegen."""
import os, re, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from koepfe import koepfe


def wesen(name, zahl, mass):
    """Elemente der Zeichnung, Striche so dünn, dass der Umriss bei der Größe `mass` fünf Bildpunkte misst."""
    s = open(HIER + "/../../../assets/wesen/wesen-" + name + ".svg", encoding="utf-8").read().split("</title>")[1]
    t = [m.group(0) for m in re.finditer(r"<g .*?</g>|<(?:circle|path|rect|ellipse)[^>]*/>", s, re.S)]
    assert len(t) == zahl, (name, len(t))
    k = 2 / mass
    duenn = lambda e: re.sub(r'stroke-width="([\d.]+)"', lambda m: 'stroke-width="%.2f"' % ((float(m[1]) - 5) + 5 * k if float(m[1]) > 6 and 'stroke="#000000"' in e else float(m[1]) if float(m[1]) >= 4.5 else float(m[1]) * k), e)
    return [duenn(e) for e in t]


e, h, a, x = wesen("eule", 25, 3.6), wesen("hydra", 43, 4.6), wesen("angsthase", 25, 3.8), wesen("echse", 35, 7)
teile = {
    "eule-fuesse": e[0:6], "eule-fluegel": [e[8]], "eule-fluegel-hoch": [e[9]], "eule-ohren": e[6:8], "eule-rumpf": [e[10]], "eule-gesicht": e[11:24], "eule-brille": e[21:24],
    "eule-hut": [re.sub(r"^<g [^>]*>|</g>$", "", e[24])],
    "hydra-fuesse": h[0:2], "hydra-hals-links": h[2:4], "hydra-hals-rechts": h[4:6], "hydra-hals-mitte": h[6:8], "hydra-rumpf": [h[8]], "hydra-links": h[9:20], "hydra-rechts": h[20:32], "hydra-kragen": [h[32]], "hydra-mitte": h[33:43],
    "hase-rumpf": a[4:11], "hase-kopf": a[11:24], "hase-kopf-ohne-augen": [a[11]] + a[20:24],
    "echse-hinten": x[0:12], "echse-rumpf": x[14:16], "echse-kopf": x[16:22], "echse-mund": x[30:35],
}
schreibe(HIER, {}, teile={"p75-" + k: "".join(v) for k, v in teile.items()})
koepfe(HIER, {n: (n,) for n in ("dutt", "schirmmuetze", "runde-brille", "locken-kurz", "afro", "lang-mittelscheitel")})
