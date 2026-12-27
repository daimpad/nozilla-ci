"""Köpfe für Paket 42 (Baustelle und Werkstatt).  Aufruf: python3 project/effekte/pakete/p42/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
open(HIER + "/szenen.js", "w").close()
from koepfe import koepfe
koepfe(HIER, {"brille": ("runde-brille",), "helm": ("bauhelm",), "zopf": ("ein-zopf-vorn",), "bart": ("vollbart",), "afro": ("afro",), "barett": ("baskenmuetze",), "kappe": ("schirmmuetze",), "band": ("stirnband",), "zoepfe": ("zwei-flechtzoepfe",), "sonne": ("sonnenbrille",), "hut": ("fedora",), "zylinder": ("zylinder",), "dutt": ("dutt",), "schwanz": ("pferdeschwanz",), "beanie": ("beanie",), "locken": ("locken-kurz",), "tuch": ("kopftuch",)})
