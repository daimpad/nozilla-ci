#!/usr/bin/env python3
"""Prüft, dass VIDEO.json dieselben Werte nennt wie VIDEO.md.

VIDEO.md ist maßgeblich. VIDEO.json ist dieselbe Festlegung als Daten für
Remotion und andere Programme. Ändert sich ein Wert, ändern sich beide.
"""
import json
import re
import sys
from pathlib import Path

wurzel = Path(__file__).resolve().parent.parent
md = (wurzel / "VIDEO.md").read_text(encoding="utf-8")
w = json.loads((wurzel / "VIDEO.json").read_text(encoding="utf-8"))
s = w["schrift"]
t = w["text"]
a = w["ablauf"]
g = a["gesprocheneRahmenkarte"]
kamera = json.loads((wurzel / "project" / "kamera" / "regeln.json").read_text(encoding="utf-8"))


def komma(x):
    return str(x).replace(".", ",")


erwartet = {
    "Format": f"{w['format']['breite']} × {w['format']['hoehe']}, {w['format']['fps']} fps",
    "Lautheit": f"−{abs(w['format']['lufs'])} LUFS, höchstens −{abs(w['format']['spitzeDbtp'])} dBTP",
    "Maßstab": f"Maßstab {w['format']['massstab']}",
    "Sicherheitsrand": f"Sicherheitsrand {w['raender']['sicherheitsrand']} px",
    "Freizone": f"({w['raender']['untertitelFreizone']} px)",
    "Untertitel nie im Bild": "Untertitel stehen nie im Bild" if not w["untertitel"]["imBild"] else "Untertitel im Bild",
    "Untertiteldatei": {("srt", "webvtt"): "(SRT, für die Webseite als WebVTT je Sprache)"}[tuple(w["untertitel"]["datei"])],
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
    "Kleinste Schrift": f"Kleinste Schrift: {s['kleinstePx']} px",
    "Bezeichnung": f"Sperrung {str(s['bezeichnung']['sperrungEm']).replace('.', ',')} em | {s['bezeichnung']['px']} px |",
    "Text auf einer Karte": f"| Text auf einer Karte | Inter Regular, Zeilenabstand 1,4 | {s['textAufKarte']['px']} px |",
    "Text der Zusammenfassung": f"| Text der Zusammenfassung | Inter Regular | {s['textZusammenfassung']['px']} px |",
    "Bezeichnung im Bild": f"| Bezeichnung über Ding oder Figur | Space Mono Bold wie oben | {s['bezeichnung']['imBildPx']} px |",
    "Bezeichnung auf einer Karte": f"| Bezeichnung auf einer Karte | Space Mono Bold wie oben | {s['bezeichnung']['aufKartePx']} px |",
    "Ruhe": f"Ruhe höchstens {a['ruheHoechstensS']} s",
    "Untertitel": f"| {s['untertitel']['px']} px |",
    "Untertitelzeilen": f"{s['untertitel']['zeichenJeZeile']} Zeichen",
    "Kurve": f"`{w['bewegung']['kurve']}`",
    "Dauer": f"{w['bewegung']['minMs']}–{w['bewegung']['maxMs']} ms",
    "Text im Bild": {"stichworte-und-zahlen": "nur Stichworte und Zahlen"}[t["imBild"]],
    "Text erscheint": f"Text und Grafik erscheinen auf der Hauskurve in {t['erscheinenMs']} ms",
    "Zeile": {"zeile-steigt": "Eine Zeile steigt aus ihrer Zeile"}[t["erscheinen"]],
    "Deckkraft": "ohne Deckkraft" if not t["deckkraft"] else "mit Deckkraft",
    "Flächen": {"oeffnen-von-oben": "öffnen sich von oben nach unten"}[t["flaechen"]],
    "Marker": {"waechst-nach-rechts": "Marker wachsen von links nach\n  rechts"}[t["marker"]],
    "Linien gezogen": {"gezogen": "Linien werden gezogen"}[t["linien"]],
    "Balken": {"wachsen": "Balken wachsen von ihrer Grundlinie"}[t["balken"]],
    "Zahlen": {"stehen": "Zahlen stehen mit ihrem Wert da und zählen nicht hoch"}[t["zahlen"]],
    "Untertitel hart": {"hart": "Untertitel wechseln hart"}[t["untertitel"]],
    "Wechsel in der Bühne": {"fahrt": "derselben Bühne, fährt die Kamera dorthin"}[a["wechselInDerBuehne"]],
    "Wechsel zwischen Bühnen": {"schnitt": "Zu einer anderen Bühne wird hart\n  geschnitten"}[a["wechselZwischenBuehnen"]],
    "Neuer Teil": {"kapitelkarte": "Ein neuer Teil beginnt mit der Kapitelkarte"}[a["neuerTeil"]],
    "Grün in der Fahrt": {"altes-motiv": "bleibt das Grün beim alten Motiv"}[a["gruenInDerFahrt"]],
    "Dauer der Fahrt": f"Eine Fahrt dauert {a['fahrtMs']} ms auf der Hauskurve",
    "Ausnahme Fahrt": f"Kamerafahrt mit {a['fahrtMs']} ms",
    "Vorlauf": f"Eine Bewegung beginnt {a['vorlaufBilder']} Bilder vor ihrem\n  Stichwort",
    "Nacheinander": "wartet, bis die vorige steht" if a["nacheinander"] else "zugleich",
    "Klang in Pausen": {"nur-in-sprechpausen": "Klänge erklingen nur in Sprechpausen"}[a["klang"]],
    "Ding mit Klang": {"satzende": "wechselt das Ding mit dem Ende\n  des Satzes"}[a["dingMitKlang"]],
    "Ausklang": f"bis der Klang {a['ausklangDb']} dB leiser ist",
    "Standbild am Ende": f"steht die Szene {a['standbildAmEndeBilder']} Bilder "
                         f"({komma(round(a['standbildAmEndeBilder'] / 30, 1))} s) als Standbild",
    "Stimme ab": f"beginnt frühestens mit Bild {a['stimmeAbBilder']} ({komma(round(a['stimmeAbBilder'] / 30, 1))} s)",
    "Stille": f"Zwischen zwei Szenen ist es so "
              f"{komma(round((a['standbildAmEndeBilder'] + a['stimmeAbBilder']) / 30, 1))} s still",
    "Übergänge je Film": f"höchstens {a['uebergaenge']['hoechstensJeFilm']} je Film und höchstens {a['uebergaenge']['hoechstensJeTeil']} je Teil",
    "Kapitelkarte": {"links-in-der-zeile": "stehen links an der Satzkante in einer Zeile"}[a["kapitelkarte"]],
    "Pause auf der Kapitelkarte": f"Nach {a['rahmenkartePauseBilder']} Bildern Stand wie auf den",
    "Länge der Kapitelkarte": f"steht die Karte {a['standbildAmEndeBilder']} Bilder wie jedes Szenenende: "
                              f"{a['kapitelkarteBilder']} Bilder\n  ({komma(round(a['kapitelkarteBilder'] / 30, 1))} s)",
    "Ohne Stimme zwischen Teilen": f"{komma(round((a['standbildAmEndeBilder'] + a['kapitelkarteBilder'] + a['stimmeAbBilder']) / 30, 1))} s ohne Stimme",
    "Rahmen": ", ".join({"titel": "Titel", "leitfrage": "Leitfrage", "teile": "Teile", "zusammenfassung": "Zusammenfassung",
                         "abspann": "Abspann"}[teil] for teil in a["rahmen"]) + ".",
    "Pause auf Rahmenkarten": f"zwischen zwei Bewegungen stehen {a['rahmenkartePauseBilder']} Bilder "
                              f"({komma(round(a['rahmenkartePauseBilder'] / 30, 1))} s)",
    "Langes Intro": f"({a['intro']['langBilder']} Bilder, {komma(round(a['intro']['langBilder'] / 30, 1))} s)",
    "Kurzes Intro": f"({a['intro']['kurzBilder']} Bilder, {komma(round(a['intro']['kurzBilder'] / 30, 1))} s)",
    "Intro vor dem Titel": {"titel": "Vor dem Titel läuft das Intro"}[a["intro"]["vor"]],
    "Outro": f"({a['outro']['bilder']} Bilder, {komma(round(a['outro']['bilder'] / 30, 1))} s)",
    "Outro nach dem Abspann": {"abspann": "Nach dem Abspann läuft das Outro"}[a["outro"]["nach"]],
    "Titel und Abspann": {"still-ohne-klang": "folgt der Titel ohne Klang"}[a["titelUndAbspann"]],
    "Abspann ohne Klang": {"still-ohne-klang": "der Abspann bleibt ebenfalls ohne Klang"}[a["titelUndAbspann"]],
    "Gesprochene Karte mit Untertitel": {"wie-in-jeder-szene": "Untertitel stehen dort wie in jeder Szene"}[g["untertitel"]],
    "Frage zuerst": {"frage-zuerst": "beginnt mit der Frage oder dem ersten Punkt"}[g["vorDemErstenStichwort"]],
    "Leere Karte": f"länger als {komma(round(g['leerHinweisBilder'] / 30, 1)).removesuffix(',0')} s ohne Zeile",
    "Wortmarke": f"[`{a['wortmarke']}`]({a['wortmarke']})",
    "Einblendungen": {"ueber-der-szene": "über der gezeichneten Szene, nicht in ihr"}[a["einblendungen"]],
    "Einblendung verdeckt nichts": {"ueber-der-szene": "verdecken sie keine Figur und kein Ding"}[a["einblendungen"]],
    "Marker der Einblendung": f"Ein Marker wächst {a['rahmenkartePauseBilder']} Bilder nach dem Erscheinen",
}
fehlt = [f"{k}: „{v}“" for k, v in erwartet.items() if v not in md]
if a["kapitelkarteBilder"] != 2 * t["erscheinenMs"] * 30 // 1000 + a["rahmenkartePauseBilder"] + a["standbildAmEndeBilder"]:
    fehlt.append("ablauf.kapitelkarteBilder ist nicht zweimal text.erscheinenMs, die Pause der Rahmenkarten und das "
                 "Standbild am Ende")
luecke = int(re.search(r"^LUECKE = (\d+)", (wurzel / "scripts" / "pruefe-video.py").read_text(encoding="utf-8"), re.M).group(1))
if a["rahmenkartePauseBilder"] <= luecke:
    fehlt.append(f"ablauf.rahmenkartePauseBilder trennt zwei Bewegungen nicht: pruefe-video.py überbrückt bis {luecke} Bilder")
if a["rahmen"][0] != "titel" or a["rahmen"][-1] != "abspann" or "teile" not in a["rahmen"]:
    fehlt.append("ablauf.rahmen beginnt nicht mit dem Titel, endet nicht mit dem Abspann oder nennt die Teile nicht")
if not (wurzel / a["wortmarke"]).is_file():
    fehlt.append(f"ablauf.wortmarke {a['wortmarke']} gibt es nicht")
if not w["bewegung"]["minMs"] <= t["erscheinenMs"] <= w["bewegung"]["maxMs"]:
    fehlt.append("text.erscheinenMs liegt außerhalb der Dauer einer Bewegung")
if kamera["takt"]["vorlauf_bilder"] != a["vorlaufBilder"]:
    fehlt.append("project/kamera/regeln.json takt.vorlauf_bilder weicht von ablauf.vorlaufBilder ab")
if kamera["grenzen"]["standbild_am_ende_bilder"] != a["standbildAmEndeBilder"]:
    fehlt.append("project/kamera/regeln.json grenzen.standbild_am_ende_bilder weicht von ablauf.standbildAmEndeBilder ab")
if kamera["takt"]["stimme_ab_bilder"] != a["stimmeAbBilder"]:
    fehlt.append("project/kamera/regeln.json takt.stimme_ab_bilder weicht von ablauf.stimmeAbBilder ab")
if kamera["wechsel_in_der_buehne"] != a["wechselInDerBuehne"]:
    fehlt.append("project/kamera/regeln.json wechsel_in_der_buehne weicht von ablauf.wechselInDerBuehne ab")
if kamera["einblendungen"]["marker_pause_bilder"] != a["rahmenkartePauseBilder"]:
    fehlt.append("project/kamera/regeln.json einblendungen.marker_pause_bilder weicht von ablauf.rahmenkartePauseBilder ab")
if kamera["rahmenkarte"]["pause_bilder"] != a["rahmenkartePauseBilder"]:
    fehlt.append("project/kamera/regeln.json rahmenkarte.pause_bilder weicht von ablauf.rahmenkartePauseBilder ab")
if kamera["rahmenkarte"]["leer_hinweis_bilder"] != g["leerHinweisBilder"]:
    fehlt.append("project/kamera/regeln.json rahmenkarte.leer_hinweis_bilder weicht von ablauf.gesprocheneRahmenkarte.leerHinweisBilder ab")
for wo, ist, soll in (("bezeichnung.schrift", kamera["einblendungen"]["bezeichnung"]["schrift"], s["bezeichnung"]["imBildPx"]),
                      ("karte.bezeichnung_schrift", kamera["einblendungen"]["karte"]["bezeichnung_schrift"], s["bezeichnung"]["aufKartePx"]),
                      ("karte.zeilen_schrift", kamera["einblendungen"]["karte"]["zeilen_schrift"], s["textAufKarte"]["px"]),
                      ("rahmenkarte zusammenfassung.schrift", kamera["rahmenkarte"]["mass"]["zusammenfassung"]["schrift"], s["textZusammenfassung"]["px"])):
    if ist != soll:
        fehlt.append(f"project/kamera/regeln.json {wo} ist {ist}, VIDEO.json nennt {soll}")


def schriften(x, wo=""):
    """Alle Schriftgrößen eines Blocks: Schlüssel „schrift“ und „…_schrift“, darunter auch die Größen je Schrift."""
    for k, v in x.items():
        pfad = f"{wo}.{k}" if wo else k
        if k == "schrift" and isinstance(v, dict):
            yield from ((f"{pfad}.{n}", px) for n, px in v.items() if not n.endswith("_zeile"))
        elif isinstance(v, dict):
            yield from schriften(v, pfad)
        elif k == "schrift" or k.endswith("_schrift"):
            yield pfad, v


gemessen = [(f"VIDEO.json schrift.{r}.{k}", px) for r, m in s.items() if isinstance(m, dict)
            for k, px in m.items() if k.lower().endswith("px")]
gemessen += [(f"project/kamera/regeln.json einblendungen.{wo}", px) for wo, px in schriften(kamera["einblendungen"])]
gemessen += [(f"project/kamera/regeln.json rahmenkarte.{wo}", px) for wo, px in schriften(kamera["rahmenkarte"])]
karten = kamera["einblendungen"]["formen"]["karten"]
gemessen += [(f"project/kamera/regeln.json einblendungen.formen.karten.{k}", karten[k]) for k in ("bezeichnung", "text")]
for wo, px in gemessen:
    if px < s["kleinstePx"]:
        fehlt.append(f"{wo} ist {px} px, die kleinste Schrift ist {s['kleinstePx']} px")
fahrt_bilder = a["fahrtMs"] * 30 // 1000
if kamera["fahrt"]["bilder"] != [fahrt_bilder, fahrt_bilder]:
    fehlt.append(f"project/kamera/regeln.json fahrt.bilder weicht von ablauf.fahrtMs ab (erwartet [{fahrt_bilder}, {fahrt_bilder}])")
if kamera["fahrt"]["kurve"] != "haus":
    fehlt.append("project/kamera/regeln.json fahrt.kurve ist nicht die Hauskurve")
if round(int(w["farben"]["gedaempftHex"][-2:], 16) / 255, 2) != 0.66:
    fehlt.append("gedaempftHex entspricht nicht 66 %")
if fehlt:
    print("VIDEO.json passt nicht zu VIDEO.md:\n  " + "\n  ".join(fehlt))
    sys.exit(1)
print(f"✓ VIDEO.json passt zu VIDEO.md ({len(erwartet)} Werte), {len(gemessen)} Schriftgrößen ab {s['kleinstePx']} px")
