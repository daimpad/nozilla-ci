"""Collagefiguren (COLLAGE.md): Stile und Schnipsel lesen, Angaben prüfen, eine Auswahl für ein Motiv schreiben.

    import collage
    collage.pruefe({"wie": "bob", "hut": "hut-helm"})        None oder der Satz, was nicht stimmt
    collage.auswahl(["bob", …], ["mittel"])                  Text für szenen.js: COLLAGE.lade(…) mit nur den genannten Figuren
"""
import functools, glob, json, os, re

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KERN, SCHNIPSEL = (os.path.join(CI, "project", "effekte", x) for x in ("kern", "collage"))
STUFEN = ("gross", "mittel", "klein")
HAENDE = ("greift", "locker", "offen", "zeigt", "daumen")
MIMIK = ("kneift", "braue", *("lippen-" + n for n in ("ruhig", "ernst", "laechelt", "lacht", "spricht", "o")))
ZWEITON = ("lippen-ruhig", "lippen-ernst", "lippen-laechelt", "lippen-spricht", "lippen-rot", "augen-hell", "augen-alt", "augen-zorn", "augen-wimpern")       # gibt es dunkler für dunkle Gesichter (-d)
# Ansicht von hinten, wie RUECK in collage.js: Köpfe im Profil und ohne Kinn leihen sich einen anderen
RUECK = {"a-kopf": "kopf-locken-h", "b-kopf": "kopf-scheitel-h", "c-kopf": "kopf-oma-h", "d-kopf": "kopf-kurz-h", "kopf-glatze": "kopf-ei-h", "kopf-stoppel": "kopf-oma-h",
         "kopf-lacht": "kopf-scheitel-h", "kopf-lang": "kopf-blume-h", "kopf-kaiser": "kopf-blume-h", "kopf-spiegel": "kopf-maehne-h", "kopf-kuss": "kopf-krause-h"}
# Feld des Stils → Vorsatz des Teils; ohne Teil steht dort nichts
TEILFELDER = {"kopf": "kopf", "mund": "mund", "augen": "augen", "brille": "brille", "hut": "hut", "hals": "hals", "kragen": "kragen",
              "rumpf": "rumpf", "rock": "rock", "aermel": "aermel", "hose": "hose", "schuh": "schuh"}
ZAHLEN = {"gesamt": (0.4, 1.8), "kopfMass": (0.4, 2), "mundMass": (0.5, 2), "brilleMass": (0.5, 2), "hutMass": (0.5, 2), "handMass": (0.5, 2),
          "schuhMass": (0.5, 2), "kragenMass": (0.5, 3), "halsLang": (0, 260), "halsDick": (0.3, 3)}
PAARE = {"rumpfMass": (0.4, 2.6), "beinMass": (0.3, 2.6), "armMass": (0.4, 2.6), "rockMass": (0.4, 2.6)}
SCHALTER = ("hosentraeger", "unten", "halsHinten")


@functools.lru_cache(None)
def _tabellen():
    text = open(os.path.join(KERN, "collage-stile.js"), encoding="utf-8").read()
    return [json.loads(re.search(rf"const {n} = (\{{.*?\n\}});", text, re.S).group(1)) for n in ("COLLAGE_STIL", "COLLAGE_KOPF")]


def stile():
    return _tabellen()[0]


def koepfe():
    """Was zu jedem Kopf gehört: kinn, lippe, auge, ton, blind, stumm, Lagen (collage-stile.js)."""
    return _tabellen()[1]


@functools.lru_cache(None)
def schnipsel(stufe):
    return json.load(open(os.path.join(SCHNIPSEL, f"teile-{stufe}.json"), encoding="utf-8"))


@functools.lru_cache(None)
def pakete():
    """Umrisse, Fotos und Rasterangaben der Pakete aus scripts/collage/pakete/<paket>.json: {paket: {"umrisse", "fotos", "wie"}}."""
    return {os.path.basename(p)[:-5]: json.load(open(p, encoding="utf-8")) for p in sorted(glob.glob(os.path.join(CI, "scripts", "collage", "pakete", "*.json")))}


def dingdateien(stufe):
    """dinge-<stufe>.json und je Paket dinge-<paket>-<stufe>.json."""
    return sorted(glob.glob(os.path.join(SCHNIPSEL, f"dinge-{stufe}.json")) + glob.glob(os.path.join(SCHNIPSEL, f"dinge-*-{stufe}.json")))


@functools.lru_cache(None)
def dinge(stufe):
    """Schnipsel der Dinge und Tiere aus Fotos (collage:telefon), Namen und Aufbau in requisiten-collage.js."""
    alle = {}
    for p in dingdateien(stufe):
        neu = json.load(open(p, encoding="utf-8"))
        if doppelt := sorted(set(alle) & set(neu)):
            raise ValueError(f"{os.path.basename(p)}: Teile, die es schon gibt: {', '.join(doppelt)}")
        alle.update(neu)
    return alle


def stil(wer):
    """Vollständiger Stil zu einem Namen oder zu {wie: Name, Feld: …}."""
    if isinstance(wer, str):
        return dict(stile()[wer])
    return {**(stile()[wer["wie"]] if "wie" in wer else {}), **wer}


def teile(wer):
    """Namen aller Teile einer Figur, wie COLLAGE.teile in collage.js."""
    c = stil(wer)
    c = {**c, **koepfe().get(c.get("kopf"), {})}
    paar = lambda v: list(v) if isinstance(v, list) else [v + "-o", v + "-u"]
    einzeln = [c.get(k) for k in ("kopf", "mund", "kinn", "augen", "brille", "hut", "hals", "kragen", "rumpf", "rock", "schuh")]
    alle = [t for t in einzeln if t] + (["traeger"] if c.get("hosentraeger") else []) + paar(c["aermel"]) + paar(c["hose"]) \
        + [f"{c.get('hand', 'l')}-{h}" for h in HAENDE] + ["arm-schlank-o", "zu-" + c.get("ton", "l"), *MIMIK] \
        + [RUECK.get(c[k], f"{c[k]}-h") for k in ("kopf", "rumpf")] + (["hut-kapuze-h"] if c.get("hut") == "hut-kapuze" else [])
    ton = lambda t: t + "-d" if c.get("ton") == "d" and t in ZWEITON else t
    return [ton(t) for t in alle] + ([ton(c["augen"]) + x for x in ("-li", "-re")] if c.get("augen") else [])


def pruefe(wer):
    """Satz zum ersten Fehler einer Angabe „collage“, sonst None."""
    if isinstance(wer, str):
        return None if wer in stile() else f"Collagefigur „{wer}“ gibt es nicht (KATALOG-COLLAGE.md)"
    if not isinstance(wer, dict) or wer.get("wie") not in stile():
        return "collage ist ein Name oder {wie: Name, Feld: …} (KATALOG-COLLAGE.md)"
    for k, v in wer.items():
        if k == "wie" or v is None and k in ("augen", "brille", "hut", "hals", "kragen", "rock", "mund"):
            continue
        if k in ZAHLEN:
            if type(v) not in (int, float) or not ZAHLEN[k][0] <= v <= ZAHLEN[k][1]:
                return f"collage: {k} ist eine Zahl von {ZAHLEN[k][0]} bis {ZAHLEN[k][1]}"
        elif k in PAARE:
            if not isinstance(v, list) or len(v) != 2 or not all(type(x) in (int, float) and PAARE[k][0] <= x <= PAARE[k][1] for x in v):
                return f"collage: {k} ist ein Paar von Zahlen von {PAARE[k][0]} bis {PAARE[k][1]}"
        elif k == "hutLage":
            if not isinstance(v, list) or len(v) not in (2, 3) or not all(type(x) in (int, float) for x in v) or max(map(abs, v[:2])) > 3:
                return "collage: hutLage ist [quer, tief] oder [quer, tief, Drehung], in Augenabständen und Grad"
        elif k in SCHALTER:
            if type(v) is not bool:
                return f"collage: {k} ist true oder false"
        elif k == "hand":
            if f"{v}-greift" not in schnipsel("mittel"):
                return f"collage: Hand „{v}“ gibt es nicht (KATALOG-COLLAGE.md)"
        elif k not in TEILFELDER:
            return f"collage: Das Feld „{k}“ gibt es nicht (COLLAGE.md)"
    c = {**stil(wer), **koepfe().get(stil(wer).get("kopf"), {})}
    if not any(c.get(k) for k in ("augen", "brille", "blind", "stumm")):     # sonst sähe man die Augen des Fotos, aus dem der Kopf stammt
        return "collage: Ein Gesicht braucht augen oder brille aus einem anderen Foto (COLLAGE.md, Was nie vorkommt)"
    fehlt = [t for t in teile(wer) if not isinstance(t, str) or t not in schnipsel("mittel")]
    return f"collage: Das Teil „{fehlt[0]}“ gibt es nicht (KATALOG-COLLAGE.md)" if fehlt else None


def auswahl(figuren, stufen):
    namen = list(dict.fromkeys(t for w in figuren for t in teile(w)))
    return "".join(f"COLLAGE.lade({json.dumps(s)},{json.dumps({n: schnipsel(s)[n] for n in namen}, ensure_ascii=False, separators=(',', ':'))});\n" for s in stufen)
