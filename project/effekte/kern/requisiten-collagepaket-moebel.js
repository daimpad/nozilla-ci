/* Möbel aus Fotos (COLLAGE.md, Dinge und Tiere): Schränke, Sitzgelegenheiten, Türen, Gestelle. Aufbau der Angaben: requisiten-collage.js.
   Schrift ist gezeichnet. Was offen steht oder sich öffnet, ist schwarz oder leer, nie ein zweites Foto von innen. */
"use strict";
COLLAGEDING.paket("moebel", ({ eins, ruck, feld }) => {
  const klemm = v => Math.max(0, Math.min(1, v || 0));
  /* Ein Viereck in Tausendsteln des Fotos, gezeichnet */
  const form = (Z, L, fuell, w = 3) => Z.z.form("M" + L.map(([x, y]) => Z.x(x) + "," + Z.y(y)).join("L") + "Z", fuell, w);
  const wort = (name, ort, tafel = false, grad = 0) => (o, Z) => [{ teil: name }, ...(Z && o.text ? [feld(Z, o.text, ort, grad, o.spiegel, tafel)] : [])];
  /* Tür: Offen ist die Öffnung schwarz, das Blatt steht schmal an der linken Kante */
  const tuer = (o, Z) => ruck(klemm(o.offen), 2) < 0.5 ? wort("tuer", [232, 365, 300, 90], true)(o, Z)
    : [...(Z ? [form(Z, [[24, 24], [440, 24], [440, 976], [24, 976]], INK)] : []), { teil: "tuer-blatt", um: [27, 493], zu: [24, 500], mass: 1.02 }];
  /* Vorhang: Je Seite hängen drei Bahnen an der gezeichneten Stange und rücken zur Mitte */
  const vorhang = (o, Z) => {
    const u = ruck(klemm(o.zu), 8), weit = 780, bahn = (i, s) => ({ teil: "vorhang", um: [214, 13], zu: [weit + s * (weit - 120 - i * (95 + 145 * u)), 40], mass: 0.9 });
    return [...(Z ? [Z.z.zug(`M${Z.x(-40)},${Z.y(26)}L${Z.x(2 * weit + 40)},${Z.y(26)}`, 9) + Z.z.ring(Z.x(-44), Z.y(26), 9, INK, 1) + Z.z.ring(Z.x(2 * weit + 44), Z.y(26), 9, INK, 1)] : []),
      ...[2, 1, 0].flatMap(i => [bahn(i, -1), bahn(i, 1)])];
  };
  /* Stuhlstapel: derselbe Stuhl, jeder ein Stück höher */
  const stapel = o => { const n = Math.max(1, Math.round(o.anzahl)); return Array.from({ length: n }, (_, i) => ({ teil: "stuhlstapel", um: [340, 945], zu: [340 + 16 * i, 945 - 150 * i], rand: 0.8 })); };
  /* Schlüsselbrett: eine Leiste aus dem Foto, Haken gezeichnet; haengt ist die Zahl der Schlüssel */
  const brett = (o, Z) => {
    const n = Math.max(0, Math.min(4, Math.round(o.haengt))), ort = [170, 390, 610, 830];
    return [{ teil: "schluesselbrett" }, ...ort.flatMap((x, i) => [...(i < n ? [{ teil: "schluesselbrett-schluessel", um: [855, 236], zu: [x, 222], dreh: -90 + [3, -4, 2, -2][i], mass: 0.6, rand: 0.7 }] : []),
      ...(Z ? [Z.z.zug(`M${Z.x(x)},${Z.y(165)}L${Z.x(x)},${Z.y(215)}a7,7 0 0 0 12,2`, 5)] : [])])];
  };
  /* Kicker: Die Beine fehlen im Foto, sie sind gezeichnet */
  const kicker = (o, Z) => [...(Z ? [form(Z, [[95, 480], [185, 480], [172, 860], [120, 860]], INK) + form(Z, [[745, 480], [838, 480], [806, 860], [756, 860]], INK)] : []), { teil: "kicker" }];
  /* Staffelei: Mit Text steht eine gezeichnete Leinwand auf der Ablage */
  const staffelei = (o, Z) => [{ teil: "staffelei" }, ...(Z && o.text ? [feld(Z, o.text, [222, 430, 470, 350], 0, o.spiegel)] : [])];
  return {
    aktenschrank: { zweck: "Aktenschrank aus Holz, der Rollladen ist zu", b: 170, kasten: [24, 11, 570, 942], lagen: eins("aktenschrank") },
    kommode: { zweck: "Kommode mit vier großen Schubladen", b: 240, kasten: [0, 53, 773, 996], lagen: eins("kommode") },
    aktenwagen: { zweck: "Wagen auf Rollen mit drei Böden", b: 300, kasten: [88, 350, 709, 928], griff: "vorn", an: [110, 380], lagen: eins("aktenwagen") },
    aquarium: { zweck: "Aquarium mit Fischen und Pflanzen", b: 360, kasten: [44, 18, 954, 630], lagen: eins("aquarium") },
    badewanne: { zweck: "Badewanne, frei stehend", b: 420, kasten: [61, 106, 894, 500], lagen: eins("badewanne") },
    bank: { zweck: "Bank aus Holz mit schmaler Lehne; Platz zum Sitzen", b: 400, kasten: [114, 212, 886, 574], sitz: [500, 345], vorn: true, lagen: eins("bank") },
    gartenbank: { zweck: "Bank mit verzierter Lehne", b: 330, kasten: [179, 146, 856, 806], sitz: [517, 560], vorn: true, lagen: eins("gartenbank") },
    beistelltisch: { zweck: "Kleiner Tisch für neben den Sessel", b: 105, kasten: [211, 168, 636, 844], lagen: eins("beistelltisch") },
    bilderrahmen: { zweck: "Bilderrahmen, geschnitzt und leer; text steht darin", b: 200, kasten: [104, 122, 673, 907], probe: { text: "WIR" }, lagen: (o, Z) => [...(Z && o.text ? [form(Z, [[190, 240], [580, 240], [580, 830], [190, 830]], WEISS) + feld(Z, o.text, [385, 535, 350, 400], 0, o.spiegel, false)] : []), { teil: "bilderrahmen" }] },
    buecherregal: { zweck: "Bücherschrank mit Glastüren, voll", b: 220, kasten: [51, 40, 584, 960], lagen: eins("buecherregal") },
    buerostuhl: { zweck: "Bürostuhl auf Rollen; Platz zum Sitzen", b: 150, kasten: [103, 160, 622, 940], sitz: [362, 560], vorn: true, lagen: eins("buerostuhl") },
    fenster: { zweck: "Fenster mit Rahmen und Sprossen", b: 200, kasten: [24, 24, 817, 976], lagen: eins("fenster") },
    herd: { zweck: "Herd mit Backofen", b: 185, kasten: [106, 86, 814, 948], lagen: eins("herd") },
    hocker: { zweck: "Hocker; Platz zum Sitzen", b: 92, kasten: [94, 297, 616, 880], sitz: [355, 340], vorn: true, lagen: eins("hocker") },
    kicker: { zweck: "Tischkicker, schräg von oben gesehen; die Beine sind gezeichnet", b: 330, kasten: [0, 114, 988, 860], lagen: kicker },
    kleiderstaender: { zweck: "Kleiderständer, leer", b: 110, kasten: [116, 53, 399, 986], lagen: eins("kleiderstaender") },
    kuechenschrank: { zweck: "Küchenschrank, alle Türen zu", b: 400, kasten: [66, 88, 942, 904], lagen: eins("kuechenschrank") },
    liegestuhl: { zweck: "Liege für den Strand, Lehne links; Platz zum Sitzen", b: 300, kasten: [46, 48, 906, 524], links: true, sitz: [520, 320], liege: { sitz: [420, 275], winkel: -52, fuss: [790, 275] }, lagen: eins("liegestuhl") },
    notenpult: { zweck: "Notenpult aus Holz; text steht auf einem gezeichneten Blatt", b: 130, kasten: [111, 5, 519, 961], probe: { text: "LEISE" }, lagen: wort("notenpult", [315, 128, 330, 220], true) },
    ofen: { zweck: "Eisenofen, hoch und rund", b: 130, kasten: [38, 49, 339, 969], lagen: eins("ofen") },
    postfaecher: { zweck: "Wand mit Postfächern", b: 560, kasten: [20, 20, 980, 475], lagen: eins("postfaecher") },
    schluesselbrett: { zweck: "Schlüsselbrett; haengt ist die Zahl der Schlüssel, 0 bis 4", b: 300, kasten: [42, 52, 961, 690], werte: { haengt: 3 }, probe: { haengt: 1 }, lagen: brett, auch: ["schluesselbrett-schluessel"] },
    schneiderpuppe: { zweck: "Anzug wie auf einer Schneiderpuppe, ohne Person", b: 130, kasten: [54, 102, 390, 955], lagen: eins("schneiderpuppe") },
    sofa: { zweck: "Sofa; Platz zum Sitzen", b: 420, kasten: [84, 165, 908, 571], sitz: [496, 400], vorn: true, lagen: eins("sofa") },
    spielbrett: { zweck: "Spielbrett mit schwarzen und weißen Feldern, von oben gesehen", b: 240, kasten: [30, 30, 950, 957], lagen: eins("spielbrett") },
    staffelei: { zweck: "Staffelei; text steht auf einer gezeichneten Leinwand", b: 115, kasten: [55, 8, 389, 988], probe: { text: "PLAN" }, lagen: staffelei },
    stehlampe: { zweck: "Stehlampe mit Schirm", b: 145, kasten: [117, 71, 550, 959], lagen: eins("stehlampe") },
    steinstuhl: { zweck: "Stuhl aus Stein, Lehne links; Platz zum Sitzen", b: 150, kasten: [55, 108, 609, 947], links: true, sitz: [320, 560], lagen: eins("steinstuhl") },
    stuhlstapel: { zweck: "Gestapelte Stühle; anzahl ist die Zahl der Stühle, 1 bis 6", b: 120, kasten: [78, 124, 600, 945], werte: { anzahl: 4 }, probe: { anzahl: 1 }, waechst: o => 821 + 150 * (Math.max(1, Math.round(o.anzahl)) - 1), lagen: stapel },
    tafel: { zweck: "Schiefertafel mit Holzrahmen; text steht weiß darauf", b: 340, kasten: [82, 30, 908, 706], probe: { text: "WARUM?" }, lagen: (o, Z) => [{ teil: "tafel" }, ...(Z && o.text ? [form(Z, [[158, 104], [842, 104], [838, 636], [158, 640]], INK), `<g transform="translate(${Z.x(495) * Z.z.k} ${Z.y(370) * Z.z.k})${o.spiegel ? " scale(-1 1)" : ""}">${Z.z.text(o.text, 0, 0, 600 * Z.e, 400 * Z.e, { farbe: WEISS })}</g>`] : [])] },
    tisch: { zweck: "Tisch aus Holz mit einer Schublade", b: 250, kasten: [176, 103, 826, 603], lagen: eins("tisch") },
    tresen: { zweck: "Tresen mit heller Front; text steht auf einem Schild", b: 420, kasten: [130, 174, 858, 572], probe: { text: "INFO" }, lagen: wort("tresen", [425, 370, 260, 100], true, 9) },
    tuer: { zweck: "Tür aus Holz; offen 0 bis 1; text steht auf einem Schild", b: 180, kasten: [24, 24, 440, 976], werte: { offen: 0 }, probe: { offen: 1 }, lagen: tuer, auch: ["tuer-blatt"] },
    vitrine: { zweck: "Vitrine mit drei Glastüren, leer", b: 360, kasten: [17, 163, 976, 880], lagen: eins("vitrine") },
    vorhang: { zweck: "Vorhang an einer Stange; zu 0 bis 1: er schließt sich", b: 620, kasten: [-60, 13, 1620, 905], werte: { zu: 0 }, probe: { zu: 1 }, lagen: vorhang },
    waschmaschine: { zweck: "Waschmaschine, die Tür steht offen", b: 130, kasten: [52, 30, 641, 936], lagen: eins("waschmaschine") }
  };
});
