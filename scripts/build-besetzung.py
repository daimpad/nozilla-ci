#!/usr/bin/env python3
"""Besetzung der Motive: Welche Figuren eines Motivs lassen sich durch Collagefiguren ersetzen? (COLLAGE.md, Motiv mit Collagefigur)

Jedes Motiv mit einer beweglichen Hausfigur gibt es in zwei Fassungen: gezeichnet (Vorgabe) und mit Collagefiguren. Hier läuft jedes
Motiv einmal im Browser (scripts/effekt-bilder.mjs, "rollen"), gemessen werden seine Figuren und wie genau die Hände der Collagefigur
ihr Ziel treffen. Ergebnis ist project/effekte/besetzung.json: je Motiv die Figuren mit der Collagefigur, die ohne eigene Angabe einspringt.

    python3 scripts/build-besetzung.py                 fehlende und geänderte Motive messen (Playwright)
    python3 scripts/build-besetzung.py <paket …>       diese Pakete messen
    python3 scripts/build-besetzung.py --alle          alle messen (etwa 8 Minuten)
    python3 scripts/build-besetzung.py --check         Datei prüfen, ohne Browser
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import zlib

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import collage  # noqa: E402

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORT = os.path.join(CI, "project", "effekte")
BESETZUNG = os.path.join(ORT, "besetzung.json")

HOCH = 200              # Bildpunkte: Kleinere Figuren sind als Fotoschnipsel auf dem Telefon nicht mehr zu erkennen (bis 2. 1. 2027: 150)
DANEBEN = 7             # Einheiten, um die eine Hand ihr Ziel weiter verfehlen darf als die gezeichnete; eine Hand ist rund 10 breit

# Wer ohne Angabe einspringt, nach dem Merkmal des Kopfes; der erste passende Ausdruck gilt, bei zwei gleichen Figuren der nächste freie.
# Ein Merkmal, das man in der Totale wiedererkennt, bleibt erhalten: Wer einen Bart trägt, trägt ihn auch als Schnipsel
STANDARD = [
    (r"kopfhoerer|hoerer", ["kopfhoerer"]), (r"helm", ["helm"]), (r"kopftuch|tuch|turban|schal", ["kopftuch"]),
    (r"stroh", ["strohhut", "ringel"]), (r"schirm(muetze)?$|kappe", ["kappe", "raglan"]), (r"schieber|basken|barett", ["anzug", "ringel"]),
    (r"bommel", ["bommel", "wandern"]), (r"beanie|muetze", ["wandern", "bommel"]), (r"zylinder|melone|fedora|hut", ["kugel", "langhals"]),
    (r"langer-?bart|walross", ["blumenbart", "tweed"]), (r"schnauz|zwirbel", ["traeger", "guertel"]), (r"bart", ["sakko", "leinen"]),
    (r"zwei-knoten", ["blumen", "chefin"]), (r"dutt|knoten", ["kollegin", "chefin"]), (r"grosse-brille|sonne", ["bob", "trench"]),
    (r"brille|monokel|eckig", ["rundbrille", "polo"]), (r"halbglatz", ["tweed", "karo"]), (r"glatz", ["karo", "tweed"]),
    (r"zopf|zoepfe|schwanz", ["stepp", "stehkragen"]), (r"bob", ["jackett", "henley"]), (r"cornrows|locs", ["offenjacke", "afro"]),
    (r"afro", ["afro", "sommerkleid"]), (r"stirnband|band|haarreif", ["sommerkleid", "sonnenhut"]), (r"grau", ["haekel", "kette"]),
    (r"maehne|locken", ["lockig", "krawatte"]), (r"locke", ["blazer", "krawatte"]), (r"lang|wellen|halboffen|pilz", ["henley", "bluse"]),
    (r"tolle|scheitel|undercut|kurz", ["einstecktuch", "jeans"]), (r"zerzaust|busch|bueschel|igel|haar", ["karohemd", "gras"]),
    (r"", ["raglan", "jeans", "stepp", "leinen", "polo", "bluse", "trench", "karohemd", "henley", "mantel", "krawatte", "jackett"]),
]
ERSATZ = ["raglan", "henley", "polo", "mantel", "leinen", "trench", "krawatte", "bluse", "jeans", "chefin"]

# Angesehen und ausgeschlossen: Motiv oder Motiv/Figur → warum die Collagefassung dort nicht trägt
NICHT = {
    "zerrspiegel": "die Spiegelbilder verzerren die gezeichnete Figur",
    "suendenbock": "der Bock steht auf dem Körper der Hausfigur",
    "platzhirsch": "der Hirsch sitzt auf dem Körper der Hausfigur",
    "fahrrad-zu-dritt": "die Beine der Schnipsel treffen die Pedale nicht",
    "jahr": "Haar und Bart wachsen als Zeichnung auf dem Kopf",
    "werkzeug-mit-karabiner": "in der Nahaufnahme kreuzen sich die Beine der Schnipsel",
    "papiertueten": "die Tüten sitzen auf dem Kopf der Hausfigur",
    "wasserkopf": "der große Kopf sitzt auf dem der Hausfigur",
}
# Schräg von oben gezeichnet (isometrisch): Der flache Schnipsel steht schief im Raum, die Figur bleibt gezeichnet (Auftraggeber, 2. 1. 2027)
SCHRAEG = (
    "rueckgaengig", "schalter", "kabelsalat", "formular", "niesen", "drucker", "weite", "falscher-schatten", "waende", "augen", "tuersteher",
    "fossil", "roboter-beim-amt", "innen", "zeit", "marionetten", "geistertasten", "kipp", "suchfeld", "stille-post", "geraet", "karton", "stift",
    "streik", "flucht", "server", "update", "motorhaube", "haus-glas", "stuetzen", "schranke", "labor", "turm-auf-kloetzchen", "regaltreppe",
    "wohnzimmer-entrollt", "uhr", "montag", "orakel", "brunnen", "schatz", "bank", "durchs-raster", "roter-faden", "aktenstapel-1",
    "toaster-im-wartezimmer", "markt", "tuer", "spiegel-verzoegert", "publikum", "drehbuehne", "vulkan", "start", "tennis", "hochsprung", "schilder",
    "umriss", "randnotiz", "kohle", "trampelpfad", "paragrafenreiter", "wanderkabel-4", "aktenstapel-2", "aktenstapel-3", "aktenstapel-4", "stempel",
    "einfrieren", "umweg-aus-gewohnheit", "hoerer-faengt-auf", "alle-pumpen-mit", "tuersteher-spalt", "tuersteher-offen", "bank-leer",
    "drehbuehne-drei", "mosaik-am-boden", "wanderkabel-1", "wanderkabel-2", "wanderkabel-3", "leerer-stuhl-4",
)
NICHT.update({k: "das Bild zeigt den Raum schräg von oben" for k in SCHRAEG})
# Hier ist zweimal dieselbe Person gemeint (Spiegelbild, Fernglas, dieselbe Figur an einem anderen Ort)
GLEICH = ("doppel", "spiegel-verzoegert", "spiegel-widerspricht", "kopf-spiegel", "tempo", "tuer", "fernglas", "auge-am-fenster", "karte-wird-fenster",
          "immer-weiter-hinaus", "kulissenwechsel", "handlung", "konfetti-2", "klappmensch", "floss", "alle-pumpen-mit", "start-ohne-besatzung",
          "zug-ueber-den-fussweg-tragen")


def lies(pfad):
    with open(pfad, encoding="utf-8") as fh:
        return json.load(fh)


def stand(paket):
    """Prüfsumme der Zeichnung eines Pakets, wie in build-takt.py."""
    import hashlib
    with open(os.path.join(ORT, "pakete", paket, "effekte.js"), "rb") as fh:
        return hashlib.sha256(fh.read().replace(b"\r\n", b"\n")).hexdigest()[:12]


def moeglich(e):
    """Eigene Bühne; auf einer Szene des Films stehen Figuren aus build-kamera.py, die es nicht als Schnipsel gibt."""
    return not e.get("vorlage") and e["paket"] != "kern" and not e.get("leinwand")


def standard(kennung, namen):
    """{Figur des Motivs: Collagefigur}, jede höchstens einmal; wer von mehreren passenden beginnt, wechselt von Motiv zu Motiv."""
    aus, belegt, wurf = {}, set(), zlib.crc32(kennung.encode())
    for n in sorted(namen, key=lambda n: ("#" in n, n == "")):       # wer mehrmals im Bild steht („dutt#2“), kommt nach allen anderen
        gleich = next((m for m in aus if m.split("#")[0] == n.split("#")[0]), None) if kennung in GLEICH else None
        if gleich is not None:
            aus[n] = aus[gleich]
            continue
        merkmal = re.sub(r"^p\d+-|#\d+$", "", n)
        wahl = next(w for m, w in STANDARD if re.search(m, merkmal))
        ab = wurf % len(wahl)
        aus[n] = next(w for w in [*wahl[ab:], *wahl[:ab], *ERSATZ] if w not in belegt)
        belegt.add(aus[n])
    return aus


def urteil(kennung, rollen):
    """{Figur: Collagefigur} und {Figur: Grund} aus der Messung."""
    gut, schlecht = [], {}
    for n, r in rollen.items():
        grund = NICHT.get(kennung) or NICHT.get(f"{kennung}/{n}")
        if grund:
            schlecht[n] = grund
        elif r["hoch"] < HOCH:
            schlecht[n] = f"nur {r['hoch']} Bildpunkte hoch"
        elif r["daneben"] > DANEBEN:
            schlecht[n] = f"die Hand verfehlt ihr Ziel in Bild {r['wo']} um {r['daneben']} Einheiten"
        else:
            gut.append(n)
    return standard(kennung, gut), schlecht


def messe(eintraege):
    """{kennung: {Figur: Messung}}, über alle Fassungen eines Motivs das schlechteste Bild."""
    dran = [(k, v) for k, e in eintraege.items() for v in e.get("varianten") or [""]]
    auftrag = [{"js": eintraege[k]["js"], "paket": eintraege[k]["paket"], "variante": v, "rollen": True} for k, v in dran]
    teile = min(4, os.cpu_count() or 1, len(auftrag))       # die Seiten eines Browsers rechnen nacheinander, mehrere Browser zugleich
    werte = [None] * len(auftrag)
    with tempfile.TemporaryDirectory(prefix="besetzung-") as o:
        laeufe = []
        for i in range(teile):
            von, nach = os.path.join(o, f"auftrag-{i}.json"), os.path.join(o, f"werte-{i}.json")
            with open(von, "w", encoding="utf-8") as fh:
                json.dump({"effekte": auftrag[i::teile]}, fh)
            laeufe.append((subprocess.Popen(["node", os.path.join(CI, "scripts", "effekt-bilder.mjs"), von, nach]), nach))
        if any([lauf.wait() for lauf, _ in laeufe]):
            sys.exit("✗ Besetzung: Die Motive lassen sich nicht messen")
        for i, (_, nach) in enumerate(laeufe):
            werte[i::teile] = lies(nach)
    aus = {k: {} for k in eintraege}
    for (k, _), rollen in zip(dran, werte):
        for n, r in rollen.items():
            da = aus[k].setdefault(n, r)
            da["hoch"] = max(da["hoch"], r["hoch"])
            if r["daneben"] > da["daneben"]:
                da["daneben"], da["wo"] = r["daneben"], r["wo"]
    return aus


def schreibe(alle):
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    kopf = ("Erzeugt von scripts/build-besetzung.py: je Motiv seine Figuren (Name des Kopfes, leer: ohne Merkmal) mit der Collagefigur, "
            "die ohne eigene Angabe einspringt; nicht: Figuren, die gezeichnet bleiben, und warum; stand ist die Prüfsumme des Pakets")
    with open(BESETZUNG + ".partial", "w", encoding="utf-8", newline="\n") as fh:
        fh.write('{"erklaerung": ' + j(kopf) + ',\n "motive": {\n' + ",\n".join(f"  {j(k)}: {j(alle[k])}" for k in sorted(alle)) + "}}\n")
    os.replace(BESETZUNG + ".partial", BESETZUNG)


def main():
    register = {k: e for k, e in lies(os.path.join(ORT, "register.json"))["effekte"].items() if moeglich(e)}
    staende = {p: stand(p) for p in {e["paket"] for e in register.values()}}
    da = {k: v for k, v in (lies(BESETZUNG)["motive"] if os.path.isfile(BESETZUNG) else {}).items() if k in register}
    alt = [k for k, e in register.items() if k not in da or da[k]["stand"] != staende[e["paket"]]]
    fremd = {k.split("/")[0] for k in NICHT} - set(register)
    if fremd:
        sys.exit(f"✗ Besetzung: NICHT nennt Motive, die es nicht gibt: {', '.join(sorted(fremd))}")
    if "--check" in sys.argv:
        fehler = [f"{k}: {f}" for k, v in da.items() for w in v["figuren"].values() if (f := collage.pruefe(w))]
        fehler += [f"{k}: Die Figur „{n}“ ist ausgeschlossen, steht aber in der Datei" for k, v in da.items() for n in v["figuren"] if NICHT.get(k) or NICHT.get(f"{k}/{n}")]
        if fehler:
            sys.exit("✗ besetzung.json:\n  " + "\n  ".join(fehler))
        if alt:         # kein Fehler, wie beim Takt: Bis dahin bleibt das Motiv gezeichnet oder gilt die alte Messung
            print(f"Hinweis: {len(alt)} Motive neu messen (python3 scripts/build-besetzung.py): {', '.join(alt[:12])}{' …' if len(alt) > 12 else ''}")
        print(f"✓ Besetzung: {sum(bool(v['figuren']) for v in da.values())} Motive mit Collagefigur")
        return 0
    namen = [x for x in sys.argv[1:] if not x.startswith("--")]
    if set(namen) - set(staende):
        sys.exit(f"✗ Paket gibt es nicht: {', '.join(sorted(set(namen) - set(staende)))}")
    dran = {k: e for k, e in register.items() if "--alle" in sys.argv or e["paket"] in namen or not namen and k in alt}
    if dran:
        r = subprocess.run([sys.executable, os.path.join(CI, "scripts", "build-effekte.py"), "--szenen", *sorted({e["paket"] for e in dran.values()})])
        if r.returncode:
            return 1
        for k, rollen in messe(dran).items():
            da[k] = {"stand": staende[register[k]["paket"]], "gemessen": {n: [r["hoch"], r["daneben"], r["wo"]] for n, r in rollen.items()}}
    for k, v in da.items():
        gut, schlecht = urteil(k, {n: dict(zip(("hoch", "daneben", "wo"), r)) for n, r in v["gemessen"].items()})
        v.update(figuren=gut, nicht=schlecht)
    schreibe(da)
    print(f"✓ {len(dran)} Motive gemessen, {sum(bool(v['figuren']) for v in da.values())} von {len(da)} mit Collagefigur")
    return 0


if __name__ == "__main__":
    sys.exit(main())
