"""Szenen für Spezialeffekte aus nozilla-ci bauen, mit data-id an jedem Ding und jeder Figur.

    from szenenbau import *                      (Pfad: siehe ANLEITUNG.md)
    z = {"amt": sz("amt", {"ort": "amt", "figuren": [...], "kamera": [...]}, 1.6)}
    schreibe("pakete/03-name", z, mass={"amt": mass("amt", 1.6)})

nozilla-ci wird nur gelesen; der Quelltext von build-kamera.py wird im Speicher ergänzt.
"""
import importlib.util, json, os, re, tempfile
HIER_ = os.path.dirname(os.path.abspath(__file__)); CI_ = os.path.normpath(HIER_ + "/../../..")
R = CI_ if os.path.isfile(CI_ + "/scripts/build-kamera.py") else os.environ.get("NOZILLA_CI", "/home/user/nozilla-ci"); P = R + "/scripts/build-kamera.py"
SZ = tempfile.mkdtemp(prefix="szenen-")
s=importlib.util.spec_from_file_location("bk",P);bk=importlib.util.module_from_spec(s)
src=open(P,encoding="utf-8").read()
def er(a,b,n):
    global src
    assert src.count(a)==n,(a,src.count(a)); src=src.replace(a,b)
NEU = "kennungen = False" in src       # build-kamera.py kennt data-id inzwischen selbst
if not NEU: er('''f'<g transform="translate({f(px)} {f(py)})">{svg}</g>\'''','''f'<g data-id="{did}"><g transform="translate({f(px)} {f(py)})">{svg}</g></g>\'''',2)
if not NEU: er('''bild = f'<g transform="translate({f(px)} {f(py)})">{BW.zeichne(t, KF * z)}</g>\'''','''bild = f'<g data-id="{fid}"><g transform="translate({f(px)} {f(py)})">{BW.zeichne(t, KF * z)}</g></g>\'''',1)
if not NEU: er('''bild = f'<g transform="translate({f(px)} {f(py)})">{unten}</g>\'''','''bild = f'<g data-id="{fid}"><g transform="translate({f(px)} {f(py)})">{unten}</g></g>\'''',1)
if not NEU: er('''bild = f'<g transform="translate({f(px)} {f(py)})">{BW.zeichne(oben, KF * z)}</g>\'''','''bild = f'<g data-id="{fid}"><g transform="translate({f(px)} {f(py)})">{BW.zeichne(oben, KF * z)}</g></g>\'''',1)
exec(compile(src,P,"exec"),bk.__dict__)
if NEU: bk.Szene.kennungen = True


def sz(name, d, tot=1, bild=0):
    """Szene als SVG. tot: Vergrößerung der Stufe „totale“, das Maß s im Bild ist bk.S0 * tot."""
    bk.STUFEN["totale"] = tot
    d = dict({"id": "kamera.szene." + name, "name": name, "version": "0.1.0", "status": "experimentell", "beschreibung": "x", "bilder": 60}, **d)
    json.dump(d, open(f"{SZ}/{name}.json", "w", encoding="utf-8"))
    return bk.Szene(f"{SZ}/{name}.json").bild(bild, name)

def mass(name, tot):
    """Grundflächen [r, l, z, a, b, h] der Dinge einer mit sz() gebauten Szene, dazu s und der Ort der Figuren."""
    bk.STUFEN["totale"] = tot
    s = bk.Szene(f"{SZ}/{name}.json"); fuss = {}
    for did, x in s.dinge.items():
        _, (a, b), h = bk._ding(x["ding"], 1, None, False, bk._links(x)); fuss[did] = [*x["ort"], a, b, h]
    return dict(fuss=fuss, s=bk.S0 * tot, figuren={k: list(v["ort"]) for k, v in s.figuren.items()})

def teil(ding, s=4):
    """Ein einzelnes Ding als SVG, Ursprung an seiner hinteren Bodenecke (Muster-Kennung server-raster)."""
    return bk._ding(ding, s)[0].replace("nz-raster", "server-raster")

def gruppe(svg, fid):
    """Alle Gruppen mit data-id = fid aus einem Szenen-SVG, etwa für gerechnete Figurenbilder."""
    aus, i = [], 0
    while (i := svg.find(f'<g data-id="{fid}">', i)) >= 0:
        t = 0
        for m in re.finditer(r"<g\b|</g>", svg[i:]):
            t += 1 if m.group(0) != "</g>" else -1
            if t == 0: aus.append(svg[i:i + m.end()]); i += m.end(); break
    return aus

def schreibe(ordner, szenen, mass=None, spur=None, teile=None):
    kurz = lambda x: re.sub(r"(\d+\.\d)\d+", r"\1", x)
    j = lambda x: json.dumps(x, ensure_ascii=False)
    t = "Object.assign(SZENEN," + j({k: kurz(v) for k, v in szenen.items()}) + ");\n"
    if mass: t += "Object.assign(MASS," + j(mass) + ");\n"
    if spur: t += "Object.assign(SPUR," + j({k: [kurz(x) for x in v] for k, v in spur.items()}) + ");\n"
    if teile: t += "Object.assign(TEILE," + j({k: kurz(v) for k, v in teile.items()}) + ");\n"
    open(ordner + "/szenen.js", "w", encoding="utf-8").write(t); print(ordner, len(t) // 1024, "KB")
