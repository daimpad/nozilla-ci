#!/usr/bin/env python3
"""Prüfung eines fertigen Erklärvideos nach VIDEO.md.

Aufruf:
    python3 scripts/pruefe-video.py <video.mp4> [--woerter w.json] [--klaenge k.json] [--regung r.json]
                                    [--bericht bericht.md] [--zeitleiste bild.png] [--profil profil.json]
    python3 scripts/pruefe-video.py --selbsttest

Gemessen wird am fertigen Video (MP4) selbst. Gelesen wird nur; geschrieben
werden allein Bericht und Zeitleiste, wenn sie verlangt sind. Der Rückgabewert
ist 1, wenn es Fehler gibt. Mit --profil gelten die vier Farben eines anderen CI. Braucht ffmpeg und ffprobe, numpy und Pillow.

Fehler (verstößt sicher gegen VIDEO.md):
  format       1920 × 1080, 30 fps, H.264 und AAC (Abschnitt 2)
  lautheit     −14 LUFS ± 1, Spitze höchstens −1 dBTP (Abschnitt 2)
  farbe        Farben außer Papier, Weiß, Tinte, Grün und ihren Kantenmischungen (3)
  zwischenton  Mischfarben als Fläche: Grau, Verlauf, Unschärfe, Transparenz (3)
  deckkraft    Zwischentöne, die nur während einer Bewegung auftreten: Überblendung (6)
  gruen        mehr als eine grüne Stelle im Bild (3); was nur ein Strich trennt, etwa ein Zeichen
               auf dem Marker, ist eine Stelle
  klang        ein Klang samt Ausklang reicht in ein Wort (6; braucht --woerter und --klaenge)
  blitz        ein Viertel des Bildes oder mehr blitzt öfter als dreimal in der Sekunde (EFFEKTE.md): Das kann Anfälle
               auslösen. Ein Blitz ist hin und zurück; gemessen wird die relative Leuchtdichte, auch in Spezialeffekten
  untertitel   Untertitel im Bild: Sie liegen als Datei neben dem Film (2, entschieden am 18. 12. 2026);
               erkannt wird ein weißer Kasten mit Schrift, mittig in der Untertitelzone, ohne Kante

Hinweise (bitte ansehen, kann mit einer Entscheidung der Serie bestehen):
  blitz        ein Viertel des Bildes oder mehr wechselt öfter als dreimal in der Sekunde zwischen Hell und Dunkel
               (EFFEKTE.md), blitzt aber noch nicht über der Grenze des Fehlers
  dauer        Bewegung kürzer als 400 oder länger als 600 ms, Fahrt nicht 1000 ms (6);
               die Hausfigur darf länger (Posenfolgen)
  nacheinander die nächste Bewegung beginnt, bevor die vorige steht (6)
  standbild    weniger Stand vor einem Schnitt als das Standbild am Ende einer Szene (1,1 s, Abschnitt 6;
               das Bild, in dem die letzte Bewegung ankommt, zählt mit)
  tinte        Tinte über 8 % des Bildes (4)
  ruhe         länger als 4 s ohne jede Änderung im Bild (6); Lidschlag und Regung zählen als Leben
  freizone     etwas zu lesen im unteren Fünftel, das kein Untertitel ist (2): Blatt, Bezeichnung, Zeile;
               ein Ort darf bis an den Bildrand laufen
  rand         etwas zu lesen im Sicherheitsrand (2), ein Ort darf hinein

Beilagen (JSON, Zeiten in Sekunden des fertigen Videos):
  --woerter  [{"text": "Daten", "start": 0.6, "end": 1.01}, …] aus der Vertonung
  --klaenge  [{"klang": "comm_keypoint", "start": 6.87, "ausklang_s": 0.54}, …];
             ausklang_s ist die Zeit, bis der Klang 30 dB leiser ist als beim
             Einsatz (Klangbibliothek der Serien).
  --regung   [{"start": 2.4, "ende": 3.1, "kasten": [x0, y0, x1, y1]}, …]: wo sich Fabelwesen und
             Tiere im Stand regen oder Dinge im Hintergrund leben (VIDEO.md Abschnitt 6, Ausnahmen
             „Regung im Stand“ und „Leben im Hintergrund“: Geräte in Schlägen, Wind in Böen), Kasten in
             Bildpunkten des Films. Die Bewegungsmessung spart den Kasten in dieser Zeit aus (und
             REGUNG_NACHLAUF Bilder danach, solange der Kodierer nachbessert); was sich sonst darin
             bewegt, misst sie dann nicht. Auch die Bilddatei einer Szene von build-kamera.py
             (<szene>.bilder.json, Feld „regung“ in Bildern ab ihrem Beginn) geht.
             Ein Eintrag mit "art": "effekt" ist ein Spezialeffekt (EFFEKTE.md), der die Bildregeln mit
             Absicht bricht: In dieser Zeit zählt nichts, was im Bild steht oder sich bewegt. Nur auf Blitze
             wird auch darin geprüft.

Gemessen wird auf halber Auflösung mit nächstem Nachbarn, damit keine
Mischfarben entstehen. Das Ende der Hauskurve bewegt weniger als einen
Bildpunkt: Eine Bewegung von 500 ms misst 13 bis 15 Bilder. Was über der
Untertitelzone beginnt und in ihr ausläuft (die Trennlinie des geteilten
Bildes), endet erst dort. Nach einer Fahrt, auch dem Blatt der Rückblende,
zählt das dünne Nachbessern des Kodierers nicht zur Fahrt. Was aus einem
Punkt wächst (eine Blase), darf bis 3 Bilder nach der Bewegung einsetzen,
zu der es gehört.
"""
from __future__ import annotations

import argparse
import json
import math
import re
import statistics
import subprocess
import sys
from collections import deque
from dataclasses import dataclass
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
WERTE = json.loads((WURZEL / "VIDEO.json").read_text(encoding="utf-8"))
FMT, RAENDER, BEW, ABLAUF = WERTE["format"], WERTE["raender"], WERTE["bewegung"], WERTE["ablauf"]

BREITE, HOEHE, FPS = FMT["breite"], FMT["hoehe"], FMT["fps"]
LUFS, SPITZE = FMT["lufs"], FMT["spitzeDbtp"]
DAUER = (round(BEW["minMs"] * FPS / 1000), round(BEW["maxMs"] * FPS / 1000))   # 12–18 Bilder
FAHRT = round(ABLAUF["fahrtMs"] * FPS / 1000)                                  # 30 Bilder

# ------------------------------------------------------------ Messschwellen
LUFS_TOLERANZ = 1.0          # LU um den Zielwert
S = 2                        # Verkleinerung beim Messen
W, H = BREITE // S, HOEHE // S
ZONE = H - RAENDER["untertitelFreizone"] // S   # erste Zeile der Untertitelzone
RAND = RAENDER["sicherheitsrand"] // S
AENDERUNG = 16               # Unterschied je Kanal, ab dem ein Bildpunkt sich ändert; Überblendung in 500 ms: 17 je Bild
BEWEGT_AB = 8                # geänderte Bildpunkte, ab denen ein Bild bewegt ist
LUECKE = 2                   # Bilder ohne Änderung, die eine Bewegung nicht trennen (Ende der Hauskurve)
REGUNG_NACHLAUF = LUECKE     # Bilder nach einer Regung im Stand, die die Messung noch ausspart
ZELLE = 8                    # Raster für Stellen und Teilbewegungen (halbe Auflösung)
ZELLE_AB = 4                 # geänderte Bildpunkte, ab denen eine Zelle zählt; der Kodierer bessert nach einem Schnitt vereinzelt nach
EINSATZ_AB = 0.2             # Anteil der stärksten Änderung, ab dem eine Teilbewegung begonnen hat
SCHNITT_ZELLEN = 0.05        # Schnitt: so viel des Rasters ändert sich in einem Bild
FAHRT_ZELLEN = 0.3           # Fahrt: so viel des Rasters ändert sich …
FAHRT_INHALT = 0.8           # … und so viel des Bildinhalts bewegt sich
MESS_TOLERANZ = 3            # Bilder, die das Ende der Hauskurve unter einem Bildpunkt bleibt
NACHBESSERN = 0.01           # Anteil der stärksten Änderung einer Bewegung, unter dem dünne Änderungen an ihrem Ende nur
                             # Nachbessern des Kodierers sind (gemessen nach einer Fahrt an einem Ort: 0,3 %, 5 Bilder lang)
KURZ_AB = DAUER[0] - 2       # kürzer gilt erst darunter (400 ms auf der Hauskurve misst 10–12)
KURZ_ZELLEN = 40             # erst ab dieser Größe ist das Ende der Kurve sichtbar
RUHE_VOR_SCHNITT = ABLAUF["standbildAmEndeBilder"]   # 33 Bilder: Standbild am Ende einer Szene (VIDEO.md, Abschnitt 6)
MISCH_FLAECHE = 1500         # Bildpunkte Zwischenton nach dem Ausdünnen um 2, ab denen eine Fläche zählt
FREMD_AB = 200               # Bildpunkte fremder Farbe nach dem Ausdünnen um 1
GRUEN_MIN = 30               # Bildpunkte einer grünen Stelle
STRICH_FELDER = 2            # leere Felder (4 Bildpunkte), über die eine grüne Stelle zusammenhängt: Strich eines Zeichens
TINTE_HOECHSTENS = 0.08      # VIDEO.md 4
ZONE_AB, RAND_AB = 0.01, 0.02  # Anteil Inhalt in Freizone und Rand
UNTERTITEL_MITTE = 24        # so weit (halbe Auflösung) darf die Mitte eines Untertitels neben der Bildmitte liegen
UNTERTITEL_SCHRIFT = 20      # Bildpunkte Tinte, ab denen ein weißer Kasten Schrift trägt
KANTE_WAAGERECHT = 50        # Bildpunkte Tinte in einer Zeile, ab denen sie die Kante eines Blatts ist: Die Isometrie
                             # der Orte kennt keine waagerechten Linien
RUHE_AENDERUNG = 64          # Unterschied je Kanal, ab dem sich etwas regt: Der Kodierer bessert an ruhigen Kanten darunter nach
RUHE_HOECHSTENS = ABLAUF["ruheHoechstensS"]   # s ohne Änderung im Bild (VIDEO.md, Abschnitt 6)
BLITZ_FELD = 4               # Feld (halbe Auflösung), über das die Leuchtdichte gemittelt wird: Feine Muster zählen nicht als Blitz
BLITZ_FLAECHE = 0.25         # Anteil des Bildes, ab dem ein Wechsel zählt (wie in den Grenzwerten des Fernsehens, ITU-R BT.1702)
BLITZ_HUB = 0.1              # Unterschied der relativen Leuchtdichte, ab dem ein Feld wechselt …
BLITZ_DUNKEL = 0.8           # … und so hell ist sein dunklerer Zustand höchstens (beides WCAG 2.3.1)
BLITZ_BILDER = 5             # so viele Bilder darf ein Wechsel dauern; länger ist ein Übergang und kein Blitz
BLITZ_WECHSEL = 3            # so oft darf das Bild in einer Sekunde wechseln (EFFEKTE.md), darüber ein Hinweis
BLITZE = 3                   # so oft darf es blitzen (hin und zurück, WCAG 2.3.1), darüber ein Fehler
MINDEST_BILDER = 3           # so lange muss ein Zustand bestehen, damit er zählt (Tinte, Rand: 15)

FARBEN = [(255, 254, 229), (255, 255, 255), (0, 0, 0), (0, 255, 156)]   # Papier, Weiß, Tinte, Grün
PAARE = [(0, 2), (1, 2), (3, 2), (3, 1), (3, 0), (0, 1)]                  # erlaubte Kantenmischungen
REIN_BIS, MISCH_BIS = 30, 34
K_PAPIER, K_WEISS, K_TINTE, K_GRUEN, K_MISCH, K_FREMD = range(6)


def zahl(x: float | None, stellen: int = 1) -> str:
    """Deutsche Schreibweise: Komma, echtes Minus; stiller Ton hat −∞, ohne Messwert steht ein Strich."""
    if x is None:
        return "–"
    if math.isinf(x):
        return "−∞" if x < 0 else "∞"
    return f"{x:.{stellen}f}".replace(".", ",").replace("-", "−")


def anteil(x: float) -> str:
    return f"{x * 100:.0f}\u00a0%"


@dataclass
class Befund:
    art: str          # "Fehler" oder "Hinweis"
    pruefung: str
    bild: int | None  # erstes Bild der Stelle, None für das ganze Video
    text: str

    @property
    def zeit(self) -> str:
        if self.bild is None:
            return ""
        s = self.bild / FPS
        return f"{int(s // 60)}:{s % 60:04.1f}".replace(".", ",")


# ------------------------------------------------------------ Lesen

def farbtafel():
    """Klasse jeder Farbe auf 5 Bit je Kanal: rein (0–3), Mischung zweier CI-Farben (4), fremd (5)."""
    import numpy as np

    q = np.arange(32, dtype=np.float32) * 8 + 4
    r, g, b = np.meshgrid(q, q, q, indexing="ij")
    x = np.stack([r, g, b], -1).reshape(-1, 3)
    p = np.array(FARBEN, np.float32)
    d = np.linalg.norm(x[:, None, :] - p[None], axis=2)
    klasse = np.where(d.min(1) < REIN_BIS, d.argmin(1), K_FREMD)
    abstand = np.full(len(x), 1e9, np.float32)
    for a, b_ in PAARE:
        v = p[b_] - p[a]
        t = np.clip(((x - p[a]) @ v) / (v @ v), 0, 1)
        abstand = np.minimum(abstand, np.linalg.norm(x - (p[a] + t[:, None] * v), axis=1))
    return np.where((klasse == K_FREMD) & (abstand < MISCH_BIS), K_MISCH, klasse).astype(np.uint8)


def ausduennen(m, r: int):
    """Erosion mit einem Quadrat der Kante 2r+1."""
    for _ in range(r):
        e = m.copy()
        e[1:, :] &= m[:-1, :]
        e[:-1, :] &= m[1:, :]
        e[:, 1:] &= m[:, :-1]
        e[:, :-1] &= m[:, 1:]
        m = e
    return m


def raster(m, zelle: int):
    h, w = m.shape
    return m[: h // zelle * zelle, : w // zelle * zelle].reshape(h // zelle, zelle, w // zelle, zelle).sum(axis=(1, 3))


def stellen(maske, mindest: int) -> int:
    """Anzahl zusammenhängender Stellen (8er-Nachbarschaft auf einem Raster von 4 Bildpunkten).

    Was nur ein Strich trennt, ist eine Stelle: Die Felder werden für den Zusammenhang um eines erweitert, so
    verbinden sich Stellen über bis zu zwei leere Felder (STRICH_FELDER, im Bild 16 bis 22 Bildpunkte). Sonst
    zählte das Grün eines Markers, das ein Zeichen wie „e“ umschließt, während der Marker wächst, als zweite Stelle.
    """
    import numpy as np

    grob = raster(maske, 4)
    weit = grob > 0
    for _ in range(STRICH_FELDER // 2):
        w = weit.copy()
        w[1:] |= weit[:-1]
        w[:-1] |= weit[1:]
        w[:, 1:] |= weit[:, :-1]
        w[:, :-1] |= weit[:, 1:]
        w[1:, 1:] |= weit[:-1, :-1]
        w[1:, :-1] |= weit[:-1, 1:]
        w[:-1, 1:] |= weit[1:, :-1]
        w[:-1, :-1] |= weit[1:, 1:]
        weit = w
    gesehen = np.zeros(grob.shape, bool)
    n = 0
    for y, x in zip(*np.nonzero(grob)):
        if gesehen[y, x]:
            continue
        q, summe = deque([(y, x)]), 0
        gesehen[y, x] = True
        while q:
            cy, cx = q.popleft()
            summe += int(grob[cy, cx])
            for ny in (cy - 1, cy, cy + 1):
                for nx in (cx - 1, cx, cx + 1):
                    if 0 <= ny < grob.shape[0] and 0 <= nx < grob.shape[1] and weit[ny, nx] and not gesehen[ny, nx]:
                        gesehen[ny, nx] = True
                        q.append((ny, nx))
        n += summe >= mindest
    return n


def waagerechte_kante(k) -> bool:
    """Liegt in der Fläche eine waagerechte Linie aus Tinte (Kante eines Blatts oder einer Bezeichnung)?"""
    import numpy as np

    n = KANTE_WAAGERECHT
    if k.shape[1] < n or k.shape[0] == 0:
        return False
    summe = np.cumsum(np.pad((k == K_TINTE).astype(np.int32), ((0, 0), (1, 0))), axis=1)
    return bool((summe[:, n:] - summe[:, :-n] == n).any())


def untertitelkasten(zone):
    """Untertitel in der Untertitelzone als (x0, x1, y0, y1) oder None.

    Ein Untertitel ist der längste weiße Streifen, mittig im Bild, mit Schrift darin und ohne Kante aus Tinte
    links und rechts. Ein Blatt, das in die Zone ragt, hat eine Kante und ist kein Untertitel (Hinweis freizone).
    Der Kasten ist ringsum weiß; das unterscheidet ihn von Dingen eines Orts, der in die Zone läuft.
    """
    weiss = zone == K_WEISS
    spalten = list(weiss.sum(0) > 6) + [False]
    best, start = (0, 0, 0), None
    for x, s in enumerate(spalten):
        if s and start is None:
            start = x
        elif not s and start is not None:
            best = max(best, (x - start, start, x))
            start = None
    if best[0] < 40:
        return None
    _, x0, x1 = best
    zeilen = [y for y in range(weiss.shape[0]) if weiss[y, x0:x1].mean() > 0.3]
    if not zeilen or abs((x0 + x1) / 2 - zone.shape[1] / 2) > UNTERTITEL_MITTE:
        return None
    y0, y1 = zeilen[0], zeilen[-1] + 1
    if (zone[y0:y1, x0:x1] == K_TINTE).sum() < UNTERTITEL_SCHRIFT:
        return None
    kante = [(zone[y0:y1, x] == K_TINTE).mean() for x in (x0 - 1, x1) if 0 <= x < zone.shape[1]]
    if kante and max(kante) > 0.5:
        return None
    ring = weiss[y0:y1, x0:x1]
    if min(ring[:2].mean(), ring[-2:].mean(), ring[:, :2].mean(), ring[:, -2:].mean()) < 0.8:
        return None
    return (x0, x1, y0, y1)


def einzelbilder(video: Path):
    import numpy as np

    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"scale={W}:{H}:flags=neighbor",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    n = W * H * 3
    while len(b := p.stdout.read(n)) == n:
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    p.stdout.close()
    p.wait()


def format_(video: Path) -> dict:
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)],
                                  capture_output=True, text=True, check=True).stdout)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    a = next((s for s in j["streams"] if s["codec_type"] == "audio"), None)
    zaehler, nenner = v["r_frame_rate"].split("/")
    return {"breite": v["width"], "hoehe": v["height"], "fps": round(int(zaehler) / int(nenner), 3),
            "video": v["codec_name"], "ton": a["codec_name"] if a else None,
            "dauer_s": round(float(j["format"]["duration"]), 2)}


def lautheit(video: Path) -> dict:
    log = subprocess.run(["ffmpeg", "-nostats", "-v", "verbose", "-i", str(video), "-map", "0:a:0", "-af",
                          "ebur128=peak=true:framelog=verbose", "-f", "null", "-"], capture_output=True, text=True).stderr
    kurz = [(float(t), float(s)) for t, s in re.findall(r"t:\s*([\d.]+)\s+TARGET.*?S:\s*(-?[\d.]+)", log)]
    summe = log[log.rfind("Summary:"):]
    wert = lambda muster: float(m.group(1)) if (m := re.search(muster, summe)) else None
    # stiller Ton: Spitze −inf
    return {"lufs": wert(r"I:\s*(-?[\d.]+) LUFS"), "lra": wert(r"LRA:\s*(-?[\d.]+) LU"),
            "spitze_dbtp": wert(r"Peak:\s*(-?(?:[\d.]+|inf)) dBFS"), "kurz": kurz[::5]}


def regung_masken(regung) -> list[tuple[int, int, slice, slice]]:
    """Kästen der Regung im Stand als (erstes, letztes Bild, Zeilen, Spalten) auf halber Auflösung.

    Die Änderung in Bild j ist die gegen Bild j − 1: Eine Regung von Bild a bis b (ausschließlich) ändert
    die Bilder a bis b, dazu bessert der Kodierer REGUNG_NACHLAUF Bilder nach."""
    if not regung:
        return []
    if isinstance(regung, dict):                       # <szene>.bilder.json von build-kamera.py
        fps = regung.get("fps", FPS)
        regung = [{"start": x["von"] / fps, "ende": x["bis"] / fps, "kasten": x["kasten"], "art": x.get("art")}
                  for x in regung.get("regung", [])]
    aus = []
    for x in regung:
        x0, y0, x1, y1 = (int(round(float(v))) for v in x["kasten"])
        aus.append((round(float(x["start"]) * FPS), round(float(x["ende"]) * FPS) + REGUNG_NACHLAUF,
                    slice(max(0, y0 // S), -(-y1 // S)), slice(max(0, x0 // S), -(-x1 // S))))
    return aus


def effekt_zeiten(regung) -> list[tuple[int, int]]:
    """Spezialeffekte (EFFEKTE.md) als (erstes Bild, Bild danach); der Kodierer trägt REGUNG_NACHLAUF Bilder nach."""
    if not regung:
        return []
    if isinstance(regung, dict):
        fps = regung.get("fps", FPS)
        regung = [{"start": x["von"] / fps, "ende": x["bis"] / fps, "art": x.get("art")} for x in regung.get("regung", [])]
    return [(round(float(x["start"]) * FPS), round(float(x["ende"]) * FPS) + REGUNG_NACHLAUF)
            for x in regung if x.get("art") == "effekt"]


def leuchtdichte_tafel():
    """Relative Leuchtdichte je Kanalwert (sRGB, WCAG), Zeilen für Rot, Grün und Blau."""
    import numpy as np

    c = np.arange(256) / 255
    linear = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return (np.array([[0.2126], [0.7152], [0.0722]]) * linear).astype(np.float32)


def leuchtdichte(f, tafel):
    """Relative Leuchtdichte eines Bildes, gemittelt über Felder von BLITZ_FELD Bildpunkten."""
    y = tafel[0][f[..., 0]] + tafel[1][f[..., 1]] + tafel[2][f[..., 2]]
    h, w = y.shape[0] // BLITZ_FELD, y.shape[1] // BLITZ_FELD
    return y[:h * BLITZ_FELD, :w * BLITZ_FELD].reshape(h, BLITZ_FELD, w, BLITZ_FELD).mean((1, 3))


def helligkeitswechsel(letzte, jetzt) -> int:
    """1, wenn ein großer Teil des Bildes gegenüber einem der letzten Bilder heller ist, −1, wenn dunkler, sonst 0. Was sich
    nur verschiebt, hellt so viel auf, wie es abdunkelt, und zählt nicht."""
    import numpy as np

    for davor in reversed(letzte):
        hub = jetzt - davor
        zaehlt = np.minimum(jetzt, davor) < BLITZ_DUNKEL
        hell, dunkel = float(((hub >= BLITZ_HUB) & zaehlt).mean()), float(((hub <= -BLITZ_HUB) & zaehlt).mean())
        if max(hell, dunkel) >= BLITZ_FLAECHE and max(hell, dunkel) >= 2 * min(hell, dunkel):
            return 1 if hell > dunkel else -1
    return 0


def blitze(richtungen) -> list[tuple[int, int, int]]:
    """Stellen, an denen das Bild öfter als BLITZ_WECHSEL-mal in einer Sekunde zwischen Hell und Dunkel wechselt, als
    (erstes Bild, letztes Bild, höchste Zahl der Wechsel in einer Sekunde)."""
    wechsel, zuletzt = [], 0
    for j, x in enumerate(richtungen):
        if x and x != zuletzt:
            wechsel.append(j)
            zuletzt = x
    aus = []
    for i, a in enumerate(wechsel):
        drin = [b for b in wechsel[i:] if b - a < FPS]
        if len(drin) <= BLITZ_WECHSEL:
            continue
        if aus and a <= aus[-1][1]:
            aus[-1] = (aus[-1][0], max(aus[-1][1], drin[-1]), max(aus[-1][2], len(drin)))
        else:
            aus.append((a, drin[-1], len(drin)))
    return aus


def messen(video: Path, regung=None) -> dict:
    """Messreihen je Bild; Kästen der Regung im Stand (regung_masken) zählen nicht als Änderung,
    ein Spezialeffekt (effekt_zeiten) zählt nur für die Blitze."""
    import numpy as np

    masken, effekte = regung_masken(regung), effekt_zeiten(regung)
    tafel = farbtafel()
    reihen = {k: [] for k in ("geaendert", "geaendert_dick", "geaendert_zone", "misch", "fremd", "gruen_stellen",
                              "tinte", "zone_inhalt", "untertitel", "rand", "regt_sich", "blitz")}
    zellen, dick, inhalt, zellen_zone = [], [], [], []
    vorher = None
    hell_tafel, letzte = leuchtdichte_tafel(), deque(maxlen=BLITZ_BILDER)
    for j, f in enumerate(einzelbilder(video)):
        hell = leuchtdichte(f, hell_tafel)
        reihen["blitz"].append(helligkeitswechsel(letzte, hell))
        letzte.append(hell)
        q = f >> 3
        k = tafel[(q[..., 0].astype(np.int32) << 10) | (q[..., 1].astype(np.int32) << 5) | q[..., 2]]
        haupt, zone = k[:ZONE], k[ZONE:]
        g = haupt == K_GRUEN
        reihen["misch"].append(int(ausduennen(haupt == K_MISCH, 2).sum()))
        reihen["fremd"].append(int(ausduennen(haupt == K_FREMD, 1).sum()))
        reihen["gruen_stellen"].append(stellen(g, GRUEN_MIN) if g.sum() >= GRUEN_MIN else 0)
        reihen["tinte"].append(float((haupt == K_TINTE).mean()))
        frei = zone != K_PAPIER
        if kasten := untertitelkasten(zone):
            x0, x1, y0, y1 = kasten
            frei[max(0, y0 - 4):y1 + 4, max(0, x0 - 4):x1 + 4] = False
        reihen["untertitel"].append(1 if kasten else 0)
        # Ein Ort läuft aus dem Bild darüber in die Zone; zu lesen ist, was eine waagerechte Kante hat
        # oder ganz in der Zone steht.
        ort = (frei[0] & (haupt[-1] != K_PAPIER)).any() and not waagerechte_kante(np.where(frei, zone, K_PAPIER))
        reihen["zone_inhalt"].append(0.0 if ort else float(frei.mean()))
        rand = (haupt[:RAND] != K_PAPIER).sum() + (haupt[RAND:, :RAND] != K_PAPIER).sum() + (haupt[RAND:, -RAND:] != K_PAPIER).sum()
        aussen = (haupt[0] != K_PAPIER).any() or (haupt[:, [0, -1]] != K_PAPIER).any()
        ort = aussen and not any(waagerechte_kante(x) for x in (haupt[:RAND], haupt[RAND:, :RAND], haupt[RAND:, -RAND:]))
        reihen["rand"].append(0.0 if ort else float(rand / (RAND * W + 2 * (ZONE - RAND) * RAND)))
        if any(a <= j < b for a, b in effekte):
            for k_ in ("misch", "fremd", "gruen_stellen", "tinte", "zone_inhalt", "untertitel", "rand"):
                reihen[k_][-1] = 0
        inhalt.append(np.packbits(raster(haupt != K_PAPIER, ZELLE) >= ZELLE_AB))
        if vorher is None:
            for k in ("geaendert", "geaendert_dick", "geaendert_zone", "regt_sich"):
                reihen[k].append(0)
            zellen.append(np.zeros((0, 2), int))
            dick.append(np.zeros((0, 2), int))
            zellen_zone.append(np.zeros((0, 2), int))
        else:
            unterschied = np.abs(f.astype(np.int16) - vorher.astype(np.int16)).max(2)
            reihen["regt_sich"].append(int((unterschied > RUHE_AENDERUNG).sum()))
            d = unterschied > AENDERUNG
            for a, b, zeilen, spalten in masken:
                if a <= j <= b:
                    d[zeilen, spalten] = False
            d2 = np.zeros_like(d[:ZONE])           # nur Änderungen, die mindestens 2 × 2 Bildpunkte decken
            d2[:-1, :-1] = d[:ZONE - 1, :-1] & d[1:ZONE, :-1] & d[:ZONE - 1, 1:] & d[1:ZONE, 1:]
            reihen["geaendert"].append(int(d[:ZONE].sum()))
            reihen["geaendert_dick"].append(int(d2.sum()))
            zellen.append(np.argwhere(raster(d[:ZONE], ZELLE) >= ZELLE_AB))
            dick.append(np.argwhere(raster(d2, ZELLE) > 0))
            # Die Untertitelzone zählt nur für die Dauer einer Bewegung, die in sie hineinläuft (Trennlinie, Ort bis
            # zum Bildrand); ihre Zellen liegen im Raster unter denen des Bildes darüber.
            reihen["geaendert_zone"].append(int(d[ZONE:].sum()))
            zellen_zone.append(np.argwhere(raster(d[ZONE:], ZELLE) >= ZELLE_AB) + [ZONE // ZELLE, 0])
        vorher = f
    return {"reihen": reihen, "zellen": zellen, "dick": dick, "inhalt": inhalt, "zellen_zone": zellen_zone}


# ------------------------------------------------------------ Auswerten

def laeufe(werte, ab, luecke=0):
    """Läufe von Bildern über der Schwelle als (von, bis); Lücken bis `luecke` werden überbrückt."""
    aus, start, letzte = [], None, None
    for i, v in enumerate(werte):
        if v > ab:
            if start is None:
                start = i
            elif i - letzte > luecke + 1:
                aus.append((start, letzte + 1))
                start = i
            letzte = i
    if start is not None:
        aus.append((start, letzte + 1))
    return aus


def teilbewegungen(zellen, dick, a, b):
    """Getrennte Bereiche einer Bewegung mit Einsatz, Ende und Größe.

    Ein Bereich zählt nur, wenn sich dort irgendwann mehr als eine Linie ändert: Der Kodierer lässt
    einzelne Kantenzeilen flackern, eine Bewegung ändert flächig.
    """
    alle, flaechig = {}, set()
    for i in range(a, b):
        for y, x in zellen[i]:
            alle.setdefault((int(y), int(x)), []).append(i)
        flaechig.update((int(y), int(x)) for y, x in dick[i])
    gesehen, aus = set(), []
    for start in alle:
        if start in gesehen:
            continue
        q, teil = deque([start]), []
        gesehen.add(start)
        while q:
            c = q.popleft()
            teil.append(c)
            for dy in range(-2, 3):          # zwei Zellen Abstand gehören noch zusammen
                for dx in range(-2, 3):
                    n = (c[0] + dy, c[1] + dx)
                    if n in alle and n not in gesehen:
                        gesehen.add(n)
                        q.append(n)
        if len(teil) < 3 or not flaechig.intersection(teil):
            continue
        je_bild = {}
        for c in teil:
            for i in alle[c]:
                je_bild[i] = je_bild.get(i, 0) + 1
        spitze = max(je_bild.values())
        einsatz = min(i for i, z in je_bild.items() if z >= EINSATZ_AB * spitze)
        aus.append({"von": einsatz, "bis": max(je_bild) + 1, "zellen": len(teil)})
    return sorted(aus, key=lambda t: t["von"])


def bewegungen(m: dict) -> list[dict]:
    """Bewegungen mit Art: schnitt (ein Bild, großflächig), wechsel (hart, klein), fahrt, bewegung."""
    import numpy as np

    r = m["reihen"]
    n = len(r["geaendert"])
    form = (ZONE // ZELLE, W // ZELLE)
    gesamt = form[0] * form[1]

    def bedeckt(a, b):
        return len({(int(y), int(x)) for i in range(a, b) for y, x in m["zellen"][i]}) / gesamt

    def inhaltsanteil(a, b):
        # nur der Inhalt vor der Bewegung: Was erst erscheint (ein großes Blatt öffnet sich), ist keine Fahrt
        zelle = lambda i: np.unpackbits(m["inhalt"][i])[: gesamt].reshape(form).astype(bool)
        inh = zelle(max(0, a - 1))
        bew = np.zeros(form, bool)
        for i in range(a, b):
            if len(m["zellen"][i]):
                bew[tuple(m["zellen"][i].T)] = True
        return (bew & inh).sum() / max(1, inh.sum())

    # Was über der Untertitelzone beginnt und in ihr ausläuft (die Trennlinie des geteilten Bildes, die Hälfte, die
    # sich bis zum Bildrand öffnet), endet erst dort. Was sich nur in der Zone ändert, zählt nicht.
    zone = r.get("geaendert_zone") or [0] * n
    zellen = [np.concatenate([z, u]) if len(u) else z for z, u in zip(m["zellen"], m["zellen_zone"])] \
        if m.get("zellen_zone") else m["zellen"]
    aus = []
    offen = deque(laeufe(r["geaendert"], BEWEGT_AB, LUECKE))
    while offen:
        a, b = offen.popleft()
        if max(r["geaendert_dick"][a:b]) < BEWEGT_AB:
            continue                                # nur flackernde Kanten
        while b < n and zone[b] > BEWEGT_AB:
            b += 1                                  # läuft in der Zone weiter
            while offen and offen[0][0] <= b:
                b = max(b, offen.popleft()[1])      # und geht in die nächste über
        werte = r["geaendert"][a:b]
        if b - a > 1 and bedeckt(a, a + 1) >= SCHNITT_ZELLEN and werte[0] > 4 * max(werte[1:3]):
            if sum(werte[1:]) >= 0.05 * werte[0]:
                offen.appendleft((a + 1, b))        # die Bewegung beginnt gleich nach dem Schnitt
            b = a + 1                               # sonst nur Nachbessern des Kodierers
        # Nach einer Fahrt (auch dem Blatt der Rückblende) bessert der Kodierer einige Bilder lang einzelne Kanten
        # nach: dünn und ein Bruchteil der Bewegung, kein Teil von ihr. Nur dort: Das Ende der Hauskurve einer
        # kleinen Bewegung ist ebenso dünn und gehört zu ihr.
        spitze, ende = max(r["geaendert"][a:b]), b
        while ende - a > 1 and r["geaendert_dick"][ende - 1] == 0 and r["geaendert"][ende - 1] + zone[ende - 1] < NACHBESSERN * spitze:
            ende -= 1
        if ende < b and ende - a >= 6 and bedeckt(a, ende) >= FAHRT_ZELLEN and inhaltsanteil(a, ende) >= FAHRT_INHALT:
            b = ende
        anteil = bedeckt(a, b)
        if b - a <= 2:
            art = "schnitt" if anteil >= SCHNITT_ZELLEN else "wechsel"
        elif b - a >= 6 and anteil >= FAHRT_ZELLEN and inhaltsanteil(a, b) >= FAHRT_INHALT:
            art = "fahrt"
        else:
            art = "bewegung"
        vorher, nachher = r["misch"][max(0, a - 1)], r["misch"][min(n - 1, b)]
        aus.append({"von": a, "bis": b, "art": art,
                    "teile": teilbewegungen(zellen, m["dick"], a, b) if art == "bewegung" else [],
                    "zwischenton": max(r["misch"][a:b]) - max(vorher, nachher)})
    return aus


def pruefe_format(fmt: dict, ton: dict | None) -> list[Befund]:
    b = []
    if (fmt["breite"], fmt["hoehe"]) != (BREITE, HOEHE):
        b.append(Befund("Fehler", "format", None, f"{fmt['breite']} × {fmt['hoehe']} statt {BREITE} × {HOEHE}"))
    if abs(fmt["fps"] - FPS) > 0.01:
        b.append(Befund("Fehler", "format", None, f"{fmt['fps']:g} fps statt {FPS}"))
    if fmt["video"] != "h264" or fmt["ton"] != "aac":
        b.append(Befund("Fehler", "format", None, f"{fmt['video']} und {fmt['ton']} statt H.264 und AAC"))
    if ton and ton["lufs"] is not None and abs(ton["lufs"] - LUFS) > LUFS_TOLERANZ:
        b.append(Befund("Fehler", "lautheit", None, f"{zahl(ton['lufs'])} LUFS statt {zahl(LUFS, 0)} (± 1)"))
    if ton and ton["spitze_dbtp"] is not None and ton["spitze_dbtp"] > SPITZE:
        b.append(Befund("Fehler", "lautheit", None, f"Spitze {zahl(ton['spitze_dbtp'])} dBTP über {zahl(SPITZE, 0)}"))
    return b


def pruefe_klang(woerter: list[dict], klaenge: list[dict]) -> list[Befund]:
    """Ein Klang setzt in einer Pause ein und ist 30 dB leiser, bevor das nächste Wort beginnt."""
    b = []
    for k in klaenge:
        name, start = k.get("klang", "?"), float(k["start"])
        ausklang = k.get("ausklang_s")
        if ausklang is None:
            b.append(Befund("Hinweis", "klang", round(start * FPS), f"{name}: Ausklang unbekannt, nur der Einsatz geprüft"))
        ende = start + float(ausklang or 0)
        for w in woerter:
            if start < float(w["end"]) and ende > float(w["start"]):
                wann = "setzt im Wort ein" if float(w["start"]) <= start else "klingt noch, wenn das Wort beginnt"
                b.append(Befund("Fehler", "klang", round(start * FPS),
                                f"{name} {wann} „{w['text']}“ ({zahl(float(w['start']), 2)} s)"))
                break
    return b


def auswerten(video: Path, woerter: list[dict] | None = None, klaenge: list[dict] | None = None, regung=None) -> dict:
    fmt = format_(video)
    ton = lautheit(video) if fmt["ton"] else None
    m = messen(video, regung)
    r = m["reihen"]
    bw = bewegungen(m)
    befunde = pruefe_format(fmt, ton)
    neu = lambda *x: befunde.append(Befund(*x))

    # Bewegungen
    ueberblendung = []
    for i, x in enumerate(bw):
        a, laenge = x["von"], x["bis"] - x["von"]
        if x["zwischenton"] > MISCH_FLAECHE:
            neu("Fehler", "deckkraft", a, f"Zwischentöne auf {x['zwischenton'] * S * S} Bildpunkten, solange sich etwas "
                f"bewegt: Überblendung oder Deckkraft")
            ueberblendung.append((a - LUECKE, x["bis"] + LUECKE))
        if x["art"] == "fahrt" and not FAHRT - MESS_TOLERANZ <= laenge <= FAHRT + 1:
            neu("Hinweis", "dauer", a, f"Fahrt {laenge} Bilder ({laenge * 1000 // FPS} ms) statt {FAHRT}")
        # Stand zählt ab dem Bild, in dem die letzte Bewegung ankommt: Wie build-kamera und Studio steht eine Bewegung ab
        # „ab“ nach 15 Bildern, die Szene endet 33 Bilder danach. Ist der letzte Schritt sichtbar, ändert sich dieses Bild noch.
        if x["art"] == "schnitt" and i > 0 and (ruhe := a - bw[i - 1]["bis"] + 1) < RUHE_VOR_SCHNITT:
            neu("Hinweis", "standbild", a, f"nur {ruhe} Bilder Stand vor dem Schnitt")
        if x["art"] != "bewegung":
            continue
        teile = [t for t in x["teile"] if t["bis"] - t["von"] >= 3]
        # Was aus einem Punkt wächst (eine Blase aus ihrer Spitze), ist erst nach einigen Bildern groß genug zum Messen
        zugleich = [(s, t) for j, s in enumerate(teile) for t in teile[j + 1:]
                    if t["von"] < s["bis"] - 1 and t["von"] - s["von"] > MESS_TOLERANZ]
        if zugleich:
            s, t = zugleich[0]
            neu("Hinweis", "nacheinander", t["von"], f"eine Bewegung beginnt {t['von'] - s['von']} Bilder nach der vorigen, "
                f"bevor diese steht")
        for t in teile or [{"von": a, "bis": x["bis"], "zellen": KURZ_ZELLEN}]:
            d = t["bis"] - t["von"]
            if d > DAUER[1] + 1:
                neu("Hinweis", "dauer", t["von"], f"Bewegung {d} Bilder ({d * 1000 // FPS} ms), länger als {BEW['maxMs']} ms")
            elif d < KURZ_AB and t["zellen"] >= KURZ_ZELLEN:
                neu("Hinweis", "dauer", t["von"], f"Bewegung {d} Bilder ({d * 1000 // FPS} ms), kürzer als {BEW['minMs']} ms")

    # Zustände, die eine Weile bestehen
    def zustand(werte, ab, art, pruefung, text, mindest=MINDEST_BILDER):
        for a, b in laeufe(werte, ab):
            if b - a >= mindest:
                neu(art, pruefung, a, text(max(werte[a:b]), (b - a) / FPS))

    s = zahl
    flaeche = [0 if any(v <= i < b for v, b in ueberblendung) else x for i, x in enumerate(r["misch"])]
    zustand(flaeche, MISCH_FLAECHE, "Fehler", "zwischenton",
            lambda v, d: f"Zwischentöne als Fläche ({v * S * S} Bildpunkte) für {s(d)} s: Grau, Verlauf, Unschärfe oder Transparenz")
    zustand(r["fremd"], FREMD_AB, "Fehler", "farbe", lambda v, d: f"fremde Farbe auf {v * S * S} Bildpunkten für {s(d)} s")
    zustand(r["gruen_stellen"], 1, "Fehler", "gruen", lambda v, d: f"{v} grüne Stellen zugleich für {s(d)} s")
    zustand(r["tinte"], TINTE_HOECHSTENS, "Hinweis", "tinte",
            lambda v, d: f"Tinte {anteil(v)} des Bildes für {s(d)} s (höchstens 8\u00a0%)", mindest=15)
    zustand(r["zone_inhalt"], ZONE_AB, "Hinweis", "freizone",
            lambda v, d: f"Bildinhalt in der Untertitelzone ({anteil(v)}) für {s(d)} s")
    zustand(r["rand"], RAND_AB, "Hinweis", "rand", lambda v, d: f"Bildinhalt im Sicherheitsrand ({anteil(v)}) für {s(d)} s", mindest=15)
    for a, b, n in blitze(r["blitz"]):
        zuviel = n > 2 * BLITZE
        neu("Fehler" if zuviel else "Hinweis", "blitz", a, f"Das Bild wechselt bis {s(b / FPS)} s bis zu {n}-mal in einer Sekunde "
            f"zwischen Hell und Dunkel (höchstens {BLITZ_WECHSEL}-mal)" + (": Blitzen kann Anfälle auslösen" if zuviel else ""))
    if im_bild := [(a, b) for a, b in laeufe(r["untertitel"], 0) if b - a >= MINDEST_BILDER]:
        dauer = sum(b - a for a, b in im_bild) / FPS
        neu("Fehler", "untertitel", im_bild[0][0], f"Untertitel im Bild ({len(im_bild)}-mal, zusammen {s(dauer)} s): "
            f"Untertitel gehören als Datei neben den Film (SRT, WebVTT), die Untertitelzone bleibt frei")

    regt = [-1] + [i for i, v in enumerate(r["regt_sich"]) if v >= BEWEGT_AB] + [len(r["regt_sich"])]
    laengste = max(b - a - 1 for a, b in zip(regt, regt[1:])) / FPS
    for a, b in zip(regt, regt[1:]):
        if (ruhe := (b - a - 1) / FPS) > RUHE_HOECHSTENS:
            neu("Hinweis", "ruhe", a + 1, f"{s(ruhe)} s ohne Änderung im Bild (höchstens {s(RUHE_HOECHSTENS, 0)} s)")

    takt = None
    if woerter:
        starts = sorted(round(float(w["start"]) * FPS) for w in woerter)
        versatz = [min(v) for x in bw if x["art"] not in ("schnitt", "wechsel")
                   if (v := [w - x["von"] for w in starts if -2 <= w - x["von"] <= 15])]
        takt = {"woerter": len(starts), "versatz": versatz}
        if klaenge:
            befunde += pruefe_klang(woerter, klaenge)
    elif klaenge:
        neu("Hinweis", "klang", None, "Klangliste ohne Wortzeiten: Klang in Sprechpausen nicht geprüft")

    dauern = [t["bis"] - t["von"] for x in bw for t in x["teile"]]
    return {"video": video.name, "format": fmt, "ton": ton, "bilder": len(r["geaendert"]), "bewegungen": bw,
            "dauern": dauern, "takt": takt, "ruhe": laengste, "reihen": r,
            "regung": len(regung_masken(regung)) - len(effekt_zeiten(regung)), "effekte": effekt_zeiten(regung),
            "befunde": sorted(befunde, key=lambda b: (b.bild or 0))}


# ------------------------------------------------------------ Bericht

def bericht(e: dict) -> str:
    fmt, ton = e["format"], e["ton"]
    fehler = [b for b in e["befunde"] if b.art == "Fehler"]
    hinweise = [b for b in e["befunde"] if b.art == "Hinweis"]
    arten = {a: sum(x["art"] == a for x in e["bewegungen"]) for a in ("bewegung", "fahrt", "schnitt", "wechsel")}
    z = [f"# Videoprüfung: {e['video']}", "",
         "Geprüft nach [`nozilla-ci/VIDEO.md`](https://github.com/daimpad/nozilla-ci/blob/main/VIDEO.md) "
         "mit `scripts/pruefe-video.py`.", "",
         f"**{len(fehler)} Fehler, {len(hinweise)} {'Hinweis' if len(hinweise) == 1 else 'Hinweise'}.**", "",
         f"- Format: {fmt['breite']} × {fmt['hoehe']}, {fmt['fps']:g} fps, {fmt['video']}/{fmt['ton']}, {zahl(fmt['dauer_s'])} s"]
    if ton:
        z.append(f"- Ton: {zahl(ton['lufs'])} LUFS, Spitze {zahl(ton['spitze_dbtp'])} dBTP, Spanne {zahl(ton['lra'])} LU")
    z.append(f"- Bewegungen: {arten['bewegung']}, Fahrten: {arten['fahrt']}, Schnitte: {arten['schnitt']}, "
             f"harte Wechsel: {arten['wechsel']}")
    if e["dauern"]:
        z.append(f"- Dauer der Bewegungen im Median: {statistics.median(e['dauern']) * 1000 / FPS:.0f} ms, "
                 f"{sum(KURZ_AB <= d <= DAUER[1] + 1 for d in e['dauern'])} von {len(e['dauern'])} im Rahmen")
    z.append(f"- Längste Ruhe im Bild: {zahl(e['ruhe'])} s")
    if e.get("regung"):
        z.append(f"- Regung im Stand und Leben im Hintergrund: {e['regung']} Kästen in der Bewegungsmessung ausgespart")
    if e.get("effekte"):
        z.append("- Spezialeffekt: " + ", ".join(f"{zahl(a / FPS)} bis {zahl((b - REGUNG_NACHLAUF) / FPS)} s" for a, b in e["effekte"])
                 + " ausgespart bis auf die Prüfung auf Blitze, bitte ansehen (EFFEKTE.md)")
    if e["takt"] and e["takt"]["versatz"]:
        v = e["takt"]["versatz"]
        z.append(f"- Takt: {sum(0 <= x <= 2 * ABLAUF['vorlaufBilder'] for x in v)} von {len(v)} Bewegungen beginnen "
                 f"0 bis {2 * ABLAUF['vorlaufBilder']} Bilder vor einem Wort (Soll {ABLAUF['vorlaufBilder']})")
    z.append("")
    if not e["befunde"]:
        z.append("Keine Befunde.")
    for art, liste in (("Fehler", fehler), ("Hinweise", hinweise)):
        if liste:
            z += [f"## {art}", "", "| Zeit | Prüfung | Befund |", "|---|---|---|"]
            z += [f"| {b.zeit} | {b.pruefung} | {b.text.replace('|', '/')} |" for b in liste]
            z.append("")
    return "\n".join(z).rstrip() + "\n"


def zeitleiste(e: dict, ziel: Path, woerter: list[dict] | None = None, breite: int = 1800):
    """Befunde, Bewegungen, Zwischentöne, grüne Stellen, Tinte, Ton und Sprache über der Zeit."""
    from PIL import Image, ImageDraw, ImageFont

    schrift = lambda n, g: ImageFont.truetype(str(WURZEL / "project" / "fonts" / n), g)
    mono, klein = schrift("SpaceMono-Bold.ttf", 15), schrift("SpaceMono-Regular.ttf", 13)
    r, n = e["reihen"], max(1, e["bilder"])
    links, bahn = 190, breite - 220
    x = lambda bild: links + bild / n * bahn
    zeilen = [("BEFUNDE", 44), ("BEWEGUNG", 46), ("ZWISCHENTÖNE", 40), ("GRÜNE STELLEN", 40), ("TINTE", 40),
              ("TON (LUFS)", 60), ("SPRACHE", 26)]
    im = Image.new("RGB", (breite, 70 + sum(h + 14 for _, h in zeilen) + 40), "#FFFFFF")
    d = ImageDraw.Draw(im)
    y, lage = 30, {}
    for name, h in zeilen:
        d.text((16, y + h / 2 - 9), name, font=mono, fill="#000000")
        d.line([(links, y + h), (links + bahn, y + h)], fill="#000000", width=2)
        lage[name] = (y, h)
        y += h + 14
    sek = n / FPS
    schritt = 1 if sek <= 20 else 5 if sek <= 60 else 30 if sek <= 300 else 60
    for t in range(0, int(sek) + 1, schritt):
        d.text((x(t * FPS) - 10, y - 6), f"{t // 60}:{t % 60:02d}", font=klein, fill="#000000")

    def gestrichelt(gy):
        for xx in range(links, links + bahn, 12):
            d.line([(xx, gy), (xx + 6, gy)], fill="#000000", width=1)

    def linie(name, werte, hoechst, grenze):
        y0, h = lage[name]
        gestrichelt(y0 + h - min(1, grenze / hoechst) * (h - 4))
        d.line([(x(i), y0 + h - min(1, v / hoechst) * (h - 4)) for i, v in enumerate(werte)], fill="#000000", width=2)

    y0, h = lage["BEWEGUNG"]
    for b in e["bewegungen"]:
        x0, x1 = x(b["von"]), max(x(b["bis"]), x(b["von"]) + 2)
        if b["art"] in ("schnitt", "wechsel"):
            d.line([(x0, y0 + (2 if b["art"] == "schnitt" else 18)), (x0, y0 + h)], fill="#000000", width=2)
        elif b["art"] == "fahrt":
            d.rectangle([x0, y0 + 6, x1, y0 + h], fill="#FFFFFF", outline="#000000", width=2)
        else:
            d.rectangle([x0, y0 + 20, x1, y0 + h], fill="#000000")
    linie("ZWISCHENTÖNE", r["misch"], max(4000, max(r["misch"], default=0)), MISCH_FLAECHE)
    linie("GRÜNE STELLEN", r["gruen_stellen"], 3, 1)
    linie("TINTE", r["tinte"], 0.2, TINTE_HOECHSTENS)
    if e["ton"] and len(e["ton"]["kurz"]) > 1:
        y0, h = lage["TON (LUFS)"]
        hoehe = lambda v: y0 + h - (max(-40, min(-5, v)) + 40) / 35 * h
        gestrichelt(hoehe(LUFS))
        d.line([(x(t * FPS), hoehe(v)) for t, v in e["ton"]["kurz"]], fill="#000000", width=2)
    y0, h = lage["SPRACHE"]
    for w in woerter or []:
        d.rectangle([x(float(w["start"]) * FPS), y0 + 6, max(x(float(w["end"]) * FPS), x(float(w["start"]) * FPS) + 1), y0 + h],
                    fill="#575757")
    y0, h = lage["BEFUNDE"]
    for b in e["befunde"]:
        if b.bild is not None:
            d.rectangle([x(b.bild) - 3, y0 + 8, x(b.bild) + 3, y0 + h], fill="#00FF9C", outline="#000000", width=1)
    im.save(ziel)


# ------------------------------------------------------------ Selbsttest

def _hauskurve(t: float) -> float:
    x1, y1, x2, y2 = BEW["kurvePunkte"]
    lo, hi = 0.0, 1.0
    for _ in range(40):
        s = (lo + hi) / 2
        if 3 * (1 - s) ** 2 * s * x1 + 3 * (1 - s) * s * s * x2 + s ** 3 < t:
            lo = s
        else:
            hi = s
    s = (lo + hi) / 2
    return 3 * (1 - s) ** 2 * s * y1 + 3 * (1 - s) * s * s * y2 + s ** 3


def _probevideo(ziel: Path, sekunden: float, zeichne, pegel_db: float | None):
    """Video aus einer Zeichenfunktion je Bild, Ton als Sinus mit Pegel in dB gegenüber 1/8 Vollaussteuerung
    (None: stiller Ton)."""
    from PIL import Image

    ton = "anullsrc=sample_rate=48000" if pegel_db is None else "sine=frequency=440:sample_rate=48000"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{BREITE}x{HOEHE}",
                          "-r", str(FPS), "-i", "-", "-f", "lavfi", "-i", ton,
                          "-af", f"volume={pegel_db or 0}dB", "-t", str(sekunden), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                          "-crf", "18", "-c:a", "aac", "-shortest", str(ziel)], stdin=subprocess.PIPE)
    for i in range(round(sekunden * FPS)):
        im = Image.new("RGB", (BREITE, HOEHE), FARBEN[0])
        im = zeichne(im, i) or im
        p.stdin.write(im.tobytes())
    p.stdin.close()
    p.wait()


def _blatt(d, x, y, w, h, zeilen=3):
    d.rectangle([x + 12, y + 12, x + w + 12, y + h + 12], fill=FARBEN[2])
    d.rectangle([x, y, x + w, y + h], fill=FARBEN[1], outline=FARBEN[2], width=3)
    for i in range(zeilen):
        d.rectangle([x + 40, y + 50 + i * 60, x + w - 80 - i * 40, y + 68 + i * 60], fill=FARBEN[2])


def _untertitel(im, breite=700):
    """Ein eingebrannter Untertitel wie früher im Studio: weißer Kasten ohne Kante, mittig in der Zone."""
    from PIL import Image, ImageDraw

    x0, y0 = (BREITE - breite) // 2, HOEHE - 150
    kasten = Image.new("RGB", (breite, 80), FARBEN[1])
    ImageDraw.Draw(kasten).rectangle([30, 30, breite - 30, 50], fill=FARBEN[2])
    im.paste(kasten, (x0, y0))


def _fehlerprobe(im, i):
    """Acht Sekunden mit je einem eingebauten Verstoß."""
    from PIL import Image, ImageDraw

    t, d = i / FPS, ImageDraw.Draw(im)
    if t < 2:                                          # 1,0–1,5 s Überblendung zweier Blätter
        a, b = Image.new("RGB", im.size, FARBEN[0]), Image.new("RGB", im.size, FARBEN[0])
        _blatt(ImageDraw.Draw(a), 300, 200, 700, 400, 3)
        _blatt(ImageDraw.Draw(b), 900, 250, 700, 400, 2)
        im = Image.blend(a, b, min(1, max(0, (t - 1.0) / 0.5)))
        d = ImageDraw.Draw(im)
    elif t < 3:                                        # zwei grüne Stellen
        _blatt(d, 300, 200, 700, 400, 3)
        d.rectangle([340, 240, 700, 280], fill=FARBEN[3])
        d.rectangle([1300, 300, 1500, 500], fill=FARBEN[3], outline=FARBEN[2], width=3)
    elif t < 4:                                        # zweiter Kasten beginnt, bevor der erste steht
        f = i - 3 * FPS
        for oben, verzug in ((200, 0), (500, 6)):
            p = _hauskurve(min(1, max(0, (f - verzug) / 15)))
            d.rectangle([200 + 500 * p, oben, 400 + 500 * p, oben + 200], fill=FARBEN[1], outline=FARBEN[2], width=3)
    elif t < 5:                                        # linear in 300 ms
        p = min(1, (i - 4 * FPS) / 9)
        d.rectangle([1200, 200 + 400 * p, 1400, 400 + 400 * p], fill=FARBEN[1], outline=FARBEN[2], width=3)
    elif t < 6:                                        # Verlauf und fremde Farbe
        for x in range(400):
            g = int(255 * (1 - x / 400))
            d.line([(300 + x, 200), (300 + x, 600)], fill=(g, g, g))
        d.rectangle([1000, 200, 1300, 500], fill=(220, 40, 40))
    elif t < 7:                                        # Blatt in der Untertitelzone, kein Untertitel
        _blatt(d, 300, 650, 700, 380, 3)
    elif t < 7.5:                                      # Untertitel im Bild, dann ein Blatt mitten in der Zone
        _untertitel(im)
    else:
        _blatt(d, 610, 700, 700, 330, 3)
    return im


def _saubere_probe(im, i):
    """Vier Sekunden nach VIDEO.md: Bewegung und Marker auf der Hauskurve, harte Wechsel, Ruhe vor dem Schnitt,
    keine Untertitel im Bild."""
    from PIL import ImageDraw

    t, d = i / FPS, ImageDraw.Draw(im)
    if i < 103:                                        # eine Zahl steht hart ab Bild 70, dann 33 Bilder Stand
        _blatt(d, 200, 160, 700, 400, 3)
        if i >= 70:
            d.rectangle([1000, 620, 1120, 660], fill=FARBEN[2])
        p = _hauskurve(min(1, max(0, (i - 15) / 15)))
        d.rectangle([1000 + 300 * p, 300, 1200 + 300 * p, 500], fill=FARBEN[1], outline=FARBEN[2], width=3)
        g = _hauskurve(min(1, max(0, (i - 45) / 15)))
        if g > 0:
            # Marker wächst unter einem Wort; das letzte Zeichen ist nach rechts offen wie ein „e“: Solange die
            # Kante des Markers im Zeichen steht, ist das Grün darin von Strichen umschlossen, bleibt aber eine Stelle.
            d.rectangle([236, 186, 236 + int(380 * g), 250], fill=FARBEN[3])
            d.rectangle([244, 206, 500, 230], fill=FARBEN[2])
            for kasten in ([520, 194, 600, 210], [520, 226, 600, 242], [520, 194, 536, 242]):
                d.rectangle(kasten, fill=FARBEN[2])
    else:
        _blatt(d, 600, 200, 700, 400, 2)
    return im


REGUNG_PROBE = [{"start": 20 / 30, "ende": 32 / 30, "kasten": [1360, 410, 1580, 620]},
                {"start": 70 / 30, "ende": 82 / 30, "kasten": [1360, 410, 1580, 620]}]


def _regung_im_stand(im, i):
    """Ein Wesen regt sich im Stand (zwei Stöße aus je zwei Schlägen, Bild 20 und 70), daneben eine Bewegung
    auf der Hauskurve (Bild 40 bis 55): Mit --regung bleibt allein die Bewegung."""
    from PIL import ImageDraw

    d = ImageDraw.Draw(im)
    _blatt(d, 200, 160, 700, 400, 2)
    p = _hauskurve(min(1, max(0, (i - 40) / 15)))
    d.rectangle([1000, 650 - 300 * p, 1120, 770 - 300 * p], fill=FARBEN[1], outline=FARBEN[2], width=3)
    v = 0.0
    for t in (20, 70):
        if 0 <= (c := i - t) < 12:
            k = c % 6
            v = _hauskurve(k / 3) if k <= 3 else _hauskurve((6 - k) / 3)
    d.ellipse([1410, 460 + 24 * v, 1530, 580 + 24 * v], fill=FARBEN[1], outline=FARBEN[2], width=3)
    return im


def _spezialeffekt(im, i):
    """Ein Spezialeffekt bricht von Bild 30 bis 75 fast jede Regel: Dunkel, Grau, viel Grün, alles in Bewegung."""
    from PIL import ImageDraw

    d = ImageDraw.Draw(im)
    if 30 <= i < 75:
        d.rectangle([0, 0, 1920, 1080], fill=(0, 0, 0) if i < 60 else (128, 128, 128))
        for k in range(4):
            x = 100 + 420 * k + 9 * (i - 30)
            d.rectangle([x, 200, x + 160, 420], fill=FARBEN[3])
    else:
        _blatt(d, 200, 160, 700, 400, 2)
    return im


def _blitzt(bilder: int):
    """Das halbe Bild wechselt ab Bild 30 alle „bilder“ Bilder zwischen Papier und Tinte, zwei Sekunden lang."""
    from PIL import ImageDraw

    def zeichne(im, i):
        if 30 <= i < 90 and (i - 30) // bilder % 2 == 0:
            ImageDraw.Draw(im).rectangle([0, 0, 960, 1080], fill=FARBEN[2])
        return im
    return zeichne


def _muster_faehrt(im, i):
    """Breite Streifen fahren über das ganze Bild: Jede Stelle wechselt oft, das Bild im Ganzen blitzt nicht."""
    from PIL import ImageDraw

    d = ImageDraw.Draw(im)
    for x in range(-240, 1920, 240):
        d.rectangle([x + i * 30 % 240, 0, x + i * 30 % 240 + 119, 1080], fill=FARBEN[2])
    return im


def _blatt_oeffnet(im, i):
    """Ein großes Blatt mit Balken öffnet sich von oben (Bild 15 bis 30) und steht: eine Bewegung, keine Fahrt."""
    from PIL import Image, ImageDraw

    p = _hauskurve(min(1, max(0, (i - 15) / 15)))
    if p <= 0:
        return im
    x, y, w, h = 150, 120, 1612, 558
    blatt = Image.new("RGB", (w + 7, h + 7), FARBEN[0])
    d = ImageDraw.Draw(blatt)
    d.rectangle([6, 6, w + 6, h + 6], fill=FARBEN[2])
    d.rectangle([0, 0, w, h], fill=FARBEN[1], outline=FARBEN[2], width=3)
    for k, laenge in enumerate((1200, 640, 960)):
        d.rectangle([40, 70 + k * 150, 40 + laenge, 118 + k * 150], fill=FARBEN[1], outline=FARBEN[2], width=3)
    im.paste(blatt.crop((0, 0, w + 7, max(1, round((h + 7) * p)))), (x, y))
    return im


def _ort_bis_zum_rand(im, i):
    """Ein Ort läuft bis an den Bildrand, auch in die Untertitelzone, mit einem weißen Ding in der Bildmitte:
    kein Untertitel, kein Befund zu Freizone und Rand. Danach steht das Bild länger als 4 s."""
    from PIL import ImageDraw

    d = ImageDraw.Draw(im)
    for k in range(-900, 1900, 220):
        d.line([(k, 0), (k + 2160, 1080)], fill=FARBEN[2], width=2)
    d.polygon([(860, 850), (1040, 940), (1040, 1060), (860, 970)], fill=FARBEN[1], outline=FARBEN[2], width=3)
    for z in range(4):
        d.line([(890, 890 + 20 * z), (1010, 950 + 20 * z)], fill=FARBEN[2], width=3)
    p = _hauskurve(min(1, i / 15))
    d.rectangle([700 + 200 * p, 300, 800 + 200 * p, 400], fill=FARBEN[1], outline=FARBEN[2], width=3)
    return im


def _geteiltes_bild(im, i):
    """Geteiltes Bild an einem Ort bis zum Bildrand: Die Trennlinie (3 px) wird von oben über die ganze Höhe gezogen
    (Bild 10 bis 25), nach 9 Bildern öffnet sich die rechte Hälfte von oben (Bild 34 bis 49). Beide laufen in der
    Untertitelzone aus: zwei Bewegungen von 500 ms, keine davon zu kurz."""
    from PIL import Image, ImageDraw

    d = ImageDraw.Draw(im)
    for k in range(-900, 1900, 220):
        d.line([(k, 0), (k + 2160, 1080)], fill=FARBEN[2], width=2)
    linie = _hauskurve(min(1, max(0, (i - 10) / 15)))
    offen = _hauskurve(min(1, max(0, (i - 34) / 15)))
    if offen > 0:
        haelfte = Image.new("RGB", (BREITE // 2, HOEHE), FARBEN[0])
        h = ImageDraw.Draw(haelfte)
        for k in range(0, 1200, 180):
            h.line([(k, 1080), (k + 900, 0)], fill=FARBEN[2], width=2)
        h.rectangle([300, 300, 620, 620], fill=FARBEN[1], outline=FARBEN[2], width=3)
        im.paste(haelfte.crop((0, 0, BREITE // 2, max(1, round(HOEHE * offen)))), (BREITE // 2, 0))
    if linie > 0:
        d.rectangle([BREITE // 2 - 2, 0, BREITE // 2, round(HOEHE * linie)], fill=FARBEN[2])
    return im


def _waechst_aus_punkt(im, i):
    """Eine Bewegung auf der Hauskurve (Bild 15 bis 30), in denselben Bildern wächst daneben eine Gedankenblase aus
    ihrer Spitze: erst zwei kleine Kreise, ab der Hälfte der Kurve die Wolke. Sie ist erst nach drei Bildern groß
    genug zum Messen und gehört doch zur selben Bewegung: kein Befund „nacheinander“."""
    from PIL import ImageDraw

    d = ImageDraw.Draw(im)
    p = _hauskurve(min(1, max(0, (i - 15) / 15)))
    d.rectangle([300 + 300 * p, 300, 500 + 300 * p, 500], fill=FARBEN[1], outline=FARBEN[2], width=3)
    if p > 0:
        x, y = 1300, 700                                   # Spitze der Blase
        d.ellipse([x - 6 * p, y - 6 * p, x + 6 * p, y + 6 * p], fill=FARBEN[1], outline=FARBEN[2], width=2)
        d.ellipse([x - 10 * p, y - 40 - 10 * p, x + 10 * p, y - 40 + 10 * p], fill=FARBEN[1], outline=FARBEN[2], width=2)
        if p > 0.5:
            q = (p - 0.5) / 0.5
            d.ellipse([x - 130 * q, y - 90 - 150 * q, x + 130 * q, y - 90], fill=FARBEN[1], outline=FARBEN[2], width=3)
    return im


def _fahrt_mit_nachbessern() -> list[str]:
    """Reine Prüfung von bewegungen(): Nach einer Fahrt von 30 Bildern bessert der Kodierer fünf Bilder lang dünn
    nach (Messung an einem Musterfilm mit Ort: 286, 145, 56, 20, 18 Bildpunkte nach rund 87 000): Die Fahrt misst
    30 Bilder. Das dünne Ende einer kleinen Bewegung gehört dagegen zu ihr."""
    import numpy as np

    form = (ZONE // ZELLE, W // ZELLE)
    alle = np.argwhere(np.ones(form, bool))
    inhalt = np.packbits(np.ones(form, bool))
    klein = np.argwhere(np.ones((6, 10), bool)) + [20, 40]
    leer = np.zeros((0, 2), int)

    def messung(bilder):
        """bilder: je Bild (geänderte Bildpunkte, Zellen, flächig)."""
        bilder = [(0, leer, False)] * 5 + bilder + [(0, leer, False)] * 5
        n = len(bilder)
        return {"reihen": {"geaendert": [g for g, _, _ in bilder], "geaendert_dick": [g // 3 if f else 0 for g, _, f in bilder],
                           "geaendert_zone": [0] * n, "misch": [0] * n},
                "zellen": [z for _, z, _ in bilder], "dick": [z if f else leer for _, z, f in bilder],
                "inhalt": [inhalt] * n, "zellen_zone": [leer] * n}

    def gemessen(bilder):
        return [(x["art"], x["von"], x["bis"]) for x in bewegungen(messung(bilder))]

    duenn = lambda werte, zellen: [(v, zellen[:3], False) for v in werte]
    falsch = []
    fahrt = gemessen([(87000, alle, True)] * 30 + duenn([286, 145, 56, 20, 18], alle))
    if fahrt != [("fahrt", 5, 35)]:
        falsch.append(f"Fahrt mit Nachbessern: {fahrt} statt einer Fahrt von Bild 5 bis 35")
    kurz = gemessen([(3000, klein, True)] * 11 + duenn([20, 12], klein))
    if kurz != [("bewegung", 5, 18)]:
        falsch.append(f"dünnes Ende einer kleinen Bewegung: {kurz} statt Bild 5 bis 18")
    # Nach einem Schnitt beginnt gleich eine kleine Bewegung: Ihr dünnes Ende bleibt, auch wenn der Schnitt groß war
    schnitt = gemessen([(125000, alle, True)] + [(2000, klein, True)] * 10 + duenn([24], klein))
    if schnitt != [("schnitt", 5, 6), ("bewegung", 6, 17)]:
        falsch.append(f"Bewegung gleich nach einem Schnitt: {schnitt} statt Schnitt in Bild 5 und Bewegung von Bild 6 bis 17")
    return falsch


def selbsttest() -> int:
    import tempfile

    fehler = []
    with tempfile.TemporaryDirectory() as t:
        o = Path(t)
        # Pegel so, dass die saubere Probe bei −14 LUFS liegt
        _probevideo(o / "ton.mp4", 2, lambda im, i: im, 0)
        pegel = LUFS - lautheit(o / "ton.mp4")["lufs"]
        _probevideo(o / "fehler.mp4", 8, _fehlerprobe, -30)
        _probevideo(o / "sauber.mp4", 4, _saubere_probe, pegel)
        _probevideo(o / "blatt.mp4", 2, _blatt_oeffnet, None)
        _probevideo(o / "regung.mp4", 3.5, _regung_im_stand, None)
        _probevideo(o / "ort.mp4", 5, _ort_bis_zum_rand, None)
        _probevideo(o / "geteilt.mp4", 3, _geteiltes_bild, None)
        _probevideo(o / "blase.mp4", 2, _waechst_aus_punkt, None)
        _probevideo(o / "effekt.mp4", 3.5, _spezialeffekt, None)
        ganz = [{"start": 0, "ende": 4, "kasten": [0, 0, 1920, 1080], "art": "effekt"}]
        blitz = {}
        for name, zeichne in (("4", _blitzt(4)), ("5", _blitzt(5)), ("10", _blitzt(10)), ("muster", _muster_faehrt)):
            _probevideo(o / f"blitz-{name}.mp4", 4, zeichne, None)
            blitz[name] = [(x.art, x.bild) for x in auswerten(o / f"blitz-{name}.mp4", regung=ganz)["befunde"] if x.pruefung == "blitz"]
        f = auswerten(o / "fehler.mp4")
        s = auswerten(o / "sauber.mp4")
        b = auswerten(o / "blatt.mp4")
        ort = auswerten(o / "ort.mp4")
        gt = auswerten(o / "geteilt.mp4")
        bl = auswerten(o / "blase.mp4")
        ohne = [x["von"] for x in auswerten(o / "regung.mp4")["bewegungen"]]
        rg = auswerten(o / "regung.mp4", regung=REGUNG_PROBE)
        szene = auswerten(o / "regung.mp4", regung={"fps": FPS, "regung": [
            {"von": 20, "bis": 32, "kasten": REGUNG_PROBE[0]["kasten"]}, {"von": 70, "bis": 82, "kasten": REGUNG_PROBE[1]["kasten"]}]})
        ef = auswerten(o / "effekt.mp4", regung={"fps": FPS, "regung": [
            {"von": 30, "bis": 75, "kasten": [0, 0, 1920, 1080], "art": "effekt"}]})
        ef_ohne = auswerten(o / "effekt.mp4")
        still = bericht(b)
        zeitleiste(f, o / "zeitleiste.png")
    # Alle 4 Bilder ein Wechsel sind 3,75 Blitze in der Sekunde, alle 5 Bilder genau 3, alle 10 Bilder 3 Wechsel
    if blitz != {"4": [("Fehler", 30)], "5": [("Hinweis", 30)], "10": [], "muster": []}:
        fehler.append(f"Blitze, auch im Spezialeffekt: {blitz}")
    erwartet = [("Fehler", "lautheit", None), ("Fehler", "deckkraft", 1.0), ("Fehler", "gruen", 2.0),
                ("Hinweis", "nacheinander", 3.2), ("Hinweis", "dauer", 4.0), ("Fehler", "zwischenton", 5.0),
                ("Fehler", "farbe", 5.0), ("Hinweis", "freizone", 6.0), ("Fehler", "untertitel", 7.0),
                ("Hinweis", "freizone", 7.5),                    # Blatt mitten in der Zone: Kante, kein Untertitel
                ("Hinweis", "standbild", 3.0)]                    # weniger Stand als die 33 Bilder am Ende einer Szene
    for art, pruefung, zeit in erwartet:
        if not any(b.art == art and b.pruefung == pruefung and
                   (zeit is None or (b.bild is not None and abs(b.bild / FPS - zeit) <= 0.3)) for b in f["befunde"]):
            fehler.append(f"Fehlerprobe: {art} {pruefung} bei {zeit} s fehlt")
    doppelt = [b for b in f["befunde"] if b.pruefung == "zwischenton" and b.bild is not None and b.bild / FPS < 2]
    blatt_als_untertitel = [b for b in f["befunde"] if b.pruefung == "untertitel" and (b.bild is None or b.bild / FPS < 6.9)]
    if blatt_als_untertitel or sum(b.pruefung == "untertitel" for b in f["befunde"]) != 1:
        fehler.append("Fehlerprobe: Untertitel im Bild nicht genau einmal bei 7 s gemeldet: "
                      + "; ".join(f"{b.zeit} {b.text}" for b in f["befunde"] if b.pruefung == "untertitel"))
    if [x.pruefung for x in ort["befunde"] if x.pruefung in ("untertitel", "freizone", "rand", "ruhe")] != ["ruhe"]:
        fehler.append("Ort bis zum Bildrand: allein „ruhe“ erwartet, gemeldet: "
                      + "; ".join(f"{x.pruefung} {x.zeit} {x.text}" for x in ort["befunde"]))
    if doppelt:
        fehler.append("Fehlerprobe: Überblendung zusätzlich als Zwischenton-Fläche gemeldet")
    if s["befunde"]:
        fehler.append("saubere Probe: " + "; ".join(f"{b.pruefung} {b.zeit} {b.text}" for b in s["befunde"]))
    arten = [x["art"] for x in s["bewegungen"]]
    if arten.count("schnitt") != 1 or arten.count("bewegung") != 2:
        fehler.append(f"saubere Probe: Bewegungen {arten}")
    if not all(13 <= d <= 15 for d in s["dauern"]):
        fehler.append(f"saubere Probe: Hauskurve 500 ms misst {s['dauern']} statt 13–15 Bilder")
    if [x["art"] for x in b["bewegungen"]] != ["bewegung"]:
        fehler.append(f"Blatt öffnet sich: {[x['art'] for x in b['bewegungen']]} statt einer Bewegung")
    if len(ohne) != 3:
        fehler.append(f"Regung im Stand ohne --regung: Bewegungen ab {ohne} statt drei")
    for name, e in (("Liste", rg), ("bilder.json", szene)):
        mit = [(x["art"], x["von"]) for x in e["bewegungen"]]
        if len(mit) != 1 or mit[0][0] != "bewegung" or not 40 <= mit[0][1] <= 42:
            fehler.append(f"Regung im Stand mit --regung ({name}): {mit} statt allein der Bewegung ab Bild 41")
        if [b for b in e["befunde"] if b.pruefung not in ("lautheit",)]:
            fehler.append(f"Regung im Stand mit --regung ({name}): " + "; ".join(f"{b.pruefung} {b.text}" for b in e["befunde"]))
    if [x["art"] for x in gt["bewegungen"]] != ["bewegung"] * 2 or not all(13 <= d <= 15 for d in gt["dauern"]) \
            or [x for x in gt["befunde"] if x.pruefung != "lautheit"]:
        fehler.append(f"geteiltes Bild: {[x['art'] for x in gt['bewegungen']]} mit {gt['dauern']} Bildern statt zweier "
                      "Bewegungen von 13 bis 15 Bildern; " + "; ".join(f"{x.pruefung} {x.zeit} {x.text}" for x in gt["befunde"]))
    if [x for x in ef["befunde"] if x.pruefung != "lautheit"] or ef["bewegungen"] or "Spezialeffekt: 1,0 bis 2,5 s" not in bericht(ef):
        fehler.append("Spezialeffekt: ausgespart erwartet, gemeldet " + "; ".join(f"{x.pruefung} {x.zeit} {x.text}" for x in ef["befunde"]))
    if not {"gruen", "tinte"} <= {x.pruefung for x in ef_ohne["befunde"]}:
        fehler.append("Spezialeffekt ohne Angabe: Grün und Tinte werden nicht gemeldet")
    spaet = [t["von"] - x["teile"][0]["von"] for x in bl["bewegungen"] for t in x["teile"][1:]]
    if spaet != [3]:
        fehler.append(f"Blase wächst aus ihrer Spitze: Die Probe misst ihren Einsatz {spaet} Bilder nach der Bewegung statt 3")
    if [x for x in bl["befunde"] if x.pruefung != "lautheit"]:
        fehler.append("Blase wächst aus ihrer Spitze: " + "; ".join(f"{x.pruefung} {x.zeit} {x.text}" for x in bl["befunde"]))
    fehler += _fahrt_mit_nachbessern()
    if "2 Kästen" not in bericht(rg):
        fehler.append("Regung im Stand: Bericht nennt die ausgesparten Kästen nicht")
    if b["ton"]["spitze_dbtp"] != float("-inf") or "Spitze −∞ dBTP" not in still:
        fehler.append(f"stiller Ton: Spitze {b['ton']['spitze_dbtp']} statt −∞")
    # Format und Klang als reine Prüfungen
    fmt = {"breite": 1080, "hoehe": 1920, "fps": 25.0, "video": "hevc", "ton": "aac", "dauer_s": 1.0}
    if [b.pruefung for b in pruefe_format(fmt, {"lufs": -14.2, "spitze_dbtp": -0.5})] != ["format"] * 3 + ["lautheit"]:
        fehler.append("Format: drei Abweichungen und eine Spitze erwartet")
    woerter = [{"text": "Daten", "start": 1.0, "end": 1.4}, {"text": "teilen.", "start": 1.5, "end": 2.0},
               {"text": "Dann", "start": 3.0, "end": 3.2}]
    klang = pruefe_klang(woerter, [{"klang": "a", "start": 2.2, "ausklang_s": 0.5},     # in der Pause
                                   {"klang": "b", "start": 2.4, "ausklang_s": 0.7},     # klingt in „Dann“
                                   {"klang": "c", "start": 1.6, "ausklang_s": 0.2},     # im Wort
                                   {"klang": "d", "start": 2.5}])                        # Ausklang fehlt
    if [(b.art, b.text.split()[0]) for b in klang] != [("Fehler", "b"), ("Fehler", "c"), ("Hinweis", "d:")]:
        fehler.append(f"Klang: {[(b.art, b.text) for b in klang]}")
    if fehler:
        print("Selbsttest fehlgeschlagen:\n- " + "\n- ".join(fehler))
        return 1
    print(f"✓ Selbsttest: Fehlerprobe {len(f['befunde'])} Befunde wie erwartet, saubere Probe ohne Befund "
          f"(Hauskurve 500 ms misst {sorted(set(s['dauern']))} Bilder), großes Blatt keine Fahrt, Ort bis zum Bildrand, geteiltes Bild bis in "
          "die Untertitelzone, Blase aus ihrer Spitze, Fahrt ohne das Nachbessern des Kodierers, Ruhe, Regung im Stand "
          "ausgespart, Blitze, stiller Ton, Format und Klang wie erwartet")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", nargs="?", type=Path)
    ap.add_argument("--woerter", type=Path, help="Wortzeiten als JSON")
    ap.add_argument("--klaenge", type=Path, help="Klangliste als JSON")
    ap.add_argument("--regung", type=Path, help="Regung im Stand als JSON (Liste oder <szene>.bilder.json)")
    ap.add_argument("--bericht", type=Path, help="Bericht als Markdown in diese Datei")
    ap.add_argument("--zeitleiste", type=Path, help="Zeitleiste als PNG in diese Datei")
    ap.add_argument("--profil", type=Path, help="profil.json eines anderen CI (PROFIL.md): Seine Farben gelten statt der von nozilla")
    ap.add_argument("--selbsttest", action="store_true")
    a = ap.parse_args()
    if a.selbsttest:
        return selbsttest()
    if not a.video:
        ap.error("Video oder --selbsttest angeben")
    if a.profil:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import profil
        try:
            farben = profil.lade(a.profil)["farben"]
        except profil.Fehler as e:
            sys.exit(f"✗ {e}")
        FARBEN[:] = [profil.rgb(farben[k]) for k in ("grund", "flaeche", "tinte", "akzent")]
    lies = lambda p: json.loads(p.read_text(encoding="utf-8")) if p else None
    woerter, klaenge, regung = lies(a.woerter), lies(a.klaenge), lies(a.regung)
    e = auswerten(a.video, woerter, klaenge, regung)
    text = bericht(e)
    if a.bericht:
        a.bericht.write_text(text, encoding="utf-8")
    if a.zeitleiste:
        zeitleiste(e, a.zeitleiste, woerter)
    print(text)
    return 1 if any(b.art == "Fehler" for b in e["befunde"]) else 0


if __name__ == "__main__":
    sys.exit(main())
