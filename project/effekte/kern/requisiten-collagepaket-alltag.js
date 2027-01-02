/* Behälter, Essen und Alltag aus Fotos (COLLAGE.md, Dinge und Tiere). Bauart und Felder stehen im Kopf von requisiten-collage.js; kasten nennt scripts/collage/umriss.py. */
"use strict";
COLLAGEDING.paket("alltag", ({ ruck }) => {
  const null1 = v => Math.max(0, Math.min(1, v || 0)), pfad = (Z, L) => "M" + L.map(([x, y]) => Z.x(x) + "," + Z.y(y)).join("L");
  /* Koffer und Truhe: drei Ansichten, zu, halb und ganz offen, auf gleiche Breite gebracht */
  const klappt = (name, fuss, halb, offen, mass) => o => { const u = null1(o.offen); return [u < 0.25 ? { teil: name } : u < 0.75 ? { teil: name + "-halb", um: halb, zu: fuss } : { teil: name + "-offen", um: offen, zu: fuss, mass }]; };
  const hoch = (zu, halb, offen) => o => { const u = null1(o.offen); return u < 0.25 ? zu : u < 0.75 ? halb : offen; };
  const tonne = o => { const u = ruck(null1(o.offen), 8); return [{ teil: "muelltonne" }, { teil: "muelltonne-deckel", um: [500, 250], zu: [342 + 150 * u, 52 - 250 * u], dreh: 24 * u, mass: 0.6 }]; };
  /* Der Zettel steckt hinter der vorderen Kante des Schlitzes und sinkt hinein */
  const urne = (o, Z) => {
    const u = ruck(null1(o.zettel), 12), h = 190 * (1 - u), q = ([x, y]) => [x, y - h];
    return [{ teil: "wahlurne" }, ...(Z && u > 0 && u < 1 ? [Z.z.form(pfad(Z, [[463, 149], [562, 123], q([562, 123]), q([463, 149])]) + "Z", WEISS, 3) + (h > 90 ? Z.z.zug(pfad(Z, [q([480, 184]), q([545, 167])]) + pfad(Z, [q([480, 214]), q([530, 201])]), 2) : "")] : [])];
  };
  /* Der Ballon hängt nicht, er zieht: Faden und Knoten sind gezeichnet */
  const ballon = (o, Z) => { const w = 60 * ruck(o.wind); return [...(Z ? [Z.z.zug(`M${Z.x(500)},${Z.y(1000)}C${Z.x(560 - w)},${Z.y(1300)} ${Z.x(430 - w)},${Z.y(1600)} ${Z.x(500)},${Z.y(2030)}`, 2.6)] : []), { teil: "ballon", um: [250, 990], zu: [500, 1000], dreh: -17 + 6 * ruck(o.wind) }]; };
  /* Schnur mit Durchhang; was daran hängt, schwingt um seinen Aufhänger */
  const hang = (b, t) => x => t * (1 - ((x - b / 2) / (b / 2)) ** 2), schnur = (Z, b, t, s) => Z.z.zug(`M${Z.x(0)},${Z.y(0)}Q${Z.x(b / 2)},${Z.y(2 * t)} ${Z.x(b)},${Z.y(0)}`, s);
  const girlande = (o, Z) => [...Array.from({ length: 7 }, (_, i) => { const x = 74 + i * 142; return { teil: "wimpel", um: [250, 46], zu: [x, hang(1000, 75)(x) - 4], dreh: (500 - x) * 0.016 + 12 * ruck(o.wind), mass: 0.3, rand: 0.7 }; }), ...(Z ? [schnur(Z, 1000, 75, 3.5)] : [])];
  const WAESCHE = [["topflappen", 200, [510, 105], 0.36, 0, [-120, 120]], ["hemd", 615, [497, 40], 0.5, 0, [-95, 95]], ["sockenpaar", 965, [350, 55], 0.5, 0, [-60, 62]], ["hemd", 1370, [497, 40], 0.5, 0, [-95, 95]], ["socke", 1740, [95, 62], 0.42, 0, [0]]];
  const waescheleine = (o, Z) => {
    const y = hang(2000, 80), pfosten = x => Z.z.kiste(Z.x(x) - 7, Z.y(-45), 14, Z.y(760) - Z.y(-45), WEISS);
    return [...(Z ? [pfosten(0) + pfosten(2000) + schnur(Z, 2000, 80, 4)] : []),
      ...WAESCHE.map(([teil, x, um, mass, d], i) => ({ teil, um, zu: [x, y(x) - 6], mass, dreh: d + (i % 2 ? 7 : 10) * ruck(o.wind), rand: 0.8 })),
      ...WAESCHE.flatMap(([, x, , , , L]) => L.map(d => ({ teil: "waescheklammer", um: [690, 400], zu: [x + d, y(x + d) + 14], dreh: 62, mass: 0.13, rand: 0.6 })))];
  };
  /* Bonbons liegen in der Schale: sie decken nur seine hintere Hälfte */
  const BONBONS = [[300, 40, 28], [660, 36, -30], [480, 52, 6], [385, -22, -16], [590, -28, 20], [480, -84, -5]];
  const bonbonschale = o => [{ teil: "schale" }, ...BONBONS.slice(0, Math.round(6 * null1(o.voll))).map(([x, y, dreh]) => ({ teil: "bonbon", um: [500, 243], zu: [x, y + 40], dreh, mass: 0.4, rand: 0.7 }))];
  const teebeutel = (o, Z) => [{ teil: "teebeutel" }, ...(Z ? [Z.z.zug(`M${Z.x(262)},${Z.y(385)}C${Z.x(262)},${Z.y(210)} ${Z.x(440)},${Z.y(190)} ${Z.x(470)},${Z.y(330)}`, 2.2) + Z.z.zug(pfad(Z, [[247, 385], [277, 385]]), 3) + Z.z.gruppe(Z.z.kiste(-45 * Z.e, 0, 90 * Z.e, 90 * Z.e, WEISS, 2.5) + Z.z.kiste(-22 * Z.e, 30 * Z.e, 44 * Z.e, 30 * Z.e, INK, 0), { x: Z.x(470), y: Z.y(328), dreh: 8 })] : [])];
  const teller = () => [{ teil: "teller" }, { teil: "gabel", um: [490, 200], zu: [1010, 455], dreh: 114, mass: 0.72 }];
  return {
    aktentasche: { zweck: "alte Aktentasche aus Leder mit zwei Schlössern", b: 150, kasten: [9, 45, 990, 692], griff: "henkel", an: [500, 52] },
    handtasche: { zweck: "offene Handtasche mit zwei Henkeln, leer", b: 130, kasten: [82, 36, 962, 839], griff: "henkel", an: [478, 50] },
    koffer: { zweck: "Reisekoffer mit Aufklebern; offen 0 bis 1: er liegt da und klappt auf, leer", b: 180, kasten: [8, 8, 992, 797], griff: "henkel", an: [500, 22], werte: { offen: 0 }, auch: ["koffer-halb", "koffer-offen"], waechst: hoch(789, 775, 1043), lagen: klappt("koffer", [500, 797], [500, 784], [472, 990], 1.064) },
    rucksack: { zweck: "alter Rucksack aus Segeltuch", b: 118, kasten: [16, 21, 823, 999], griff: "henkel", an: [516, 45] },
    korb: { zweck: "Weidenkorb mit Henkel, leer", b: 160, kasten: [29, 10, 959, 733], griff: "henkel", an: [495, 30] },
    waeschekorb: { zweck: "flacher Korb ohne Henkel, schräg von oben, leer", b: 210, kasten: [8, 8, 992, 460], griff: "vorn" },
    papierkorb: { zweck: "geflochtener Papierkorb, leer", b: 104, kasten: [53, 66, 727, 945], griff: "vorn" },
    muelltonne: { zweck: "Mülltonne aus Blech; offen 0 bis 1: der Deckel hebt sich", b: 150, weite: 667, mass: 1100, fuss: [342, 992], werte: { offen: 0 }, auch: ["muelltonne-deckel"], waechst: o => 1100 + 290 * null1(o.offen), lagen: tonne },
    holzkiste: { zweck: "geschlossene Holzkiste mit Seilgriff", b: 200, kasten: [8, 8, 992, 512], griff: "vorn" },
    truhe: { zweck: "Truhe mit Beschlägen; offen 0 bis 1: der Deckel klappt auf, leer", b: 220, kasten: [8, 8, 992, 706], werte: { offen: 0 }, auch: ["truhe-halb", "truhe-offen"], waechst: hoch(698, 907, 1068), lagen: klappt("truhe", [500, 706], [500, 915], [461, 991], 1.088) },
    tresor: { zweck: "geschlossener Tresor, von vorn", b: 180, kasten: [38, 71, 815, 936] },
    geldkassette: { zweck: "Geldkassette mit Griff auf dem Deckel, zu", b: 170, kasten: [47, 18, 941, 711], griff: "vorn" },
    wahlurne: { zweck: "Wahlurne aus Holz; zettel 0 bis 1: ein Zettel sinkt in den Schlitz; text: was auf dem Schild steht", b: 165, kasten: [164, 66, 824, 634], an: [512, 130], werte: { zettel: 0 }, feld: [246, 278, 140, 150, 2], lagen: urne, probe: { zettel: 0.25, text: "WAHL" } },
    karteikasten: { zweck: "offener Karteikasten; text: was auf der vorderen Karte steht", b: 180, kasten: [75, 18, 902, 685], griff: "vorn", feld: [492, 315, 560, 230], probe: { text: "Anträge" } },
    paket: { zweck: "zugeklebtes Paket, schräg von vorn", b: 160, kasten: [9, 9, 991, 776], griff: "vorn" },
    geschenk: { zweck: "Geschenk mit großer Schleife, schräg von oben", b: 130, kasten: [91, 69, 856, 898], griff: "vorn" },
    schleife: { zweck: "gebundene Schleife aus Band", b: 130, kasten: [171, 82, 835, 690], griff: "vorn" },
    milchkarton: { zweck: "Milchkarton; text: was vorn darauf steht", b: 88, kasten: [7, 7, 489, 993], griff: "vorn", feld: [205, 525, 250, 84, 2], probe: { text: "MILCH" } },
    thermoskanne: { zweck: "Thermoskanne mit Griff rechts", b: 76, kasten: [8, 7, 449, 993], griff: "stiel", an: [425, 480] },
    brotdose: { zweck: "Brotdose aus Blech, zu", b: 160, kasten: [65, 128, 829, 593], griff: "vorn" },
    butterbrot: { zweck: "reich belegtes Brot, von der Seite", b: 130, kasten: [100, 52, 886, 374], griff: "vorn" },
    banane: { zweck: "eine Banane", b: 130, kasten: [8, 8, 992, 761], griff: "stiel", an: [880, 600] },
    bananen: { zweck: "fünf Bananen an einem Stück", b: 120, kasten: [11, 11, 765, 989], griff: "stiel", an: [420, 60] },
    pizza: { zweck: "ganze Pizza, von oben", b: 240, kasten: [4, 28, 958, 966], griff: "vorn" },
    zuckerbrot: { zweck: "Zimtschnecke mit viel Zuckerguss", b: 170, kasten: [49, 61, 940, 693], griff: "vorn" },
    eisbecher: { zweck: "hoher Eisbecher mit Sahne", b: 84, kasten: [85, 24, 484, 940], griff: "stiel", an: [285, 760] },
    glueckskeks: { zweck: "Glückskeks, aus dem ein Zettel ragt; text: was darauf steht", b: 190, kasten: [0, 42, 958, 539], griff: "vorn", feld: [665, 178, 470, 96, -18], tafel: true, probe: { text: "Morgen" } },
    bonbonschale: { zweck: "Schale auf einem Fuß mit eingewickelten Bonbons; voll 1 bis 0", b: 190, weite: 895, mass: 620, fuss: [480, 556], griff: "vorn", werte: { voll: 1 }, auch: ["bonbon"], waechst: o => 473 + 147 * null1(o.voll), lagen: bonbonschale, probe: { voll: 0 } },
    kuchenteller: { zweck: "leerer Kuchenteller mit Gabel daneben, von oben", b: 150, weite: 1020, mass: 713, fuss: [620, 809], griff: "vorn", lagen: teller },
    wasserglas: { zweck: "geschliffenes Wasserglas", b: 90, kasten: [84, 86, 695, 859], griff: "stiel", an: [390, 480] },
    pappbecher: { zweck: "leerer Becher, schräg von oben", b: 74, kasten: [158, 174, 659, 876], griff: "stiel", an: [408, 520] },
    teebeutel: { zweck: "Teebeutel mit Faden und Schildchen", b: 64, weite: 385, mass: 440, fuss: [320, 670], griff: "stiel", an: [330, 245], lagen: teebeutel },
    schuessel: { zweck: "Holzschüssel, leer", b: 220, kasten: [9, 10, 991, 644], griff: "vorn" },
    topfdeckel: { zweck: "Topfdeckel mit Griff", b: 180, kasten: [9, 9, 991, 375], griff: "henkel", an: [500, 28] },
    topflappen: { zweck: "gehäkelter Topflappen mit Aufhänger", b: 110, kasten: [55, 51, 979, 812], griff: "stiel", an: [955, 75] },
    ofenhandschuh: { zweck: "gestreifter Ofenhandschuh", b: 110, kasten: [75, 30, 675, 953], griff: "stiel", an: [265, 70] },
    kuchenform: { zweck: "Gugelhupfform aus Blech, umgedreht, schräg von oben", b: 170, kasten: [95, 60, 940, 759], griff: "vorn" },
    springform: { zweck: "runde Springform, von oben, leer", b: 190, kasten: [47, 37, 895, 900], griff: "vorn" },
    trichter: { zweck: "Trichter aus Blech, Tülle unten", b: 200, weite: 932, mass: 804, fuss: [22, 24], griff: "vorn", lagen: () => [{ teil: "trichter", um: [905, 690], zu: [0, 0], dreh: 70 }] },
    ball: { zweck: "abgespielter Lederball; dreh: Umdrehungen, er rollt", b: 76, kasten: [11, 11, 989, 983], griff: "vorn", werte: { dreh: 0 }, lagen: o => [{ teil: "ball", um: [500, 497], dreh: 360 * ruck(o.dreh, 24) }] },
    ballon: { zweck: "Luftballon an einem Faden; wind −1 bis 1: er neigt sich", b: 130, weite: 745, mass: 2000, fuss: [500, 2030], griff: "stiel", an: [500, 1960], werte: { wind: 0 }, lagen: ballon },
    girlande: { zweck: "Girlande mit sieben Wimpeln; wind −1 bis 1: sie schwingen", b: 360, weite: 1000, mass: 345, fuss: [500, 345], griff: "vorn", werte: { wind: 0 }, lagen: girlande },
    waescheleine: { zweck: "Wäscheleine zwischen zwei Pfosten mit Hemden, Socken und Topflappen; wind −1 bis 1: die Wäsche schwingt", b: 1100, weite: 2000, mass: 805, fuss: [1000, 760], werte: { wind: 0 }, lagen: waescheleine },
    waescheklammer: { zweck: "Wäscheklammer aus Holz", b: 90, kasten: [127, 50, 864, 479], griff: "vorn" },
    socke: { zweck: "gestrickte Wollsocke, Spitze nach rechts", b: 90, kasten: [21, 61, 541, 976], griff: "vorn" },
    turnschuhe: { zweck: "ein Paar Turnschuhe aus Leinen", b: 170, kasten: [83, 149, 911, 574], griff: "vorn" },
    sturmhaube: { zweck: "gestrickte Sturmhaube, schaut nach links, leer", b: 84, kasten: [54, 46, 532, 862], griff: "vorn" },
    rettungsring: { zweck: "Rettungsring mit Leine", b: 160, kasten: [9, 9, 924, 991], griff: "vorn" },
    seilknoten: { zweck: "fester Knoten in einem dicken Seil", b: 290, kasten: [0, 30, 999, 441], griff: "vorn" }
  };
});
