/* Draußen und Fahrzeuge aus Fotos (COLLAGE.md, Dinge und Tiere). Bauart und Felder stehen im Kopf von requisiten-collage.js; kasten nennt scripts/collage/umriss.py.
   Gezeichnet ist, was im Foto fehlt oder zu dünn für das Raster ist: Speichen, Netz, Schnüre, Masten, Schlagbaum. Weiße Tafeln decken Logos, Kennzeichen und Ortsnamen zu. */
"use strict";
COLLAGEDING.paket("draussen", ({ ruck, feld }) => {
  const pf = (Z, L) => "M" + L.map(([x, y]) => Z.x(x) + "," + Z.y(y)).join("L"), flaeche = (Z, L, fuell = WEISS, w = 3) => Z.z.form(pf(Z, L) + "Z", fuell, w), strich = (Z, L, w = 4) => Z.z.zug(pf(Z, L), w);
  const null1 = v => Math.max(0, Math.min(1, v || 0)), um = ([x, y], [mx, my], grad) => { const w = grad * Math.PI / 180, a = x - mx, b = y - my; return [mx + a * Math.cos(w) - b * Math.sin(w), my + a * Math.sin(w) + b * Math.cos(w)]; };
  const mit = (teil, davor, danach) => (o, Z) => [...(Z && davor ? [davor(o, Z)] : []), { teil }, ...(Z && danach ? [danach(o, Z)] : [])];
  const speichen = (Z, x, y, rx, ry, n = 16) => Z.z.zug(Array.from({ length: n }, (_, i) => { const w = (i + 0.3) * 2 * Math.PI / n; return `M${Z.x(x)},${Z.y(y)}L${Z.x(x + rx * Math.cos(w))},${Z.y(y + ry * Math.sin(w))}`; }).join(""), 1.3);
  /* Bogen aus Tinte: deckt die Aufschrift der Bahngesellschaft über den Rädern der Dampflok zu */
  const bogen = (Z, x, y, rx, ry) => flaeche(Z, Array.from({ length: 13 }, (_, i) => [x - rx * Math.cos(i * Math.PI / 12), y - ry * Math.sin(i * Math.PI / 12)]), INK, 0);
  const strahlen = (Z, x, y, r, l, n, w, von = 0, bis = 360) => Z.z.zug(Array.from({ length: n }, (_, i) => { const a = (von + (bis - von) * i / (n - 1)) * Math.PI / 180; return `M${Z.x(x + r * Math.cos(a))},${Z.y(y + r * Math.sin(a))}L${Z.x(x + (r + l) * Math.cos(a))},${Z.y(y + (r + l) * Math.sin(a))}`; }).join(""), w);
  const wellen = (Z, x0, x1, y, n, w = 4) => { const b = (x1 - x0) / n; return Z.z.zug(`M${Z.x(x0)},${Z.y(y)}` + Array.from({ length: n }, (_, i) => `Q${Z.x(x0 + b * (i + 0.5))},${Z.y(y + (i % 2 ? -1 : 1) * b * 0.28)} ${Z.x(x0 + b * (i + 1))},${Z.y(y)}`).join(""), w); };
  /* Wegweiser: fünf Schilder tragen gezeichnete Flächen, drei davon ein Wort */
  const SCHILDER = [[[162, 160], [678, 195], [708, 226], [671, 257], [154, 216]], [[192, 342], [574, 342], [590, 371], [566, 401], [181, 401]], [[51, 569], [632, 598], [662, 630], [628, 667], [41, 632]]];
  const wegweiser = (o, Z) => [{ teil: "wegweiser" }, ...(Z ? [flaeche(Z, [[232, 280], [544, 285], [562, 310], [544, 340], [232, 336]]) + flaeche(Z, [[199, 745], [348, 582], [371, 612], [210, 783]]) + flaeche(Z, [[328, 673], [392, 785], [386, 838], [312, 745]]) + SCHILDER.map(s => flaeche(Z, s)).join("")
    + [[400, 205, 470, 58, 3.8], [375, 371, 350, 58, 0], [340, 615, 540, 60, 3]].map(([x, y, b, h, w], i) => (o.arme || [])[i] ? feld(Z, o.arme[i], [x, y, b * 1.08, h], w, o.spiegel, false) : "").join("")] : [])];
  /* Schranke: Ampel und Kasten sind Foto, der Schlagbaum ist gezeichnet und dreht sich um den Bolzen */
  const schranke = (o, Z) => {
    const B = [205, 745], w = 74 * ruck(null1(o.offen), 10), p = (x, y) => um([x, y], B, w), balken = (a, b, f) => flaeche(Z, [p(a, 712), p(b, 712), p(b, 778), p(a, 778)], f, 4);
    return [...(Z ? [balken(-1046, 260, WEISS) + [-920, -620, -320, -20].map(x => balken(x, x + 150, INK)).join("") + (o.text ? feld(Z, o.text, [...p(-430, 745), 640, 210], w, !o.spiegel) : "")] : []), { teil: "schranke" }];
  };
  /* Lichterkette: sieben Birnen an einem gezeichneten Kabel zwischen zwei Masten */
  const KABEL = u => [3600 * u, 90 + 1500 * u * (1 - u)];
  const lichterkette = (o, Z) => {
    const L = Array.from({ length: 7 }, (_, i) => KABEL((i + 1) / 8));
    return [...(Z ? [flaeche(Z, [[-30, 0], [30, 0], [30, 1400], [-30, 1400]]) + flaeche(Z, [[3570, 0], [3630, 0], [3630, 1400], [3570, 1400]]) + strich(Z, Array.from({ length: 33 }, (_, i) => KABEL(i / 32)), 5)] : []),
      ...L.map(zu => ({ teil: "lichterkette", um: [300, 176], zu, mass: 0.9 })), ...(Z && o.an > 0 ? [L.map(([x, y]) => strahlen(Z, x - 6, y + 505, 150, 80 * ruck(null1(o.an), 3), 7, 3.5, 0, 180)).join("")] : [])];
  };
  const schaukel = (o, Z) => {
    const s = ruck(o.schwung), y = 720 - 70 * Math.abs(s), b = 62 + 10 * s, x = [405, 505];
    return [{ teil: "schaukel" }, ...(Z ? [x.map((q, i) => strich(Z, [[q, 176], [455 + (i ? b : -b), y]], 2.5)).join("") + flaeche(Z, [[455 - b - 14, y], [455 + b + 14, y], [455 + b + 18, y + 24 + 10 * s], [455 - b - 18, y + 24 + 10 * s]], INK, 2)] : [])];
  };
  const papierschiff = (o, Z) => { const M = [520, 560], w = 7 * ruck(o.wiegt), falz = L => strich(Z, L.map(q => um(q, M, w)), 2.5); return [{ teil: "papierschiff", um: M, dreh: w }, ...(Z ? [flaeche(Z, [[326, 282], [440, 276], [452, 400], [396, 426], [330, 410]].map(q => um(q, M, w)), WEISS, 0)
    + falz([[268, 420], [390, 214], [588, 462]]) + falz([[226, 350], [330, 425], [455, 462], [640, 455], [905, 416]]) + (o.text ? feld(Z, o.text, [...um([520, 395], M, w), 470, 150], w + 6, o.spiegel) : "")] : [])]; };
  const boot = o => [{ teil: "boot", um: [490, 330], dreh: 4 * ruck(o.wiegt) }];
  /* Pegel: Latte mit gezeichneter Teilung; hoch 0 bis 1 hebt das Wasser */
  const pegel = (o, Z) => { const y = 850 - 620 * null1(o.hoch); return [{ teil: "pegel" }, ...(Z ? [flaeche(Z, [[44, 60], [98, 60], [98, 820], [44, 820]], WEISS, 2.5) + Array.from({ length: 10 }, (_, i) => flaeche(Z, [[i % 2 ? 71 : 44, 60 + i * 76], [i % 2 ? 98 : 71, 60 + i * 76], [i % 2 ? 98 : 71, 98 + i * 76], [i % 2 ? 71 : 44, 98 + i * 76]], INK, 1)).join("") + wellen(Z, -130, 296, y, 8) + wellen(Z, -70, 236, y + 34, 6, 3)] : [])]; };
  /* Damm: dasselbe Reisig sechsmal übereinander, jedes anders gedreht */
  const damm = (o, Z) => [...(Z ? [wellen(Z, -40, 1160, 556, 12), wellen(Z, 130, 1000, 596, 9, 3)] : []), ...[[270, 250, 172, 1], [850, 260, -4, 1], [560, 160, 8, 1.1], [250, 420, -8, 0.95], [880, 430, 176, 0.95], [565, 390, 184, 1.15]].map(([x, y, dreh, mass]) => ({ teil: "damm", um: [570, 225], zu: [x, y], dreh, mass }))];
  const rakete = (o, Z) => { const M = [180, 930], p = L => L.map(q => um(q, M, -11)); return [...(Z ? [flaeche(Z, p([[196, 560], [226, 560], [226, 1560], [196, 1560]]))] : []), { teil: "rakete", um: M, dreh: -11 }, ...(Z ? [flaeche(Z, p([[127, 626], [194, 626], [194, 758], [127, 758]]))
    + Z.z.form(`M${Z.x(-420)},${Z.y(1560)}C${Z.x(-300)},${Z.y(1390)} ${Z.x(-120)},${Z.y(1400)} ${Z.x(0)},${Z.y(1300)}C${Z.x(160)},${Z.y(1180)} ${Z.x(420)},${Z.y(1200)} ${Z.x(560)},${Z.y(1350)}C${Z.x(700)},${Z.y(1400)} ${Z.x(860)},${Z.y(1420)} ${Z.x(960)},${Z.y(1560)}Z`)] : [])]; };
  const kran = (o, Z) => { const y = 700 - 420 * ruck(null1(o.last), 8); return [...(Z ? [strich(Z, [[436, 84], [436, y]], 2.5) + flaeche(Z, [[436, y - 34], [492, y + 10], [380, y + 10]], WEISS, 3) + flaeche(Z, [[380, y + 10], [492, y + 10], [492, y + 100], [380, y + 100]], WEISS, 4) + strich(Z, [[380, y + 55], [492, y + 55]], 3)] : []), { teil: "kran" }]; };
  /* Netz des Tores: gezeichnet, es hängt in der Mitte ein wenig durch */
  const netz = (o, Z) => Z.z.zug([...Array.from({ length: 17 }, (_, i) => { const x = 120 + 705 * (i + 1) / 18, d = (x - 472) * 0.06; return `M${Z.x(x)},${Z.y(165)}Q${Z.x(x - d * 2)},${Z.y(330)} ${Z.x(x - d)},${Z.y(478)}`; }), ...Array.from({ length: 7 }, (_, i) => { const y = 165 + 313 * (i + 1) / 8; return `M${Z.x(120)},${Z.y(y)}Q${Z.x(472)},${Z.y(y + 26)} ${Z.x(825)},${Z.y(y)}`; })].join(""), 1.5);
  /* Eiswagen: der Karren ist Foto, Schirm und Tafel sind gezeichnet */
  const eiswagen = (o, Z) => { const S = [500, -260], g = [[S[0] - 470, 30], [S[0] - 235, 30], [S[0], 30], [S[0] + 235, 30], [S[0] + 470, 30]], k = [500, -300]; return [...(Z ? [flaeche(Z, [[488, -260], [512, -260], [512, 270], [488, 270]])] : []), { teil: "eiswagen" }, ...(Z ? [
    g.slice(1).map((q, i) => Z.z.form(`M${Z.x(k[0])},${Z.y(k[1])}L${Z.x(g[i][0])},${Z.y(g[i][1])}Q${Z.x((g[i][0] + q[0]) / 2)},${Z.y(75)} ${Z.x(q[0])},${Z.y(q[1])}Z`, i % 2 ? INK : WEISS)).join("")
    + flaeche(Z, [[385, 318], [785, 318], [785, 540], [385, 540]]) + (o.text ? feld(Z, o.text, [585, 429, 390, 215], 0, o.spiegel, false) : Z.z.ring(Z.x(585), Z.y(392), 42 * Z.e, WEISS, 3) + flaeche(Z, [[545, 408], [625, 408], [585, 522]]))] : [])]; };
  /* Verbotsschild: der Rand ist eine Hälfte eines Blechschilds, zweimal gelegt */
  const verbotsschild = (o, Z) => [...(Z ? [Z.z.oval(Z.x(445), Z.y(481), 350 * Z.e, 385 * Z.e) + flaeche(Z, [[165, 265], [235, 190], [725, 697], [655, 772]], INK, 0)] : []), { teil: "verbotsschild" }, { teil: "verbotsschild", um: [443, 481], dreh: 180 }, ...(Z && o.text ? [feld(Z, o.text, [445, 800, 860, 240], 0, o.spiegel)] : [])];
  return {
    hering: { zweck: "Hering fürs Zelt aus Holz, mit Schnur", b: 20, kasten: [44, 36, 165, 965], griff: "stiel", lagen: mit("hering", null, (o, Z) => Z.z.zug(`M${Z.x(46)},${Z.y(262)}L${Z.x(158)},${Z.y(276)}C${Z.x(260)},${Z.y(250)} ${Z.x(330)},${Z.y(160)} ${Z.x(520)},${Z.y(20)}`, 3.5)) },
    harke: { zweck: "Holzharke, der Rechen oben", b: 190, kasten: [11, 66, 398, 963], griff: "stiel", an: [172, 620] },
    spaten: { zweck: "Spaten, das Blatt unten", b: 62, kasten: [170, 70, 368, 953], griff: "stiel", an: [240, 380] },
    heugabel: { zweck: "Heugabel, die Zinken oben", b: 130, kasten: [67, 41, 312, 962], griff: "stiel", an: [200, 640] },
    fahrrad: { zweck: "Fahrrad, fährt nach rechts", b: 400, kasten: [47, 46, 979, 593], lagen: mit("fahrrad", (o, Z) => speichen(Z, 234, 406, 150, 152, 18) + speichen(Z, 801, 419, 150, 152, 18)) },
    lastenrad: { zweck: "beladenes Lastenrad, fährt nach rechts; text: auf der Kiste", b: 470, links: true, kasten: [37, 54, 958, 544], feld: [125, 355, 150, 92, 3], tafel: true },
    regentonne: { zweck: "Regentonne aus Holz", b: 180, kasten: [24, 45, 739, 989] },
    auto: { zweck: "Auto aus den Sechzigern, fährt nach rechts", b: 430, kasten: [3, 42, 987, 428], lagen: mit("auto", null, (o, Z) => flaeche(Z, [[874, 326], [941, 317], [941, 350], [874, 360]])) },
    laterne: { zweck: "Straßenlaterne; an 0 bis 1: sie leuchtet, in Strichen", b: 84, weite: 300, mass: 1700, fuss: [315, 1756], werte: { an: 0 }, probe: { an: 1 }, lagen: mit("laterne", (o, Z) => flaeche(Z, [[270, 960], [364, 960], [364, 1700], [270, 1700]], INK) + flaeche(Z, [[225, 1690], [405, 1690], [430, 1756], [200, 1756]], INK), (o, Z) => o.an > 0 ? strahlen(Z, 332, 330, 215, 150 * ruck(null1(o.an), 3), 5, 5, -35, 35) + strahlen(Z, 332, 330, 215, 150 * ruck(null1(o.an), 3), 5, 5, 145, 215) : "") },
    fahne: { zweck: "Wimpel an einem Stock", b: 70, links: true, kasten: [30, 17, 508, 983], griff: "stiel", an: [490, 800] },
    zug: { zweck: "Dampflok, fährt nach rechts", b: 860, links: true, kasten: [9, 26, 976, 490], lagen: mit("zug", null, (o, Z) => bogen(Z, 476, 350, 55, 45) + bogen(Z, 768, 350, 72, 47) + Z.z.oval(Z.x(766), Z.y(270), 22 * Z.e, 14 * Z.e, INK)) },
    wetterstation: { zweck: "Windmesser mit vier Schalen auf einem Mast", b: 200, kasten: [26, 23, 951, 999] },
    gartentor: { zweck: "Gartentor mit zwei Flügeln, geschlossen; text: auf einem Schild", b: 320, kasten: [54, 43, 948, 806], feld: [505, 400, 560, 150, -2], tafel: true },
    marktstand: { zweck: "Marktstand voller Körbe; text: auf einem Schild an der Rückwand", b: 460, kasten: [48, 33, 936, 811], feld: [470, 235, 430, 130], tafel: true },
    ortsschild: { zweck: "Schild an einem Mast; text: was darauf steht", b: 190, weite: 626, mass: 1337, fuss: [390, 1400], griff: "vorn", schrift: [390, 380, 540, 400], lagen: mit("ortsschild", (o, Z) => flaeche(Z, [[342, 960], [452, 960], [452, 1400], [342, 1400]]), (o, Z) => flaeche(Z, [[112, 92], [668, 86], [671, 668], [116, 674]], WEISS, 0) + (o.text ? feld(Z, o.text, [392, 380, 590, 500], 0, o.spiegel, false) : "")) },
    verbotsschild: { zweck: "rundes Verbotsschild; text: auf einem Schildchen am unteren Rand", b: 180, weite: 840, mass: 908, fuss: [443, 935], griff: "vorn", schrift: [445, 800, 860, 240], lagen: verbotsschild },
    lichterkette: { zweck: "Lichterkette zwischen zwei Masten; an 0 bis 1: sie leuchtet, in Strichen", b: 1100, weite: 3660, mass: 1400, fuss: [1800, 1400], werte: { an: 1 }, probe: { an: 0 }, lagen: lichterkette },
    berg: { zweck: "Berg mit Ausläufern, unten gerade abgeschnitten", b: 1100, kasten: [0, 53, 999, 600] },
    eisberg: { zweck: "Spitze eines Eisbergs, steht im Wasser", b: 880, kasten: [0, 45, 936, 578], lagen: mit("eisberg", null, (o, Z) => wellen(Z, -60, 1000, 582, 11) + wellen(Z, 90, 820, 618, 8, 3)) },
    topfpflanze: { zweck: "Topfpflanze", b: 130, kasten: [77, 64, 678, 928], griff: "vorn" },
    wetterhahn: { zweck: "Wetterhahn auf einer Stange, schaut nach rechts", b: 210, weite: 888, mass: 1385, fuss: [627, 1450], lagen: mit("wetterhahn", (o, Z) => flaeche(Z, [[607, 830], [649, 830], [649, 1450], [607, 1450]]), (o, Z) => Z.z.ring(Z.x(808), Z.y(146), 9 * Z.e, INK, 2)) },
    bienenstock: { zweck: "Bienenkorb aus Stroh", b: 150, kasten: [53, 58, 706, 940] },
    kinderwagen: { zweck: "alter Kinderwagen, leer, fährt nach rechts; Griff links", b: 240, links: true, kasten: [81, 44, 959, 847], lagen: mit("kinderwagen", (o, Z) => speichen(Z, 330, 690, 145, 112) + speichen(Z, 596, 718, 158, 124) + flaeche(Z, [[325, 130], [365, 125], [400, 130], [458, 300], [470, 330], [455, 372], [420, 372], [330, 240]], INK, 0)) },
    kran: { zweck: "Hafenkran mit Kiste am Seil; last 0 bis 1: sie steigt", b: 240, weite: 392, mass: 848, fuss: [290, 926], werte: { last: 0 }, probe: { last: 1 }, lagen: kran },
    schaukasten: { zweck: "Anschlagtafel mit Dach und Aushängen; text: auf einem Blatt in der Mitte", b: 460, kasten: [58, 65, 939, 505], feld: [490, 212, 420, 150], tafel: true },
    podest: { zweck: "verzierter Sockel mit Marmorplatte", b: 230, kasten: [121, 46, 874, 564], auf: [-100, 200, 0] },
    anhaengerwagen: { zweck: "Leiterwagen aus Holz", b: 540, kasten: [45, 22, 952, 518] },
    wegweiser: { zweck: "Wegweiser mit Schildern; arme: bis drei kurze Wörter, von oben", b: 430, kasten: [41, 54, 708, 1000], lagen: wegweiser },
    traktor: { zweck: "Traktor, fährt nach rechts", b: 470, kasten: [46, 62, 930, 696] },
    lieferwagen: { zweck: "alter Lieferwagen, schräg von vorn, fährt nach rechts; text: auf dem Aufbau", b: 460, links: true, kasten: [59, 56, 883, 590], feld: [722, 225, 260, 150, -1], tafel: true, lagen: mit("lieferwagen", null, (o, Z) => flaeche(Z, [[117, 452], [198, 458], [198, 492], [117, 487]], WEISS, 2)) },
    stein: { zweck: "großer Felsbrocken; text: auf einer Tafel", b: 190, kasten: [132, 76, 887, 826], griff: "vorn", feld: [510, 500, 600, 260], tafel: true },
    rasenmaeher: { zweck: "Rasenmäher mit Motor, fährt nach rechts", b: 330, links: true, kasten: [32, 11, 979, 700] },
    rutsche: { zweck: "Spielturm mit Rutsche", b: 440, kasten: [76, 46, 908, 937] },
    boot: { zweck: "Ruderboot, Bug rechts; wiegt −1 bis 1: es schaukelt", b: 460, links: true, kasten: [72, 118, 908, 342], werte: { wiegt: 0 }, lagen: boot },
    papierschiff: { zweck: "gefaltetes Papierschiff; wiegt −1 bis 1: es schaukelt, text: am Rumpf", b: 250, kasten: [106, 75, 919, 564], griff: "vorn", werte: { wiegt: 0 }, schrift: [520, 395, 470, 150], lagen: papierschiff },
    pfahl: { zweck: "alter Holzpfahl im Wasser", b: 150, kasten: [148, 176, 662, 815], lagen: mit("pfahl", null, (o, Z) => wellen(Z, 20, 790, 800, 7) + wellen(Z, 130, 680, 862, 5, 3)) },
    fussballtor: { zweck: "Fußballtor mit Netz, von vorn", b: 560, kasten: [113, 154, 833, 512], lagen: mit("fussballtor", netz) },
    drehtuer: { zweck: "Drehtür aus Glas und Metall", b: 560, kasten: [87, 60, 824, 796] },
    damm: { zweck: "Damm aus Ästen, wie ihn ein Biber baut", b: 460, weite: 1120, mass: 560, fuss: [560, 560], lagen: damm },
    baum: { zweck: "Laubbaum", b: 440, kasten: [0, 90, 560, 795] },
    busch: { zweck: "dichter Buchsbaum", b: 300, kasten: [14, 89, 858, 883] },
    treppe: { zweck: "Steintreppe, schräg von vorn", b: 300, kasten: [325, 62, 845, 740] },
    schranke: { zweck: "Bahnschranke mit Warnlicht; offen 0 bis 1: der Schlagbaum hebt sich, text: auf einem Schild daran", b: 460, links: true, weite: 1700, mass: 808, fuss: [-196, 999], werte: { offen: 0 }, schrift: [-430, 745, 640, 210], lagen: schranke },
    eiswagen: { zweck: "Eiswagen mit Schirm, zum Schieben; text: auf der Tafel statt der Eistüte", b: 420, weite: 940, mass: 1100, fuss: [500, 800], schrift: [585, 429, 390, 215], lagen: eiswagen },
    rakete: { zweck: "abgebrannte Feuerwerksrakete, steckt im Schnee", b: 240, weite: 1380, mass: 1470, fuss: [270, 1560], lagen: rakete },
    huerde: { zweck: "Hürde auf der Laufbahn, von vorn; text: auf einer Tafel", b: 260, kasten: [90, 92, 860, 728], griff: "vorn", feld: [474, 230, 620, 190, -1], tafel: true },
    zaun: { zweck: "Stück Lattenzaun", b: 300, kasten: [0, 27, 858, 968] },
    drehkreuz: { zweck: "mannshohes Drehkreuz aus Stahlrohr", b: 360, kasten: [77, 29, 637, 936] },
    tischtennisplatte: { zweck: "Tischtennisplatte mit Netz", b: 480, kasten: [100, 185, 891, 612] },
    pfuetze: { zweck: "Pfütze, in der sich eine Laterne spiegelt", b: 560, kasten: [28, 16, 956, 230] },
    aufsteller: { zweck: "Tafel im Holzrahmen als Aufsteller; text: was darauf steht", b: 180, kasten: [30, 92, 707, 917], griff: "vorn", feld: [368, 505, 560, 520], tafel: true, lagen: mit("aufsteller", (o, Z) => flaeche(Z, [[90, 110], [150, 110], [60, 935], [0, 935]]) + flaeche(Z, [[590, 110], [650, 110], [740, 935], [680, 935]])) },
    staffelstab: { zweck: "Staffelstab aus Holz", b: 130, kasten: [131, 418, 862, 562], griff: "stiel", an: [420, 490] },
    schaukel: { zweck: "Schaukel an einem Gestell, von vorn; schwung −1 bis 1", b: 220, kasten: [277, 149, 638, 853], werte: { schwung: 0 }, lagen: schaukel },
    pegel: { zweck: "Pegellatte mit Teilung; hoch 0 bis 1: das Wasser steigt", b: 130, weite: 426, mass: 920, fuss: [84, 952], werte: { hoch: 0 }, probe: { hoch: 1 }, lagen: pegel }
  };
});
