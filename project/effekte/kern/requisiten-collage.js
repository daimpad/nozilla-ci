/* ============================================================================
   Dinge und Tiere aus Fotos als Requisiten (COLLAGE.md, Dinge und Tiere): "art": "collage:telefon" in einer Handlung, mit denselben Handlungen wie ein
   gezeichnetes Ding. Die Schnipsel liegen in project/effekte/collage/dinge-*.json, geschnitten von scripts/collage/teile_dinge.py.

   Orte stehen in Tausendsteln der längsten Seite des Fotos, wie in umrisse-dinge.json.
     fuss     Fußpunkt, weite  Breite, die b entspricht, mass  Höhe
     lagen(o) die Schnipsel von hinten nach vorn: { teil, um: Drehpunkt, zu: wohin er kommt, dreh, mass, rand: Strichstärke } oder fertiges SVG
   COLLAGEDING.defs([[art, Stufe], …])   die Bilder dazu, einmal je Zeichnung in <defs>;  .stufe(Bildpunkte)  die Stufe zur längsten Seite im Bild
============================================================================ */
"use strict";
const COLLAGEDING = (() => {
  const T_ = { gross: {}, mittel: {}, klein: {} }, lade = (stufe, teile) => Object.assign(T_[stufe], teile), stufe = px => px > 520 ? "gross" : px > 250 ? "mittel" : "klein";
  const z2 = v => Math.round(v * 100) / 100, z4 = v => Math.round(v * 1e4) / 1e4, P = L => "M" + L.map(p => p[0] / 2 + "," + p[1] / 2).join("L") + "Z";
  const teil = (st, n) => { const t = T_[st][n]; if (!t) throw Error(`Collage: Ding „${n}“ fehlt in der Stufe ${st}`); return t; };
  const id = (st, n) => `cd-${st[0]}-${n}`;
  const defs = L => [...new Set(L.flatMap(([a, st]) => REQUISIT[a].teile.map(n => st + "|" + n)))].map(k => {
    const [st, n] = k.split("|"), t = teil(st, n);
    return `<g id="${id(st, n)}"><path d="${[t.s, ...(t.l || [])].map(P).join("")}" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-linejoin="round" paint-order="stroke"/><image width="${t.b / 2}" height="${t.h / 2}" href="data:image/png;base64,${t.png}"/></g>`;
  }).join("");
  /* Im Legetrick rückt ein Schnipsel in kleinen Sprüngen, nicht fließend */
  const ruck = (v, n = 6) => Math.round((v || 0) * n) / n;
  const kopf = (rumpf, haupt, um, grad) => o => [{ teil: rumpf }, { teil: haupt, um, dreh: grad * ruck(o.kopf), rand: 0.7 }], eins = teil => () => [{ teil }];
  /* Ein Blatt, das hinter der Oberkante hochkommt: gezeichnet, denn darauf kann etwas stehen */
  const blatt = (z, e, x, b, y, h, u) => u > 0.02 ? z.gruppe(z.kiste(-b / 2 * e, -h * u * e, b * e, (h * u + 60) * e) + z.zeilen(-b * 0.36 * e, (-h * u + 55) * e, b * 0.72 * e, Math.floor(Math.max(h * u - 30, 0) / 48), 48 * e), { x: x * e, y: y * e }) : "";
  const ding = d => {
    const e = d.b / d.weite, teile = [...new Set(d.lagen(d.werte, null).map(l => l.teil).concat(d.auch || []))];
    return { gruppe: "collage", griff: "fest", werte: {}, spiegelt: true, h: Math.round(d.mass * e), ...d, teile,
      an: d.an && [(d.an[0] - d.fuss[0]) * e, (d.an[1] - d.fuss[1]) * e], ...(d.sitz ? { sitz: [(d.sitz[0] - d.fuss[0]) * e, (d.sitz[1] - d.fuss[1]) * e] } : {}),
      zeichne(z, o) {
        const st = o.stufe || stufe(Math.max(d.b, d.mass * e) * z.k), [fx, fy] = d.fuss;
        const s = d.lagen(o, { z, e, x: x => (x - fx) * e, y: y => (y - fy) * e }).map(l => {
          if (typeof l === "string") return l;
          const t = teil(st, l.teil), um = l.um || [0, 0], zu = l.zu || um, m = z.k * e * (l.mass || 1) / t.q;
          return `<use href="#${id(st, l.teil)}" stroke-width="${z2(z.A * (l.rand || 0.95) / m)}" transform="translate(${z2((zu[0] - fx) * e * z.k)} ${z2((zu[1] - fy) * e * z.k)})${l.dreh ? ` rotate(${z2(l.dreh)})` : ""} scale(${z4(m)}) translate(${z2((t.x - um[0]) * t.q)} ${z2((t.y - um[1]) * t.q)})"/>`;
        }).join("");
        return !o.spiegel === !d.links ? s : `<g transform="scale(-1 1)">${s}</g>`;
      } };
  };
  /* Hörer: liegt auf der Gabel, hebt sich mit „hoerer“; die Schnur ist ein Tintenstrich und hängt an beiden Enden fest */
  const HOERER = [548, 150];
  const telefon = (o, Z) => {
    const u = ruck(o.hoerer, 12), zu = [548 - 50 * u, 150 - 300 * u], w = -16 * u, r = w * Math.PI / 180, ende = [zu[0] + (205 - 548) * Math.cos(r) - 215 * Math.sin(r), zu[1] + (205 - 548) * Math.sin(r) + 215 * Math.cos(r)];
    const A = Z && [[Z.x(ende[0]), Z.y(ende[1])], [Z.x(300), Z.y(745)]], d = Z && `M${A[0]}C${A[0][0] - 14},${A[0][1] + 46} ${A[1][0] - 46},${A[1][1] - 40} ${A[1]}`;
    return [...(Z ? [Z.z.zug(d, 6)] : []), { teil: "telefon" }, { teil: "telefon-hoerer", um: HOERER, zu, dreh: w }];
  };
  const alle = {
    telefon: { zweck: "Telefon mit Wählscheibe; hoerer 0 bis 1: der Hörer hebt sich", b: 150, weite: 802, mass: 766, fuss: [548, 821], griff: "vorn", an: [548, 110], werte: { hoerer: 0 }, lagen: telefon },
    hoerer: { zweck: "Telefonhörer, Muscheln links", b: 46, weite: 290, mass: 802, fuss: [0, 401], griff: "stiel", an: [40, 0], lagen: () => [{ teil: "telefon-hoerer", um: [548, 248], zu: [0, 0], dreh: 90 }] },
    ordner: { zweck: "Aktenordner, stehend", b: 48, weite: 304, mass: 878, fuss: [210, 903], griff: "vorn", lagen: eins("ordner") },
    ordnerstapel: { zweck: "Stapel liegender Aktenordner; menge: wie viele (1 bis 8)", b: 150, weite: 878, mass: 980, fuss: [0, 0], griff: "vorn", werte: { menge: 4 },
      waechst: o => 80 + 225 * Math.max(1, Math.min(8, Math.round(o.menge))), lagen: o => Array.from({ length: Math.max(1, Math.min(8, Math.round(o.menge))) }, (_, i) => ({ teil: "ordner", um: [58, 464], zu: [[0, 26, -18, 34, -30, 12, -8, 22][i], -225 * i], dreh: -90 })) },
    kaffeekanne: { zweck: "Kaffeekanne für den Herd", b: 120, weite: 746, mass: 842, fuss: [575, 880], griff: "henkel", an: [165, 380], lagen: eins("kaffeekanne") },
    tasse: { zweck: "volle Kaffeetasse auf der Untertasse, schräg von oben", b: 110, weite: 942, mass: 877, fuss: [516, 917], griff: "vorn", lagen: eins("tasse") },
    stuhl: { zweck: "Bauernstuhl aus Holz", b: 160, weite: 580, mass: 972, fuss: [340, 999], lagen: eins("stuhl") },
    sessel: { zweck: "Sessel mit Ohren, von vorn", b: 225, weite: 586, mass: 886, fuss: [361, 939], sitz: [361, 695], vorn: true, lagen: eins("sessel") },
    kuchen: { zweck: "ganze Torte, schräg von oben", b: 180, weite: 932, mass: 901, fuss: [489, 923], griff: "vorn", lagen: eins("kuchen") },
    kuchenstueck: { zweck: "ein Stück Torte", b: 100, weite: 624, mass: 454, fuss: [600, 480], griff: "vorn", lagen: eins("kuchenstueck") },
    schluesselbund: { zweck: "Ring mit vier alten Schlüsseln", b: 120, weite: 922, mass: 752, fuss: [540, 800], griff: "stiel", an: [550, 65], lagen: eins("schluesselbund") },
    drucker: { zweck: "Drucker; blatt 0 bis 1: ein Blatt kommt oben heraus", b: 200, weite: 880, mass: 508, fuss: [505, 563], griff: "vorn", werte: { blatt: 0 },
      lagen: (o, Z) => [...(Z ? [blatt(Z.z, Z.e, 0, 330, 60 - 563, 300, o.blatt)] : []), { teil: "drucker" }] },
    fax: { zweck: "Faxgerät; blatt 0 bis 1: ein Fax kommt heraus, hoerer 0 bis 1: der Hörer hebt sich", b: 200, weite: 960, mass: 560, fuss: [505, 563], griff: "vorn", werte: { blatt: 0, hoerer: 0 }, auch: ["telefon-hoerer"],
      lagen: (o, Z) => [...(Z ? [blatt(Z.z, Z.e, 130, 330, 60 - 563, 300, o.blatt)] : []), { teil: "drucker" }, { teil: "telefon-hoerer", um: [548, 248], zu: [150 - 70 * ruck(o.hoerer), 270 - 260 * ruck(o.hoerer, 12)], dreh: -90 - 22 * ruck(o.hoerer), mass: 0.66 }] },
    klavier: { zweck: "offenes Klavier mit Tüchern und Hocker, von vorn", b: 420, weite: 905, mass: 749, fuss: [492, 749], lagen: eins("klavier") },
    kuehlschrank: { zweck: "Kühlschrank mit Gefrierfach", b: 230, weite: 515, mass: 955, fuss: [300, 985], lagen: eins("kuehlschrank") },
    brot: { zweck: "runder Brotlaib", b: 140, weite: 807, mass: 616, fuss: [490, 672], griff: "vorn", lagen: eins("brot") },
    briefkasten: { zweck: "Briefkasten als Säule", b: 125, weite: 349, mass: 947, fuss: [234, 973], an: [234, 190], lagen: eins("briefkasten") },
    hund: { zweck: "sitzender Hund, von vorn; kopf −1 bis 1: er legt den Kopf schief", b: 135, weite: 563, mass: 909, fuss: [400, 955], werte: { kopf: 0 }, lagen: kopf("hund-koerper", "hund-haupt", [435, 330], 16) },
    katze: { zweck: "sitzende Katze, schaut nach rechts; kopf −1 bis 1: neigt ihn", b: 90, weite: 535, mass: 970, fuss: [300, 970], werte: { kopf: 0 }, lagen: kopf("katze-koerper", "katze-haupt", [330, 360], 14) },
    hamster: { zweck: "sitzender Hamster, von vorn; kopf −1 bis 1", b: 100, weite: 865, mass: 889, fuss: [480, 905], werte: { kopf: 0 }, lagen: kopf("hamster-koerper", "hamster-haupt", [440, 400], 8) },
    igel: { zweck: "Igel, schaut nach rechts", b: 115, weite: 866, mass: 740, fuss: [0, 0], lagen: () => [{ teil: "igel", um: [480, 800], zu: [0, 0], dreh: 27 }] },
    eule: { zweck: "Steinkauz, schaut nach vorn; kopf −1 bis 1: neigt ihn", b: 95, weite: 578, mass: 851, fuss: [400, 912], werte: { kopf: 0 }, lagen: kopf("eule-koerper", "eule-haupt", [275, 200], 22) },
    papagei: { zweck: "Papagei auf einem Aststück, schaut nach rechts; kopf −1 bis 1", b: 72, weite: 275, mass: 977, fuss: [200, 999], werte: { kopf: 0 }, lagen: kopf("papagei-koerper", "papagei-haupt", [170, 140], 16) },
    spatz: { zweck: "Spatz, schaut nach rechts; kopf −1 bis 1", b: 105, weite: 929, mass: 686, fuss: [600, 690], werte: { kopf: 0 }, lagen: kopf("spatz-koerper", "spatz-haupt", [740, 170], 13) },
    taube: { zweck: "Taube, schaut nach rechts; kopf −1 bis 1: nickt", b: 150, weite: 949, mass: 676, fuss: [470, 719], werte: { kopf: 0 }, links: true, lagen: kopf("taube-koerper", "taube-haupt", [180, 150], 16) },
    goldfisch: { zweck: "Goldfisch, schaut nach rechts; schwanz −1 bis 1", b: 120, weite: 885, mass: 561, fuss: [480, 606], werte: { schwanz: 0 }, links: true, lagen: o => [{ teil: "goldfisch-schwanz", um: [700, 350], dreh: 17 * ruck(o.schwanz) }, { teil: "goldfisch-koerper" }] },
    krake: { zweck: "Krake mit eingerollten Armen", b: 220, weite: 898, mass: 845, fuss: [490, 895], lagen: eins("krake") }
  };
  for (const [n, d] of Object.entries(alle)) { const r = REQUISIT["collage:" + n] = ding(d); if (d.waechst) r.hoch = o => d.waechst({ ...d.werte, ...o }) * d.b / d.weite; }
  return { lade, stufe, defs, TEILE: T_, namen: Object.keys(alle) };
})();
