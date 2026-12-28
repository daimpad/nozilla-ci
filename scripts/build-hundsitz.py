#!/usr/bin/env python3
"""Der Hund setzt sich: neun Lagen zwischen Stehen und Sitzen als Requisit einer Handlung (HANDLUNG.md).

Aufruf:
    python3 scripts/build-hundsitz.py            schreibt project/effekte/kern/requisiten-hund.js
    python3 scripts/build-hundsitz.py --check    prüft nur, ob die Datei zum Skript passt

Grundlage ist der Hund aus tier-hund.svg (Leib HUND_LEIB, Beine hund_beine): Der Rücken biegt sich an der Schulter,
der Hintern sinkt, die Keule klappt zusammen, Vorderpfoten und Kopf bleiben, wo sie sind. Leib, Beine und Schwanz
sind in jeder Lage eine Form, wie es TIERE.md verlangt.
"""
import json
import math
import os
import re
import sys

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, unary_union

ORT = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(ORT, "wesen"), ORT]
import modelle_probe as M  # noqa: E402

ZIEL = os.path.join(ORT, "..", "project", "effekte", "kern", "requisiten-hund.js")
LAGEN = 9
ACHSE = -31.0                # Höhe der Rückenachse im Stand
BUG, HALS = 6.0, 24.0        # zwischen Schulter und Hals biegt sich der Leib
WINKEL = 47.0                # so steil steht der Rücken im Sitzen
# Gelenke (z, y, Radius) von der Hüfte zur Pfote; nah, die fernen Beine stehen um FERN daneben
HINTEN = ([(-15.0, -29.5, 6.6), (-12.9, -19.5, 4.0), (-18.1, -11.0, 2.5), (-16.1, -3.8, 2.4), (-13.1, -2.7, 2.7)],
          [(-9.0, -13.5, 9.2), (0.0, -11.5, 6.0), (-7.0, -5.0, 3.4), (-3.0, -3.1, 2.7), (4.5, -2.7, 2.7)])
VORN = ([(16.1, -29.0, 5.4), (15.9, -19.0, 3.3), (16.8, -10.5, 2.5), (16.5, -3.9, 2.4), (18.9, -2.7, 2.7)],
        [(17.0, -33.0, 5.6), (16.4, -21.0, 3.5), (16.9, -10.5, 2.5), (16.5, -3.9, 2.4), (18.9, -2.7, 2.7)])
FERN = ((-5.0, -6.0), (3.2, -5.0))     # Versatz der fernen Beine: hinten und vorn, je im Stand und im Sitz
SCHWANZ = ([(-25.0, -37.0), (-28.5, -42.0), (-31.2, -48.5), (-31.0, -54.2)],
           [(-15.0, -7.0), (-22.0, -4.4), (-28.5, -4.6), (-34.0, -8.5)])


def weich(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def leib(t):
    """Umriss des Leibs mit Kopf: Punkte des Stands an der gebogenen Rückenachse."""
    N, achse, z0 = 400, {}, -30.0
    schritt = (HALS - z0) / N
    x, y = HALS - 1.0 * t, ACHSE - 4.5 * t
    for i in range(N + 1):
        z = HALS - i * schritt
        a = math.radians(WINKEL * t * weich((HALS - z) / (HALS - BUG)))
        achse[i] = (x, y, a)
        x, y = x - schritt * math.cos(a), y + schritt * math.sin(a)
    aus = []
    for z, h in punkte(M.HUND_LEIB):
        if z >= HALS:
            aus.append((z - 1.0 * t, h - 4.5 * t))
            continue
        X, Y, a = achse[min(N, round((HALS - z) / schritt))]
        q = h - ACHSE
        aus.append((X + q * math.sin(a), Y + q * math.cos(a)))
    return Polygon(aus).buffer(0)


def punkte(d, n=24):
    """Kubischer Pfad aus M, C, L, Z als Punkte."""
    teile, aus, zeichen = re.findall(r"[MCLZ]|-?\d+(?:\.\d+)?", d), [], ""
    i = 0
    while i < len(teile):
        if teile[i].isalpha():
            zeichen = teile[i]
            i += 1
            continue
        if zeichen in "ML":
            p = (float(teile[i]), float(teile[i + 1]))
            aus += [p] if zeichen == "M" else [tuple(aus[-1][k] + (p[k] - aus[-1][k]) * j / 8 for k in (0, 1)) for j in range(1, 9)]
            i += 2
        else:
            a, (b, c, e) = aus[-1], [(float(teile[i + 2 * k]), float(teile[i + 2 * k + 1])) for k in range(3)]
            for j in range(1, n + 1):
                u, v = j / n, 1 - j / n
                aus.append(tuple(v ** 3 * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u ** 3 * e[k] for k in (0, 1)))
            i += 6
    return aus


def zug(kette):
    """Glied an Glied: je zwei Kreise und ihre Hülle."""
    kreise = [Point(x, y).buffer(r, 24) for x, y, r in kette]
    return unary_union([a.union(b).convex_hull for a, b in zip(kreise, kreise[1:])])


def misch(a, b, t):
    return tuple(p + (q - p) * t for p, q in zip(a, b))


def rund(F, r):
    return F.buffer(r, 24).buffer(-2 * r, 24).buffer(r, 24)


def glatt(ring, schritt=1.1, zu=True):
    """Linie als Pfad aus Kurven durch gleich weit entfernte Punkte (Catmull-Rom)."""
    L = LineString(ring)
    n = max(4, round(L.length / schritt))
    P = [L.interpolate(i / n, normalized=True).coords[0] for i in range(n if zu else n + 1)]
    hol = (lambda i: P[i % len(P)]) if zu else (lambda i: P[max(0, min(len(P) - 1, i))])
    d = f"M{P[0][0]:.1f},{P[0][1]:.1f}C"
    teile = []
    for i in range(len(P) if zu else len(P) - 1):
        a, b, c, e = hol(i - 1), hol(i), hol(i + 1), hol(i + 2)
        teile.append(" ".join(f"{x:.1f},{y:.1f}" for x, y in ((b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6),
                                                             (c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6), c)))
    return d + " ".join(teile) + ("Z" if zu else "")


def lage(t):
    """(Umriss, Linien der nahen Beine) bei t = 0 (steht) bis 1 (sitzt)."""
    hinten = [misch(a, b, t) for a, b in zip(*HINTEN)]
    vorn = [misch(a, b, t) for a, b in zip(*VORN)]
    dz_h, dz_v = FERN[0][0] + (FERN[1][0] - FERN[0][0]) * t, FERN[0][1] + (FERN[1][1] - FERN[0][1]) * t
    fern = [zug([(x + dz_h, y, r * (1 - 0.1 * t)) for x, y, r in hinten]), zug([(x + dz_v, y, r) for x, y, r in vorn])]
    nah = [zug(hinten), zug(vorn)]
    s = [misch(a, b, t) for a, b in zip(*SCHWANZ)]
    schwanz = LineString([tuple((1 - u) ** 3 * s[0][k] + 3 * (1 - u) ** 2 * u * s[1][k] + 3 * (1 - u) * u * u * s[2][k] + u ** 3 * s[3][k]
                                for k in (0, 1)) for u in (i / 24 for i in range(25))]).buffer(1.9, 24)
    korpus = leib(t)
    alles = rund(unary_union([korpus, schwanz, *fern, *nah]), 1.4).intersection(box(-60, -80, 80, 0))
    linien = []
    # Sinkt der Hund, geht der Rücken ohne Linie in die Keule über
    for bein, hoch in ((nah[0], -23.5 + 2.0 * t), (nah[1], -20.5 + 0.5 * t)):
        feld = alles.buffer(-0.9).intersection(box(-9.0 if t > 0.3 and bein is nah[0] else -60, hoch, 80, 0))
        if bein is nah[1]:      # die nahe Keule liegt vor dem Vorderbein
            feld = feld.difference(nah[0].buffer(0.6))
        zuege = rund(bein, 1.0).exterior.intersection(feld)
        stuecke = [zuege] if zuege.geom_type == "LineString" else [g for g in getattr(zuege, "geoms", [])]
        if len(stuecke) > 1:
            m = linemerge(stuecke)
            stuecke = [m] if m.geom_type == "LineString" else list(m.geoms)
        linien += [list(g.coords) for g in stuecke if g.length > 4]
    aussen = max(alles.geoms, key=lambda g: g.area) if alles.geom_type != "Polygon" else alles
    return glatt(aussen.exterior.coords), "".join(glatt(l, zu=False) for l in linien)


def datei():
    lagen = [lage(i / (LAGEN - 1)) for i in range(LAGEN)]
    return f'''/* ============================================================================
   Der Hund, der sich setzt (HANDLUNG.md). Erzeugt von scripts/build-hundsitz.py, nicht von Hand ändern.
============================================================================ */
"use strict";
(() => {{
  const klemm = x => Math.min(Math.max(x, 0), 1);
  const LAGEN = {json.dumps(lagen)};
  Object.assign(REQUISIT, {{
    hund: {{ zweck: "Hund, er setzt sich (sitzt 0 bis 1) und schaut hoch; spiegel: true schaut nach links. Zweck wie in TIERE.md", gruppe: "draussen", b: 370, h: 262, griff: "fest", werte: {{ sitzt: 0 }},
      zeichne: (z, o) => {{
        const t = klemm(o.sitzt), i = Math.round(t * {LAGEN - 1}), [umriss, linien] = LAGEN[i], u = i / {LAGEN - 1}, s = 4.5, hoch = -4.5 * u, w = v => r1(v / (z.k * s) * 100) / 100;
        const lid = (o.f ?? 0) % 97 > 92, kopf = `<g transform="translate(${{r1(-u)}} ${{r1(hoch)}})"><path d="M27,-56C23,-55 21,-50 22,-44C23,-41 26,-41 27,-44C28,-48 29,-52 31,-56Z" fill="${{WEISS}}" stroke="${{INK}}" stroke-width="${{w(z.A)}}" stroke-linejoin="round"/><ellipse cx="46" cy="-47" rx="2.2" ry="1.8"/>${{lid ? `<path d="M32.7,-52h3.6" stroke="${{INK}}" stroke-width="${{w(z.I)}}" stroke-linecap="round"/>` : `<circle cx="34.5" cy="-52" r="1.8"/>`}}<path d="M38,-43C40,-42.5 42,-43 43,-44" fill="none" stroke="${{INK}}" stroke-width="${{w(z.I)}}" stroke-linecap="round"/></g>`;
        return `<g transform="scale(${{r1(z.k * s * (o.spiegel ? -1 : 1) * 100) / 100}} ${{r1(z.k * s * 100) / 100}})"><path d="${{umriss}}" fill="${{z.GRUEN}}" stroke="${{INK}}" stroke-width="${{w(z.A)}}" stroke-linejoin="round"/><path d="${{linien}}" fill="none" stroke="${{INK}}" stroke-width="${{w(z.A)}}" stroke-linecap="round" stroke-linejoin="round"/>${{kopf}}</g>`;
      }} }}
  }});
}})();
'''


if __name__ == "__main__":
    neu = datei()
    if "--check" in sys.argv:
        alt = open(ZIEL, encoding="utf-8").read() if os.path.exists(ZIEL) else ""
        sys.exit(0 if alt == neu else "requisiten-hund.js passt nicht zum Skript: python3 scripts/build-hundsitz.py")
    with open(ZIEL, "w", encoding="utf-8") as fh:
        fh.write(neu)
    print(os.path.relpath(ZIEL), len(neu) // 1024, "KB")
