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
      an: d.an && [(d.an[0] - d.fuss[0]) * e, (d.an[1] - d.fuss[1]) * e], ...(d.sitz ? { sitz: [(d.sitz[0] - d.fuss[0]) * e, (d.sitz[1] - d.fuss[1]) * e] } : {}), ...(d.schrift ? { schrift: [(d.schrift[0] - d.fuss[0]) * e, (d.schrift[1] - d.fuss[1]) * e, d.schrift[2] * e, d.schrift[3] * e] } : {}), ...(d.stand ? { stand: d.stand.map(([x, y]) => [(x - d.fuss[0]) * e, (y - d.fuss[1]) * e]) } : {}),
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
  /* Wecker: das Zifferblatt liegt daneben, darunter das Werk */
  const wecker = o => { const u = ruck(o.offen, 8); return [{ teil: "wecker" }, ...(u > 0 ? [{ teil: "wecker-werk" }, { teil: "wecker-blatt", um: [363, 640], zu: [363 + 560 * u, 640 + 80 * u], dreh: 50 * u }] : [])]; };
  /* Jacke: erst gehen die Hälften zusammen, dann läuft der Reißverschluss von unten nach oben */
  const jacke = (o, Z) => {
    const zu = Math.max(0, Math.min(1, o.zu)), a = 1 - ruck(Math.min(1, zu * 2), 8), hoch = 790 - 480 * ruck(Math.max(0, zu * 2 - 1), 8), pf = L => "M" + L.map(([x, y]) => Z.x(x) + "," + Z.y(y)).join("L"), mitte = y => 497 - 21 * (y - 302) / 513;
    return [...(Z && a > 0 ? [Z.z.form(pf([[430, 120], [620, 120], [720, 220], [700, 780], [330, 780], [310, 220]]) + "Z", INK)] : []), { teil: "jacke-futter" },
      { teil: "jacke-links", um: [300, 150], zu: [300 - 18 * a, 150], dreh: 8 * a }, { teil: "jacke-rechts", um: [750, 150], zu: [750 + 18 * a, 150], dreh: -8 * a },
      ...(Z && a <= 0 ? [Z.z.zug(pf([[mitte(hoch), hoch], [mitte(790), 790]]), 5) + Z.z.zug(pf([[mitte(hoch), hoch], [mitte(790), 790]]), 1.5, WEISS) + Z.z.gruppe(Z.z.kiste(-3.5, -4, 7, 13, WEISS, 3), { x: Z.x(mitte(hoch)), y: Z.y(hoch) })] : [])];
  };
  /* Trommelstöcke, gezeichnet: sie drehen sich um die Hand, die man nicht sieht */
  const stock = (Z, s, hoch) => Z.z.gruppe(Z.z.zug(`M0,0L${-62 * s},46`, 9) + Z.z.zug(`M0,0L${-62 * s},46`, 3.5, WEISS) + Z.z.ring(-62 * s, 46, 4.5, WEISS, 3), { x: Z.x(410) + 78 * s, y: Z.y(62) - 50, dreh: 34 * s * hoch });
  const broetchen = (o, Z) => { const u = ruck(Math.max(0, Math.min(1, o.broetchen)), 8); return [...(u > 0 ? [[190, 26, -14, 0], [405, 12, 10, 0.02], [300, -12, -3, 0.02]].map(([x, y, dreh, m]) => ({ teil: "brot", um: [490, 672], zu: [x, 250 + y - 105 * u], dreh, mass: 0.34 + m })) : []), { teil: "broetchentuete" }]; };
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
    krake: { zweck: "Krake mit eingerollten Armen", b: 220, weite: 898, mass: 845, fuss: [490, 895], lagen: eins("krake") },
    kuh: { zweck: "stehende Kuh, schaut uns an; kopf −1 bis 1: sie legt ihn schief", b: 265, weite: 798, mass: 911, fuss: [380, 950], werte: { kopf: 0 }, links: true, lagen: kopf("kuh-koerper", "kuh-haupt", [220, 200], 9) },
    kuhliegt: { zweck: "liegende Kuh im Gras; kopf −1 bis 1: sie legt ihn schief", b: 400, weite: 918, mass: 488, fuss: [520, 515], werte: { kopf: 0 }, links: true, lagen: kopf("kuhliegt-koerper", "kuhliegt-haupt", [225, 200], 9) },
    kuhgrast: { zweck: "Kuh, die frisst oder trinkt, schaut nach rechts; kopf 0 bis 1: sie hebt ihn vom Boden bis an den Rand einer Wanne", b: 430, weite: 846, mass: 570, fuss: [420, 592], werte: { kopf: 0 }, lagen: kopf("kuhgrast-koerper", "kuhgrast-haupt", [810, 380], -62) },
    schwan: { zweck: "schwimmender Schwan, schaut nach rechts; kopf −1 bis 1: er neigt den Hals", b: 230, weite: 897, mass: 492, fuss: [480, 525], werte: { kopf: 0 }, links: true, lagen: kopf("schwan-koerper", "schwan-haupt", [283, 225], 9) },
    trommel: { zweck: "Trommel mit Schnüren; stoecke 1: zwei Trommelstöcke darüber, schlag −1 bis 1: links oder rechts trifft", b: 130, weite: 699, mass: 838, fuss: [410, 862], griff: "vorn", werte: { stoecke: 0, schlag: 0 },
      lagen: (o, Z) => [{ teil: "trommel" }, ...(Z && o.stoecke > 0.5 ? [stock(Z, -1, (1 + ruck(o.schlag)) / 2) + stock(Z, 1, (1 - ruck(o.schlag)) / 2)] : [])] },
    pauke: { zweck: "große Trommel, schräg von vorn", b: 190, weite: 924, mass: 888, fuss: [500, 915], griff: "vorn", lagen: eins("pauke") },
    siegertreppchen: { zweck: "Siegertreppchen mit Tüchern, leeres Schild in der Mitte; text: was darauf steht; steht und steigt mit stufe 1 bis 3, von links", b: 640, stand: [[195, 285], [505, 165], [815, 280]], weite: 928, mass: 318, fuss: [500, 420], schrift: [508, 343, 190, 104], lagen: (o, Z) => [{ teil: "siegertreppchen" }, ...(Z ? [Z.z.text(o.text, Z.x(508), Z.y(343), 190 * Z.e, 104 * Z.e)] : [])] },
    dienstmuetze: { zweck: "Dienstmütze mit Schirm und leerem Abzeichen", b: 130, weite: 913, mass: 594, fuss: [480, 625], griff: "vorn", lagen: eins("dienstmuetze") },
    heizkoerper: { zweck: "Heizkörper mit Rippen, gehört an die Wand", b: 230, weite: 917, mass: 582, fuss: [513, 610], lagen: eins("heizkoerper") },
    wecker: { zweck: "Wecker mit Glocke; offen 0 bis 1: das Zifferblatt liegt daneben, man sieht das Werk", b: 78, weite: 612, mass: 954, fuss: [370, 975], griff: "henkel", an: [367, 45], werte: { offen: 0 }, auch: ["wecker-werk", "wecker-blatt"], lagen: wecker },
    jacke: { zweck: "Dienstjacke mit Reißverschluss; zu 0 bis 1: erst offen, dann läuft der Reißverschluss hoch", b: 170, weite: 769, mass: 850, fuss: [505, 905], griff: "stiel", an: [525, 75], werte: { zu: 1 }, lagen: jacke },
    farbeimer: { zweck: "Farbdose mit Pinsel quer darauf", b: 130, weite: 865, mass: 747, fuss: [410, 878], griff: "vorn",
      lagen: (o, Z) => [{ teil: "farbeimer" }, ...(Z ? [Z.z.form("M" + [[286, 372], [284, 520]].map(p => Z.x(p[0]) + "," + Z.y(p[1])).join("L") + `C${Z.x(284)},${Z.y(570)} ${Z.x(338)},${Z.y(570)} ${Z.x(338)},${Z.y(520)}L${Z.x(342)},${Z.y(455)}C${Z.x(344)},${Z.y(430)} ${Z.x(376)},${Z.y(430)} ${Z.x(376)},${Z.y(455)}L${Z.x(376)},${Z.y(660)}C${Z.x(376)},${Z.y(705)} ${Z.x(426)},${Z.y(705)} ${Z.x(426)},${Z.y(660)}L${Z.x(430)},${Z.y(358)}Z`, WEISS, 3)] : [])] },
    broetchentuete: { zweck: "Papiertüte; broetchen 0 bis 1: drei Brötchen schauen oben heraus", b: 84, weite: 617, mass: 884, fuss: [330, 905], griff: "vorn", werte: { broetchen: 1 }, waechst: o => 884 + 110 * Math.max(0, Math.min(1, o.broetchen)), lagen: broetchen }
  };
  for (const [n, d] of Object.entries(alle)) { const r = REQUISIT["collage:" + n] = ding(d); if (d.waechst) r.hoch = o => d.waechst({ ...d.werte, ...o }) * d.b / d.weite; }
  return { lade, stufe, defs, TEILE: T_, namen: Object.keys(alle) };
})();
