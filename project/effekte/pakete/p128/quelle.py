"""Schnipsel für Paket 128 (Klappmensch): die Collagefiguren des Klappbuchs, nur in der Stufe, die im Bild vorkommt."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HIER + "/../../kern", HIER + "/../../../../scripts"]
from szenenbau import schreibe
from collage import auswahl

if __name__ == "__main__":
    schreibe(HIER, {})
    with open(HIER + "/szenen.js", "a", encoding="utf-8") as fh:
        fh.write(auswahl(["kaiser", "oma", "helm", "strohhut", "ball", "schrank", "karo"], ["mittel"]))
