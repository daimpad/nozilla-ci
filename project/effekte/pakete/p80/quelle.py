"""Köpfe und Hund für Paket 80 (Tore, Fäden, Türen, Züge). Die Szenen und die Figur (kern/mensch.js) zeichnet effekte.js."""
import math, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from hund import hund
from szenenbau import schreibe
from koepfe import koepfe

if __name__ == "__main__":
    # Der Hund läuft in zwölf Bildern je Durchlauf, steht mit fünf Stellungen des Schwanzes
    bild = {}
    for i in range(12):
        bild[f"rennt-{i}"] = hund("froh", (i / 12, "galopp"), 10 * math.sin(i / 6 * math.pi))
        bild[f"traegt-{i}"] = hund("offen", (i / 12, "trab"), 5 * math.sin(i / 3 * math.pi), .95)
    for i, a in enumerate((-16, -8, 0, 8, 16)):
        bild[f"steht-{i}"] = hund("offen", None, a); bild[f"froh-{i}"] = hund("froh", None, a); bild[f"haelt-{i}"] = hund("offen", None, a, .95)
    schreibe(HIER, {}, teile={"p80-" + k: v for k, v in bild.items()})
    koepfe(HIER, {n: (n,) for n in ("dutt", "halbglatze", "runde-brille", "zwei-knoten", "locken-kurz", "lang-mittelscheitel", "zerzaust", "bob-mit-pony", "vollbart", "tolle", "fedora", "pferdeschwanz", "schnauzer")})
