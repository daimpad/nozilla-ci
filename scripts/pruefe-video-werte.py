#!/usr/bin/env python3
"""Prüft, dass VIDEO.json dieselben Werte nennt wie VIDEO.md.

VIDEO.md ist maßgeblich. VIDEO.json ist dieselbe Festlegung als Daten für
Remotion und andere Programme. Ändert sich ein Wert, ändern sich beide.
"""
import json
import sys
from pathlib import Path

wurzel = Path(__file__).resolve().parent.parent
md = (wurzel / "VIDEO.md").read_text(encoding="utf-8")
w = json.loads((wurzel / "VIDEO.json").read_text(encoding="utf-8"))
s = w["schrift"]


def komma(x):
    return str(x).replace(".", ",")


erwartet = {
    "Format": f"{w['format']['breite']} × {w['format']['hoehe']}, {w['format']['fps']} fps",
    "Lautheit": f"−{abs(w['format']['lufs'])} LUFS, höchstens −{abs(w['format']['spitzeDbtp'])} dBTP",
    "Maßstab": f"Maßstab {w['format']['massstab']}",
    "Sicherheitsrand": f"Sicherheitsrand {w['raender']['sicherheitsrand']} px",
    "Freizone": f"({w['raender']['untertitelFreizone']} px)",
    "Papier": f"`{w['farben']['papier']}`",
    "Weiß": f"`{w['farben']['weiss']}`",
    "Tinte": f"`{w['farben']['tinte']}`",
    "Grün": f"`{w['farben']['gruen']}`",
    "Gedämpft": "66 % Deckkraft",
    "Linien": f"Linien {w['linien']['regel']} px (Regel) und\n  {w['linien']['kante']} px (Kante)",
    "Haarlinie": f"Haarlinie {komma(w['linien']['haar'])} px",
    "Umriss": f"Umriss der Figur {komma(w['linien']['umriss'])} px",
    "Nicht verdoppelt": "Strichstärken nicht" if not w["linien"]["verdoppelt"] else "Strichstärken verdoppelt",
    "Raster": f"über {w['raster']['tinteBisPx']} px im Bild tragen das\n  Punktraster (Abstand {w['raster']['abstand']} px, Punkt {komma(w['raster']['punkt'])} px",
    "Figur": f"Hausfigur im Maß {komma(w['figur']['mass'])}",
    "Schatten": f"{w['schatten']['versatz']} px nach rechts unten",
    "Titel": f"| {s['titel']['minPx']}–{s['titel']['maxPx']} px |",
    "Zwischentitel": f"| {s['zwischentitel']['px']} px |",
    "Text": f"Zeilenabstand {str(s['text']['zeilenabstand']).replace('.', ',')} | {s['text']['px']} px |",
    "Bezeichnung": f"Sperrung {str(s['bezeichnung']['sperrungEm']).replace('.', ',')} em | {s['bezeichnung']['px']} px |",
    "Untertitel": f"| {s['untertitel']['px']} px |",
    "Untertitelzeilen": f"{s['untertitel']['zeichenJeZeile']} Zeichen",
    "Kurve": f"`{w['bewegung']['kurve']}`",
    "Dauer": f"{w['bewegung']['minMs']}–{w['bewegung']['maxMs']} ms",
}
fehlt = [f"{k}: „{v}“" for k, v in erwartet.items() if v not in md]
if round(int(w["farben"]["gedaempftHex"][-2:], 16) / 255, 2) != 0.66:
    fehlt.append("gedaempftHex entspricht nicht 66 %")
if fehlt:
    print("VIDEO.json passt nicht zu VIDEO.md:\n  " + "\n  ".join(fehlt))
    sys.exit(1)
print(f"✓ VIDEO.json passt zu VIDEO.md ({len(erwartet)} Werte)")
