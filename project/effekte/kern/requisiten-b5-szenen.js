/* Requisiten für Verwaltung, Karten, Küche und Formulare. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
const sin = w => Math.round(Math.sin(w) * 1e4) / 1e4, cos = w => Math.round(Math.cos(w) * 1e4) / 1e4;
/* Anfang eines Linienzugs bis zum Anteil u seiner Länge, als Punkte */
const teil = (P, u) => { const l = P.map((p, i) => i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), g = klemm(u) * l.reduce((a, b) => a + b, 0), aus = [P[0]]; let w = 0; for (let i = 1; i < P.length; i++) { if (w + l[i] >= g) { const t = l[i] ? (g - w) / l[i] : 0; aus.push([misch(P[i - 1][0], P[i][0], t), misch(P[i - 1][1], P[i][1], t)]); break; } w += l[i]; aus.push(P[i]); } return aus; };
const strecke = P => "M" + P.map(p => p.join(",")).join("L");

/* Kleine Bilder in einem Feld von 100 × 100 um (x, y), Größe g: nur Zahlenpaare mit Komma in d */
const BILDER = {
  amt: ["Z-46,-22 0,-48 46,-22", "R-40,-22,80,8", "I-32,-14 -32,30 M-14,-14 -14,30 M14,-14 14,30 M32,-14 32,30", "S-46,30,92,14"],
  schulheft: ["R-34,-44,68,88", "S-34,-44,12,88", "I-10,-22 24,-22 M-10,-4 24,-4 M-10,14 12,14"],
  arztkoffer: ["I-16,-26 -16,-42 16,-42 16,-26", "S-46,-26,92,66", "W-7,-12,14,40", "W-20,1,40,14"],
  geldhaus: ["Z-46,-22 0,-48 46,-22", "R-40,-22,80,52", "T€,0,6,44,40", "S-46,30,92,14"],
  sandbank: ["ZM-48,22 C-30,-10 26,-16 48,22", "S-1,-40,5,38", "SZ2,-40 34,-30 2,-18", "I-48,34 -36,28 -24,34 -12,28 0,34 12,28 24,34 36,28 48,34"],
  werkbank: ["S-48,-10,96,12", "I-36,2 -36,42 M36,2 36,42 M-36,26 36,26", "R12,-34,26,24", "I38,-22 48,-22 M-38,-14 -22,-34 M-26,-38 -16,-30"],
  parkbank: ["S-46,-26,92,9", "S-46,-10,92,9", "S-46,8,92,9", "I-34,17 -34,42 M34,17 34,42 M-34,-30 -34,8 M34,-30 34,8"],
  paragraf: ["T§,0,0,70,96"],
  funkmast: ["I0,-30 -18,44 M0,-30 18,44 M-6,-4 8,14 M6,-4 -10,14 M-10,14 14,36 M10,14 -14,36", "S-5,-40,10,12", "I-16,-46 -24,-34 -16,-22 M16,-46 24,-34 16,-22 M-28,-52 -40,-34 -28,-16 M28,-52 40,-34 28,-16"],
  marktstand: ["R-46,-42,92,20", "S-28,-42,18,20", "S10,-42,18,20", "I-40,-22 -40,42 M40,-22 40,42", "R-46,8,92,14", "S-26,-4,14,12", "S-4,-4,14,12"],
  klingel: ["R-28,-44,56,88", "S-16,-30,32,8", "S-16,-14,32,8", "S-16,2,32,8", "S-16,18,32,8"],
  kursraum: ["R-46,-42,64,44", "I-34,-28 6,-28 M-34,-14 -8,-14", "I26,-12 26,42 M26,16 46,16 46,42"],
  briefkasten: ["R-34,-40,68,52", "S-20,-28,40,7", "S-5,12,10,32"],
  ortsschild: ["R-44,-36,88,44", "I-28,-20 28,-20 M-18,-6 18,-6", "I-24,8 -24,44 M24,8 24,44"],
  rathaus: ["S-7,-50,14,12", "R-12,-38,24,26", "R-42,-12,84,52", "S-9,14,18,26", "S-32,2,12,14", "S20,2,12,14"],
  lupe: ["O-8,-10,28", "I12,12 36,38"],
  fragezeichen: ["T?,0,0,60,92"]
};
function bild(z, name, x, y, g, dick = z.I) {
  const s = g / 100, P = d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${x + a * s},${y + b * s}`), pfad = d => P(/[A-Z]/.test(d[0]) ? d : "M" + d).replace(/ (?=-?\d)/g, "L");
  return (BILDER[name] || BILDER.fragezeichen).map(t => {
    const r = () => { const v = t.slice(1).split(",").map(Number); return [x + v[0] * s, y + v[1] * s, v[2] * s, v[3] * s]; };
    if (t.startsWith("SZ")) return z.form(pfad(t.slice(2)) + "Z", INK, dick);
    if (t.startsWith("ZM")) return z.form(P(t.slice(1)) + "Z", WEISS, dick);
    if (t[0] === "T") { const [w, a, b, c, d] = t.slice(1).split(","); return z.text(w, x + a * s, y + b * s, c * s, d * s, { art: "zilla" }); }
    if (t[0] === "O") { const v = t.slice(1).split(",").map(Number); return z.ring(x + v[0] * s, y + v[1] * s, v[2] * s, WEISS, dick + 1); }
    return t[0] === "Z" ? z.form(pfad(t.slice(1)) + "Z", WEISS, dick) : t[0] === "R" ? z.kiste(...r(), WEISS, dick) : t[0] === "S" ? z.kiste(...r(), INK, 0) : t[0] === "W" ? z.kiste(...r(), WEISS, 0) : z.zug(pfad(t.slice(1)), dick);
  }).join("");
}
const alleBilder = Object.keys(BILDER).join(", ");
/* Blatt, klein, mit Zeilen */
const zettel = (z, x, y, b, h, zl = 3) => z.kiste(x - b / 2, y - h, b, h) + z.zeilen(x - b / 2 + b * 0.18, y - h * 0.78, b * 0.64, zl, h * 0.56 / zl, 3);

Object.assign(REQUISIT, {
  /* ---- Papier und Formular ---------------------------------------------- */
  bildblatt: { zweck: `Blatt mit einem Bild, darunter ein Wort; bild: ${alleBilder}`, gruppe: "papier", b: 124, h: 156, griff: "vorn", werte: {},
    zeichne: (z, o) => z.kiste(-62, -156, 124, 156) + (o.hinten ? z.text(o.rueck, 0, -78, 100, 120) : bild(z, o.bild || "amt", 0, o.text ? -96 : -78, o.text ? 88 : 104) + z.text(o.text, 0, -25, 112, 32)) },
  klappfeld: { zweck: `Feld eines Formulars, klappt auf: text auf der Klappe, darunter: Wort oder bild`, gruppe: "papier", b: 320, h: 132, griff: "fest", schrift: [0, -66, 270, 84], werte: { offen: 0 },
    zeichne(z, o) {
      const u = klemm(o.offen), k = cos(Math.PI * weich(u)), y = -120, dy = 108;
      return z.kiste(-160, -132, 320, 132) + z.kiste(-148, y, 296, dy, WEISS, z.I) + (u > 0.03 ? (o.bild ? bild(z, o.bild, 0, -66, 92) : z.text(o.darunter, 0, -66, 270, 80)) : "") +
        (Math.abs(k) < 0.05 ? z.kiste(-148, y - 4, 296, 8, INK) : z.eck([[-148, y], [148, y], [148 - 12 * (1 - Math.abs(k)), y + dy * k], [-148 + 12 * (1 - Math.abs(k)), y + dy * k]], k < 0 ? z.RASTER : z.GRUEN) + (k > 0.5 ? z.gruppe(z.text(o.text, 0, 0, 262, 82), { x: 0, y: y + dy * k / 2, sy: k }) : "")) + z.kiste(-132, y - 7, 40, 14, INK, 0) + z.kiste(92, y - 7, 40, 14, INK, 0);
    } },
  kaestchen: { zweck: "Reihe leerer Kästchen, die sich füllen: anzahl, spalten (Umbruch), ziffern statt Kreuzen; ab trennt das letzte ab", gruppe: "papier", b: 432, h: 54, griff: "fest", werte: { voll: 0, ab: 0 }, breit: o => (o.spalten || o.anzahl || 8) * 54, hoch: o => Math.ceil((o.anzahl || 8) / (o.spalten || o.anzahl || 8)) * 54,
    zeichne(z, o) {
      const n = o.anzahl || 8, sp = o.spalten || n, zl = Math.ceil(n / sp), zf = String(o.ziffern ?? ""), v = klemm(o.voll, 0, n); let s = "";
      for (let i = 0; i < n; i++) {
        const l = i === n - 1 ? weich(o.ab) : 0, x = (i % sp - (sp - 1) / 2) * 54 + 34 * l, y = -zl * 54 + Math.floor(i / sp) * 54 + 27 + 14 * l, u = klemm(v - i), grn = i === n - 1 && z.GRUEN !== WEISS;
        s += z.gruppe(z.kiste(-27, -27, 54, 54, grn ? z.GRUEN : WEISS) + (u <= 0 ? "" : zf ? (u > 0.4 ? z.text(zf[i] ?? "", 0, 0, 44, 46) : "") : z.zug(strecke(teil([[-13, -13], [13, 13]], u * 2)) + (u > 0.5 ? strecke(teil([[13, -13], [-13, 13]], u * 2 - 1)) : ""), z.A)), { x, y, dreh: 12 * l });
      }
      return s;
    } },
  klammer: { zweck: "Klammer; form: waesche (Wäscheklammer) oder buero (Büroklammer)", gruppe: "papier", b: 40, h: 92, griff: "stiel", an: [0, -70], werte: {},
    zeichne: (z, o) => o.form === "buero" ? z.zug("M-10,-62V-18Q-10,-4 2,-4T14,-18V-74Q14,-90 -2,-90T-18,-74V-20", 7) : z.eck([[-16, -92], [-3, -84], [-3, -4], [-10, 0], [-15, -40]]) + z.eck([[16, -92], [3, -84], [3, -4], [10, 0], [15, -40]]) + z.kiste(-17, -58, 34, 10, INK, 0) },
  packung: { zweck: "Packung mit Giebel; datum und name kleben sich als Schilder auf", gruppe: "essen", b: 112, h: 176, griff: "vorn", werte: { datum: 0, person: 0 },
    zeichne: (z, o) => z.kiste(-50, -176, 100, 16, INK) + z.eck([[-48, -162], [48, -162], [56, -122], [-56, -122]]) + z.kiste(-56, -122, 112, 122) + z.text(o.text, 0, -100, 100, 36) + (o.datum > 0.05 ? z.gruppe(z.kiste(-50, -17, 100, 34, z.GRUEN, z.I) + z.text(o.tag, 0, 0, 92, 28), { x: 0, y: -60, dreh: -3, sx: weich(o.datum), sy: weich(o.datum) }) : z.zug("M-40,-66H40M-40,-52H22", 3)) + (o.person > 0.05 ? z.gruppe(z.kiste(-50, -17, 100, 34, WEISS, z.I) + z.text(o.wer, 0, 0, 92, 28), { x: 0, y: -20, dreh: 2, sx: weich(o.person), sy: weich(o.person) }) : z.zug("M-40,-26H34", 3)) },
  deckel: { zweck: "flacher Deckel mit Griff, legt sich auf ein Feld", gruppe: "behaelter", b: 190, h: 64, griff: "henkel", an: [0, -58], werte: {},
    zeichne: z => z.zug("M-24,-40V-60H24V-40", z.A + 4) + z.eck([[-80, -40], [80, -40], [95, -12], [95, 0], [-95, 0], [-95, -12]], INK) + z.zug("M-78,-22H78", z.I, WEISS) },
  klotz: { zweck: "Holzklotz mit einem Buchstaben", gruppe: "draussen", b: 100, h: 118, griff: "vorn", an: [0, -48], auf: [-104], werte: {},
    zeichne: (z, o) => z.eck([[-50, -96], [-32, -118], [68, -118], [50, -96]]) + z.eck([[50, -96], [68, -118], [68, -22], [50, 0]], INK) + z.kiste(-50, -96, 100, 96, z.GRUEN) + z.kiste(-39, -85, 78, 74, z.GRUEN, z.I) + z.text(o.text, 0, -48, 64, 72, { art: "zilla" }) },

  /* ---- Küche und Vorrat -------------------------------------------------- */
  schuessel: { zweck: "Schüssel, voll bis leer; mit Löffel", gruppe: "essen", b: 230, h: 104, griff: "vorn", in: [-24, 150], werte: { voll: 1 },
    zeichne(z, o) {
      const u = klemm(o.voll), h = 62 * u; let s = "";
      if (u > 0.04) {
        s = z.form(`M-92,-84C-84,${-88 - h * 0.8} -40,${-90 - h} 0,${-88 - h}S86,${-88 - h * 0.8} 92,-84Z`);
        const st = []; for (let i = 0; i < 26; i++) { const x = -78 + (i * 47) % 158, dach = -86 - h * 0.92 * Math.sqrt(1 - (x / 100) ** 2), y = misch(dach + 12, -92, zufall(i * 5 + 1)); if (y < -90) st.push(i % 4 ? z.gruppe(z.eck([[-11, -5], [7, -8], [12, 4], [-7, 8]], WEISS, 3), { x, y, dreh: zufall(i) * 180 }) : z.gruppe(z.kiste(-3, -7, 6, 14, INK, 0), { x, y, dreh: zufall(i + 9) * 180 })); }
        s += st.join("");
      }
      const l = z.gruppe(z.kiste(-6, -96, 12, 104, INK) + z.oval(0, 16, 17, 24, WEISS), { x: 44, y: -84 - h * 0.4, dreh: 34 });
      return [z.oval(0, -84, 114, 17, INK) + l + s, z.form("M-115,-84C-108,-22 -76,-10 -48,-8H48C76,-10 108,-22 115,-84C80,-66 -80,-66 -115,-84Z") + z.kiste(-50, -10, 100, 10, INK) + z.zug("M-100,-50C-60,-36 60,-36 100,-50")];
    } },
  herd: { zweck: "Herd mit Backofen und vier Knöpfen", gruppe: "moebel", b: 260, h: 214, griff: "fest", auf: [-214], werte: {},
    zeichne: z => z.kiste(-122, -8, 30, 8, INK) + z.kiste(92, -8, 30, 8, INK) + z.kiste(-130, -200, 260, 192) + z.kiste(-138, -214, 276, 16, INK) + [-90, -30, 30, 90].map(x => z.ring(x, -174, 11, INK, 0) + z.zug(`M${x},-174v-8`, 3, WEISS)).join("") + z.zug("M-130,-150H130") + z.kiste(-104, -124, 208, 92, INK) + z.zug("M-88,-108H60M-88,-108V-70", z.I, WEISS) + z.zug("M-86,-138H86", z.A + 3) },
  vorratsschrank: { zweck: "Vorratsschrank, zwei Türen gehen auf; inhalt: bis vier Wörter auf Gläsern, form: dose für Dosen", gruppe: "moebel", b: 420, h: 360, griff: "fest", auf: [-360], werte: { offen: 0 },
    zeichne(z, o) {
      const u = weich(o.offen), t = o.inhalt || ["", "", "", ""], B = misch(200, 34, u);
      const glas = (w, x, y) => (o.form === "dose" ? z.kiste(x - 66, y - 118, 132, 118) + z.zug(`M${x - 66},${y - 104}h132M${x - 66},${y - 14}h132`) : z.kiste(x - 54, y - 126, 108, 18, INK) + z.eck([[x - 60, y - 98], [x - 52, y - 108], [x + 52, y - 108], [x + 60, y - 98], [x + 60, y], [x - 60, y]])) + z.kiste(x - 80, y - 82, 160, 50, w && w === o.markiert ? z.GRUEN : WEISS, z.I) + z.text(w, x, y - 57, 148, 40);
      const tuer = v => z.eck([[v * 210, -350], [v * (210 - B), -350 - 20 * u], [v * (210 - B), -10 + 20 * u], [v * 210, -10]]) + (u < 0.5 ? z.ring(v * (210 - B + 22), -180, 7, INK, 0) + z.zug(`M${v * 190},-326H${v * (210 - B + 44)}V-34H${v * 190}Z`, 3) : "");
      return z.kiste(-210, -360, 420, 360) + (u > 0.01 ? z.kiste(-196, -346, 392, 332, INK, 0) + t.slice(0, 4).map((w, i) => glas(w, i % 2 ? 98 : -98, i < 2 ? -188 : -18)).join("") + z.kiste(-196, -188, 392, 10, WEISS, z.I) : "") + tuer(-1) + tuer(1);
    } },
  topflappen: { zweck: "Topflappen, gesteppt", gruppe: "essen", b: 96, h: 116, griff: "stiel", an: [0, -20], werte: {},
    zeichne: z => z.zug("M-6,-94Q-16,-116 0,-116T6,-94", z.A) + z.kiste(-48, -96, 96, 96) + z.kiste(-38, -86, 76, 76, WEISS, 3) + z.zug("M-38,-48L0,-86M-38,-10L38,-86M0,-10L38,-48M38,-48L0,-86M38,-10L-38,-86M0,-10L-38,-48", 3) },
  zuckerbrot: { zweck: "Zuckerbrot mit Guss und Zucker", gruppe: "essen", b: 190, h: 112, griff: "vorn", werte: {},
    zeichne(z) { let k = ""; for (let i = 0; i < 17; i++) { const x = -64 + (i * 37) % 130, y = -94 + (i * 23) % 34 + Math.abs(x) * 0.16; k += z.gruppe(z.kiste(-3.5, -3.5, 7, 7, i % 3 ? WEISS : INK, 2.5), { x, y, dreh: i * 31 }); } return z.form("M-92,-26C-104,-84 -60,-108 0,-108S104,-84 92,-26C88,-4 60,0 0,0S-88,-4 -92,-26Z", z.RASTER) + z.form("M-88,-56C-84,-96 -46,-108 0,-108S84,-96 88,-56C84,-38 72,-38 68,-52C62,-60 54,-54 52,-40C48,-24 34,-26 32,-42C28,-54 16,-52 12,-44C6,-30 -8,-34 -10,-46C-16,-56 -26,-52 -30,-36C-36,-20 -50,-26 -52,-44C-58,-56 -68,-54 -72,-44C-78,-38 -86,-42 -88,-56Z") + k; } },
  peitsche: { zweck: "Peitsche, der Riemen liegt in Schlingen", gruppe: "geraete", b: 260, h: 190, griff: "stiel", an: [-84, -32], werte: {},
    zeichne: z => z.zug("M-46,-74C-10,-150 60,-200 100,-160S70,-70 30,-84S10,-150 60,-150S136,-90 112,-46", 11) + z.zug("M112,-46C104,-28 88,-20 78,-6M78,-6l-14,2M78,-6l-2,8", 5) + z.zug("M-110,-4L-46,-74", 26) + z.zug("M-103,-20l12,12M-92,-32l12,12M-81,-44l12,12M-70,-56l12,12", z.I, WEISS) },
  mikrofon: { zweck: "Mikrofon auf einem Tischfuß", gruppe: "geraete", b: 110, h: 212, griff: "stiel", an: [0, -60], werte: {},
    zeichne: z => z.zug("M0,-12V-96", z.A + 5) + z.eck([[-46, -14], [46, -14], [54, 0], [-54, 0]], INK) + z.eck([[-15, -92], [15, -92], [24, -146], [-24, -146]], INK) + z.form("M-32,-150C-40,-214 40,-214 32,-150Z") + z.zug("M-33,-166H33M-30,-184H30M-14,-151C-20,-178 -14,-194 -8,-198M14,-151C20,-178 14,-194 8,-198M0,-151V-198", 3) + z.kiste(-34, -156, 68, 14, INK) },

  /* ---- Geld ---------------------------------------------------------------- */
  kasse: { zweck: "Geldkassette, der Deckel klappt auf", gruppe: "behaelter", b: 180, h: 112, griff: "henkel", an: [0, -108], in: [-14, 140], werte: { offen: 0 },
    zeichne(z, o) {
      const u = weich(o.offen), k = misch(1, -1.6, u), g = z.zug("M-24,-88V-108H24V-88", z.A + 3);
      return [(u > 0.02 ? z.eck([[-90, -62], [90, -62], [82, -76], [-82, -76]], INK) : "") + (k < 0 ? z.eck([[-82, -76], [82, -76], [88, -76 + 28 * k], [-88, -76 + 28 * k]], INK) : ""),
        z.kiste(-90, -62, 180, 62, INK) + (k >= 0 ? (u < 0.1 ? g : "") + z.eck([[-90, -62], [90, -62], [84, -62 - 28 * k], [-84, -62 - 28 * k]], INK) + z.zug("M-90,-62H90", z.I, WEISS) : z.zug("M-90,-62H90", z.I)) + z.ring(0, -46, 7, WEISS, 0) + (o.text ? z.kiste(-66, -36, 132, 30, WEISS, 0) + z.text(o.text, 0, -21, 124, 26) : z.zug("M-70,-20H70", z.I, WEISS))];
    } },
  sparschwein: { zweck: "Sparschwein mit Schlitz", gruppe: "geraete", b: 210, h: 150, griff: "vorn", werte: {},
    zeichne: z => z.kiste(-58, -30, 26, 30, INK) + z.kiste(30, -30, 26, 30, INK) + z.zug("M-84,-92C-110,-96 -108,-120 -92,-114S-92,-92 -108,-90", z.A) + z.form("M-86,-78C-86,-124 -44,-142 2,-142C46,-142 78,-120 84,-92H100V-54H84C74,-28 40,-18 0,-18C-50,-18 -86,-36 -86,-78Z", z.GRUEN) + z.eck([[24, -134], [58, -150], [60, -116]], z.GRUEN) + z.ring(56, -92, 5.5, INK, 0) + z.zug("M92,-80v14M80,-46Q66,-42 58,-50") + z.kiste(-30, -146, 46, 9, INK, 0) + z.zug("M-44,-34Q-32,-46 -44,-58", 3) },
  pokal: { zweck: "Pokal mit zwei Henkeln", gruppe: "geraete", b: 160, h: 200, griff: "vorn", werte: {},
    zeichne: (z, o) => z.zug("M-50,-170C-96,-176 -88,-112 -36,-112M50,-170C96,-176 88,-112 36,-112", z.A + 4) + z.form("M-56,-192H56C56,-124 36,-92 10,-84V-52H-10V-84C-36,-92 -56,-124 -56,-192Z", z.GRUEN) + z.oval(0, -192, 56, 9, INK) + z.zug("M-36,-172C-34,-146 -28,-128 -18,-116") + z.eck([[-30, -52], [30, -52], [38, -38], [-38, -38]], INK) + z.kiste(-52, -38, 104, 38, INK) + (o.text ? z.kiste(-44, -33, 88, 28, WEISS, 0) + z.text(o.text, 0, -19, 82, 26) : z.kiste(-26, -28, 52, 16, WEISS, 0)) },

  /* ---- Werkzeug und Kleines ------------------------------------------------ */
  fieberthermometer: { zweck: "Fieberthermometer, Spitze unten; stand 0 bis 1", gruppe: "geraete", b: 44, h: 224, griff: "stiel", an: [0, -190], werte: { stand: 0.5 },
    zeichne(z, o) { let d = ""; for (let i = 0; i <= 8; i++) d += `M4,${-70 - i * 14}h${i % 4 ? 8 : 14}`; const y = misch(-66, -186, klemm(o.stand)); return z.form("M-20,-52V-206Q-20,-224 0,-224T20,-206V-52L9,-34V-8Q9,0 0,0T-9,-8V-34Z") + z.zug(d, 3) + z.zug("M-8,-196V-44", 11) + z.zug("M-8,-196V-44", 5, WEISS) + z.zug(`M-8,${y}V-30`, 7) + z.form("M-6,-32H6V-8Q6,-3 0,-3T-6,-8Z", INK, 0) + (z.GRUEN !== WEISS ? z.kiste(-15, y - 5, 14, 10, z.GRUEN, 3) : ""); } },
  sturmhaube: { zweck: "Sturmhaube, nur ein Schlitz für die Augen", gruppe: "geraete", b: 104, h: 136, griff: "vorn", an: [0, -120], werte: {},
    zeichne: z => z.zug("M-7,-128Q0,-142 7,-128", z.A) + z.form("M-44,-62C-52,-112 -30,-132 0,-132S52,-112 44,-62C42,-46 46,-30 52,-6L30,0L12,-6L-8,0L-28,-6L-52,-4C-46,-30 -42,-46 -44,-62Z", INK) + z.form("M-32,-88Q0,-98 32,-88V-70Q0,-78 -32,-70Z", WEISS, 0) + z.zug("M-40,-24Q0,-12 42,-26", z.I, WEISS) },
  rettungsring: { zweck: "Rettungsring mit Seil", gruppe: "draussen", b: 160, h: 160, griff: "vorn", werte: {},
    zeichne(z) { let s = z.ring(0, -80, 72) + z.ring(0, -80, 34, PAPIER); for (let i = 0; i < 4; i++) { const w = (i * 90 + 45) * RAD, p = (r, a) => `${r * sin(w + a)},${-80 - r * cos(w + a)}`; s += z.form(`M${p(72, -0.22)}Q${p(76, 0)} ${p(72, 0.22)}L${p(34, 0.34)}Q${p(35, 0)} ${p(34, -0.34)}Z`, INK, 2); } for (let i = 0; i < 4; i++) { const w = (i * 90 + 45) * RAD, p = (r, a) => `${r * sin(w + a)},${-80 - r * cos(w + a)}`; s += z.zug(`M${p(72, 0.1)}Q${p(100, 0.78)} ${p(72, 1.47)}`, z.A); } return s; } },
  loetkolben: { zweck: "Lötkolben im Ständer, raucht", gruppe: "geraete", b: 190, h: 112, griff: "fest", werte: { rauch: 1 },
    zeichne: (z, o) => z.kiste(-86, -14, 150, 14, INK) + z.zug("M-52,-14V-54M30,-14V-68", z.A + 3) + z.zug("M96,-92Q130,-104 128,-60T160,0", z.A + 3) + z.gruppe(z.eck([[-104, 0], [-66, -5], [-66, 5]], WEISS) + z.kiste(-68, -8, 60, 16) + z.kiste(-10, -14, 92, 28, INK) + z.zug("M4,-6V6M16,-6V6M28,-6V6", z.I, WEISS), { x: 14, y: -66, dreh: -14 }) + (o.rauch > 0.05 ? z.zug("M-90,-54q12,-14 0,-28t0,-28", z.I) : "") },
  fotoapparat: { zweck: "Fotoapparat; deckel: 1 ist das Objektiv abgedeckt", gruppe: "geraete", b: 156, h: 116, griff: "vorn", werte: { deckel: 1 },
    zeichne: (z, o) => z.eck([[-26, -96], [-16, -116], [26, -116], [36, -96]], INK) + z.kiste(-64, -106, 26, 12, INK) + z.kiste(-78, -96, 156, 96) + z.kiste(-78, -78, 156, 60, INK) + z.ring(0, -48, 40, WEISS) + (o.deckel > 0.5 ? z.ring(0, -48, 31, INK) + z.zug("M-14,-48H14", z.I, WEISS) : z.ring(0, -48, 28, INK, 0) + z.ring(-9, -57, 7, WEISS, 0)) + z.kiste(48, -90, 20, 9, z.GRUEN, 3) },
  rechenbrett: { zweck: "Rechenbrett mit Steinen auf Stäben", gruppe: "geraete", b: 170, h: 130, griff: "arm", werte: {},
    zeichne(z) { let s = z.kiste(-85, -130, 170, 130, INK) + z.kiste(-73, -118, 146, 106, WEISS, 0); [[2, 5], [4, 3], [1, 6], [5, 2]].forEach(([l, r], i) => { const y = -104 + i * 26; s += z.zug(`M-73,${y}H73`, 3); for (let j = 0; j < l; j++) s += z.kiste(-70 + j * 13, y - 9, 10, 18, INK, 0); for (let j = 0; j < r; j++) s += z.kiste(60 - j * 13, y - 9, 10, 18, WEISS, 3); }); return s; } },
  staffelstab: { zweck: "Staffelstab", gruppe: "draussen", b: 140, h: 28, griff: "stiel", an: [-34, -14], werte: {},
    zeichne: (z, o) => z.kiste(-70, -28, 140, 28, z.GRUEN) + z.kiste(-52, -28, 16, 28, INK, 0) + z.kiste(36, -28, 16, 28, INK, 0) + z.oval(70, -14, 6, 14) },
  wasserwaage: { zweck: "Wasserwaage, die Blase wandert von -1 bis 1", gruppe: "geraete", b: 320, h: 48, griff: "vorn", werte: { blase: 0 },
    zeichne: (z, o) => z.kiste(-160, -48, 320, 48, INK) + z.kiste(-46, -38, 92, 26, z.GRUEN, 0) + z.zug("M-17,-38V-12M17,-38V-12", z.I) + z.oval(30 * klemm(o.blase, -1, 1), -25, 13, 9, WEISS, z.I) + z.kiste(-140, -34, 40, 18, WEISS, 0) + z.kiste(100, -34, 40, 18, WEISS, 0) },
  hering: { zweck: "Hering fürs Zelt, mit Schnur", gruppe: "draussen", b: 40, h: 110, griff: "stiel", an: [0, -78], werte: {}, zeichne: z => z.form("M-8,-104H10Q28,-104 26,-84L14,-84V-78L4,-2L-2,0L-8,-78Z", INK) },
  keil: { zweck: "Keil, hält etwas auf der Schräge", gruppe: "geraete", b: 120, h: 62, griff: "vorn", werte: {}, zeichne: z => z.eck([[-60, 0], [60, 0], [60, -62]], z.GRUEN) + z.zug("M-22,-8L52,-44M14,-8L52,-26", 3) },
  socke: { zweck: "Socke mit Wort im Schaft", gruppe: "papier", b: 150, h: 200, griff: "vorn", an: [-10, -186], duenn: true, werte: {},
    zeichne: (z, o) => z.form("M-72,-196H46L44,-84C46,-62 74,-56 74,-28C74,-4 50,0 26,0H-30C-62,0 -76,-22 -72,-50Z", z.GRUEN) + z.form("M44,-66C60,-56 74,-50 74,-28C74,-4 50,0 26,0Q22,-36 44,-66Z", INK, z.I) + z.form("M-71,-50C-76,-22 -62,0 -30,0Q-30,-36 -71,-50Z", INK, z.I) + z.kiste(-74, -200, 122, 26, WEISS) + z.zug("M-56,-196v18M-40,-196v18M-24,-196v18M-8,-196v18M8,-196v18M24,-196v18", 3) + z.text(o.text, -14, -122, 104, 80) },
  zielband: { zweck: "Zielband mit Wort; pfosten: true spannt es zwischen zwei Pfosten", gruppe: "draussen", b: 400, h: 72, griff: "vorn", werte: {}, hoch: o => o.pfosten ? 330 : 72,
    zeichne: (z, o) => { const y = o.pfosten ? -330 : -72; return (o.pfosten ? z.kiste(-214, -340, 14, 340, INK) + z.kiste(200, -340, 14, 340, INK) : z.form("M-200,-66L-226,-52L-212,-38L-230,-18L-200,-8Z") + z.form("M200,-66L226,-52L212,-38L230,-18L200,-8Z")) + z.kiste(-200, y, 400, 72, z.GRUEN) + z.text(o.text, 0, y + 36, 330, 56) + (o.text ? "" : z.zug([0, 1, 2, 3, 4, 5].map(i => `M${-170 + i * 60},${y + 58}l30,-44`).join(""), 14)); } },
  roboter: { zweck: "kleiner Roboter auf Rädern, fährt nach rechts; arm hebt den Arm", gruppe: "geraete", b: 150, h: 178, griff: "fest", werte: { arm: 0 }, faehrt: true,
    zeichne(z, o) { const r = x => z.ring(x, -20, 20, INK) + z.gruppe(z.zug("M0,-10V10M-10,0H10", z.I, WEISS), { x, y: -20, dreh: (o.weg || 0) / 20 * 57 }); return z.zug("M0,-150V-168", z.A) + z.kiste(-7, -178, 14, 12, z.GRUEN, z.I) + z.gruppe(z.zug("M0,0H34", z.A + 3) + z.zug("M48,-11H34V11H48", z.A), { x: 54, y: -72, dreh: misch(38, -48, klemm(o.arm)) }) + z.kiste(-58, -96, 116, 68) + z.kiste(-44, -84, 50, 30, INK, 0) + z.zug("M-36,-76h20M-36,-66h32", 3, WEISS) + z.ring(34, -76, 8, WEISS, z.I) + z.kiste(24, -56, 20, 8, INK, 0) + z.kiste(-14, -106, 28, 12, INK) + z.kiste(-48, -152, 96, 48, INK) + z.kiste(-28, -138, 16, 18, WEISS, 0) + z.kiste(12, -138, 16, 18, WEISS, 0) + r(-38) + r(38); } },
  notenpult: { zweck: "Notenpult; stichworte: bis vier Wörter auf dem Blatt, sonst Noten", gruppe: "moebel", b: 230, h: 300, griff: "fest", an: [0, -210], schrift: [0, -220, 170, 120], werte: {},
    zeichne(z, o) { const t = o.stichworte || []; let n = ""; if (!t.length) for (let r = 0; r < 2; r++) { const y = -262 + r * 60; let d = ""; for (let i = 0; i < 4; i++) d += `M-84,${y + i * 11}H84`; n += z.zug(d, 2.5) + [-58, -18, 22, 60].map((x, i) => { const v = y + 6 + (i * 13 + r * 9) % 28; return z.oval(x, v, 8, 6, INK, 0) + z.zug(`M${x + 7},${v}v-28`, 4); }).join(""); } return z.zug("M0,-140V-14M0,-24L-56,0M0,-24L56,0M0,-24V0", z.A + 3) + z.eck([[-115, -148], [115, -148], [115, -134], [-115, -134]], INK) + z.eck([[-108, -296], [108, -296], [112, -148], [-112, -148]], INK) + z.kiste(-96, -288, 192, 140) + n + t.map((w, i) => z.text(w, 0, -288 + 140 * (i + 0.5) / t.length, 178, 140 / t.length - 7)).join(""); } },
  schaukasten: { zweck: "Schaukasten auf zwei Pfosten, ein Blatt hängt darin", gruppe: "draussen", b: 300, h: 360, griff: "fest", werte: { voll: 1 },
    zeichne: (z, o) => z.kiste(-120, -140, 14, 140, INK) + z.kiste(106, -140, 14, 140, INK) + z.eck([[-162, -346], [162, -346], [146, -368], [-146, -368]], INK) + z.kiste(-150, -346, 300, 226, INK) + z.kiste(-134, -330, 268, 194, WEISS, 0) + (o.voll > 0.5 ? z.kiste(-104, -318, 208, 170, WEISS, z.I) + z.text(o.text, 0, -288, 188, 46) + z.zeilen(-88, -248, 176, 5, 20, 3) : "") + z.kiste(118, -244, 10, 22, INK, 0) + z.zug("M-122,-262L-74,-318M-122,-230L-104,-251", 3) },
  serverschrank: { zweck: "Serverschrank, übervoll: Kabel und Geräte quellen heraus", gruppe: "geraete", b: 260, h: 400, griff: "fest", werte: {},
    zeichne(z) { let s = z.kiste(-90, -330, 180, 330, INK) + z.kiste(-76, -316, 152, 300, WEISS, 0); for (let i = 0; i < 9; i++) { const y = -312 + i * 33, v = i === 3 ? 26 : i === 6 ? -18 : 0; s += z.kiste(-70 + v, y, 140, 27, i % 2 ? INK : WEISS, z.I) + z.zug(`M${-58 + v},${y + 13}h56`, z.I, i % 2 ? WEISS : INK) + z.kiste(40 + v, y + 9, 9, 9, i % 2 ? WEISS : INK, 0) + z.kiste(54 + v, y + 9, 9, 9, i === 0 ? z.GRUEN : i % 2 ? WEISS : INK, i ? 0 : 2); } return s + z.zug("M60,-280C130,-280 104,-190 72,-186M58,-214C150,-226 126,-96 66,-84M-60,-150C-128,-150 -120,-40 -132,0M66,-50C120,-60 104,-10 134,0", z.A + 3) + z.kiste(-84, -364, 108, 32) + z.kiste(-66, -398, 116, 32, INK) + z.zug("M-50,-382h50", z.I, WEISS) + z.kiste(36, -358, 40, 26); } },

  /* ---- Häuser --------------------------------------------------------------- */
  ratshaus: { zweck: "Rathaus von vorn; form: turm, giebel (Treppengiebel) oder modern; die Fenster gehen an, die Tür geht auf", gruppe: "draussen", b: 380, h: 470, griff: "fest", an: [0, -60], werte: { licht: 0, offen: 0 }, hoch: o => o.form === "giebel" ? 430 : o.form === "modern" ? 400 : 470,
    zeichne(z, o) {
      const f = o.form || "turm", an = i => o.licht > i, fen = (x, y, b, h, i) => z.kiste(x - b / 2, y - h, b, h, an(i) ? WEISS : INK, z.I) + z.zug(`M${x},${y - h}V${y}`, 3, an(i) ? INK : WEISS), fahne = (x, y) => z.zug(`M${x},${y}v-52`, z.A) + z.form(`M${x},${y - 52}C${x + 16},${y - 60} ${x + 28},${y - 42} ${x + 46},${y - 50}V${y - 24}C${x + 28},${y - 16} ${x + 16},${y - 34} ${x},${y - 26}Z`, z.GRUEN, z.I);
      const uhr = (x, y, r) => z.ring(x, y, r) + z.zug(`M${x},${y}V${y - r * 0.62}M${x},${y}L${x + r * 0.45},${y + r * 0.2}`, z.I), tuer = b => z.kiste(-b / 2, -92, b, 92, INK) + (o.offen > 0.98 ? "" : [-1, 1].map(v => { const w = b / 2 * misch(1, 0.24, klemm(o.offen)); return z.eck([[v * b / 2, -92], [v * (b / 2 - w), -92 - 8 * o.offen], [v * (b / 2 - w), 8 * o.offen], [v * b / 2, 0]]); }).join("")), stufe = b => z.kiste(-b / 2, -10, b, 10);
      const wort = y => o.text ? z.kiste(-94, y - 24, 188, 48) + z.text(o.text, 0, y, 176, 40) : "";
      if (f === "modern") return z.kiste(76, -400, 86, 400, INK) + [0, 1, 2, 3, 4].map(i => fen(119, -330 + i * 62, 46, 30, 6 + i)).join("") + z.kiste(-180, -250, 262, 250) + z.kiste(-190, -262, 282, 16, INK) + [0, 1, 2, 3].map(i => fen(-142 + i * 62, -188, 48, 40, i)).join("") + [0, 3].map((i, j) => fen(-142 + i * 62, -46, 48, 52, 4 + j)).join("") + (o.text ? z.kiste(-160, -168, 188, 48) + z.text(o.text, -66, -144, 176, 40) : z.zug("M-180,-144H82")) + z.gruppe(z.kiste(-52, -108, 104, 12, INK) + tuer(76), { x: -50, y: 0 }) + fahne(-150, -262);
      if (f === "giebel") { let d = "M-170,0V-236"; const st = 5; for (let i = 0; i < st; i++) d += `V${-236 - i * 38}H${-170 + (i + 1) * 30}`; d += "V-426H20"; for (let i = st - 1; i >= 0; i--) d += `V${-236 - i * 38}H${170 - i * 30}`; return z.form(d.replace("V-426H20", "V-426H20") + "V0Z") + uhr(0, -330, 30) + fen(-54, -236, 36, 46, 0) + fen(0, -236, 36, 46, 1) + fen(54, -236, 36, 46, 2) + (o.text ? wort(-168) : fen(-112, -140, 40, 54, 3) + fen(-40, -140, 40, 54, 4) + fen(40, -140, 40, 54, 5) + fen(112, -140, 40, 54, 6)) + fen(-112, -36, 40, 54, 7) + fen(112, -36, 40, 54, 8) + tuer(74) + stufe(110); }
      return z.eck([[-50, -372], [0, -460], [50, -372]], INK) + fahne(0, -456) + z.kiste(-42, -374, 84, 160) + uhr(0, -328, 27) + z.eck([[-186, -214], [-150, -270], [150, -270], [186, -214]], INK) + z.kiste(-42, -290, 84, 80) + fen(0, -224, 30, 44, 9) + z.kiste(-174, -214, 348, 214) + (o.text ? wort(-160) + fen(-134, -136, 38, 52, 0) + fen(134, -136, 38, 52, 3) : [-134, -72, 72, 134].map((x, i) => fen(x, -132, 38, 56, i)).join("") + fen(0, -132, 38, 56, 8)) + [-134, -78, 78, 134].map((x, i) => fen(x, -34, 38, 56, 4 + i)).join("") + tuer(80) + stufe(130);
    } },
  stockhaus: { zweck: "Haus, das Stockwerk um Stockwerk wächst; namen: Wörter von unten nach oben, hell: Nummer des hellen Stockwerks; unter 1 nur das Fundament", gruppe: "draussen", b: 400, h: 500, griff: "fest", werte: { stock: 4, hell: 0 }, hoch: o => 24 + Math.max(o.stock, 0) * 96 + (o.stock >= 1 ? 70 : 0),
    zeichne(z, o) {
      const n = Math.max(o.stock, 0), t = o.namen || []; let s = z.kiste(-196, -24, 392, 24, INK);
      if (n < 0.99) s += z.zug("M-150,-24v-34M-90,-24v-34M-30,-24v-34M30,-24v-34M90,-24v-34M150,-24v-34", z.A) + (n > 0.02 ? z.kiste(-180, -24 - 96 * n, 360, 96 * n) : "");
      const dach = -24 - 96 * n; if (n >= 0.99) s += z.kiste(96, dach - 66, 32, 60, INK) + z.eck([[-206, dach], [-120, dach - 70], [120, dach - 70], [206, dach]], INK);
      for (let i = 0; i < Math.ceil(n - 0.01) && n >= 0.99; i++) {
        const h = 96 * klemm(n - i), y = -24 - 96 * i, an = Math.round(o.hell) === i + 1; if (h < 3) continue;
        s += z.kiste(-180, y - h, 360, h, WEISS); if (h < 90) continue;
        s += t[i] ? z.text(t[i], -52, y - 48, 220, 54) + [104, 146].map(x => z.kiste(x - 16, y - 76, 32, 48, an ? z.GRUEN : INK, z.I)).join("") : [-126, -42, 42, 126].map(x => z.kiste(x - 20, y - 76, 40, i || Math.abs(x) > 60 ? 50 : 50, an ? z.GRUEN : INK, z.I) + z.zug(`M${x},${y - 76}v50`, 3, an ? INK : WEISS)).join("");
      }
      return s;
    } },
  pflichtwand: { zweck: "Wand aus Pflichtfeldern mit Sternchen, schrumpft bis auf drei", gruppe: "gross", b: 760, h: 520, griff: "fest", werte: { klein: 0 },
    zeichne(z, o) {
      const sp = 6, zl = 6, br = 124, ho = 84, aus = klemm(o.klein) * (sp * zl - 3), nr = []; for (let r = 0; r < zl; r++) for (let c = 0; c < sp; c++) nr.push([r, c, r === zl - 1 && c < 3 ? 99 : r * sp + (c * 5) % sp]);
      const folge = nr.filter(e => e[2] < 99).sort((a, b) => a[2] - b[2]); let s = "";
      for (const [r, c, w] of nr) { const i = w === 99 ? -1 : folge.findIndex(e => e[0] === r && e[1] === c), u = i < 0 ? 0 : klemm(aus - i); if (u >= 1) continue; const x = (c - 2.5) * br, y = -zl * ho + r * ho; s += z.gruppe(z.kiste(-br / 2 + 4, 4, br - 8, ho - 8, i < 0 && c === 0 ? z.GRUEN : WEISS) + z.zug(`M${-br / 2 + 18},22h${36 + (r * 7 + c * 13) % 30}`, z.I) + z.kiste(-br / 2 + 16, 36, br - 32, 28, WEISS, 3) + z.zug(`M${br / 2 - 20},12v16M${br / 2 - 27},16l14,8M${br / 2 - 13},16l-14,8`, 3.5), { x: x + 40 * u * (c % 2 ? 1 : -1), y: y + 70 * u * u, dreh: (c % 2 ? 1 : -1) * 34 * u, sx: 1 - u * 0.98, sy: 1 - u * 0.98 }); }
      return s;
    } },

  /* ---- Karten und Wege ------------------------------------------------------ */
  ortskarte: { zweck: "Karte eines Orts von oben, Straßen und Häuser, in der Mitte das Rathaus; linien laufen von vier Stellen dorthin. Mit gebiete: vier Wörter sind es vier Stadtbezirke, hebt 1 bis 4 hebt einen an", gruppe: "gross", b: 900, h: 540, griff: "fest", werte: { linien: 0, hebt: 0 },
    zeichne(z, o) {
      let s = z.kiste(-450, -540, 900, 540);
      if (o.gebiete) {
        const M = [-20, -290], G = [[[-420, -510], [60, -510], [30, -400], M, [-190, -240], [-420, -300]], [[-420, -300], [-190, -240], M, [-40, -120], [-70, -30], [-420, -30]], [[60, -510], [420, -510], [420, -220], [210, -250], M, [30, -400]], [[420, -220], [420, -30], [-70, -30], [-40, -120], M, [210, -250]]], wo = [[-200, -400, 330], [-240, -130, 300], [235, -385, 300], [200, -120, 340]];
        const hebt = Math.round(o.hebt) - 1, u = weich(1 - 2 * Math.abs(o.hebt - Math.round(o.hebt))), male = i => { const l = i === hebt ? 30 * u : 0; return (l > 1 ? z.eck(G[i], INK) : "") + z.gruppe(z.eck(G[i], i === hebt && u > 0.5 ? z.GRUEN : WEISS) + z.text(o.gebiete[i], wo[i][0], wo[i][1], wo[i][2], 64), { x: -l * 0.5, y: -l }); };
        return s + [0, 1, 2, 3].filter(i => i !== hebt).map(male).join("") + (hebt >= 0 && hebt < 4 ? male(hebt) : "");
      }
      const W = [[[-450, -230], [-330, -250], [340, -250], [450, -276]], [[-330, -540], [-330, -250]], [[-180, 0], [-180, -250]], [[210, -540], [210, -250]], [[340, -250], [340, 0]], [[-450, -420], [-330, -400], [-60, -410], [210, -420], [450, -440]], [[-450, -90], [-180, -110], [100, -96], [340, -110], [450, -100]], [[60, -250], [70, -96], [50, 0]]].map(strecke).join("");
      s += z.zug(W, 24 * Math.min(z.k, 1.6)) + z.zug(W, 24 * Math.min(z.k, 1.6) - 2 * z.I, WEISS) + z.form("M-480,-570H480V30H-480ZM-448,-538V-2H448V-538Z", PAPIER, 0) + z.kiste(-450, -540, 900, 540, "none");
      for (const [x, y, i] of [[-400, -500], [-400, -350], [-270, -490], [-215, -490, 1], [-150, -500], [-90, -470], [-20, -490], [50, -500], [120, -480, 1], [270, -500], [340, -490], [400, -490], [-260, -350], [-190, -340], [130, -350], [280, -350, 1], [390, -360], [-400, -160], [-330, -170, 1], [-250, -170], [-110, -180], [-60, -160], [130, -180], [200, -170], [270, -190, 1], [400, -190], [-390, -40], [-300, -50], [-120, -50], [-40, -40, 1], [130, -40], [210, -45], [280, -40], [400, -40]]) s += z.kiste(x - 19, y - 14, 38, 28, i ? INK : WEISS, z.I);
      const L = [[[-330, -400], [-330, -250], [-42, -250]], [[-180, -110], [-180, -250], [-42, -250]], [[210, -420], [210, -250], [42, -250]], [[340, -110], [340, -250], [42, -250]]];
      if (o.linien > 0.01) { const d = L.map(P => strecke(teil(P, weich(o.linien)))).join(""); s += (z.GRUEN !== WEISS ? z.zug(d, 17) : "") + z.zug(d, 9, z.GRUEN !== WEISS ? GRUEN : INK); }
      return s + z.kiste(-44, -312, 88, 84, WEISS) + bild(z, "rathaus", 0, -270, 76);
    } },
  grenzkarte: { zweck: "Karte mit sechs Feldern und Grenzen; stege: Brücken zwischen drei Rathäusern, insel: eines bleibt allein im Wasser; brunnen: true, leitung zieht von dort Rohre zu den anderen", gruppe: "gross", b: 920, h: 540, griff: "fest", werte: { stege: 0, insel: 0, leitung: 0 },
    zeichne(z, o) {
      const R = [[[-450, -520], [-150, -540], [160, -520], [450, -536]], [[-440, -262], [-130, -292], [146, -240], [456, -276]], [[-456, 0], [-170, -14], [130, 0], [446, -10]]], Z = i => { const r = i > 2 ? 1 : 0, c = i % 3; return [R[r][c], R[r][c + 1], R[r + 1][c + 1], R[r + 1][c]]; }, C = i => { const q = Z(i); return [q.reduce((a, p) => a + p[0], 0) / 4, q.reduce((a, p) => a + p[1], 0) / 4]; };
      const inseln = weich(o.insel); let s = "";
      if (inseln > 0.02) { const h = 540 * inseln; s += z.kiste(-456, -h, 912, h, z.RASTER, 0); let w = ""; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) if (-60 - r * 105 > -h + 20) w += `M${-420 + c * 112 + (r % 2) * 50},${-60 - r * 105}q14,-14 28,0t28,0`; s += z.zug(w); const q = Z(2); return s + (inseln < 0.6 ? [0, 1, 3, 4, 5].map(i => z.gruppe(z.eck(Z(i).map(([x, y]) => [x - C(i)[0], y - C(i)[1]])), { x: C(i)[0], y: C(i)[1], sx: 1 - inseln * 1.6, sy: 1 - inseln * 1.6 })).join("") : "") + z.eck(q) + bild(z, "rathaus", ...C(2), 130); }
      s = [0, 1, 2, 3, 4, 5].map(i => z.eck(Z(i))).join("");
      if (o.brunnen) {
        const [bx, by] = C(4), u = weich(o.leitung); for (const i of [0, 1, 2, 3, 5]) { const [x, y] = C(i), P = i === 1 ? [[bx, by], [bx, y + 40]] : [[bx, by - (i < 3 ? 34 : 0)], [x, by - (i < 3 ? 34 : 0)], [x, i < 3 ? y + 40 : by]], q = strecke(teil(P, u)); if (u > 0.02) s += z.zug(q, 22) + z.zug(q, 22 - 2 * z.I, WEISS); if (u > 0.98) s += z.gruppe(z.kiste(-26, -22, 52, 18, INK) + z.kiste(-6, -40, 12, 20, INK) + z.zug("M-20,-42H20", z.A + 2) + z.eck([[14, -4], [28, -4], [28, 16], [14, 16]], INK, 0), { x, y: i < 3 ? y + 44 : by + 4 }); }
        return s + z.kiste(bx - 52, by - 14, 104, 58) + z.zug(`M${bx - 52},${by + 6}h104M${bx - 52},${by + 25}h104M${bx - 20},${by - 14}v20M${bx + 18},${by - 14}v20M${bx - 34},${by + 6}v19M${bx},${by + 6}v19M${bx + 34},${by + 6}v19`, 3) + z.kiste(bx - 44, by - 72, 9, 58, INK, 0) + z.kiste(bx + 35, by - 72, 9, 58, INK, 0) + z.eck([[bx - 64, by - 68], [bx, by - 108], [bx + 64, by - 68]], z.GRUEN) + z.zug(`M${bx},${by - 68}v32`, z.I) + z.kiste(bx - 12, by - 38, 24, 20, INK, 0);
      }
      const T = [0, 1, 2], steg = (a, b, u) => { const [x1, y1] = C(a), [x2, y2] = C(b), l = Math.hypot(x2 - x1, y2 - y1) - 150, m = Math.round(l / 17); let p = ""; for (let i = 0; i < m; i++) if (i / m < u) p += z.kiste(-l / 2 + i * (l / m), -24, l / m - 3, 48, WEISS, z.I); return u < 0.02 ? "" : z.gruppe(z.zug(`M${-l / 2 - 6},-18H${-l / 2 + l * u}M${-l / 2 - 6},18H${-l / 2 + l * u}`, z.A) + p, { x: (x1 + x2) / 2, y: (y1 + y2) / 2 + 10, dreh: Math.atan2(y2 - y1, x2 - x1) / RAD }); };
      return s + steg(0, 1, weich(o.stege)) + steg(1, 2, weich(o.stege - 1)) + T.map(i => bild(z, "rathaus", ...C(i), 130)).join("");
    } },
  stationenweg: { zweck: "Weg einer Vorlage von der Seite; stationen: zwei bis vier Wörter, marken: Vermerke darunter, vorhang: Nummer der verdeckten Station; blatt 0 bis Zahl läuft weiter, luke öffnet darunter die Klappe zum Original", gruppe: "gross", b: 1240, h: 420, griff: "fest", werte: { blatt: 0, luke: 0, marken_da: 9 },
    zeichne(z, o) {
      const t = o.stationen || ["", "", ""], n = t.length, w = 1240 / n, X = i => -620 + w * (i + 0.5), L = -130; let s = z.kiste(-620, L, 1240, 20, INK);
      for (let i = 0; i < n; i++) {
        const x = X(i), bs = Math.min(w - 28, 330), u = klemm(o.luke - i);
        s += z.kiste(x - 100, L - 170, 10, 170, INK) + z.kiste(x + 90, L - 170, 10, 170, INK) + z.kiste(x - bs / 2, L - 262, bs, 92) + z.text(t[i], x, L - 216, bs - 22, 74);
        if (o.vorhang === i + 1) { let d = ""; for (let j = 1; j < 9; j++) d += `M${x - 90 + j * 20},${L - 168}V${L - 6}`; s += z.kiste(x - 90, L - 170, 180, 166) + z.zug(d); }
        if (u > 0.02) { const k = cos(Math.PI * 0.62 * weich(u)); s += z.kiste(x - 78, L + 20, 156, 104, INK) + zettel(z, x, L + 116, 66, 84, 4) + z.eck([[x - 78, L + 20], [x + 78, L + 20], [x + 78 + 10 * (1 - k), L + 20 + 104 * k], [x - 78 - 10 * (1 - k), L + 20 + 104 * k]].map(([a, b], j) => j > 1 && k < 0.1 ? [a, L + 20 + 104 * 0.1 + (0.1 - k) * 20] : [a, b]), k > 0.1 ? WEISS : z.RASTER); }
      }
      if (o.blatt > 0.001) { const b = klemm(o.blatt, 0, n), i = Math.min(Math.floor(b), n), r = b - i, von = i ? X(i - 1) : -690, nach = i < n ? X(i) : X(n - 1), x = misch(von, nach, r); if (!(o.vorhang && Math.abs(x - X(o.vorhang - 1)) < 88)) s += z.gruppe(z.kiste(-36, -92, 72, 92, z.GRUEN) + z.zeilen(-22, -72, 44, 4, 15, 3), { x, y: L - 2 - 10 * sin(Math.PI * r), dreh: 5 * sin(Math.PI * 2 * r) }); }
      (o.marken || []).forEach((m, i) => { if (m && o.marken_da > i) s += z.gruppe(z.zug("M-40,-34L0,-62L40,-34") + z.kiste(-88, -34, 176, 52) + z.text(m, 0, -8, 162, 42), { x: X(i) + Math.min(w * 0.2, 70), y: L - 108, dreh: -5 }); });
      return s;
    } },
  striche: { zweck: "schwarze Fahrbahn mit weißen Strichen und Zahlen; ordnung 1 rückt sie zum Zebrastreifen zurecht", gruppe: "draussen", b: 1160, h: 120, griff: "fest", am_boden: true, werte: { ordnung: 0, da: 1 },
    zeichne(z, o) {
      const n = 11; let s = z.eck([[-580, 0], [580, 0], [620, 116], [-620, 116]], INK);
      for (let i = 0; i < n; i++) {
        if (o.da < (i + 1) / n - 0.001) continue; const xr = -470 + i * 94 + (zufall(i * 3 + 1) - 0.5) * 60, xz = Math.round(xr / 330) * 330, u = weich(klemm(o.ordnung * (n + 3) / 4 - i / 4)), x0 = Math.abs(xz) < 400 && Math.abs(xr - xz) < 62 ? xz + (xr < xz ? -62 : 62) : xr, /* neben den Zahlen Platz lassen */ y0 = 58 + (zufall(i * 5 + 2) - 0.5) * 34, w0 = (zufall(i * 7 + 4) - 0.5) * 130 + (i % 3 ? 0 : 70), l0 = 34 + 40 * zufall(i + 9), x1 = -480 + i * 96, w = misch(w0, -x1 * 0.034, u);
        s += z.gruppe(z.kiste(-misch(5, 23, u), -misch(l0 / 2, 50, u), misch(10, 46, u), misch(l0, 100, u), WEISS, 0), { x: misch(x0, x1, u), y: misch(y0, 58, u), dreh: w });
      }
      return s + (o.zahlen || ["3,5", "12", "7"]).map((t, i) => { const u = 1 - weich(klemm(o.ordnung * 3 - i)); return u < 0.05 || o.da < 0.9 ? "" : z.gruppe(z.text(t, 0, 0, 70, 40, { farbe: WEISS }), { x: -330 + i * 330, y: 62, dreh: -8 + i * 7, sx: u, sy: u }); }).join("");
    } }
});
REQUISIT.bildblatt.bild = bild;
}
