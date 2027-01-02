/* Tiere und Fabelwesen aus Fotos (COLLAGE.md, Dinge und Tiere). Bauart und Felder stehen im Kopf von requisiten-collage.js; kasten nennt scripts/collage/umriss.py. */
"use strict";
COLLAGEDING.paket("tiere", ({ ruck, kopf }) => {
  /* Die Glühbirne steckt im Hals des kopflosen Hahns; blitz 1: sie leuchtet, in Strichen ringsum */
  const geistesblitz = (o, Z) => [{ teil: "hahn-koerper" }, { teil: "geistesblitzvogel", um: [270, 940], zu: [232, 372], mass: 0.42, dreh: -14 + 8 * ruck(o.kopf) },
    ...(Z && o.blitz > 0 ? [Array.from({ length: 9 }, (_, i) => { const w = (-194 + i * 22.5 + 8 * ruck(o.kopf)) * Math.PI / 180, r = [215, 215 + 75 * ruck(o.blitz, 3)], [x, y] = [172, 118]; return Z.z.zug(`M${r.map(r => Z.x(x + r * Math.cos(w)) + "," + Z.y(y + r * Math.sin(w))).join("L")}`, 6); }).join("")] : [])];
  /* Der Kiebitz sitzt hinter dem Rand seines Nests */
  const bruetend = o => [...[["kiebitz-koerper", 0], ["kiebitz-haupt", 9 * ruck(o.kopf)]].map(([teil, dreh]) => ({ teil, um: [770, 330], zu: [760, 300], mass: 1, dreh, rand: 0.8 })), { teil: "nestrand" }];
  const sorgen = o => [{ teil: "sorgentraeger" }, { teil: "wolke", um: [500, 810], zu: [440, -60 + 150 * ruck(o.schwer)], mass: 0.95 }];
  return {
    biene: { zweck: "Biene, fliegt nach rechts; kopf −1 bis 1: der Flügel schlägt", b: 90, links: true, kasten: [75, 30, 905, 978], haupt: [520, 265, 14] },
    kiebitzbruetend: { zweck: "Kiebitz auf dem Nest, schaut nach rechts; kopf −1 bis 1", b: 170, weite: 985, mass: 690, fuss: [500, 735], werte: { kopf: 0 }, lagen: bruetend },
    nest: { zweck: "Nest mit drei Eiern, schräg von oben", b: 150, kasten: [10, 5, 995, 735], griff: "vorn" },
    echse: { zweck: "Meerechse, sitzt und schaut nach rechts; kopf −1 bis 1", b: 130, links: true, kasten: [88, 53, 733, 976], haupt: [215, 300, 7] },
    gorilla: { zweck: "sitzender Gorilla von vorn; kopf −1 bis 1", b: 260, kasten: [44, 169, 588, 844], haupt: [315, 395, 5] },
    strauss: { zweck: "Strauß, schaut nach rechts; kopf −1 bis 1: der Hals schwingt", b: 210, links: true, kasten: [60, 54, 681, 927], haupt: [177, 406, 9] },
    faultier: { zweck: "Faultier, hängt an seinem Ast; schwung −1 bis 1: es schaukelt", b: 210, kasten: [19, 77, 869, 937], werte: { schwung: 0 }, lagen: o => [{ teil: "faultier", um: [420, 180], dreh: 5 * ruck(o.schwung) }] },
    waran: { zweck: "Waran, läuft nach rechts; kopf −1 bis 1", b: 300, links: true, kasten: [191, 61, 882, 578], haupt: [365, 110, 7] },
    schlange: { zweck: "gebänderte Schlange, liegt in Windungen", b: 200, links: true, kasten: [104, 144, 916, 573] },
    chamaeleon: { zweck: "Chamäleon, läuft nach rechts", b: 180, kasten: [154, 352, 843, 713] },
    lemming: { zweck: "Wühlmaus, steht aufrecht und schaut nach rechts; unten abgeschnitten, gehört hinter eine Kante", b: 90, links: true, kasten: [261, 91, 850, 611] },
    biber: { zweck: "kauernder Biber, schaut nach rechts", b: 200, links: true, kasten: [170, 0, 984, 745] },
    pfau: { zweck: "Pfau von vorn, schlägt sein Rad", b: 330, kasten: [10, 3, 990, 650] },
    kugelfisch: { zweck: "Kugelfisch, schwimmt nach rechts; auf 0 bis 1: er bläst sich auf", b: 130, kasten: [118, 179, 723, 532], werte: { auf: 0 }, probe: { auf: 1 }, lagen: o => [{ teil: "kugelfisch", um: [450, 420], mass: 1 + 0.6 * ruck(o.auf) }] },
    erdmaennchen: { zweck: "Erdmännchen, steht aufrecht; kopf −1 bis 1", b: 95, kasten: [197, 65, 625, 900], haupt: [300, 195, 9] },
    ziegenbock: { zweck: "Ziegenbock, schaut nach rechts; kopf −1 bis 1", b: 210, kasten: [120, 33, 696, 611], haupt: [578, 235, 9] },
    leuchtkaefer: { zweck: "Leuchtkäfer von oben, Kopf oben", b: 50, kasten: [115, 0, 520, 888] },
    kroete: { zweck: "sitzende Kröte, schaut nach rechts", b: 130, kasten: [62, 132, 830, 673] },
    elefant: { zweck: "Elefant, geht nach rechts", b: 460, links: true, kasten: [236, 54, 822, 593] },
    yeti: { zweck: "Yeti, ein Brustbild von vorn, Arme verschränkt; unten abgeschnitten, gehört hinter eine Kante; kopf −1 bis 1", b: 330, kasten: [63, 140, 562, 740], haupt: [310, 410, 5] },
    vogelscheuche: { zweck: "Vogelscheuche im Overall, die Arme ausgebreitet, ohne Gesicht", b: 290, kasten: [76, 45, 901, 967] },
    wolke: { zweck: "Haufenwolke", b: 300, kasten: [76, 162, 944, 810] },
    geistesblitzvogel: { zweck: "Geistesblitz-Vogel: ein Hahn mit einer Glühbirne als Kopf; blitz 0 bis 1: sie leuchtet; kopf −1 bis 1", b: 170, weite: 801, mass: 840, fuss: [470, 795], links: true, werte: { blitz: 0, kopf: 0 }, probe: { blitz: 1 }, lagen: geistesblitz },
    sorgentraeger: { zweck: "Bedenkenträger: ein Orang-Utan unter seiner Wolke; schwer 0 bis 1: sie sinkt auf ihn herab", b: 300, weite: 904, mass: 1410, fuss: [490, 801], werte: { schwer: 0 }, probe: { schwer: 1 }, lagen: sorgen }
  };
});
