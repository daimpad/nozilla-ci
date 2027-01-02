/* Papier und Schreibsachen aus Fotos (COLLAGE.md, Dinge und Tiere). Aufbau der Angaben: requisiten-collage.js.
   Das Papier ist fotografiert und geglättet, die Schrift gezeichnet: So bleibt jedes Wort lesbar, und es steht kein fremder Name im Bild. */
"use strict";
COLLAGEDING.paket("papier", ({ eins, feld }) => {
  const punkte = (Z, L) => "M" + L.map(([x, y]) => Z.x(x) + "," + Z.y(y)).join("L");
  const zug = (Z, L, w = 3) => Z.z.zug(punkte(Z, L), w), form = (Z, L, fuell, w = 3) => Z.z.form(punkte(Z, L) + "Z", fuell, w);
  /* Zeilen ohne Worte, die letzte ist kürzer */
  const zeilen = (Z, x, y, b, n, ab, w = 2.5) => Array.from({ length: n }, (_, i) => zug(Z, [[x, y + i * ab], [x + b * (i === n - 1 ? 0.6 : 1), y + i * ab]], w)).join("");
  /* Ein Bogen: mit text das Wort, ohne text das, was „leer“ zeichnet */
  const bogen = (teil, ort, leer, dazu, tafel = false) => (o, Z) => [{ teil }, ...(Z ? [(dazu ? dazu(Z) : "") + (o.text ? feld(Z, o.text, ort, 0, o.spiegel, tafel) : leer && !o.leer ? leer(Z) : "")] : [])];
  const anzahl = (o, hoechst) => Math.max(1, Math.min(hoechst, Math.round(o.anzahl)));
  /* Bücherstapel: dasselbe Buch, jedes liegt ein wenig anders */
  const stapel = o => Array.from({ length: anzahl(o, 8) }, (_, i) => ({ teil: "buecherstapel", um: [500, 360], zu: [500 + [0, 26, -18, 12, -30, 20, -8, 24][i], 360 - 98 * i], mass: [1, 0.96, 1.02, 0.93, 0.98, 0.95, 1, 0.92][i], rand: 0.8 }));
  /* Papierstapel: derselbe Bogen, immer etwas verdreht */
  const blaetter = (o, Z) => [...Array.from({ length: anzahl(o, 6) }, (_, i, n = anzahl(o, 6) - 1) => ({ teil: "papierblatt", um: [345, 500], zu: [345 + [0, 20, -26, 14, -12, 24][n - i], 500 + [0, -16, 10, 18, -20, 8][n - i]], dreh: [1, -8, 6, -4, 10, -11][n - i] })), ...(Z ? [o.text ? feld(Z, o.text, [345, 420, 560, 260], 1, o.spiegel, false) : zeilen(Z, 110, 180, 470, 7, 90)] : [])];
  /* Drahtbindung, gezeichnet */
  const draht = Z => Array.from({ length: 11 }, (_, i) => 105 + i * 54).map(x => Z.z.ring(Z.x(x), Z.y(62), 15 * Z.e, INK, 1) + Z.z.zug(`M${Z.x(x)},${Z.y(62)}C${Z.x(x - 16)},${Z.y(-10)} ${Z.x(x + 24)},${Z.y(-10)} ${Z.x(x + 8)},${Z.y(36)}`, 3.5)).join("");
  /* Lasche auf der Rückseite; mit text liegt die Vorderseite oben, mit einem Feld für die Marke */
  const umschlag = (o, Z) => [{ teil: "briefumschlag" }, ...(Z ? [o.text ? form(Z, [[815, 90], [900, 90], [900, 200], [815, 200]], WEISS) + feld(Z, o.text, [470, 400, 640, 240], 0, o.spiegel, false) : o.leer ? "" : zug(Z, [[60, 54], [500, 400], [938, 56]], 3.5) + zug(Z, [[60, 676], [410, 330]], 2) + zug(Z, [[940, 680], [588, 330]], 2)] : [])];
  /* Klemmbrett: Brett und Klammer sind zwei Fotos, das Blatt dazwischen ist gezeichnet */
  const klemmbrett = (o, Z) => [{ teil: "aktenmappe" }, ...(Z ? [form(Z, [[100, 110], [800, 112], [812, 915], [96, 918]], WEISS) + (o.text ? feld(Z, o.text, [455, 520, 600, 320], 0, o.spiegel, false) : o.leer ? "" : zeilen(Z, 190, 330, 540, 6, 92))] : []), { teil: "klammern", um: [885, 300], zu: [452, 165], dreh: 90, mass: 0.42 }];
  /* Keimling auf der Tüte */
  const keim = Z => zug(Z, [[375, 660], [375, 470]], 5) + [-1, 1].map(s => Z.z.form(`M${Z.x(375)},${Z.y(480)}C${Z.x(375 + 30 * s)},${Z.y(370)} ${Z.x(375 + 150 * s)},${Z.y(350)} ${Z.x(375 + 175 * s)},${Z.y(360)}C${Z.x(375 + 170 * s)},${Z.y(440)} ${Z.x(375 + 90 * s)},${Z.y(490)} ${Z.x(375)},${Z.y(480)}Z`, s < 0 ? INK : WEISS, 3)).join("");
  const siegel = Z => Z.z.ring(Z.x(640), Z.y(885), 48 * Z.e, INK, 2) + Z.z.ring(Z.x(640), Z.y(885), 32 * Z.e, INK, 1).replace(/stroke="[^"]*"/, `stroke="${WEISS}"`);
  const pinnwand = (o, Z) => [...(Z ? [form(Z, [[92, 146], [866, 146], [866, 788], [92, 788]], INK)] : []), { teil: "pinnwand", rand: 0.4 }, ...(Z && o.text ? [feld(Z, o.text, [478, 460, 360, 200], -3, o.spiegel) + Z.z.ring(Z.x(478), Z.y(376), 13 * Z.e, INK, 1)] : [])];
  return {
    aktenmappe: { zweck: "Aktenmappe, dunkel; text steht auf einem Schild", b: 110, kasten: [27, 12, 888, 988], griff: "vorn", duenn: true, probe: { text: "AKTE" }, lagen: bogen("aktenmappe", [460, 300, 480, 170], null, null, true) },
    aushang: { zweck: "Aushang mit zwei Löchern oben; text steht groß darauf", b: 224, kasten: [69, 57, 894, 645], griff: "vorn", duenn: true, probe: { text: "HEUTE ZU" }, lagen: bogen("aushang", [482, 350, 660, 330], Z => zeilen(Z, 180, 200, 600, 5, 85)) },
    briefumschlag: { zweck: "Briefumschlag von hinten; mit text von vorn, als Anschrift", b: 126, kasten: [56, 49, 944, 684], griff: "vorn", duenn: true, probe: { text: "AN ALLE" }, lagen: umschlag },
    buch: { zweck: "Altes Buch, steht aufrecht", b: 68, kasten: [298, 222, 597, 784], griff: "vorn", lagen: eins("buch") },
    buecherstapel: { zweck: "Bücherstapel; anzahl ist die Zahl der Bücher, 1 bis 8", b: 210, kasten: [70, 128, 980, 600], werte: { anzahl: 4 }, probe: { anzahl: 1 }, waechst: o => 472 + 98 * (anzahl(o, 8) - 1), lagen: stapel },
    fahrkarte: { zweck: "Fahrkarte aus Pappe mit Nummern; text steht darauf", b: 180, kasten: [10, 8, 994, 494], griff: "vorn", duenn: true, probe: { text: "HIN" }, lagen: bogen("fahrkarte", [500, 150, 800, 190], Z => zug(Z, [[60, 250], [940, 250]], 2.5)) },
    faltblatt: { zweck: "Faltblatt mit Flugzeug; text steht unten", b: 92, kasten: [35, 20, 794, 984], griff: "vorn", duenn: true, probe: { text: "LOS" }, lagen: bogen("faltblatt", [415, 870, 560, 130], null, null, true) },
    filmstreifen: { zweck: "Filmstreifen, liegt quer", b: 620, kasten: [-490, -60, 490, 60], lagen: () => [{ teil: "filmstreifen", um: [60, 492], zu: [0, 0], dreh: 89 }] },
    foto: { zweck: "Altes Foto von einem Haus, weißer Rand", b: 130, kasten: [4, 5, 996, 633], griff: "vorn", duenn: true, lagen: eins("foto") },
    haftnotiz: { zweck: "Haftnotizen, ein Block übereck; text steht darauf", b: 110, kasten: [84, 195, 728, 683], griff: "vorn", probe: { text: "JA" }, lagen: bogen("haftnotiz", [412, 385, 330, 190]) },
    heft: { zweck: "Heft mit Schild; text steht auf dem Schild", b: 84, kasten: [4, 4, 604, 996], griff: "vorn", duenn: true, probe: { text: "NR. 1" }, lagen: bogen("heft", [302, 368, 290, 130]) },
    kalender: { zweck: "Abreißkalender mit zwei geschnitzten Hunden; text ersetzt die 15", b: 150, kasten: [38, 125, 729, 946], probe: { text: "31" }, lagen: bogen("kalender", [376, 465, 150, 200], null, null, true) },
    karteikarte: { zweck: "Karteikarte mit Zeilen; text steht darauf", b: 300, kasten: [66, 505, 722, 942], griff: "vorn", duenn: true, schrift: [393, 700, 540, 280], probe: { text: "NAME?" }, lagen: bogen("karteikarte", [393, 745, 540, 250], Z => zeilen(Z, 120, 690, 550, 4, 62, 2), Z => zug(Z, [[72, 610], [716, 608]], 4)) },
    klammern: { zweck: "Klammer aus Messing, Öse oben", b: 42, kasten: [-193, -420, 193, 420], griff: "vorn", lagen: () => [{ teil: "klammern", um: [465, 300], zu: [0, 0], dreh: 90 }] },
    klemmbrett: { zweck: "Klemmbrett mit Blatt; text steht auf dem Blatt", b: 128, kasten: [27, -190, 888, 988], griff: "vorn", duenn: true, schrift: [455, 520, 600, 560], probe: { text: "ERLEDIGT" }, lagen: klemmbrett, auch: ["klammern"] },
    knuelpapier: { zweck: "Zerknülltes Papier", b: 84, kasten: [242, 258, 579, 590], griff: "vorn", lagen: eins("knuelpapier") },
    landkarte: { zweck: "Alte Weltkarte mit zwei Halbkugeln", b: 340, kasten: [74, 74, 910, 644], griff: "vorn", duenn: true, lagen: eins("landkarte") },
    notizblock: { zweck: "Notizblock mit Drahtbindung; text steht darauf", b: 150, kasten: [56, -20, 737, 965], griff: "vorn", duenn: true, schrift: [395, 480, 560, 620], probe: { text: "IDEE" }, lagen: bogen("notizblock", [395, 480, 560, 330], Z => zeilen(Z, 130, 230, 520, 7, 92, 2), draht) },
    packpapier: { zweck: "Packpapier, ein Bogen mit gerissener Kante", b: 400, kasten: [-334, -223, 334, 223], lagen: () => [{ teil: "packpapier", um: [299, 387], zu: [0, 0], dreh: 90 }] },
    papierblatt: { zweck: "Blatt Papier mit Zeilen; text steht als Überschrift darüber", b: 92, kasten: [6, 6, 686, 994], griff: "vorn", duenn: true, schrift: [345, 480, 560, 640], probe: { text: "ANTRAG" }, lagen: (o, Z) => [{ teil: "papierblatt" }, ...(Z ? [(o.text ? feld(Z, o.text, [345, 150, 620, 190], 0, o.spiegel, false) : zug(Z, [[90, 150], [400, 150]], 6)) + (o.leer ? "" : zeilen(Z, 90, 320, 510, 6, 95))] : [])] },
    papierflieger: { zweck: "Papierflieger, Spitze rechts", b: 184, kasten: [22, 71, 972, 519], griff: "vorn", lagen: eins("papierflieger") },
    papierrolle: { zweck: "Papierrolle, ein Stück aufgerollt; text steht darauf", b: 300, kasten: [32, 29, 968, 340], griff: "vorn", probe: { text: "UND SO WEITER" }, lagen: bogen("papierrolle", [480, 185, 680, 180], Z => zeilen(Z, 150, 110, 660, 4, 50, 2)) },
    papierstapel: { zweck: "Papierstapel, von oben gesehen; anzahl 1 bis 6 Bogen; text steht auf dem obersten", b: 140, kasten: [-90, -70, 780, 1060], werte: { anzahl: 6 }, probe: { anzahl: 2, text: "NOCH EINS" }, lagen: blaetter },
    papierstreifen: { zweck: "Papierstreifen, geknickt; text steht darauf", b: 300, kasten: [23, 72, 975, 181], griff: "vorn", duenn: true, probe: { text: "BITTE WARTEN" }, lagen: bogen("papierstreifen", [500, 128, 640, 72]) },
    pappanhaenger: { zweck: "Anhänger aus Pappe mit Schnur; text steht darauf", b: 200, kasten: [-60, 560, 540, 815], griff: "vorn", duenn: true, probe: { text: "WOHIN?" }, lagen: (o, Z) => [{ teil: "pappanhaenger" }, ...(Z ? [Z.z.ring(Z.x(112), Z.y(688), 17 * Z.e, INK, 1) + Z.z.zug(`M${Z.x(112)},${Z.y(688)}C${Z.x(40)},${Z.y(640)} ${Z.x(0)},${Z.y(780)} ${Z.x(-60)},${Z.y(700)}`, 4) + (o.text ? feld(Z, o.text, [330, 688, 370, 170], 0, o.spiegel, false) : o.leer ? "" : zeilen(Z, 170, 650, 320, 3, 55))] : [])] },
    pinnwand: { zweck: "Pinnwand voller Zettel; text steht auf einem weiteren Zettel", b: 420, kasten: [92, 146, 866, 788], probe: { text: "SUCHE RAT" }, lagen: pinnwand },
    puzzleteil: { zweck: "Ein Puzzleteil, unbedruckt", b: 130, kasten: [293, 791, 568, 1000], griff: "vorn", duenn: true, lagen: eins("puzzleteil") },
    samentuete: { zweck: "Samentüte mit gezeichnetem Keimling; text steht darüber", b: 100, kasten: [45, 62, 710, 962], griff: "vorn", duenn: true, probe: { text: "IDEEN" }, lagen: bogen("samentuete", [378, 240, 540, 150], null, keim) },
    spielkarten: { zweck: "Kartenspiel, aufgefächert", b: 260, kasten: [32, 37, 956, 410], griff: "vorn", duenn: true, lagen: eins("spielkarten") },
    stecknadel: { zweck: "Stecknadel, Kopf oben", b: 15, kasten: [-32, -418, 32, 418], griff: "vorn", lagen: () => [{ teil: "stecknadel", um: [488, 268], zu: [0, 0], dreh: -90, rand: 0.6 }] },
    tuerschild: { zweck: "Türschild aus Emaille mit Schrauben; text steht darauf", b: 190, kasten: [15, 12, 985, 665], probe: { text: "RAUM 3" }, lagen: bogen("tuerschild", [490, 340, 760, 380]) },
    urkunde: { zweck: "Alte Urkunde mit Stich und Siegel; text steht darunter", b: 180, kasten: [149, 19, 774, 986], griff: "vorn", duenn: true, probe: { text: "URKUNDE" }, lagen: bogen("urkunde", [460, 690, 480, 130], Z => zeilen(Z, 250, 640, 420, 3, 60), siegel) }
  };
});
