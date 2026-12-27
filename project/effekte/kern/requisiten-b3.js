/* Requisiten rund ums Messen, Prüfen und Feiern: Aufsteller, Messgerät, Papierbahn, Kuchen, Boot. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };

Object.assign(REQUISIT, {
  /* ---- Schilder, Papier ------------------------------------------------ */
  aufsteller: { zweck: "Aufsteller mit Wort, klappt auf, vorn und hinten beschriftet", gruppe: "schilder", b: 180, h: 200, griff: "vorn", werte: { offen: 1 },
    zeichne(z, o) {
      const u = weich(o.offen), dx = 46 * u, dy = 14 * u;
      const hint = u > 0.02 ? z.eck([[-72, -196], [88, -196], [88 + dx, -dy], [74 + dx, -dy], [80 + dx * 0.72, -44 - dy * 0.7], [-60 + dx * 0.72, -44 - dy * 0.7], [-58 + dx, -dy], [-72 + dx, -dy]], INK) : "";
      return hint + z.kiste(-90, -200, 15, 200) + z.kiste(75, -200, 15, 200) + z.kiste(-90, -200, 180, 156, o.gruen && !o.hinten ? GRUEN : WEISS) + z.text(o.hinten ? o.rueck : o.text, 0, -122, 160, 130);
    } },
  papierbahn: { zweck: "lange Papierbahn, rollt aus, darauf eine Kurve; buckel: Zahl der Buckel, letzter: Höhe eines späten, einzelnen Buckels", gruppe: "papier", b: 900, h: 170, griff: "vorn", duenn: true, an: [-420, -85], werte: { lang: 1, kurve: 1, letzter: 0 }, breit: o => misch(60, 900, klemm(o.lang)),
    zeichne(z, o) {
      const l = klemm(o.lang), B = misch(60, 900, l), x0 = -B / 2, n = o.buckel ?? 5, spaet = klemm(o.letzter), breit = n > 1 ? 760 / 6 : 520;
      /* Höhe der Kurve an der Stelle x der ganzen, 900 breiten Bahn: gleiche Buckel, danach mit Abstand ein einzelner */
      const buckel = (x, m, w) => { const t = Math.abs(x - m) / w; return t < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * t) : 0; };
      const hoch = x => { let y = 0; if (n > 1) for (let i = 0; i < n; i++) y += buckel(x, 40 + breit * (i + 0.5), breit * 0.4); else if (n) y = buckel(x, 450, breit * 0.5); return -30 - 104 * (y + spaet * buckel(x, 816, 46)); };
      let d = "", rot = ""; const ende = Math.min(20 + 860 * klemm(o.kurve), B - (l < 0.99 ? 50 : 20));
      for (let x = 20; x <= ende; x += 6) d += `${d ? "L" : "M"}${r1(x0 + x)},${r1(hoch(x))}`;
      if (spaet > 0.05 && o.gruen && ende > 860) { for (let x = 770; x <= 862; x += 4) rot += `${rot ? "L" : "M"}${r1(x0 + x)},${r1(hoch(x))}`; rot = z.form(rot + "Z", GRUEN, z.I); }
      return z.kiste(x0, -170, B, 170) + z.zug(`M${x0 + 16},-26H${x0 + Math.max(B - (l < 0.99 ? 46 : 16), 18)}`) + rot + (d.includes("L") ? z.zug(d, z.A + 3) : "") +
        (l < 0.99 ? z.kiste(x0 + B - 34, -180, 40, 190) + z.zug(`M${x0 + B - 22},-172V2M${x0 + B - 8},-172V2`) + z.kiste(x0 + B - 20, -190, 12, 10, INK, 0) : "") + (o.text && l > 0.95 ? z.text(o.text, x0 + 720, -202, 330, 42) : "");
    } },

  /* ---- Geräte und Werkzeug --------------------------------------------- */
  messgeraet: { zweck: "kleines Messgerät mit Anzeige, schreibt einen Streifen; zahlen: was darauf steht, von oben nach unten", gruppe: "geraete", b: 130, h: 140, griff: "vorn", auf: [-140], knopf: [0, -24], schrift: [0, -98, 96, 44], werte: { streifen: 0, an: 1 },
    zeichne(z, o) {
      const l = 200 * klemm(o.streifen), t = [].concat(o.zahlen ?? []), an = o.an > 0.5; let s = "";
      if (l > 6) {
        const oben = -136 - l; s = z.eck([[-38, -130], [-38, oben + 12], [-30, oben], [38, oben], [38, -130]]) + (l > 24 ? z.zug(`M-38,${oben + 12}H-30V${oben}`, z.I) : "");
        for (let i = 0; i < 5; i++) { const y = oben + 26 + i * 37; if (y < -156) s += t.length ? z.text(t[i % t.length], 2, y, 66, 30) : z.zug(`M-22,${y}h${30 + 14 * zufall(i + 3)}`); }
      }
      return s + z.kiste(-65, -140, 130, 128, INK) + z.kiste(-52, -12, 24, 12, INK) + z.kiste(28, -12, 24, 12, INK) + z.zug("M-44,-131H44", z.I, WEISS) + z.kiste(-52, -122, 104, 50, an ? WEISS : INK, an ? 0 : z.I) +
        (an ? z.text(o.text, 0, -97, 96, 42) || z.zug("M-40,-90h16l8,-20l12,30l10,-18l6,8h26", z.A) : z.zug("M-52,-122h104v50h-104Z", z.I, WEISS)) + z.kiste(-14, -56, 28, 22, an && o.gruen ? GRUEN : WEISS, 0) + z.zug("M-46,-45H-28M28,-45H46", z.A, WEISS);
    } },
  massband: { zweck: "Maßband im Gehäuse, wird nach rechts herausgezogen", gruppe: "geraete", b: 330, h: 66, griff: "stiel", an: [-125, -33], werte: { lang: 0 },
    zeichne(z, o) {
      const l = 250 * klemm(o.lang); let d = "", s = "";
      if (l > 4) { for (let x = 10; x < l - 4; x += 10) d += `M${-90 + x},-30v${x % 50 ? 7 : 12}`; s = z.kiste(-96, -30, l + 6, 30, z.GRUEN) + (d ? z.zug(d, z.I - 0.5) : ""); for (let i = 1; i <= 4; i++) if (i * 50 + 16 < l) s += z.nah ? z.text(i * 10, -90 + i * 50, -8, 22, 14) : ""; }
      return s + z.kiste(-90 + l, -34, 9, 40, INK) + z.kiste(-165, -66, 80, 66, INK) + z.kiste(-151, -52, 52, 38, WEISS, 0) + z.zug("M-139,-33h28", z.A + 1);
    } },
  schraubendreher: { zweck: "Schraubendreher, Klinge links; dreh_griff dreht ihn um seine Achse", gruppe: "geraete", b: 170, h: 30, griff: "stiel", an: [40, -15], werte: { dreh_griff: 0 },
    zeichne(z, o) {
      let d = ""; for (let i = 0; i < 6; i++) { const w = (i * 60 + o.dreh_griff * 360) * RAD; if (Math.cos(w) > 0.05) d += `M14,${r1(-15 + 13 * Math.sin(w))}H76`; }
      return z.eck([[-85, -19], [-66, -20], [0, -20], [0, -10], [-66, -10], [-85, -11]]) + z.eck([[0, -23], [8, -30], [80, -30], [85, -24], [85, -6], [80, 0], [8, 0], [0, -7]], INK) + z.zug(d, z.I, WEISS);
    } },
  spiegel: { zweck: "Handspiegel, beschlägt", gruppe: "geraete", b: 116, h: 190, griff: "stiel", an: [0, -26], werte: { hauch: 0 },
    zeichne(z, o) {
      const u = weich(o.hauch), hx = 42 * u, hy = 46 * u;
      return z.kiste(-10, -66, 20, 66, INK) + z.kiste(-58, -190, 116, 128, INK) + z.kiste(-46, -178, 92, 104, WEISS, 0) + z.zug("M-32,-134L-4,-164M-32,-112L18,-164", z.A) +
        (u > 0.03 ? z.flaeche(`M${-hx},${-122 - hy * 0.6}C${-hx},${-126 - hy} ${hx},${-126 - hy} ${hx},${-126 - hy * 0.5}C${hx + 8 * u},${-126 + hy} ${hx * 0.4},${-126 + hy} 0,${-128 + hy}C${-hx * 0.6},${-124 + hy} ${-hx - 6 * u},${-126 + hy * 0.7} ${-hx},${-122 - hy * 0.6}Z`, z.RASTER) : "");
    } },

  /* ---- Essen ----------------------------------------------------------- */
  kuchen: { zweck: "Kuchen auf dem Teller, wird weniger; form: stueck für ein Stück; kerzen: Zahl; fahne: Zeichen auf dem Fähnchen", gruppe: "essen", b: 180, h: 100, griff: "vorn", auf: [-88], werte: { voll: 1 },
    zeichne(z, o) {
      const teller = z.eck([[-90, -14], [90, -14], [62, 0], [-62, 0]], INK), einzeln = o.form === "stueck", v = klemm(o.voll);
      const x = einzeln ? -46 : -70, b = einzeln ? 92 : 140 * v; let s = "", oben = "";
      if (o.fahne !== undefined && b > 20) { const fx = x + b * 0.5; oben += z.zug(`M${fx},-80V-168`, z.A) + z.form(`M${fx},-168L${fx + 62},-146L${fx},-122Z`, z.GRUEN) + z.text(o.fahne === true ? "" : o.fahne, fx + 20, -146, 26, 26); }
      for (let i = 0; i < (o.kerzen || 0); i++) { const kx = -56 + 112 * (i + 0.5) / o.kerzen; if (kx < x + b - 6) oben += z.kiste(kx - 5, -116, 10, 32, i % 2 ? INK : WEISS, z.I) + z.form(`M${kx},-140Q${kx + 9},-124 ${kx},-120Q${kx - 9},-124 ${kx},-140Z`, WEISS, z.I); }
      if (einzeln) s = z.eck([[46, -84], [46, -14], [-46, -14], [-46, -60]]) + z.eck([[46, -96], [46, -78], [-46, -54], [-46, -68]], INK) + z.zug("M-46,-34L46,-44");
      else if (b > 4) {
        const n = Math.max(1, Math.round(b / 20)), t = b / n; let guss = `M${x},-88H${x + b}V-66`; for (let i = n - 1; i >= 0; i--) guss += `h${-t / 2}v${i % 2 ? 12 : -4}h${-t / 2}v${i % 2 ? -12 : 4}`;
        s = z.kiste(x, -84, b, 70) + z.zug(`M${x},-34H${x + b}`) + z.form(guss + "Z", INK, z.I) + (v < 0.98 ? z.kiste(x + b - 16, -84, 16, 70, z.RASTER, z.I) : "") + (o.text && v > 0.95 ? z.text(o.text, 0, -40, 128, 26) : "");
      }
      return teller + oben + s;
    } },
  kekse: { zweck: "Packung Kekse, geht auf", gruppe: "essen", b: 170, h: 84, griff: "vorn", werte: { offen: 0 },
    zeichne(z, o) {
      const u = weich(o.offen); let zk = ""; for (let i = 0; i < 6; i++) zk += `L${i % 2 ? -76 : -86},${-14 * i - 7}`;
      const keks = (x, w) => z.gruppe(z.eck([[-28, -28], [-10, -28], [-10, -23], [10, -23], [10, -28], [28, -28], [28, -10], [23, -10], [23, 10], [28, 10], [28, 28], [10, 28], [10, 23], [-10, 23], [-10, 28], [-28, 28], [-28, 10], [-23, 10], [-23, -10], [-28, -10]], WEISS, z.I) + [-10, 8].flatMap(a => [-10, 8].map(b => z.kiste(a, b, 4, 4, INK, 0))).join(""), { x, y: -34, dreh: w });
      let re = ""; for (let i = 0; i < 6; i++) re += `L${(i % 2 ? 76 : 86) - 14 * u},${-77 + 14 * i}`;
      return (u > 0.02 ? keks(misch(48, 146, u), 14 * u) + keks(misch(46, 88, u), 0) : "") + z.form(`M-76,0${zk}L-76,-84H${76 - 14 * u}${re}L${76 - 14 * u},0Z`, z.GRUEN) + z.zug("M-66,-84V0") + (u > 0.02 ? "" : z.zug("M66,-84V0")) + z.text(o.text ?? "KEKSE", u > 0.02 ? -6 : 0, -42, 116, 46);
    } },

  /* ---- Behälter, Wasser ------------------------------------------------- */
  urne: { zweck: "Wahlurne mit Schlitz; form: kasten, saeule oder breit; deckel: haus setzt ein Haus darauf", gruppe: "behaelter", b: 150, h: 160, griff: "fest", an: [0, -150], in: [-60, 80], werte: { zettel: 0 }, breit: o => ({ saeule: 104, breit: 210 })[o.form] ?? 150, hoch: o => ({ saeule: 210, breit: 116 })[o.form] ?? 160,
    zeichne(z, o) {
      const b = (({ saeule: 104, breit: 210 })[o.form] ?? 150) / 2, h = ({ saeule: 210, breit: 116 })[o.form] ?? 160, u = klemm(o.zettel), dach = o.deckel === "haus";
      const zettel = u > 0 && u < 1 ? z.gruppe(z.kiste(-24, -56, 48, 62) + z.zug("M-12,-40h24M-12,-26h16"), { x: 0, y: -h - 6 + 62 * u }) : "";
      const haus = dach ? z.kiste(-34, -h - 50, 68, 50) + z.eck([[-46, -h - 48], [0, -h - 88], [46, -h - 48]], INK) + z.kiste(-9, -h - 28, 18, 28, z.GRUEN, z.I) : "";
      return [haus + (dach ? "" : zettel), z.kiste(-b + 6, -h + 8, 2 * b - 12, h - 8) + z.kiste(-b, -h, 2 * b, 20, INK) + (dach ? "" : z.kiste(-32, -h + 7, 64, 6, WEISS, 0)) + (o.text ? z.text(o.text, 0, -h / 2 + 10, 2 * b - 32, h * 0.42) : z.kreuz(0, -h / 2 + 10, 20))];
    } },
  boot: { zweck: "Ruderboot von der Seite, Bug rechts, nimmt etwas auf; lampe, wimpel, riemen; steht am besten hinter dem Ding wasser", gruppe: "draussen", b: 460, h: 110, griff: "fest", an: [-206, -96], in: [-46, 300], werte: { lampe: 0, wimpel: 0 },
    zeichne(z, o) {
      const w = klemm(o.wimpel), l = o.lampe > 0.5;
      const mast = o.lampe !== undefined && (l || o.laterne) ? z.zug("M176,-104V-196H200", z.A + 2) + z.kiste(186, -190, 30, 40, l ? z.GRUEN === WEISS ? WEISS : z.GRUEN : INK) + (l ? z.zug("M201,-210v-16M230,-170h16M224,-198l12,-12M172,-198l-8,-8") : "") : "";
      const fahne = w > 0.02 ? z.zug("M-150,-90V-290", z.A + 2) + z.gruppe(z.form("M0,-36L92,0L0,36Z", o.gruen && !l ? GRUEN : WEISS) + z.text(o.zeichen, 28, 0, 36, 36), { x: -150, y: misch(-130, -250, w) }) : "";
      return [mast + fahne + z.eck([[-222, -100], [236, -112], [190, -72], [-200, -72]], INK), z.form("M-226,-100L-60,-84Q90,-78 240,-112Q214,-30 170,0H-176Q-214,-40 -226,-100Z") + z.zug("M-212,-66Q40,-34 218,-72") + (o.riemen ? z.gruppe(z.kiste(-5, -120, 10, 230) + z.kiste(-13, 96, 26, 60), { x: 0, y: -90, dreh: 26 }) : "") + z.text(o.text, -10, -32, 230, 40)];
    } },
  wasser: { zweck: "Wasserfläche von der Seite, mit Moiré; breite; davor stellen (vorn: true)", gruppe: "draussen", b: 1920, h: 60, griff: "fest", werte: {}, breit: o => o.breite ?? 1920,
    zeichne: (z, o) => { const B = (o.breite ?? 1920) * z.k / 2; return NATUR.wasser(`requisit-${o.id ?? "wasser"}`, o.f || 0, { oben: -52 * z.k, unten: 60 * z.k, links: -B, rechts: B, strich: z.A + 1 }); } }
});

/* ---- Papier zum Ausfüllen, Lesen, Kleben ------------------------------- */
Object.assign(REQUISIT, {
  feldformular: { zweck: "Formular; felder: bis sechs beschriftete Felder, inhalt: was darin steht; ohne felder zeilen: Zahl der Zeilen; zusatz: Feld, das unten aufklappt; knopf: Wort", gruppe: "papier", b: 230, h: 320, griff: "vorn", duenn: true, schrift: [0, -160, 190, 220], werte: { zeilen: 9, dick: 0, klappt: 0, stern: 0, streifen: 0 }, breit: o => misch(230, 330, klemm(o.dick)),
    zeichne(z, o) {
      const B = misch(230, 330, klemm(o.dick)) / 2, w = klemm(o.klappt), t = o.felder, n = Math.round(o.zeilen), kopf = o.text ? 44 : 14, fuss = o.knopf ? 52 : 12; let s = "";
      if (w > 0.02) { const h = 66 * w; s += z.kiste(-B, -2, 2 * B, h) + (w > 0.6 ? z.text(o.zusatz, -B + 62, 18, 100, 24) + z.kiste(-B + 14, 34, 2 * B - 28, 22, z.GRUEN, z.I) : ""); }
      s += z.kiste(-B, -320, 2 * B, 320) + (o.text ? z.text(o.text, 0, -298, 2 * B - 30, 30) + z.zug(`M${-B},-276H${B}`) : "");
      if (t) {
        const h = Math.min(74, (320 - kopf - fuss) / t.length); t.forEach((wort, i) => { const y = -320 + kopf + i * h, in_ = (o.inhalt || [])[i], fett = i === (o.feld ?? -1), st = klemm(o.stern), letzt = i === t.length - 1;
          s += z.text(wort, -B + 14 + (2 * B - 60) / 2, y + 13, 2 * B - 60, 23, { links: true }) + z.kiste(-B + 14, y + 27, 2 * B - 28, h - 36, fett ? z.GRUEN : WEISS, z.I) + (in_ ? z.text(in_, 0, y + 27 + (h - 36) / 2, 2 * B - 44, h - 40) : "");
          if (letzt && st > 0.02) { let d = ""; for (let k = 0; k < 3; k++) { const a = (k * 60 + 90) * RAD, r = 30 * st; d += `M${r1(B - 22 - r * Math.cos(a))},${r1(y + 6 - r * Math.sin(a))}L${r1(B - 22 + r * Math.cos(a))},${r1(y + 6 + r * Math.sin(a))}`; } s += z.zug(d, z.A + 5); } });
      } else for (let i = 0; i < n; i++) { const h = Math.min(30, (320 - kopf - fuss) / n), y = -320 + kopf + i * h; s += z.zug(`M${-B + 16},${y + h * 0.5}h${34 + 18 * zufall(i + 2)}`, z.I) + z.kiste(-B + 84, y + h * 0.16, 2 * B - 100, h * 0.66, WEISS, z.I); }
      if (o.knopf) s += z.kiste(-B + 14, -48, 2 * B - 28, 36, INK) + z.text(o.knopf, 0, -30, 2 * B - 60, 26, { farbe: WEISS });
      if (o.streifen > 0.5) s += z.gruppe(z.kiste(-34, -9, 68, 18), { x: B - 16, y: -302, dreh: 34 });
      return s;
    } },
  kartonformular: { zweck: "Formular aus Karton zum Anfassen; text: Wort auf dem Knopf, name: Inhalt des Felds NAME; Streifen kommen dazu, die nächste Seite wird davorgeschoben", gruppe: "papier", b: 260, h: 350, griff: "vorn", schrift: [0, -250, 200, 40], knopf: [0, -52], werte: { knopf: 1, druck: 0, streifen: 0, seite: 0 },
    zeichne(z, o) {
      const p = klemm(o.druck), u = weich(o.seite), k = klemm(o.knopf), n = Math.round(o.streifen); let rand = "";
      for (let x = -124; x < 130; x += 12) rand += `M${x},-10l6,10`;
      const platte = z.kiste(-130, -350, 260, 350) + z.kiste(-130, -10, 260, 10, WEISS, z.I) + z.zug(rand, 2.5) + z.eck([[130, -350], [142, -340], [142, 0], [130, 0]], INK);
      const feld = (wort, y, wert) => z.text(wort, -34, y, 160, 24, { links: true }) + z.kiste(-114, y + 14, 228, 38, WEISS, z.I) + (wert ? z.text(wert, 0, y + 33, 212, 30) : "");
      let s = platte + feld("NAME", -326, o.name) + feld(o.feld ?? "KLASSE", -256, o.wert) + z.zug("M-114,-178H60M-114,-160H100M-114,-142H20");
      if (k > 0.02) s += (p < 0.98 ? z.kiste(-84 + 8, -80 + 8, 168, 56, INK) : "") + z.gruppe(z.kiste(-84, -28, 168, 56, z.GRUEN) + z.text(o.text ?? "SENDEN", 0, 0, 146, 40), { x: 8 * p, y: -52 + 8 * p + (1 - k) * -90, dreh: (1 - k) * 9 });
      for (let i = 0; i < Math.min(n, 11); i++) { const q = [[-20, -256, 2], [30, -222, -3], [-46, -178, 4], [40, -160, -5], [-30, -140, 3], [64, -250, -8], [-68, -216, 7], [20, -118, -2], [-64, -156, -4], [66, -190, 9], [-10, -198, -6]][i]; s += z.gruppe(z.kiste(-52, -12, 104, 24) + z.zug("M-38,0h62"), { x: q[0], y: q[1], dreh: q[2] }); }
      if (u > 0.01) s = s + z.gruppe(z.kiste(-130, -350, 260, 350) + z.kiste(-130, -10, 260, 10, WEISS, z.I) + z.zug(rand, 2.5) + z.text("2", 100, -326, 30, 34) + feld(o.naechste ?? "SCHULE", -326) + feld(o.danach ?? "ORT", -256) + z.kiste(-84, -160, 28, 28, WEISS, z.I) + z.kiste(-84, -112, 28, 28, WEISS, z.I) + z.zug("M-40,-146H90M-40,-98H60"), { x: 300 * (1 - u), y: 0 });
      return s;
    } },
  brief: { zweck: "Brief von Nahem; zeilen: ein Wort, # für einen Balken, _ für ein leeres Kästchen, = für eine Textzeile; faltet sich, ein Regal klappt heraus", gruppe: "papier", b: 230, h: 320, griff: "vorn", duenn: true, schrift: [0, -34, 180, 40], werte: { da: 1, falt: 0, regal: 0 }, hoch: o => 320 * (1 - 0.655 * weich(klemm(o.falt))),
    zeichne(z, o) {
      const l = o.zeilen || ["#", "=", "=", "=", "=", "=", "="], m = klemm(o.da) * l.length, f = klemm(o.falt), a = klemm(f * 2), b = klemm(f * 2 - 1), h = Math.min(40, 250 / l.length); let s = z.kiste(-115, -320, 230, 320), t = "";
      l.forEach((q, i) => { if (i >= m - 0.01) return; const y = -286 + i * h, u = klemm(m - i); t += q === "#" ? z.kiste(-95, y - 9, 120 * u, 20, INK, 0) : q === "_" ? z.kiste(-95, y - 13, 26, 26, WEISS, z.I) + z.zug(`M-58,${y}h${120 * u}`) : q === "=" ? z.zug(`M-95,${y}h${(130 + 60 * zufall(i + 4)) * u}`) : u > 0.5 ? z.text(q, 0, y, 190, Math.min(h - 8, 30), { links: true }) : ""; });
      if (f < 0.01) s += t; else {
        /* unten ein Drittel nach oben, dann das obere nach unten */
        const dr = 106, ka = Math.cos(Math.PI * a), kb = Math.cos(Math.PI * b); s = z.kiste(-115, -2 * dr, 230, dr);
        s += ka > 0 ? z.kiste(-115, -dr, 230, dr * ka) : z.kiste(-115, -dr + dr * ka, 230, -dr * ka);
        s += kb > 0 ? z.kiste(-115, -2 * dr - dr * kb, 230, dr * kb) + (a < 1 ? z.kiste(-95, -2 * dr - 70, 120, 18, INK, 0) : "") : z.kiste(-115, -2 * dr, 230, -dr * kb);
        s = z.gruppe(s, { y: dr * a });
      }
      const r = weich(o.regal);
      if (r > 0.02) { const H = 150 * r; s += z.kiste(-130, -196, 260, H + 6, INK) + (r > 0.5 ? z.kiste(-120, -186, 240, (H - 20) / 2, WEISS, 0) + z.kiste(-120, -186 + (H - 20) / 2 + 8, 240, (H - 20) / 2 - 2, WEISS, 0) : "") + (r > 0.9 ? z.kiste(-124, -232, 248, 42) + z.text(o.schild, 0, -211, 236, 32) : ""); }
      return s;
    } },
  postenliste: { zweck: "Liste, die nach unten länger wird; ab: von dieser Zeile an hängt ein Preisschild; spalten: zwei Wörter über Kästchen, die dazukommen", gruppe: "papier", b: 240, h: 330, griff: "vorn", duenn: true, werte: { zeilen: 12, kaestchen: 0 }, hoch: o => 56 + 22 * o.zeilen,
    zeichne(z, o) {
      const n = o.zeilen, H = 56 + 22 * n, k = klemm(o.kaestchen), ab = o.ab ?? 99, sp = o.spalten || ["", ""]; let s = z.kiste(-120, -H, 240, H) + z.text(o.text, k > 0.02 ? -62 : 0, -H + 24, k > 0.02 ? 96 : 200, 30) + z.zug(`M-120,${-H + 44}H120`), d = "";
      for (let i = 0; i < Math.floor(n + 0.01); i++) {
        const y = -H + 58 + i * 22; d += `M-104,${y}h${(k > 0.02 ? 70 : 110) + 40 * zufall(i + 7)}`;
        if (k > 0) [18, 80].forEach((x, j) => { const u = klemm(k * (n + 4) - i - j * 2); if (u > 0.3) s += z.kiste(x - 7, y - 7, 14, 14, WEISS, z.I); });
        if (i + 1 >= ab) s += z.zug(`M98,${y}q16,-8 24,0`, z.I) + z.form(`M120,${y}l12,-9h40v18h-40Z`, i === Math.floor(n + 0.01) - 1 ? z.GRUEN : WEISS, z.I) + (z.nah ? z.zug(`M142,${y}h20`, z.I) : "");
      }
      return s + z.zug(d) + (k > 0.5 ? z.text(sp[0], 18, -H + 24, 50, 34) + z.text(sp[1], 80, -H + 24, 70, 44) : "");
    } },
  abreissaushang: { zweck: "Aushang mit zehn Zetteln zum Abreißen; ab: so viele fehlen; einer rollt sich ein; laenger: 1 reicht bis zum Boden", gruppe: "papier", b: 260, h: 320, griff: "vorn", duenn: true, werte: { ab: 0, rolle: 0, laenger: 0 },
    zeichne(z, o) {
      const l = 200 * klemm(o.laenger), n = Math.round(o.ab), weg = [9, 2, 6, 0, 4, 7, 1, 8, 3, 5]; let s = z.kiste(-130, -320, 260, 248 + l) + z.kiste(-8, -330, 16, 16, INK, 0);
      if (o.hinten) return s + z.text(o.rueck, 0, -200, 220, 120) + z.kiste(-130, -72 + l, 260, 72);
      s += z.text(o.text, 0, -238, 228, 124) + z.zeilen(-104, -154, 208, 4 + Math.round(l / 22), 22);
      for (let i = 0; i < 10; i++) { if (weg.indexOf(i) < n) { s += z.zug(`M${-130 + i * 26},${-72 + l}l6,5l7,-4l7,6l6,-7`, z.I); continue; } const x = -130 + i * 26, u = i === 7 ? klemm(o.rolle) : 0, h = 72 - 40 * u;
        s += z.kiste(x, -72 + l, 26, h, WEISS, z.I) + z.zug(`M${x + 9},${-62 + l}v${h - 22}M${x + 17},${-62 + l}v${h - 32}`, 3) + (u > 0.3 ? z.kiste(x - 3, -72 + l + h - 8, 32, 13, WEISS, z.I) + z.zug(`M${x + 3},${-72 + l + h - 2}h20`, 3) : ""); }
      return s;
    } },
  notizblock: { zweck: "Notizblock, Striche an vier Stellen; stellen: Zahl der Striche je Zeile", gruppe: "papier", b: 170, h: 230, griff: "vorn", schrift: [0, -100, 130, 150], werte: { voll: 1 },
    zeichne(z, o) {
      const st = o.stellen || [3, 5, 2, 4], sum = st.reduce((a, b) => a + b, 0); let m = Math.round(klemm(o.voll) * sum), s = z.kiste(-85, -230, 170, 230) + z.kiste(-85, -230, 170, 28, INK), sp = "", d = "";
      for (let i = 0; i < 7; i++) sp += `M${-66 + i * 22},-242v24`;
      st.forEach((k, i) => { const y = -176 + i * 44; s += z.kiste(-70, y - 9, 18, 18, INK, 0); for (let j = 0; j < k && m > 0; j++, m--) d += j % 5 === 4 ? `M${-40},${y + 10}L${-34 + 3 * 16 + 8},${y - 10}` : `M${-34 + (j % 5) * 16 + Math.floor(j / 5) * 78},${y - 14}l${2 - zufall(i * 7 + j) * 5},28`; });
      return s + z.zug(sp, z.A + 1) + z.zug(sp, 2, WEISS) + z.zug(d, z.A + 2);
    } },
  lochstapel: { zweck: "Stapel ausgefüllter Blätter, im obersten entstehen Löcher", gruppe: "papier", b: 170, h: 220, griff: "vorn", werte: { loecher: 0 },
    zeichne(z, o) {
      const L = [[-46, -146, 22, 16], [30, -112, 30, 14], [-20, -84, 18, 15], [44, -160, 16, 12], [-52, -52, 24, 12]], m = klemm(o.loecher) * L.length; let s = "";
      for (let i = 3; i > 0; i--) s += z.kiste(-85 + i * 7, -200 - i * 6, 170, 200);
      s += z.kiste(-85, -200, 170, 200) + z.text(o.text, 0, -178, 140, 26); for (let i = 0; i < 6; i++) s += z.zug(`M-68,${-146 + i * 23}h${40 + 20 * zufall(i)}M4,${-146 + i * 23}h${40 + 24 * zufall(i + 9)}`);
      L.forEach(([x, y, a, b], i) => { const u = klemm(m - i); if (u <= 0) return; let d = ""; for (let k = 0; k < 11; k++) { const w = k / 11 * 6.283, r = u * (k % 2 ? 0.8 : 1.12 + 0.2 * zufall(i * 11 + k)); d += `${k ? "L" : "M"}${r1(x + a * r * Math.cos(w))},${r1(y + b * r * Math.sin(w))}`; } s += z.form(d + "Z", INK, z.I); });
      return s;
    } },
  treppenbogen: { zweck: "Bogen mit fünf kleinen Treppen, auf jeder ein Punkt; zwei rücken eine Stufe hoch, an den anderen lehnt Werkzeug", gruppe: "papier", b: 300, h: 200, griff: "vorn", duenn: true, werte: { hoch: 0, werkzeug: 0 },
    zeichne(z, o) {
      const u = klemm(o.hoch), w = klemm(o.werkzeug); let s = z.kiste(-150, -200, 300, 200) + z.text(o.text, 0, -180, 260, 28);
      [[-98, -98], [0, -98], [98, -98], [-50, -20], [50, -20]].forEach(([x, y], i) => {
        const auf = i === 1 || i === 4, st = [0, 0, 1, 1, 0][i], X = k => x - 24 + k * 24, Y = k => y - 16 * (k + 1), v = auf ? weich(u) : 0;
        s += z.form(`M${x - 36},${y}V${y - 16}H${x - 12}V${y - 32}H${x + 12}V${y - 48}H${x + 36}V${y}Z`, WEISS, z.I) + z.ring(misch(X(st), X(st + 1), v), misch(Y(st), Y(st + 1), v) - 8 - 16 * Math.sin(Math.PI * v), 7, INK, z.I);
        if (!auf && w > 0.3) s += z.gruppe(z.kiste(-3, -30, 6, 34, INK, 0) + (i === 0 ? z.kiste(-11, -36, 22, 11, INK, 0) : i === 2 ? z.kiste(-9, -38, 18, 14, WEISS, z.I) : z.form("M-8,-28v-12h5v7h6v-7h5v12Z", INK, 0)), { x: x + 46, y: y - 1, dreh: -14 });
      });
      return s;
    } },
  umriss: { zweck: "Umriss einer Person, entsteht aus drei Teilen; teile: Wörter dazu", gruppe: "bild", b: 200, h: 270, griff: "fest", werte: { da: 1 },
    zeichne(z, o) {
      const m = klemm(o.da) * 3, t = o.teile || [], strich = (d, u) => u <= 0 ? "" : z.form(d, "none", z.A + 1).replace("/>", ` stroke-dasharray="${z.q(9)} ${z.q(9)}"/>`);
      const T = ["M0,-262C-34,-262 -48,-236 -48,-212S-34,-162 0,-162S48,-188 48,-212S34,-262 0,-262", "M-30,-164C-70,-150 -84,-120 -86,-70", "M30,-164C70,-150 84,-120 86,-70M-86,-70L-90,0H90L86,-70"];
      return T.map((d, i) => strich(d, klemm(m - i) > 0.3 ? 1 : 0)).join("") + t.map((w, i) => m - i > 0.6 ? z.text(w, [0, -4, 0][i], [-212, -104, -34][i], [84, 140, 160][i], 34) : "").join("");
    } },

  /* ---- Geräte ----------------------------------------------------------- */
  wortstempel: { zweck: "Stempel, vorn steht sein Wort", gruppe: "geraete", b: 100, h: 124, griff: "stiel", an: [0, -92], werte: {},
    zeichne: (z, o) => z.kiste(-13, -96, 26, 44, INK) + z.kiste(-24, -124, 48, 32, INK) + z.kiste(-50, -56, 100, 44) + z.text(o.text, 0, -34, 88, 34) + z.kiste(-44, -12, 88, 12, INK) },
  kabelstift: { zweck: "Stift mit Kabel, Spitze links; kabel: false ohne", gruppe: "geraete", b: 150, h: 20, griff: "stiel", an: [20, -10], stift: true, werte: {},
    zeichne: (z, o) => (o.kabel === false ? "" : z.zug("M66,-10C110,-10 100,24 140,18S190,-30 230,-10S300,20 340,4", z.A + 3)) + z.eck([[-75, -10], [-50, -20], [66, -20], [66, 0], [-50, 0]], o.kabel === false ? WEISS : INK) + z.eck([[-75, -10], [-63, -15], [-63, -5]], INK, 0) + (o.kabel === false ? z.zug("M-50,-20V0M-40,-10H50") + z.kiste(50, -20, 16, 20, INK) : z.zug("M-50,-20V0", z.I, WEISS) + z.kiste(10, -14, 22, 8, z.GRUEN, 0) + z.kiste(64, -16, 14, 12, INK)) },
  datentraeger: { zweck: "Datenträger, Zeile um Zeile verschwindet", gruppe: "geraete", b: 200, h: 270, griff: "vorn", werte: { voll: 1 },
    zeichne(z, o) {
      const n = 7, m = klemm(o.voll) * n; let d = ""; for (let i = 0; i < n; i++) { const u = klemm(m - (n - 1 - i)); if (u > 0.02) { let x = -70 + 140 * (1 - u); while (x < 70) { const b = 10 + 26 * zufall(i * 9 + Math.round((x + 70) / 14)), e = Math.min(x + b, 72); d += `M${r1(x)},${-206 + i * 24}H${r1(e)}`; x = e + 12; } } }
      return z.kiste(-100, -270, 200, 256, INK) + z.kiste(-84, -230, 168, 176, WEISS, 0) + (d ? z.zug(d, z.A + 3) : "") + z.kiste(-60, -14, 120, 14) + z.zug("M-42,-14V0M-24,-14V0M-6,-14V0M12,-14V0M30,-14V0M46,-14V0") + z.kiste(-84, -258, 60, 14, WEISS, 0) + z.kiste(-90, -44, 10, 10, WEISS, 0) + z.kiste(80, -44, 10, 10, WEISS, 0) + z.kiste(-20, -46, 40, 14, o.voll < 0.02 ? z.GRUEN : WEISS, 0);
    } },
  pappknopf: { zweck: "großer Knopf aus Karton, lässt sich drücken", gruppe: "geraete", b: 180, h: 84, griff: "vorn", knopf: [0, -46], werte: { druck: 0 },
    zeichne(z, o) { const p = 10 * klemm(o.druck); let d = ""; for (let x = -80; x < 90; x += 12) d += `M${x},-8l6,8`; return z.kiste(-80, -74, 170, 74, INK) + z.gruppe(z.kiste(-90, -84, 170, 76, z.GRUEN) + z.kiste(-90, -16, 170, 8, WEISS, z.I) + z.zug(d.replace(/,-8l/g, ",-15l").replace(/l6,8/g, "l6,6"), 2.5) + z.text(o.text, -5, -50, 146, 48), { x: p, y: p }); } },
  langstock: { zweck: "weißer Langstock", gruppe: "geraete", b: 30, h: 250, griff: "stiel", an: [0, -222], werte: {},
    zeichne: z => z.eck([[-7, -200], [7, -200], [5, -14], [-5, -14]]) + z.kiste(-9, -250, 18, 54, INK) + z.kiste(-8, -14, 16, 14, INK) + z.zug("M-6,-120H6M-6,-70H6") },
  tastenbrett: { zweck: "Tastatur von vorn, eine Taste lässt sich drücken", gruppe: "geraete", b: 280, h: 84, griff: "vorn", auf: [-84], knopf: [92, -40], schrift: [0, -42, 200, 60], werte: { taste: 0 },
    zeichne(z, o) {
      let s = z.eck([[-126, -84], [126, -84], [140, 0], [-140, 0]], INK); const p = klemm(o.taste);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { const b = 21 + r * 1.3, x = -(b + 2.6) * 5 + i * (b + 2.6), y = -76 + r * 22; if (r === 1 && i > 7) continue; s += z.kiste(x + 1, y, b, 17, WEISS, 0); }
      return s + z.kiste(74, -54 + 4 * p, 46, 17, z.GRUEN === WEISS ? WEISS : z.GRUEN, 0) + z.kiste(-60, -11, 120, 8, WEISS, 0);
    } },
  neurechner: { zweck: "neuer Rechner mit eingerolltem Kabel; vorn geht eine Klappe auf, dahinter sitzen Schrauben; atem: er ist außer Atem", gruppe: "geraete", b: 190, h: 220, griff: "vorn", werte: { klappe: 0, atem: 0 },
    zeichne(z, o) {
      const u = weich(o.klappe), a = o.atem > 0.5, hub = a ? 3 * Math.sin((o.f || 0) * 0.5) : 0, w = 120 * RAD * u, kb = 130 * Math.cos(w), kh = 22 * Math.sin(w); let r = "";
      for (let i = 0; i < 4; i++) r += `M${112 + i * 7},${-60 + i * 7}H${168 - i * 7}V${-8 - i * 7}H${112 + i * 7}Z`;
      const s = z.kiste(-95, -220 - hub, 190, 212 + hub) + z.kiste(-80, -8, 30, 8, INK) + z.kiste(50, -8, 30, 8, INK) + z.kiste(-65, -206 - hub, 130, 64, INK) +
        (a ? z.kiste(-36, -192 - hub, 12, 16, WEISS, 0) + z.kiste(24, -192 - hub, 12, 16, WEISS, 0) + z.kiste(-14, -168 - hub, 28, 12 + 2 * hub, WEISS, 0) + z.zug(`M108,${-176 - hub}h${20 + 4 * hub}M108,${-160 - hub}h${32 + 4 * hub}M-108,${-176 - hub}h${-20 - 4 * hub}M-108,${-160 - hub}h${-32 - 4 * hub}`) : z.zug(`M-44,-174H44`, z.A, WEISS)) + z.zug(r + "M112,-24H95", z.A);
      const innen = u > 0.02 ? z.kiste(-65, -126, 130, 100, INK) + [[-44, -108], [44, -108], [-44, -44], [44, -44]].map(([x, y]) => z.ring(x, y, 11, WEISS, 0) + z.zug(`M${x - 6},${y - 4}l12,8`, z.A)).join("") + z.kiste(-24, -96, 48, 40, WEISS, 0) + z.zug("M-16,-84h32M-16,-70h20") : "";
      return s + innen + (kb > 0 || u < 1 ? z.eck([[-65, -126], [-65 + kb, -126 - kh], [-65 + kb, -26 + kh], [-65, -26]], u > 0.5 ? z.GRUEN : WEISS) + (u < 0.02 ? z.kiste(40, -84, 12, 18, INK, 0) : "") : z.eck([[-65, -126], [-65 + kb, -126 - kh], [-65 + kb, -26 + kh], [-65, -26]], z.GRUEN));
    } },
  trichtermaschine: { zweck: "Maschine mit Trichter und Klappe, sie rüttelt und öffnet unten rechts; fenster: sterne", gruppe: "geraete", b: 290, h: 350, griff: "fest", an: [0, -200], in: [-300, 120], werte: { klappe: 0, laeuft: 0 },
    zeichne(z, o) {
      const l = klemm(o.laeuft), f = o.f || 0, rx = 3 * l * Math.sin(f * 1.9), k = weich(o.klappe), w = 100 * RAD * k, S = (x, y, r, n = 5) => { let d = ""; for (let i = 0; i < 2 * n; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * 0.46 : r; d += `${i ? "L" : "M"}${r1(x + q * Math.cos(a))},${r1(y + q * Math.sin(a))}`; } return d + "Z"; };
      const hinten = z.oval(rx, -346, 92, 9, INK);
      let v = z.eck([[-92 + rx, -346], [92 + rx, -346], [48 + rx, -276], [-48 + rx, -276]], z.RASTER) + z.kiste(-120 + rx, -276, 240, 232, INK) + z.kiste(-104, -44, 22, 44, INK) + z.kiste(82, -44, 22, 44, INK) + z.kiste(-100 + rx, -256, 200, 70, WEISS, 0);
      v += o.fenster === "sterne" ? [-66, 0, 66].map(x => z.form(S(x + rx, -220, 25), WEISS, z.I)).join("") : z.zug(`M${-80 + rx},-210h34l12,-26l20,40l16,-24h78`, z.A);
      v += [0, 1, 2].map(i => z.kiste(-96 + i * 30 + rx, -166, 18, 18, l > 0.5 && Math.floor(f / 6) % 3 === i ? z.GRUEN : WEISS, 0)).join("") + (o.text ? z.kiste(-14 + rx, -174, 114, 38, WEISS, 0) + z.text(o.text, 43 + rx, -155, 104, 30) : z.zug(`M${10 + rx},-158H${92 + rx}`, z.A, WEISS));
      /* Auswurf unten, die Klappe hängt an der Oberkante */
      v += z.kiste(10 + rx, -122, 92, 70, k > 0.02 ? INK : WEISS, z.I) + z.zug(`M${10 + rx},-122h92v70h-92Z`, z.I, WEISS) + (k > 0.02 ? z.eck([[10 + rx, -122], [102 + rx, -122], [102 + 26 * Math.sin(w) + rx, -122 + 70 * Math.cos(w)], [10 + 26 * Math.sin(w) + rx, -122 + 70 * Math.cos(w)]], WEISS) : z.zug(`M${40 + rx},-66h32`)) + z.zug(`M${-96 + rx},-110H${-14 + rx}M${-96 + rx},-92H${-14 + rx}M${-96 + rx},-74H${-14 + rx}`, z.A, WEISS);
      return [hinten, v];
    } },
  stern: { zweck: "Stern aus der Maschine; zacken: 5 oder 6", gruppe: "bild", b: 100, h: 100, griff: "vorn", werte: { glanz: 0 },
    zeichne(z, o) { const n = o.zacken || 5; let d = ""; for (let i = 0; i < 2 * n; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? (n > 5 ? 28 : 23) : 50; d += `${i ? "L" : "M"}${r1(q * Math.cos(a))},${r1(-46 + q * Math.sin(a))}`; } return z.form(d + "Z", z.GRUEN) + (o.glanz > 0.3 ? z.zug("M44,-92l12,-12M58,-72h16M30,-104v-16") : "") + z.zug("M-12,-56l8,-14"); } },
  ofen: { zweck: "Kachelofen mit Rohr und Feuer", gruppe: "moebel", b: 200, h: 480, griff: "fest", werte: { feuer: 1 },
    zeichne(z, o) {
      let s = z.kiste(-20, -480, 40, 150) + z.zug("M-20,-430H20M-20,-380H20") + z.kiste(-100, -340, 200, 22) + z.kiste(-88, -318, 176, 290) + z.kiste(-100, -30, 200, 30, INK);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const x = -88 + i * 58.67, y = -318 + r * 48; s += z.kiste(x, y, 58.67, 48, (i + r) % 2 ? INK : WEISS, z.I) + ((i + r) % 2 ? "" : z.zug(`M${x + 29},${y + 12}l12,12l-12,12l-12,-12Z`)); }
      s += z.kiste(-62, -158, 124, 112) + z.kiste(-48, -144, 96, 84, INK, 0); const t = Math.floor((o.f || 0) / 9);
      if (o.feuer > 0.05) s += [0, 1, 2, 3].map(i => { const x = -33 + i * 22, h = (24 + 34 * zufall(i * 5 + t * 3)) * klemm(o.feuer), n = 6 * (zufall(i + t) - 0.5); return z.form(`M${x - 12},-62Q${x - 14},${-62 - h / 2} ${r1(x + n)},${r1(-62 - h)}Q${x + 14},${-62 - h / 2} ${x + 12},-62Z`, WEISS, z.I); }).join("");
      return s;
    } },
  wandthermometer: { zweck: "Thermometer mit Skala; grad: 0 bis 30", gruppe: "geraete", b: 96, h: 270, griff: "vorn", werte: { grad: 20 },
    zeichne(z, o) {
      const y = g => -76 - 5.4 * g, g = klemm(o.grad, -2, 32); let d = ""; for (let i = 0; i <= 6; i++) d += `M4,${y(i * 5)}h${i % 2 ? 9 : 15}`;
      return z.zug("M0,-270V-288", z.A) + z.kiste(-48, -270, 96, 270) + z.zug(d) + [0, 10, 20, 30].map(t => z.text(t, 33, y(t), 26, 21)).join("") + z.form("M-28,-70V-248Q-18,-258 -8,-248V-70C4,-62 4,-24 -18,-24S-40,-62 -28,-70Z", WEISS, z.I + 1) + z.form(`M-23,-64V${r1(y(g))}H-13V-64C-4,-58 -4,-34 -18,-34S-32,-58 -23,-64Z`, z.GRUEN === WEISS ? INK : z.GRUEN, z.I);
    } },
  klappenschrank: { zweck: "Klappenschrank im Fernsprechamt; leuchtet: Zahl der Lämpchen, offen: die erste Klappe steht offen", gruppe: "geraete", b: 760, h: 520, griff: "fest", an: [0, -330], werte: { leuchtet: 0, offen: 0 },
    zeichne(z, o) {
      const R = [31, 18, 5, 40, 24, 11, 47, 2, 35], n = Math.round(o.leuchtet); let s = z.kiste(-348, -506, 696, 350) + z.kiste(-362, -520, 724, 14) + z.kiste(-330, -130, 660, 114, INK) + z.kiste(-342, -16, 684, 16) + z.kiste(-372, -164, 744, 36), d = "";
      for (let i = 0; i < 52; i++) { const x = -312 + (i % 13) * 52, y = -460 + Math.floor(i / 13) * 80, k = R.indexOf(i), an = k >= 0 && k < n, auf = k === 0 ? klemm(o.offen) : 0; s += z.kiste(x - 22, y - 34, 44, 68, WEISS, z.I) + z.ring(x, y - 12, 10, an ? (k === 0 ? (z.GRUEN === WEISS ? INK : z.GRUEN) : INK) : WEISS, z.I);
        if (an) d += [-2, -1, 0, 1, 2].map(j => { const a = -Math.PI / 2 + j * 0.62; return `M${r1(x + 14 * Math.cos(a))},${r1(y - 12 + 14 * Math.sin(a))}l${r1(6 * Math.cos(a))},${r1(6 * Math.sin(a))}`; }).join("");
        s += auf > 0.02 ? z.kiste(x - 17, y + 6, 34, 24, INK, 0) + z.eck([[x - 17, y + 30], [x + 17, y + 30], [x + 21, y + 30 + 22 * auf], [x - 21, y + 30 + 22 * auf]], WEISS, z.I) : z.ring(x, y + 16, 5, INK, 0); }
      return s + z.zug(d) + [-270, -205, -140, -75, 75, 140, 205, 270].map(x => z.oval(x, -146, 9, 5, INK, 0)).join("");
    } },

  /* ---- Tasse, Wäsche, Schlüssel ----------------------------------------- */
  loeffeltasse: { zweck: "Tasse, darin rührt ein Löffel", gruppe: "geraete", b: 90, h: 76, griff: "stiel", an: [50, -40], werte: { ruehrt: 1, takt: 0 },
    zeichne(z, o) { const w = (o.f || 0) * 0.32 + (o.takt || 0), a = o.ruehrt > 0.5 ? 1 : 0, x = 20 * Math.sin(w) * a, t = 14 * Math.cos(w) * a; return z.gruppe(z.zug("M0,30V-66", z.A + 4) + z.zug("M0,30V-66", 3, WEISS) + z.kiste(-7, -84, 14, 22), { x, y: -76, dreh: 16 + t }) + z.zug("M38,-62H62V-24H34", z.A + 2) + z.eck([[-44, -76], [44, -76], [36, 0], [-36, 0]], z.GRUEN) + z.zug("M-42,-62H42") + z.text(o.text, 0, -30, 66, 34); } },
  tassenring: { zweck: "nasser Ring einer Tasse, von oben", gruppe: "bild", b: 110, h: 110, griff: "fest", am_boden: true, werte: { nass: 1 },
    zeichne: (z, o) => o.nass < 0.05 ? "" : z.oval(0, -55, 50, 50, z.RASTER, 0) + z.oval(0, -55, 38, 38, PAPIER, 0) + z.zug("M-46,-74C-34,-104 20,-112 40,-84M48,-44C44,-14 0,2 -26,-14", z.I) },
  waeschekorb: { zweck: "Korb mit Wäsche", gruppe: "behaelter", b: 210, h: 150, griff: "vorn", werte: { voll: 1 },
    zeichne(z, o) { let d = ""; for (let i = 0; i < 7; i++) d += `M${-76 + i * 25},-78v46`; const u = klemm(o.voll); return (u > 0.1 ? z.form(`M-88,-92C-92,${-120 - 20 * u} -50,${-130 - 20 * u} -30,${-118 - 16 * u}C-10,${-150 - 16 * u} 40,${-146 - 12 * u} 48,${-116 - 8 * u}C76,-130 94,-112 88,-92Z`) + z.zug(`M-60,-96C-56,-120 -40,-122 -30,${-118 - 16 * u}M10,-96C6,-120 24,-128 48,${-116 - 8 * u}`) + z.eck([[40, -96], [54, -98], [72, -58], [52, -50]]) : z.oval(0, -92, 90, 8, INK)) + z.eck([[-105, -96], [105, -96], [84, 0], [-84, 0]]) + z.zug(d, z.A + 4) + (u > 0.1 ? z.eck([[34, -96], [66, -96], [70, -50], [52, -40], [38, -52]]) : "") + z.kiste(-109, -104, 218, 16); } },
  kleinschluessel: { zweck: "kleiner Schlüssel, jeder sieht anders aus; form: 1 bis 5", gruppe: "geraete", b: 120, h: 50, griff: "stiel", an: [-36, -25], werte: {},
    zeichne(z, o) {
      const n = ((o.form || 1) - 1) % 5, bart = ["M4,-31H60V-6H48V-19H36V-10H26V-19H4Z", "M4,-31H60V-4H52V-19H44V-4H36V-19H4Z", "M4,-31H60V-19H46V-2H28V-19H4Z", "M4,-31H54L60,-25L54,-19H48L42,-9L36,-19L30,-9L24,-19H4Z", "M4,-31H60V-8H54V-19H46V-12H40V-19H32V-6H26V-19H4Z"][n];
      const kopf = [() => z.ring(-34, -25, 24, z.GRUEN), () => z.kiste(-60, -49, 46, 48, z.GRUEN), () => z.eck([[-62, -25], [-36, -51], [-10, -25], [-36, 1]], z.GRUEN), () => z.eck([[-58, -38], [-36, -51], [-14, -38], [-14, -12], [-36, 1], [-58, -12]], z.GRUEN), () => z.eck([[-62, 0], [-36, -50], [-10, 0]], z.GRUEN)][n]();
      return z.form(bart.replace("M4", "M-14").replace(/H4Z/, "H-14Z"), z.GRUEN) + kopf + z.ring(-36, n === 4 ? -18 : -25, 8, PAPIER);
    } },
  staub: { zweck: "Staub, der auf etwas liegt", gruppe: "bild", b: 190, h: 30, griff: "fest", werte: { da: 1 },
    zeichne(z, o) { const u = klemm(o.da); if (u < 0.03) return ""; return z.form(`M-95,0C-90,${-14 * u} -70,${-10 * u} -60,${-16 * u}C-48,${-30 * u} -28,${-14 * u} -14,${-22 * u}C4,${-34 * u} 20,${-16 * u} 38,${-22 * u}C58,${-30 * u} 90,${-14 * u} 95,0Z`, z.RASTER, z.I) + (u > 0.6 ? z.zug("M-70,-34l6,-3M-10,-42l6,2M46,-38l7,-3") : ""); } },

  /* ---- Möbel, Türen, Spiel ---------------------------------------------- */
  beistelltisch: { zweck: "Tischchen mit Deckchen", gruppe: "moebel", b: 170, h: 170, griff: "fest", auf: [-172], werte: {},
    zeichne(z) { let d = "M-66,-170H66V-142"; for (let i = 0; i < 6; i++) d += `L${55 - i * 22},-122L${44 - i * 22},-142`; return z.kiste(-72, -154, 14, 154) + z.kiste(58, -154, 14, 154) + z.kiste(-58, -60, 116, 10) + z.kiste(-85, -170, 170, 18) + z.form(d + "Z") + z.zug("M-44,-150h4M-22,-150h4M0,-150h4M22,-150h4M44,-150h4", z.A); } },
  dreischlosstuer: { zweck: "Tür mit drei Schlössern, sie springen einzeln auf; schilder: drei Wörter", gruppe: "moebel", b: 220, h: 400, griff: "fest", an: [40, -200], werte: { eins: 0, zwei: 0, drei: 0, offen: 0 },
    zeichne(z, o) {
      const u = weich(o.offen), w = 78 * RAD * u, b = 190 * Math.cos(w), k = 34 * Math.sin(w), t = o.schilder || []; let s = z.kiste(-110, -400, 220, 400, INK) + z.eck([[-95, -385], [-95 + b, -385 - k * 0.4], [-95 + b, k], [-95, 0]]);
      if (u < 0.05) { [o.eins, o.zwei, o.drei].forEach((v, i) => { const y = -300 + i * 104, a = klemm(v); s += (t[i] ? z.text(t[i], -30, y + 20, 112, 34) : z.zug(`M-80,${y + 20}H20`)) + z.gruppe(z.zug("M-14,0V-14Q-14,-30 0,-30T14,-14V4", 12) + z.zug("M-14,0V-14Q-14,-30 0,-30T14,-14V4", 4, WEISS), { x: 62, y: y + 4 - 12 * a, dreh: 0 }) + z.kiste(36, y, 52, 44, a > 0.5 ? z.GRUEN : INK) + z.kiste(58, y + 14, 8, 18, a > 0.5 ? INK : WEISS, 0); }); }
      return s;
    } },
  steinblock: { zweck: "Steinblock mit eingemeißeltem Wort ganz unten", gruppe: "draussen", b: 430, h: 520, griff: "fest", an: [-215, -200], auf: [-520], werte: {},
    zeichne: (z, o) => z.eck([[-215, -510], [-196, -520], [206, -516], [215, -500], [212, -12], [200, 0], [-206, 0], [-215, -14]], z.RASTER) + z.zug("M-190,-462l26,16l-8,20M150,-380l22,-14l14,18M-160,-250l18,10M96,-236l24,10l-6,18M178,-180l-16,12") + (o.text ? z.kiste(-120, -128, 240, 96, INK, 0) + z.text(o.text, 0, -80, 210, 78, { farbe: WEISS }) : "") },
  stuhlreihe: { zweck: "Stuhlreihe von hinten; stuehle: Zahl, frei: dieser bleibt leer (von links ab 1), auf den anderen sitzt jemand", gruppe: "moebel", b: 700, h: 170, griff: "fest", werte: {}, breit: o => 100 * (o.stuehle || 7),
    zeichne(z, o) {
      const n = o.stuehle || 7, fr = o.frei ?? 0; let s = "";
      for (let i = 0; i < n; i++) { const x = -50 * n + 50 + i * 100; if (fr && fr !== i + 1) s += z.form(`M${x - 34},-60V-120Q${x - 34},-150 ${x},-150T${x + 34},-120V-60Z`) + z.ring(x, -186, 34); }
      for (let i = 0; i < n; i++) { const x = -50 * n + 50 + i * 100, g = fr === i + 1; s += z.kiste(x - 38, -70, 10, 70, INK) + z.kiste(x + 28, -70, 10, 70, INK) + z.kiste(x - 40, -132, 80, 46, g ? z.GRUEN : INK) + z.kiste(x - 42, -72, 84, 14, INK) + (g ? "" : z.zug(`M${x - 28},-109H${x + 28}`, z.I, WEISS)); }
      return s;
    } },
  schachbrett: { zweck: "Schachbrett mit Figuren von der Seite, eine zieht", gruppe: "moebel", b: 300, h: 110, griff: "vorn", werte: { zug: 0 },
    zeichne(z, o) {
      const u = klemm(o.zug), y = -18, bauer = (x, f, h = 0) => z.gruppe(z.eck([[-13, 0], [13, 0], [6, -26], [-6, -26]], f, z.I) + z.ring(0, -34, 11, f, z.I), { x, y: y - h });
      const turm = (x, f) => z.gruppe(z.form("M-15,0V-8H-10V-42H-16V-62H-8V-54H-4V-62H4V-54H8V-62H16V-42H10V-8H15V0Z", f, z.I), { x, y }), koenig = (x, f) => z.gruppe(z.eck([[-17, 0], [17, 0], [8, -50], [15, -68], [-15, -68], [-8, -50]], f, z.I) + z.zug("M0,-68V-90M-9,-80H9", z.A), { x, y });
      let s = z.kiste(-150, y, 300, 18); for (let i = 0; i < 8; i += 2) s += z.kiste(-150 + i * 37.5, y, 37.5, 18, INK, 0);
      return s + turm(-128, WEISS) + koenig(-88, WEISS) + bauer(misch(-48, 12, weich(u)), z.GRUEN, 44 * Math.sin(Math.PI * u)) + bauer(56, INK) + koenig(94, INK) + turm(130, INK);
    } },
  spielbrett: { zweck: "Spielbrett von oben mit vier Feldern; felder: Wörter, der Stein steht auf feld (0 bis 3); zurueck: was auf dem letzten Feld erscheint", gruppe: "moebel", b: 420, h: 150, griff: "fest", werte: { feld: 0, umgedreht: 0 },
    zeichne(z, o) {
      const t = o.felder || ["", "", "", ""], v = klemm(o.umgedreht), p = klemm(o.feld, 0, 3), X = -157 + 105 * p, sprung = Math.abs(Math.sin(Math.PI * p)); let s = z.kiste(-222, -162, 444, 174, INK);
      t.forEach((w, i) => { const letzt = i === 3 && v > 0, sx = letzt ? Math.max(Math.abs(Math.cos(Math.PI * v)), 0.03) : 1; s += z.gruppe(z.kiste(-50, -75, 100, 150, i === 3 && v > 0.5 ? z.GRUEN : WEISS, 0) + z.text(i === 3 && v > 0.5 ? o.zurueck : w, 0, 38, 94, 62) , { x: -157 + i * 105, y: -75, sx }); if (i < 3) s += z.form(`M${-157 + i * 105 + 44},-82l14,7l-14,7Z`, INK, 0); });
      return s + z.gruppe(z.eck([[-20, 16], [20, 16], [20, 26], [-20, 26]], INK, z.I) + z.kiste(-20, -16, 40, 32, INK) + z.kiste(-11, -8, 22, 15, WEISS, 0), { x: X, y: -118 - 16 * sprung });
    } },
  gedankenblase: { zweck: "Gedankenblase mit Bild: schrank, stuhl oder fragezeichen; platzt nicht, geht auf", gruppe: "bild", b: 340, h: 200, griff: "fest", werte: { da: 1 },
    zeichne(z, o) {
      const u = weich(o.da); if (u < 0.03) return "";
      const bild = o.bild === "stuhl" ? z.gruppe(REQUISIT.stuhl.zeichne(z, {}), { x: 4, y: -68, sx: 0.55, sy: 0.55 }) : o.bild === "fragezeichen" || o.text ? z.text(o.text ?? "?", 0, -112, 190, 70, { art: "zilla" }) : z.kiste(-36, -166, 72, 92) + z.zug("M0,-166V-74M-9,-122v10M9,-122v10") + z.kiste(-32, -74, 12, 8, INK) + z.kiste(20, -74, 12, 8, INK) + z.kiste(-42, -174, 84, 10, INK);
      return z.gruppe(`<g transform="scale(1)">${NATUR.wolke(0, z.q(-52), z.q(340), { strich: z.A })}</g>` + z.ring(-70, -26, 14) + z.ring(-92, -4, 8) + bild, { sx: u, sy: u });
    } },
  sprechblase: { zweck: "Sprechblase, Zipfel unten; nach: links oder rechts, ohne text leer", gruppe: "bild", b: 300, h: 170, griff: "fest", werte: { da: 1 },
    zeichne(z, o) {
      const u = weich(o.da); if (u < 0.03) return ""; const s = o.nach === "rechts" ? 1 : -1, d = []; for (let i = 0; i < 72; i++) { const a = i * 5 * RAD, e = v => Math.sign(v) * Math.abs(v) ** 0.8; d.push([150 * e(Math.cos(a)), -108 + 62 * e(Math.sin(a))]); }
      const i0 = s < 0 ? 22 : 11; d.splice(i0, 4, [s * 92, 0]); return z.gruppe(z.eck(d, z.GRUEN) + z.text(o.text, 0, -108, 246, 74, { art: o.schrift ?? "zilla", hoechst: 74 }), { sx: u, sy: u });
    } },

  /* ---- Draußen ----------------------------------------------------------- */
  rasenmaeher: { zweck: "Rasenmäher, fährt nach rechts; am Griff hängt etwas", gruppe: "draussen", b: 330, h: 230, griff: "fest", an: [-130, -206], werte: {}, faehrt: true,
    zeichne(z, o) {
      const w = o.weg || 0, rad = (x, r) => z.ring(x, -r, r, INK) + z.ring(x, -r, r * 0.46, WEISS, 0) + z.gruppe(z.zug(`M0,${-r * 0.42}V${r * 0.42}M${-r * 0.42},0H${r * 0.42}`), { x, y: -r, dreh: w / r * 57 });
      return z.zug("M-20,-66L-120,-216H-160", z.A + 8) + z.zug("M-20,-66L-120,-216H-160", 4, WEISS) + z.kiste(-168, -226, 40, 20, INK) + z.eck([[-56, -92], [128, -92], [156, -30], [-74, -30]], INK) + z.kiste(4, -132, 84, 42) + z.kiste(20, -146, 52, 14, INK) + z.zug("M20,-116H72M20,-104H72") + z.zug("M46,-146V-160H70", z.A) + z.zug("M-50,-62H140", z.A, WEISS) + rad(-46, 34) + rad(120, 28);
    } },
  tonne: { zweck: "Behälter mit Deckel und Schild, der Deckel geht auf", gruppe: "behaelter", b: 220, h: 230, griff: "fest", in: [-20, 180], werte: { offen: 1 },
    zeichne(z, o) {
      const u = weich(o.offen), w = -112 * u; return [u > 0.02 ? z.eck([[-104, -196], [104, -196], [92, -208], [-92, -208]], INK) : "", z.eck([[-110, -196], [110, -196], [92, -16], [-92, -16]], INK) + z.kiste(-84, -16, 30, 16, INK) + z.kiste(54, -16, 30, 16, INK) + z.kiste(-92, -140, 184, 62, WEISS, 0) + z.text(o.text, 0, -109, 172, 44) + z.gruppe(z.eck([[0, 0], [226, 0], [214, -20], [10, -20]], z.GRUEN) + z.kiste(96, -32, 40, 12, INK), { x: -113, y: -196, dreh: w })];
    } },
  lichterkette: { zweck: "Lichterkette zwischen zwei Pfosten, rechts der Schalter", gruppe: "draussen", b: 1100, h: 430, griff: "fest", knopf: [520, -170], werte: { an: 1 },
    zeichne(z, o) {
      const an = o.an > 0.5, n = 11; let s = z.kiste(-548, -430, 16, 430, INK) + z.kiste(532, -430, 16, 430, INK), y = t => -410 + 150 * 4 * t * (1 - t) * 0.6; let d = "M-540,-410"; for (let i = 1; i <= 24; i++) d += `L${r1(-540 + 45 * i)},${r1(y(i / 24))}`;
      s += z.zug(d + "V-190", z.A);
      for (let i = 0; i < n; i++) { const t = (i + 0.7) / (n + 0.4), x = -540 + 1080 * t, Y = y(t); s += z.kiste(x - 6, Y, 12, 12, INK, 0) + z.eck([[x - 14, Y + 12], [x + 14, Y + 12], [x + 10, Y + 44], [x - 10, Y + 44]], an ? WEISS : INK, z.I) + (an ? z.zug(`M${r1(x - 24)},${r1(Y + 34)}l-9,5M${r1(x + 24)},${r1(Y + 34)}l9,5M${r1(x)},${r1(Y + 54)}v11`) : ""); }
      return s + z.kiste(498, -200, 52, 62) + z.kiste(512, an ? -190 : -168, 24, 20, an ? z.GRUEN : INK, z.I);
    } },
  spaten: { zweck: "Spaten", gruppe: "draussen", b: 60, h: 260, griff: "stiel", an: [0, -170], werte: {}, zeichne: z => z.kiste(-6, -236, 12, 160) + z.kiste(-26, -258, 52, 20, INK) + z.form("M-26,-84H26V-24L0,0L-26,-24Z", INK) + z.zug("M0,-70V-22", z.I, WEISS) },
  fundament: { zweck: "Fundament, darauf bis drei Steine mit Wort; worte", gruppe: "draussen", b: 760, h: 140, griff: "fest", auf: [-50], werte: { steine: 3 },
    zeichne(z, o) { const t = o.worte || ["", "", ""], n = klemm(o.steine, 0, 3); return z.eck([[-380, -50], [380, -50], [370, 0], [-370, 0]], z.RASTER) + z.kiste(-390, -58, 780, 14) + t.map((w, i) => { const u = klemm(n - i); return u <= 0 ? "" : z.gruppe(z.eck([[-116, -76], [-100, -84], [104, -82], [118, -72], [114, 0], [-114, 0]]) + z.text(w, 0, -40, 212, 60), { x: -248 + i * 248, y: -58 - 170 * (1 - weich(u)) }); }).join(""); } },
  fensterblick: { zweck: "Fenster von außen, die Flügel gehen auf; drinnen hängt ein Thermometer mitten im Raum, weit weg vom Ofen", gruppe: "draussen", b: 420, h: 300, griff: "fest", werte: { offen: 0, grad: 20 },
    zeichne(z, o) {
      const u = weich(o.offen), w = 118 * RAD * u, b = 190 * Math.cos(w), k = 26 * Math.sin(w), klein = (n, q, x, y, s) => z.gruppe(REQUISIT[n].zeichne(z, q), { x, y, sx: s, sy: s });
      const fl = v => z.eck([[v * 190, -290], [v * (190 - b), -290 - k], [v * (190 - b), -20 + k], [v * 190, -20]], u > 0.4 ? WEISS : z.RASTER) + z.eck([[v * (190 - b * 0.12), -276 - k * 0.1], [v * (190 - b * 0.88), -276 - k * 0.9], [v * (190 - b * 0.88), -34 + k * 0.9], [v * (190 - b * 0.12), -34 + k * 0.1]], "none", z.I);
      return z.kiste(-200, -300, 400, 290) + z.kiste(-188, -288, 376, 266, WEISS, z.I) + klein("ofen", { feuer: 1, f: o.f }, -138, -24, 0.5) + klein("wandthermometer", { grad: o.grad }, 40, -84, 0.62) + fl(-1) + fl(1) + z.kiste(-214, -20, 428, 20);
    } },
  regenwolke: { zweck: "kleine Sorgenwolke, es regnet nur darunter", gruppe: "draussen", b: 200, h: 220, griff: "fest", werte: { regen: 1 },
    zeichne(z, o) {
      const r = klemm(o.regen), f = o.f || 0, n = Math.round(9 * r); let d = ""; for (let i = 0; i < n; i++) { const x = -72 + (i * 53) % 146, y = -118 + (f * 6 + i * 41) % 104; d += `M${x},${y}l-3,16`; }
      const eins = o.tropfen > 0 ? z.form(`M0,${-118 + 100 * klemm(o.tropfen)}q10,16 0,22q-10,-6 0,-22Z`, z.GRUEN, z.I) : ""; return (d ? z.zug(d, z.A) : "") + eins + NATUR.wolke(0, z.q(-124), z.q(200), { strich: z.A, form: 1 }) + z.zug("M-34,-154q8,8 16,0M18,-154q8,8 16,0M-12,-138q12,-10 24,0", z.A);
    } },
  eisspitze: { zweck: "Spitze eines Eisbergs, darauf elf Rechner in der Sonne; davor steht wasser", gruppe: "draussen", b: 880, h: 470, griff: "fest", auf: [-410], werte: { rechner: 11 },
    zeichne(z, o) {
      const P = [[-374, -72], [-308, -78], [-226, -172], [-162, -178], [-72, -268], [16, -404], [112, -296], [212, -208], [278, -202], [350, -108], [412, -102]], n = Math.round(o.rechner);
      const re = (x, y, i) => z.gruppe(z.kiste(-30, -58, 60, 46, INK) + z.kiste(-22, -50, 44, 28, WEISS, 0) + (i % 3 ? z.zug("M-12,-36q5,-6 10,0M4,-36q5,-6 10,0") : z.kiste(-14, -44, 28, 8, INK, 0)) + z.kiste(-20, -12, 40, 12, INK), { x, y });
      const flaeche = q => z.eck(q, z.RASTER, z.I);
      return z.eck([[-440, 60], [-412, -68], [-276, -82], [-256, -168], [-130, -182], [-106, -264], [-34, -274], [-18, -402], [50, -408], [74, -292], [150, -300], [176, -206], [312, -198], [322, -104], [440, -98], [440, 60]])
        + flaeche([[50, -408], [74, -292], [150, -300], [120, -170], [70, -60], [44, -220]]) + flaeche([[-130, -182], [-106, -264], [-34, -274], [-66, -160], [-110, -30]]) + flaeche([[312, -198], [322, -104], [440, -98], [396, 60], [300, 60], [268, -90]])
        + z.zug("M-412,-68L-340,-30L-276,-82M-340,-30L-350,60M-256,-168L-196,-120L-130,-182M-196,-120L-216,60M-18,-402L6,-330L50,-408M6,-330L-14,-130L-40,60M176,-206L230,-150L312,-198M230,-150L190,60") + P.slice(0, n).map(([x, y], i) => re(x, y + 4, i)).join("");
    } }
});
}
