"""Köpfe für die Beispiele von Paket 67 (Handlung); eine Szene bringt ihre Köpfe selbst mit (scripts/effekte.py)."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HIER + "/../../kern", HIER + "/../../../../scripts"]
from szenenbau import schreibe
from koepfe import koepfe
from collage import auswahl

if __name__ == "__main__":
    schreibe(HIER, {})
    koepfe(HIER, {"dutt": ("dutt",)})
    with open(HIER + "/szenen.js", "a", encoding="utf-8") as fh:        # die Collagefigur der Fassung „collage“ (COLLAGE.md)
        fh.write(auswahl(["riese"], ["gross", "mittel"]))
