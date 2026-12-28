"""Lädt die Fassungen (fassungen.py) und gibt die Zeichnung einer Fassung vor den
Stilregeln zurück. python3 quelle.py <schlüssel>/<stil> … druckt die Formen der Zeichnung (zum Bauen)."""
import importlib.util
import os
import re
import sys
from types import SimpleNamespace

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
CI = os.path.dirname(os.path.dirname(HIER))

_alt = sys.argv
sys.argv = ["behalten", CI]
_spec = importlib.util.spec_from_file_location("fassungen", os.path.join(HIER, "fassungen.py"))
BH = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(BH)
sys.argv = _alt

NS_B = SimpleNamespace(**BH.B)
NS_V = SimpleNamespace(**BH.VN)
NS_T = SimpleNamespace(**BH.TN)
NS_WS = BH.SP.WS


def _regt_markiert(name, svg, drehen=None, schieben=None):
    """regt() des CI ohne Ausschlag, aber mit Gelenk als Marke (relief.formen liest sie)."""
    if not svg:
        return svg
    if drehen:
        return f'<g data-regt="{name};d;{drehen[0]},{drehen[1]},{drehen[2]}">{svg}</g>'
    return f'<g data-regt="{name};s;{schieben[0]},{schieben[1]}">{svg}</g>'


_PUNKT = re.compile(r'<circle cx="([^"]*)" cy="([^"]*)" r="[^"]*" fill="' + BH.SP.WS.FL + r'"/>(?=(?:</g>)*$)')


def _glubsch_markiert(alt):
    def glubsch(*a, blick=None, **k):
        s = alt(*a, blick=blick, **k) if blick is not None else alt(*a, **k)
        # Die Modelle zählen die Formen der Zeichnung; ihr Auge hat zwei Glanzpunkte. Seit jedes Auge nur
        # noch einen trägt, steht der zweite unsichtbar im ersten, so bleiben die Nummern gültig.
        s = _PUNKT.sub(lambda m: m[0] + f'<circle cx="{m[1]}" cy="{m[2]}" r="0.1" fill="{BH.SP.WS.FL}"/>', s or "")
        if blick and s:
            return f'<g data-blick="{blick[0]};{blick[1]},{blick[2]}">{s}</g>'
        return s
    return glubsch


def _namensraeume():
    return [vars(BH.SP.WS), vars(BH.SP.TI), vars(BH.V), BH.B, BH.VN, BH.TN]


def roh(key, stil, gelenke=True):
    """(svg, box) der Zeichnung einer Fassung, ohne Grün und ohne Stilregel. gelenke: regt() und
    glubsch(blick=…) hinterlassen Marken für die Gelenke (Bewegungen); an der Zeichnung ändert das nichts."""
    if (key, stil) in BH.GEAENDERT:
        fn = BH.GEAENDERT[(key, stil)][0]
    elif stil.startswith("verfeinert"):
        fn = BH.V.neu(key)
    else:
        fn = BH.ALLE[key][2]
    if not gelenke:
        return fn(False)
    alt = []
    try:
        for ns in _namensraeume():
            alt.append((ns, ns.get("regt"), ns.get("glubsch")))
            if "regt" in ns:
                ns["regt"] = _regt_markiert
            if "glubsch" in ns:
                ns["glubsch"] = _glubsch_markiert(ns["glubsch"])
        return fn(False)
    finally:
        for ns, r, g in alt:
            if r is not None:
                ns["regt"] = r
            if g is not None:
                ns["glubsch"] = g


if __name__ == "__main__":
    import relief
    for arg in sys.argv[1:]:
        key, stil = arg.split("/")
        svg, box = roh(key, stil)
        print(f"== {key} {stil} box={box}")
        print("\n".join(repr(F) for F in relief.formen(svg)))
