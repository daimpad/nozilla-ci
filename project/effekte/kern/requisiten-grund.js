/* Requisiten, Grundbestand: Papier, Behälter, Schilder, Geräte, Möbel, Draußen. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
/* Klappe, die um ihre Kante am Behälter aufgeht: u 0 zu, 1 ganz offen */
const seitenklappe = (z, x, y, l, s, u) => { const w = misch(0, 125, u) * RAD, a = [x, y], b = [x - s * l * Math.cos(w), y - l * Math.sin(w) * 0.8]; return z.eck([a, b, [b[0] + s * 5, b[1] - 9], [a[0] + s * 5, a[1] - 9]]); };
const griffleiste = (z, x, y, b, farbe = INK) => z.kiste(x - b / 2, y - 4, b, 8, farbe, 0);

Object.assign(REQUISIT, {
  /* ---- Papier ---------------------------------------------------------- */
  blatt: { zweck: "Blatt Papier mit Überschrift und Zeilen", gruppe: "papier", b: 88, h: 120, griff: "vorn", duenn: true, schrift: [0, -52, 68, 76], werte: {},
    zeichne(z, o) {
      const s = z.kiste(-44, -120, 88, 120);
      if (o.hinten) return s + z.text(o.rueck, 0, -60, 72, 96);
      if (o.gross) return s + z.text(o.text, 0, -60, 74, 98);
      return s + z.text(o.text, 0, -100, 72, 24) + (o.leer ? "" : z.zeilen(-34, o.text ? -76 : -100, 68, o.text ? 5 : 6, 15));
    } },
  karte: { zweck: "Karte mit einem Stichwort", gruppe: "papier", b: 132, h: 84, griff: "vorn", duenn: true, schrift: [0, -42, 112, 60], werte: {},
    zeichne: (z, o) => z.kiste(-66, -84, 132, 84, o.gruen && !o.hinten ? GRUEN : WEISS) + z.text(o.hinten ? o.rueck : o.text, 0, -42, 114, 62) },
  zettel: { zweck: "Haftnotiz, eine Ecke steht ab", gruppe: "papier", b: 76, h: 76, griff: "vorn", duenn: true, schrift: [0, -40, 60, 52], werte: {},
    zeichne: (z, o) => z.form("M-38,-76H38V-20L20,0H-38Z", z.GRUEN) + z.form("M38,-20L18,-18L20,0Z", WEISS, z.I) + z.text(o.hinten ? o.rueck : o.text, 0, -44, 64, 50) },
  umschlag: { zweck: "Briefumschlag, die Lasche geht auf", gruppe: "papier", b: 126, h: 82, griff: "vorn", duenn: true, in: [-6, 104], werte: { offen: 0 },
    zeichne(z, o) {
      const u = o.offen, y = misch(-34, -134, u), hint = (u > 0.5 ? z.eck([[-63, -82], [0, y], [63, -82]]) : "") + z.kiste(-63, -82, 126, 82, u > 0.05 ? INK : WEISS);
      const vorn = z.form("M-63,-82L0,-28L63,-82V0H-63Z") + z.zug("M-63,0L-14,-40M63,0L14,-40") + (u <= 0.5 ? z.eck([[-63, -82], [0, y], [63, -82]]) : "");
      if (!u && o.text) return z.kiste(-63, -82, 126, 82) + z.kiste(36, -74, 18, 20, z.GRUEN, z.I) + z.text(o.text, -8, -34, 92, 44);
      return [hint, vorn];
    } },
  heft: { zweck: "geheftete Broschüre mit Titel", gruppe: "papier", b: 92, h: 122, griff: "vorn", duenn: true, werte: {},
    zeichne: (z, o) => z.kiste(-40, -122, 86, 118) + z.kiste(-46, -118, 86, 118) + (o.hinten ? "" : z.text(o.text, -3, -80, 72, 54, { art: "zilla" }) + z.zeilen(-34, -34, 60, 2, 14)) + z.zug("M-46,-90h7M-46,-32h7", z.A) },
  buch: { zweck: "Buch, zu oder aufgeschlagen", gruppe: "papier", b: 96, h: 124, griff: "vorn", schrift: [48, -62, 74, 90], werte: { offen: 0 },
    zeichne(z, o) {
      if (o.offen > 0.5) return z.form("M-100,-116Q-50,-134 0,-114Q50,-134 100,-116V0Q50,-16 0,2Q-50,-16 -100,0Z") + z.zug("M0,-114V2", z.A) + (o.leer ? "" : z.zeilen(-86, -96, 68, 5, 17) + z.zeilen(18, -96, 68, 5, 17));
      return z.kiste(-44, -122, 92, 120) + z.kiste(-48, -124, 92, 118, o.hinten ? WEISS : z.GRUEN) + z.kiste(-48, -124, 18, 118, INK) + (o.hinten ? "" : z.text(o.text, 8, -76, 62, 60, { art: "zilla" }));
    } },
  mappe: { zweck: "Mappe mit Reiter, Blätter schauen heraus", gruppe: "papier", b: 128, h: 100, griff: "vorn", in: [-8, 108], werte: { offen: 0, voll: 1 },
    zeichne(z, o) {
      const hint = z.form("M-64,-100H-18L-8,-88H64V0H-64Z") + (o.voll > 0.1 ? z.kiste(-54, -96, 104, 60, WEISS, z.I) + z.kiste(-50, -92, 106, 60, WEISS, z.I) : "");
      return [hint, z.eck([[-64, misch(-78, -62, o.offen)], [64, misch(-78, -62, o.offen)], [64 + 8 * o.offen, 0], [-64 - 8 * o.offen, 0]]) + z.text(o.text, 0, -36, 108, 50)];
    } },
  ordner: { zweck: "Aktenordner von vorn mit Rückenschild", gruppe: "papier", b: 74, h: 128, griff: "vorn", werte: {},
    zeichne: (z, o) => z.kiste(-37, -128, 74, 128, INK) + z.kiste(-26, -116, 52, 76, WEISS, 0) + z.text(o.text, 0, -78, 68, 44, { dreh: -90 }) + z.ring(0, -20, 10, WEISS, 0) + z.ring(0, -20, 5, INK, 0) },
  stapel: { zweck: "Stapel Papier, der wächst oder schrumpft", gruppe: "papier", b: 130, h: 140, griff: "vorn", werte: { menge: 1 }, hoch: o => 14 + 126 * klemm(o.menge),
    zeichne(z, o) { const n = Math.max(1, Math.round(9 * klemm(o.menge))); let s = ""; for (let i = 0; i < n; i++) { const v = (zufall(i * 3 + 2) - 0.5) * 14; s += z.kiste(-60 + v, -14 - i * 14, 118, 14); } return s + (o.text ? z.kiste(-52, -Math.min(n * 14 * 0.5 + 24, n * 14), 104, 44) + z.text(o.text, 0, -Math.min(n * 14 * 0.5 + 24, n * 14) + 22, 92, 34) : ""); } },
  streifen: { zweck: "Papierstreifen mit einem Wort, wird länger oder kürzer", gruppe: "papier", b: 300, h: 52, griff: "vorn", duenn: true, werte: { lang: 1 },
    zeichne: (z, o) => z.eck([[-150 * o.lang, -52], [150 * o.lang, -52], [150 * o.lang - 8, -34], [150 * o.lang, -18], [150 * o.lang - 6, 0], [-150 * o.lang, 0], [-150 * o.lang + 7, -20], [-150 * o.lang - 2, -36]]) + (o.lang > 0.7 ? z.text(o.hinten ? o.rueck : o.text, 0, -26, 262 * o.lang, 38) : "") },
  tabelle: { zweck: "Tabelle mit Kopfzeile; Spalten benannt, Zeilen füllen sich", gruppe: "papier", b: 300, h: 190, griff: "vorn", duenn: true, werte: { voll: 1 },
    zeichne(z, o) {
      const sp = o.spalten || ["", "", ""], n = sp.length, br = 300 / n, zl = o.zeilen || 4, hz = 150 / zl;
      let s = z.kiste(-150, -190, 300, 190) + z.kiste(-150, -190, 300, 40, INK) + sp.map((t, i) => z.text(t, -150 + br * (i + 0.5), -170, br - 14, 28, { farbe: WEISS })).join("");
      let d = ""; for (let i = 1; i < n; i++) d += `M${-150 + br * i},-150V0`; for (let i = 1; i < zl; i++) d += `M-150,${-150 + hz * i}H150`; s += z.zug(d, z.I);
      const m = Math.round(klemm(o.voll) * n * zl); for (let i = 0; i < m; i++) { const x = -150 + br * (i % n), y = -150 + hz * Math.floor(i / n); s += z.zug(`M${x + 12},${y + hz / 2}h${(br - 24) * (0.5 + 0.5 * zufall(i + 5))}`, z.A); }
      return s;
    } },
  kalender: { zweck: "Kalenderblatt mit Tag", gruppe: "papier", b: 104, h: 116, griff: "vorn", duenn: true, werte: {},
    zeichne: (z, o) => z.kiste(-52, -108, 104, 108) + z.kiste(-52, -108, 104, 30, INK) + z.zug("M-26,-116V-98M26,-116V-98", z.A + 3, INK) + z.text(o.kopf, 0, -93, 90, 22, { farbe: WEISS }) + z.text(o.text, 0, -39, 88, 64, { art: "zilla" }) },
  foto: { zweck: "Foto mit weißem Rand: Berge und Sonne", gruppe: "papier", b: 116, h: 96, griff: "vorn", duenn: true, werte: {},
    zeichne: (z, o) => z.kiste(-58, -96, 116, 96) + (o.hinten ? z.text(o.rueck, 0, -48, 98, 74) : z.kiste(-46, -84, 92, 62, WEISS, z.I) + z.form("M-46,-22L-16,-58L4,-36L20,-50L46,-22Z", INK, 0) + z.ring(24, -68, 8, WEISS, z.I)) },

  /* ---- Behälter -------------------------------------------------------- */
  karton: { zweck: "Karton, zu oder offen, mit Aufschrift", gruppe: "behaelter", b: 160, h: 108, griff: "vorn", in: [-8, 136], werte: { offen: 0 },
    zeichne(z, o) {
      const u = klemm(o.offen), hint = u > 0.02 ? z.eck([[-80, -108], [80, -108], [68, -128], [-68, -128]], INK) : "";
      const deckel = u > 0.02 ? seitenklappe(z, -80, -108, 62, -1, u) + seitenklappe(z, 80, -108, 62, 1, u) : z.kiste(-15, -108, 30, 30, WEISS, z.I);
      return [hint, z.kiste(-80, -108, 160, 108) + deckel + z.text(o.text, 0, u > 0.02 ? -52 : -44, 138, 52)];
    } },
  paket: { zweck: "Paket mit Band und Schleife", gruppe: "behaelter", b: 140, h: 104, griff: "vorn", werte: { schleife: 1 },
    zeichne(z, o) {
      const s = z.kiste(-70, -104, 140, 104) + (o.schleife > 0.05 ? z.kiste(-11, -104, 22, 104, z.GRUEN) : "");
      return s + (o.schleife > 0.05 ? z.gruppe(REQUISIT.schleife.zeichne(z, { auf: 1 - o.schleife, gruen: o.gruen }), { x: 0, y: -98 }) : "") + (o.text ? z.kiste(-58, -54, 116, 36) + z.text(o.text, 0, -36, 104, 28) : "");
    } },
  koffer: { zweck: "Reisekoffer mit Griff, der Deckel klappt auf", gruppe: "behaelter", b: 170, h: 124, griff: "henkel", an: [0, -122], in: [-10, 142], werte: { offen: 0 },
    zeichne(z, o) {
      const u = klemm(o.offen), w = z.A + 4, henkel = z.zug("M-26,-104V-122H26V-104", w);
      if (u > 0.02) {
        const h = misch(10, 96, u);
        return [z.kiste(-85, -104 - h, 170, h, INK) + (h > 40 ? z.kiste(-72, -104 - h + 13, 144, h - 22, z.RASTER, 0) : "") + z.kiste(-79, -104, 158, 24, INK), z.kiste(-85, -90, 170, 90, INK) + z.zug("M-60,-90V0M60,-90V0", z.I, WEISS) + z.zug("M-26,-74V-60H26V-74", w, WEISS) + (o.text ? z.kiste(-46, -48, 92, 36, WEISS, 0) + z.text(o.text, 0, -30, 84, 28) : "")];
      }
      return ["", henkel + z.kiste(-85, -104, 170, 104, INK) + z.zug("M-60,-104V0M60,-104V0", z.I, WEISS) + z.kiste(-44, -104, 14, 14, WEISS, 0) + z.kiste(30, -104, 14, 14, WEISS, 0) + (o.text ? z.kiste(-46, -66, 92, 40, WEISS, 0) + z.text(o.text, 0, -46, 84, 32) : "")];
    } },
  rucksack: { zweck: "Rucksack, wird voller und dicker", gruppe: "behaelter", b: 112, h: 138, griff: "henkel", an: [0, -140], in: [-20, 86], werte: { offen: 0, voll: 0 },
    zeichne(z, o) {
      const d = 1 + 0.45 * klemm(o.voll), b = 50 * d, u = klemm(o.offen), y = misch(-66, -168, u);
      const klappe = z.eck([[-b * 0.86, -112], [b * 0.86, -112], [b * misch(0.92, 0.72, u), y], [-b * misch(0.92, 0.72, u), y]]) + (u < 0.4 ? z.zug(`M0,${y - 12}V${y + 16}`, z.A + 4) : "");
      return [z.zug("M-15,-112V-140H15V-112", z.A + 1) + (u > 0.4 ? klappe : "") + z.eck([[-b * 0.86, -112], [b * 0.86, -112], [b, -90], [-b, -90]], INK),
        z.eck([[-b * 0.9, -100], [b * 0.9, -100], [b * 1.08, -52], [b, 0], [-b, 0], [-b * 1.08, -52]]) + z.kiste(-b * 0.66, -46, b * 1.32, 38) + z.zug(`M${-b * 0.66},-34H${b * 0.66}`) + z.text(o.text, 0, -21, b * 1.2, 24) + (u <= 0.4 ? klappe : "")];
    } },
  korb: { zweck: "geflochtener Korb mit Schild, fängt Zettel", gruppe: "behaelter", b: 150, h: 96, griff: "henkel", an: [0, -150], in: [-10, 116], werte: {},
    zeichne(z, o) {
      let d = ""; for (let i = 1; i < 4; i++) d += `M${-75 + i * 4.6},${-96 + i * 24}H${75 - i * 4.6}`; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const x = -60 + i * 24 + (r % 2) * 12; if (Math.abs(x) < 66 - r * 5) d += `M${x},${-96 + r * 24}v24`; }
      return [z.zug("M-62,-96Q-58,-150 0,-150T62,-96", z.A + 3) + z.eck([[-75, -96], [75, -96], [64, -108], [-64, -108]], INK), z.eck([[-75, -96], [75, -96], [56, 0], [-56, 0]]) + z.zug(d, 3) + (o.text ? z.kiste(-52, -72, 104, 44) + z.text(o.text, 0, -50, 94, 34) : "")];
    } },
  eimer: { zweck: "Papierkorb", gruppe: "behaelter", b: 100, h: 112, griff: "vorn", in: [-8, 78], werte: {},
    zeichne: (z, o) => [z.oval(0, -112, 50, 9, INK), z.form("M-50,-112Q0,-96 50,-112L38,0H-38Z", INK) + (o.text ? z.kiste(-36, -74, 72, 34, WEISS, 0) + z.text(o.text, 0, -57, 66, 28) : z.zug("M-22,-88L-17,-14M0,-86V-14M22,-88L17,-14", z.I, WEISS))] },
  truhe: { zweck: "Truhe, der Deckel klappt auf", gruppe: "behaelter", b: 220, h: 140, griff: "fest", in: [-12, 184], auf: [-140], sitz: [0, -140], werte: { offen: 0 },
    zeichne(z, o) {
      const u = klemm(o.offen), k = misch(1, -1, u), y = -92, dy = 48;
      const deckel = Math.abs(k) < 0.06 ? z.kiste(-110, y - 5, 220, 10, INK) : k > 0 ? z.eck([[-110, y], [110, y], [102, y - dy * k], [-102, y - dy * k]]) + z.zug(`M-70,${y}L-66,${y - dy * k}M70,${y}L66,${y - dy * k}`) : z.eck([[-104, y - 8], [104, y - 8], [112, y - 8 + dy * k * 1.5], [-112, y - 8 + dy * k * 1.5]], INK);
      return [(k < 0 ? deckel : "") + (u > 0.03 ? z.eck([[-110, y], [110, y], [102, y - 14], [-102, y - 14]], INK) : ""), z.kiste(-110, y, 220, 92) + z.zug("M-70,-92V0M70,-92V0") + (k >= 0 ? deckel : "") + (o.text ? z.text(o.text, 0, -42, 122, 50) : "") + (k >= 0 ? z.kiste(-13, y - 12, 26, 30, INK, 0) : "")];
    } },
  tresor: { zweck: "Tresor, die Tür schwingt auf", gruppe: "behaelter", b: 180, h: 190, griff: "fest", in: [-30, 130], werte: { offen: 0, dreh: 0 },
    zeichne(z, o) {
      const u = klemm(o.offen), b = misch(152, 40, u), hint = z.kiste(-90, -190, 180, 178) + z.kiste(-76, -176, 152, 150, INK) + z.zug("M-76,-100H76", z.I, WEISS) + z.kiste(-74, -12, 30, 12, INK) + z.kiste(44, -12, 30, 12, INK);
      const tuer = z.eck([[-76, -176], [-76 + (u > 0 ? -b * 0.0 : 0) + b, -176 - 12 * Math.sin(Math.PI * Math.min(u, 0.5))], [-76 + b, -26 + 12 * Math.sin(Math.PI * Math.min(u, 0.5))], [-76, -26]], INK) + (u < 0.6 ? z.gruppe(z.ring(0, 0, 24, WEISS, z.I) + z.zug("M0,-24V24M-24,0H24", z.A), { x: -76 + b * 0.5, y: -101, dreh: o.dreh, sx: b / 152 }) + (o.text && u < 0.1 ? z.text(o.text, 0, -152, 130, 30, { farbe: WEISS }) : "") : "");
      return [hint, tuer];
    } },
  schublade: { zweck: "eine Schublade mit Schild, von vorn, fährt heraus", gruppe: "behaelter", b: 260, h: 120, griff: "fest", an: [0, -34], in: [-60, 200], werte: { offen: 0 },
    zeichne(z, o) {
      const u = klemm(o.offen), y = 62 * u, s = 1 + 0.1 * u;
      return [z.kiste(-142, -132, 284, 144 + (u > 0 ? 0 : 0)) + z.kiste(-130, -120, 260, 120, INK) + (u > 0.02 ? z.eck([[-122, -112], [122, -112], [130 * s, -120 + y + 14], [-130 * s, -120 + y + 14]], z.RASTER, z.I) : ""),
        z.kiste(-130 * s, -120 + y, 260 * s, 120) + (o.text ? z.kiste(-80, -100 + y, 160, 48, WEISS, z.I) + z.text(o.text, 0, -76 + y, 148, 40) : "") + z.kiste(-34, -40 + y, 68, 14, INK, 0)];
    } },

  /* ---- Schilder und Zeichen -------------------------------------------- */
  schild: { zweck: "Schild am Stiel, vorn und hinten beschriftet", gruppe: "schilder", b: 190, h: 250, griff: "hoch", an: [0, -60], werte: {},
    zeichne: (z, o) => z.kiste(-6, -140, 12, 140) + z.kiste(-95, -250, 190, 116, o.gruen && !o.hinten ? GRUEN : WEISS) + (o.zeichen === "pfeil" && !o.hinten || o.rueckzeichen === "pfeil" && o.hinten ? z.form("M-60,-204H8V-226L62,-192L8,-158V-180H-60Z", INK, 0) : z.text(o.hinten ? o.rueck : o.text, 0, -192, 168, 92)) },
  tuerschild: { zweck: "Schild ohne Stiel, zum Aufhängen und Umdrehen", gruppe: "schilder", b: 170, h: 74, griff: "vorn", duenn: true, werte: {},
    zeichne: (z, o) => (o.haengt === false ? "" : z.zug("M-54,-74L0,-108L54,-74") + z.ring(0, -110, 5, INK, 0)) + z.kiste(-85, -74, 170, 74, o.gruen && !o.hinten ? GRUEN : WEISS) + z.text(o.hinten ? o.rueck : o.text, 0, -37, 150, 54) },
  preisschild: { zweck: "Anhänger am Faden, vorn und hinten beschriftet", gruppe: "schilder", b: 112, h: 66, griff: "vorn", duenn: true, an: [-48, -33], werte: {},
    zeichne: (z, o) => z.zug("M-46,-33Q-66,-60 -58,-92") + z.form("M-56,-33L-34,-66H56V0H-34Z", z.GRUEN) + z.ring(-38, -33, 6, WEISS, z.I) + z.text(o.hinten ? o.rueck : o.text, 12, -33, 74, 48) },
  haken: { zweck: "Haken als Prüfzeichen, die grüne Stelle", gruppe: "schilder", b: 90, h: 80, griff: "vorn", werte: {},
    zeichne: z => z.zug("M-34,-42L-10,-16L36,-66", 22) + z.zug("M-34,-42L-10,-16L36,-66", 12, z.GRUEN) },
  fahne: { zweck: "Fähnchen zum Stecken, mit Zeichen", gruppe: "schilder", b: 90, h: 130, griff: "stiel", an: [-36, -40], werte: {},
    zeichne: (z, o) => z.zug("M-36,0V-130", z.A + 2) + z.form("M-36,-128L44,-102L-36,-72Z", z.GRUEN) + z.text(o.text, -14, -100, 34, 34) },

  /* ---- Geräte und Werkzeuge -------------------------------------------- */
  laptop: { zweck: "Rechner, aufgeklappt, Bildschirm an oder aus", gruppe: "geraete", b: 176, h: 122, griff: "arm", schrift: [0, -70, 128, 66], auf: [-122], werte: { an: 1, offen: 1 },
    zeichne(z, o) {
      const h = misch(8, 108, klemm(o.offen)), an = o.an > 0.5;
      return z.kiste(-76, -14 - h, 152, h, INK) + (h > 60 ? z.kiste(-66, -4 - h, 132, h - 18, an ? WEISS : INK, 0) + (an ? (o.gesicht ? "" : z.text(o.text, 0, -62, 122, 74) || z.zeilen(-52, -96, 100, 4, 18)) : "") : "") + z.eck([[-88, -14], [88, -14], [92, 0], [-92, 0]]);
    } },
  bildschirm: { zweck: "Bildschirm auf einem Fuß, an oder aus", gruppe: "geraete", b: 210, h: 176, griff: "fest", schrift: [0, -104, 170, 100], werte: { an: 1 },
    zeichne(z, o) { const an = o.an > 0.5; return z.eck([[-20, -40], [20, -40], [26, -8], [-26, -8]], INK) + z.kiste(-52, -8, 104, 8, INK) + z.kiste(-105, -176, 210, 138, INK) + z.kiste(-93, -164, 186, 114, an ? (o.gruen ? GRUEN : WEISS) : INK, 0) + (an ? z.text(o.text, 0, -107, 168, 92) || z.zeilen(-76, -142, 150, 5, 19) : ""); } },
  handy: { zweck: "Handy", gruppe: "geraete", b: 52, h: 96, griff: "stiel", an: [0, -26], schrift: [0, -52, 40, 60], werte: { an: 1 },
    zeichne: (z, o) => z.kiste(-26, -96, 52, 96, INK) + z.kiste(-20, -86, 40, 68, o.an > 0.5 ? WEISS : INK, 0) + (o.an > 0.5 ? (o.text ? z.text(o.text, 0, -52, 36, 58) : z.zeilen(-14, -74, 28, 4, 13, 3)) : "") + z.kiste(-6, -13, 12, 6, WEISS, 0) },
  kasten: { zweck: "schwarzer Kasten mit Schild KI und kleinem Bildschirm", gruppe: "geraete", b: 150, h: 200, griff: "fest", an: [0, -100], knopf: [0, -188], schrift: [0, -128, 100, 50], werte: { an: 1, blick: 0 },
    zeichne(z, o) {
      const an = o.an > 0.5, t = o.anzeige;
      return z.kiste(-75, -192, 150, 180, INK) + z.ring(-48, -8, 11, INK, z.I) + z.ring(48, -8, 11, INK, z.I) + z.kiste(-58, -160, 116, 64, an ? WEISS : INK, an ? 0 : z.I) + (an ? (t ? z.text(t, 0, -128, 102, 50) : z.kiste(-28 + 14 * o.blick, -138, 12, 20, INK, 0) + z.kiste(16 + 14 * o.blick, -138, 12, 20, INK, 0)) : "") +
        z.kiste(-44, -82, 88, 34, WEISS, 0) + z.text(o.text ?? "KI", 0, -65, 80, 28) + z.zug("M-40,-34H40", z.A, WEISS);
    } },
  stift: { zweck: "Stift, Spitze links unten", gruppe: "geraete", b: 118, h: 16, griff: "stiel", an: [26, -8], stift: true, werte: {},
    zeichne: z => z.eck([[-59, -8], [-38, -16], [44, -16], [44, 0], [-38, 0]], z.GRUEN) + z.eck([[-59, -8], [-49, -12], [-49, -4]], INK, 0) + z.zug("M-38,-16V0") + z.kiste(44, -16, 15, 16, INK) },
  stempel: { zweck: "Stempel", gruppe: "geraete", b: 76, h: 96, griff: "stiel", an: [0, -70], werte: {},
    zeichne: z => z.kiste(-11, -76, 22, 50, INK) + z.kiste(-19, -96, 38, 24, INK) + z.kiste(-38, -28, 76, 20) + z.kiste(-34, -8, 68, 8, INK) },
  lupe: { zweck: "Lupe mit Stiel", gruppe: "geraete", b: 84, h: 146, griff: "stiel", an: [0, -24], werte: {},
    zeichne: z => z.kiste(-8, -62, 16, 62, INK) + z.ring(0, -104, 42, INK) + z.ring(0, -104, 32, WEISS, 0) + z.zug("M-18,-112Q-14,-124 -2,-126", z.I) },
  schluessel: { zweck: "Schlüssel, Bart rechts", gruppe: "geraete", b: 104, h: 44, griff: "stiel", an: [-34, -22], werte: {},
    zeichne: z => z.form("M-12,-28H52V0H40V-14H30V-4H20V-14H-12Z", z.GRUEN) + z.ring(-30, -22, 22, z.GRUEN) + z.ring(-30, -22, 9, PAPIER) },
  schloss: { zweck: "Vorhängeschloss, der Bügel springt auf", gruppe: "geraete", b: 84, h: 112, griff: "vorn", an: [0, -34], werte: { offen: 0 },
    zeichne: (z, o) => z.gruppe(z.zug("M-22,0V-26Q-22,-48 0,-48T22,-26V4", 17) + z.zug("M-22,0V-26Q-22,-48 0,-48T22,-26V4", 17 - 2 * z.A + 1, WEISS), { x: 0, y: -62 - 18 * klemm(o.offen * 2), dreh: 0, sx: 1 }) + z.kiste(-42, -68, 84, 68, o.gruen ? GRUEN : INK) + z.ring(0, -40, 9, o.gruen ? INK : WEISS, 0) + z.kiste(-4, -38, 8, 22, o.gruen ? INK : WEISS, 0) },
  steckdose: { zweck: "Steckdose, ein Stecker passt hinein; form: rund, eckig, flach oder lang wie am Stecker", gruppe: "geraete", b: 110, h: 110, griff: "fest", an: [0, -55], werte: {},
    zeichne: (z, o) => z.kiste(-55, -110, 110, 110) + (o.form === "eckig" ? z.eck([[-40, -92], [40, -92], [40, -40], [22, -18], [-22, -18], [-40, -40]], WEISS, z.I) + [-72, -55, -38].map(y => z.kiste(-14, y - 4, 28, 8, INK, 0)).join("")
      : o.form === "flach" ? z.kiste(-40, -76, 80, 42, WEISS, z.I) + z.kiste(-26, -60, 52, 10, INK, 0) : o.form === "lang" ? z.kiste(-24, -98, 48, 86, WEISS, z.I) + z.kiste(-4, -88, 8, 26, INK, 0) + z.kiste(-4, -48, 8, 26, INK, 0)
      : z.ring(0, -55, 38, WEISS, z.I) + z.ring(-15, -55, 6.5, INK, 0) + z.ring(15, -55, 6.5, INK, 0) + z.zug("M0,-93v9M0,-17v-9", z.A)) + (o.text ? z.text(o.text, 0, 20, 240, 32) : "") },
  stecker: { zweck: "Stecker mit Kabel, Stifte links; stecker: rund, eckig oder flach", gruppe: "geraete", b: 116, h: 54, griff: "vorn", an: [18, -27], werte: {},
    zeichne(z, o) { const a = o.form || "rund", st = a === "flach" ? z.kiste(-58, -33, 30, 12, INK, 0) : a === "eckig" ? z.kiste(-58, -46, 28, 10, INK, 0) + z.kiste(-58, -32, 28, 10, INK, 0) + z.kiste(-58, -18, 28, 10, INK, 0) : z.kiste(-58, -43, 30, 9, INK, 0) + z.kiste(-58, -20, 30, 9, INK, 0); return z.zug("M44,-27Q90,-27 120,0T190,10", z.A + 4) + st + z.eck(a === "eckig" ? [[-30, -54], [36, -54], [36, 0], [-30, 0]] : [[-30, -54], [20, -54], [48, -38], [48, -16], [20, 0], [-30, 0]], INK) + z.zug("M-10,-42V-12M4,-42V-12", z.I, WEISS); } },
  zollstock: { zweck: "Zollstock, klappt sich auf", gruppe: "geraete", b: 100, h: 24, griff: "stiel", an: [-38, -12], werte: { auf: 0 }, breit: o => misch(100, 560, klemm(o.auf)),
    /* Glieder im Zickzack: jedes zweite schwenkt von 180 Grad auf 0, das Ganze dreht sich mit, damit es waagerecht bleibt */
    zeichne(z, o) {
      const n = 6, l = 92, u = klemm(o.auf), rot = 90 * (1 - u) * weich(klemm(u * 2.5)), teile = []; let p = [-46, -12];
      for (let i = 0; i < n; i++) { const w = i % 2 ? rot - 180 * (1 - u) : rot; teile.push([p, w]); p = [p[0] + l * Math.cos(w * RAD), p[1] + l * Math.sin(w * RAD)]; }
      return teile.map(([a, w], i) => { let d = ""; for (let j = 1; j < 9; j++) d += `M${(l * j) / 9},-9v${j % 3 ? 6 : 11}`; return z.gruppe(z.kiste(-6, -10, l + 12, 20, i === 0 && o.gruen ? GRUEN : WEISS) + (o.leer ? "" : z.zug(d, 3)) + z.ring(0, 0, 3.5, INK, 0) + z.ring(l, 0, 3.5, INK, 0), { x: a[0], y: a[1], dreh: w }); }).reverse().join("");
    } },
  hammer: { zweck: "Hammer", gruppe: "geraete", b: 70, h: 124, griff: "stiel", an: [0, -26], werte: {}, zeichne: z => z.kiste(-7, -100, 14, 100) + z.form("M-35,-124H22L35,-110V-94H-35Z", INK) },
  glocke: { zweck: "Glocke, schwingt und läutet; mit Draht zur Wand", gruppe: "geraete", b: 108, h: 120, griff: "stiel", an: [0, -118], werte: { schwung: 0 },
    zeichne(z, o) { const g = z.zug("M0,-118V-98", z.A + 3) + z.ring(0, -6 - 98 + 98, 11, INK, 0) + z.form("M-54,-12Q-34,-28 -34,-62Q-32,-98 0,-98T34,-62Q34,-28 54,-12Z", o.gruen ? GRUEN : INK) + z.zug("M-40,-26H40", z.I, o.gruen ? INK : WEISS); return (o.draht ? z.zug(`M0,-118Q${o.draht * 0.4},-176 ${o.draht},-150`) : "") + `<g transform="rotate(${r1(o.schwung)} 0 ${z.q(-118)})">${g}</g>`; } },
  uhr: { zweck: "Wanduhr, die Zeiger laufen", gruppe: "geraete", b: 150, h: 150, griff: "fest", werte: { zeit: 10.2 },
    zeichne(z, o) { let d = ""; for (let i = 0; i < 12; i++) { const a = i * 30 * RAD; d += `M${58 * Math.sin(a)},${-75 - 58 * Math.cos(a)}L${66 * Math.sin(a)},${-75 - 66 * Math.cos(a)}`; } const zg = (w, l, br) => z.zug(`M0,-75L${l * Math.sin(w * RAD)},${-75 - l * Math.cos(w * RAD)}`, br); return z.ring(0, -75, 75) + z.zug(d) + zg((o.zeit % 12) * 30, 34, 9) + zg((o.zeit % 1) * 360, 50, 6) + z.ring(0, -75, 6, INK, 0); } },
  lampe: { zweck: "Tischlampe, an oder aus", gruppe: "geraete", b: 110, h: 150, griff: "vorn", werte: { an: 0 },
    zeichne: (z, o) => (o.an > 0.5 ? z.flaeche("M-46,-96L-96,0H96L46,-96Z", o.gruen ? GRUEN : WEISS) + z.zug("M-46,-96L-96,0M46,-96L96,0") : "") + z.zug("M0,-10V-96", z.A + 3) + z.kiste(-34, -10, 68, 10, INK) + z.eck([[-30, -150], [30, -150], [55, -94], [-55, -94]], o.an > 0.5 ? WEISS : INK) },
  tasse: { zweck: "Tasse, es dampft", gruppe: "geraete", b: 60, h: 48, griff: "stiel", an: [30, -24], werte: { dampf: 0 },
    zeichne: (z, o) => z.zug("M24,-38H38V-14H22", z.A) + z.eck([[-28, -48], [28, -48], [24, 0], [-24, 0]], z.GRUEN) + z.text(o.text, 0, -23, 44, 24) + (o.dampf > 0.05 ? [-10, 8].map((x, i) => { const p = (o.f || 0) / 9 + i * 2; return z.zug(`M${x},-58q${6 * Math.sin(p)},-10 0,-20t0,-20`, z.I); }).join("") : "") },
  giesskanne: { zweck: "Gießkanne", gruppe: "geraete", b: 150, h: 96, griff: "henkel", an: [18, -108], werte: {},
    zeichne: z => z.zug("M-10,-74Q0,-108 24,-108T58,-40", z.A + 3) + z.form("M-24,-34L-72,-84L-80,-76L-24,-12Z", INK) + z.eck([[-92, -88], [-66, -104], [-62, -84], [-80, -72]], INK) + z.eck([[-28, -78], [48, -78], [54, 0], [-34, 0]], INK) + z.zug("M-22,-58H44", z.I, WEISS) },
  kochloeffel: { zweck: "Kochlöffel zum Rühren", gruppe: "geraete", b: 34, h: 190, griff: "stiel", an: [0, -132], werte: {},
    zeichne: z => z.kiste(-6, -190, 12, 148) + z.oval(0, -26, 16, 26) },
  nagelbrett: { zweck: "Brett mit Nagel, er geht Schlag für Schlag hinein (tief 0 bis 1)", gruppe: "geraete", b: 260, h: 104, griff: "fest", werte: { tief: 0 },
    hoch: o => 34 + misch(66, 8, klemm(o.tief)), schlag: o => [0, -34 - misch(66, 8, klemm(o.tief))],
    zeichne: (z, o) => { const h = misch(66, 8, klemm(o.tief)); return z.kiste(-5, -34 - h, 10, h, INK) + z.kiste(-17, -34 - h, 34, 8, INK) + z.kiste(-130, -34, 260, 34) + z.zug("M-104,-22H-30M20,-13H96", z.I); } },
  eierbecher: { zweck: "Ei im Eierbecher; auf 0 bis 1: die Kappe hebt sich sauber ab, bruch 1: es ist zersprungen", gruppe: "geraete", b: 84, h: 132, griff: "vorn", werte: { auf: 0, bruch: 0 }, schlag: () => [0, -126],
    zeichne: (z, o) => { const u = klemm(o.auf), t = klemm(o.bruch), ei = "M-34,-62C-36,-98 -18,-128 0,-128C18,-128 36,-98 34,-62C34,-44 -34,-44 -34,-62Z", rest = "M-34,-62C-35,-76 -33,-86 -30,-96L-18,-90L-8,-97L4,-90L16,-97L30,-96C33,-86 35,-76 34,-62C34,-44 -34,-44 -34,-62Z", kappe = "M-30,-96C-24,-116 -12,-128 0,-128C12,-128 24,-116 30,-96L16,-97L4,-90L-8,-97L-18,-90Z";
      const becher = z.form("M-40,-70H40C40,-40 22,-32 10,-30V-12H26V0H-26V-12H-10V-30C-22,-32 -40,-40 -40,-70Z", INK), scherbe = (x, y, w) => z.gruppe(z.eck([[-13, 6], [0, -11], [14, 4]]), { x, y, dreh: w });
      return t > 0.5 ? z.form(rest.replace(/-9[0-7]/g, v => +v + 14)) + z.form("M-26,-78Q-34,-44 -44,-40Q-40,-30 -30,-36Q-20,-56 -8,-78Z", z.GRUEN, z.I) + becher + scherbe(-58, -6, 20) + scherbe(54, -6, -30) + scherbe(74, -7, 60) : u > 0.01 ? z.form(rest) + z.gruppe(z.form(kappe), { x: 58 * u, y: -46 * Math.sin(Math.PI * Math.min(u, 1) * 0.62), dreh: 30 * u }) + becher : z.form(ei) + becher; } },
  kochtopf: { zweck: "Topf mit Deckel; der Deckel hebt sich (deckel 0 bis 1, −1 ohne Deckel, dann lässt sich darin rühren)", gruppe: "geraete", b: 170, h: 116, griff: "vorn", in: [-10, 120], werte: { deckel: 0 },
    zeichne: (z, o) => { const y = -84 - 70 * o.deckel; return [z.oval(0, -84, 66, 8, INK), z.kiste(-66, -84, 132, 84, INK) + z.zug("M-66,-62H-84V-46H-66M66,-62H84V-46H66", z.A + 3) + (o.text ? z.kiste(-48, -60, 96, 36, WEISS, 0) + z.text(o.text, 0, -42, 88, 28) : "") + (o.deckel >= 0 && o.deckel < 5 ? z.gruppe(z.form("M-72,0Q-66,-20 0,-22T72,0Z") + z.kiste(-10, -34, 20, 12, INK), { x: 0, y, dreh: -12 * klemm(o.deckel) }) : "")]; } },

  /* ---- Bänder, Schnur -------------------------------------------------- */
  schleife: { zweck: "gebundene Schleife, zieht sich auf", gruppe: "schnur", b: 120, h: 70, griff: "vorn", werte: { auf: 0 },
    zeichne(z, o) {
      const u = klemm(o.auf), k = 1 - u, F = z.GRUEN, l = misch(44, 120, u);
      const enden = z.form(`M-6,-6L${-l * 0.7},${l * 0.62}L${-l * 0.7 + 4},${l * 0.62 - 20}L${-l * 0.7 - 16},${l * 0.62 - 14}L-14,-14Z`, F, z.I) + z.form(`M6,-6L${l * 0.7},${l * 0.62}L${l * 0.7 - 4},${l * 0.62 - 20}L${l * 0.7 + 16},${l * 0.62 - 14}L14,-14Z`, F, z.I);
      const oese = s => k < 0.08 ? "" : z.form(`M0,-10C${s * 20 * k},${-10 - 56 * k} ${s * 76 * k},${-10 - 58 * k} ${s * 74 * k},${-10 - 16 * k}C${s * 72 * k},${-10 + 20 * k} ${s * 24 * k},${-10 + 18 * k} 0,-10Z`, F) + z.zug(`M${s * 12},-10Q${s * 36 * k},${-10 - 22 * k} ${s * 56 * k},${-10 - 20 * k}`, z.I);
      return enden + oese(-1) + oese(1) + (k > 0.08 ? z.eck([[-13, -22], [13, -22], [13, 2], [-13, 2]], F) : "");
    } },
  knoten: { zweck: "Knoten in einem Seil, zieht sich zu", gruppe: "schnur", b: 300, h: 110, griff: "vorn", werte: { fest: 1 },
    /* Überhandknoten: Das Seil läuft drüber und drunter im Wechsel, darum entsteht es in vier Stücken; die Nähte deckt ein kurzer weißer Strich */
    zeichne(z, o) {
      const r = misch(46, 25, klemm(o.fest)), Y = -52, p = (x, y) => `${x * r},${Y + y * r}`, seil = d => z.zug(d, 24) + z.zug(d, 24 - 2 * z.A, o.gruen ? GRUEN : WEISS), naht = d => z.zug(d, 24 - 2 * z.A, o.gruen ? GRUEN : WEISS);
      const auf = `M${p(-0.95, 0.8)}C${p(-0.5, 1.25)} ${p(0, 1)} ${p(0.2, 0.2)}C${p(0.38, -0.5)} ${p(0.8, -0.7)} ${p(1, -0.66)}`, ein = `M-150,${Y}C-110,${Y} ${p(-2, 0)} ${p(-1, 0.02)}C${p(-0.3, 0.02)} ${p(0.4, 0.2)} ${p(0.9, 0.34)}C${p(1.8, 0.6)} ${p(1.7, -1.45)} ${p(0, -1.45)}`, um = `M${p(0, -1.45)}C${p(-1.6, -1.45)} ${p(-1.7, 0.1)} ${p(-0.95, 0.8)}`, aus = `M${p(1, -0.66)}C${p(1.7, -0.62)} ${p(2.2, 0)} 150,${Y}`;
      return seil(auf) + seil(ein) + seil(um) + naht(`M${p(0.3, -1.45)}L${p(-0.3, -1.44)}`) + naht(`M${p(-1.12, 0.62)}Q${p(-0.98, 0.8)} ${p(-0.72, 0.97)}`) + seil(aus) + naht(`M${p(0.72, -0.62)}L${p(1.3, -0.64)}`);
    } },
  leine: { zweck: "Wäscheleine zwischen zwei Pfosten, Karten hängen daran", gruppe: "schnur", b: 1200, h: 460, griff: "fest", werte: {}, leine: x => -440 + 46 * (1 - (x / 600) ** 2),
    zeichne: z => z.kiste(-608, -460, 16, 460) + z.kiste(592, -460, 16, 460) + z.zug("M-600,-440Q0,-348 600,-440", z.A) },

  /* ---- Möbel und Bühne ------------------------------------------------- */
  tisch: { zweck: "Tisch von vorn; beine: vier Wörter an den Beinen, fest: so viele davon sind schon dran", gruppe: "moebel", b: 480, h: 176, griff: "fest", auf: [-176], werte: { b: 480, fest: 9 }, breit: o => o.b,
    zeichne(z, o) {
      const b = o.b / 2, t = o.beine; let s = "";
      if (t) t.forEach((w, i) => { if (i >= Math.round(o.fest)) return; const x = -b + 44 + (2 * b - 88) * (t.length > 1 ? i / (t.length - 1) : 0.5); s += z.kiste(x - 26, -154, 52, 154) + z.text(w, x, -76, 138, 40, { dreh: -90 }); });
      else s = z.kiste(-b + 18, -154, 16, 154) + z.kiste(b - 34, -154, 16, 154);
      return s + z.kiste(-b, -176, 2 * b, 22) + (o.text ? z.kiste(-80, -150, 160, 52) + z.text(o.text, 0, -124, 148, 42) : "");
    } },
  tresen: { zweck: "Schalter von vorn mit Schild", gruppe: "moebel", b: 420, h: 206, griff: "fest", auf: [-206], werte: {},
    zeichne: (z, o) => z.kiste(-196, -184, 392, 184) + z.zug("M-98,-184V0M0,-184V0M98,-184V0", 3) + z.kiste(-210, -206, 420, 22, INK) + (o.text ? z.kiste(-110, -146, 220, 64) + z.text(o.text, 0, -114, 204, 50) : "") },
  stuhl: { zweck: "Stuhl von der Seite, Lehne links; spiegel: true Lehne rechts, wer sich setzt, schaut dann nach links", gruppe: "moebel", b: 92, h: 190, griff: "fest", auf: [-88], sitz: [0, -90], werte: {}, zeichne: (z, o) => { const s = o.spiegel ? -1 : 1; return z.kiste(s * 39.5 - 6.5 - s * 79, -190, 13, 190) + z.kiste(s * 36.5 - 6.5, -88, 13, 88) + z.kiste(-46, -98, 92, 15); } },
  hocker: { zweck: "Hocker", gruppe: "moebel", b: 96, h: 92, griff: "fest", auf: [-92], sitz: [0, -94], werte: {}, zeichne: z => z.eck([[-36, -80], [-24, -80], [-32, 0], [-44, 0]]) + z.eck([[36, -80], [24, -80], [32, 0], [44, 0]]) + z.kiste(-48, -92, 96, 15) },
  sessel: { zweck: "Sessel von vorn, das Polster gibt nach", gruppe: "moebel", b: 240, h: 200, griff: "fest", auf: [-84], sitz: [0, -88], werte: { mulde: 0 },
    zeichne: (z, o) => z.kiste(-84, -200, 168, 140) + z.kiste(-86, -12, 16, 12, INK) + z.kiste(70, -12, 16, 12, INK) + z.kiste(-120, -126, 40, 116) + z.kiste(80, -126, 40, 116) + z.form(`M-80,-90Q0,${-90 + 40 * o.mulde} 80,-90V-14H-80Z`) },
  schrank: { zweck: "Aktenschrank mit Schubladen und Schildern", gruppe: "moebel", b: 170, h: 300, griff: "fest", auf: [-300], werte: { offen: 0 },
    zeichne(z, o) {
      const n = o.laden || 4, h = 280 / n, t = [].concat(o.text ?? []), i0 = o.lade || 0; let s = z.kiste(-85, -300, 170, 294) + z.kiste(-80, -8, 26, 8, INK) + z.kiste(54, -8, 26, 8, INK), vor = "";
      for (let i = 0; i < n; i++) { const u = i === i0 ? klemm(o.offen) : 0, y = -290 + i * h, e = 26 * u, l = z.kiste(-75 - e * 0.4, y + e, 150 + e * 0.8, h - 10, WEISS, z.I + 1) + (t[i] ? z.kiste(-60, y + e + 8, 120, 32, WEISS, 3) + z.text(t[i], 0, y + e + 24, 112, 28) : z.kiste(-24, y + e + 10, 48, 18, WEISS, 3)) + z.kiste(-18, y + e + h - 26, 36, 8, INK, 0); if (u > 0.02) vor += z.kiste(-75, y, 150, h - 10, INK, z.I) + l; else s += l; }
      return s + vor;
    } },
  regal: { zweck: "Regal mit Büchern, eine Lücke ist möglich", gruppe: "moebel", b: 320, h: 330, griff: "fest", auf: [-330], werte: { luecke: 0 },
    zeichne(z, o) {
      let s = z.kiste(-160, -330, 320, 330) + z.kiste(-148, -318, 296, 306, INK, 0); const dunkel = [2, 5, 9, 13];
      for (let r = 0; r < 3; r++) { const y = -222 + r * 105; let x = -144, i = 0; while (x < 128) { const b = 18 + 14 * zufall(r * 20 + i), h = 66 + 22 * zufall(r * 31 + i * 3); if (!(o.luecke > 0.5 && r === 1 && x > -20 && x < 24)) s += z.kiste(x, y - h, Math.min(b, 146 - x), h, dunkel.includes((r * 7 + i) % 16) ? z.RASTER : WEISS, z.I); x += b; i++; } s += z.kiste(-154, y, 308, 10); }
      return s;
    } },
  tuer: { zweck: "Tür mit Schild, geht auf; dahinter ist es dunkel", gruppe: "moebel", b: 200, h: 390, griff: "fest", an: [64, -180], spalt: [-80, -374, 160, 374], in: [0, 160], werte: { offen: 0 },
    zeichne(z, o) {
      const u = klemm(o.offen), b = misch(160, 42, u), v = 20 * Math.sin(Math.PI / 2 * u);
      return [z.kiste(-96, -390, 192, 390) + z.kiste(-80, -374, 160, 374, u > 0.02 ? INK : WEISS), z.eck([[-80, -374], [-80 + b, -374 - v], [-80 + b, v * 0.6], [-80, 0]]) + (u < 0.6 ? z.ring(-80 + b * 0.86, -180, 8, INK, 0) + z.gruppe((o.text ? z.kiste(-64, -30, 128, 60) + z.text(o.text, 0, 0, 116, 46) : ""), { x: -80 + b / 2, y: -270, sx: b / 160 }) : "")];
    } },
  fenster: { zweck: "Fenster in der Wand, hell oder dunkel", gruppe: "moebel", b: 200, h: 200, griff: "fest", werte: { nacht: 0 }, zeichne: (z, o) => z.kiste(-100, -200, 200, 200) + z.kiste(-86, -186, 172, 160, o.nacht > 0.5 ? INK : WEISS, z.I) + z.zug("M0,-186V-26M-86,-106H86", z.A, o.nacht > 0.5 ? WEISS : INK) + z.kiste(-112, -14, 224, 14) },
  tafel: { zweck: "weiße Tafel zum Schreiben", gruppe: "moebel", b: 460, h: 290, griff: "fest", schrift: [0, -150, 390, 210], werte: {}, zeichne: (z, o) => z.kiste(-230, -290, 460, 276) + z.kiste(-216, -276, 432, 248, WEISS, z.I) + z.kiste(-140, -16, 280, 16, INK) + z.text(o.text, 0, -152, 390, 200) },
  pinnwand: { zweck: "Pinnwand mit Rahmen", gruppe: "moebel", b: 480, h: 300, griff: "fest", werte: {}, zeichne: (z, o) => z.kiste(-240, -300, 480, 300) + z.kiste(-222, -282, 444, 264, z.RASTER, z.I) + (o.text ? z.kiste(-110, -326, 220, 52) + z.text(o.text, 0, -300, 204, 40) : "") },
  podest: { zweck: "Podest mit Stichwort, fährt hoch und in den Boden; oben geht eine Klappe auf", gruppe: "moebel", b: 220, h: 110, griff: "fest", auf: [-110], in: [-20, 190], hoch: o => 110 * klemm(o.hoch), werte: { hoch: 1, klappe: 0 },
    zeichne(z, o) {
      const h = 110 * klemm(o.hoch), k = klemm(o.klappe);
      if (k > 0.02) { const w = 100 * RAD * k, fl = v => z.eck([[v * 104, -h + 14], [v * (104 - 98 * Math.cos(w)), -h + 14 - 98 * Math.sin(w) * 0.9], [v * (104 - 98 * Math.cos(w)) + v * 6, -h + 6 - 98 * Math.sin(w) * 0.9], [v * 110, -h + 6]], o.gruen ? GRUEN : WEISS); return [z.eck([[-110, -h], [110, -h], [98, -h - 14], [-98, -h - 14]], INK) + fl(-1) + fl(1), z.kiste(-110, -h, 220, h) + (h > 60 ? z.text(o.text, 0, -h / 2, 198, Math.min(70, h - 24)) : "")]; }
      return h < 2 ? "" : z.kiste(-110, -h, 220, h) + z.kiste(-118, -h, 236, Math.min(16, h), o.gruen ? GRUEN : WEISS) + (h > 60 ? z.text(o.text, 0, -h + 16 + (h - 16) / 2, 198, Math.min(70, h - 34)) : ""); } },
  leiter: { zweck: "Leiter", gruppe: "moebel", b: 92, h: 420, griff: "arm", sprossen: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [0, -42 * i]), oben: [0, -412], klettern: "hinten", werte: {}, zeichne(z) { let d = ""; for (let i = 1; i < 10; i++) d += `M-36,${-420 + i * 42}H36`; return z.zug(d, z.A + 2) + z.kiste(-46, -420, 13, 420) + z.kiste(33, -420, 13, 420); } },
  klavier: { zweck: "Klavier mit Tasten, ein Tuch oder Schild möglich", gruppe: "moebel", b: 330, h: 250, griff: "fest", auf: [-250], an: [0, -110], werte: { taste: -1 },
    zeichne(z, o) { let t = "", s = ""; for (let i = 0; i < 16; i++) t += `M${-148 + i * 18.5},-124V-100`; for (let i = 0; i < 16; i++) if (![2, 6, 9, 13].includes(i)) s += z.kiste(-134 + i * 18.5, -124, 9, 14, INK, 0); return z.kiste(-165, -250, 330, 250, INK) + z.zug("M-140,-226H140V-150H-140Z", z.I, WEISS) + z.kiste(-176, -128, 352, 34, INK) + z.kiste(-150, -125, 300, 26, WEISS, 0) + z.zug(t, 2.5) + s + (o.taste >= 0 ? z.kiste(-148 + Math.floor(o.taste) * 18.5, -108, 18, 12, z.GRUEN, z.I) : "") + z.zug("M-30,-20H30M-150,-94V-6M150,-94V-6", z.A, WEISS) + (o.text ? z.kiste(-76, -212, 152, 48, WEISS, 0) + z.text(o.text, 0, -188, 140, 38) : ""); } },

  /* ---- Draußen --------------------------------------------------------- */
  pflanze: { zweck: "Topfpflanze: wächst, welkt, trägt eine Schleife oder oben eine Knospe", gruppe: "draussen", b: 110, h: 210, griff: "vorn", an: [0, -34], werte: { wachs: 1, welk: 0, knospe: 0 }, hoch: o => 66 + 144 * klemm(o.wachs),
    zeichne(z, o) {
      const w = klemm(o.wachs), k = klemm(o.welk), h = 10 + 134 * w, kr = 70 * k, stiel = t => [kr * t * t * 1.1, -62 - h * (t - 0.42 * k * t * t)];
      let s = w > 0.02 ? z.zug(`M0,-60Q0,${-62 - h * 0.6} ${stiel(1).join(",")}`, z.A + 2) : "";
      const n = Math.max(0, Math.floor(w * 5.99));
      for (let i = 0; i < n; i++) { const t = 0.3 + 0.7 * (i + 1) / 5, g = Math.min(1, w * 5.99 - i) * (1 - t * 0.25), [x, y] = stiel(Math.min(t, 1)), seite = i % 2 ? 1 : -1, a = seite * misch(42, 128, k) + (i === 4 ? -seite * 30 : 0); s += z.gruppe(z.form(`M0,0C${-26 * g},${-22 * g} ${-20 * g},${-56 * g} 0,${-70 * g}C${20 * g},${-56 * g} ${26 * g},${-22 * g} 0,0Z`, i === 3 && o.gruen && !(o.knospe > 0) ? GRUEN : WEISS) + z.zug(`M0,${-8 * g}V${-46 * g}`, 3), { x, y, dreh: a }); }
      if (o.knospe > 0.02) { const [x, y] = stiel(1), g = 1.1 * klemm(o.knospe); s += z.gruppe(z.form(`M0,0C${-26 * g},${-14 * g} ${-20 * g},${-52 * g} 0,${-64 * g}C${20 * g},${-52 * g} ${26 * g},${-14 * g} 0,0Z`, z.GRUEN) + z.zug(`M${-12 * g},${-10 * g}Q${-4 * g},${-38 * g} 0,${-60 * g}M${12 * g},${-10 * g}Q${4 * g},${-38 * g} 0,${-60 * g}`), { x, y: y - 6 }); }
      return s + z.eck([[-42, -62], [42, -62], [32, 0], [-32, 0]], INK) + z.kiste(-48, -66, 96, 18, INK) + (o.schleife ? z.gruppe(REQUISIT.schleife.zeichne(z, { auf: 0 }), { x: 0, y: -34, sx: 0.62, sy: 0.62 }) : "") + (o.text ? z.kiste(-46, -44, 92, 34, WEISS, z.I) + z.text(o.text, 0, -27, 86, 28) : "");
    } },
  baum: { zweck: "Baum mit runder Krone", gruppe: "draussen", b: 230, h: 370, griff: "fest", werte: { kahl: 0 },
    zeichne: (z, o) => z.form("M-14,0L-10,-180L-54,-250L-46,-256L-6,-206L-2,-280L8,-280L10,-206L50,-260L58,-252L14,-176L18,0Z", INK) + (o.kahl > 0.5 ? "" : z.form("M-90,-190C-130,-200 -124,-262 -84,-268C-84,-330 -20,-376 26,-346C76,-366 122,-316 98,-272C132,-246 116,-190 76,-190C50,-164 -48,-162 -90,-190Z") + z.zug("M-40,-236q14,-18 34,-8M20,-290q18,-10 32,6M34,-222q16,-8 28,2", z.I)) },
  haus: { zweck: "Haus von vorn, die Fenster gehen an", gruppe: "draussen", b: 300, h: 360, griff: "fest", werte: { licht: 0, offen: 0 },
    zeichne(z, o) {
      const fen = (x, y, i) => z.kiste(x - 28, y - 60, 56, 60, o.licht > i ? (o.gruen && i === 0 ? GRUEN : WEISS) : INK) + z.zug(`M${x},${y - 60}v60M${x - 28},${y - 30}h56`, z.I, o.licht > i ? INK : WEISS);
      return z.kiste(78, -350, 34, 70, INK) + z.eck([[-168, -240], [0, -360], [168, -240]]) + z.kiste(-150, -240, 300, 240) + fen(-90, -150, 0) + fen(0, -150, 1) + fen(90, -150, 2) + fen(-90, -36, 3) + z.kiste(-26, -96, 52, 96, INK) + (o.offen < 0.5 ? z.kiste(-26, -96, 52, 96) + z.ring(14, -48, 4.5, INK, 0) : z.eck([[-26, -96], [-52, -104], [-52, 8], [-26, 0]])) + (o.text ? z.kiste(44, -88, 98, 52) + z.text(o.text, 93, -62, 88, 42) : fen(90, -36, 4));
    } },
  auto: { zweck: "Lieferwagen von der Seite, fährt nach rechts, die Räder drehen sich", gruppe: "draussen", b: 420, h: 200, griff: "fest", werte: { licht: 0 }, faehrt: true,
    zeichne(z, o) { const rad = x => z.ring(x, -36, 36, INK) + z.ring(x, -36, 16, WEISS, 0) + z.gruppe(z.zug("M0,-14V14M-14,0H14", z.I), { x, y: -36, dreh: (o.weg || 0) * 1.6 }); return (o.licht > 0.5 ? z.eck([[206, -76], [360, -110], [360, -20], [206, -54]], z.GRUEN, z.I) : "") + z.form("M-210,-200H78V-164L132,-164L176,-100L206,-92V-36H-210Z") + z.form("M92,-150H126L156,-100H92Z", INK, 0) + z.zug("M78,-164V-36M84,-86H98", z.I) + z.kiste(192, -76, 14, 22, WEISS, z.I) + z.text(o.text, -66, -122, 250, 92) + rad(-130) + rad(130); } },
  briefkasten: { zweck: "Briefkasten auf einem Pfosten, oben ein Schlitz, der Briefe schluckt", gruppe: "draussen", b: 140, h: 250, griff: "fest", an: [0, -240], in: [-120, 118], werte: { voll: 0 },
    zeichne(z, o) { let d = ""; for (let i = 0; i < Math.round(o.voll); i++) d += z.gruppe(z.kiste(-16, -46, 32, 60), { x: -42 + (i * 37) % 88, y: -240, dreh: -24 + (i * 31) % 52 }); return [z.eck([[-54, -250], [54, -250], [70, -232], [-70, -232]], INK) + d, z.kiste(-9, -112, 18, 112) + z.kiste(-70, -232, 140, 124, o.gruen ? GRUEN : WEISS) + (o.text ? z.kiste(-58, -206, 116, 56, INK, 0) + z.text(o.text, 0, -178, 104, 40, { farbe: WEISS }) : z.form("M-34,-198H34V-154H-34ZM-34,-198L0,-172L34,-198", WEISS, z.I)) ]; } },
  schranke: { zweck: "Schranke mit Schild, geht auf", gruppe: "draussen", b: 460, h: 150, griff: "fest", werte: { offen: 0 },
    zeichne(z, o) { let d = ""; for (let i = 0; i < 4; i++) d += `M${70 + i * 92},-9L${116 + i * 92},-9L${104 + i * 92},9L${58 + i * 92},9Z`; return z.kiste(-226, -132, 52, 132, INK) + z.gruppe(z.kiste(-46, -9, 460, 18) + z.flaeche(d, INK) + (o.text ? z.kiste(118, 9, 210, 62) + z.text(o.text, 223, 40, 196, 50) : ""), { x: -200, y: -104, dreh: -78 * klemm(o.offen) }) + z.ring(-200, -104, 13, o.gruen ? GRUEN : WEISS); } },
  trittstein: { zweck: "Trittstein mit Wort, wackelt oder liegt fest", gruppe: "draussen", b: 190, h: 56, griff: "vorn", auf: [-42], werte: { kipp: 0 },
    zeichne: (z, o) => z.gruppe(z.eck([[-95, -30], [-70, -46], [68, -48], [95, -32], [84, 0], [-86, 0]]) + z.zug("M-95,-30L-60,-26L70,-28L95,-32", z.I) + z.text(o.text, 0, -12, 150, 21), { dreh: o.kipp, x: 0, y: 0 }) },
  treppe: { zweck: "Treppe von der Seite, steigt nach rechts; stufen: Wörter", gruppe: "draussen", b: 600, h: 270, griff: "fest", werte: {}, stufen: true,
    zeichne(z, o) { const n = o.n || (o.stufen ? o.stufen.length : 5), t = 600 / n, h = 270 / n; let d = "M-300,0", s = ""; for (let i = 0; i < n; i++) d += `V${-h * (i + 1)}H${-300 + t * (i + 1)}`; s = z.form(d + "V0Z"); (o.stufen || []).forEach((w, i) => { s += z.text(w, -300 + t * (i + 0.5), -h * (i + 1) + h / 2, t - 14, h - 14); }); return s; } },
  linie: { zweck: "Linie auf dem Boden, wird gezogen", gruppe: "draussen", b: 900, h: 10, griff: "fest", werte: { lang: 1 }, zeichne: (z, o) => o.lang < 0.01 ? "" : z.zug(`M-450,0H${-450 + 900 * klemm(o.lang)}`, 12, INK) + z.zug(`M-450,0H${-450 + 900 * klemm(o.lang)}`, 5, z.GRUEN) },
  damm: { zweck: "Damm aus Ästen, wächst Lage für Lage; aus: gehaeuse (alte Rechner)", gruppe: "draussen", b: 460, h: 190, griff: "fest", auf: [-190], werte: { hoch: 1 }, hoch: o => 190 * klemm(o.hoch),
    zeichne(z, o) {
      if (o.aus === "gehaeuse") { let s = ""; const m = Math.round(klemm(o.hoch) * 10), plan = [[-172, 0], [-58, 0], [58, 0], [172, 0], [-116, 1], [0, 1], [116, 1], [-58, 2], [58, 2], [0, 3]], H = 47; for (let i = 0; i < m; i++) { const [x, r] = plan[i]; s += z.gruppe(z.kiste(-55, -H, 110, H, i % 3 === 1 ? INK : WEISS) + z.zug(`M-42,${-H + 13}h44M-42,${-H + 24}h44`, z.I, i % 3 === 1 ? WEISS : INK) + z.ring(36, -H / 2, 6, i === m - 1 && o.gruen ? GRUEN : i % 3 === 1 ? WEISS : INK, i % 3 === 1 ? 0 : z.I), { x, y: -r * H, dreh: (zufall(i + 3) - 0.5) * 4 }); } return s; }
      const m = Math.round(klemm(o.hoch) * 7); let s = ""; for (let r = 0; r < m; r++) { const b = 224 - r * 24, y = -13 - r * 26, l = [[-b, -b * 0.1], [b * 0.0, b]]; for (const [i, [a, c]] of l.entries()) { const w = (zufall(r * 5 + i) - 0.5) * 9; s += z.gruppe(z.kiste(0, -14, c - a, 28, (r + i) % 3 === 1 ? INK : WEISS) + z.ring(c - a, 0, 13, WEISS) + z.ring(c - a, 0, 4, INK, 0) + z.zug(`M22,-4H${(c - a) * 0.5}`, 3, (r + i) % 3 === 1 ? WEISS : INK), { x: a, y, dreh: w }); } } return s; } },

  /* ---- Große Bilder ---------------------------------------------------- */
  hausschnitt: { zweck: "Haus im Schnitt mit Zimmern; raeume: Wörter, spalten, licht: Zahl der hellen Zimmer; inhalt je Raum: papier (Stapel), geraete (Blätter gleiten von Gerät zu Gerät, lauf)", gruppe: "gross", b: 900, h: 640, griff: "fest", raeume: true, werte: { licht: 9, lauf: 0 },
    zeichne(z, o) {
      const t = o.raeume || ["", "", "", ""], n = t.length, sp = o.spalten || (n > 4 ? 3 : 2), r = Math.ceil(n / sp), b = 860 / sp, h = 500 / r; const inhalt = (art, mx, u, br, i) => {
        let a = ""; if (art === "papier") { for (const [j, sx] of [-0.28, 0.02, 0.3].entries()) { const m = 3 + Math.floor(zufall(i * 5 + j) * 5); for (let l = 0; l < m; l++) a += z.kiste(mx + sx * br - 32 + 8 * (zufall(i * 31 + j * 7 + l) - 0.5), u - 13 * (l + 1), 64, 13, WEISS, z.I); } return a; }
        for (const v of [-1, 0, 1]) a += z.kiste(mx + v * br * 0.34 - 34, u - 62, 68, 46, INK) + z.kiste(mx + v * br * 0.34 - 26, u - 54, 52, 30, v === 1 ? z.GRUEN : WEISS, 0) + z.kiste(mx + v * br * 0.34 - 6, u - 16, 12, 16, INK);
        for (let j = 0; j < 2; j++) { const q = (o.lauf + j / 2) % 1, w = q * 2 % 1; a += z.gruppe(z.kiste(-15, -20, 30, 40, WEISS, z.I) + z.zug("M-8,-8H8M-8,2H8", 2.5), { x: mx + br * 0.34 * (q * 2 - 1), y: u - 86 - 26 * Math.sin(w * Math.PI), dreh: 8 * Math.cos(w * Math.PI) }); } return a;
      }; let s = z.eck([[-480, -500], [0, -640], [480, -500]]) + z.kiste(-440, -510, 880, 510, INK);
      for (let i = 0; i < n; i++) { const hell = o.hell ? o.hell.includes(i) : o.licht > i, x = -430 + (i % sp) * b, y = -500 + Math.floor(i / sp) * h; s += z.kiste(x + 5, y + 5, b - 10, h - 10, hell ? WEISS : z.RASTER, 0) + (t[i] ? z.kiste(x + b / 2 - b * 0.4, y + 18, b * 0.8, 46, WEISS, z.I) + z.text(t[i], x + b / 2, y + 41, b * 0.76, 36) : "") + (o.inhalt?.[i] ? inhalt(o.inhalt[i], x + b / 2, y + h - 5, b - 10, i) : ""); }
      return s;
    } },
  mengenfeld: { zweck: "viele gleiche Zeichen, ein Teil gefüllt: anzahl, voll; zeichen: kasten, stuhl (von oben; drehen dreht die gefüllten, dreher: true lässt sie dabei weiß), treppe, haus, blatt, person (Kopf), gruppe (Kreis aus Köpfen)", gruppe: "gross", b: 1000, h: 560, griff: "fest", werte: { voll: 0, da: 1, drehen: 0 },
    zeichne(z, o) {
      const n = o.anzahl || 100, sp = o.spalten || Math.ceil(Math.sqrt(n * 1.8)), rz = Math.ceil(n / sp), a = Math.min(1000 / sp, 560 / rz), x0 = -a * sp / 2, y0 = -280 - a * rz / 2, g = a * 0.62, voll = o.voll <= 1 && !o.zahl ? Math.round(o.voll * n) : Math.round(o.voll), w = a * z.k > 30 ? z.I : 2;
      /* über das Feld verstreut statt der Reihe nach: die wievielte Stelle ein Zeichen in der Mischung hat */
      const rang = o.verstreut ? [...Array(n).keys()].sort((p, q) => zufall(p * 7 + 3) - zufall(q * 7 + 3)).reduce((r, p, i) => (r[p] = i, r), []) : null;
      const bild = { stuhl: (f, d) => z.gruppe(z.eck([[-0.36, -0.3], [0.36, -0.3], [0.32, 0.38], [-0.32, 0.38]].map(e => [e[0] * g * 1.3, e[1] * g * 1.3]), f, w) + z.kiste(-0.42 * g * 1.3, -0.5 * g * 1.3, 0.84 * g * 1.3, 0.2 * g * 1.3, INK, w), { dreh: d }),
        treppe: f => z.form(`M${-g / 2},${g / 2}v${-g / 3}h${g / 3}v${-g / 3}h${g / 3}v${-g / 3}h${g / 3}V${g / 2}Z`, f, w), haus: f => z.form(`M${-g / 2},${g / 2}V${-g * 0.1}L0,${-g * 0.6}L${g / 2},${-g * 0.1}V${g / 2}Z`, f, w),
        blatt: f => z.kiste(-g * 0.4, -g * 0.54, g * 0.8, g * 1.08, f, w), kasten: f => z.kiste(-g / 2, -g / 2, g, g, f, w), person: f => z.ring(0, 0, g * 0.42, f, w), gruppe: f => [0, 1, 2, 3, 4, 5].map(i => z.ring(g * 0.42 * Math.cos(i * 60 * RAD), g * 0.42 * Math.sin(i * 60 * RAD), g * 0.13, f, w)).join("") }[o.zeichen || "kasten"];
      let s = "";
      for (let i = 0; i < Math.round(n * klemm(o.da)); i++) { const v = (rang ? rang[i] : i) < voll; s += z.gruppe(bild(v && !o.drehen && !o.dreher ? INK : WEISS, v ? 180 * weich(klemm(o.drehen * 1.4 - 0.4 * zufall(i))) : 0), { x: x0 + (i % sp + 0.5) * a, y: y0 + (Math.floor(i / sp) + 0.5) * a }); }
      return s;
    } },
  rahmen: { zweck: "leerer Rahmen, legt sich um etwas", gruppe: "gross", b: 260, h: 200, griff: "vorn", werte: { b: 260, hoehe: 200 }, breit: o => o.b, hoch: o => o.hoehe,
    zeichne: (z, o) => { const b = o.b / 2, h = o.hoehe; return z.zug(`M${-b},${-h}H${b}V0H${-b}Z`, 20) + z.zug(`M${-b},${-h}H${b}V0H${-b}Z`, 20 - 2 * z.A, z.GRUEN) + (o.text ? z.kiste(-70, -14, 140, 44) + z.text(o.text, 0, 8, 128, 34) : ""); } }
});
}
