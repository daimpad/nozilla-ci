"""Köpfe für Paket 53 (Papier mit Armen und Beinen).  Aufruf: python3 pakete/p53/quelle.py
Papier und Personen zeichnet effekte.js mit blattwesen() und MENSCH, hier stehen nur die Merkmale der Köpfe."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER + "/../../kern")
from koepfe import koepfe
koepfe(HIER, {"dutt": ("dutt",), "bart": ("vollbart",), "brille": ("runde-brille",)})
