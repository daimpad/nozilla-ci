"""Köpfe für Paket 61 (Wörter, Amt, Wirkung).  Aufruf: python3 project/effekte/pakete/p61/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
open(HIER + "/szenen.js", "w").close()
from koepfe import koepfe
koepfe(HIER, {"brille": ("runde-brille",), "dutt": ("dutt",), "halbglatze": ("halbglatze",), "locken": ("locken-kurz",), "afro": ("afro",), "kappe": ("schirmmuetze",), "schwanz": ("pferdeschwanz",), "bart": ("vollbart",), "zoepfe": ("zwei-flechtzoepfe",), "tolle": ("tolle",), "strohhut": ("strohhut",), "bob": ("bob-mit-pony",), "knoten": ("zwei-knoten",), "schnauzer": ("schnauzer",), "zopf": ("ein-zopf-vorn",), "koch": ("kochmuetze",), "beanie": ("beanie",), "barett": ("baskenmuetze",)})
