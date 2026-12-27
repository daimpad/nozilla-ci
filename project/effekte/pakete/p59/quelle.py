"""Köpfe für Paket 59 (Kochstudio).  Aufruf: python3 project/effekte/pakete/p59/quelle.py"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe
open(os.path.join(HIER, "szenen.js"), "w", encoding="utf-8").close()
koepfe(HIER, {"p59-koch": ("kochmuetze",), "p59-afro": ("afro",), "p59-schnauzer": ("schnauzer",), "p59-dutt": ("dutt",), "p59-zerzaust": ("zerzaust",), "p59-brille": ("runde-brille",), "p59-locken": ("locken-kurz",), "p59-schirm": ("schirmmuetze",)})
