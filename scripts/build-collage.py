#!/usr/bin/env python3
"""Collagefiguren, Dinge und Tiere aus Fotos (COLLAGE.md): prüft Stile, Schnipsel und Quellen, schreibt KATALOG-COLLAGE.md und die Musterbogen.

    python3 scripts/build-collage.py            schreiben (Playwright nur, wenn der Musterbogen veraltet ist)
    python3 scripts/build-collage.py --check    prüfen, ob beides aktuell ist
    python3 scripts/build-collage.py --selbsttest    ob die Prüfung der Angaben meldet, was sie melden soll
"""
import base64
import hashlib
import json
import os
import re
import subprocess
import sys

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(CI, "scripts"))
import collage as C  # noqa: E402

ZIEL = os.path.join(CI, "KATALOG-COLLAGE.md")
BOGEN, STAND = (os.path.join(CI, "project", "assets", "collage", n) for n in ("musterbogen.png", "musterbogen.stand"))
DINGE, DINGSTAND = (os.path.join(CI, "project", "assets", "collage", n) for n in ("dinge.png", "dinge.stand"))
QUELLEN = os.path.join(CI, "scripts", "collage", "quellen.json")
NAHAUFNAHME = "hand-"                                      # Teile der großen Hand gibt es nur in der Stufe gross
FREI = {"Art Institute of Chicago", "ISO Republic", "Nappy", "Skitterphoto", "Picography", "WordPress Photos", "Negative Space", "Metropolitan Museum of Art"}     # Sammlungen unter CC0; die beiden Museen nur mit gemeinfreien Werken
EINZELN = {"Flickr", "iNaturalist", "Smithsonian National Museum of American History", "Smithsonian National Postal Museum"}     # dort hat jedes Bild seine eigene Lizenz: Sie steht beim Foto
LIZENZEN = {"CC0", "Public Domain Mark"}
# Vorsatz des Teils → Überschrift; Teile der ersten vier Figuren tragen statt dessen a-, b-, c-, d-
GRUPPEN = {"kopf": "Kopf", "lippen": "Lippen (für `mund`)", "augen": "Augen", "brille": "Brille", "hut": "Hut", "hals": "Hals", "kragen": "Kragen", "rumpf": "Rumpf",
           "aermel": "Ärmel", "arm": "Arm (für `aermel`)", "rock": "Rock", "hose": "Hose", "bein": "Bein (für `hose`)", "schuh": "Schuh"}


def pruefe():
    fehler, quellen = [], json.load(open(QUELLEN, encoding="utf-8"))
    fotos, herkunft, mittel, gross = quellen["fotos"], quellen["teile"], C.schnipsel("mittel"), C.schnipsel("gross")
    for s in C.STUFEN:
        t = C.schnipsel(s)
        anders = {n for n in set(t) ^ set(mittel) if s != "gross" or not n.startswith(NAHAUFNAHME)}
        if anders:
            fehler.append(f"teile-{s}.json: andere Teile als in der Stufe mittel: {sorted(anders)[:5]}")
        for n, x in t.items():
            if not base64.b64decode(x["png"])[:8] == b"\x89PNG\r\n\x1a\n":
                fehler.append(f"{s}/{n}: kein PNG")
    for n in gross:
        if not herkunft.get(n):
            fehler.append(f"{n}: Das Foto fehlt in scripts/collage/quellen.json")
        for f in herkunft.get(n, []):
            if f not in fotos:
                fehler.append(f"{n}: Foto {f} hat keine Seite in quellen.json")
    fehler += [f"quellen.json nennt „{n}“, das Teil gibt es nicht" for n in set(herkunft) - set(gross)]
    fehler += [f"Foto {k}: „{f['sammlung']}“ gibt nicht alles unter CC0 frei" for k, f in fotos.items() if f["sammlung"] not in FREI and not (f["sammlung"] in EINZELN and f.get("lizenz") in LIZENZEN)]
    fehler += pruefe_dinge(fotos)
    nummern = [c["nr"] for c in C.stile().values()]
    if nummern != list(range(1, len(nummern) + 1)):
        fehler.append("collage-stile.js: Die Nummern laufen nicht von 1 an durch")
    for n, c in C.stile().items():
        grund = C.pruefe({"wie": n, **{k: v for k, v in c.items() if k not in ("nr", "text")}})
        if grund:
            fehler.append(f"{n}: {grund}")
            continue
        # CC0 regelt das Urheberrecht, nicht das Recht am eigenen Bild: Kein Gesicht darf eine einzelne Person zeigen
        k = {**c, **C.koepfe().get(c["kopf"], {})}
        kopf, foto = set(herkunft[c["kopf"]]), lambda t: set(herkunft.get(t, []))
        if not k.get("blind") and not k.get("stumm") and not any(k.get(x) and not foto(k[x]) & kopf for x in ("augen", "brille")):
            fehler.append(f"{n}: Die Augen stammen aus demselben Foto wie der Kopf")
        if not k.get("stumm"):
            fehler += [f"{n}: {t} stammt aus demselben Foto wie der Kopf" for t in {c.get("mund"), *(k.get("tausch", {}).get(t, t) for t in C.MIMIK)} if t and foto(t) & kopf]
    return fehler


def pruefe_dinge(fotos):
    """Dinge und Tiere aus Fotos: jede Stufe dieselben Teile, jedes mit Umriss und Foto, jedes in einem Requisit gebraucht."""
    umrisse = json.load(open(os.path.join(CI, "scripts", "collage", "umrisse-dinge.json"), encoding="utf-8"))
    fehler = [f"{n}: Foto {u['foto']} hat keine Seite in quellen.json" for n, u in umrisse.items() if u["foto"] not in fotos]
    for s in C.STUFEN:
        teile = C.dinge(s)
        fehler += [f"dinge-{s}.json: „{n}“ gibt es nicht überall" for n in sorted(set(teile) ^ set(umrisse))]
        fehler += [f"dinge-{s}.json: {n} ist kein PNG" for n, x in teile.items() if base64.b64decode(x["png"])[:8] != b"\x89PNG\r\n\x1a\n"]
    js = open(os.path.join(C.KERN, "requisiten-collage.js"), encoding="utf-8").read()
    genannt = set(re.findall(r'"([a-z]+(?:-[a-z]+)?)"', js))
    fehler += [f"{n}: Kein Ding in requisiten-collage.js benutzt das Teil" for n in umrisse if n not in genannt]
    benutzt = {u["foto"] for u in umrisse.values()}
    return fehler + [f"quellen.json nennt das Foto {k}, kein Ding benutzt es" for k in fotos if k.startswith("D-") and k not in benutzt]


def stand_dinge():
    h = hashlib.sha256()
    for p in (os.path.join(C.KERN, "requisiten-collage.js"), os.path.join(C.KERN, "requisit.js"), os.path.join(CI, "scripts", "collage", "bogen-dinge.mjs"), *(os.path.join(C.SCHNIPSEL, f"dinge-{s}.json") for s in C.STUFEN)):
        h.update(open(p, "rb").read().replace(b"\r\n", b"\n"))
    return h.hexdigest()


def gelesen(pfad):
    return open(pfad, encoding="utf-8").read().strip() if os.path.isfile(pfad) else None


def dinge_text():
    """Name und Zweck jedes Dings, wie requisiten-collage.js sie nennt."""
    js = open(os.path.join(C.KERN, "requisiten-collage.js"), encoding="utf-8").read()
    return re.findall(r'^    (\w+): \{ zweck: "([^"]+)"', js, re.M)


def stand():
    h = hashlib.sha256()
    for p in (os.path.join(C.KERN, "collage-stile.js"), os.path.join(C.KERN, "collage.js"), os.path.join(C.SCHNIPSEL, "teile-mittel.json"), os.path.join(CI, "scripts", "collage", "bogen.mjs")):
        h.update(open(p, "rb").read().replace(b"\r\n", b"\n"))
    return h.hexdigest()


def bogen(ziel=None):
    r = subprocess.run(["node", os.path.join(CI, "scripts", "collage", "bogen.mjs"), *([ziel] if ziel else [])], capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        sys.exit("✗ Collagefiguren: Der Musterbogen lässt sich nicht zeichnen\n" + r.stderr.strip()[-1500:])
    return json.loads(r.stdout)


def katalog(hoch):
    quellen = json.load(open(QUELLEN, encoding="utf-8"))
    z = ["# Katalog der Collagefiguren", "",
         "Erzeugt von `scripts/build-collage.py`, nicht von Hand ändern. Wann und wie sie auftreten, steht in [`COLLAGE.md`](./COLLAGE.md).", "",
         "![Musterbogen der Collagefiguren](./project/assets/collage/musterbogen.png)", "", "## Figuren", "",
         "Höhe in Bildpunkten bei der Vorgabe `g: 6`; die Hausfigur misst dort 570.", "", "| Nr. | Name | Wer | Höhe |", "|---|---|---|---|"]
    z += [f"| {c['nr']} | `{n}` | {c['text']} | {hoch[n]} |" for n, c in C.stile().items()]
    z += ["", "## Teile zum Kombinieren", "",
          "In `{\"wie\": Name, …}` ersetzt jedes Feld ein Teil. Ärmel und Hose nennen das Paar ohne `-o` (oben) und `-u` (unten) oder beide einzeln als Liste. "
          "Teile mit `a-` bis `d-` stammen von `lockig`, `rundbrille`, `kappe` und `blumenbart`.", ""]
    # nicht zum Aussuchen: Rückansichten, halbe Augenstreifen, Mimik und Kiefer wählt collage.js selbst
    teile = sorted(t for t in C.schnipsel("mittel") if not re.search(r"^(lippen|augen)-.*-d$|-(h|li|re|kinn)$|^(kinn-|zu-|kneift$|braue$)", t))
    for v, titel in GRUPPEN.items():
        namen = [t for t in teile if t.startswith(v + "-")]
        paare = [t[:-2] for t in namen if t.endswith("-o") and t[:-2] + "-u" in namen] if v in ("aermel", "arm", "hose", "bein") else []
        rest = [t for t in namen if t[:-2] not in paare]
        z += [f"- **{titel}**: " + ", ".join(f"`{t}`" for t in paare + rest)]
    rest = [t for t in teile if t.split("-")[0] not in GRUPPEN]
    z += ["- **Weitere**: " + ", ".join(f"`{t}`" for t in rest), "", "## Dinge und Tiere", "",
          "In einer Handlung mit Vorsatz, etwa `\"art\": \"collage:telefon\"`. Maß, Griff und Werte stehen in [`KATALOG-REQUISITEN.md`](./KATALOG-REQUISITEN.md).", "",
          "![Musterbogen der Dinge und Tiere](./project/assets/collage/dinge.png)", "", *[f"- `collage:{n}` {t}" for n, t in dinge_text()], "", "## Bildquellen", "",
          f"Abgerufen am {'.'.join(str(int(x)) for x in reversed(quellen['abgerufen'].split('-')))}, die Dinge und Tiere am 2.1.2027, alle {quellen['lizenz']}; wo eine Seite einzelne Bilder gemeinfrei nennt (Public Domain Mark), steht es dabei. "
          "Welches Teil aus welchem Foto stammt, steht in `scripts/collage/quellen.json` und `umrisse-dinge.json`.", ""]
    for s in sorted(FREI | EINZELN):
        l = [f for f in quellen["fotos"].values() if f["sammlung"] == s]
        if l:
            z += [f"- **{s}** ({len(l)}): " + ", ".join(f"[{i + 1}]({f['url']})" + (" (Public Domain Mark)" if f.get("lizenz") == "Public Domain Mark" else "") for i, f in enumerate(l))]
    return "\n".join(z) + "\n"


def selbsttest():
    faelle = [("bob", None), ({"wie": "bob", "hut": "hut-helm", "gesamt": 1.2}, None), ({"wie": "bob", "mund": None}, None), ({"wie": "jeans", "augen": None}, "anderen Foto"), ("bobb", "gibt es nicht"),
              ({"hut": "hut-helm"}, "ein Name oder"), ({"wie": "bob", "hut": "hut-krone"}, "hut-krone"), ({"wie": "bob", "nase": "nase-rund"}, "„nase“"),
              ({"wie": "bob", "gesamt": 4}, "gesamt"), ({"wie": "bob", "rumpfMass": 1}, "rumpfMass"), ({"wie": "bob", "hand": "x"}, "Hand")]
    falsch = [f"{w}: {C.pruefe(w)}" for w, soll in faelle if (C.pruefe(w) is None) != (soll is None) or soll and soll not in C.pruefe(w)]
    if falsch:
        sys.exit("✗ Selbsttest Collagefiguren:\n  " + "\n  ".join(falsch))
    print(f"✓ Selbsttest Collagefiguren: {len(faelle)} Angaben")


def main():
    if "--selbsttest" in sys.argv:
        return selbsttest()
    fehler, check = pruefe(), "--check" in sys.argv
    if fehler:
        sys.exit("✗ Collagefiguren:\n  " + "\n  ".join(fehler))
    jetzt = stand()
    aktuell = os.path.isfile(BOGEN) and os.path.isfile(STAND) and open(STAND, encoding="utf-8").read().strip() == jetzt
    jetzt_dinge = stand_dinge()
    dinge_aktuell = os.path.isfile(DINGE) and gelesen(DINGSTAND) == jetzt_dinge
    if check:
        if not dinge_aktuell:
            sys.exit("✗ Musterbogen der Dinge und Tiere ist veraltet: python3 scripts/build-collage.py")
        if not aktuell:
            sys.exit("✗ Musterbogen der Collagefiguren ist veraltet: python3 scripts/build-collage.py")
        if not os.path.isfile(ZIEL) or open(ZIEL, encoding="utf-8").read() != katalog(bogen()):
            sys.exit("✗ KATALOG-COLLAGE.md ist veraltet: python3 scripts/build-collage.py")
    else:
        os.makedirs(os.path.dirname(BOGEN), exist_ok=True)
        text = katalog(bogen(None if aktuell else BOGEN))
        if not dinge_aktuell:
            r = subprocess.run(["node", os.path.join(CI, "scripts", "collage", "bogen-dinge.mjs"), DINGE], capture_output=True, text=True, encoding="utf-8")
            if r.returncode:
                sys.exit("✗ Dinge und Tiere: Der Musterbogen lässt sich nicht zeichnen\n" + r.stderr.strip()[-1500:])
            from PIL import Image
            Image.open(DINGE).convert("RGB").quantize(12, dither=Image.Dither.NONE).save(DINGE, optimize=True)
            with open(DINGSTAND, "w", encoding="utf-8") as fh:
                fh.write(jetzt_dinge + "\n")
        if not aktuell:                       # zwölf Töne genügen dem Raster und sparen zwei Drittel der Datei
            from PIL import Image
            Image.open(BOGEN).convert("RGB").quantize(12, dither=Image.Dither.NONE).save(BOGEN, optimize=True)
        with open(ZIEL, "w", encoding="utf-8") as fh:
            fh.write(text)
        with open(STAND, "w", encoding="utf-8") as fh:
            fh.write(jetzt + "\n")
    print(f"✓ {len(C.stile())} Collagefiguren aus {len(C.schnipsel('gross'))} Teilen, in jedem Gesicht Augen und Lippen aus einem anderen Foto als der Kopf; dazu {len(dinge_text())} Dinge und Tiere")


if __name__ == "__main__":
    main()
