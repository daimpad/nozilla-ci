#!/usr/bin/env python3
"""Treffer der Spezialeffekte messen: Wann schlägt eine Bewegung auf? (EFFEKTE.md, Takt)

Die Hintergrundmusik gibt den Takt vor (VIDEO.md §6). Damit ein Motiv zu ihr passt, muss feststehen, in welchem
Bild etwas landet, anhält, einrastet oder umschlägt. Das wird gemessen, nicht von Hand gepflegt: Jeder Effekt läuft
einmal im Browser (scripts/effekt-bilder.mjs, "messen"), je Bild steht fest, wie viel der Fläche sich ändert.

    Treffer   ein Bild, nach dem die Bewegung abbricht, in dem das Bild umspringt oder eine Bewegung
              schlagartig beginnt; mit Stärke von 0 bis 1. Der stärkste ist der Höhepunkt.
    Ruhe      Bilder, in denen sich so gut wie nichts ändert. Dort darf scripts/effekte.py ein Bild
              länger halten oder überspringen, ohne dass es jemand sieht.
    Wucht     wie hart der Höhepunkt trifft, 0.5 bis 1 nach der bewegten Fläche; 0, wenn er weich ist
              (Nebel, Wasser, ein Schweben). Danach richtet sich der Akzent im Schlagzeug.

Ergebnis: project/effekte/takt.json. effekte.py legt damit die Treffer auf die Viertel, wenn die Szene
auf dem Raster der Musik liegt (stimme.raster).

    python3 scripts/build-takt.py                 fehlende und geänderte Effekte messen (Playwright)
    python3 scripts/build-takt.py <paket …>       diese Pakete messen
    python3 scripts/build-takt.py --alle          alle messen (etwa 7 Minuten)
    python3 scripts/build-takt.py --check         Datei prüfen; nennt Effekte, die neu zu messen sind
    python3 scripts/build-takt.py --selbsttest    Erkennung und Legen auf den Takt an gerechneten Verläufen
"""

import hashlib
import importlib.util
import json
import math
import os
import statistics
import subprocess
import sys
import tempfile

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORT = os.path.join(CI, "project", "effekte")
TAKT = os.path.join(ORT, "takt.json")

# Millionstel der Bildfläche: Darunter sieht niemand, ob ein Bild steht oder läuft (Blinzeln, Zittern einer Linie)
RUHE = 250
ABSTAND = 8             # Bilder zwischen zwei Treffern; näher beieinander sind sie einer
SCHWACH = 0.3           # schwächere Treffer zählen nicht
HOECHSTENS = 10         # Treffer je Effekt
HART = 0.6              # ab dieser Stärke (vor dem Teilen durch die größte) gilt der Höhepunkt als Schlag
FLAECHE = (5000, 30000) # Millionstel, die sich beim Höhepunkt ändern: bis hier halbe, ab hier volle Wucht
# Angesehen und berichtigt: Hier sitzt der Höhepunkt woanders als die größte gemessene Änderung
HAND = {
    "kulisse": 78,        # die Wand schlägt auf; gemessen war das Ende ihres Wackelns
    "karten": 202,        # das Kartenhaus liegt; gemessen war das Ende des Wackelns vor dem Einsturz
    "drei-karren-stein": 174,   # der winzige Stein liegt in der großen Hand; gemessen war ihr Hereinfahren
    "stein-mit-kerben": 183,    # ertappt, die Hände auf dem Rücken; gemessen war das Ausholen
    "klappmensch": 180,   # das letzte Blatt liegt, „Hat keine Zeit“; gemessen waren die Schritte danach
    # Zweite Durchsicht vom 26. 12. 2026: Große schwarze Dinge ändern beim Bewegen viel Fläche und zogen den Höhepunkt zu sich
    "anhang-auf-der-treppe": 148,   # der Koffer ist oben
    "aufzug": 91,                   # die Presse hat zugedrückt
    "ausbruch": 128,                # das Buch steht auf dem Boden
    "birne": 63,                    # die Birne trifft die Mauer
    "deckel-sucht-topf": 184,       # der passende Deckel sitzt
    "glas-halb-voll": 206,          # das leere Glas steht wieder da
    "hammer-fuer-alles": 22,        # der erste Nagel ist drin
    "kopier-kette": 175,            # die letzte Kopie hängt und ist nur noch ein Fleck
    "lochung": 63,                  # der Locher stanzt
    "marionetten": 160,             # der Faden zieht die Hand hoch
    "pfannkuchen": 52,              # der Pfannkuchen klebt an der Decke
    "punkttafel": 176,              # die dritte Tafel steht
    "reste-menue": 176,             # die Haube ist zu
    "rezept-ohne-mengen": 190,      # der Teig steckt in der Tür
    "schublade-zu": 83,             # die Schublade knallt zu
    "seil-durchs-nadeloehr": 53,    # das Seil stößt an die Nadel
    "sofa-im-treppenhaus": 111,     # das Sofa steckt fest
    "solo": 196,                    # die Lücke im Notenblatt schließt sich
    # Neue Motive vom 27. 12. 2026: Läuft die Bewegung bis zum Schluss, hielt die Messung das letzte Bild für einen Aufprall
    "alle-pumpen-mit": 294,         # alle drei drücken zugleich
    "boot-im-aktenmeer": 98,        # das Boot liegt frei zwischen den Akten
    "fahrrad-zu-dritt": 74,         # der Lenker schlägt ein
    "heisse-liste": 20,             # die Liste landet bei der Nächsten
    "karton-an-der-kasse": 93,      # die Hand ist oben
    "muehle-riemen": 240,           # das Brot ist fertig
    "sehrohr-ins-eigene-dach": 190, # das Auge schaut ins Zimmer
    "vertrag-an-faeden": 15,        # der Faden zieht den Arm hoch
    # Motive aus dem Glossar (ab Nr. 1000): Höhepunkt, wie ihn die Zeichnung setzt
    "zug-ueber-den-fussweg-tragen": 182,
    "wasserglas-zwischen-zwei-rohren": 211,
    "aufgemalter-trittstein": 124,
    "griff-in-den-kaktus": 190,
    "zahn-zu-viel": 129,
    "klinken-auf-der-anderen-seite": 196,
    "schoenere-steckdose": 62,
    "klavier-fuer-ein-lied": 245,
    "nussknacker-und-ziffernberg": 207,
    "stempel-am-schnellen-band": 148,
    "schirm-sucht-schublade": 152,
    "kommode-greift-nach-der-figur": 237,
    "einkaufswagen-bringt-die-kasse": 212,
    "ein-krug-sechs-glaeser": 69,
    "muenze-bleibt-in-der-hand": 202,
    "selbst-gesaegtes-puzzle": 166,
    "zeilen-an-der-leine": 200,
    "durchreiche": 103,
    "halbes-blatt-fremdes-blatt": 182,
    "haken-am-zaun": 172,
    "briefkasten-auf-briefkasten-zu": 183,
    "begruessung-mit-fehlversuchen": 155,
    "signalflaggen-auf-zwei-tuermen": 192,
    # Motive der Szenengruppen vom 27. 12. 2026: gemessen war der Auftakt, ein Zwischenschritt oder das letzte Bild
    "band-ohne-ende": 201,          # die Person bleibt stehen und sieht das Band
    "bus-zieht-strasse": 168,       # die Straße ist fertig gezogen
    "eisberg-am-kabel": 88,         # der zweite Rechner steht im Boot
    "hund-bringt-schild": 246,      # das dritte Schild steht
    "hund-bringt-schirm": 204,      # der Schirm springt auf
    "kasten-fuer-ideen": 59,        # die dritte Hand streckt ihren Zettel heraus
    "kaugummi-geloest": 130,        # der Kaugummi reißt ab
    "name-laeuft-weg": 92,          # der erste Buchstabe steht neben den Kästchen
    "riesenstift-zu-dritt": 140,    # die Linie wird ruhig
    "satz-ohne-gleis": 100,         # die Lokomotive fährt über das Ende des Gleises
    "schuh-am-ohr": 81,             # der Schuh ist am Ohr
    "stuhl-an-der-kette": 103,      # die ganze Kette ist zu sehen
    "topf-breiter-als-der-herd": 120,  # eine Runde des Löffels ist zu Ende
    "tuer-zwei-klinken": 242,       # die Tür steht offen
    "vier-kacheln": 111,            # die letzte Person dreht sich weg
    "weide-wird-karte": 110,        # die Karte ist ein Blatt in zwei Händen
    "wort-aus-zwei-reihen": 108,    # das Wort ist zusammen
    "zahl-angespuelt": 75,          # die Zahl liegt vor den Füßen
    "wand-mit-klappen": 164,
    "klopfen-in-der-muffe": 155,
    "pakete-im-flaschenhals": 125,
    "ruderboot-an-der-raumstation": 164,
    "wohnwagen-am-haus": 90,
    "stuhl-ueber-die-mauer": 184,
    "tennis-gegen-die-wand": 138,
    "tuer-im-freien-feld": 150,
    "telefon-im-leeren-haus": 196,
    "plakat-lied-und-brezel": 204,
    "schrauben-am-zoll": 208,
    "wer-hinter-dem-vorhang-steht": 144,
    "falte-an-der-dritten-schwelle": 112,
    "gekippte-treppe": 137,
    "turmfrisur-fuer-den-balken": 223,
    "leere-haltestelle": 160,
    "aufgelegt": 168,
    "eine-kugel-pro-atemzug": 247,
    "schrank-im-drehkreuz": 82,
    "zahl-am-mikrofon": 214,
    "zahl-auf-dem-knie": 184,
    "zeiger-faellt-ab": 175,
    "hustender-automat": 122,
    "see-auf-dem-tieflader": 152,
    "bibliothek-im-karton": 166,
    "nur-drei-stufen-sichtbar": 143,
    "leerer-teller-freundliches-nicken": 183,
    "pforte-mit-zahlentafeln": 216,
    "meer-im-hausfenster": 222,
    "knoten-in-der-schnur": 188,
    "leiter-regal-zaun": 124,
    "zwei-marktstaende": 60,
    "karton-mit-klingel": 112,
    "efeu-an-der-tuer": 66,
    "messer-und-gabel-getrennt": 206,
    "automat-legt-sich-hin": 84,
    "decke-fuer-den-kasten": 76,
    "promenade-um-die-pfuetze": 205,
    "geige-ohne-saitenkontakt": 194,
    "klavier-in-umschlaegen": 238,
    "bild-in-kleinen-wagen": 227,
    "koffer-durch-viele-haende": 212,
    "verhuellte-skulptur-auf-reisen": 222,
    "tanz-durch-die-wand": 138,
    "dreiecke-und-sterne": 222,
    "zwei-loeffel-ein-messbecher": 226,
    "kleiner-tisch-viele-blaetter": 184,
    "strasse-entsteht-beim-gehen": 183,
    "treppe-in-die-decke": 116,
    "regal-sortiert-sich-um": 172,
    "tausend-tassen-eine-schuessel": 188,
    "loeffel-fuer-den-automaten": 160,
    "griff-ans-foerderband": 82,
    "hoeflicher-trichter": 136,
    "ernte-der-pflanzschilder": 152,
    "erntewagen-bei-nacht": 212,
    "loeffel-fehlen": 148,
    "ue-verliert-seine-punkte": 92,
    "teppich-klopfen": 158,
    "sprung-hinter-dem-schmutz": 163,
    "schrank-als-erbstueck": 166,
    "dampfmaschine-im-neubau": 96,
    "ziffer-in-stein": 170,
    "tueren-nach-mass": 154,
    "universalschluessel-auf-reisen": 116,
    "papiertueten": 158,
    "tresor-ohne-nachbar": 205,
    "gemieteter-thron": 140,
    "stempel-auf-der-stirn": 181,
    "leiter-klappt-zusammen": 173,
    "koffer-mit-anhaenger": 142,
    "faehnchen-in-der-landschaft": 184,
    "drittes-faehnchen-daneben": 96,
    "faeden-zwischen-steckbrettern": 193,
    "kiste-ohne-platz": 226,
    "zwei-halbe-bilder": 150,
    "wollknaeuel-durch-die-stadt": 211,
    "karotte-aus-nudeln": 199,
    "kochen-aus-dem-gedaechtnis": 156,
    "haus-ohne-tuer": 186,
    "haus-zieht-um": 204,
    "gerahmte-socke": 202,
    "schrank-ueber-den-zaun": 152,
    "fenster-im-zaun": 102,
    "gedanke-am-nagel": 124,
    "kekse-unter-dem-kopfkissen": 188,
    "roboter-vor-dem-tabellenfoto": 122,
    "gemaltes-und-echtes-regal": 46,
    "hocker-auf-eine-hoehe": 190,
    "ein-schild-statt-vieler-zettel": 128,
    "umriss-wird-tasse": 52,
    "ruf-ins-archiv": 119,
    "mantel-mit-drei-anhaengern": 128,
    "banane-im-setzkasten": 194,
    "drei-gesten-ein-stempel": 116,
    "mobile-aus-haeusern": 62,
    "schnur-oeffnet-ein-fenster": 110,
    "hausnummer-bleibt-stehen": 214,
    "schirm-mit-kerbe": 156,
    "familienfoto-einer-zahl": 118,
    "offene-hand-am-apfelkorb": 152,
    "werkzeug-mit-karabiner": 63,
    "zahl-in-der-wueste": 74,
    "stecknadel-im-see": 190,
    "karteikarte-schaltet-licht-an": 80,
    "stollen-aus-tabellen": 184,
    "kacheln-mit-der-spachtel": 210,
    "langer-loeffel-volles-glas": 226,
    "pfahl-ruft-ueber-das-wasser": 228,
    "tabelle-als-beet": 193,
    "staub-auf-den-zahlen": 150,
    "hand-aus-der-kommode": 206,
    "eckiges-ersatzrad": 172,
    "im-durchschnitt-knietief": 164,
    "zwoelf-klingeln-zwei-wohnungen": 164,
    "haus-im-einmachglas": 218,
    "tabelle-im-eisfach": 208,
    "foto-vor-der-baustelle": 197,
    "tapeten-mit-klinken": 156,
    "abgerissene-blaetter-im-ordner": 226,
    "buch-so-gross-wie-ein-haus": 186,
    "klingelschnur-am-heuhaufen": 168,
    "steine-in-der-saftpresse": 222,
    "wuerfel-im-wuerfel": 226,
    "lampen-vor-der-schwarzen-tuer": 208,
    "kamera-auf-dem-kurzen-bein": 176,
    "zehn-kloetze-zu-einem": 142,
    "ecke-himmel": 222,
    "reissverschluss-mit-luecke": 98,
    "kuchenfoto-statt-mehl": 203,
    "fass-voller-listen": 156,
    "buerste-in-der-schatztruhe": 154,
    "stein-vor-der-offenen-tuer": 226,
    "loch-im-silo": 104,
    "bojen-gehen-unter": 188,
    "angel-im-datensee": 196,
    "wolke-mit-mietvertrag": 86,
    "drei-uhren-eine-gilt": 184,
    "doppelt-gegossen": 178,
    "zwei-baeume-einer-faellt-um": 228,
    "ordner-beim-versteckspiel": 164,
    "dieselbe-stunde-zweimal": 142,
    "teig-ueber-dem-rand": 78,
    "dinge-sortieren-sich-ein": 188,
    "satz-als-regal-zerlegt": 179,
    "kerbe-fehlt-im-laib": 90,
    "wort-als-baguette": 56,
    "wiese-mit-aktenschraenken": 212,
    "schuhloeffel-zur-miete": 180,
    "treppe-hinter-dem-aufzug": 106,
    "zweite-kulisse": 74,
    "rathaus-am-nagel": 207,
    "viereck-im-staub": 92,
    "haken-in-der-wand": 170,
}


def _lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def stand(paket):
    """Prüfsumme der Zeichnung eines Pakets. kern/ zählt nicht mit: Eine andere Hand verschiebt keinen Treffer."""
    with open(os.path.join(ORT, "pakete", paket, "effekte.js"), "rb") as fh:
        return hashlib.sha256(fh.read().replace(b"\r\n", b"\n")).hexdigest()[:12]


# ── Auswertung ─────────────────────────────────────────────────────────────
def treffer(werte):
    """([[Bild, Stärke], …], Härte) aus der Änderung je Bild; der Höhepunkt trägt die Stärke 1, seine Härte steht daneben."""
    n = len(werte)
    lebhaft = sorted(w for w in werte if w > RUHE)
    if not lebhaft:
        return [], 0
    voll = max(lebhaft[int(0.9 * (len(lebhaft) - 1))], 2000)
    v = [min(w / voll, 2.0) for w in werte]
    mittel = lambda a, b: statistics.fmean(v[max(a, 0):b]) if max(a, 0) < b and v[max(a, 0):b] else 0.0
    mitte = lambda a, b: statistics.median(v[max(a, 0):b]) if v[max(a, 0):b] else 0.0
    staerke = []
    for f in range(n):
        halt = min(mittel(f - 2, f + 1), v[f] * 1.5) - mittel(f + 1, f + 6)          # Bewegung bricht ab
        start = (min(mittel(f, f + 3), v[f] * 1.5) - mittel(f - 5, f)) * 0.8 if f > 2 else 0   # Bewegung setzt schlagartig ein
        sprung = v[f] - max(mitte(f - 6, f), mitte(f + 1, f + 7))                    # einzelnes Bild springt um
        staerke.append(max(halt, start, sprung, 0) if werte[f] > RUHE else 0)
    aus = []
    for f in sorted(range(n), key=lambda f: (-staerke[f], f)):
        if staerke[f] <= 0 or len(aus) == HOECHSTENS:
            break
        if all(abs(f - g) >= ABSTAND for g, _ in aus):
            aus.append((f, staerke[f]))
    groesste = aus[0][1] if aus else 0
    if groesste < SCHWACH / 2:      # gleichmäßige Bewegung ohne Schlag: Der Höhepunkt ist ihre schnellste Stelle
        glatt = [mittel(f - 3, f + 4) for f in range(n)]
        return [[max(range(n), key=lambda f: glatt[f]), 1.0]], 0
    return sorted([f, round(s / groesste, 2)] for f, s in aus if s / groesste >= SCHWACH), groesste


def wucht(werte, liste, haerte):
    """0, wenn der Höhepunkt weich ist, sonst 0.5 bis 1 nach der Fläche, die sich dabei bewegt."""
    if not liste or haerte < HART:
        return 0
    f = max(liste, key=lambda x: x[1])[0]
    klein, gross = FLAECHE
    anteil = math.log(max(max(werte[max(f - 2, 0):f + 3]), 1) / klein) / math.log(gross / klein)
    return round(0.5 + 0.5 * min(max(anteil, 0), 1), 2)


def mit_hand(kennung, liste, haerte):
    """Treffer und Härte mit dem Höhepunkt, den HAND für diesen Effekt nennt; er ist angesehen und zählt als Schlag."""
    if kennung not in HAND:
        return liste, haerte
    f = HAND[kennung]
    return sorted([[f, 1.0], *([g, round(s * 0.9, 2)] for g, s in liste if abs(g - f) >= ABSTAND)]), max(haerte, HART)


def ruhe(werte):
    """[[erstes, letztes], …] Strecken von Bildern, die sich vom vorigen so gut wie nicht unterscheiden."""
    aus = []
    for f in range(1, len(werte)):
        if werte[f] <= RUHE:
            if aus and aus[-1][1] == f - 1:
                aus[-1][1] = f
            else:
                aus.append([f, f])
    return aus


def laenge(e):
    """Bilder bis zum letzten Schluss des Effekts: Was danach kommt, führt im Musterbogen zum Anfang zurück und nie in den Film."""
    return max([e.get("ende") or 0, *(b for b, _ in e.get("enden", {}).values())]) or e["bilder"]


def auswertung(kennung, e, werte):
    """Eintrag in takt.json. Endet der Effekt auf Wunsch früher, stehen die Treffer bis dahin eigens unter „enden“:
    Dort ist oft ein anderer der stärkste."""
    film = werte[:laenge(e)]
    liste, haerte = mit_hand(kennung, *treffer(film))
    aus = {"bilder": len(werte), "treffer": liste, "wucht": wucht(film, liste, haerte) if e["lauf"] == "einmal" else 0, "ruhe": ruhe(film)}
    frueher = {b for b, _ in e.get("enden", {}).values() if b < len(film)}
    if frueher:
        kurz = {b: treffer(werte[:b]) for b in sorted(frueher)}
        aus["enden"] = {str(b): liste for b, (liste, _) in kurz.items()}
        aus["wucht_enden"] = {str(b): wucht(werte[:b], *x) for b, x in kurz.items()}
    return aus


# ── Messen ─────────────────────────────────────────────────────────────────
def messe(eintraege):
    """{kennung: Änderung je Bild} aus dem Browser."""
    auftraege = [{"js": e["js"], "paket": e["paket"], "variante": next(iter(e.get("varianten") or {}), ""), "messen": True}
                 for e in eintraege.values()]
    with tempfile.TemporaryDirectory(prefix="takt-") as o:
        von, nach = os.path.join(o, "auftrag.json"), os.path.join(o, "werte.json")
        with open(von, "w", encoding="utf-8") as fh:
            json.dump({"effekte": auftraege}, fh)
        if subprocess.run(["node", os.path.join(CI, "scripts", "effekt-bilder.mjs"), von, nach]).returncode:
            sys.exit("✗ Takt: Die Effekte lassen sich nicht messen")
        with open(nach, encoding="utf-8") as fh:
            return dict(zip(eintraege, json.load(fh)))


def lies():
    if not os.path.isfile(TAKT):
        return {}
    with open(TAKT, encoding="utf-8") as fh:
        return json.load(fh)["effekte"]


def schreibe(alle):
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    kopf = ("Erzeugt von scripts/build-takt.py: je Effekt die Treffer [Bild, Stärke] und die ruhigen Strecken "
            "[erstes, letztes Bild]; wucht 0 heißt weicher Höhepunkt; stand ist die Prüfsumme seines Pakets")
    with open(TAKT + ".partial", "w", encoding="utf-8", newline="\n") as fh:
        fh.write('{"erklaerung": ' + j(kopf) + ',\n "effekte": {\n'
                 + ",\n".join(f"  {j(k)}: {j(alle[k])}" for k in sorted(alle)) + "}}\n")
    os.replace(TAKT + ".partial", TAKT)


def veraltet(register, da, staende):
    return [k for k, e in register.items() if k not in da or da[k]["stand"] != staende[e["paket"]] or da[k]["bilder"] != e["bilder"]
            or "wucht" not in da[k]]


def selbsttest():
    EF = _lade("effekte.py", "effekte_takt")
    falsch = []

    def gleich(name, ist, soll):
        if ist != soll:
            falsch.append(f"{name}: {ist} statt {soll}")

    fall = [0] * 10 + [800 * i for i in range(1, 21)] + [0] * 30                 # wird schneller und schlägt in Bild 29 auf
    gleich("Aufschlag", treffer(fall)[0], [[29, 1.0]])
    gleich("Ruhe", ruhe(fall), [[1, 9], [30, 59]])
    schnitt = [0] * 40 + [90000] + [0] * 40                                       # das Bild springt einmal um
    gleich("Sprung", treffer(schnitt)[0], [[40, 1.0]])
    gleich("steht nur", treffer([0] * 50), ([], 0))
    gleich("gleichmäßig", len(treffer([0] + [5000 + i % 2 for i in range(60)] + [4000, 3000, 2000, 1200, 600, 300] + [0] * 9)[0]) >= 1, True)

    weich = [round(9000 * math.sin(math.pi * i / 60) ** 2) for i in range(61)]     # schwillt an und ab, nichts schlägt auf
    gleich("Wucht: großer Schlag, kleiner Schlag, kein Schlag", [wucht(w, *treffer(w)) for w in (schnitt, [w / 40 for w in schnitt], weich)], [1.0, 0.5, 0])

    viertel = {round(k * 75 / 7) for k in range(200)}
    t = {"treffer": [[20, 0.5], [47, 1.0], [70, 0.6]], "ruhe": [[25, 40], [52, 65]]}
    ab, plan, lage = EF.auf_takt(t, 90, 0, 0, 10, viertel.__contains__)
    gleich("alle Treffer liegen", [b in viertel for b, _ in lage], [True] * 3)
    gleich("jeder Treffer zeigt sein Bild", [plan[b - ab] for b, _ in lage], [20, 47, 70])
    gleich("nur in der Ruhe gedehnt", all(b - a in (0, 1) or b - a == 2 and any(v <= a + 1 <= w for v, w in t["ruhe"]) for a, b in zip(plan, plan[1:])), True)
    gleich("nichts fehlt am Rand", (plan[0], plan[-1]), (0, 89))
    gleich("Beginn der Szene wartet", ab, 0)
    ab, plan, lage = EF.auf_takt({"treffer": [[20, 0.4], [47, 1.0]], "ruhe": []}, 90, 0, 0, 10, viertel.__contains__)
    gleich("ohne Ruhe zählt der Höhepunkt", (ab + plan.index(47) in viertel, [b for b in plan if b]), (True, list(range(1, 90))))
    gleich("ohne Treffer bleibt alles", EF.auf_takt({"treffer": [], "ruhe": []}, 5, 12, 5, 5, viertel.__contains__), (12, [0, 1, 2, 3, 4], []))
    for x in falsch:
        print("✗", x)
    print("Selbsttest Takt", "fehlgeschlagen" if falsch else "bestanden")
    return 1 if falsch else 0


def main():
    if "--selbsttest" in sys.argv:
        return selbsttest()
    with open(os.path.join(ORT, "register.json"), encoding="utf-8") as fh:
        register = json.load(fh)["effekte"]
    staende = {p: stand(p) for p in {e["paket"] for e in register.values()}}
    da = {k: v for k, v in lies().items() if k in register}
    alt = veraltet(register, da, staende)
    if "--check" in sys.argv:
        kaputt = [k for k, v in da.items() if v["bilder"] == register[k]["bilder"]
                  and any(not 0 <= f < v["bilder"] for f, _ in v["treffer"])]
        if kaputt:
            sys.exit(f"✗ takt.json: Treffer außerhalb des Effekts: {', '.join(kaputt)}")
        # Kein Fehler: Wer ein Motiv ändert, soll nicht am Takt hängen bleiben. Ein ungemessenes läuft ungelegt.
        if alt:
            print(f"Hinweis: {len(alt)} Effekte neu messen (python3 scripts/build-takt.py): {', '.join(alt[:12])}{' …' if len(alt) > 12 else ''}")
        print(f"✓ Takt: {len(da) - len([k for k in alt if k in da])} von {len(register)} Effekten gemessen")
        return 0
    namen = [x for x in sys.argv[1:] if not x.startswith("--")]
    fremd = set(namen) - set(staende)
    if fremd:
        sys.exit(f"✗ Paket gibt es nicht: {', '.join(sorted(fremd))}")
    dran = {k: e for k, e in register.items() if "--alle" in sys.argv or e["paket"] in namen or not namen and k in alt}
    if dran:
        pakete = sorted({e["paket"] for e in dran.values()})
        r = subprocess.run([sys.executable, os.path.join(CI, "scripts", "build-effekte.py"), "--szenen", *pakete])
        if r.returncode:
            return 1
        for k, werte in messe(dran).items():
            da[k] = {"stand": staende[register[k]["paket"]], **auswertung(k, register[k], werte)}
    schreibe(da)
    print(f"✓ {len(dran)} Effekte gemessen, {len(da)} von {len(register)} in takt.json")
    # Das kleine Bild eines Motivs steht an seinem Höhepunkt, es gehört also zu jeder Messung
    return subprocess.run([sys.executable, os.path.join(CI, "scripts", "build-motivbilder.py")]).returncode


if __name__ == "__main__":
    sys.exit(main())
