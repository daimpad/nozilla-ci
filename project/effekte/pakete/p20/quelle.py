"""Dinge und Umrisse für Paket 20 (Linie und Zeichnung). Aufruf im Hauptordner: python3 pakete/p20/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER + "/../../kern")
from szenenbau import *
from shapely.geometry import Polygon
from shapely.ops import unary_union

T = [{"bild": 0, "stufe": "totale", "motive": ["buehne"]}]
teile = {"p20-" + k: teil(k.split(":")[0], s) for k, s in {"haus-gross": 3.6, "bus": 6, "kaffeemaschine": 14, "ordner": 15, "laptop": 14, "wohnhaus": 14, "baum-gross": 5}.items()}

def umriss(svg):
    """Außenlinie eines Dings aus allen gefüllten Vielecken und den Vielecken nur mit Strich."""
    f = []
    for m in re.finditer(r'<polygon points="([^"]+)"', svg):
        z = [float(x) for x in re.findall(r"-?[\d.]+", m.group(1))]
        p = Polygon(list(zip(z[::2], z[1::2])))
        if p.is_valid and p.area > 1: f.append(p.buffer(0.6, join_style=2))
    u = unary_union(f)
    if u.geom_type != "Polygon": u = max(u.geoms, key=lambda g: g.area)
    e = u.simplify(0.8).exterior
    return [[round(q.x, 1), round(q.y, 1)] for q in (e.interpolate(i / 360, normalized=True) for i in range(360))]

m = {"p20-umriss": {k: umriss(teile["p20-" + k]) for k in ("ordner", "laptop", "wohnhaus")}}
schreibe(HIER, {}, m, None, teile)
